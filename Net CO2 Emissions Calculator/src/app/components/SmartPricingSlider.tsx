import { useState, useEffect } from 'react';
import { Card } from '@/app/components/ui/card';
import { Label } from '@/app/components/ui/label';
import { Slider } from '@/app/components/ui/slider';
import { Progress } from '@/app/components/ui/progress';
import { Badge } from '@/app/components/ui/badge';
import { TrendingUp, Info, Target } from 'lucide-react';
import { CONSTANTS } from '@/app/utils/enhanced-inventory-calculator';

interface SmartPricingSliderProps {
  category: string;
  discountPercent: number;
  onDiscountChange: (value: number) => void;
}

/**
 * Table 11: Calibrated Psychometric Parameters (ki, βi) by Category
 * From IMMC 2026 Winter Regional - Section 4
 */
interface PsychometricParams {
  ki: number; // Threshold discount
  beta: number; // Price sensitivity
  riskLevel: string;
  justification: string;
}

const PSYCHOMETRIC_TABLE: Record<string, PsychometricParams> = {
  // High Risk Perishables
  'Dairy & Plant-Based (Milk)': { ki: 0.70, beta: 12.0, riskLevel: 'High Risk', justification: 'Requires deep discount (70%) to overcome spoilage fear' },
  'Dairy & Plant-Based (Cheese)': { ki: 0.60, beta: 18.0, riskLevel: 'High Value', justification: 'Decisive market; demand spikes instantly once price is right' },
  'Bakery': { ki: 0.50, beta: 10.0, riskLevel: 'Medium Risk', justification: 'Short shelf-life (1-2 days) but lower cost risk than dairy' },
  'Produce': { ki: 0.45, beta: 8.0, riskLevel: 'Variable Quality', justification: 'Consumers are moderately hesitant; gradual adoption' },
  
  // Medium Risk
  'Meat & Seafood': { ki: 0.50, beta: 12.0, riskLevel: 'Medium Risk', justification: 'High value but spoilage sensitive' },
  'Poultry': { ki: 0.50, beta: 11.0, riskLevel: 'Medium Risk', justification: 'Perishable protein with moderate price sensitivity' },
  
  // Low Risk Stable
  'Dry Goods (Snacks)': { ki: 0.20, beta: 5.0, riskLevel: 'Low Risk', justification: 'Long shelf-life; low sensitivity reflects impulse buy behavior' },
  'Drinks (Canned)': { ki: 0.15, beta: 6.0, riskLevel: 'Stable', justification: 'Very low risk; slight discount triggers steady sales' },
  'Pantry': { ki: 0.20, beta: 5.5, riskLevel: 'Low Risk', justification: 'Stable goods with long shelf-life' },
  
  // Non-Food
  'Materials': { ki: 0.10, beta: 4.0, riskLevel: 'No Risk', justification: 'Purchase driven purely by utility; very low barrier to entry' },
  
  // Default fallback
  'Default': { ki: 0.50, beta: 15.0, riskLevel: 'Standard', justification: 'Standard psychometric model parameters' },
};

/**
 * Get category-specific psychometric parameters from Table 11
 */
function getPsychometricParams(category: string): PsychometricParams {
  // Try exact match first
  if (PSYCHOMETRIC_TABLE[category]) {
    return PSYCHOMETRIC_TABLE[category];
  }
  
  // Try partial match
  for (const [key, params] of Object.entries(PSYCHOMETRIC_TABLE)) {
    if (category.includes(key) || key.includes(category)) {
      return params;
    }
  }
  
  // Return default
  return PSYCHOMETRIC_TABLE['Default'];
}

/**
 * Calculate dynamic sales probability using calibrated psychometric parameters
 * P_sold = 1 / (1 + e^(-βi * (k - ki)))
 * where k = discount percentage as decimal (e.g., 0.5 for 50%)
 */
function calculateDynamicSalesProbability(discountPercent: number, ki: number, beta: number): number {
  const k = discountPercent / 100; // Convert to decimal
  const exponent = -beta * (k - ki);
  return 1 / (1 + Math.exp(exponent));
}

export function SmartPricingSlider({
  category,
  discountPercent,
  onDiscountChange,
}: SmartPricingSliderProps) {
  const [salesProbability, setSalesProbability] = useState(0);

  // Get calibrated parameters for this category
  const params = getPsychometricParams(category);

  useEffect(() => {
    const prob = calculateDynamicSalesProbability(discountPercent, params.ki, params.beta);
    setSalesProbability(prob);
  }, [discountPercent, params.ki, params.beta]);

  const saleProb = salesProbability;
  const effectiveSaleProb = Math.min(saleProb, 1.0);
  const probPercentage = (effectiveSaleProb * 100).toFixed(1);

  const getRiskColor = () => {
    const risk = params.riskLevel.toLowerCase();
    if (risk.includes('high')) return 'text-red-600 bg-red-50';
    if (risk.includes('medium')) return 'text-orange-600 bg-orange-50';
    if (risk.includes('low') || risk.includes('stable')) return 'text-green-600 bg-green-50';
    return 'text-blue-600 bg-blue-50';
  };

  const getProbabilityColor = () => {
    if (effectiveSaleProb >= 0.8) return 'text-green-600';
    if (effectiveSaleProb >= 0.5) return 'text-blue-600';
    if (effectiveSaleProb >= 0.3) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <Card className="p-3 bg-gradient-to-br from-blue-50 via-white to-blue-50 dark:from-blue-950/20 dark:via-slate-900 dark:to-blue-950/20 border-blue-200 dark:border-blue-900 shadow-sm" data-tour="smart-pricing">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-md">
            <Target className="size-3 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <Label className="text-xs font-semibold text-slate-900 dark:text-white">Smart Pricing</Label>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Psychometric</p>
          </div>
        </div>
        <Badge className={`${getRiskColor()} border font-mono text-[10px] px-1.5 py-0.5`}>
          {params.riskLevel}
        </Badge>
      </div>

      {/* Category Info - Compact */}
      <div className="mb-3 p-2 bg-white/60 dark:bg-slate-800/60 rounded-md border border-slate-200 dark:border-slate-700">
        <div className="flex items-start gap-1.5">
          <Info className="size-3 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] text-slate-700 dark:text-slate-300">
              <span className="font-semibold">{category}:</span> {params.justification}
            </p>
            <div className="mt-1 flex items-center gap-2 text-[10px] font-mono">
              <span className="text-slate-600 dark:text-slate-400">
                k<sub>i</sub>={(params.ki * 100).toFixed(0)}%
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 dark:text-slate-400">
                β<sub>i</sub>={params.beta.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Discount Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="discount" className="text-xs font-medium">
            Discount Percentage (k)
          </Label>
          <span className="text-sm font-bold font-mono text-blue-600">
            {discountPercent}%
          </span>
        </div>
        <Slider
          id="discount"
          min={0}
          max={80}
          step={5}
          value={[discountPercent]}
          onValueChange={(value) => onDiscountChange(value[0])}
          className="w-full"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
          <span>0%</span>
          <span>20%</span>
          <span>40%</span>
          <span>60%</span>
          <span>80%</span>
        </div>
      </div>

      {/* Predicted Sales Probability Gauge */}
      <div className="space-y-2 p-3 bg-white dark:bg-slate-900 rounded-lg border">
        <div className="flex items-center justify-between mb-1">
          <Label className="text-xs font-medium">Predicted Sales Probability (P_sold)</Label>
          <span className={`text-lg font-bold font-mono ${getProbabilityColor()}`}>
            {probPercentage}%
          </span>
        </div>
        <Progress value={salesProbability * 100} className="h-2" />
        <div className="flex items-start gap-1.5 text-[10px] text-muted-foreground">
          <Info className="size-3 mt-0.5 flex-shrink-0" />
          <p>
            Category-specific sales probability: P = 1/(1+e^(-β<sub>i</sub>(k-k<sub>i</sub>))) where k={discountPercent}%, 
            k<sub>i</sub>={params.ki * 100}%, β<sub>i</sub>={params.beta}.
          </p>
        </div>
      </div>

      {/* Real-time Impact Indicators */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2 bg-green-50 dark:bg-green-950/20 rounded border border-green-200 dark:border-green-800">
          <p className="text-[10px] text-muted-foreground mb-0.5">Expected to Sell</p>
          <p className="font-mono font-bold text-green-600">
            {probPercentage}%
          </p>
        </div>
        <div className="p-2 bg-orange-50 dark:bg-orange-950/20 rounded border border-orange-200 dark:border-orange-800">
          <p className="text-[10px] text-muted-foreground mb-0.5">Risk of Waste</p>
          <p className="font-mono font-bold text-orange-600">
            {(100 - salesProbability * 100).toFixed(1)}%
          </p>
        </div>
      </div>
    </Card>
  );
}