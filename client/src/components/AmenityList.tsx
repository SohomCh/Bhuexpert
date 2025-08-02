import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, Navigation } from 'lucide-react';
import { NearbyAmenity } from '@/types/property';

interface AmenityListProps {
  amenities: { [key: string]: NearbyAmenity[] };
  loading: boolean;
  propertyLocation: { lat: number; lng: number };
  activeTypes: string[];
  onTypeToggle: (type: string) => void;
  onRefresh: () => void;
}

const amenityTypeConfig = {
  school: { label: 'Schools', icon: '🎓', color: 'bg-blue-100 text-blue-800' },
  hospital: { label: 'Hospitals', icon: '🏥', color: 'bg-red-100 text-red-800' },
  restaurant: { label: 'Restaurants', icon: '🍽️', color: 'bg-orange-100 text-orange-800' },
  shopping_mall: { label: 'Malls', icon: '🛒', color: 'bg-purple-100 text-purple-800' },
  subway_station: { label: 'Transport', icon: '🚇', color: 'bg-green-100 text-green-800' },
};

export function AmenityList({
  amenities,
  loading,
  propertyLocation,
  activeTypes,
  onTypeToggle,
  onRefresh,
}: AmenityListProps) {
  const getDirectionsUrl = (amenity: NearbyAmenity) => {
    return `https://www.google.com/maps/dir/${propertyLocation.lat},${propertyLocation.lng}/${amenity.coordinates.lat},${amenity.coordinates.lng}`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">Nearby Places</h3>
            <Skeleton className="h-8 w-20" />
          </div>
          
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div>
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <div className="text-right">
                  <Skeleton className="h-4 w-16 mb-1" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-800">Nearby Places</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="flex items-center space-x-1"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </Button>
        </div>
        
        {/* Amenity Type Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(amenityTypeConfig).map(([type, config]) => (
            <Badge
              key={type}
              variant={activeTypes.includes(type) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => onTypeToggle(type)}
            >
              <span className="mr-1">{config.icon}</span>
              {config.label}
            </Badge>
          ))}
        </div>

        {/* Amenity Lists */}
        <div className="space-y-4 max-h-64 overflow-y-auto">
          {activeTypes.map((type) => {
            const typeAmenities = amenities[type] || [];
            if (typeAmenities.length === 0) return null;

            const config = amenityTypeConfig[type as keyof typeof amenityTypeConfig];
            
            return (
              <div key={type}>
                <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center">
                  <span className="mr-2">{config.icon}</span>
                  {config.label}
                </h4>
                <div className="space-y-2">
                  {typeAmenities.slice(0, 3).map((amenity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${config.color}`}>
                          {config.icon}
                        </div>
                        <div>
                          <div className="font-medium text-slate-800 text-sm">{amenity.name}</div>
                          <div className="text-xs text-slate-500">{amenity.address}</div>
                          {amenity.rating && (
                            <div className="text-xs text-yellow-600">
                              ⭐ {amenity.rating.toFixed(1)}
                              {amenity.userRatingsTotal && ` (${amenity.userRatingsTotal})`}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-slate-800">
                          {amenity.distance.toFixed(1)} km
                        </div>
                        {amenity.duration && (
                          <div className="text-xs text-slate-500">{amenity.duration}</div>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-1 p-0 h-auto text-xs text-blue-600 hover:text-blue-700"
                          onClick={() => window.open(getDirectionsUrl(amenity), '_blank')}
                        >
                          <Navigation className="h-3 w-3 mr-1" />
                          Directions
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
