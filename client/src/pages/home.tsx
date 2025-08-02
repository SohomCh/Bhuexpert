import { useState, useEffect } from 'react';
import { SearchFilters } from '@/components/SearchFilters';
import { PropertyGrid } from '@/components/PropertyGrid';
import { PropertyModal } from '@/components/PropertyModal';
import { GoogleMapModal } from '@/components/GoogleMapModal';
import { PaginationControls } from '@/components/PaginationControls';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePropertySearch } from '@/hooks/usePropertySearch';
import { useDebounce } from '@/hooks/useDebounce';
import { PropertySearchFilters, Property } from '@/types/property';
import { Search, Map, Grid, Heart, User } from 'lucide-react';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<PropertySearchFilters>({
    city: 'all',
    minPrice: '',
    maxPrice: '',
    propertyType: [],
    minBedrooms: '',
    sortBy: 'relevance',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);

  const debouncedQuery = useDebounce(searchQuery, 300);
  const debouncedFilters = useDebounce(filters, 500);

  const { data, isLoading, error } = usePropertySearch({
    filters: debouncedFilters,
    page: currentPage,
    enabled: true,
  });

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedFilters]);

  const handleQuickSearch = (query: string) => {
    setSearchQuery(query);
    // Extract city from query for basic search
    const cityMatch = query.toLowerCase();
    if (cityMatch.includes('bangalore') || cityMatch.includes('bengaluru')) {
      setFilters(prev => ({ ...prev, city: 'bangalore' }));
    } else if (cityMatch.includes('mumbai')) {
      setFilters(prev => ({ ...prev, city: 'mumbai' }));
    } else if (cityMatch.includes('delhi')) {
      setFilters(prev => ({ ...prev, city: 'delhi' }));
    } else {
      setFilters(prev => ({ ...prev, city: 'all' }));
    }
  };

  const handlePropertyClick = async (propertyId: string) => {
    const property = data?.properties.find(p => p.id === propertyId);
    if (property) {
      setSelectedProperty(property);
      setShowPropertyModal(true);
    }
  };

  const handleShowAmenities = (propertyId: string) => {
    handlePropertyClick(propertyId);
  };

  const handleSearch = () => {
    setCurrentPage(1);
    // Trigger immediate search by updating filters
    setFilters(prev => ({ ...prev }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary-600">BhuExpert</h1>
            </div>
            
            {/* Quick Search Bar */}
            <div className="hidden md:block flex-1 max-w-lg mx-8">
              <div className="relative">
                <Input 
                  type="text" 
                  placeholder="Search by city, area, or property name..."
                  value={searchQuery}
                  onChange={(e) => handleQuickSearch(e.target.value)}
                  className="pl-10 pr-4"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          
          {/* Search Filters Sidebar */}
          <aside className="lg:w-80">
            <SearchFilters
              filters={filters}
              onFiltersChange={setFilters}
              onSearch={handleSearch}
              isLoading={isLoading}
            />
          </aside>

          <main className="flex-1">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-slate-800">
                  {data?.pagination.total || 0} Properties
                </h2>
                <p className="text-slate-600 mt-1">
                  {filters.city && filters.city !== 'all' ? `in ${filters.city}` : 'across all locations'}
                </p>
              </div>
              
              <div className="flex items-center space-x-4 mt-4 sm:mt-0">
                <Button 
                  variant="outline"
                  className="flex items-center space-x-2"
                >
                  <Grid className="h-4 w-4" />
                  <span>Grid View</span>
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setShowMapModal(true)}
                  className="flex items-center space-x-2"
                >
                  <Map className="h-4 w-4" />
                  <span>Show Map</span>
                </Button>
              </div>
            </div>

            {/* Property Grid */}
            <PropertyGrid
              properties={data?.properties || []}
              loading={isLoading}
              error={error?.message || null}
              onPropertyClick={handlePropertyClick}
              onShowAmenities={handleShowAmenities}
            />

            {/* Pagination */}
            {data && data.pagination.totalPages > 1 && (
              <PaginationControls
                currentPage={currentPage}
                totalPages={data.pagination.totalPages}
                totalItems={data.pagination.total}
                itemsPerPage={data.pagination.limit}
                onPageChange={setCurrentPage}
              />
            )}
          </main>
        </div>
      </div>

      {/* Property Modal */}
      <PropertyModal
        property={selectedProperty}
        isOpen={showPropertyModal}
        onClose={() => {
          setShowPropertyModal(false);
          setSelectedProperty(null);
        }}
      />

      {/* Google Maps Modal */}
      <GoogleMapModal
        isOpen={showMapModal}
        onClose={() => setShowMapModal(false)}
        properties={data?.properties || []}
      />
    </div>
  );
}
