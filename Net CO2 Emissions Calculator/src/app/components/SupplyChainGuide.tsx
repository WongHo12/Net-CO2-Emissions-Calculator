import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Separator } from '@/app/components/ui/separator';
import { Building2, MapPin, TrendingUp, Package, Info } from 'lucide-react';

export function SupplyChainGuide() {
  return (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
      <div className="flex items-start gap-3 mb-4">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Info className="size-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-lg text-gray-900">Supply Chain Intelligence Guide</h3>
          <p className="text-sm text-gray-600">Enterprise-Grade Supplier Database (v5.0)</p>
        </div>
      </div>

      <Separator className="my-4" />

      <div className="space-y-4">
        {/* Features */}
        <div>
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Features</h4>
          <div className="space-y-2 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <Building2 className="size-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>LIST SUPPLIERS:</strong> Browse all 6 hardcoded suppliers with filtering by region (Local, Asia, International)</span>
            </div>
            <div className="flex items-start gap-2">
              <Package className="size-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>SOURCE PRODUCT:</strong> Search any product to automatically find its optimal supplier based on specialty matching</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="size-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>Logistics Cards:</strong> View detailed transport profiles with distance, mode, refrigeration, and carbon impact</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* Supplier Database */}
        <div>
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Supplier Database (6 Profiles)</h4>
          
          {/* Asia Region */}
          <div className="mb-3">
            <Badge className="bg-blue-600 text-white text-xs mb-2">ASIA REGION - Low Carbon</Badge>
            <div className="space-y-1.5 text-xs text-gray-700 ml-2">
              <div>
                <strong>SUP-01: Pearl River Organics</strong> • Guangdong, CN (120km) • 🚛 Van
                <div className="text-gray-500 ml-4">Vegetables, Rice, Tofu</div>
              </div>
              <div>
                <strong>SUP-02: Kowloon Dairy Ltd</strong> • New Territories, HK (35km) • 🚛 Van (Refrigerated)
                <div className="text-gray-500 ml-4">Milk, Yogurt, Eggs</div>
              </div>
              <div>
                <strong>SUP-03: Thai Harvest Co.</strong> • Bangkok, TH (1,730km) • 🚢 Ship
                <div className="text-gray-500 ml-4">Rice, Coconuts, Spices, Tropical Fruit</div>
              </div>
            </div>
          </div>

          {/* International */}
          <div>
            <Badge className="bg-purple-600 text-white text-xs mb-2">EUROPE/AMERICAS - High Carbon</Badge>
            <div className="space-y-1.5 text-xs text-gray-700 ml-2">
              <div>
                <strong>SUP-04: Nordic Catch</strong> • Oslo, NO (8,600km) • ✈️ Air Freight
                <div className="text-gray-500 ml-4">Salmon, Cod</div>
              </div>
              <div>
                <strong>SUP-05: Alpine Cheese Reserve</strong> • Bern, CH (9,300km) • ✈️ Air Freight
                <div className="text-gray-500 ml-4">Hard Cheese, Chocolate</div>
              </div>
              <div>
                <strong>SUP-06: US Angus Prime</strong> • Texas, USA (12,500km) • 🚢 Ship (Frozen)
                <div className="text-gray-500 ml-4">Beef, Pork</div>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Usage Examples */}
        <div>
          <h4 className="font-semibold text-sm text-gray-900 mb-2">Try It Out</h4>
          <div className="space-y-2 text-xs text-gray-700">
            <p>• <strong>List all suppliers:</strong> Click "LIST SUPPLIERS" tab to view the complete database</p>
            <p>• <strong>Search "Salmon":</strong> Automatically matches to Nordic Catch (SUP-04) with air freight details</p>
            <p>• <strong>Search "Cheese":</strong> Matches to Alpine Cheese Reserve (SUP-05) from Switzerland</p>
            <p>• <strong>Search "Rice":</strong> Matches to Thai Harvest Co. (SUP-03) with sea freight</p>
          </div>
        </div>

        <Separator />

        {/* Design Notes */}
        <div className="bg-white/70 p-3 rounded-lg border border-blue-200">
          <h4 className="font-semibold text-xs text-gray-900 mb-2">🎨 Design Notes</h4>
          <div className="space-y-1 text-xs text-gray-600">
            <p>• <strong>Badges:</strong> Color-coded by region (Green=Local, Blue=Asia, Purple=International) and impact level</p>
            <p>• <strong>Monospace:</strong> Distance and emission values use monospace font for professional data display</p>
            <p>• <strong>Icons:</strong> Transport mode icons (🚛 Van, 🚢 Ship, ✈️ Air) for quick visual identification</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
