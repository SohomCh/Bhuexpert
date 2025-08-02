import { useQuery } from '@tanstack/react-query';
import { PropertySearchResponse, PropertySearchFilters } from '@/types/property';

interface UsePropertySearchProps {
  filters: PropertySearchFilters;
  page: number;
  enabled?: boolean;
}

export function usePropertySearch({ filters, page, enabled = true }: UsePropertySearchProps) {
  const searchParams = new URLSearchParams();
  
  if (filters.city && filters.city !== 'all') searchParams.set('city', filters.city);
  if (filters.minPrice) searchParams.set('minPrice', filters.minPrice);
  if (filters.maxPrice) searchParams.set('maxPrice', filters.maxPrice);
  if (filters.propertyType.length > 0) {
    filters.propertyType.forEach(type => searchParams.append('propertyType', type));
  }
  if (filters.minBedrooms) searchParams.set('minBedrooms', filters.minBedrooms);
  if (filters.sortBy) searchParams.set('sortBy', filters.sortBy);
  searchParams.set('page', page.toString());
  searchParams.set('limit', '12');

  const queryUrl = `/api/properties/search?${searchParams.toString()}`;

  return useQuery<PropertySearchResponse>({
    queryKey: ['properties', searchParams.toString()],
    queryFn: async () => {
      const response = await fetch(queryUrl);
      if (!response.ok) {
        throw new Error('Failed to fetch properties');
      }
      return response.json();
    },
    enabled,
  });
}
