export interface PropertyLocation {
  city: string;
  state: string;
  pincode: string;
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface Property {
  id: string;
  title: string;
  description: string;
  price: string;
  location: PropertyLocation;
  propertyType: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  amenities: string[];
  images: string[];
  listedDate: string;
  status: string;
  pricePerSqft?: string;
  featured?: boolean;
}

export interface NearbyAmenity {
  type: string;
  name: string;
  address: string;
  distance: number;
  duration?: string;
  placeId?: string;
  rating?: number;
  userRatingsTotal?: number;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface PropertySearchFilters {
  city: string;
  minPrice: string;
  maxPrice: string;
  propertyType: string[];
  minBedrooms: string;
  sortBy: string;
}

export interface PropertySearchResponse {
  properties: Property[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface NearbyAmenitiesResponse {
  property: {
    id: string;
    title: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  amenities: {
    [key: string]: NearbyAmenity[];
  };
  searchRadius: number;
  timestamp: string;
  fromCache?: boolean;
}
