import { Card } from '@/app/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Badge } from '@/app/components/ui/badge';
import { PSYCHOMETRIC_PARAMETERS, validatePsychometricModel } from '@/app/utils/psychometric-parameters';
import { Brain, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/app/components/ui/collapsible';
import { Button } from '@/app/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export function PsychometricParametersTable() {
  const [isOpen, setIsOpen] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  
  const validation = validatePsychometricModel();
  const allValid = validation.every(v => v.error < 0.01);

  return (
    <Card className="p-4">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="size-5 text-blue-600" />
            <div>
              <h3 className="font-semibold text-sm">Psychometric Parameters (Table 1)</h3>
              <p className="text-xs text-muted-foreground">Category-specific β<sub>i</sub> and k<sub>i</sub> for sales probability modeling</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {allValid && (
              <Badge className="bg-green-100 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-800 text-xs">
                <CheckCircle2 className="size-3 mr-1" />
                Validated
              </Badge>
            )}
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <ChevronDown className={`size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </Button>
            </CollapsibleTrigger>
          </div>
        </div>

        <CollapsibleContent>
          <div className="space-y-3">
            {/* Formula Display */}
            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md text-xs">
              <div className="font-semibold text-blue-700 dark:text-blue-400 mb-1">Sales Probability Formula:</div>
              <div className="font-mono text-center py-2">
                P<sub>sold</sub> = 1 / (1 + e<sup>-β<sub>i</sub>(k<sub>max</sub> - k<sub>i</sub>)</sup>)
              </div>
              <div className="text-slate-600 dark:text-slate-400 mt-2">
                <div>• <strong>β<sub>i</sub></strong> (Price Sensitivity): Steepness of adoption curve (high = decisive market)</div>
                <div>• <strong>k<sub>i</sub></strong> (Threshold Discount): Psychological tipping point at 50% probability</div>
                <div>• <strong>k<sub>max</sub></strong> (Max Discount): Maximum discount offered by company (user input)</div>
              </div>
            </div>

            {/* Parameters Table */}
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-100 dark:bg-slate-900 text-xs">
                    <TableHead>Category</TableHead>
                    <TableHead className="text-center">β<sub>i</sub></TableHead>
                    <TableHead className="text-center">k<sub>i</sub></TableHead>
                    <TableHead>Market Behavior</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(PSYCHOMETRIC_PARAMETERS).map(([category, params]) => (
                    <TableRow key={category} className="text-xs">
                      <TableCell className="font-medium">{category}</TableCell>
                      <TableCell className="text-center font-mono">
                        <Badge variant="outline" className="text-xs">
                          {params.β}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center font-mono">
                        <Badge variant="outline" className="text-xs">
                          {params.k.toFixed(2)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600 dark:text-slate-400 text-[10px]">
                        {params.description}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Validation Results */}
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowValidation(!showValidation)}
                className="text-xs h-7"
              >
                <TrendingUp className="size-3 mr-1" />
                {showValidation ? 'Hide' : 'Show'} Validation Test (Section 3.2.1)
              </Button>

              {showValidation && (
                <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-900 border rounded-md">
                  <div className="text-xs font-semibold mb-2">Validation against IMMC Spec (k<sub>max</sub> = 70%):</div>
                  <div className="space-y-1 text-[10px]">
                    {validation.map(test => (
                      <div key={test.category} className="flex items-center justify-between">
                        <span className="text-slate-600 dark:text-slate-400">{test.category}:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono">
                            Expected: {test.expected.toFixed(3)} | Calculated: {test.calculated.toFixed(3)}
                          </span>
                          {test.error < 0.01 ? (
                            <CheckCircle2 className="size-3 text-green-600" />
                          ) : (
                            <AlertCircle className="size-3 text-orange-600" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Usage Note */}
            <div className="p-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded text-[10px] text-slate-600 dark:text-slate-400">
              <strong>Note:</strong> These parameters are automatically applied when calculating product emissions.
              High-risk perishables (Dairy, Seafood) have higher thresholds (k<sub>i</sub>) as customers demand deeper discounts.
              High-value items (Meat, Cheese) have higher sensitivity (β<sub>i</sub>), showing sharp adoption once threshold is met.
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
