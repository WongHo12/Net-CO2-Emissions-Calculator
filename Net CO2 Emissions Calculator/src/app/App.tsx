import { useState, useEffect } from 'react';
import { Package, Leaf, Settings, Plus, Trash2, Database, Globe, ShoppingCart, AlertCircle, Building2, Target, FileText } from 'lucide-react';
import { MultiSupplierTransportView } from '@/app/components/MultiSupplierTransportView';
import { SmartProcurementDashboard } from '@/app/components/SmartProcurementDashboard';
import { SupplierAllocationInput, type SupplierAllocation } from '@/app/components/SupplierAllocationInput';
import { SupplierListView } from '@/app/components/SupplierListView';
import { SupplierSourceView } from '@/app/components/SupplierSourceView';
import { SmartPricingSlider } from '@/app/components/SmartPricingSlider';
import { CarbonPortfolioDashboard } from '@/app/components/CarbonPortfolioDashboard';
import { EndOfDayReconciliation } from '@/app/components/EndOfDayReconciliation';
import { AdvancedTransportSettings, type TransportModeSpec, type OriginDistance } from '@/app/components/AdvancedTransportSettings';
import { DiversionRateSettings } from '@/app/components/DiversionRateSettings';
import { PsychometricParametersTable } from '@/app/components/PsychometricParametersTable';
import { SensitivityAnalysisDashboard } from '@/app/components/SensitivityAnalysisDashboard';
import { InteractiveTutorial } from '@/app/components/InteractiveTutorial';
import { calculateMultiSupplierTransport } from '@/app/utils/multi-supplier-transport';
import { calculateEnhancedProduct, calculateEnhancedInventorySummary, type EnhancedProduct, type EnhancedInventorySummary } from '@/app/utils/enhanced-inventory-calculator';
import type { ProductData } from '@/app/utils/product-database';
import { CONSTANTS, type ProductType } from '@/app/utils/enhanced-inventory-calculator';
import { ProductSearchAutocomplete } from '@/app/components/ProductSearchAutocomplete';
import { InventoryDashboard } from '@/app/components/InventoryDashboard';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Separator } from '@/app/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Badge } from '@/app/components/ui/badge';

interface FacilitySettings {
  retailArea: number;
  warehouseArea: number;
}

export default function App() {
  // Inventory state
  const [products, setProducts] = useState<EnhancedProduct[]>([]);
  const [summary, setSummary] = useState<EnhancedInventorySummary | null>(null);

  // Facility settings
  const [facility, setFacility] = useState<FacilitySettings>({
    retailArea: CONSTANTS.DEFAULT_RETAIL_AREA,
    warehouseArea: CONSTANTS.DEFAULT_WAREHOUSE_AREA,
  });

  // Product form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'Uncategorized',
    mass: '',
    type: 'Food' as ProductType,
    lcaFactor: '',
    refrigerated: true,
    discountPercent: 50, // Section 4: default 50% discount
    origin: 'Local', // Section 4: default origin
    suppliers: [] as SupplierAllocation[],
  });

  // Update total mass when suppliers change
  useEffect(() => {
    if (formData.suppliers.length > 0) {
      const totalMass = formData.suppliers.reduce((sum, s) => sum + (s.mass_kg || 0), 0);
      setFormData(prev => ({ ...prev, mass: totalMass.toString() }));
    }
  }, [formData.suppliers]);

  // Auto-complete state
  const [selectedProduct, setSelectedProduct] = useState<ProductData | null>(null);
  const [isManualEntry, setIsManualEntry] = useState(false);

  // Facility dialog state
  const [facilityDialogOpen, setFacilityDialogOpen] = useState(false);
  const [tempFacility, setTempFacility] = useState(facility);

  // Multi-supplier transport calculation (computed once)
  const multiSupplierSummary = calculateMultiSupplierTransport();

  const handleInputChange = (field: string, value: string | boolean) => {
    if (field === 'discountPercent') {
      setFormData((prev) => ({ ...prev, [field]: parseFloat(value as string) || 0 }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleSupplierChange = (newSuppliers: SupplierAllocation[]) => {
     setFormData(prev => ({ ...prev, suppliers: newSuppliers }));
  };

  const handleAddProduct = () => {
    // Validate required fields
    if (!formData.name || !formData.mass || !formData.lcaFactor) {
      alert('Please fill in all required fields: Product Name, Mass, and LCA Factor');
      return;
    }

    const mass = parseFloat(formData.mass);
    const lcaFactor = parseFloat(formData.lcaFactor);

    if (mass <= 0 || lcaFactor <= 0) {
      alert('Please ensure Mass and LCA Factor are positive numbers.');
      return;
    }

    // Calculate product emissions with supplier allocations
    const product = calculateEnhancedProduct(
      formData.name,
      formData.category,
      mass,
      formData.type,
      lcaFactor,
      formData.refrigerated,
      formData.discountPercent,
      formData.origin,
      formData.suppliers
    );

    // Add to inventory
    const updatedProducts = [...products, product];
    setProducts(updatedProducts);

    // Recalculate summary
    const newSummary = calculateEnhancedInventorySummary(
      updatedProducts,
      facility.retailArea,
      facility.warehouseArea
    );
    setSummary(newSummary);

    // Reset form
    setFormData({
      name: '',
      category: 'Uncategorized',
      mass: '',
      type: 'Food',
      lcaFactor: '',
      refrigerated: true,
      discountPercent: 50, // Section 4: default 50% discount
      origin: 'Local', // Section 4: default origin
      suppliers: [],
    });
    setSelectedProduct(null);
    setIsManualEntry(false);
  };

  const handleDeleteProduct = (id: string) => {
    const updatedProducts = products.filter((p) => p.id !== id);
    setProducts(updatedProducts);

    if (updatedProducts.length > 0) {
      const newSummary = calculateEnhancedInventorySummary(
        updatedProducts,
        facility.retailArea,
        facility.warehouseArea
      );
      setSummary(newSummary);
    } else {
      setSummary(null);
    }
  };

  const handleClearInventory = () => {
    if (products.length === 0) return;
    
    const confirmed = window.confirm('Are you sure you want to clear all products from the inventory?');
    if (confirmed) {
      setProducts([]);
      setSummary(null);
    }
  };

  const handleSaveFacilitySettings = () => {
    setFacility(tempFacility);
    setFacilityDialogOpen(false);

    // Recalculate summary with new facility settings
    if (products.length > 0) {
      const newSummary = calculateEnhancedInventorySummary(
        products,
        tempFacility.retailArea,
        tempFacility.warehouseArea
      );
      setSummary(newSummary);
    }
  };

  const handleProductSelect = (product: ProductData | null) => {
    if (product) {
      setSelectedProduct(product);
      setIsManualEntry(false);
      // Auto-fill name, emission factor, type, and refrigeration from database
      setFormData(prev => ({
        ...prev,
        name: product.name,
        category: product.category,
        lcaFactor: product.emissionFactor.toString(),
        type: product.foodType,
        refrigerated: product.refrigerated, // Auto-fill refrigeration status
        suppliers: [], // Reset suppliers for new product
      }));
    } else {
      setSelectedProduct(null);
    }
  };

  const handleManualEntryMode = (productName: string) => {
    setSelectedProduct(null);
    setIsManualEntry(true);
    // Keep the typed name but clear the auto-filled fields
    setFormData(prev => ({
      ...prev,
      name: productName,
      category: 'Uncategorized',
      lcaFactor: '',
      suppliers: [],
    }));
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      category: 'Uncategorized',
      mass: '',
      type: 'Food',
      lcaFactor: '',
      refrigerated: true,
      discountPercent: 50, // Section 4: default 50% discount
      origin: 'Local', // Section 4: default origin
      suppliers: [],
    });
    setSelectedProduct(null);
    setIsManualEntry(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Header - Compact */}
      <div className="bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-gray-800 shadow-sm sticky top-0 z-10 backdrop-blur-sm bg-white/95 dark:bg-gray-900/95">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-green-600 to-green-700 p-2 rounded-lg shadow-md shadow-green-600/20">
                <Leaf className="size-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
                  Green Solvency Emissions Calculator
                </h1>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                  IMMC 2026 • Net CO₂ Emissions
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <InteractiveTutorial />
              
              <Dialog open={facilityDialogOpen} onOpenChange={setFacilityDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setTempFacility(facility)}
                    data-tour="facility-settings"
                    className="shadow-sm hover:shadow-md transition-shadow h-8 text-xs"
                  >
                    <Settings className="size-3 mr-1.5" />
                    Facility
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-base">
                      <Building2 className="size-4 text-primary" />
                      Facility Configuration
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      Configure facility dimensions for operational emissions.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-3 py-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="retailArea" className="text-xs font-medium">Retail Area (m²)</Label>
                      <Input
                        id="retailArea"
                        type="number"
                        min="0"
                        step="1"
                        value={tempFacility.retailArea}
                        onChange={(e) =>
                          setTempFacility((prev) => ({
                            ...prev,
                            retailArea: parseFloat(e.target.value) || 0,
                          }))
                        }
                        className="text-sm h-8"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="warehouseArea" className="text-xs font-medium">Warehouse Area (m²)</Label>
                      <Input
                        id="warehouseArea"
                        type="number"
                        min="0"
                        step="1"
                        value={tempFacility.warehouseArea}
                        onChange={(e) =>
                          setTempFacility((prev) => ({
                            ...prev,
                            warehouseArea: parseFloat(e.target.value) || 0,
                          }))
                        }
                        className="text-sm h-8"
                      />
                    </div>
                    <Button onClick={handleSaveFacilitySettings} className="w-full shadow-md h-8 text-sm">
                      <Settings className="size-3 mr-2" />
                      Save
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {products.length > 0 && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleClearInventory}
                  className="shadow-sm hover:shadow-md transition-shadow text-red-600 hover:text-red-700 hover:bg-red-50 h-8 text-xs"
                >
                  <Trash2 className="size-3 mr-1.5" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Compact */}
      <div className="max-w-7xl mx-auto p-4">
        <div className="grid lg:grid-cols-[360px,1fr] gap-4">
          {/* Left Sidebar - Compact Form */}
          <div className="space-y-3">
            <Card className="p-4 space-y-3 sticky top-20 shadow-md border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-700">
                <div className="p-1.5 bg-green-100 dark:bg-green-900/30 rounded-md">
                  <Package className="size-4 text-green-700 dark:text-green-400" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Add Product</h2>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Input Form</p>
                </div>
              </div>

              {/* Product Search */}
              <ProductSearchAutocomplete
                onProductSelect={handleProductSelect}
                onManualEntry={handleManualEntryMode}
              />

              {/* Status Badges - Compact */}
              {selectedProduct && (
                <div className="flex items-center gap-2 p-2 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border border-green-200 dark:border-green-800 rounded-md">
                  <Database className="size-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-green-900 dark:text-green-100">Auto-filled</p>
                    <p className="text-[10px] text-green-700 dark:text-green-300 font-mono truncate">
                      {selectedProduct.category}
                    </p>
                  </div>
                </div>
              )}

              {isManualEntry && (
                <div className="flex items-center gap-2 p-2 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30 border border-amber-200 dark:border-amber-800 rounded-md">
                  <AlertCircle className="size-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-100">
                    Manual mode
                  </p>
                </div>
              )}

              {/* Two-Column Responsive Grid for Product Details */}
              {(selectedProduct || isManualEntry) && (
                <>
                  {/* Product Name (Full Width) */}
                  <div className="space-y-1.5">
                    <Label htmlFor="displayName" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Product
                    </Label>
                    <Input
                      id="displayName"
                      value={formData.name}
                      readOnly
                      className="bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 font-medium h-8 text-sm"
                    />
                  </div>

                  {/* Two-Column Grid: Product Identification | Logistics Parameters */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* LEFT COLUMN: Product Identification */}
                    <div className="space-y-3">
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Product Identification
                      </div>
                      
                      {/* Mass */}
                      <div className="space-y-1.5">
                        <Label htmlFor="mass" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Mass (kg) <span className="text-red-500">*</span>
                        </Label>
                        <div className="flex gap-2">
                          <Input
                            id="mass"
                            type="number"
                            placeholder="0"
                            min="0"
                            step="0.1"
                            value={formData.mass}
                            readOnly={formData.suppliers.length > 0}
                            className={`h-8 text-sm ${formData.suppliers.length > 0 ? 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600' : 'border-slate-300 dark:border-slate-600'}`}
                            onChange={(e) => handleInputChange('mass', e.target.value)}
                          />
                          {formData.suppliers.length > 0 && (
                            <Badge variant="secondary" className="h-8 px-2 flex items-center justify-center whitespace-nowrap font-mono text-[10px]">
                              Σ Suppliers
                            </Badge>
                          )}
                        </div>
                        {formData.suppliers.length === 0 && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                            Enter manually OR add suppliers
                          </p>
                        )}
                      </div>

                      {/* Type */}
                      <div className="space-y-1.5">
                        <Label htmlFor="type" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Type
                        </Label>
                        <Select
                          value={formData.type}
                          onValueChange={(value) => handleInputChange('type', value)}
                        >
                          <SelectTrigger id="type" className="border-slate-300 dark:border-slate-600 h-8 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Food">Food</SelectItem>
                            <SelectItem value="Non-Food">Non-Food</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* LCA Factor */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="lcaFactor" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            LCA Factor (E<sub>R</sub>) <span className="text-red-500">*</span>
                          </Label>
                          {selectedProduct && (
                            <Badge variant="outline" className="text-[10px] text-green-600 dark:text-green-400 border-green-200 dark:border-green-800 h-5">
                              Auto
                            </Badge>
                          )}
                        </div>
                        <Input
                          id="lcaFactor"
                          type="number"
                          placeholder="2.5"
                          min="0"
                          step="0.01"
                          value={formData.lcaFactor}
                          onChange={(e) => handleInputChange('lcaFactor', e.target.value)}
                          readOnly={selectedProduct !== null}
                          className={`h-8 text-sm ${selectedProduct ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800 font-semibold text-green-700 dark:text-green-300' : 'border-slate-300 dark:border-slate-600'}`}
                        />
                        {!selectedProduct && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                            Default: Food=2.5 • Non-Food=3.0
                          </p>
                        )}
                      </div>
                    </div>

                    {/* RIGHT COLUMN: Logistics Parameters */}
                    <div className="space-y-3">
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Logistics Parameters
                      </div>
                      
                      {/* Refrigeration */}
                      <div className="space-y-1.5">
                        <Label htmlFor="refrigerated" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Refrigeration?
                        </Label>
                        <Select
                          value={formData.refrigerated ? 'Yes' : 'No'}
                          onValueChange={(value) => handleInputChange('refrigerated', value === 'Yes')}
                        >
                          <SelectTrigger id="refrigerated" className="border-slate-300 dark:border-slate-600 h-8 text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes">❄️ Yes</SelectItem>
                            <SelectItem value="No">🌡️ No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Placeholder for visual balance */}
                      <div className="h-[60px] rounded-md border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center px-2">
                          Additional logistics<br/>parameters coming soon
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Mass input when no product selected */}
              {!selectedProduct && !isManualEntry && (
                <div className="space-y-1.5">
                  <Label htmlFor="mass" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Mass (kg) <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="mass"
                      type="number"
                      placeholder="0"
                      min="0"
                      step="0.1"
                      value={formData.mass}
                      readOnly={formData.suppliers.length > 0}
                      className={`h-8 text-sm ${formData.suppliers.length > 0 ? 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600' : 'border-slate-300 dark:border-slate-600'}`}
                      onChange={(e) => handleInputChange('mass', e.target.value)}
                    />
                    {formData.suppliers.length > 0 && (
                      <Badge variant="secondary" className="h-8 px-2 flex items-center justify-center whitespace-nowrap font-mono text-[10px]">
                        Σ Suppliers
                      </Badge>
                    )}
                  </div>
                  {formData.suppliers.length === 0 && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      Enter manually OR add suppliers
                    </p>
                  )}
                </div>
              )}

              {/* Supplier Allocation */}
              <Separator className="bg-slate-200 dark:bg-slate-700" />
              <SupplierAllocationInput 
                productName={formData.name}
                allocations={formData.suppliers}
                onChange={handleSupplierChange}
              />
              <Separator className="bg-slate-200 dark:bg-slate-700" />

              {/* Type - Compact (shown when no product selected) */}
              {!selectedProduct && !isManualEntry && (
                <div className="space-y-1.5">
                  <Label htmlFor="type" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Type
                  </Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => handleInputChange('type', value)}
                  >
                    <SelectTrigger id="type" className="border-slate-300 dark:border-slate-600 h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Food">Food</SelectItem>
                      <SelectItem value="Non-Food">Non-Food</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* LCA Factor - Compact (shown when no product selected) */}
              {!selectedProduct && !isManualEntry && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="lcaFactor" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      LCA Factor (E<sub>R</sub>) <span className="text-red-500">*</span>
                    </Label>
                  </div>
                  <Input
                    id="lcaFactor"
                    type="number"
                    placeholder="2.5"
                    min="0"
                    step="0.01"
                    value={formData.lcaFactor}
                    onChange={(e) => handleInputChange('lcaFactor', e.target.value)}
                    className="h-8 text-sm border-slate-300 dark:border-slate-600"
                  />
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    Default: Food=2.5 • Non-Food=3.0
                  </p>
                </div>
              )}

              {/* Refrigeration - Compact (shown when no product selected) */}
              {!selectedProduct && !isManualEntry && (
                <div className="space-y-1.5">
                  <Label htmlFor="refrigerated" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Refrigeration?
                  </Label>
                  <Select
                    value={formData.refrigerated ? 'Yes' : 'No'}
                    onValueChange={(value) => handleInputChange('refrigerated', value === 'Yes')}
                  >
                    <SelectTrigger id="refrigerated" className="border-slate-300 dark:border-slate-600 h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">❄️ Yes</SelectItem>
                      <SelectItem value="No">🌡️ No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Advanced Settings - Compact */}
              {(selectedProduct || isManualEntry) && formData.category && (
                <>
                  <Separator className="bg-slate-200 dark:bg-slate-700" />
                  <SmartPricingSlider
                    category={formData.category}
                    discountPercent={formData.discountPercent}
                    onDiscountChange={(value) => handleInputChange('discountPercent', value.toString())}
                  />
                  
                  <AdvancedTransportSettings
                    onTransportSelect={(transportMode, origin, applyColdChain) => {
                      console.log('Advanced transport selected:', { transportMode, origin, applyColdChain });
                    }}
                  />
                  
                  <DiversionRateSettings />
                </>
              )}

              <Button onClick={handleAddProduct} className="w-full h-9 text-sm shadow-md">
                <Plus className="size-4 mr-2" />
                Add to Inventory
              </Button>

              {products.length > 0 && (
                <div className="text-center p-2 bg-muted/50 rounded-md">
                  <p className="text-xs text-muted-foreground">
                    <span className="font-bold text-base text-foreground">{products.length}</span> product{products.length !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </Card>

            {/* Quick Examples - Compact */}
            <Card className="p-3 bg-muted/30">
              <h3 className="text-xs font-semibold mb-2">[{'>>>'}] Quick Search:</h3>
              <div className="space-y-1 text-[10px] text-muted-foreground">
                <p>• "choc" → Chocolate</p>
                <p>• "chicken" → Poultry</p>
                <p>• "cheese" → Cheese</p>
              </div>
              <Separator className="my-2" />
              <p className="text-[10px] text-muted-foreground">
                <strong>[DB]</strong> 40+ products
              </p>
            </Card>
          </div>

          {/* Right Panel - Dashboard */}
          <div>
            <Tabs defaultValue="inventory" className="w-full">
              <TabsList className="grid w-full grid-cols-5 mb-6">
                <TabsTrigger value="inventory" className="flex items-center gap-2" data-tour="inventory-tab">
                  <Package className="size-4" />
                  <span>Inventory</span>
                </TabsTrigger>
                <TabsTrigger value="section4" className="flex items-center gap-2" data-tour="accuracy-tab">
                  <Target className="size-4" />
                  <span>Accuracy</span>
                </TabsTrigger>
                <TabsTrigger value="transport" className="flex items-center gap-2" data-tour="multi-supplier-tab">
                  <Globe className="size-4" />
                  <span>Multi-Supplier</span>
                </TabsTrigger>
                <TabsTrigger value="procurement" className="flex items-center gap-2">
                  <ShoppingCart className="size-4" />
                  <span>Procurement</span>
                </TabsTrigger>
                <TabsTrigger value="suppliers" className="flex items-center gap-2" data-tour="supply-chain-tab">
                  <Building2 className="size-4" />
                  <span>Supply Chain</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="inventory">
                {summary ? (
                  <InventoryDashboard products={products} summary={summary} facility={facility} />
                ) : (
                  <Card className="p-12 flex flex-col items-center justify-center text-center h-full min-h-[600px]">
                    <div className="bg-muted/50 p-6 rounded-full mb-4">
                      <Package className="size-12 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Start Building Your Inventory</h3>
                    <p className="text-muted-foreground max-w-md mb-6">
                      Add products to your inventory using the form on the left. Each product will be calculated
                      and stored in the database.
                    </p>
                    <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-lg max-w-md">
                      <p className="font-medium mb-2">The system will track:</p>
                      <ul className="text-left space-y-1">
                        <li>• Avoided emissions per product</li>
                        <li>• Transport & landfill costs</li>
                        <li>• Facility-level operational costs</li>
                        <li>• Total net emissions for entire inventory</li>
                      </ul>
                    </div>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="section4">
                <div className="space-y-6">
                  <PsychometricParametersTable />
                  <CarbonPortfolioDashboard products={products} />
                  {summary && (
                    <SensitivityAnalysisDashboard 
                      products={products} 
                      facility={facility}
                      summary={{
                        E_net: summary.finalNetEmissions,
                        E_inbound_total: summary.totalInbound,
                        E_avoided_total: summary.totalAvoided
                      }}
                    />
                  )}
                  <EndOfDayReconciliation products={products} />
                </div>
              </TabsContent>

              <TabsContent value="transport">
                <MultiSupplierTransportView 
                  summary={multiSupplierSummary} 
                />
              </TabsContent>

              <TabsContent value="procurement">
                <SmartProcurementDashboard />
              </TabsContent>

              <TabsContent value="suppliers">
                <Tabs defaultValue="list" className="w-full">
                  <TabsList className="w-full mb-4">
                    <TabsTrigger value="list" className="flex-1">
                      LIST SUPPLIERS
                    </TabsTrigger>
                    <TabsTrigger value="source" className="flex-1">
                      SOURCE PRODUCT
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="list">
                    <SupplierListView />
                  </TabsContent>

                  <TabsContent value="source">
                    <SupplierSourceView />
                  </TabsContent>
                </Tabs>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}