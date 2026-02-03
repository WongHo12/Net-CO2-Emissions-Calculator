import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Truck, Ship, Plane, Globe, TrendingUp, Package, ChevronDown, ChevronUp } from 'lucide-react';
import { Progress } from '@/app/components/ui/progress';
import { Calculator } from 'lucide-react';
import { useState } from 'react';
import { CategoryCalculationDeepDive } from '@/app/components/CategoryCalculationDeepDive';
import type { InboundTransportSummary, CategoryEmissionSummary } from '@/app/utils/multi-supplier-transport';

interface MultiSupplierTransportViewProps {
  summary: InboundTransportSummary;
}

export function MultiSupplierTransportView({ summary }: MultiSupplierTransportViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryEmissionSummary | null>(null);
  const [deepDiveOpen, setDeepDiveOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const formatNumber = (value: number, decimals = 2) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  };

  const getTransportIcon = (mode: string) => {
    switch (mode) {
      case 'air_freight':
        return <Plane className="size-4 text-blue-600" />;
      case 'sea_freight':
        return <Ship className="size-4 text-cyan-600" />;
      case 'light_duty_truck':
        return <Truck className="size-4 text-green-600" />;
      case 'heavy_duty_truck':
        return <Truck className="size-4 text-orange-600" />;
      default:
        return <Truck className="size-4 text-gray-600" />;
    }
  };

  const getModeName = (mode: string) => {
    switch (mode) {
      case 'air_freight':
        return 'Air Freight';
      case 'sea_freight':
        return 'Sea Freight';
      case 'light_duty_truck':
        return 'Light Truck';
      case 'heavy_duty_truck':
        return 'Heavy Truck';
      default:
        return mode;
    }
  };

  const toggleCategoryExpansion = (categoryName: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryName)) {
        newSet.delete(categoryName);
      } else {
        newSet.add(categoryName);
      }
      return newSet;
    });
  };

  const totalCategories = summary.breakdownByCategory.length;
  const totalSuppliers = summary.breakdownByCategory.reduce(
    (sum, cat) => sum + cat.supplierBreakdown.length,
    0
  );

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className="p-6 bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-orange-600 p-2 rounded-lg">
            <Globe className="size-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Multi-Supplier Inbound Transport</h2>
            <p className="text-sm text-muted-foreground">
              {totalCategories} Product Categories • {totalSuppliers} Supplier Sources • Category-First Model
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mt-4">
          <div className="p-4 bg-white rounded-lg border">
            <p className="text-sm text-muted-foreground mb-1">Total Inbound Emissions</p>
            <p className="text-2xl font-bold text-orange-700 font-mono">
              {formatNumber(summary.totalEmissionsKg)} kg CO₂e
            </p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <p className="text-sm text-muted-foreground mb-1">Emission Intensity</p>
            <p className="text-2xl font-bold text-orange-700 font-mono">
              {formatNumber(summary.averageEmissionIntensity, 4)} kg/kg
            </p>
          </div>
          <div className="p-4 bg-white rounded-lg border">
            <p className="text-sm text-muted-foreground mb-1">Annual Volume</p>
            <p className="text-2xl font-bold text-gray-700 font-mono">
              {formatNumber(summary.totalAnnualMassKg, 0)} kg
            </p>
          </div>
        </div>
      </Card>

      {/* Category Breakdown (Main Table) */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Package className="size-5 text-primary" />
          <h3 className="text-xl font-semibold">Breakdown by Product Category</h3>
        </div>

        <div className="space-y-4">
          {summary.breakdownByCategory.map((categoryData, catIndex) => {
            const isExpanded = expandedCategories.has(categoryData.category.categoryName);
            const contributionPercent =
              (categoryData.totalEmissionsKg / summary.totalEmissionsKg) * 100;

            return (
              <div key={categoryData.category.categoryName} className="border rounded-lg overflow-hidden">
                {/* Category Header Row */}
                <div className="bg-muted/30 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => toggleCategoryExpansion(categoryData.category.categoryName)}
                      >
                        {isExpanded ? (
                          <ChevronUp className="size-4" />
                        ) : (
                          <ChevronDown className="size-4" />
                        )}
                      </Button>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold">{categoryData.category.categoryName}</span>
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
                          <Badge variant="outline" className="text-xs">
                            {categoryData.supplierBreakdown.length} supplier
                            {categoryData.supplierBreakdown.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          Annual demand: {formatNumber(categoryData.category.total_annual_demand_kg, 0)} kg
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Emissions</p>
                        <p className="text-xl font-bold text-orange-700 font-mono">
                          {formatNumber(categoryData.totalEmissionsKg)} kg
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={contributionPercent} className="h-2 w-20" />
                          <span className="text-xs text-muted-foreground">
                            {formatNumber(contributionPercent, 1)}%
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedCategory(categoryData);
                          setDeepDiveOpen(true);
                        }}
                      >
                        <Calculator className="size-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Expanded Supplier Details */}
                {isExpanded && (
                  <div className="border-t">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/10">
                          <TableHead className="w-12">#</TableHead>
                          <TableHead>Supplier Name</TableHead>
                          <TableHead>Region</TableHead>
                          <TableHead>Mode</TableHead>
                          <TableHead className="text-right">Distance (km)</TableHead>
                          <TableHead className="text-right">Mass (kg)</TableHead>
                          <TableHead className="text-right">Share (%)</TableHead>
                          <TableHead className="text-right">Emissions (kg CO₂e)</TableHead>
                          <TableHead className="text-right">Contribution (%)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {categoryData.supplierBreakdown.map((item, index) => (
                          <TableRow key={item.supplier.id}>
                            <TableCell className="font-medium">{index + 1}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getTransportIcon(item.supplier.mode)}
                                <div>
                                  <div className="font-medium">{item.supplier.name}</div>
                                  <div className="text-xs text-muted-foreground">{item.supplier.id}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {item.supplier.region}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {getModeName(item.supplier.mode)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {formatNumber(item.supplier.distance_km, 0)}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {formatNumber(item.massKg, 0)}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {formatNumber(item.supplier.share * 100, 1)}%
                            </TableCell>
                            <TableCell className="text-right font-mono font-medium text-orange-700">
                              {formatNumber(item.emissionsKg)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center gap-2 justify-end">
                                <Progress value={item.contributionPercent} className="h-2 w-16" />
                                <span className="font-mono text-sm">
                                  {formatNumber(item.contributionPercent, 1)}%
                                </span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Food Type Attribution */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Package className="size-5 text-primary" />
          <h3 className="text-xl font-semibold">Breakdown by Food Type</h3>
        </div>

        <div className="space-y-4">
          {[
            { type: 'Food', emissions: summary.breakdownByFoodType.Food, color: 'green' },
            { type: 'Non-Food', emissions: summary.breakdownByFoodType['Non-Food'], color: 'purple' },
          ].map((item) => {
            const percentage = (item.emissions / summary.totalEmissionsKg) * 100;
            const categoryBg = item.color === 'green' ? 'bg-green-50' : 'bg-purple-50';
            const categoryBorder = item.color === 'green' ? 'border-green-200' : 'border-purple-200';
            const categoryText = item.color === 'green' ? 'text-green-700' : 'text-purple-700';

            return (
              <div key={item.type} className={`p-4 rounded-lg border ${categoryBg} ${categoryBorder}`}>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className={`text-lg font-semibold ${categoryText}`}>{item.type}</span>
                    <p className="text-xs text-muted-foreground mt-1">
                      Aggregated from all {item.type.toLowerCase()} categories
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold font-mono ${categoryText}`}>
                      {formatNumber(item.emissions)} kg CO₂e
                    </p>
                    <p className="text-sm text-muted-foreground">{formatNumber(percentage, 1)}% of total</p>
                  </div>
                </div>
                <Progress value={percentage} className="h-2" />
              </div>
            );
          })}
        </div>

        {/* Explanation */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-900">
            <strong>[{'>>>'}] Category-First Attribution:</strong> Each product category (Beef, Chicken, Cheese,
            etc.) sources from multiple suppliers with different transport modes and distances. Total
            emissions are calculated by summing the "Weighted Average" carbon cost from all supplier sources
            for that category. This model accurately reflects real-world supply chains where a single
            product isn't sourced from just one place.
          </p>
        </div>
      </Card>

      {/* Category Calculation Deep Dive */}
      {deepDiveOpen && selectedCategory && (
        <CategoryCalculationDeepDive
          categoryData={selectedCategory}
          open={deepDiveOpen}
          onOpenChange={setDeepDiveOpen}
        />
      )}
    </div>
  );
}