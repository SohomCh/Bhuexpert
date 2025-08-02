import { type Property, type InsertProperty, type NearbyAmenity, type InsertNearbyAmenity, type PropertySearchParams } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Property operations
  getProperty(id: string): Promise<Property | undefined>;
  searchProperties(params: PropertySearchParams): Promise<{ properties: Property[]; total: number }>;
  createProperty(property: InsertProperty): Promise<Property>;
  
  // Amenity operations
  getNearbyAmenities(propertyId: string, types?: string[]): Promise<NearbyAmenity[]>;
  createNearbyAmenity(amenity: InsertNearbyAmenity): Promise<NearbyAmenity>;
  clearAmenitiesCache(propertyId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private properties: Map<string, Property>;
  private amenities: Map<string, NearbyAmenity>;

  constructor() {
    this.properties = new Map();
    this.amenities = new Map();
    this.seedData();
  }

  private seedData() {
    // Sample properties data
    const sampleProperties: Property[] = [
      {
        id: "1",
        title: "Luxurious 3BHK Apartment",
        description: "Experience luxury living in this beautifully designed 3BHK apartment located in the heart of Koramangala. Features include premium finishes, modern amenities, and convenient access to tech parks and shopping centers.",
        price: "8500000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560095",
          address: "Koramangala 5th Block, Bangalore",
          coordinates: { lat: 12.9352, lng: 77.6245 }
        },
        propertyType: "apartment",
        bedrooms: 3,
        bathrooms: 2,
        area: 1450,
        amenities: ["Swimming Pool", "Gymnasium", "24/7 Security", "Power Backup", "Parking Space", "Club House"],
        images: ["https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        listedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        status: "active",
        pricePerSqft: "5862",
        featured: true,
      },
      {
        id: "2",
        title: "Independent Villa with Garden",
        description: "Spacious independent villa with beautiful garden and modern amenities in Whitefield.",
        price: "12000000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560066",
          address: "Whitefield, Bangalore",
          coordinates: { lat: 12.9698, lng: 77.7500 }
        },
        propertyType: "villa",
        bedrooms: 4,
        bathrooms: 3,
        area: 2200,
        amenities: ["Garden", "Car Parking", "Security", "Power Backup"],
        images: ["https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        listedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 1 week ago
        status: "active",
        pricePerSqft: "5454",
        featured: false,
      },
      {
        id: "3",
        title: "Premium 2BHK High-Rise",
        description: "Modern high-rise apartment with city views in prime Indiranagar location.",
        price: "6500000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560038",
          address: "Indiranagar, Bangalore",
          coordinates: { lat: 12.9719, lng: 77.6412 }
        },
        propertyType: "apartment",
        bedrooms: 2,
        bathrooms: 2,
        area: 1200,
        amenities: ["Swimming Pool", "Gym", "Parking", "Security"],
        images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"],
        listedDate: new Date(), // today
        status: "active",
        pricePerSqft: "5417",
        featured: false,
      },
    ];

    sampleProperties.forEach(property => {
      this.properties.set(property.id, property);
    });
  }

  async getProperty(id: string): Promise<Property | undefined> {
    return this.properties.get(id);
  }

  async searchProperties(params: PropertySearchParams): Promise<{ properties: Property[]; total: number }> {
    let filteredProperties = Array.from(this.properties.values());

    // Apply filters
    if (params.city) {
      filteredProperties = filteredProperties.filter(p => 
        (p.location as any).city.toLowerCase().includes(params.city!.toLowerCase())
      );
    }

    if (params.minPrice !== undefined) {
      filteredProperties = filteredProperties.filter(p => 
        parseFloat(p.price) >= params.minPrice!
      );
    }

    if (params.maxPrice !== undefined) {
      filteredProperties = filteredProperties.filter(p => 
        parseFloat(p.price) <= params.maxPrice!
      );
    }

    if (params.propertyType && params.propertyType.length > 0) {
      filteredProperties = filteredProperties.filter(p => 
        params.propertyType!.includes(p.propertyType)
      );
    }

    if (params.minBedrooms !== undefined) {
      filteredProperties = filteredProperties.filter(p => 
        p.bedrooms >= params.minBedrooms!
      );
    }

    // Apply sorting
    switch (params.sortBy) {
      case 'price_low':
        filteredProperties.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        break;
      case 'price_high':
        filteredProperties.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        break;
      case 'date_new':
        filteredProperties.sort((a, b) => b.listedDate.getTime() - a.listedDate.getTime());
        break;
      case 'date_old':
        filteredProperties.sort((a, b) => a.listedDate.getTime() - b.listedDate.getTime());
        break;
      default:
        // relevance - featured properties first, then by date
        filteredProperties.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return b.listedDate.getTime() - a.listedDate.getTime();
        });
    }

    const total = filteredProperties.length;
    const offset = (params.page - 1) * params.limit;
    const paginatedProperties = filteredProperties.slice(offset, offset + params.limit);

    return { properties: paginatedProperties, total };
  }

  async createProperty(property: InsertProperty): Promise<Property> {
    const id = randomUUID();
    const newProperty: Property = {
      ...property,
      id,
      listedDate: new Date(),
      pricePerSqft: (parseFloat(property.price) / property.area).toFixed(2),
      status: property.status || 'active',
      featured: property.featured ?? false,
      amenities: property.amenities || [],
      images: property.images || [],
    };
    this.properties.set(id, newProperty);
    return newProperty;
  }

  async getNearbyAmenities(propertyId: string, types?: string[]): Promise<NearbyAmenity[]> {
    let amenities = Array.from(this.amenities.values()).filter(a => a.propertyId === propertyId);
    
    if (types && types.length > 0) {
      amenities = amenities.filter(a => types.includes(a.type));
    }

    return amenities.sort((a, b) => a.distance - b.distance);
  }

  async createNearbyAmenity(amenity: InsertNearbyAmenity): Promise<NearbyAmenity> {
    const id = randomUUID();
    const newAmenity: NearbyAmenity = {
      ...amenity,
      id,
      cached_at: new Date(),
      duration: amenity.duration || null,
      placeId: amenity.placeId || null,
      rating: amenity.rating || null,
      userRatingsTotal: amenity.userRatingsTotal || null,
    };
    this.amenities.set(id, newAmenity);
    return newAmenity;
  }

  async clearAmenitiesCache(propertyId: string): Promise<void> {
    const amenityIds = Array.from(this.amenities.entries())
      .filter(([, amenity]) => amenity.propertyId === propertyId)
      .map(([id]) => id);
    
    amenityIds.forEach(id => this.amenities.delete(id));
  }
}

export const storage = new MemStorage();
