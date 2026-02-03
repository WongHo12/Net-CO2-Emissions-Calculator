import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { MapPin, Package, Thermometer, TrendingUp } from 'lucide-react';
import { 
  SupplierIntelligence, 
  calculateTransportEmission,
  getCarbonImpactColor,
  getRegionBadgeColor
} from '@/app/utils/supplier-intelligence';

interface LogisticsCardProps {
  supplier: SupplierIntelligence;
  productName?: string;
  mass_kg?: number;
  showCalculation?: boolean;
}

export function LogisticsCard({ 
  supplier, 
  productName, 
  mass_kg = 1,
  showCalculation = true 
}: LogisticsCardProps) {
  const emissionPerKg = calculateTransportEmission(supplier, mass_kg);
  const emissionDisplay = supplier.transport.modeType === 'vehicle_trips' 
    ? emissionPerKg.toFixed(3)
    : (emissionPerKg / mass_kg).toFixed(3);

  return (
    <Card className="border-2 border-gray-200 shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-4 py-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="text-3xl">{supplier.transport.icon}</div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">
                  {productName ? `📦 ${productName}` : '📦 LOGISTICS CARD'}
                </h3>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Supply Chain Intelligence</p>
            </div>
          </div>
          <div className="flex gap-1.5">
            <Badge 
              className={`${getRegionBadgeColor(supplier.region)} text-white text-xs px-2 py-0.5`}
            >
              {supplier.region === 'local' ? 'LOC' : supplier.region === 'asia' ? 'ASIA' : 'INT'}
            </Badge>
            {supplier.transport.mode === 'air' && (
              <Badge className="bg-red-500 text-white text-xs px-2 py-0.5">
                AIR
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Supplier Info Section */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="text-xs text-gray-500 font-medium mb-2">SUPPLIER INFO</div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="size-4 text-gray-400" />
              <span className="text-sm text-gray-600">Supplier</span>
            </div>
            <div className="text-right">
              <span className="font-bold text-gray-900">{supplier.name}</span>
              <span className="text-xs text-gray-500 ml-2">({supplier.id})</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-gray-400" />
              <span className="text-sm text-gray-600">Origin</span>
            </div>
            <span className="text-sm text-gray-900">
              {supplier.location.city}, {supplier.location.countryCode}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-gray-400" />
              <span className="text-sm text-gray-600">Distance</span>
            </div>
            <span className="font-mono font-bold text-gray-900">
              {supplier.distance_km.toLocaleString()} km
            </span>
          </div>
        </div>
      </div>

      {/* Transport Profile Section */}
      <div className="px-4 py-3 bg-gray-50">
        <div className="text-xs text-gray-500 font-medium mb-2">TRANSPORT PROFILE</div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{supplier.transport.icon}</span>
              <span className="text-sm text-gray-600">Mode</span>
            </div>
            <div className="text-right">
              <span className="font-semibold text-gray-900 capitalize">
                {supplier.transport.mode === 'van' ? 'Van' : 
                 supplier.transport.mode === 'truck' ? 'Truck' :
                 supplier.transport.mode === 'sea' ? 'Sea Freight' :
                 'Air Freight'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Thermometer className="size-4 text-gray-400" />
              <span className="text-sm text-gray-600">Refrigeration</span>
            </div>
            <Badge 
              variant={supplier.transport.refrigeration === 'ambient' ? 'outline' : 'default'}
              className="text-xs"
            >
              {supplier.transport.refrigeration === 'ambient' ? 'NO' : 'YES'}
            </Badge>
          </div>
          
          {showCalculation && (
            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="text-sm text-gray-600">Carbon Impact</span>
              <div className="text-right">
                <div className="font-mono font-bold text-gray-900">
                  {emissionDisplay} kg CO₂
                </div>
                <div className="text-xs text-gray-500">
                  {supplier.transport.modeType === 'vehicle_trips' ? 'per trip' : 'per kg'}
                </div>
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm text-gray-600">Impact Level</span>
            <Badge 
              className={`${getCarbonImpactColor(supplier.carbonImpact)} text-white text-xs px-2 py-0.5`}
            >
              {supplier.carbonImpact.toUpperCase().replace('-', ' ')}
            </Badge>
          </div>
        </div>
      </div>

      {/* Specialty Section */}
      <div className="px-4 py-3 border-t border-gray-200">
        <div className="text-xs text-gray-500 font-medium mb-2">SPECIALTY PRODUCTS</div>
        <div className="flex flex-wrap gap-1.5">
          {supplier.specialty.map((item, idx) => (
            <Badge key={idx} variant="outline" className="text-xs">
              {item}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}
