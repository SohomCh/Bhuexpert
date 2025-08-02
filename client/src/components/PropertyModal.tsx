import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AmenityList } from './AmenityList';
import { GoogleMap } from './GoogleMap';
import { Camera, MapPin, Bed, Bath, Square, Heart, Check } from 'lucide-react';
import { Property } from '@/types/property';
import { useNearbyAmenities } from '@/hooks/useNearbyAmenities';

interface PropertyModalProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PropertyModal({ property, isOpen, onClose }: PropertyModalProps) {
  const [activeAmenityTypes, setActiveAmenityTypes] = useState([
    'school', 'hospital', 'restaurant', 'shopping_mall', 'subway_station'
  ]);

  const { data: nearbyData, isLoading: amenitiesLoading, refetch } = useNearbyAmenities({
    propertyId: property?.id || '',
    types: activeAmenityTypes,
    enabled: isOpen && !!property?.id,
  });

  if (!property) return null;

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(1)} Crores`;
    } else if (num >= 100000) {
      return `₹${(num / 100000).toFixed(0)} Lakhs`;
    }
    return `₹${num.toLocaleString()}`;
  };

  const handleAmenityTypeToggle = (type: string) => {
    setActiveAmenityTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden p-0">
        <div className="flex flex-col lg:flex-row h-full">
          {/* Property Images Section */}
          <div className="lg:w-1/2 bg-slate-100">
            <div className="relative h-64 lg:h-full">
              <img 
                src={property.images[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=800'}
                alt={property.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              <div className="absolute bottom-4 left-4 right-4">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center space-x-2">
                    <Camera className="h-4 w-4" />
                    <span>{property.images.length} Photos</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="bg-white/20 hover:bg-white/30 text-white"
                  >
                    View All
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Property Details Section */}
          <div className="lg:w-1/2 overflow-y-auto">
            <div className="p-6">
              <DialogHeader className="mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <DialogTitle className="text-2xl font-bold text-slate-800 mb-2">
                      {property.title}
                    </DialogTitle>
                    <p className="text-slate-600 flex items-center">
                      <MapPin className="h-4 w-4 mr-2" />
                      {property.location.address}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary-600">
                      {formatPrice(property.price)}
                    </div>
                    {property.pricePerSqft && (
                      <div className="text-sm text-slate-500">
                        ₹{parseFloat(property.pricePerSqft).toLocaleString()} per sq ft
                      </div>
                    )}
                  </div>
                </div>
              </DialogHeader>

              {/* Property Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-800 flex items-center justify-center">
                    <Bed className="h-5 w-5 mr-1" />
                    {property.bedrooms}
                  </div>
                  <div className="text-sm text-slate-600">Bedrooms</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-800 flex items-center justify-center">
                    <Bath className="h-5 w-5 mr-1" />
                    {property.bathrooms}
                  </div>
                  <div className="text-sm text-slate-600">Bathrooms</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-800 flex items-center justify-center">
                    <Square className="h-5 w-5 mr-1" />
                    {property.area.toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-600">Sq Ft</div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="font-semibold text-slate-800 mb-2">Description</h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {property.description}
                </p>
              </div>

              {/* Property Type & Status */}
              <div className="flex items-center space-x-2 mb-6">
                <Badge variant="outline" className="capitalize">
                  {property.propertyType}
                </Badge>
                <Badge 
                  variant={property.status === 'active' ? 'default' : 'secondary'}
                  className="capitalize"
                >
                  {property.status}
                </Badge>
                {property.featured && (
                  <Badge className="bg-emerald-600">Featured</Badge>
                )}
              </div>

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-800 mb-3">Property Amenities</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {property.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <Check className="h-4 w-4 text-emerald-600" />
                        <span className="text-slate-600">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Property Map */}
              <div className="mb-6">
                <h3 className="font-semibold text-slate-800 mb-3">Location & Nearby Places</h3>
                <GoogleMap
                  properties={[property]}
                  selectedProperty={property}
                  nearbyAmenities={nearbyData?.amenities}
                  className="w-full"
                  height="300px"
                />
              </div>

              {/* Nearby Amenities */}
              <div className="mb-6">
                <AmenityList
                  amenities={nearbyData?.amenities || {}}
                  loading={amenitiesLoading}
                  propertyLocation={property.location.coordinates}
                  activeTypes={activeAmenityTypes}
                  onTypeToggle={handleAmenityTypeToggle}
                  onRefresh={() => refetch()}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-slate-200">
                <Button className="flex-1">
                  Schedule Visit
                </Button>
                <Button variant="outline" className="flex-1">
                  Contact Agent
                </Button>
                <Button variant="outline" size="icon">
                  <Heart className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
