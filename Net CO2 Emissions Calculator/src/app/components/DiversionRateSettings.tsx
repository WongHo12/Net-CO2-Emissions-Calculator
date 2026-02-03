import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Badge } from '@/app/components/ui/badge';
import { Card } from '@/app/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Settings, Users, TrendingDown } from 'lucide-react';

/**
 * Table 11: Initial Effective Diversion Rates (Ri) per Category
 * From IMMC 2026 Winter Regional - Section 4
 */
interface DiversionRateEntry {
  category: string;
  includedProducts: string;
  ri: number;
  marketLiquidity: string;
  justification: string;
}

const DIVERSION_RATE_TABLE: DiversionRateEntry[] = [
  {
    category: 'Meat',
    includedProducts: 'Beef, Pork',
    ri: 0.32,
    marketLiquidity: 'High Demand',
    justification: 'High intrinsic value and freezing capabilities mean suppliers rarely fail to sell stock.',
  },
  {
    category: 'Seafood',
    includedProducts: 'Fish, Crab',
    ri: 0.40,
    marketLiquidity: 'Urgency Risk',
    justification: 'Extreme perishability creates a "sell or toss" window, increasing the probability of true rescue.',
  },
  {
    category: 'Dairy & Eggs',
    includedProducts: 'Milk, Cheese, Eggs',
    ri: 0.25,
    marketLiquidity: 'Staple Good',
    justification: 'High turnover and inelastic demand mean most stock clears standard retail channels easily.',
  },
  {
    category: 'Produce',
    includedProducts: 'Fruit, Vegetables',
    ri: 0.45,
    marketLiquidity: 'Aesthetic Rejection',
    justification: 'High rates of bruising cause shoppers to reject edible goods, creating high "artificial" waste.',
  },
  {
    category: 'Alternatives',
    includedProducts: 'Tofu, Soy Milk',
    ri: 0.30,
    marketLiquidity: 'Niche Demand',
    justification: 'Lower turnover than dairy increases the risk of expiration before sale.',
  },
  {
    category: 'Pantry/Grains',
    includedProducts: 'Rice, Flour, Pasta',
    ri: 0.08,
    marketLiquidity: 'High Stability',
    justification: 'Long shelf life + universal utility = almost zero risk of waste.',
  },
  {
    category: 'Snacks',
    includedProducts: 'Chocolate, Nuts, Chips',
    ri: 0.12,
    marketLiquidity: 'High Liquidity',
    justification: 'Non-perishables allow suppliers months to liquidate stock. Rarely "doomed" to landfill.',
  },
  {
    category: 'Drinks',
    includedProducts: 'Coffee, Beer, Wine',
    ri: 0.10,
    marketLiquidity: 'Value Retention',
    justification: 'Inventory retains value over time. Buying here has minimal impact on waste streams.',
  },
  {
    category: 'Non-Food',
    includedProducts: 'Plastics, Paper',
    ri: 0.02,
    marketLiquidity: 'Indestructible',
    justification: 'These goods do not expire. The probability that the startup saved them from a landfill is negligible.',
  },
];

export function DiversionRateSettings() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sampleSize, setSampleSize] = useState(100);
  const [yesResponses, setYesResponses] = useState(0);
  const [observedRate, setObservedRate] = useState<number | null>(null);

  const calculateObservedRate = () => {
    if (sampleSize <= 0 || yesResponses < 0 || yesResponses > sampleSize) {
      alert('Please enter valid numbers: Yes responses must be between 0 and sample size.');
      return;
    }
    
    // Ri,obs = 1 - (ΣYes / N)
    const rate = 1 - (yesResponses / sampleSize);
    setObservedRate(rate);
  };

  const getRiskColor = (ri: number) => {
    if (ri >= 0.4) return 'bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400';
    if (ri >= 0.25) return 'bg-blue-100 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400';
    if (ri >= 0.10) return 'bg-orange-100 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400';
    return 'bg-red-100 dark:bg-red-950/30 text-red-700 dark:text-red-400';
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full shadow-sm hover:shadow-md transition-shadow">
          <TrendingDown className="size-4 mr-2" />
          Diversion Rate Settings
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingDown className="size-5 text-primary" />
            Dynamic Update Mechanism • Diversion Rates (R<sub>i</sub>)
          </DialogTitle>
          <DialogDescription className="text-sm">
            Point-of-Sale (POS) Sampling System to refine effective diversion rates based on actual customer behavior.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* POS Sampling Calculator */}
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Users className="size-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">POS Sampling System</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">Survey Question Analysis</p>
              </div>
            </div>

            <div className="p-3 bg-white/60 dark:bg-slate-800/60 rounded-lg border border-blue-200 dark:border-blue-700 mb-4">
              <p className="text-xs text-slate-700 dark:text-slate-300 mb-2">
                <strong>Survey Question:</strong> "If this item were not discounted here, would you have bought it at the price right now elsewhere?"
              </p>
              <div className="flex gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <Badge variant="outline" className="text-red-600 border-red-300">Yes</Badge>
                  <span className="text-slate-600 dark:text-slate-400">= Market demand (displacement)</span>
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant="outline" className="text-green-600 border-green-300">No</Badge>
                  <span className="text-slate-600 dark:text-slate-400">= Saved waste (recovery)</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="space-y-2">
                <Label htmlFor="sampleSize" className="text-xs font-medium">Sample Size (N)</Label>
                <Input
                  id="sampleSize"
                  type="number"
                  min="1"
                  value={sampleSize}
                  onChange={(e) => setSampleSize(parseInt(e.target.value) || 0)}
                  className="text-sm h-8"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="yesResponses" className="text-xs font-medium">"Yes" Responses (Σ Yes)</Label>
                <Input
                  id="yesResponses"
                  type="number"
                  min="0"
                  value={yesResponses}
                  onChange={(e) => setYesResponses(parseInt(e.target.value) || 0)}
                  className="text-sm h-8"
                />
              </div>
            </div>

            <Button onClick={calculateObservedRate} className="w-full mb-4 h-8 text-sm shadow-md">
              <Settings className="size-3 mr-2" />
              Calculate R<sub>i,obs</sub>
            </Button>

            {observedRate !== null && (
              <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-green-700 dark:text-green-300 font-mono mb-1">
                      R<sub>i,obs</sub> = 1 - (ΣYes / N) = 1 - ({yesResponses} / {sampleSize})
                    </p>
                    <p className="text-sm font-bold text-green-900 dark:text-green-100">
                      Observed Diversion Rate: {(observedRate * 100).toFixed(1)}%
                    </p>
                  </div>
                  <Badge className={`${getRiskColor(observedRate)} border font-mono`}>
                    {observedRate.toFixed(2)}
                  </Badge>
                </div>
              </div>
            )}
          </Card>

          {/* Table 11: Initial Effective Diversion Rates */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                Table 11: Initial Effective Diversion Rates (R<sub>i</sub>) per Category
              </h3>
            </div>
            
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 dark:bg-slate-900">
                    <TableHead className="text-xs font-semibold">Category</TableHead>
                    <TableHead className="text-xs font-semibold">Products</TableHead>
                    <TableHead className="text-xs font-semibold text-center">R<sub>i</sub></TableHead>
                    <TableHead className="text-xs font-semibold">Market Liquidity</TableHead>
                    <TableHead className="text-xs font-semibold">Justification</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {DIVERSION_RATE_TABLE.map((entry, index) => (
                    <TableRow key={index} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                      <TableCell className="font-medium text-xs">{entry.category}</TableCell>
                      <TableCell className="text-xs text-slate-600 dark:text-slate-400">{entry.includedProducts}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={`${getRiskColor(entry.ri)} text-xs font-mono border px-2 py-0.5`}>
                          {entry.ri.toFixed(2)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-medium">{entry.marketLiquidity}</TableCell>
                      <TableCell className="text-xs text-slate-600 dark:text-slate-400">{entry.justification}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
            <p className="font-mono mb-2">
              <strong>Formula (19):</strong> R<sub>i,obs</sub> = 1 - (ΣYes / N)
            </p>
            <p>
              The observed diversion rate represents the inverse of the demand ratio. Higher R<sub>i</sub> values indicate greater waste recovery potential (lower market displacement), while lower values suggest minimal impact on waste streams.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
