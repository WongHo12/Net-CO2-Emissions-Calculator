import { useState } from 'react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Badge } from '@/app/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/app/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Trash2, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import type { EnhancedProduct } from '@/app/utils/enhanced-inventory-calculator';
import { CONSTANTS } from '@/app/utils/enhanced-inventory-calculator';

interface WasteEntry {
  productId: string;
  productName: string;
  productType: 'Food' | 'Non-Food';
  unsoldMass: number;
  actualLandfillEmissions: number;
  timestamp: string;
}

interface EndOfDayReconciliationProps {
  products: EnhancedProduct[];
}

export function EndOfDayReconciliation({ products }: EndOfDayReconciliationProps) {
  const [wasteEntries, setWasteEntries] = useState<WasteEntry[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [unsoldAmount, setUnsoldAmount] = useState<string>('');

  const handleLogWaste = () => {
    if (!selectedProductId || !unsoldAmount) {
      alert('Please select a product and enter unsold amount.');
      return;
    }

    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;

    const unsoldMass = parseFloat(unsoldAmount);
    if (unsoldMass <= 0 || unsoldMass > product.mass) {
      alert(`Please enter a valid amount between 0 and ${product.mass} kg.`);
      return;
    }

    // Calculate actual landfill emissions
    const landfillFactor = product.type === 'Food' ? CONSTANTS.LANDFILL_FOOD : CONSTANTS.LANDFILL_NONFOOD;
    const actualLandfillEmissions = unsoldMass * CONSTANTS.R_I * landfillFactor;

    const newEntry: WasteEntry = {
      productId: product.id,
      productName: product.name,
      productType: product.type,
      unsoldMass,
      actualLandfillEmissions,
      timestamp: new Date().toISOString(),
    };

    setWasteEntries([...wasteEntries, newEntry]);
    setSelectedProductId('');
    setUnsoldAmount('');
  };

  const handleClearEntry = (index: number) => {
    setWasteEntries(wasteEntries.filter((_, i) => i !== index));
  };

  const handleClearAll = () => {
    if (wasteEntries.length === 0) return;
    const confirmed = window.confirm('Clear all waste entries?');
    if (confirmed) {
      setWasteEntries([]);
    }
  };

  // Calculate totals
  const totalUnsoldMass = wasteEntries.reduce((sum, e) => sum + e.unsoldMass, 0);
  const totalActualLandfill = wasteEntries.reduce((sum, e) => sum + e.actualLandfillEmissions, 0);

  // Calculate predicted landfill (from model)
  const totalPredictedLandfill = products.reduce((sum, p) => sum + p.landfillEmissions, 0);

  // Calculate variance
  const variance = totalActualLandfill - totalPredictedLandfill;
  const variancePercent = totalPredictedLandfill > 0 
    ? ((variance / totalPredictedLandfill) * 100).toFixed(1)
    : '0.0';

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="size-5 text-purple-600" />
          <h3 className="text-lg font-semibold">End-of-Day Reconciliation</h3>
        </div>
        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
          {wasteEntries.length} Entries
        </Badge>
      </div>

      <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800">
        <AlertCircle className="size-4" />
        <AlertTitle className="text-sm font-semibold">Collapse Uncertainty to Zero</AlertTitle>
        <AlertDescription className="text-xs">
          Log actual unsold items to replace probabilistic waste predictions (1 - P_sold) with observed data.
          This eliminates forecast error and provides true landfill emissions.
        </AlertDescription>
      </Alert>

      {/* Input Form */}
      <div className="grid md:grid-cols-[1fr,150px,auto] gap-3 p-4 bg-muted/30 rounded-lg">
        <div className="space-y-1.5">
          <Label htmlFor="product-select" className="text-xs font-medium">
            Select Product
          </Label>
          <select
            id="product-select"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="">Choose product...</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} ({product.mass.toFixed(1)} kg available)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="unsold-amount" className="text-xs font-medium">
            Unsold (kg)
          </Label>
          <Input
            id="unsold-amount"
            type="number"
            min="0"
            step="0.1"
            placeholder="0.0"
            value={unsoldAmount}
            onChange={(e) => setUnsoldAmount(e.target.value)}
          />
        </div>

        <div className="flex items-end">
          <Button onClick={handleLogWaste} className="w-full">
            <Trash2 className="size-4 mr-2" />
            Log Waste
          </Button>
        </div>
      </div>

      {/* Waste Entries Table */}
      {wasteEntries.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Actual Waste Log</h4>
            <Button variant="outline" size="sm" onClick={handleClearAll}>
              Clear All
            </Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 text-xs">
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Unsold Mass</TableHead>
                  <TableHead className="text-right">Landfill Emissions</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wasteEntries.map((entry, index) => (
                  <TableRow key={index} className="text-sm">
                    <TableCell className="font-medium">{entry.productName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {entry.productType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {entry.unsoldMass.toFixed(2)} kg
                    </TableCell>
                    <TableCell className="text-right font-mono text-orange-600">
                      {entry.actualLandfillEmissions.toFixed(2)} kg CO₂e
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleClearEntry(index)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Summary Statistics */}
          <div className="grid md:grid-cols-3 gap-3 mt-4">
            <div className="p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-200 dark:border-orange-800">
              <p className="text-xs text-muted-foreground mb-1">Total Actual Waste</p>
              <p className="text-lg font-mono font-bold text-orange-600">
                {totalUnsoldMass.toFixed(2)} kg
              </p>
            </div>

            <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
              <p className="text-xs text-muted-foreground mb-1">Actual Landfill Emissions</p>
              <p className="text-lg font-mono font-bold text-red-600">
                {totalActualLandfill.toFixed(2)} kg CO₂e
              </p>
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-xs text-muted-foreground mb-1">Model Variance</p>
              <p className={`text-lg font-mono font-bold ${variance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                {variance >= 0 ? '+' : ''}{variance.toFixed(2)} kg CO₂e
                <span className="text-xs ml-1">({variancePercent}%)</span>
              </p>
            </div>
          </div>

          {/* Comparison Alert */}
          <Alert className="bg-purple-50 border-purple-200 dark:bg-purple-950/20 dark:border-purple-800">
            <CheckCircle className="size-4" />
            <AlertTitle className="text-sm font-semibold">Actual vs. Predicted</AlertTitle>
            <AlertDescription className="text-xs space-y-1">
              <p>
                <strong>Predicted Landfill:</strong> {totalPredictedLandfill.toFixed(2)} kg CO₂e
                (based on sales probability model)
              </p>
              <p>
                <strong>Actual Landfill:</strong> {totalActualLandfill.toFixed(2)} kg CO₂e
                (from observed waste)
              </p>
              <p className="text-[10px] opacity-75 mt-2">
                {'>>>'} This reconciliation replaces the probabilistic waste rate (1 - P_sold) with
                actual measured data, eliminating forecast uncertainty for past transactions.
              </p>
            </AlertDescription>
          </Alert>
        </div>
      )}

      {wasteEntries.length === 0 && (
        <div className="text-center p-8 bg-muted/20 rounded-lg">
          <Trash2 className="size-12 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="text-sm text-muted-foreground">
            No waste entries logged yet. Add unsold items above to start reconciliation.
          </p>
        </div>
      )}
    </Card>
  );
}