import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Card } from '@/app/components/ui/card';
import { Separator } from '@/app/components/ui/separator';
import { Calculator, TrendingDown, TrendingUp, Truck } from 'lucide-react';
import type { EnhancedProduct } from '@/app/utils/enhanced-inventory-calculator';
import { CONSTANTS } from '@/app/utils/enhanced-inventory-calculator';

interface FacilitySettings {
  retailArea: number;
  warehouseArea: number;
}

interface CalculationDeepDiveProps {
  product: EnhancedProduct;
  facility: FacilitySettings;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CalculationDeepDive({ product, facility, open, onOpenChange }: CalculationDeepDiveProps) {
  const formatNumber = (value: number) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const landfillFactor = product.type === 'Food' ? CONSTANTS.LANDFILL_FOOD : CONSTANTS.LANDFILL_NONFOOD;
  const warehouseIntensity = product.refrigerated ? CONSTANTS.I_WAREHOUSE_REF : CONSTANTS.I_WAREHOUSE_AMB;
  
  // Calculate storage emissions for this product's share (pro-rated)
  const storageEmissions = CONSTANTS.GEF * warehouseIntensity * facility.warehouseArea;
  
  // Calculate operational emissions for this product's share
  const operationalEmissions = CONSTANTS.GEF * CONSTANTS.I_RETAIL * facility.retailArea;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Calculator className="size-6 text-green-600" />
            Calculation Deep Dive: {product.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Input Variables Section */}
          <Card className="p-4 bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              📥 1. INPUT VARIABLES
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted-foreground">Total Mass (m):</span>
                <span className="font-mono font-semibold ml-2">{formatNumber(product.mass)} kg</span>
              </div>
              <div>
                <span className="text-muted-foreground">Sales Probability (P<sub>sold</sub>):</span>
                <span className="font-mono font-semibold ml-2">{product.pSold.toFixed(4)}</span>
                <span className="text-xs text-muted-foreground ml-1">(Default 0.95)</span>
              </div>
              <div>
                <span className="text-muted-foreground">Suppliers:</span>
                <span className="font-mono font-semibold ml-2">{product.suppliers.length} sources</span>
              </div>
              <div>
                <span className="text-muted-foreground">Refrigeration:</span>
                <span className="font-semibold ml-2">{product.refrigerated ? 'Yes' : 'No'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">LCA Factor (ER):</span>
                <span className="font-mono font-semibold ml-2">{product.lcaFactor} kg CO₂e/kg</span>
              </div>
              <div>
                <span className="text-muted-foreground">Type:</span>
                <span className="font-semibold ml-2">{product.type}</span>
              </div>
            </div>
          </Card>

          {/* The Math Section */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              🧮 2. THE MATH: E<sub>net</sub> = E<sub>avoided</sub> - E<sub>added</sub>
            </h3>

            {/* A. AVOIDED EMISSIONS */}
            <Card className="p-4 bg-green-50 border-green-200">
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className="size-5 text-green-600" />
                <h4 className="font-semibold text-green-900">A. AVOIDED EMISSIONS (Good)</h4>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="font-mono bg-white p-2 rounded border border-green-300">
                  <strong>Formula:</strong> m × 0.9 × P<sub>sold</sub> × ER
                </div>
                <div className="font-mono bg-white p-2 rounded border border-green-300">
                  <strong>Calculation:</strong> {formatNumber(product.mass)} × {CONSTANTS.R_I} × {product.pSold.toFixed(4)} × {product.lcaFactor}
                </div>
                <div className="bg-green-100 p-3 rounded-lg border-2 border-green-400">
                  <strong className="text-green-900">Result:</strong>
                  <span className="text-2xl font-bold text-green-700 ml-3 font-mono">
                    +{formatNumber(product.avoidedEmissions)} kg CO₂e
                  </span>
                </div>
              </div>
            </Card>

            {/* B. ADDITIONAL EMISSIONS */}
            <Card className="p-4 bg-orange-50 border-orange-200">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="size-5 text-orange-600" />
                <h4 className="font-semibold text-orange-900">B. ADDITIONAL EMISSIONS (Bad)</h4>
              </div>

              <div className="space-y-4">
                {/* Inbound Transport */}
                <div className="space-y-2">
                  <h5 className="font-semibold text-sm text-orange-900">• Inbound Transport (E<sub>in</sub>):</h5>
                  <div className="pl-4 space-y-2 text-sm">
                    <div className="font-mono bg-white p-2 rounded border border-orange-300">
                      <strong>Formula:</strong> Σ (Mass<sub>i</sub> × Distance<sub>i</sub> × EF<sub>mode</sub>)
                    </div>
                    
                    {/* Supplier Breakdown Table */}
                    <div className="bg-white rounded border border-orange-200 overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-orange-100/50">
                          <tr>
                            <th className="px-2 py-1 text-left">Source</th>
                            <th className="px-2 py-1 text-right">Mass (kg)</th>
                            <th className="px-2 py-1 text-right">Dist (km)</th>
                            <th className="px-2 py-1 text-right">Factor</th>
                            <th className="px-2 py-1 text-right">Emissions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {product.suppliers.map((sup, idx) => (
                            <tr key={idx} className="border-t border-orange-100">
                              <td className="px-2 py-1">{sup.supplier.label}</td>
                              <td className="px-2 py-1 text-right font-mono">{formatNumber(sup.mass_kg)}</td>
                              <td className="px-2 py-1 text-right font-mono">{sup.supplier.distance_km}</td>
                              <td className="px-2 py-1 text-right font-mono">{sup.supplier.mode_factor.toFixed(3)}</td>
                              <td className="px-2 py-1 text-right font-mono font-semibold">
                                {formatNumber((sup.mass_kg / 1000) * sup.supplier.distance_km * sup.supplier.mode_factor)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-orange-100 p-2 rounded border border-orange-300">
                      <strong>Total Inbound Transport:</strong>
                      <span className="text-lg font-bold text-orange-700 ml-2 font-mono">
                        -{formatNumber(product.inboundEmissions)} kg CO₂e
                      </span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Storage */}
                <div className="space-y-2">
                  <h5 className="font-semibold text-sm text-orange-900">• Storage (E<sub>store</sub>):</h5>
                  <div className="pl-4 space-y-2 text-sm">
                    <div className="font-mono bg-white p-2 rounded border border-orange-300">
                      <strong>Formula:</strong> GEF × Area × Intensity
                    </div>
                    <div className="font-mono bg-white p-2 rounded border border-orange-300">
                      <strong>Calculation:</strong> {CONSTANTS.GEF} × {facility.warehouseArea}m² × {warehouseIntensity} kWh/m²
                    </div>
                    <div className="text-xs text-muted-foreground bg-white p-2 rounded border border-orange-200">
                      Intensity: {product.refrigerated ? 'Refrigerated' : 'Ambient'} warehouse = {warehouseIntensity} kWh/m²
                    </div>
                    <div className="bg-orange-100 p-2 rounded border border-orange-300">
                      <strong>Result (Facility):</strong>
                      <span className="text-lg font-bold text-orange-700 ml-2 font-mono">
                        -{formatNumber(storageEmissions)} kg CO₂e
                      </span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Operational */}
                <div className="space-y-2">
                  <h5 className="font-semibold text-sm text-orange-900">• Operational (E<sub>ops</sub>):</h5>
                  <div className="pl-4 space-y-2 text-sm">
                    <div className="font-mono bg-white p-2 rounded border border-orange-300">
                      <strong>Formula:</strong> GEF × Retail Area × I<sub>retail</sub>
                    </div>
                    <div className="font-mono bg-white p-2 rounded border border-orange-300">
                      <strong>Calculation:</strong> {CONSTANTS.GEF} × {facility.retailArea}m² × {CONSTANTS.I_RETAIL} kWh/m²
                    </div>
                    <div className="bg-orange-100 p-2 rounded border border-orange-300">
                      <strong>Result (Facility):</strong>
                      <span className="text-lg font-bold text-orange-700 ml-2 font-mono">
                        -{formatNumber(operationalEmissions)} kg CO₂e
                      </span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Landfill Risk */}
                <div className="space-y-2">
                  <h5 className="font-semibold text-sm text-orange-900">• Landfill Risk (E<sub>lf</sub>):</h5>
                  <div className="pl-4 space-y-2 text-sm">
                    <div className="font-mono bg-white p-2 rounded border border-orange-300">
                      <strong>Formula:</strong> m × 0.9 × (1 - P<sub>sold</sub>) × EF<sub>lf</sub>
                    </div>
                    <div className="font-mono bg-white p-2 rounded border border-orange-300">
                      <strong>Calculation:</strong> {formatNumber(product.mass)} × {CONSTANTS.R_I} × {(1 - product.pSold).toFixed(4)} × {landfillFactor}
                    </div>
                    <div className="text-xs text-muted-foreground bg-white p-2 rounded border border-orange-200">
                      Landfill Factor: {product.type} = {landfillFactor} kg CO₂e/kg
                    </div>
                    <div className="bg-orange-100 p-2 rounded border border-orange-300">
                      <strong>Result:</strong>
                      <span className="text-lg font-bold text-orange-700 ml-2 font-mono">
                        -{formatNumber(product.landfillEmissions)} kg CO₂e
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Final Net Result */}
          <Card className={`p-6 border-2 ${product.netImpact > 0 ? 'bg-green-50 border-green-400' : 'bg-red-50 border-red-400'}`}>
            <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
              🏁 FINAL NET RESULT (Product-Level)
            </h3>
            
            <div className="space-y-3">
              <div className="font-mono text-sm bg-white p-3 rounded border-2 border-gray-300">
                <strong>Formula:</strong> E<sub>avoided</sub> - (E<sub>inbound</sub> + E<sub>landfill</sub>)
                <div className="mt-2">
                  {formatNumber(product.avoidedEmissions)} - ({formatNumber(product.inboundEmissions)} + {formatNumber(product.landfillEmissions)})
                </div>
              </div>
              
              <div className={`p-4 rounded-lg border-2 ${product.netImpact > 0 ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500'}`}>
                <div className="text-sm font-medium mb-1">
                  {product.netImpact > 0 ? '[+] NET EMISSIONS SAVED' : '[!] NET EMISSIONS ADDED'}
                </div>
                <div className={`text-4xl font-bold font-mono ${product.netImpact > 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {product.netImpact > 0 ? '+' : ''}{formatNumber(product.netImpact)} kg CO₂e
                </div>
              </div>

              <div className="text-xs text-muted-foreground bg-yellow-50 border border-yellow-200 p-3 rounded">
                <strong>Note:</strong> Storage and Operational emissions are facility-level costs shared across all products in the inventory. 
                The product-level net impact shown above only includes per-product costs (inbound transport and landfill risk).
              </div>
            </div>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}