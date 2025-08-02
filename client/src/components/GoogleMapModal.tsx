import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GoogleMap } from './GoogleMap';
import { useNearbyAmenities } from '@/hooks/useNearbyAmenities';
import { Property } from '@/types/property';

interface GoogleMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties: Property[];
}

export function GoogleMapModal({ isOpen, onClose, properties = [] }: GoogleMapModalProps) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);

  const { data: nearbyData } = useNearbyAmenities({
    propertyId: selectedProperty?.id || '',
    enabled: !!selectedProperty?.id,
  });

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(1)} Cr`;
    } else if (num >= 100000) {
      return `₹${(num / 100000).toFixed(0)} L`;
    }
    return `₹${num.toLocaleString()}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="p-4 border-b border-slate-200">
          <DialogTitle className="text-xl font-semibold text-slate-800">
            Property Map View
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex h-[calc(90vh-120px)]">
          {/* Properties Sidebar */}
          <div className="w-80 bg-slate-50 p-4 overflow-y-auto">
            <div className="space-y-4">
              {/* Selected Property Info */}
              {selectedProperty && (
                <Card className="bg-white">
                  <CardContent className="p-4">
                    <h3 className="font-medium text-slate-800 mb-2">Selected Property</h3>
                    <div className="space-y-2">
                      <div className="font-semibold text-primary-600">{selectedProperty.title}</div>
                      <div className="text-sm text-slate-600">{selectedProperty.location.address}</div>
                      <div className="text-lg font-bold text-slate-800">{formatPrice(selectedProperty.price)}</div>
                      <div className="text-xs text-slate-500">
                        {selectedProperty.bedrooms} BHK • {selectedProperty.area} sq ft
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Properties List */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-medium text-slate-800 mb-3">All Properties ({properties.length})</h3>
                  <div className="space-y-2">
                    {properties.map((property) => (
                      <div 
                        key={property.id}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedProperty?.id === property.id 
                            ? 'border-primary-300 bg-primary-50' 
                            : 'border-slate-200 bg-white hover:border-primary-200'
                        }`}
                        onClick={() => setSelectedProperty(property)}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-medium text-slate-800 text-sm line-clamp-1">
                              {property.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              {property.location.address}
                            </div>
                            <div className="text-xs text-slate-600 mt-1">
                              {property.bedrooms} BHK • {property.area} sq ft
                            </div>
                          </div>
                          <div className="text-sm font-medium text-primary-600 ml-2">
                            {formatPrice(property.price)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Map Container */}
          <div className="flex-1">
            <GoogleMap
              properties={properties}
              selectedProperty={selectedProperty}
              onPropertySelect={setSelectedProperty}
              nearbyAmenities={nearbyData?.amenities}
              className="w-full"
              height="100%"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
