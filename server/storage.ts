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
    // Realistic demo properties data
    const sampleProperties: Property[] = [
      {
        id: "1",
        title: "Prestige Lakeside Habitat - 3BHK",
        description: "Luxury 3BHK apartment in Prestige Lakeside Habitat, Varthur. This premium residence offers breathtaking lake views, world-class amenities including infinity pool, clubhouse, and landscaped gardens. Located near major IT hubs with excellent connectivity.",
        price: "12500000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560087",
          address: "Varthur, Whitefield Road, Bangalore",
          coordinates: { lat: 12.9516, lng: 77.7496 }
        },
        propertyType: "apartment",
        bedrooms: 3,
        bathrooms: 3,
        area: 1850,
        amenities: ["Swimming Pool", "Gymnasium", "Clubhouse", "Security", "Parking", "Landscaped Gardens", "Children's Play Area", "Jogging Track"],
        images: [
          "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "6757",
        featured: true,
      },
      {
        id: "2",
        title: "Brigade Golden Triangle - 4BHK Penthouse",
        description: "Stunning 4BHK penthouse in Brigade Golden Triangle, KR Puram. Features spacious rooms, premium fittings, private terrace, and panoramic city views. Close to metro station and major shopping centers.",
        price: "18500000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560049",
          address: "KR Puram, Bangalore",
          coordinates: { lat: 13.0073, lng: 77.6958 }
        },
        propertyType: "apartment",
        bedrooms: 4,
        bathrooms: 4,
        area: 2650,
        amenities: ["Private Terrace", "Swimming Pool", "Gym", "Parking", "Security", "Power Backup", "Elevator", "Intercom"],
        images: [
          "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "6981",
        featured: true,
      },
      {
        id: "3",
        title: "Sobha Dream Acres - 2BHK",
        description: "Beautiful 2BHK apartment in Sobha Dream Acres, Panathur. Modern design with premium finishes, excellent ventilation, and green surroundings. Perfect for young professionals and small families.",
        price: "8900000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560103",
          address: "Panathur, Off Outer Ring Road, Bangalore",
          coordinates: { lat: 12.9680, lng: 77.6973 }
        },
        propertyType: "apartment",
        bedrooms: 2,
        bathrooms: 2,
        area: 1320,
        amenities: ["Swimming Pool", "Gymnasium", "Security", "Parking", "Power Backup", "Clubhouse", "Garden"],
        images: [
          "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1560449752-6ef5bc62b519?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1571955465402-3d4710fe3ad9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "6742",
        featured: false,
      },
      {
        id: "4",
        title: "Purva Riviera - 3BHK Garden Facing",
        description: "Spacious 3BHK garden-facing apartment in Purva Riviera, Marathahalli. Features modern amenities, excellent connectivity to IT corridors, and serene garden views. Ready to move with complete interior setup.",
        price: "11200000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560037",
          address: "Marathahalli, Bangalore",
          coordinates: { lat: 12.9591, lng: 77.6974 }
        },
        propertyType: "apartment",
        bedrooms: 3,
        bathrooms: 3,
        area: 1680,
        amenities: ["Garden View", "Swimming Pool", "Gym", "Security", "Parking", "Clubhouse", "Children's Play Area"],
        images: [
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600566753051-d36dd1ec98e5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1615874959474-d609969a20ed?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "6667",
        featured: false,
      },
      {
        id: "5",
        title: "Embassy Lake Terraces - 4BHK Villa",
        description: "Luxury 4BHK villa in Embassy Lake Terraces, Hebbal. Premium independent villa with private garden, modern architecture, and lake-facing views. Includes dedicated parking for 2 cars and premium amenities.",
        price: "24500000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560024",
          address: "Hebbal, Bangalore",
          coordinates: { lat: 13.0358, lng: 77.5970 }
        },
        propertyType: "villa",
        bedrooms: 4,
        bathrooms: 5,
        area: 3200,
        amenities: ["Private Garden", "Lake View", "Security", "Power Backup", "Parking for 2 Cars", "Modular Kitchen", "Study Room"],
        images: [
          "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600607687644-c7171b42498b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "7656",
        featured: true,
      },
      {
        id: "6",
        title: "Godrej Aqua - 2BHK Smart Home",
        description: "Modern 2BHK smart home in Godrej Aqua, Hosur Road. Features home automation, premium fixtures, and excellent connectivity to Electronic City. Perfect for tech professionals with smart living solutions.",
        price: "7800000",
        location: {
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560068",
          address: "Hosur Road, Bangalore",
          coordinates: { lat: 12.8955, lng: 77.6337 }
        },
        propertyType: "apartment",
        bedrooms: 2,
        bathrooms: 2,
        area: 1150,
        amenities: ["Smart Home Technology", "Swimming Pool", "Gym", "Security", "Parking", "Clubhouse", "Power Backup"],
        images: [
          "https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "6783",
        featured: false,
      },
      // Mumbai Properties
      {
        id: "7",
        title: "Lodha Park - 3BHK Premium",
        description: "Premium 3BHK apartment in Lodha Park, Lower Parel. Spectacular views of Mumbai skyline, world-class amenities, and prime location in South Mumbai. Close to business districts and entertainment hubs.",
        price: "35000000",
        location: {
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400013",
          address: "Lower Parel, Mumbai",
          coordinates: { lat: 19.0030, lng: 72.8267 }
        },
        propertyType: "apartment",
        bedrooms: 3,
        bathrooms: 3,
        area: 1950,
        amenities: ["City View", "Swimming Pool", "Gym", "Security", "Valet Parking", "Concierge", "Sky Lounge"],
        images: [
          "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600585154526-990dced4db0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "17949",
        featured: true,
      },
      {
        id: "8",
        title: "Oberoi Esquire - 2BHK Sea View",
        description: "Luxury 2BHK apartment with sea view in Oberoi Esquire, Goregaon East. Premium finishes, modern amenities, and stunning Arabian Sea views. Perfect for luxury living with excellent connectivity.",
        price: "22000000",
        location: {
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400063",
          address: "Goregaon East, Mumbai",
          coordinates: { lat: 19.1646, lng: 72.8493 }
        },
        propertyType: "apartment",
        bedrooms: 2,
        bathrooms: 2,
        area: 1420,
        amenities: ["Sea View", "Swimming Pool", "Spa", "Security", "Parking", "Gym", "Landscaped Gardens"],
        images: [
          "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600607688960-e095c8bc963c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800",
          "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800"
        ],
        listedDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
        status: "active",
        pricePerSqft: "15493",
        featured: true,
      }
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
