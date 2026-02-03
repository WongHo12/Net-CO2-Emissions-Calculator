import { useState } from 'react';
import { Card } from '@/app/components/ui/card';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Ship, Plane, Truck, Settings, MapPin, Route } from 'lucide-react';

/**
 * Table 12: Transport Mode Emission Factors (IMMC 2026)
 */
export interface TransportModeSpec {
  id: string;
  category: string;
  name: string;
  capacity_t: number;
  ef_kgco2_per_tkm: number;
  isSurcharge?: boolean;
}

export const TRANSPORT_MODES: TransportModeSpec[] = [
  // I. Maritime Logistics (Sea Freight)
  { id: 'sea_ulcv', category: 'Maritime', name: 'Ultra-Large Container Vessel', capacity_t: 220000, ef_kgco2_per_tkm: 0.008 },
  { id: 'sea_panamax', category: 'Maritime', name: 'New Panamax Vessel', capacity_t: 120000, ef_kgco2_per_tkm: 0.010 },
  { id: 'sea_feeder', category: 'Maritime', name: 'Regional Feeder (Handysize)', capacity_t: 15000, ef_kgco2_per_tkm: 0.022 },
  { id: 'sea_coaster', category: 'Maritime', name: 'Coastal Coaster', capacity_t: 5000, ef_kgco2_per_tkm: 0.035 },
  { id: 'sea_reefer_surcharge', category: 'Maritime', name: 'Reefer Surcharge (Sea)', capacity_t: 0, ef_kgco2_per_tkm: 0.011, isSurcharge: true },
  
  // II. Aviation Logistics (Air Freight)
  { id: 'air_freighter', category: 'Aviation', name: 'Dedicated Freighter (B747-8F)', capacity_t: 130, ef_kgco2_per_tkm: 0.650 },
  { id: 'air_widebody', category: 'Aviation', name: 'Wide-Body Pax Belly (B777)', capacity_t: 25, ef_kgco2_per_tkm: 0.550 },
  { id: 'air_regional', category: 'Aviation', name: 'Regional Jet Belly (A320/B737)', capacity_t: 3, ef_kgco2_per_tkm: 0.820 },
  
  // III. Land Logistics (Road & Rail)
  { id: 'land_rail', category: 'Land', name: 'Electric Rail Freight (Europe)', capacity_t: 2000, ef_kgco2_per_tkm: 0.018 },
  { id: 'land_hgv', category: 'Land', name: 'Heavy Goods Vehicle (HGV 40t)', capacity_t: 24, ef_kgco2_per_tkm: 0.092 },
  { id: 'land_lgv', category: 'Land', name: 'Light Goods Vehicle (LGV)', capacity_t: 1.2, ef_kgco2_per_tkm: 0.280 },
  { id: 'land_evan', category: 'Land', name: 'Electric Van (e-LGV)', capacity_t: 1.0, ef_kgco2_per_tkm: 0.095 },
  { id: 'land_coldchain_surcharge', category: 'Land', name: 'Cold Chain Surcharge (Land)', capacity_t: 0, ef_kgco2_per_tkm: 0.045, isSurcharge: true },
];

/**
 * Table 13: Geodesic and Navigational Distances to Hong Kong (IMMC 2026)
 */
export interface OriginDistance {
  id: string;
  region: string;
  city: string;
  country: string;
  pathType: string;
  distance_km: number;
  routeContext: string;
}

export const ORIGIN_DISTANCES: OriginDistance[] = [
  // A. European Origins
  { id: 'eu_rotterdam', region: 'Europe', city: 'Rotterdam', country: 'NL', pathType: 'Sea (Suez)', distance_km: 18500, routeContext: 'via Strait of Malacca' },
  { id: 'eu_rotterdam_air', region: 'Europe', city: 'Rotterdam', country: 'NL', pathType: 'Air', distance_km: 9150, routeContext: 'Russia Corridor' },
  { id: 'eu_hamburg', region: 'Europe', city: 'Hamburg', country: 'DE', pathType: 'Sea (Suez)', distance_km: 18800, routeContext: 'via English Channel' },
  { id: 'eu_hamburg_air', region: 'Europe', city: 'Hamburg', country: 'DE', pathType: 'Air', distance_km: 8950, routeContext: 'Polar Route' },
  { id: 'eu_genoa', region: 'Europe', city: 'Genoa', country: 'IT', pathType: 'Sea (Suez)', distance_km: 16600, routeContext: 'Med. Shortcut' },
  { id: 'eu_london', region: 'Europe', city: 'London', country: 'UK', pathType: 'Air (LHR)', distance_km: 9600, routeContext: 'Trans-Siberian' },
  
  // B. SE Asian & Regional Origins
  { id: 'sea_singapore', region: 'SE Asia', city: 'Singapore', country: 'SG', pathType: 'Sea (Feeder)', distance_km: 2650, routeContext: 'Main shipping lane' },
  { id: 'sea_singapore_air', region: 'SE Asia', city: 'Singapore', country: 'SG', pathType: 'Air (SIN)', distance_km: 2590, routeContext: 'Linear flight path' },
  { id: 'sea_bangkok', region: 'SE Asia', city: 'Bangkok', country: 'TH', pathType: 'Sea (Gulf)', distance_km: 2850, routeContext: 'via Laem Chabang' },
  { id: 'sea_bangkok_air', region: 'SE Asia', city: 'Bangkok', country: 'TH', pathType: 'Air (BKK)', distance_km: 1750, routeContext: 'Short haul' },
  { id: 'sea_hcm', region: 'SE Asia', city: 'Ho Chi Minh', country: 'VN', pathType: 'Sea', distance_km: 1600, routeContext: 'Nearest major port' },
  { id: 'sea_manila', region: 'SE Asia', city: 'Manila', country: 'PH', pathType: 'Sea', distance_km: 1150, routeContext: 'Cross-channel' },
  
  // C. East Asian Origins
  { id: 'ea_tokyo', region: 'East Asia', city: 'Tokyo', country: 'JP', pathType: 'Sea', distance_km: 2900, routeContext: 'via Taiwan Strait' },
  { id: 'ea_tokyo_air', region: 'East Asia', city: 'Tokyo', country: 'JP', pathType: 'Air (NRT)', distance_km: 2950, routeContext: 'Headwind factor' },
  { id: 'ea_taipei', region: 'East Asia', city: 'Taipei', country: 'TW', pathType: 'Air (TPE)', distance_km: 810, routeContext: 'Shortest intl. route' },
  
  // Local
  { id: 'local_hk', region: 'Local', city: 'Hong Kong', country: 'HK', pathType: 'Land', distance_km: 50, routeContext: 'Local delivery' },
];

interface AdvancedTransportSettingsProps {
  onTransportSelect: (transportMode: TransportModeSpec, origin: OriginDistance, applyColdChain: boolean) => void;
}

export function AdvancedTransportSettings({ onTransportSelect }: AdvancedTransportSettingsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedOriginId, setSelectedOriginId] = useState<string>('');
  const [selectedTransportId, setSelectedTransportId] = useState<string>('');
  const [applyColdChain, setApplyColdChain] = useState(false);

  const selectedOrigin = ORIGIN_DISTANCES.find(o => o.id === selectedOriginId);
  const selectedTransport = TRANSPORT_MODES.find(t => t.id === selectedTransportId);

  // Filter transport modes based on origin path type
  const getAvailableTransportModes = (): TransportModeSpec[] => {
    if (!selectedOrigin) return [];
    
    if (selectedOrigin.pathType.includes('Sea')) {
      return TRANSPORT_MODES.filter(t => t.category === 'Maritime' && !t.isSurcharge);
    } else if (selectedOrigin.pathType.includes('Air')) {
      return TRANSPORT_MODES.filter(t => t.category === 'Aviation');
    } else if (selectedOrigin.pathType.includes('Land')) {
      return TRANSPORT_MODES.filter(t => t.category === 'Land' && !t.isSurcharge);
    }
    return [];
  };

  const handleApply = () => {
    if (!selectedTransport || !selectedOrigin) {
      alert('Please select both origin and transport mode.');
      return;
    }
    
    onTransportSelect(selectedTransport, selectedOrigin, applyColdChain);
    setDialogOpen(false);
  };

  const getCategoryIcon = (category: string) => {
    if (category === 'Maritime') return <Ship className="size-4 text-blue-600" />;
    if (category === 'Aviation') return <Plane className="size-4 text-purple-600" />;
    if (category === 'Land') return <Truck className="size-4 text-green-600" />;
    return null;
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full" data-tour="advanced-transport">
          <Settings className="size-4 mr-2" />
          Advanced Transport Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Route className="size-5" />
            [FACTORS 2 & 3] Advanced Transport Configuration
          </DialogTitle>
          <DialogDescription>
            Select specific vehicle types and route distances from Tables 12 & 13 (IMMC 2026) for maximum accuracy
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Accuracy Notation */}
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
              {'>>>'} Accuracy Improvement Measures:
            </p>
            <ul className="text-[10px] text-muted-foreground space-y-1">
              <li>• <strong>[FACTOR 2]</strong> Transport Specifications: Fixes emission factors for specific vehicle types (Table 12)</li>
              <li>• <strong>[FACTOR 3]</strong> Route Distances: Fixes distance based on actual supply chain origins (Table 13)</li>
            </ul>
          </div>

          {/* Origin Selection */}
          <div className="space-y-2">
            <Label htmlFor="origin-select" className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="size-4" />
              [FACTOR 3] Select Origin City
            </Label>
            <Select value={selectedOriginId} onValueChange={setSelectedOriginId}>
              <SelectTrigger id="origin-select">
                <SelectValue placeholder="Choose origin city..." />
              </SelectTrigger>
              <SelectContent>
                {['Europe', 'SE Asia', 'East Asia', 'Local'].map(region => (
                  <div key={region}>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      {region}
                    </div>
                    {ORIGIN_DISTANCES.filter(o => o.region === region).map(origin => (
                      <SelectItem key={origin.id} value={origin.id}>
                        {origin.city}, {origin.country} ({origin.pathType}) - {origin.distance_km.toLocaleString()} km
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
            {selectedOrigin && (
              <div className="p-2 bg-muted/50 rounded text-xs">
                <p className="font-mono">
                  <strong>Distance:</strong> {selectedOrigin.distance_km.toLocaleString()} km
                </p>
                <p className="text-muted-foreground">{selectedOrigin.routeContext}</p>
              </div>
            )}
          </div>

          {/* Transport Mode Selection */}
          {selectedOrigin && (
            <div className="space-y-2">
              <Label htmlFor="transport-select" className="text-sm font-semibold flex items-center gap-2">
                {getCategoryIcon(selectedOrigin.pathType.includes('Sea') ? 'Maritime' : selectedOrigin.pathType.includes('Air') ? 'Aviation' : 'Land')}
                [FACTOR 2] Select Transport Mode
              </Label>
              <Select value={selectedTransportId} onValueChange={setSelectedTransportId}>
                <SelectTrigger id="transport-select">
                  <SelectValue placeholder="Choose vehicle type..." />
                </SelectTrigger>
                <SelectContent>
                  {getAvailableTransportModes().map(mode => (
                    <SelectItem key={mode.id} value={mode.id}>
                      {mode.name} (EF: {mode.ef_kgco2_per_tkm} kgCO₂/t·km)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedTransport && (
                <div className="p-3 bg-muted/50 rounded space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{selectedTransport.name}</span>
                    <Badge variant="outline">{selectedTransport.category}</Badge>
                  </div>
                  <div className="text-xs font-mono space-y-0.5">
                    <p>Capacity: {selectedTransport.capacity_t.toLocaleString()} tonnes</p>
                    <p>Emission Factor: {selectedTransport.ef_kgco2_per_tkm} kgCO₂/t·km</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Cold Chain Surcharge */}
          {selectedTransport && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Refrigeration Options</Label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="cold-chain"
                  checked={applyColdChain}
                  onChange={(e) => setApplyColdChain(e.target.checked)}
                  className="h-4 w-4"
                />
                <Label htmlFor="cold-chain" className="text-xs cursor-pointer">
                  Apply Cold Chain Surcharge (+{selectedTransport.category === 'Maritime' ? '0.011' : '0.045'} kgCO₂/t·km)
                </Label>
              </div>
            </div>
          )}

          {/* Calculation Preview */}
          {selectedTransport && selectedOrigin && (
            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
              <p className="text-xs font-semibold text-green-900 dark:text-green-100 mb-2">
                Emission Calculation Preview (per tonne of product):
              </p>
              <div className="font-mono text-xs space-y-1">
                <p>Base EF: {selectedTransport.ef_kgco2_per_tkm} kgCO₂/t·km</p>
                {applyColdChain && (
                  <p>Cold Chain: +{selectedTransport.category === 'Maritime' ? '0.011' : '0.045'} kgCO₂/t·km</p>
                )}
                <p className="font-bold">
                  Total EF: {(selectedTransport.ef_kgco2_per_tkm + (applyColdChain ? (selectedTransport.category === 'Maritime' ? 0.011 : 0.045) : 0)).toFixed(3)} kgCO₂/t·km
                </p>
                <p className="text-muted-foreground">× Distance: {selectedOrigin.distance_km.toLocaleString()} km</p>
                <p className="font-bold text-green-700 dark:text-green-400">
                  = {((selectedTransport.ef_kgco2_per_tkm + (applyColdChain ? (selectedTransport.category === 'Maritime' ? 0.011 : 0.045) : 0)) * selectedOrigin.distance_km).toFixed(2)} kgCO₂ per tonne
                </p>
              </div>
            </div>
          )}

          <Button onClick={handleApply} className="w-full" disabled={!selectedTransport || !selectedOrigin}>
            Apply Advanced Settings
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}