import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { Badge } from '@/app/components/ui/badge';
import { Separator } from '@/app/components/ui/separator';
import { Calculator, Truck, Ship, Plane, Package } from 'lucide-react';
import type { CategoryEmissionSummary } from '@/app/utils/multi-supplier-transport';
import { EMISSION_FACTORS } from '@/app/utils/multi-supplier-transport';

interface CategoryCalculationDeepDiveProps {
  categoryData: CategoryEmissionSummary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CategoryCalculationDeepDive({
  categoryData,
  open,
  onOpenChange,
}: CategoryCalculationDeepDiveProps) {
  const formatNumber = (value: number, decimals = 2) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'air_freight':
        return <Plane className="size-5 text-blue-600" />;
      case 'sea_freight':
        return <Ship className="size-5 text-cyan-600" />;
      case 'light_duty_truck':
        return <Truck className="size-5 text-green-600" />;
      case 'heavy_duty_truck':
        return <Truck className="size-5 text-orange-600" />;
      default:
        return <Truck className="size-5 text-gray-600" />;
    }
  };

  const getModeName = (mode: string) => {
    switch (mode) {
      case 'air_freight':
        return 'Air Freight';
      case 'sea_freight':
        return 'Sea Freight';
      case 'light_duty_truck':
        return 'Light Duty Truck';
      case 'heavy_duty_truck':
        return 'Heavy Duty Truck';
      default:
        return mode;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <Package className="size-6 text-orange-600" />
            <div>
              <DialogTitle className="text-2xl">
                Category Deep Dive: {categoryData.category.categoryName}
              </DialogTitle>
              <DialogDescription className="mt-1">
                Step-by-step calculation using the "Summation of Sources" method
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Category Overview */}
          <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Category Name</p>
                <p className="font-semibold">{categoryData.category.categoryName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Food Type</p>
                <Badge
                  variant="outline"
                  className={
                    categoryData.category.foodType === 'Food'
                      ? 'bg-green-100 text-green-800 border-green-200'
                      : 'bg-purple-100 text-purple-800 border-purple-200'
                  }
                >
                  {categoryData.category.foodType}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Annual Demand</p>
                <p className="font-mono font-semibold">
                  {formatNumber(categoryData.category.total_annual_demand_kg, 0)} kg
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Number of Suppliers</p>
                <p className="font-mono font-semibold">{categoryData.supplierBreakdown.length}</p>
              </div>
            </div>
          </div>

          {/* The Concept Box */}
          <div className="p-5 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="bg-yellow-600 text-white rounded-full w-10 h-10 flex items-center justify-center text-lg font-bold flex-shrink-0">
                💡
              </div>
              <div>
                <h3 className="text-lg font-bold text-yellow-900 mb-2">The "Summation of Sources" Logic</h3>
                <p className="text-sm text-yellow-900">
                  A single product like "<strong>{categoryData.category.categoryName}</strong>" is rarely
                  sourced from one place. This category has{' '}
                  <strong>{categoryData.supplierBreakdown.length} different supplier sources</strong> with
                  different transport modes and distances. We calculate the emissions for each source
                  separately, then <strong>sum them all</strong> to get the true carbon cost of this
                  category.
                </p>
              </div>
            </div>
          </div>

          {/* Step-by-Step Calculation for Each Supplier */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              🧮 Step-by-Step: Calculate Emissions for Each Supplier
            </h3>

            {categoryData.supplierBreakdown.map((supplierItem, index) => (
              <div
                key={supplierItem.supplier.id}
                className="p-5 bg-white border-2 border-gray-200 rounded-lg"
              >
                {/* Supplier Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <div className="flex items-center gap-2 flex-1">
                    {getModeIcon(supplierItem.supplier.mode)}
                    <div>
                      <h4 className="text-lg font-semibold">{supplierItem.supplier.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {supplierItem.supplier.region} • {getModeName(supplierItem.supplier.mode)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pl-10">
                  {/* Step A: Calculate Supplier Mass */}
                  <div className="p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm font-semibold text-green-900 mb-2">
                      Step A: Calculate Supplier's Mass
                    </p>
                    <div className="font-mono text-sm bg-white p-2 rounded border border-green-300">
                      <strong>Formula:</strong> M<sub>supplier</sub> = M<sub>category</sub> × Share
                      <sub>supplier</sub>
                    </div>
                    <div className="mt-2 text-sm">
                      <p>
                        <strong>Given:</strong>
                      </p>
                      <ul className="pl-4 space-y-1">
                        <li>
                          • M<sub>category</sub> = {formatNumber(categoryData.category.total_annual_demand_kg, 0)} kg
                        </li>
                        <li>
                          • Share<sub>supplier</sub> = {formatNumber(supplierItem.supplier.share * 100, 1)}% ={' '}
                          {supplierItem.supplier.share}
                        </li>
                      </ul>
                    </div>
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
                      <p className="text-sm font-mono">
                        <strong>Calculation:</strong>
                        <br />M<sub>supplier</sub> ={' '}
                        {formatNumber(categoryData.category.total_annual_demand_kg, 0)} kg ×{' '}
                        {supplierItem.supplier.share} ={' '}
                        <span className="text-blue-700 font-bold">{formatNumber(supplierItem.massKg, 0)} kg</span>
                      </p>
                    </div>
                  </div>

                  {/* Step B: Calculate Transport Emissions */}
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded">
                    <p className="text-sm font-semibold text-orange-900 mb-2">
                      Step B: Calculate Transport Emissions
                    </p>
                    <div className="font-mono text-sm bg-white p-2 rounded border border-orange-300">
                      <strong>Formula:</strong> E<sub>supplier</sub> = (M<sub>supplier</sub> / 1000) × Distance × EF
                      <sub>mode</sub>
                    </div>
                    <div className="mt-2 text-sm">
                      <p>
                        <strong>Given:</strong>
                      </p>
                      <ul className="pl-4 space-y-1">
                        <li>
                          • M<sub>supplier</sub> = {formatNumber(supplierItem.massKg, 0)} kg ={' '}
                          {formatNumber(supplierItem.massKg / 1000, 2)} tonnes
                        </li>
                        <li>• Distance = {formatNumber(supplierItem.supplier.distance_km, 0)} km</li>
                        <li>
                          • EF<sub>{supplierItem.supplier.mode}</sub> (EPA 2025 Table 8) ={' '}
                          {supplierItem.supplier.ef_per_tkm} kg CO₂e/tonne-km
                        </li>
                      </ul>
                    </div>
                    <div className="mt-2 p-2 bg-orange-100 border border-orange-300 rounded">
                      <p className="text-sm font-mono">
                        <strong>Calculation:</strong>
                        <br />E<sub>supplier</sub> = {formatNumber(supplierItem.massKg / 1000, 2)} tonnes ×{' '}
                        {formatNumber(supplierItem.supplier.distance_km, 0)} km ×{' '}
                        {supplierItem.supplier.ef_per_tkm} kg/tonne-km
                        <br />={' '}
                        <span className="text-orange-700 font-bold">
                          {formatNumber(supplierItem.emissionsKg)} kg CO₂e
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Supplier Contribution */}
                  <div className="p-2 bg-purple-50 border border-purple-200 rounded text-sm">
                    <strong>Contribution to Category Total:</strong>{' '}
                    <span className="font-mono font-bold text-purple-700">
                      {formatNumber(supplierItem.contributionPercent, 1)}%
                    </span>
                  </div>
                </div>

                <Separator className="my-3" />
              </div>
            ))}
          </div>

          {/* Final Summation */}
          <div className="p-5 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              <Calculator className="size-6" />
              <h3 className="text-xl font-bold">Final Step: Summation of All Sources</h3>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-white/10 rounded">
                <p className="text-sm font-mono">
                  <strong>Formula:</strong> E<sub>category</sub> = E<sub>supplier1</sub> + E<sub>supplier2</sub> +
                  ... + E<sub>supplierN</sub>
                </p>
              </div>

              <div className="p-3 bg-white/10 rounded">
                <p className="text-sm font-mono">
                  <strong>Calculation:</strong>
                  <br />
                  {categoryData.supplierBreakdown.map((item, idx) => (
                    <span key={item.supplier.id}>
                      {formatNumber(item.emissionsKg)} kg
                      {idx < categoryData.supplierBreakdown.length - 1 ? ' + ' : ''}
                    </span>
                  ))}
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-3 bg-white/10 rounded">
                  <p className="text-sm opacity-80 mb-1">Category Total Emissions</p>
                  <p className="text-2xl font-bold font-mono">
                    {formatNumber(categoryData.totalEmissionsKg)} kg CO₂e
                  </p>
                </div>
                <div className="p-3 bg-white/10 rounded">
                  <p className="text-sm opacity-80 mb-1">Emission Intensity</p>
                  <p className="text-2xl font-bold font-mono">
                    {formatNumber(categoryData.emissionIntensity, 4)} kg/kg
                  </p>
                </div>
                <div className="p-3 bg-white/10 rounded">
                  <p className="text-sm opacity-80 mb-1">Number of Sources</p>
                  <p className="text-2xl font-bold font-mono">{categoryData.supplierBreakdown.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Why This Matters */}
          <div className="p-4 bg-green-50 border border-green-300 rounded-lg">
            <p className="text-sm text-green-900">
              <strong>[OK] Why This Model is More Accurate:</strong> By calculating emissions for each supplier
              source separately and then summing them, we capture the reality that "{categoryData.category.categoryName}
              " has a fragmented supply chain. A product sourced from{' '}
              {categoryData.supplierBreakdown.filter((s) => s.supplier.region === 'Hong Kong').length > 0
                ? 'both local and international'
                : 'international'}{' '}
              sources will have a very different carbon footprint than one sourced entirely locally. This
              "Weighted Average" approach gives us the true carbon cost.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}