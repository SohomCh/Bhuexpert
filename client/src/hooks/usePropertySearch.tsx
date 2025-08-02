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

  return useQuery<PropertySearchResponse>({
    queryKey: ['/api/properties/search', searchParams.toString()],
    enabled,
  });
}
