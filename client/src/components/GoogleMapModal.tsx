import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Map, Plus, Minus, RotateCcw } from 'lucide-react';

interface GoogleMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  properties?: any[];
}

export function GoogleMapModal({ isOpen, onClose, properties = [] }: GoogleMapModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden p-0">
        <DialogHeader className="p-4 border-b border-slate-200">
          <DialogTitle className="text-xl font-semibold text-slate-800">
            Property Map View
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex h-[calc(90vh-120px)]">
          {/* Map Controls Sidebar */}
          <div className="w-80 bg-slate-50 p-4 overflow-y-auto">
            <div className="space-y-4">
              {/* Map Filters */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-medium text-slate-800 mb-3">Map Options</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="show-properties" defaultChecked />
                      <Label htmlFor="show-properties" className="text-sm text-slate-600">
                        Show Properties
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="show-schools" />
                      <Label htmlFor="show-schools" className="text-sm text-slate-600">
                        Show Schools
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="show-hospitals" />
                      <Label htmlFor="show-hospitals" className="text-sm text-slate-600">
                        Show Hospitals
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="show-transport" />
                      <Label htmlFor="show-transport" className="text-sm text-slate-600">
                        Show Transport
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Nearby Properties */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-medium text-slate-800 mb-3">Nearby Properties</h3>
                  <div className="space-y-2">
                    {properties.slice(0, 5).map((property, index) => (
                      <div 
                        key={index}
                        className="p-3 bg-white rounded-lg border border-slate-200 hover:border-primary-300 cursor-pointer transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium text-slate-800 text-sm">
                              {property.title || `Property ${index + 1}`}
                            </div>
                            <div className="text-xs text-slate-500">
                              {property.location?.address || 'Location'}
                            </div>
                          </div>
                          <div className="text-sm font-medium text-primary-600">
                            {property.price || '₹--'}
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
          <div className="flex-1 relative">
            {/* Google Maps Placeholder */}
            <div className="w-full h-full bg-slate-200 flex items-center justify-center">
              <div className="text-center">
                <Map className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                <div className="text-slate-600 font-medium text-lg">Interactive Google Maps</div>
                <div className="text-sm text-slate-500 mt-1">
                  Properties • Amenities • Navigation
                </div>
                <div className="mt-4 text-xs text-slate-400 max-w-md">
                  This would display an interactive Google Maps component with property markers, 
                  nearby amenities, and clustering functionality. Google Maps JavaScript API 
                  integration would be implemented here.
                </div>
              </div>
            </div>

            {/* Map Legend */}
            <Card className="absolute top-4 right-4 shadow-lg">
              <CardContent className="p-3">
                <h4 className="font-medium text-slate-800 text-sm mb-2">Legend</h4>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-primary-600 rounded-full"></div>
                    <span className="text-slate-600">Properties</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-emerald-600 rounded-full"></div>
                    <span className="text-slate-600">Schools</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                    <span className="text-slate-600">Hospitals</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-orange-600 rounded-full"></div>
                    <span className="text-slate-600">Transport</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Map Controls */}
            <Card className="absolute bottom-4 left-4 shadow-lg">
              <CardContent className="p-2">
                <div className="flex flex-col space-y-2">
                  <Button variant="ghost" size="sm" title="Zoom In">
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" title="Zoom Out">
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" title="Reset View">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
