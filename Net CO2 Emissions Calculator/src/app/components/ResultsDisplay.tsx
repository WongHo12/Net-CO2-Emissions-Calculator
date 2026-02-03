import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Separator } from '@/app/components/ui/separator';
import { TrendingDown, TrendingUp, Leaf, Factory, Truck, Warehouse, ShoppingBag, Trash2 } from 'lucide-react';
import type { CalculationResult } from '@/app/utils/emissions-calculator';

interface ResultsDisplayProps {
  result: CalculationResult;
  productName: string;
}

export function ResultsDisplay({ result, productName }: ResultsDisplayProps) {
  const isPositiveImpact = result.netEmissions > 0;

  const formatNumber = (value: number) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <Card className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold mb-1">Calculation Results</h2>
          <p className="text-sm text-muted-foreground">
            Environmental impact analysis for: <span className="font-medium">{productName}</span>
          </p>
        </div>
        <Badge
          variant={isPositiveImpact ? "default" : "destructive"}
          className="text-sm px-3 py-1"
        >
          {isPositiveImpact ? (
            <><Leaf className="size-3 mr-1" /> Net Positive</>
          ) : (
            <><Factory className="size-3 mr-1" /> Net Negative</>
          )}
        </Badge>
      </div>

      <Separator />

      {/* Sales Probability */}
      <div className="bg-muted/30 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Sales Probability (P<sub>sold</sub>)</span>
          <span className="text-lg font-bold">{formatNumber(result.pSold * 100)}%</span>
        </div>
      </div>

      {/* Avoided Emissions */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <TrendingDown className="size-5 text-green-600" />
          <h3 className="font-semibold text-lg">Avoided Emissions</h3>
        </div>
        <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 border-2 border-green-200 dark:border-green-900">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-green-800 dark:text-green-300">
              Emissions saved by preventing new manufacturing
            </span>
            <span className="text-2xl font-bold text-green-700 dark:text-green-400">
              {formatNumber(result.avoidedEmissions)} kg CO₂e
            </span>
          </div>
        </div>
      </div>

      {/* Additional Emissions */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="size-5 text-orange-600" />
          <h3 className="font-semibold text-lg">Additional Emissions (Operational Costs)</h3>
        </div>

        <div className="space-y-2">
          {/* Inbound Transport */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Truck className="size-4 text-muted-foreground" />
              <span className="text-sm">Inbound Transport</span>
            </div>
            <span className="font-mono font-medium">{formatNumber(result.inboundTransport)} kg CO₂e</span>
          </div>

          {/* Storage */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Warehouse className="size-4 text-muted-foreground" />
              <span className="text-sm">Storage (Warehouse)</span>
            </div>
            <span className="font-mono font-medium">{formatNumber(result.storage)} kg CO₂e</span>
          </div>

          {/* Operational */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-4 text-muted-foreground" />
              <span className="text-sm">Retail Operations</span>
            </div>
            <span className="font-mono font-medium">{formatNumber(result.operational)} kg CO₂e</span>
          </div>

          {/* Landfill */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Trash2 className="size-4 text-muted-foreground" />
              <span className="text-sm">Landfill (Unsold Items)</span>
            </div>
            <span className="font-mono font-medium">{formatNumber(result.landfill)} kg CO₂e</span>
          </div>
        </div>

        {/* Total Additional */}
        <div className="bg-orange-50 dark:bg-orange-950/20 rounded-lg p-4 border-2 border-orange-200 dark:border-orange-900">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-orange-800 dark:text-orange-300">
              Total Additional Emissions
            </span>
            <span className="text-xl font-bold text-orange-700 dark:text-orange-400">
              {formatNumber(result.totalAdditional)} kg CO₂e
            </span>
          </div>
        </div>
      </div>

      <Separator />

      {/* Net Emissions */}
      <div className={`rounded-lg p-6 border-2 ${
        isPositiveImpact
          ? 'bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-800'
          : 'bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-800'
      }`}>
        <div className="space-y-2">
          <h3 className={`text-sm uppercase tracking-wide font-semibold ${
            isPositiveImpact ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
          }`}>
            Total Net Emissions {isPositiveImpact ? 'Saved' : 'Added'}
          </h3>
          <div className="flex items-baseline gap-3">
            <span className={`text-4xl font-bold ${
              isPositiveImpact ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
            }`}>
              {isPositiveImpact ? '+' : ''}{formatNumber(result.netEmissions)}
            </span>
            <span className="text-lg text-muted-foreground">kg CO₂e</span>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {isPositiveImpact
              ? 'This product has a positive environmental impact by saving more emissions than it creates.'
              : 'This product creates more emissions than it saves. Consider optimization strategies.'}
          </p>
        </div>
      </div>
    </Card>
  );
}
