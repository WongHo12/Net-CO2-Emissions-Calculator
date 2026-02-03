import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/app/components/ui/alert';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { TrendingDown, AlertTriangle, Shield, Activity } from 'lucide-react';
import type { EnhancedProduct } from '@/app/utils/enhanced-inventory-calculator';

interface CarbonPortfolioDashboardProps {
  products: EnhancedProduct[];
}

/**
 * Classify products into High Impact vs Low Impact based on LCA emission factors
 * High Impact: Meat, Seafood, Dairy (typically > 5 kg CO2e/kg)
 * Low Impact: Produce, Grains, Plant-based (typically < 3 kg CO2e/kg)
 */
function classifyProductImpact(product: EnhancedProduct): 'high' | 'low' {
  // Classification based on LCA factor
  if (product.lcaFactor >= 5.0) {
    return 'high';
  }
  return 'low';
}

export function CarbonPortfolioDashboard({ products }: CarbonPortfolioDashboardProps) {
  if (products.length === 0) {
    return null;
  }

  // Calculate portfolio composition
  let highImpactMass = 0;
  let lowImpactMass = 0;
  let highImpactNet = 0;
  let lowImpactNet = 0;

  products.forEach((product) => {
    const impact = classifyProductImpact(product);
    if (impact === 'high') {
      highImpactMass += product.mass;
      highImpactNet += product.netImpact;
    } else {
      lowImpactMass += product.mass;
      lowImpactNet += product.netImpact;
    }
  });

  const totalMass = highImpactMass + lowImpactMass;
  const totalNet = highImpactNet + lowImpactNet;

  // Calculate percentages
  const highImpactPercent = totalMass > 0 ? (highImpactMass / totalMass) * 100 : 0;
  const lowImpactPercent = totalMass > 0 ? (lowImpactMass / totalMass) * 100 : 0;

  // Chart data
  const chartData = [
    {
      name: 'High Impact',
      value: highImpactMass,
      netEmissions: highImpactNet,
      fill: '#10b981', // green
    },
    {
      name: 'Low Impact',
      value: lowImpactMass,
      netEmissions: lowImpactNet,
      fill: '#f59e0b', // orange
    },
  ];

  // Risk Assessment
  const getRiskLevel = (): { level: string; color: string; message: string; icon: any } => {
    // High-impact products should dominate for carbon solvency
    if (highImpactPercent >= 60) {
      return {
        level: 'Robust',
        color: 'green',
        message: 'Portfolio has strong carbon reduction potential with high-impact products.',
        icon: Shield,
      };
    } else if (highImpactPercent >= 30) {
      return {
        level: 'Moderate',
        color: 'yellow',
        message: 'Balanced portfolio. Consider increasing high-impact products for better solvency.',
        icon: Activity,
      };
    } else {
      return {
        level: 'At Risk',
        color: 'red',
        message:
          'Portfolio heavily weighted toward low-impact items. Net benefit margin is thin (~6.5t). Risk of carbon insolvency.',
        icon: AlertTriangle,
      };
    }
  };

  const risk = getRiskLevel();
  const RiskIcon = risk.icon;

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingDown className="size-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Carbon Portfolio Tracker</h3>
        </div>
        <Badge
          variant="outline"
          className={
            risk.color === 'green'
              ? 'bg-green-50 text-green-700 border-green-200'
              : risk.color === 'yellow'
              ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }
        >
          {risk.level}
        </Badge>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <div className="flex flex-col items-center justify-center">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border shadow-lg">
                        <p className="font-semibold text-sm">{data.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Mass: {data.value.toFixed(1)} kg
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Net: {data.netEmissions > 0 ? '+' : ''}
                          {data.netEmissions.toFixed(2)} kg CO₂e
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value, entry: any) => {
                  const percent =
                    value === 'High Impact'
                      ? highImpactPercent.toFixed(1)
                      : lowImpactPercent.toFixed(1);
                  return `${value} (${percent}%)`;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Portfolio Statistics */}
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-medium text-green-900 dark:text-green-100">
                  High Impact Products
                </p>
                <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                  {highImpactPercent.toFixed(1)}%
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Mass: {highImpactMass.toFixed(1)} kg</p>
              <p className="text-xs font-mono font-bold text-green-600">
                Net: +{highImpactNet.toFixed(2)} kg CO₂e
              </p>
            </div>

            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-medium text-orange-900 dark:text-orange-100">
                  Low Impact Products
                </p>
                <Badge variant="outline" className="bg-orange-100 text-orange-700 border-orange-300">
                  {lowImpactPercent.toFixed(1)}%
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Mass: {lowImpactMass.toFixed(1)} kg</p>
              <p className="text-xs font-mono font-bold text-orange-600">
                Net: {lowImpactNet > 0 ? '+' : ''}
                {lowImpactNet.toFixed(2)} kg CO₂e
              </p>
            </div>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-xs font-medium text-blue-900 dark:text-blue-100 mb-1">
              Total Portfolio Value
            </p>
            <p className="text-lg font-mono font-bold text-blue-600">
              {totalNet > 0 ? '+' : ''}
              {totalNet.toFixed(2)} kg CO₂e
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">
              Total Mass: {totalMass.toFixed(1)} kg across {products.length} products
            </p>
          </div>
        </div>
      </div>

      {/* Risk Alert */}
      <Alert
        variant={risk.color === 'red' ? 'destructive' : 'default'}
        className={
          risk.color === 'green'
            ? 'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800'
            : risk.color === 'yellow'
            ? 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-800'
            : ''
        }
      >
        <RiskIcon className="size-4" />
        <AlertTitle className="text-sm font-semibold">[RISK] {risk.level} Portfolio</AlertTitle>
        <AlertDescription className="text-xs">{risk.message}</AlertDescription>
      </Alert>

      {/* Guidance */}
      <div className="p-3 bg-muted/30 rounded-lg text-xs text-muted-foreground space-y-1">
        <p className="font-semibold">{'>>>'} Portfolio Strategy Guidance:</p>
        <p>
          • <strong>High Impact</strong>: Meat, Seafood, Dairy (LCA ≥ 5 kg CO₂e/kg) - Strong
          carbon reduction potential
        </p>
        <p>
          • <strong>Low Impact</strong>: Produce, Grains, Plant-based (LCA {'<'} 5 kg CO₂e/kg) -
          Thin safety margin
        </p>
        <p className="text-[10px] opacity-75 mt-2">
          Based on IMMC 2026 Section 4 sensitivity analysis: High-Impact Portfolio shows ~215t net
          benefit vs. Volume-Based Portfolio ~6.5t.
        </p>
      </div>
    </Card>
  );
}