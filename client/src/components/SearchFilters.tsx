import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { PropertySearchFilters } from '@/types/property';
import { useDebounce } from '@/hooks/useDebounce';

interface SearchFiltersProps {
  filters: PropertySearchFilters;
  onFiltersChange: (filters: PropertySearchFilters) => void;
  onSearch: () => void;
  isLoading?: boolean;
}

export function SearchFilters({ filters, onFiltersChange, onSearch, isLoading }: SearchFiltersProps) {
  const [selectedBedrooms, setSelectedBedrooms] = useState<string>(filters.minBedrooms);
  
  const debouncedMinPrice = useDebounce(filters.minPrice, 500);
  const debouncedMaxPrice = useDebounce(filters.maxPrice, 500);

  const handleFilterChange = (key: keyof PropertySearchFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  const handlePropertyTypeChange = (type: string, checked: boolean) => {
    const newTypes = checked 
      ? [...filters.propertyType, type]
      : filters.propertyType.filter(t => t !== type);
    
    handleFilterChange('propertyType', newTypes);
  };

  const handleBedroomSelect = (bedrooms: string) => {
    setSelectedBedrooms(bedrooms);
    handleFilterChange('minBedrooms', bedrooms);
  };

  const handleClearFilters = () => {
    const clearedFilters: PropertySearchFilters = {
      city: 'all',
      minPrice: '',
      maxPrice: '',
      propertyType: [],
      minBedrooms: '',
      sortBy: 'relevance',
    };
    onFiltersChange(clearedFilters);
    setSelectedBedrooms('');
  };

  return (
    <Card className="h-fit sticky top-24">
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Search Filters</h2>
        
        <div className="space-y-6">
          {/* Location Filter */}
          <div>
            <Label className="text-sm font-medium text-slate-700 mb-2">Location</Label>
            <Select 
              value={filters.city} 
              onValueChange={(value) => handleFilterChange('city', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select City" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                <SelectItem value="bangalore">Bangalore</SelectItem>
                <SelectItem value="mumbai">Mumbai</SelectItem>
                <SelectItem value="delhi">Delhi</SelectItem>
                <SelectItem value="pune">Pune</SelectItem>
                <SelectItem value="chennai">Chennai</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Price Range */}
          <div>
            <Label className="text-sm font-medium text-slate-700 mb-2">Price Range</Label>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="number"
                placeholder="Min Price"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              />
              <Input
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              />
            </div>
          </div>

          {/* Property Type */}
          <div>
            <Label className="text-sm font-medium text-slate-700 mb-2">Property Type</Label>
            <div className="space-y-2">
              {[
                { value: 'apartment', label: 'Apartment' },
                { value: 'house', label: 'Independent House' },
                { value: 'villa', label: 'Villa' },
                { value: 'plot', label: 'Plot/Land' },
                { value: 'penthouse', label: 'Penthouse' },
                { value: 'studio', label: 'Studio' },
                { value: 'duplex', label: 'Duplex' },
                { value: 'farmhouse', label: 'Farmhouse' },
                { value: 'commercial', label: 'Commercial' },
                { value: 'office', label: 'Office Space' },
              ].map((type) => (
                <div key={type.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={type.value}
                    checked={filters.propertyType.includes(type.value)}
                    onCheckedChange={(checked) => 
                      handlePropertyTypeChange(type.value, checked as boolean)
                    }
                  />
                  <Label htmlFor={type.value} className="text-sm text-slate-600">
                    {type.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Bedrooms */}
          <div>
            <Label className="text-sm font-medium text-slate-700 mb-2">Bedrooms</Label>
            <div className="grid grid-cols-4 gap-2">
              {['1', '2', '3', '4+'].map((bedroom) => (
                <Button
                  key={bedroom}
                  type="button"
                  variant={selectedBedrooms === bedroom ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleBedroomSelect(bedroom)}
                  className="transition-colors"
                >
                  {bedroom}
                </Button>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div>
            <Label className="text-sm font-medium text-slate-700 mb-2">Sort By</Label>
            <Select
              value={filters.sortBy}
              onValueChange={(value) => handleFilterChange('sortBy', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Relevance</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="date_new">Newest First</SelectItem>
                <SelectItem value="date_old">Oldest First</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={onSearch}
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? 'Searching...' : 'Search Properties'}
          </Button>

          <Button 
            type="button"
            variant="outline"
            onClick={handleClearFilters}
            className="w-full"
          >
            Clear Filters
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
