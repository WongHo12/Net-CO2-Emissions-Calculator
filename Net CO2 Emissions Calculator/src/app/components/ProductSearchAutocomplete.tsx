import { useState, useEffect, useRef } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import { searchProducts, ProductData } from '@/app/utils/product-database';

interface ProductSearchAutocompleteProps {
  onProductSelect: (product: ProductData | null) => void;
  onManualEntry: (productName: string) => void;
}

export function ProductSearchAutocomplete({
  onProductSelect,
  onManualEntry,
}: ProductSearchAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<ProductData[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [showNotFound, setShowNotFound] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length > 0) {
      const results = searchProducts(query);
      setSuggestions(results);
      setShowSuggestions(true);
      setShowNotFound(results.length === 0 && query.trim().length >= 2);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setShowNotFound(false);
    }
    setSelectedIndex(-1);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        inputRef.current &&
        !inputRef.current.contains(event.target as Node) &&
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectProduct = (product: ProductData) => {
    setQuery(product.name);
    setShowSuggestions(false);
    setShowNotFound(false);
    onProductSelect(product);
  };

  const handleManualEntryClick = () => {
    setShowSuggestions(false);
    setShowNotFound(false);
    onManualEntry(query);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSelectProduct(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        break;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    onProductSelect(null); // Clear selection when user types
  };

  return (
    <div className="relative" data-tour="product-search">
      <label className="block text-xs font-medium mb-1.5 text-slate-700 dark:text-slate-300">
        Product Database Search
      </label>
      
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-slate-400" />
        </div>
        
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim().length > 0) {
              setShowSuggestions(true);
            }
          }}
          placeholder="Search products... (e.g., 'chocolate')"
          className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 shadow-sm transition-shadow hover:shadow-md h-8"
        />
      </div>

      {/* Suggestions Dropdown - Compact */}
      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl max-h-64 overflow-y-auto"
        >
          <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-400 uppercase">
            {suggestions.length} result{suggestions.length === 1 ? '' : 's'}
          </div>
          
          {suggestions.map((product, index) => (
            <button
              key={`${product.name}-${index}`}
              onClick={() => handleSelectProduct(product)}
              className={`w-full px-3 py-2 text-left hover:bg-green-50 dark:hover:bg-green-950/30 transition-all border-b border-slate-100 dark:border-slate-700 last:border-b-0 ${
                index === selectedIndex ? 'bg-green-50 dark:bg-green-950/30' : ''
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs text-slate-900 dark:text-white truncate">
                    {product.name}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                    <span className="font-mono">{product.category}</span>
                    <span>•</span>
                    <span className={product.refrigerated ? 'text-blue-600 dark:text-blue-400' : ''}>
                      {product.refrigerated ? '❄️' : '🌡️'}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-bold text-green-600 dark:text-green-400">
                    {product.emissionFactor.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    kg CO₂e
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Not Found Message - Compact */}
      {showNotFound && (
        <div
          ref={suggestionsRef}
          className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800 rounded-md shadow-xl"
        >
          <div className="p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="font-semibold text-xs text-slate-900 dark:text-white mb-1">
                  Not Found: "{query}"
                </div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 mb-2">
                  Not in database. Proceed with manual entry.
                </p>
                <button
                  onClick={handleManualEntryClick}
                  className="w-full px-3 py-1.5 bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-800/30 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 rounded-md hover:shadow-md transition-all text-xs font-medium"
                >
                  Manual Entry →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Helper Text - Compact */}
      <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
        💡 40+ products • ↑↓ navigate • Enter select
      </p>
    </div>
  );
}