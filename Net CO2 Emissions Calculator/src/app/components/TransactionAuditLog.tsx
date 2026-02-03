import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Card } from '@/app/components/ui/card';
import { Separator } from '@/app/components/ui/separator';
import { Badge } from '@/app/components/ui/badge';
import type { EnhancedProduct } from '@/app/utils/enhanced-inventory-calculator';
import { CONSTANTS } from '@/app/utils/enhanced-inventory-calculator';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

interface FacilitySettings {
  retailArea: number;
  warehouseArea: number;
}

interface TransactionAuditLogProps {
  product: EnhancedProduct;
  facility: FacilitySettings;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionAuditLog({ product, facility, open, onOpenChange }: TransactionAuditLogProps) {
  const formatNumber = (value: number, decimals = 2) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  // Generate a random transaction ID (hex)
  const transactionId = Math.random().toString(16).substring(2, 10).toUpperCase();
  const timestamp = new Date().toISOString().split('T')[0];

  const landfillFactor = product.type === 'Food' ? CONSTANTS.LANDFILL_FOOD : CONSTANTS.LANDFILL_NONFOOD;
  const isSolvent = product.netImpact > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-950 text-gray-100 border-gray-700">
        <DialogHeader>
          <DialogTitle className="font-mono text-xl text-green-400">
            GREEN SOLVENCY CALCULATION ENGINE v5.0
          </DialogTitle>
        </DialogHeader>

        <div className="font-mono text-sm space-y-4">
          {/* Header Section */}
          <div className="bg-gray-900 p-4 rounded border border-gray-700">
            <div className="text-green-400 mb-2">{'>>>'} TRANSACTION ID: {transactionId}</div>
            <div className="text-green-400 mb-2">{'>>>'} TIMESTAMP: {timestamp}</div>
            <div className="text-green-400">{'>>>'} ITEM: {product.name}</div>
          </div>

          <div className="border-t border-gray-700 my-4" />

          {/* [1] Input Parameters */}
          <div className="bg-gray-900 p-4 rounded border border-gray-700">
            <div className="text-cyan-400 font-bold mb-3">[1] INPUT PARAMETERS</div>
            <div className="space-y-1 text-gray-300 pl-4">
              <div className="grid grid-cols-[200px,1fr]">
                <span>&gt; Mass (m):</span>
                <span className="text-white">{formatNumber(product.mass)} kg</span>
              </div>
              <div className="grid grid-cols-[200px,1fr]">
                <span>&gt; Logistics:</span>
                <span className="text-white">
                  {product.suppliers.length > 0
                    ? `${product.suppliers.length} supplier source(s)`
                    : 'No logistics data'}
                </span>
              </div>
              <div className="grid grid-cols-[200px,1fr]">
                <span>&gt; Refrigeration:</span>
                <span className="text-white">{product.refrigerated ? 'TRUE' : 'FALSE'}</span>
              </div>
              <div className="grid grid-cols-[200px,1fr]">
                <span>&gt; LCA Factor:</span>
                <span className="text-white">{product.lcaFactor} kg CO₂e/kg</span>
              </div>
            </div>
          </div>

          {/* [2] Calculation Audit */}
          <div className="bg-gray-900 p-4 rounded border border-gray-700">
            <div className="text-cyan-400 font-bold mb-3">[2] CALCULATION AUDIT (STEP-BY-STEP)</div>

            <div className="space-y-4 pl-4">
              {/* [+] GROSS AVOIDED EMISSIONS */}
              <div className="space-y-2">
                <div className="text-green-500 font-bold">[+] GROSS AVOIDED EMISSIONS</div>
                <div className="pl-4 space-y-2">
                  <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <div className="text-yellow-400 mb-2">Formula:</div>
                    <div className="bg-black/50 p-2 rounded overflow-x-auto">
                      <BlockMath math="E_{avoided} = m \times R_I \times P_{sold} \times EF_{LCA}" />
                    </div>
                  </div>
                  <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <div className="text-yellow-400 mb-2">Calc:</div>
                    <div className="text-gray-300">
                      {formatNumber(product.mass)} × {CONSTANTS.R_I} × {product.pSold.toFixed(4)} ×{' '}
                      {product.lcaFactor}
                    </div>
                  </div>
                  <div className="bg-green-900/30 p-3 rounded border border-green-700">
                    <div className="text-green-400 mb-1">Value:</div>
                    <div className="text-green-300 text-lg">
                      +{formatNumber(product.avoidedEmissions)} kg CO₂e
                    </div>
                  </div>
                </div>
              </div>

              {/* [-] DEDUCTION: TRANSPORT */}
              <div className="space-y-2">
                <div className="text-red-500 font-bold">[-] DEDUCTION: TRANSPORT</div>
                <div className="pl-4 space-y-2">
                  <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <div className="text-yellow-400 mb-2">Formula:</div>
                    <div className="bg-black/50 p-2 rounded overflow-x-auto">
                      <BlockMath math="E_{transport} = \sum_{i=1}^{n} \frac{m_i}{1000} \times D_i \times EF_{mode,i}" />
                    </div>
                  </div>

                  {/* Supplier Breakdown */}
                  {product.suppliers.length > 0 && (
                    <div className="bg-gray-800 p-3 rounded border border-gray-700">
                      <div className="text-yellow-400 mb-2">Supplier Breakdown:</div>
                      <div className="space-y-1 text-xs">
                        {product.suppliers.map((sup, idx) => {
                          const emis = (sup.mass_kg / 1000) * sup.supplier.distance_km * sup.supplier.mode_factor;
                          return (
                            <div key={idx} className="grid grid-cols-[30px,1fr,80px] gap-2">
                              <span className="text-gray-500">[{idx + 1}]</span>
                              <span className="text-gray-300 truncate">{sup.supplier.label}</span>
                              <span className="text-right text-orange-400">{formatNumber(emis)} kg</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="bg-red-900/30 p-3 rounded border border-red-700">
                    <div className="text-red-400 mb-1">Value:</div>
                    <div className="text-red-300 text-lg">
                      -{formatNumber(product.inboundEmissions)} kg CO₂e
                    </div>
                  </div>
                </div>
              </div>

              {/* [-] DEDUCTION: FACILITIES */}
              <div className="space-y-2">
                <div className="text-red-500 font-bold">[-] DEDUCTION: FACILITIES (Allocated)</div>
                <div className="pl-4 space-y-2">
                  <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <div className="text-yellow-400 mb-2">Type:</div>
                    <div className="text-gray-300">
                      {product.refrigerated ? 'Refrigerated' : 'Ambient'} Storage
                    </div>
                  </div>
                  <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <div className="text-yellow-400 mb-1">Note:</div>
                    <div className="text-gray-400 text-xs">
                      Facility emissions are allocated across all products in inventory
                    </div>
                  </div>
                </div>
              </div>

              {/* [-] DEDUCTION: WASTE RISK */}
              <div className="space-y-2">
                <div className="text-red-500 font-bold">[-] DEDUCTION: WASTE RISK</div>
                <div className="pl-4 space-y-2">
                  <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <div className="text-yellow-400 mb-2">Formula:</div>
                    <div className="bg-black/50 p-2 rounded overflow-x-auto">
                      <BlockMath math="E_{waste} = m \times R_I \times (1 - P_{sold}) \times EF_{lf}" />
                    </div>
                  </div>
                  <div className="bg-gray-800 p-3 rounded border border-gray-700">
                    <div className="text-yellow-400 mb-2">Calc:</div>
                    <div className="text-gray-300">
                      {formatNumber(product.mass)} × {CONSTANTS.R_I} × {(1 - product.pSold).toFixed(4)} ×{' '}
                      {landfillFactor}
                    </div>
                  </div>
                  <div className="bg-red-900/30 p-3 rounded border border-red-700">
                    <div className="text-red-400 mb-1">Value:</div>
                    <div className="text-red-300 text-lg">
                      -{formatNumber(product.landfillEmissions)} kg CO₂e
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-700 my-4" />

          {/* [=] NET CARBON SOLVENCY */}
          <div
            className={`p-4 rounded border-2 ${
              isSolvent ? 'bg-green-900/30 border-green-500' : 'bg-red-900/30 border-red-500'
            }`}
          >
            <div className="text-cyan-400 font-bold mb-3">[=] NET CARBON SOLVENCY (E<sub>net</sub>)</div>
            <div className="flex items-center justify-center py-6">
              <div
                className={`text-4xl font-bold ${
                  isSolvent ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {'>>>'} {isSolvent ? '+' : ''}{formatNumber(product.netImpact)} kg CO₂e {'<<<'}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-700 my-4" />

          {/* STATUS */}
          <div className="bg-gray-900 p-4 rounded border border-gray-700 text-center">
            <div className="text-yellow-400 font-bold mb-2">STATUS:</div>
            <Badge
              variant="outline"
              className={`text-lg px-6 py-2 ${
                isSolvent
                  ? 'bg-green-500/20 border-green-500 text-green-400'
                  : 'bg-red-500/20 border-red-500 text-red-400'
              }`}
            >
              {isSolvent ? 'SOLVENT' : 'INSOLVENT'}
            </Badge>
          </div>

          {/* Footer */}
          <div className="text-center text-gray-600 text-xs pt-4 border-t border-gray-800">
            Green Solvency Calculation Engine v5.0 Enterprise | IMMC 2026 Winter Regional
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}