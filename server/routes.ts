import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { propertySearchSchema } from "@shared/schema";
import { GoogleMapsService } from "./services/googleMapsService";
import { amenityCache } from "./services/cacheService";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const googleMapsService = new GoogleMapsService();

  // API configuration endpoint
  app.get("/api/config", (req, res) => {
    res.json({
      googleMapsApiKey: process.env.GOOGLE_API_KEY || ''
    });
  });

  // Property search endpoint
  app.get("/api/properties/search", async (req, res) => {
    try {
      const params = propertySearchSchema.parse({
        city: req.query.city,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        propertyType: req.query.propertyType ? 
          (Array.isArray(req.query.propertyType) ? req.query.propertyType : [req.query.propertyType]) : 
          undefined,
        minBedrooms: req.query.minBedrooms ? Number(req.query.minBedrooms) : undefined,
        sortBy: req.query.sortBy,
        page: req.query.page ? Number(req.query.page) : 1,
        limit: req.query.limit ? Number(req.query.limit) : 12,
      });

      const result = await storage.searchProperties(params);
      
      const response = {
        properties: result.properties,
        pagination: {
          page: params.page,
          limit: params.limit,
          total: result.total,
          totalPages: Math.ceil(result.total / params.limit),
        },
      };

      res.json(response);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Invalid query parameters", 
          errors: error.errors 
        });
      } else {
        console.error("Property search error:", error);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // Get property by ID
  app.get("/api/properties/:id", async (req, res) => {
    try {
      const property = await storage.getProperty(req.params.id);
      
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }

      res.json(property);
    } catch (error) {
      console.error("Get property error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get nearby amenities for a property
  app.get("/api/properties/:id/nearby-amenities", async (req, res) => {
    try {
      const propertyId = req.params.id;
      const property = await storage.getProperty(propertyId);
      
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }

      const typesParam = req.query.types as string;
      const radiusParam = req.query.radius as string;
      const limitParam = req.query.limit as string;

      const types = typesParam ? typesParam.split(',') : ['school', 'hospital', 'restaurant', 'shopping_mall', 'subway_station'];
      const radius = radiusParam ? parseInt(radiusParam) : 5000;
      const limit = limitParam ? parseInt(limitParam) : 10;

      const propertyCoords = (property.location as any).coordinates;
      
      if (!propertyCoords?.lat || !propertyCoords?.lng) {
        return res.status(400).json({ message: "Property coordinates not available" });
      }

      // Check cache first
      const cacheKey = `${propertyId}:${types.join(',')}:${radius}`;
      let cachedAmenities = await amenityCache.get(propertyId, cacheKey);

      if (cachedAmenities) {
        return res.json({
          property: {
            id: property.id,
            title: property.title,
            coordinates: propertyCoords,
          },
          amenities: cachedAmenities,
          searchRadius: radius,
          timestamp: new Date().toISOString(),
          fromCache: true,
        });
      }

      // Fetch from Google Maps API
      const amenitiesByType: { [key: string]: any[] } = {};

      try {
        for (const type of types) {
          const places = await googleMapsService.searchNearbyPlaces(
            propertyCoords,
            type,
            radius
          );

          const limitedPlaces = places.slice(0, Math.floor(limit / types.length));
          
          // Calculate distances
          if (limitedPlaces.length > 0) {
            const destinations = limitedPlaces.map(place => place.geometry.location);
            const distances = await googleMapsService.calculateDistance(
              propertyCoords,
              destinations
            );

            const amenitiesWithDistance = limitedPlaces.map((place, index) => ({
              type,
              name: place.name,
              address: place.vicinity,
              distance: distances[index]?.distance?.value ? 
                (distances[index].distance.value / 1000) : // convert to km
                null,
              duration: distances[index]?.duration?.text || null,
              placeId: place.place_id,
              rating: place.rating,
              userRatingsTotal: place.user_ratings_total,
              coordinates: place.geometry.location,
            }));

            amenitiesByType[type] = amenitiesWithDistance.filter(a => a.distance !== null);

            // Store in storage for future reference
            for (const amenity of amenitiesWithDistance) {
              if (amenity.distance !== null) {
                await storage.createNearbyAmenity({
                  propertyId,
                  type: amenity.type,
                  name: amenity.name,
                  address: amenity.address,
                  distance: amenity.distance,
                  duration: amenity.duration,
                  placeId: amenity.placeId,
                  rating: amenity.rating,
                  userRatingsTotal: amenity.userRatingsTotal,
                  coordinates: amenity.coordinates,
                });
              }
            }
          } else {
            amenitiesByType[type] = [];
          }
        }

        // Cache the results
        await amenityCache.set(propertyId, cacheKey, amenitiesByType, 6 * 60 * 60 * 1000); // 6 hours

        res.json({
          property: {
            id: property.id,
            title: property.title,
            coordinates: propertyCoords,
          },
          amenities: amenitiesByType,
          searchRadius: radius,
          timestamp: new Date().toISOString(),
          fromCache: false,
        });

      } catch (googleError) {
        console.error("Google Maps API error:", googleError);
        
        // Fallback to cached data from storage
        const storedAmenities = await storage.getNearbyAmenities(propertyId, types);
        const amenitiesByType: { [key: string]: any[] } = {};
        
        types.forEach(type => {
          amenitiesByType[type] = storedAmenities
            .filter(a => a.type === type)
            .slice(0, Math.floor(limit / types.length));
        });

        res.json({
          property: {
            id: property.id,
            title: property.title,
            coordinates: propertyCoords,
          },
          amenities: amenitiesByType,
          searchRadius: radius,
          timestamp: new Date().toISOString(),
          fromCache: true,
          note: "Using cached data due to API limitations",
        });
      }

    } catch (error) {
      console.error("Nearby amenities error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Clear amenities cache for a property
  app.delete("/api/properties/:id/nearby-amenities/cache", async (req, res) => {
    try {
      const propertyId = req.params.id;
      await storage.clearAmenitiesCache(propertyId);
      await amenityCache.clear(propertyId);
      
      res.json({ message: "Cache cleared successfully" });
    } catch (error) {
      console.error("Clear cache error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
