import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { AlertTriangle, TrendingUp, Package, Plane, Ship, CheckCircle2, XCircle } from 'lucide-react';
import type { EnhancedProduct } from '@/app/utils/enhanced-inventory-calculator';
import type { FacilitySettings } from '@/app/components/InventoryDashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';

interface SensitivityAnalysisDashboardProps {
  products: EnhancedProduct[];
  facility: {
    retailArea: number;
    warehouseArea: number;
  };
  summary: {
    E_net: number;
    E_inbound_total: number;
    E_avoided_total: number;
  };
}

export function SensitivityAnalysisDashboard({ products, facility, summary }: SensitivityAnalysisDashboardProps) {
  const formatNumber = (value: number) => {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
  };

  // Air Freight Sensitivity (Table 8) - Approximate impact
  const airFreightScenarios = [
    {
      ratio: 0.15,
      E_inbound: summary.E_inbound_total,
      E_net_min: summary.E_net * 0.90,
      E_net_max: summary.E_net * 1.10,
      riskLevel: 'Low' as const,
      outcome: 'Robust'
    },
    {
      ratio: 0.25,
      E_inbound: summary.E_inbound_total * 1.75,
      E_net_min: summary.E_net * 0.75,
      E_net_max: summary.E_net * 0.95,
      riskLevel: 'Low' as const,
      outcome: 'Viable'
    },
    {
      ratio: 0.50,
      E_inbound: summary.E_inbound_total * 3.6,
      E_net_min: summary.E_net * 0.40,
      E_net_max: summary.E_net * 0.75,
      riskLevel: 'Moderate' as const,
      outcome: 'Degrading'
    },
    {
      ratio: 1.00,
      E_inbound: summary.E_inbound_total * 7.3,
      E_net_min: -summary.E_avoided_total * 0.15,
      E_net_max: summary.E_net * 0.30,
      riskLevel: 'Critical' as const,
      outcome: 'Potential Failure'
    },
  ];

  // Psychometric Sensitivity (Table 9)
  const psychometricScenarios = [
    {
      scenario: 'Skeptical Market',
      betaMultiplier: 0.5,
      P_sold_range: '65% - 75%',
      E_net_min: summary.E_net * 0.75,
      E_net_max: summary.E_net * 0.85,
      outcome: 'Positive (Lower Margin)'
    },
    {
      scenario: 'Baseline',
      betaMultiplier: 1.0,
      P_sold_range: '82% - 92%',
      E_net_min: summary.E_net * 0.90,
      E_net_max: summary.E_net * 1.10,
      outcome: 'Robust'
    },
    {
      scenario: 'Trusting Market',
      betaMultiplier: 1.5,
      P_sold_range: '95% - 99%',
      E_net_min: summary.E_net * 1.15,
      E_net_max: summary.E_net * 1.35,
      outcome: 'Excellent (Max Potential)'
    },
  ];

  // Portfolio Composition (Table 10)
  const avgLCAFactor = products.length > 0
    ? products.reduce((sum, p) => sum + p.lcaFactor, 0) / products.length
    : 0;

  const portfolioScenarios = [
    {
      strategy: 'Low-Impact (Volume)',
      avgLCA: 1.2,
      E_avoided_min: summary.E_avoided_total * 0.35,
      E_avoided_max: summary.E_avoided_total * 0.45,
      E_net_min: summary.E_net * 0.10,
      E_net_max: summary.E_net * 0.25,
      assessment: 'High Risk / Low Yield',
      color: 'red'
    },
    {
      strategy: 'Baseline Mix',
      avgLCA: avgLCAFactor,
      E_avoided_min: summary.E_avoided_total * 0.90,
      E_avoided_max: summary.E_avoided_total * 1.10,
      E_net_min: summary.E_net * 0.85,
      E_net_max: summary.E_net * 1.15,
      assessment: 'Balanced / Robust',
      color: 'blue'
    },
    {
      strategy: 'High-Impact (Protein)',
      avgLCA: 6.5,
      E_avoided_min: summary.E_avoided_total * 2.2,
      E_avoided_max: summary.E_avoided_total * 2.8,
      E_net_min: summary.E_net * 3.5,
      E_net_max: summary.E_net * 4.5,
      assessment: 'Maximum Impact',
      color: 'green'
    },
  ];

  const getRiskBadge = (riskLevel: 'Low' | 'Moderate' | 'High' | 'Critical') => {
    const colors = {
      Low: 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-800',
      Moderate: 'bg-yellow-100 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-800',
      High: 'bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 border-orange-300 dark:border-orange-800',
      Critical: 'bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800'
    };

    return (
      <Badge className={`${colors[riskLevel]} border text-xs`}>
        {riskLevel}
      </Badge>
    );
  };

  return (
    <Card className="p-4">
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="size-5 text-orange-600" />
          <h3 className="font-semibold">Sensitivity Analysis (Section 3.3)</h3>
        </div>
        <p className="text-xs text-muted-foreground">
          {'>>>'} Test system robustness to variations in logistics, consumer behavior, and inventory strategy
        </p>
      </div>

      <Tabs defaultValue="airfreight" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-8">
          <TabsTrigger value="airfreight" className="text-xs">
            <Plane className="size-3 mr-1" />
            Air Freight
          </TabsTrigger>
          <TabsTrigger value="psychometric" className="text-xs">
            <TrendingUp className="size-3 mr-1" />
            Psychometric
          </TabsTrigger>
          <TabsTrigger value="portfolio" className="text-xs">
            <Package className="size-3 mr-1" />
            Portfolio
          </TabsTrigger>
        </TabsList>

        {/* Air Freight Sensitivity (Table 8) */}
        <TabsContent value="airfreight" className="space-y-3">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-md text-xs">
            <div className="font-semibold mb-1">⚠️ CRITICAL FINDING (Section 3.3.1):</div>
            <p className="text-slate-600 dark:text-slate-400">
              At 100% Air Freight, the lower bound crosses into negative territory, confirming the startup could become
              a <strong>Net Polluter</strong> rather than a carbon saver. <strong>Keep air freight {'<'} 25%</strong> for Green Solvency.
            </p>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100 dark:bg-slate-900 text-xs">
                  <TableHead>α<sub>Air</sub> Ratio</TableHead>
                  <TableHead className="text-right">E<sub>inbound</sub> (kg)</TableHead>
                  <TableHead className="text-right">E<sub>net</sub> Range (kg)</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Outcome</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {airFreightScenarios.map((scenario) => (
                  <TableRow key={scenario.ratio} className="text-xs">
                    <TableCell className="font-mono font-bold">
                      {(scenario.ratio * 100).toFixed(0)}%
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {formatNumber(scenario.E_inbound)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[10px]">
                      [{formatNumber(scenario.E_net_min)}, {formatNumber(scenario.E_net_max)}]
                    </TableCell>
                    <TableCell>{getRiskBadge(scenario.riskLevel)}</TableCell>
                    <TableCell className="text-[10px]">
                      {scenario.E_net_min < 0 ? (
                        <span className="text-red-600 font-bold flex items-center gap-1">
                          <XCircle className="size-3" />
                          {scenario.outcome}
                        </span>
                      ) : (
                        <span className={scenario.riskLevel === 'Low' ? 'text-green-600' : ''}>
                          {scenario.outcome}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Psychometric Volatility (Table 9) */}
        <TabsContent value="psychometric" className="space-y-3">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md text-xs">
            <div className="font-semibold mb-1">📊 RESILIENCE FINDING (Section 3.3.2):</div>
            <p className="text-slate-600 dark:text-slate-400">
              System maintains positive impact even under skeptical market conditions (β → 0.5β).
              Customer hesitation affects margin but doesn't break Green Solvency.
            </p>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100 dark:bg-slate-900 text-xs">
                  <TableHead>Market Scenario</TableHead>
                  <TableHead className="text-center">β Multiplier</TableHead>
                  <TableHead className="text-center">P<sub>sold</sub> Range</TableHead>
                  <TableHead className="text-right">E<sub>net</sub> Range (kg)</TableHead>
                  <TableHead>Outcome</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {psychometricScenarios.map((scenario) => (
                  <TableRow key={scenario.scenario} className="text-xs">
                    <TableCell className="font-medium">{scenario.scenario}</TableCell>
                    <TableCell className="text-center font-mono">
                      <Badge variant="outline" className="text-xs">
                        {scenario.betaMultiplier.toFixed(1)}×
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center font-mono text-[10px]">
                      {scenario.P_sold_range}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[10px]">
                      [{formatNumber(scenario.E_net_min)}, {formatNumber(scenario.E_net_max)}]
                    </TableCell>
                    <TableCell className="text-[10px] text-slate-600 dark:text-slate-400">
                      {scenario.outcome}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Portfolio Composition (Table 10) */}
        <TabsContent value="portfolio" className="space-y-3">
          <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-md text-xs">
            <div className="font-semibold mb-1">✅ STRATEGIC RECOMMENDATION (Section 3.3.3):</div>
            <p className="text-slate-600 dark:text-slate-400">
              High-Impact Portfolio (cheese, fish, meat) offers 200+ tonne safety buffer.
              Low-Impact Portfolio (bread, produce) grazes zero—minor logistical error could turn operation net negative.
              <strong> Prioritize high-LCA proteins for fail-safe Green Solvency.</strong>
            </p>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-100 dark:bg-slate-900 text-xs">
                  <TableHead>Portfolio Strategy</TableHead>
                  <TableHead className="text-center">Avg EF<sub>LCA</sub></TableHead>
                  <TableHead className="text-right">E<sub>avoided</sub> Range (kg)</TableHead>
                  <TableHead className="text-right">E<sub>net</sub> Range (kg)</TableHead>
                  <TableHead>Assessment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {portfolioScenarios.map((scenario) => (
                  <TableRow key={scenario.strategy} className="text-xs">
                    <TableCell className="font-medium">{scenario.strategy}</TableCell>
                    <TableCell className="text-center font-mono">
                      <Badge variant="outline" className="text-xs">
                        {scenario.avgLCA.toFixed(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono text-[10px]">
                      [{formatNumber(scenario.E_avoided_min)}, {formatNumber(scenario.E_avoided_max)}]
                    </TableCell>
                    <TableCell className="text-right font-mono text-[10px]">
                      [{formatNumber(scenario.E_net_min)}, {formatNumber(scenario.E_net_max)}]
                    </TableCell>
                    <TableCell>
                      <Badge className={`${
                        scenario.color === 'green' ? 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border-green-300 dark:border-green-800' :
                        scenario.color === 'blue' ? 'bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800' :
                        'bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400 border-red-300 dark:border-red-800'
                      } border text-[10px]`}>
                        {scenario.assessment}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Current Portfolio Position */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900 border rounded-md">
            <div className="text-xs font-semibold mb-2">Your Current Portfolio:</div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-600 dark:text-slate-400">Average LCA Factor:</span>
              <span className="font-mono font-bold">{avgLCAFactor.toFixed(2)} kg CO₂e/kg</span>
            </div>
            <div className="mt-2 text-[10px] text-slate-600 dark:text-slate-400">
              {avgLCAFactor < 2.0 && '⚠️ Low-impact portfolio detected. Consider adding high-LCA products.'}
              {avgLCAFactor >= 2.0 && avgLCAFactor < 5.0 && '✓ Balanced mix. Good operational resilience.'}
              {avgLCAFactor >= 5.0 && '✅ High-impact portfolio. Maximum carbon benefit with safety buffer.'}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
