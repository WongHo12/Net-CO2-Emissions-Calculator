import { useState } from 'react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Badge } from '@/app/components/ui/badge';
import { Alert, AlertDescription } from '@/app/components/ui/alert';
import { Search, Package, AlertCircle, CheckCircle2 } from 'lucide-react';
import { 
  findSupplierForProduct,
  SupplierIntelligence
} from '@/app/utils/supplier-intelligence';
import { 
  PRODUCT_DATABASE,
  ProductData,
  searchProducts
} from '@/app/utils/product-database';
import { LogisticsCard } from '@/app/components/LogisticsCard';

export function SupplierSourceView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<ProductData | null>(null);
  const [matchedSupplier, setMatchedSupplier] = useState<SupplierIntelligence | null>(null);
  const [searchResults, setSearchResults] = useState<ProductData[]>([]);
  const [showResults, setShowResults] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      const results = searchProducts(query);
      setSearchResults(results);
      setShowResults(true);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const handleSourceProduct = (product: ProductData) => {
    setSelectedProduct(product);
    setShowResults(false);
    
    // Find matching supplier
    const supplier = findSupplierForProduct(product.name);
    setMatchedSupplier(supplier || null);
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedProduct(null);
    setMatchedSupplier(null);
    setSearchResults([]);
    setShowResults(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Package className="size-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Product Sourcing Intelligence</h2>
            <p className="text-sm text-gray-500">Find optimal supplier for any product</p>
          </div>
        </div>
      </div>

      {/* Search Interface */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
              <Input
                placeholder="Enter product name (e.g., Salmon, Beef, Rice)..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-11 text-base"
              />
            </div>
            {selectedProduct && (
              <Button variant="outline" onClick={handleReset}>
                Reset
              </Button>
            )}
          </div>

          {/* Search Results Dropdown */}
          {showResults && searchResults.length > 0 && (
            <Card className="border-2 border-blue-200 max-h-64 overflow-y-auto">
              <div className="divide-y">
                {searchResults.map((product, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSourceProduct(product)}
                    className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-gray-900">{product.name}</div>
                      <div className="text-xs text-gray-500">{product.category}</div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {product.emissionFactor.toFixed(2)} kg CO₂e/kg
                    </Badge>
                  </button>
                ))}
              </div>
            </Card>
          )}

          {showResults && searchResults.length === 0 && searchQuery.trim().length > 0 && (
            <Alert>
              <AlertCircle className="size-4" />
              <AlertDescription>
                No products found matching "{searchQuery}". Try a different search term.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </Card>

      {/* Selected Product Info */}
      {selectedProduct && (
        <Card className="p-4 bg-blue-50 border-2 border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-5 text-blue-600" />
              <div>
                <div className="text-sm text-blue-700 font-medium">Selected Product</div>
                <div className="text-lg font-bold text-gray-900">{selectedProduct.name}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-500">Category</div>
              <Badge className="mt-1">{selectedProduct.category}</Badge>
            </div>
          </div>
        </Card>
      )}

      {/* Matched Supplier Result */}
      {selectedProduct && matchedSupplier && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
            <Badge className="bg-green-600 text-white">
              ✓ SUPPLIER MATCHED
            </Badge>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
          </div>
          
          <LogisticsCard 
            supplier={matchedSupplier} 
            productName={selectedProduct.name}
            mass_kg={1}
            showCalculation={true}
          />

          {/* Additional Context */}
          <Card className="p-4 bg-gray-50">
            <div className="text-sm text-gray-700">
              <span className="font-semibold">Sourcing Logic:</span> {selectedProduct.name} is best 
              sourced from <span className="font-semibold">{matchedSupplier.name}</span> based on 
              specialty match ({matchedSupplier.specialty.join(', ')}) and optimal 
              transport configuration ({matchedSupplier.distance_km.toLocaleString()}km 
              via {matchedSupplier.transport.mode}).
            </div>
          </Card>
        </div>
      )}

      {selectedProduct && !matchedSupplier && (
        <Alert>
          <AlertCircle className="size-4" />
          <AlertDescription>
            No direct supplier match found for "{selectedProduct.name}". 
            This product may require a custom supplier configuration.
          </AlertDescription>
        </Alert>
      )}

      {/* Help Text */}
      {!selectedProduct && (
        <Card className="p-4 border-dashed">
          <div className="text-center text-gray-500 text-sm">
            <p className="mb-2">Search for a product to find its optimal supplier and view logistics details.</p>
            <p className="text-xs">The system will automatically match products to suppliers based on specialty and transport efficiency.</p>
          </div>
        </Card>
      )}
    </div>
  );
}
