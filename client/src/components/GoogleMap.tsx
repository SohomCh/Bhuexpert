import { useEffect, useRef, useState } from 'react';
import { Property, NearbyAmenity } from '@/types/property';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { MapPin, Navigation, Zap } from 'lucide-react';

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

interface GoogleMapProps {
  properties: Property[];
  selectedProperty?: Property | null;
  onPropertySelect?: (property: Property) => void;
  nearbyAmenities?: { [key: string]: NearbyAmenity[] };
  className?: string;
  height?: string;
}

const amenityTypeConfig = {
  school: { label: 'Schools', color: '#10B981', icon: '🎓' },
  hospital: { label: 'Hospitals', color: '#EF4444', icon: '🏥' },
  restaurant: { label: 'Restaurants', color: '#F59E0B', icon: '🍽️' },
  shopping_mall: { label: 'Malls', color: '#8B5CF6', icon: '🛒' },
  subway_station: { label: 'Transport', color: '#06B6D4', icon: '🚇' },
};

export function GoogleMap({ 
  properties, 
  selectedProperty, 
  onPropertySelect, 
  nearbyAmenities = {},
  className = '',
  height = '500px'
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showAmenityTypes, setShowAmenityTypes] = useState<string[]>([]);

  // Load Google Maps script
  useEffect(() => {
    if (window.google && window.google.maps) {
      setIsLoaded(true);
      return;
    }

    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      existingScript.addEventListener('load', () => setIsLoaded(true));
      return;
    }

    // Fetch API key from server and load Google Maps
    const loadGoogleMaps = async () => {
      try {
        const response = await fetch('/api/config');
        const config = await response.json();
        const apiKey = config.googleMapsApiKey;

        (window as any).initMap = () => {
          setIsLoaded(true);
        };

        const script = document.createElement('script');
        script.id = 'google-maps-script';
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap&libraries=places&loading=async`;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      } catch (error) {
        console.error('Failed to load Google Maps configuration:', error);
        // Fallback without API key for demo purposes
        setIsLoaded(false);
      }
    };

    loadGoogleMaps();

    return () => {
      if ((window as any).initMap) {
        delete (window as any).initMap;
      }
    };
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current || !window.google || !window.google.maps) return;

    const center = selectedProperty?.location.coordinates || 
                  (properties.length > 0 ? properties[0].location.coordinates : { lat: 12.9716, lng: 77.5946 });

    const map = new window.google.maps.Map(mapRef.current, {
      zoom: selectedProperty ? 15 : 12,
      center,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ],
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
    });

    mapInstanceRef.current = map;
  }, [isLoaded, selectedProperty]);

  // Add property markers
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    properties.forEach(property => {
      const marker = new window.google.maps.Marker({
        position: property.location.coordinates,
        map: mapInstanceRef.current,
        title: property.title,
        icon: {
          url: selectedProperty?.id === property.id ? 
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNFRjQ0NDQiLz4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTAiIGZpbGw9IndoaXRlIi8+Cjx0ZXh0IHg9IjE2IiB5PSIyMCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1zaXplPSIxMiIgZm9udC1mYW1pbHk9IkFyaWFsIiBmaWxsPSIjMzMzIj7wn4+gPC90ZXh0Pgo8L3N2Zz4K' :
            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTIiIGZpbGw9IiMzQjgyRjYiLz4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iOCIgZmlsbD0id2hpdGUiLz4KPHN2ZyB4PSI4IiB5PSI4IiB3aWR0aD0iOCIgaGVpZ2h0PSI4IiB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiPgo8cGF0aCBkPSJNMyA5TDEyIDJMMjEgOVYyMEEyIDIgMCAwMTE5IDIySDVBMiAyIDAgMDEzIDIwVjlaIiBzdHJva2U9IiMzMzMiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+CjwvcGF0aD4KPC9zdmc+Cjwvc3ZnPgo=',
          scaledSize: new window.google.maps.Size(selectedProperty?.id === property.id ? 32 : 24, selectedProperty?.id === property.id ? 32 : 24),
        },
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 8px; min-width: 200px;">
            <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">${property.title}</h3>
            <p style="margin: 0 0 4px 0; font-size: 12px; color: #666;">${property.location.address}</p>
            <p style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #3B82F6;">₹${(parseFloat(property.price) / 10000000).toFixed(1)} Cr</p>
            <div style="font-size: 12px; color: #666;">
              ${property.bedrooms} BHK • ${property.area} sq ft • ${property.propertyType}
            </div>
          </div>
        `,
      });

      marker.addListener('click', () => {
        if (onPropertySelect) {
          onPropertySelect(property);
        }
        infoWindow.open(mapInstanceRef.current, marker);
      });

      markersRef.current.push(marker);
    });
  }, [properties, selectedProperty, onPropertySelect]);

  // Add amenity markers
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google || !selectedProperty) return;

    // Clear existing amenity markers
    const amenityMarkers = markersRef.current.filter(m => m.amenityType);
    amenityMarkers.forEach(marker => marker.setMap(null));
    markersRef.current = markersRef.current.filter(m => !m.amenityType);

    showAmenityTypes.forEach(type => {
      const amenities = nearbyAmenities[type] || [];
      const config = amenityTypeConfig[type as keyof typeof amenityTypeConfig];
      
      amenities.forEach(amenity => {
        const marker = new window.google.maps.Marker({
          position: amenity.coordinates,
          map: mapInstanceRef.current,
          title: amenity.name,
          icon: {
            url: `data:image/svg+xml;base64,${btoa(`
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="10" cy="10" r="10" fill="${config.color}"/>
                <text x="10" y="14" text-anchor="middle" font-size="10" fill="white">${config.icon}</text>
              </svg>
            `)}`,
            scaledSize: new window.google.maps.Size(20, 20),
          },
        });

        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; min-width: 150px;">
              <h4 style="margin: 0 0 4px 0; font-size: 13px; font-weight: bold;">${amenity.name}</h4>
              <p style="margin: 0 0 4px 0; font-size: 11px; color: #666;">${amenity.address}</p>
              <div style="font-size: 11px;">
                <div>📍 ${amenity.distance.toFixed(1)} km away</div>
                ${amenity.duration ? `<div>⏱️ ${amenity.duration}</div>` : ''}
                ${amenity.rating ? `<div>⭐ ${amenity.rating.toFixed(1)} rating</div>` : ''}
              </div>
            </div>
          `,
        });

        marker.addListener('click', () => {
          infoWindow.open(mapInstanceRef.current, marker);
        });

        marker.amenityType = type;
        markersRef.current.push(marker);
      });
    });
  }, [nearbyAmenities, showAmenityTypes, selectedProperty]);

  const handleAmenityToggle = (type: string) => {
    setShowAmenityTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
    return (
      <div className={`bg-slate-100 rounded-lg flex items-center justify-center ${className}`} style={{ height }}>
        <div className="text-center p-8">
          <MapPin className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">Google Maps Integration</h3>
          <p className="text-slate-500 text-sm mb-4">
            To enable interactive maps with property locations and nearby amenities,
            please configure your Google Maps API key.
          </p>
          <div className="text-xs text-slate-400">
            Add VITE_GOOGLE_MAPS_API_KEY to your environment variables
          </div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className={`bg-slate-100 rounded-lg flex items-center justify-center ${className}`} style={{ height }}>
        <div className="text-center">
          <Zap className="h-8 w-8 text-slate-400 mx-auto mb-2 animate-pulse" />
          <div className="text-slate-600">Loading map...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div ref={mapRef} style={{ height, width: '100%' }} className="rounded-lg" />
      
      {/* Map Controls */}
      {selectedProperty && (
        <Card className="absolute top-4 right-4 shadow-lg max-w-xs">
          <CardContent className="p-3">
            <h4 className="font-medium text-slate-800 text-sm mb-2">Show Nearby</h4>
            <div className="space-y-2">
              {Object.entries(amenityTypeConfig).map(([type, config]) => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={`amenity-${type}`}
                    checked={showAmenityTypes.includes(type)}
                    onCheckedChange={() => handleAmenityToggle(type)}
                  />
                  <Label htmlFor={`amenity-${type}`} className="text-xs text-slate-600 flex items-center">
                    <span className="mr-1">{config.icon}</span>
                    {config.label}
                  </Label>
                </div>
              ))}
            </div>
            
            {selectedProperty && (
              <Button
                variant="outline"
                size="sm"
                className="w-full mt-3 text-xs"
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedProperty.location.coordinates.lat},${selectedProperty.location.coordinates.lng}`;
                  window.open(url, '_blank');
                }}
              >
                <Navigation className="h-3 w-3 mr-1" />
                Get Directions
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}