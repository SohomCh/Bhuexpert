import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Camera, Bed, Bath, Square } from 'lucide-react';
import { Property } from '@/types/property';

interface PropertyCardProps {
  property: Property;
  onClick: (id: string) => void;
  onShowAmenities: (id: string) => void;
}

export function PropertyCard({ property, onClick, onShowAmenities }: PropertyCardProps) {
  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(1)} Cr`;
    } else if (num >= 100000) {
      return `₹${(num / 100000).toFixed(0)} L`;
    }
    return `₹${num.toLocaleString()}`;
  };

  const getListedTime = (listedDate: string) => {
    const date = new Date(listedDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Listed today';
    if (diffDays <= 7) return `Listed ${diffDays} days ago`;
    if (diffDays <= 30) return `Listed ${Math.ceil(diffDays / 7)} week${Math.ceil(diffDays / 7) > 1 ? 's' : ''} ago`;
    return `Listed ${Math.ceil(diffDays / 30)} month${Math.ceil(diffDays / 30) > 1 ? 's' : ''} ago`;
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer"
      onClick={() => onClick(property.id)}
    >
      <div className="relative">
        <img 
          src={property.images[0] || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600'}
          alt={property.title}
          className="w-full h-48 object-cover"
        />
        
        {property.featured && (
          <div className="absolute top-4 left-4">
            <Badge className="bg-emerald-600 text-white">FEATURED</Badge>
          </div>
        )}
        
        <button 
          className="absolute top-4 right-4 bg-white/80 hover:bg-white p-2 rounded-full transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            // Handle save property
          }}
        >
          <Heart className="h-4 w-4 text-slate-400 hover:text-red-500" />
        </button>
        
        <div className="absolute bottom-4 left-4">
          <div className="flex items-center space-x-1 bg-black/50 text-white px-2 py-1 rounded-md text-xs">
            <Camera className="h-3 w-3" />
            <span>{property.images.length}</span>
          </div>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-slate-800 line-clamp-1">{property.title}</h3>
          <span className="text-lg font-bold text-primary-600">{formatPrice(property.price)}</span>
        </div>
        
        <p className="text-slate-600 text-sm mb-3">{property.location.address}</p>
        
        <div className="flex items-center space-x-4 text-sm text-slate-600 mb-3">
          <div className="flex items-center space-x-1">
            <Bed className="h-4 w-4" />
            <span>{property.bedrooms}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Bath className="h-4 w-4" />
            <span>{property.bathrooms}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Square className="h-4 w-4" />
            <span>{property.area.toLocaleString()} sq ft</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">{getListedTime(property.listedDate)}</span>
          <Button 
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onShowAmenities(property.id);
            }}
            className="text-primary-600 hover:text-primary-700"
          >
            View Amenities
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
