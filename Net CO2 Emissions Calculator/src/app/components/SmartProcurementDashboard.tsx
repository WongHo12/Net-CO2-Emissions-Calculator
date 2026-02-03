import { useState } from 'react';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Separator } from '@/app/components/ui/separator';
import { Truck, Ship, Plane, MapPin, Package, Plus, Calculator, Trash2, ShoppingCart, AlertCircle } from 'lucide-react';

// ========== EMISSION FACTORS (EPA 2025) ==========
export const EF_CONSTANTS = {
  van: 0.245,      // kg CO2e/km (vehicle trip)
  truck: 0.806,    // kg CO2e/km (vehicle trip)
  sea: 0.053,      // kg CO2e/tkm (freight mass)
  air: 0.744       // kg CO2e/tkm (freight mass)
};

// ========== TYPE DEFINITIONS ==========
export type TransportModeType = 'van' | 'truck' | 'sea' | 'air';
export type ModeCalculationType = 'vehicle_trips' | 'freight_mass';

export interface SupplierProfile {
  id: string;
  label: string;
  config: {
    mode_type: ModeCalculationType;
    mode_factor: number;
    distance_km: number;
    mode_name: TransportModeType;
  };
}

export interface ProductCategoryConfig {
  categoryName: string;
  suppliers: SupplierProfile[];
}

// ========== PRODUCT CATALOG (Smart Profiles) ==========
export const PRODUCT_CATALOG: ProductCategoryConfig[] = [
  {
    categoryName: "Beef",
    suppliers: [
      {
        id: "beef_local_01",
        label: "Local Farm (Yuen Long)",
        config: {
          mode_type: "vehicle_trips",
          mode_factor: EF_CONSTANTS.van,
          distance_km: 45,
          mode_name: "van"
        }
      },
      {
        id: "beef_import_br",
        label: "Brazil Import (Frozen)",
        config: {
          mode_type: "freight_mass",
          mode_factor: EF_CONSTANTS.sea,
          distance_km: 11000,
          mode_name: "sea"
        }
      },
      {
        id: "beef_reg_gd",
        label: "Guangdong Hub (Truck)",
        config: {
          mode_type: "freight_mass",
          mode_factor: EF_CONSTANTS.truck,
          distance_km: 180,
          mode_name: "truck"
        }
      }
    ]
  },
  {
    categoryName: "Rice",
    suppliers: [
      {
        id: "rice_thai",
        label: "Thai Hom Mali (Sea)",
        config: {
          mode_type: "freight_mass",
          mode_factor: EF_CONSTANTS.sea,
          distance_km: 1700,
          mode_name: "sea"
        }
      },
      {
        id: "rice_local",
        label: "Local Hong Kong Supplier",
        config: {
          mode_type: "vehicle_trips",
          mode_factor: EF_CONSTANTS.van,
          distance_km: 30,
          mode_name: "van"
        }
      }
    ]
  },
  {
    categoryName: "Chicken",
    suppliers: [
      {
        id: "chicken_local_01",
        label: "Local Farm (Tai Po)",
        config: {
          mode_type: "vehicle_trips",
          mode_factor: EF_CONSTANTS.van,
          distance_km: 35,
          mode_name: "van"
        }
      },
      {
        id: "chicken_reg_01",
        label: "Shenzhen Supplier (Truck)",
        config: {
          mode_type: "freight_mass",
          mode_factor: EF_CONSTANTS.truck,
          distance_km: 120,
          mode_name: "truck"
        }
      }
    ]
  },
  {
    categoryName: "Cheese",
    suppliers: [
      {
        id: "cheese_local_01",
        label: "Hong Kong Dairy",
        config: {
          mode_type: "vehicle_trips",
          mode_factor: EF_CONSTANTS.van,
          distance_km: 25,
          mode_name: "van"
        }
      },
      {
        id: "cheese_aus_01",
        label: "Australia Import (Sea)",
        config: {
          mode_type: "freight_mass",
          mode_factor: EF_CONSTANTS.sea,
          distance_km: 7400,
          mode_name: "sea"
        }
      },
      {
        id: "cheese_fr_01",
        label: "French Cheese (Air)",
        config: {
          mode_type: "freight_mass",
          mode_factor: EF_CONSTANTS.air,
          distance_km: 9600,
          mode_name: "air"
        }
      }
    ]
  },
  {
    categoryName: "Beverages",
    suppliers: [
      {
        id: "bev_local_01",
        label: "Local Distributor",
        config: {
          mode_type: "vehicle_trips",
          mode_factor: EF_CONSTANTS.van,
          distance_km: 20,
          mode_name: "van"
        }
      },
      {
        id: "bev_thai_01",
        label: "Thai Beverage Corp (Sea)",
        config: {
          mode_type: "freight_mass",
          mode_factor: EF_CONSTANTS.sea,
          distance_km: 2300,
          mode_name: "sea"
        }
      }
    ]
  }
];

// ========== CALCULATION FUNCTION ==========
function calculateSmartEmissions(selectedProfile: SupplierProfile, quantityInput: number): number {
  const { mode_type, mode_factor, distance_km } = selectedProfile.config;
  let emissions = 0;

  if (mode_type === 'freight_mass') {
    // Logic: Mass (tonnes) * Distance * Factor
    // Input is in kg, so we divide by 1000
    emissions = (quantityInput / 1000) * distance_km * mode_factor;
  } else if (mode_type === 'vehicle_trips') {
    // Logic: Trips * Distance * Factor
    emissions = quantityInput * distance_km * mode_factor;
  }

  return emissions;
}

// ========== PURCHASE RECORD TYPE ==========
interface PurchaseRecord {
  id: string;
  category: string;
  supplier: SupplierProfile;
  quantity: number;
  emissions: number;
  timestamp: Date;
}

// ========== MAIN COMPONENT ==========
export function SmartProcurementDashboard() {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierProfile | null>(null);
  const [quantity, setQuantity] = useState<string>('');
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [customDialogOpen, setCustomDialogOpen] = useState(false);

  // Custom supplier form state
  const [customSupplier, setCustomSupplier] = useState({
    name: '',
    mode: 'van' as TransportModeType,
    distance: ''
  });

  const formatNumber = (value: number, decimals = 2) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  const getModeIcon = (mode: TransportModeType) => {
    switch (mode) {
      case 'air':
        return <Plane className="size-4 text-blue-600" />;
      case 'sea':
        return <Ship className="size-4 text-cyan-600" />;
      case 'truck':
        return <Truck className="size-4 text-orange-600" />;
      case 'van':
        return <Truck className="size-4 text-green-600" />;
      default:
        return <Truck className="size-4 text-gray-600" />;
    }
  };

  const getModeName = (mode: TransportModeType) => {
    switch (mode) {
      case 'air':
        return 'Air Freight';
      case 'sea':
        return 'Sea Freight';
      case 'truck':
        return 'Heavy Duty Truck';
      case 'van':
        return 'Van/Light Vehicle';
      default:
        return mode;
    }
  };

  const getModeTypeLabel = (modeType: ModeCalculationType) => {
    return modeType === 'vehicle_trips' ? 'Vehicle Trips' : 'Mass (kg)';
  };

  const currentCategoryConfig = PRODUCT_CATALOG.find(c => c.categoryName === selectedCategory);

  const handleSupplierSelect = (supplier: SupplierProfile) => {
    setSelectedSupplier(supplier);
    setQuantity('');
  };

  const handleAddPurchase = () => {
    if (!selectedSupplier || !quantity || parseFloat(quantity) <= 0) {
      alert('Please select a supplier and enter a valid quantity.');
      return;
    }

    const quantityNum = parseFloat(quantity);
    const emissions = calculateSmartEmissions(selectedSupplier, quantityNum);

    const purchase: PurchaseRecord = {
      id: `purchase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      category: selectedCategory,
      supplier: selectedSupplier,
      quantity: quantityNum,
      emissions,
      timestamp: new Date()
    };

    setPurchases([...purchases, purchase]);
    setQuantity('');
    setSelectedSupplier(null);
  };

  const handleAddCustomSupplier = () => {
    if (!customSupplier.name || !customSupplier.distance || parseFloat(customSupplier.distance) <= 0) {
      alert('Please fill in all custom supplier fields.');
      return;
    }

    const modeType: ModeCalculationType = 
      customSupplier.mode === 'van' || customSupplier.mode === 'truck' 
        ? 'vehicle_trips' 
        : 'freight_mass';

    const newSupplier: SupplierProfile = {
      id: `custom_${Date.now()}`,
      label: `${customSupplier.name} (Custom)`,
      config: {
        mode_type: modeType,
        mode_factor: EF_CONSTANTS[customSupplier.mode],
        distance_km: parseFloat(customSupplier.distance),
        mode_name: customSupplier.mode
      }
    };

    // Add to current category
    const categoryIndex = PRODUCT_CATALOG.findIndex(c => c.categoryName === selectedCategory);
    if (categoryIndex !== -1) {
      PRODUCT_CATALOG[categoryIndex].suppliers.push(newSupplier);
    }

    setCustomDialogOpen(false);
    setCustomSupplier({ name: '', mode: 'van', distance: '' });
    setSelectedSupplier(newSupplier);
  };

  const handleDeletePurchase = (id: string) => {
    setPurchases(purchases.filter(p => p.id !== id));
  };

  const totalEmissions = purchases.reduce((sum, p) => sum + p.emissions, 0);
  const totalPurchases = purchases.length;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-purple-600 p-2 rounded-lg">
            <ShoppingCart className="size-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Smart Procurement Dashboard</h2>
            <p className="text-sm text-muted-foreground">
              Select Profile → Input Quantity → Auto-Calculate Carbon Footprint
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <div className="p-4 bg-white rounded-lg border">
            <p className="text-sm text-muted-foreground mb-1">Total Purchases</p>
            <p className="text-2xl font-bold text-purple-700 font-mono">{totalPurchases}</p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <p className="text-sm text-muted-foreground mb-1">Total Carbon Footprint</p>
            <p className="text-2xl font-bold text-orange-700 font-mono">
              {formatNumber(totalEmissions)} kg CO₂e
            </p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <p className="text-sm text-muted-foreground mb-1">Active Categories</p>
            <p className="text-2xl font-bold text-gray-700 font-mono">
              {new Set(purchases.map(p => p.category)).size}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-[400px,1fr] gap-6">
        {/* Left Panel - Procurement Form */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Package className="size-5 text-primary" />
            <h3 className="text-lg font-semibold">New Purchase</h3>
          </div>

          <Separator />

          {/* Step 1: Select Category */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold flex items-center gap-2">
              <span className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">1</span>
              Select Product Category
            </Label>
            <Select value={selectedCategory} onValueChange={(val) => {
              setSelectedCategory(val);
              setSelectedSupplier(null);
              setQuantity('');
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a category..." />
              </SelectTrigger>
              <SelectContent>
                {PRODUCT_CATALOG.map(cat => (
                  <SelectItem key={cat.categoryName} value={cat.categoryName}>
                    {cat.categoryName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Step 2: Select Supplier */}
          {selectedCategory && currentCategoryConfig && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold flex items-center gap-2">
                <span className="bg-purple-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">2</span>
                Select Supplier Profile
              </Label>
              
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {currentCategoryConfig.suppliers.map(supplier => {
                  const isSelected = selectedSupplier?.id === supplier.id;
                  const currentQuantity = isSelected ? quantity : '';
                  const calculatedEmissions = isSelected && currentQuantity && parseFloat(currentQuantity) > 0
                    ? calculateSmartEmissions(supplier, parseFloat(currentQuantity))
                    : 0;

                  return (
                    <Card
                      key={supplier.id}
                      className={`p-3 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-2 border-purple-500 bg-purple-50 shadow-md' 
                          : 'border hover:border-purple-300 hover:shadow-sm'
                      }`}
                      onClick={() => !isSelected && handleSupplierSelect(supplier)}
                    >
                      {/* Supplier Header */}
                      <div className="flex items-center gap-2 mb-2">
                        {getModeIcon(supplier.config.mode_name)}
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{supplier.label}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {getModeName(supplier.config.mode_name)}
                            </Badge>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="size-3" />
                              {supplier.config.distance_km} km
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Hidden Config (Auto-loaded) */}
                      <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mb-2">
                        <strong>Auto-filled:</strong> EF = {supplier.config.mode_factor} kg CO₂e/{supplier.config.mode_type === 'vehicle_trips' ? 'km' : 'tkm'}
                      </div>

                      {/* Expanded Input Section (Only when selected) */}
                      {isSelected && (
                        <div className="mt-3 pt-3 border-t border-purple-200 space-y-3">
                          {/* Step 3: Input Quantity */}
                          <div className="space-y-2">
                            <Label className="text-sm font-semibold flex items-center gap-2">
                              <span className="bg-blue-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">3</span>
                              Input Quantity
                            </Label>
                            <Input
                              type="number"
                              placeholder={supplier.config.mode_type === 'vehicle_trips' ? 'Number of trips' : 'Mass in kg'}
                              min="0"
                              step="0.1"
                              value={currentQuantity}
                              onChange={(e) => setQuantity(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              className="border-blue-300 focus:border-blue-500"
                            />
                            <p className="text-xs text-muted-foreground">
                              {supplier.config.mode_type === 'vehicle_trips' 
                                ? 'Enter the number of delivery trips' 
                                : 'Enter the mass purchased in kilograms'}
                            </p>
                          </div>

                          {/* Auto-calculated emissions preview (inside card) */}
                          {currentQuantity && parseFloat(currentQuantity) > 0 && (
                            <div className="p-3 bg-green-50 border border-green-300 rounded-lg">
                              <div className="flex items-center gap-2 mb-2">
                                <Calculator className="size-4 text-green-700" />
                                <p className="text-xs font-semibold text-green-900">Auto-Calculated Carbon Footprint</p>
                              </div>
                              <p className="text-2xl font-bold text-green-700 font-mono">
                                {formatNumber(calculatedEmissions)} kg CO₂e
                              </p>
                              <p className="text-xs text-green-800 mt-1 font-mono">
                                {supplier.config.mode_type === 'vehicle_trips' 
                                  ? `${currentQuantity} trips × ${supplier.config.distance_km} km × ${supplier.config.mode_factor}`
                                  : `${(parseFloat(currentQuantity) / 1000).toFixed(3)} tonnes × ${supplier.config.distance_km} km × ${supplier.config.mode_factor}`
                                }
                              </p>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-2">
                            <Button 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddPurchase();
                              }} 
                              className="flex-1" 
                              size="sm"
                              disabled={!currentQuantity || parseFloat(currentQuantity) <= 0}
                            >
                              <Plus className="size-4 mr-2" />
                              Add Purchase
                            </Button>
                            <Button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSupplier(null);
                                setQuantity('');
                              }} 
                              variant="outline" 
                              size="sm"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}

                {/* Add Custom Supplier Button */}
                <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full" size="sm">
                      <Plus className="size-4 mr-2" />
                      Add New Source
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Custom Supplier</DialogTitle>
                      <DialogDescription>
                        Define a new supplier source for {selectedCategory}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Supplier Name</Label>
                        <Input
                          placeholder="e.g., My Specific Farm"
                          value={customSupplier.name}
                          onChange={(e) => setCustomSupplier({ ...customSupplier, name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Transport Mode</Label>
                        <Select
                          value={customSupplier.mode}
                          onValueChange={(val: TransportModeType) => setCustomSupplier({ ...customSupplier, mode: val })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="van">Van/Light Vehicle ({EF_CONSTANTS.van} kg/km)</SelectItem>
                            <SelectItem value="truck">Heavy Truck ({EF_CONSTANTS.truck} kg/km)</SelectItem>
                            <SelectItem value="sea">Sea Freight ({EF_CONSTANTS.sea} kg/tkm)</SelectItem>
                            <SelectItem value="air">Air Freight ({EF_CONSTANTS.air} kg/tkm)</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          System will auto-assign emission factor based on mode
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label>Distance (km)</Label>
                        <Input
                          type="number"
                          placeholder="1500"
                          min="0"
                          value={customSupplier.distance}
                          onChange={(e) => setCustomSupplier({ ...customSupplier, distance: e.target.value })}
                        />
                      </div>
                      <Button onClick={handleAddCustomSupplier} className="w-full">
                        Add Supplier Profile
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          )}

          {/* Instructions */}
          {!selectedCategory && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="size-4 text-yellow-600 mt-0.5" />
                <div className="text-xs text-yellow-900">
                  <strong>How it works:</strong>
                  <ol className="list-decimal pl-4 mt-1 space-y-1">
                    <li>Select a product category</li>
                    <li>Click a supplier card (distance & mode are auto-filled)</li>
                    <li>Enter quantity directly in the expanded card</li>
                    <li>View live carbon calculation and add to purchase history</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* Right Panel - Purchase History */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Package className="size-5 text-primary" />
              <h3 className="text-xl font-semibold">Purchase History</h3>
            </div>
            {purchases.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (confirm('Clear all purchase records?')) {
                    setPurchases([]);
                  }
                }}
              >
                Clear All
              </Button>
            )}
          </div>

          {purchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="bg-muted/50 p-6 rounded-full mb-4">
                <ShoppingCart className="size-12 text-muted-foreground" />
              </div>
              <h4 className="text-lg font-semibold mb-2">No purchases yet</h4>
              <p className="text-sm text-muted-foreground max-w-md">
                Start by selecting a product category and supplier profile. Your purchase records will appear here with calculated carbon emissions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {purchases.map((purchase) => (
                <Card key={purchase.id} className="p-4 border-l-4 border-l-purple-500">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                          {purchase.category}
                        </Badge>
                        {getModeIcon(purchase.supplier.config.mode_name)}
                        <span className="text-sm font-medium">{purchase.supplier.label}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground text-xs">Quantity</p>
                          <p className="font-mono font-semibold">
                            {formatNumber(purchase.quantity, 0)} {getModeTypeLabel(purchase.supplier.config.mode_type)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Distance</p>
                          <p className="font-mono font-semibold">{purchase.supplier.config.distance_km} km</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">Carbon Footprint</p>
                          <p className="font-mono font-semibold text-orange-700">
                            {formatNumber(purchase.emissions)} kg CO₂e
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Added: {purchase.timestamp.toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletePurchase(purchase.id)}
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Explanation Card */}
      <Card className="p-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
        <div className="flex items-start gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Calculator className="size-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">Smart Calculation Logic</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-white rounded-lg border">
                <p className="font-semibold mb-2">🚚 Vehicle Trips (Van/Truck)</p>
                <p className="font-mono text-xs bg-muted p-2 rounded">
                  Emissions = Trips × Distance × EF_mode
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  For local deliveries where you count trips, not mass
                </p>
              </div>
              <div className="p-3 bg-white rounded-lg border">
                <p className="font-semibold mb-2">✈️ Freight Mass (Sea/Air)</p>
                <p className="font-mono text-xs bg-muted p-2 rounded">
                  Emissions = (Mass/1000) × Distance × EF_mode
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  For international shipments charged by mass
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}