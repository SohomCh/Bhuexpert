import { useQuery } from '@tanstack/react-query';
import { NearbyAmenitiesResponse } from '@/types/property';

interface UseNearbyAmenitiesProps {
  propertyId: string;
  types?: string[];
  radius?: number;
  enabled?: boolean;
}

export function useNearbyAmenities({ 
  propertyId, 
  types = ['school', 'hospital', 'restaurant', 'shopping_mall', 'subway_station'],
  radius = 5000,
  enabled = true 
}: UseNearbyAmenitiesProps) {
  const searchParams = new URLSearchParams();
  searchParams.set('types', types.join(','));
  searchParams.set('radius', radius.toString());
  searchParams.set('limit', '20');

  return useQuery<NearbyAmenitiesResponse>({
    queryKey: ['/api/properties', propertyId, 'nearby-amenities', searchParams.toString()],
    enabled: enabled && !!propertyId,
  });
}
