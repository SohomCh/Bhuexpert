interface GooglePlaceResult {
  place_id: string;
  name: string;
  vicinity: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  user_ratings_total?: number;
}

interface DistanceMatrixResult {
  distance: {
    text: string;
    value: number;
  };
  duration: {
    text: string;
    value: number;
  };
}

export class GoogleMapsService {
  private apiKey: string;
  private baseUrl = 'https://maps.googleapis.com/maps/api';

  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_API_KEY || '';
    if (!this.apiKey) {
      console.warn('Google Maps API key not found. Some features may not work.');
    }
  }

  async searchNearbyPlaces(
    location: { lat: number; lng: number },
    type: string,
    radius: number = 5000
  ): Promise<GooglePlaceResult[]> {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    const url = `${this.baseUrl}/place/nearbysearch/json`;
    const params = new URLSearchParams({
      location: `${location.lat},${location.lng}`,
      radius: radius.toString(),
      type: type,
      key: this.apiKey,
    });

    try {
      const response = await fetch(`${url}?${params}`);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.results || [];
      } else if (data.status === 'OVER_QUERY_LIMIT') {
        throw new Error('Google Maps API quota exceeded');
      } else {
        throw new Error(`Google Places API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Error fetching nearby places:', error);
      throw error;
    }
  }

  async calculateDistance(
    origin: { lat: number; lng: number },
    destinations: { lat: number; lng: number }[]
  ): Promise<DistanceMatrixResult[]> {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    const url = `${this.baseUrl}/distancematrix/json`;
    const destinationString = destinations
      .map(dest => `${dest.lat},${dest.lng}`)
      .join('|');

    const params = new URLSearchParams({
      origins: `${origin.lat},${origin.lng}`,
      destinations: destinationString,
      mode: 'driving',
      units: 'metric',
      key: this.apiKey,
    });

    try {
      const response = await fetch(`${url}?${params}`);
      const data = await response.json();

      if (data.status === 'OK' && data.rows[0]) {
        return data.rows[0].elements || [];
      } else {
        throw new Error(`Distance Matrix API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Error calculating distances:', error);
      throw error;
    }
  }

  async getPlaceDetails(placeId: string): Promise<any> {
    if (!this.apiKey) {
      throw new Error('Google Maps API key not configured');
    }

    const url = `${this.baseUrl}/place/details/json`;
    const params = new URLSearchParams({
      place_id: placeId,
      fields: 'name,formatted_address,rating,user_ratings_total,geometry',
      key: this.apiKey,
    });

    try {
      const response = await fetch(`${url}?${params}`);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.result;
      } else {
        throw new Error(`Place Details API error: ${data.status}`);
      }
    } catch (error) {
      console.error('Error fetching place details:', error);
      throw error;
    }
  }
}
