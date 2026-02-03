import { useState } from 'react';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { ChevronDown, ChevronUp, Leaf, Truck, Warehouse, Store, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import type { EnhancedProduct } from '@/app/utils/enhanced-inventory-calculator';

interface EmissionsBreakdownRowProps {
  product: EnhancedProduct;
}

export function EmissionsBreakdownRow({ product }: EmissionsBreakdownRowProps) {
  const [expanded, setExpanded] = useState(false);

  const formatNumber = (value: number | undefined) => {
    if (value === undefined || value === null || isNaN(value)) {
      return '0.00';
    }
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getSalesProbability = () => {
    // Calculate from psychometric model: P = 1 / (1 + e^(-β(k_max - k)))
    // This is already factored into avoided emissions
    const avoided = product.avoidedEmissions || 0;
    const landfill = product.landfillEmissions || 0;
    const totalEmissions = avoided + (product.inboundEmissions || 0) + (product.storageEmissions || 0) + (product.operationalEmissions || 0) + landfill;
    if (totalEmissions === 0) return 0;
    
    // Approximate from the ratio
    const ratio = avoided / (avoided + landfill);
    return ratio * 100;
  };

  const getDiversionRate = () => {
    // Approximate diversion rate from the emissions
    // Higher avoided vs landfill means higher diversion
    if (product.category) {
      // These are approximate values from Table 11
      const rates: Record<string, number> = {
        'Meat': 0.32,
        'Seafood': 0.40,
        'Dairy & Eggs': 0.25,
        'Produce': 0.45,
        'Alternatives': 0.30,
        'Pantry/Grains': 0.08,
        'Snacks': 0.12,
        'Drinks': 0.10,
        'Non-Food': 0.02,
      };
      return (rates[product.category] || 0.25) * 100;
    }
    return 25; // Default
  };

  const getRefrigerationImpact = () => {
    // Refrigeration increases storage emissions by 3x
    const storage = product.storageEmissions || 0;
    const baseStorage = product.refrigerated ? storage / 3 : storage;
    const additionalFromCooling = product.refrigerated ? baseStorage * 2 : 0;
    return additionalFromCooling;
  };

  // Safe getters with defaults
  const avoidedEmissions = product.avoidedEmissions || 0;
  const inboundEmissions = product.inboundEmissions || 0;
  const storageEmissions = product.storageEmissions || 0;
  const operationalEmissions = product.operationalEmissions || 0;
  const landfillEmissions = product.landfillEmissions || 0;
  const netImpact = product.netImpact || 0;
  const mass = product.mass || 0;
  const lcaFactor = product.lcaFactor || 0;

  return (
    <div className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
      {/* Compact Horizontal View */}
      <div className="grid grid-cols-12 gap-2 p-2 hover:bg-slate-50 dark:hover:bg-slate-900/50 items-center text-xs">
        {/* Product Name */}
        <div className="col-span-2">
          <div className="font-medium truncate">{product.name}</div>
          <div className="text-[10px] text-muted-foreground">{mass.toFixed(1)} kg</div>
        </div>

        {/* Emissions Factors - Horizontal Pills */}
        <div className="col-span-9 flex items-center gap-1 overflow-x-auto">
          {/* Avoided */}
          <Badge className="bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-800 whitespace-nowrap text-[10px] font-mono px-1.5 py-0.5">
            <TrendingDown className="size-3 mr-1" />
            +{formatNumber(avoidedEmissions)}
          </Badge>

          {/* Transport */}
          <Badge className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800 whitespace-nowrap text-[10px] font-mono px-1.5 py-0.5">
            <Truck className="size-3 mr-1" />
            -{formatNumber(inboundEmissions)}
          </Badge>

          {/* Storage */}
          <Badge className="bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-800 whitespace-nowrap text-[10px] font-mono px-1.5 py-0.5">
            <Warehouse className="size-3 mr-1" />
            -{formatNumber(storageEmissions)}
          </Badge>

          {/* Operational */}
          <Badge className="bg-purple-100 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border border-purple-300 dark:border-purple-800 whitespace-nowrap text-[10px] font-mono px-1.5 py-0.5">
            <Store className="size-3 mr-1" />
            -{formatNumber(operationalEmissions)}
          </Badge>

          {/* Landfill */}
          <Badge className="bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800 whitespace-nowrap text-[10px] font-mono px-1.5 py-0.5">
            <Trash2 className="size-3 mr-1" />
            -{formatNumber(landfillEmissions)}
          </Badge>

          <span className="text-slate-300 dark:text-slate-600 mx-1">=</span>

          {/* Net */}
          <Badge className={`${netImpact > 0 ? 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-800' : 'bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800'} border whitespace-nowrap text-[10px] font-mono font-bold px-1.5 py-0.5`}>
            <Leaf className="size-3 mr-1" />
            {netImpact > 0 ? '+' : ''}{formatNumber(netImpact)}
          </Badge>
        </div>

        {/* Expand Button */}
        <div className="col-span-1 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
          </Button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="p-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            {/* Avoided Emissions Details */}
            <div className="p-2 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded">
              <div className="flex items-center gap-1 mb-1">
                <TrendingDown className="size-3 text-green-600" />
                <span className="font-semibold text-green-700 dark:text-green-400">Avoided</span>
              </div>
              <div className="font-mono text-green-600 font-bold">+{formatNumber(avoidedEmissions)}</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <div>LCA Factor: {lcaFactor.toFixed(2)}</div>
                <div>Diversion Rate: {getDiversionRate().toFixed(0)}%</div>
                <div>Sales Prob: {getSalesProbability().toFixed(0)}%</div>
              </div>
            </div>

            {/* Transport Details */}
            <div className="p-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded">
              <div className="flex items-center gap-1 mb-1">
                <Truck className="size-3 text-amber-600" />
                <span className="font-semibold text-amber-700 dark:text-amber-400">Transport</span>
              </div>
              <div className="font-mono text-amber-600 font-bold">-{formatNumber(inboundEmissions)}</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                {product.suppliers && product.suppliers.length > 0 ? (
                  <>
                    <div>{product.suppliers.length} supplier{product.suppliers.length > 1 ? 's' : ''}</div>
                    <div className="truncate">
                      {product.suppliers.map(s => s.supplier.mode_name).join(', ')}
                    </div>
                  </>
                ) : (
                  <div>Default transport</div>
                )}
                {product.refrigerated && <div className="text-blue-600">❄️ Cold chain</div>}
              </div>
            </div>

            {/* Storage Details */}
            <div className="p-2 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded">
              <div className="flex items-center gap-1 mb-1">
                <Warehouse className="size-3 text-blue-600" />
                <span className="font-semibold text-blue-700 dark:text-blue-400">Storage</span>
              </div>
              <div className="font-mono text-blue-600 font-bold">-{formatNumber(storageEmissions)}</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <div>Type: {product.refrigerated ? 'Refrigerated' : 'Ambient'}</div>
                {product.refrigerated && (
                  <div className="text-blue-600">+{formatNumber(getRefrigerationImpact())} (cooling)</div>
                )}
              </div>
            </div>

            {/* Operational Details */}
            <div className="p-2 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded">
              <div className="flex items-center gap-1 mb-1">
                <Store className="size-3 text-purple-600" />
                <span className="font-semibold text-purple-700 dark:text-purple-400">Operational</span>
              </div>
              <div className="font-mono text-purple-600 font-bold">-{formatNumber(operationalEmissions)}</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <div>Retail operations</div>
                <div>Facility overhead</div>
              </div>
            </div>

            {/* Landfill Details */}
            <div className="p-2 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded">
              <div className="flex items-center gap-1 mb-1">
                <Trash2 className="size-3 text-red-600" />
                <span className="font-semibold text-red-700 dark:text-red-400">Landfill</span>
              </div>
              <div className="font-mono text-red-600 font-bold">-{formatNumber(landfillEmissions)}</div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <div>Waste probability: {(100 - getSalesProbability()).toFixed(0)}%</div>
                <div>Decomposition impact</div>
              </div>
            </div>

            {/* Net Impact */}
            <div className={`p-2 ${netImpact > 0 ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'} border rounded`}>
              <div className="flex items-center gap-1 mb-1">
                <Leaf className="size-3" />
                <span className={`font-semibold ${netImpact > 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                  Net Impact
                </span>
              </div>
              <div className={`font-mono font-bold ${netImpact > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {netImpact > 0 ? '+' : ''}{formatNumber(netImpact)}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                <div>Final carbon balance</div>
                <div>{netImpact > 0 ? 'Positive impact ✓' : 'Net emissions ✗'}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}