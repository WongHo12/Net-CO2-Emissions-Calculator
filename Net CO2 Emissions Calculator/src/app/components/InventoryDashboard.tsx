import { useState } from 'react';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { TrendingDown, TrendingUp, Leaf, AlertCircle, Calculator, ChevronDown, ChevronRight, Truck, FileText, Eye, EyeOff, LayoutGrid, LayoutList } from 'lucide-react';
import type { EnhancedProduct, EnhancedInventorySummary } from '@/app/utils/enhanced-inventory-calculator';
import { CalculationDeepDive } from '@/app/components/CalculationDeepDive';
import { TransactionAuditLog } from '@/app/components/TransactionAuditLog';
import { EmissionsBreakdownRow } from '@/app/components/EmissionsBreakdownRow';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/app/components/ui/collapsible';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';

interface FacilitySettings {
  retailArea: number;
  warehouseArea: number;
}

interface InventoryDashboardProps {
  products: EnhancedProduct[];
  summary: EnhancedInventorySummary;
  facility: FacilitySettings;
}

export function InventoryDashboard({ products, summary, facility }: InventoryDashboardProps) {
  const [selectedProduct, setSelectedProduct] = useState<EnhancedProduct | null>(null);
  const [deepDiveOpen, setDeepDiveOpen] = useState(false);
  const [auditLogOpen, setAuditLogOpen] = useState(false);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'table' | 'breakdown'>('breakdown');

  const formatNumber = (value: number) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const handleViewDetails = (product: EnhancedProduct) => {
    setSelectedProduct(product);
    setDeepDiveOpen(true);
  };

  const handleViewAuditLog = (product: EnhancedProduct) => {
    setSelectedProduct(product);
    setAuditLogOpen(true);
  };

  const toggleCategory = (category: string) => {
    setOpenCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const isPositiveImpact = summary.finalNetEmissions > 0;

  if (products.length === 0) {
    return (
      <Card className="p-12 flex flex-col items-center justify-center text-center">
        <div className="bg-muted/50 p-6 rounded-full mb-4">
          <AlertCircle className="size-12 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-semibold mb-2">No Products in Inventory</h3>
        <p className="text-muted-foreground max-w-sm">
          Add products using the form on the left to start calculating your inventory's environmental impact.
        </p>
      </Card>
    );
  }

  // Group products by category
  const productsByCategory: Record<string, EnhancedProduct[]> = {};
  products.forEach(product => {
    const cat = product.category || 'Uncategorized';
    if (!productsByCategory[cat]) {
      productsByCategory[cat] = [];
    }
    productsByCategory[cat].push(product);
  });

  const categories = Object.keys(productsByCategory).sort();

  return (
    <div className="space-y-6">
      {/* Horizontal Emissions Breakdown View */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-semibold">Emissions Contributing Factors</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {'>>>'} Horizontal breakdown of all emission sources per product
            </p>
          </div>
          <Badge className="bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-800 text-xs">
            {products.length} product{products.length !== 1 ? 's' : ''}
          </Badge>
        </div>

        {/* Compact Horizontal Breakdown */}
        <div className="border rounded-lg overflow-hidden">
          {/* Header Row */}
          <div className="bg-slate-100 dark:bg-slate-900 p-2 grid grid-cols-12 gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-400 uppercase">
            <div className="col-span-2">Product</div>
            <div className="col-span-9">Emission Factors (kg CO₂e)</div>
            <div className="col-span-1"></div>
          </div>

          {/* Product Rows */}
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {products.map((product) => (
              <EmissionsBreakdownRow key={product.id} product={product} />
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 p-2 bg-slate-50 dark:bg-slate-900 rounded-md flex flex-wrap gap-2 text-[10px]">
          <div className="flex items-center gap-1">
            <div className="size-2 bg-green-500 rounded-full"></div>
            <span className="text-slate-600 dark:text-slate-400">Avoided (savings)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="size-2 bg-amber-500 rounded-full"></div>
            <span className="text-slate-600 dark:text-slate-400">Transport</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="size-2 bg-blue-500 rounded-full"></div>
            <span className="text-slate-600 dark:text-slate-400">Storage</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="size-2 bg-purple-500 rounded-full"></div>
            <span className="text-slate-600 dark:text-slate-400">Operational</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="size-2 bg-red-500 rounded-full"></div>
            <span className="text-slate-600 dark:text-slate-400">Landfill</span>
          </div>
          <div className="flex items-center gap-1 ml-auto">
            <ChevronDown className="size-3 text-slate-400" />
            <span className="text-slate-600 dark:text-slate-400">Click row to expand details</span>
          </div>
        </div>
      </Card>

      {/* Products Table Grouped by Category */}
      <Card className="p-6">
        <h2 className="text-2xl font-semibold mb-4">Inventory Products</h2>
        <div className="space-y-4">
          {categories.map(category => {
            const categoryProducts = productsByCategory[category];
            const categoryTotalMass = categoryProducts.reduce((sum, p) => sum + p.mass, 0);
            const categoryTotalNet = categoryProducts.reduce((sum, p) => sum + p.netImpact, 0);
            const isOpen = openCategories[category] !== false; // Default open

            return (
              <Collapsible
                key={category}
                open={isOpen}
                onOpenChange={() => toggleCategory(category)}
                className="border rounded-lg overflow-hidden"
              >
                <div className="bg-muted/30 p-3 flex items-center justify-between cursor-pointer hover:bg-muted/50" onClick={() => toggleCategory(category)}>
                  <div className="flex items-center gap-2">
                    <CollapsibleTrigger asChild>
                      <Button variant="ghost" size="sm" className="p-0 h-6 w-6">
                        {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                      </Button>
                    </CollapsibleTrigger>
                    <h3 className="font-semibold text-sm">{category}</h3>
                    <Badge variant="outline" className="text-xs font-normal">
                      {categoryProducts.length} items
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono">
                    <span className="text-muted-foreground">Total Mass: {formatNumber(categoryTotalMass)} kg</span>
                    <span className={categoryTotalNet > 0 ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>
                      {categoryTotalNet > 0 ? '+' : ''}{formatNumber(categoryTotalNet)} kg CO₂e
                    </span>
                  </div>
                </div>

                <CollapsibleContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/10 text-xs">
                          <TableHead className="w-[30%]">Product</TableHead>
                          <TableHead className="text-right">Mass (kg)</TableHead>
                          <TableHead className="text-right">Avoided</TableHead>
                          <TableHead className="text-right">Transport</TableHead>
                          <TableHead className="text-right">Storage</TableHead>
                          <TableHead className="text-right">Operational</TableHead>
                          <TableHead className="text-right">Landfill</TableHead>
                          <TableHead className="text-right">Net Impact</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {categoryProducts.map((product) => (
                          <TableRow key={product.id} className="text-sm">
                            <TableCell>
                              <div className="font-medium">{product.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {product.type} • {product.refrigerated ? 'Refrigerated' : 'Ambient'}
                              </div>
                              
                              {/* Supplier Breakdown */}
                              {product.suppliers && product.suppliers.length > 0 && (
                                <div className="mt-2 pl-2 border-l-2 border-muted">
                                  <p className="text-[10px] font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                                    <Truck className="size-3" /> Supply Chain:
                                  </p>
                                  {product.suppliers.map((sup, idx) => (
                                    <div key={idx} className="text-[10px] text-muted-foreground flex justify-between">
                                      <span>
                                        {sup.supplier.label} <span className="opacity-75">({sup.supplier.mode_name})</span>
                                      </span>
                                      <span className="font-mono">{sup.mass_kg.toFixed(1)} kg</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="text-right font-mono">{formatNumber(product.mass)}</TableCell>
                            <TableCell className="text-right font-mono text-green-600">+{formatNumber(product.avoidedEmissions)}</TableCell>
                            <TableCell className="text-right font-mono text-orange-600">-{formatNumber(product.inboundEmissions)}</TableCell>
                            <TableCell className="text-right font-mono text-blue-600">-{formatNumber(product.storageEmissions)}</TableCell>
                            <TableCell className="text-right font-mono text-purple-600">-{formatNumber(product.operationalEmissions)}</TableCell>
                            <TableCell className="text-right font-mono text-red-600">-{formatNumber(product.landfillEmissions)}</TableCell>
                            <TableCell className="text-right">
                              <span
                                className={`font-mono font-bold ${
                                  product.netImpact > 0 ? 'text-green-600' : 'text-red-600'
                                }`}
                              >
                                {product.netImpact > 0 ? '+' : ''}{formatNumber(product.netImpact)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleViewDetails(product)}
                              >
                                <Calculator className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleViewAuditLog(product)}
                              >
                                <FileText className="size-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      </Card>

      {/* Summary Card */}
      <Card className="p-6 space-y-4">
        <div className="border-b pb-3">
          <h2 className="text-2xl font-semibold">Total Inventory Summary</h2>
          <p className="text-sm text-muted-foreground mt-1">{'>'}{'>'}{'>'}  Mathematical Framework (IMMC 2026 Winter Regional)</p>
        </div>

        {/* Mathematical Formulas Section */}
        <Collapsible defaultOpen={true} className="border rounded-lg overflow-hidden bg-muted/10">
          <CollapsibleTrigger asChild>
            <div className="bg-muted/30 p-3 flex items-center justify-between cursor-pointer hover:bg-muted/50">
              <div className="flex items-center gap-2">
                <Calculator className="size-4 text-muted-foreground" />
                <span className="font-semibold text-sm">[CALC] Mathematical Model & Formulas</span>
              </div>
              <ChevronDown className="size-4 text-muted-foreground" />
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="p-4 space-y-6 bg-card">
              {/* Avoided Emissions Formula */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-green-700 dark:text-green-400">[1] Avoided Emissions (E_avoided)</h4>
                <p className="text-xs text-muted-foreground">Emissions saved by preventing new manufacturing across all inventory products</p>
                <div className="bg-white dark:bg-slate-900 p-4 rounded border overflow-x-auto">
                  <BlockMath math="E_{\text{avoided}} = \sum_{i\in\mathcal{C}} m_i R_i \left( \dfrac{1}{1+e^{-\beta_i(k_{\text{max}}-k_i)}} \right) EF_{\text{LCA}_i}" />
                </div>
                <div className="text-xs text-muted-foreground pl-2 border-l-2 border-green-500">
                  <p>{'>>>'} Current Total: <span className="font-mono font-bold text-green-600">+{formatNumber(summary.totalAvoided)} kg CO₂e</span></p>
                  <p className="mt-1">where the sum is over all products i in inventory categories 𝒞, accounting for mass (m), recovery rate (R), sales probability, and LCA emission factors.</p>
                </div>
              </div>

              {/* Additional Emissions Formula */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-orange-700 dark:text-orange-400">[2] Additional Emissions (E_additional)</h4>
                <p className="text-xs text-muted-foreground">Total operational emissions from 4 distinct sources</p>
                <div className="bg-white dark:bg-slate-900 p-4 rounded border overflow-x-auto">
                  <BlockMath math="E_{\text{additional}} = \underbrace{E_{\text{inbound}}}_{\substack{\text{collection \&}\\\\ \text{transport}}} + \underbrace{E_{\text{storage}}}_{\text{holding}}  + \underbrace{E_{\text{operational}}}_{\substack{\text{shop}\\\\\text{operations}}}+\underbrace{E_{\text{landfill}}}_{\substack{\text{induced}\\\\\text{waste}}}" />
                </div>
                <div className="text-xs text-muted-foreground pl-2 border-l-2 border-orange-500">
                  <p>{'>>>'} Current Total: <span className="font-mono font-bold text-orange-600">-{formatNumber(summary.totalAdditional)} kg CO₂e</span></p>
                </div>
              </div>

              {/* Storage Emissions Formula */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-blue-700 dark:text-blue-400">[2a] Storage Emissions (E_storage)</h4>
                <p className="text-xs text-muted-foreground">Warehouse holding emissions</p>
                <div className="bg-white dark:bg-slate-900 p-4 rounded border overflow-x-auto">
                  <BlockMath math="E_{\text{storage}} = 0.37\left( \sum_{k=1}^{n_{\text{whse.}}} I_kA_{\text{whse.}_k}\right)" />
                </div>
                <div className="text-xs text-muted-foreground pl-2 border-l-2 border-blue-500">
                  <p>{'>>>'} Current: <span className="font-mono font-bold">-{formatNumber(summary.totalStorage)} kg CO₂e</span></p>
                  <p className="mt-1">Warehouse Area: {facility.warehouseArea} m² × 0.37 kgCO₂e/m²</p>
                </div>
              </div>

              {/* Operational Emissions Formula */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-purple-700 dark:text-purple-400">[2b] Operational Emissions (E_operational)</h4>
                <p className="text-xs text-muted-foreground">Retail shop operations</p>
                <div className="bg-white dark:bg-slate-900 p-4 rounded border overflow-x-auto">
                  <BlockMath math="E_{\text{operational}} = 0.37\left( I_{\text{retail}} \sum_{k=1}^{n_{\text{retail}}} A_{\text{retail}_k}\right)" />
                </div>
                <div className="text-xs text-muted-foreground pl-2 border-l-2 border-purple-500">
                  <p>{'>>>'} Current: <span className="font-mono font-bold">-{formatNumber(summary.totalOperational)} kg CO₂e</span></p>
                  <p className="mt-1">Retail Area: {facility.retailArea} m² × 0.37 kgCO₂e/m²</p>
                </div>
              </div>

              {/* Landfill Emissions Formula */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-red-700 dark:text-red-400">[2c] Landfill Emissions (E_landfill)</h4>
                <p className="text-xs text-muted-foreground">Induced waste from unsold items</p>
                <div className="bg-white dark:bg-slate-900 p-4 rounded border overflow-x-auto">
                  <BlockMath math="E_{\text{landfill}} = \sum_{i\in\mathcal{C}} m_iR_i\left(1-\dfrac{1}{1+e^{-\beta_i(k_{\text{max}}-k_i)}}\right)EF_{\text{landfill}_i}" />
                </div>
                <div className="text-xs text-muted-foreground pl-2 border-l-2 border-red-500">
                  <p>{'>>>'} Current: <span className="font-mono font-bold">-{formatNumber(summary.totalLandfill)} kg CO₂e</span></p>
                  <p className="mt-1">Waste from products with low sales probability (1 - P_sold)</p>
                </div>
              </div>

              {/* Inbound Transport */}
              <div className="space-y-2">
                <h4 className="font-semibold text-sm text-amber-700 dark:text-amber-400">[2d] Inbound Transport (E_inbound)</h4>
                <p className="text-xs text-muted-foreground">Collection & transport emissions (multi-supplier allocation)</p>
                <div className="text-xs text-muted-foreground pl-2 border-l-2 border-amber-500">
                  <p>{'>>>'} Current: <span className="font-mono font-bold">-{formatNumber(summary.totalInbound)} kg CO₂e</span></p>
                  <p className="mt-1">Calculated from supplier-specific transport distances and modes (see Multi-Supplier Transport module)</p>
                </div>
              </div>

              {/* Net Emissions */}
              <div className="mt-4 pt-4 border-t">
                <h4 className="font-semibold text-sm">[FINAL] Net CO₂ Emissions</h4>
                <div className="bg-white dark:bg-slate-900 p-4 rounded border overflow-x-auto mt-2">
                  <BlockMath math="E_{\text{net}} = E_{\text{avoided}} - E_{\text{additional}}" />
                </div>
                <div className={`text-xs pl-2 border-l-2 mt-2 ${ isPositiveImpact ? 'border-green-500 text-green-700 dark:text-green-400' : 'border-red-500 text-red-700 dark:text-red-400' }`}>
                  <p>{'>>>'} <span className="font-mono font-bold text-lg">{isPositiveImpact ? '+' : ''}{formatNumber(summary.finalNetEmissions)} kg CO₂e</span></p>
                </div>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Avoided Emissions */}
        <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-900">
          <div className="flex items-center gap-2">
            <TrendingDown className="size-5 text-green-600" />
            <span className="font-medium">Total Avoided Emissions</span>
          </div>
          <span className="text-xl font-bold text-green-700 dark:text-green-400 font-mono">
            +{formatNumber(summary.totalAvoided)} kg CO₂e
          </span>
        </div>

        {/* Operational Costs (Additional Emissions) */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="size-5 text-orange-600" />
            <span className="font-medium">Total Operational Costs</span>
          </div>

          <div className="pl-7 space-y-2 text-sm">
            <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
              <span>Inbound Transport</span>
              <span className="font-mono">-{formatNumber(summary.totalInbound)} kg CO₂e</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
              <span>Storage (Warehouse)</span>
              <span className="font-mono">-{formatNumber(summary.totalStorage)} kg CO₂e</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
              <span>Retail Operations</span>
              <span className="font-mono">-{formatNumber(summary.totalOperational)} kg CO₂e</span>
            </div>
            <div className="flex justify-between items-center p-2 bg-muted/30 rounded">
              <span>Landfill Potential</span>
              <span className="font-mono">-{formatNumber(summary.totalLandfill)} kg CO₂e</span>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-900 mt-2">
            <span className="font-medium">Total Additional Emissions</span>
            <span className="text-xl font-bold text-orange-700 dark:text-orange-400 font-mono">
              -{formatNumber(summary.totalAdditional)} kg CO₂e
            </span>
          </div>
        </div>

        {/* Final Net Emissions */}
        <div
          className={`p-6 rounded-lg border-2 ${
            isPositiveImpact
              ? 'bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-800'
              : 'bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isPositiveImpact ? (
                <Leaf className="size-8 text-green-600" />
              ) : (
                <AlertCircle className="size-8 text-red-600" />
              )}
              <div>
                <p
                  className={`text-sm uppercase tracking-wide font-semibold ${
                    isPositiveImpact
                      ? 'text-green-700 dark:text-green-400'
                      : 'text-red-700 dark:text-red-400'
                  }`}
                >
                  {isPositiveImpact ? '[+] FINAL NET EMISSIONS SAVED' : '[!] FINAL NET EMISSIONS ADDED'}
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span
                    className={`text-4xl font-bold font-mono ${
                      isPositiveImpact
                        ? 'text-green-700 dark:text-green-400'
                        : 'text-red-700 dark:text-red-400'
                    }`}
                  >
                    {isPositiveImpact ? '+' : ''}{formatNumber(summary.finalNetEmissions)}
                  </span>
                  <span className="text-lg text-muted-foreground">kg CO₂e</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Calculation Deep Dive Modal */}
      {selectedProduct && (
        <CalculationDeepDive
          product={selectedProduct}
          facility={facility}
          open={deepDiveOpen}
          onOpenChange={setDeepDiveOpen}
        />
      )}

      {/* Transaction Audit Log Modal */}
      {selectedProduct && (
        <TransactionAuditLog
          product={selectedProduct}
          facility={facility}
          open={auditLogOpen}
          onOpenChange={setAuditLogOpen}
        />
      )}
    </div>
  );
}