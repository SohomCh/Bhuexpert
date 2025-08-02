import { useEffect, useRef, useState } from 'react';
import { Property } from '@/types/property';

interface SimpleMapProps {
  properties: Property[];
  selectedProperty?: Property | null;
  onPropertySelect?: (property: Property) => void;
  className?: string;
  height?: string;
}

export function SimpleMap({ 
  properties, 
  selectedProperty, 
  onPropertySelect, 
  className = '',
  height = '500px'
}: SimpleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [apiKey, setApiKey] = useState<string>('');

  // Fetch API key and load Google Maps
  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        // Check if already loaded
        if (window.google && window.google.maps) {
          setIsLoaded(true);
          return;
        }

        // Check if script is already loading
        const existingScript = document.getElementById('google-maps-script');
        if (existingScript) {
          existingScript.addEventListener('load', () => setIsLoaded(true));
          return;
        }

        // Fetch API key
        const response = await fetch('/api/config');
        const config = await response.json();
        const key = config.googleMapsApiKey;
        setApiKey(key);

        if (!key) {
          console.error('No Google Maps API key available');
          return;
        }

        // Load Google Maps script
        const script = document.createElement('script');
        script.id = 'google-maps-script';
        script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
          setIsLoaded(true);
        };
        
        script.onerror = () => {
          console.error('Failed to load Google Maps script');
        };
        
        document.head.appendChild(script);
      } catch (error) {
        console.error('Failed to load Google Maps configuration:', error);
      }
    };

    loadGoogleMaps();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current || !window.google?.maps) return;

    const center = selectedProperty?.location.coordinates || 
                  (properties.length > 0 ? properties[0].location.coordinates : { lat: 12.9716, lng: 77.5946 });

    const map = new window.google.maps.Map(mapRef.current, {
      zoom: selectedProperty ? 15 : 12,
      center,
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
    });

    mapInstanceRef.current = map;
  }, [isLoaded, selectedProperty]);

  // Add property markers
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google?.maps || !isLoaded) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    properties.forEach(property => {
      const marker = new window.google.maps.Marker({
        position: property.location.coordinates,
        map: mapInstanceRef.current,
        title: property.title,
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 12px; min-width: 220px; font-family: Arial, sans-serif;">
            <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #1f2937;">${property.title}</h3>
            <p style="margin: 0 0 6px 0; font-size: 13px; color: #6b7280;">${property.location.address}</p>
            <p style="margin: 0 0 8px 0; font-size: 18px; font-weight: bold; color: #059669;">₹${(parseFloat(property.price) / 10000000).toFixed(1)} Cr</p>
            <div style="font-size: 13px; color: #4b5563; margin-bottom: 8px;">
              ${property.bedrooms} BHK • ${property.area} sq ft • ${property.propertyType.charAt(0).toUpperCase() + property.propertyType.slice(1)}
            </div>
            <div style="margin-top: 8px;">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${property.location.coordinates.lat},${property.location.coordinates.lng}" 
                 target="_blank" 
                 style="color: #3b82f6; text-decoration: none; font-size: 12px;">
                📍 Get Directions
              </a>
            </div>
          </div>
        `,
      });

      marker.addListener('click', () => {
        infoWindow.open(mapInstanceRef.current, marker);
        if (onPropertySelect) {
          onPropertySelect(property);
        }
      });

      markersRef.current.push(marker);
    });
  }, [properties, selectedProperty, onPropertySelect, isLoaded]);

  if (!isLoaded) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 rounded-lg`} style={{ height }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={mapRef} 
      className={`${className} rounded-lg`} 
      style={{ height, width: '100%' }}
    />
  );
}