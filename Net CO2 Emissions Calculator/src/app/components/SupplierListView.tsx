import { useState } from 'react';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/app/components/ui/dialog';
import { Building2, Search, MapPin } from 'lucide-react';
import { 
  SUPPLIER_DATABASE, 
  SupplierIntelligence,
  getCarbonImpactColor,
  getRegionBadgeColor
} from '@/app/utils/supplier-intelligence';
import { LogisticsCard } from '@/app/components/LogisticsCard';
import { SupplyChainGuide } from '@/app/components/SupplyChainGuide';

export function SupplierListView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState<SupplierIntelligence | null>(null);
  const [filterRegion, setFilterRegion] = useState<'all' | 'local' | 'asia' | 'international'>('all');

  // Filter suppliers based on search and region
  const filteredSuppliers = SUPPLIER_DATABASE.filter(supplier => {
    const matchesSearch = searchQuery === '' || 
      supplier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.location.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      supplier.specialty.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesRegion = filterRegion === 'all' || supplier.region === filterRegion;
    
    return matchesSearch && matchesRegion;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 className="size-6 text-gray-700" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Supply Chain Intelligence</h2>
            <p className="text-sm text-gray-500">Enterprise Supplier Database (v5.0)</p>
          </div>
        </div>
        <Badge className="bg-blue-600 text-white">
          {SUPPLIER_DATABASE.length} Suppliers
        </Badge>
      </div>

      {/* Search and Filter Bar */}
      <Card className="p-4">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <Input
              placeholder="Search by name, ID, location, or specialty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={filterRegion === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterRegion('all')}
            >
              All
            </Button>
            <Button
              variant={filterRegion === 'local' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterRegion('local')}
            >
              Local
            </Button>
            <Button
              variant={filterRegion === 'asia' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterRegion('asia')}
            >
              Asia
            </Button>
            <Button
              variant={filterRegion === 'international' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterRegion('international')}
            >
              International
            </Button>
          </div>
        </div>
      </Card>

      {/* Suppliers Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-semibold">ID</TableHead>
                <TableHead className="font-semibold">Supplier Name</TableHead>
                <TableHead className="font-semibold">Location</TableHead>
                <TableHead className="font-semibold">Distance</TableHead>
                <TableHead className="font-semibold">Transport</TableHead>
                <TableHead className="font-semibold">Region</TableHead>
                <TableHead className="font-semibold">Impact</TableHead>
                <TableHead className="font-semibold">Specialty</TableHead>
                <TableHead className="text-right font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                    No suppliers found matching your criteria
                  </TableCell>
                </TableRow>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="hover:bg-gray-50">
                    <TableCell className="font-mono text-xs font-medium">
                      {supplier.id}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-gray-900">{supplier.name}</div>
                      <div className="text-xs text-gray-500">{supplier.description}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="size-3 text-gray-400" />
                        <span className="text-sm">{supplier.location.city}</span>
                      </div>
                      <div className="text-xs text-gray-500">{supplier.location.countryCode}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-mono font-bold text-gray-900">
                        {supplier.distance_km.toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">km</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">{supplier.transport.icon}</span>
                        <span className="text-sm font-medium capitalize">
                          {supplier.transport.mode}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 capitalize">
                        {supplier.transport.refrigeration}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={`${getRegionBadgeColor(supplier.region)} text-white text-xs`}
                      >
                        {supplier.region === 'local' ? 'LOC' : 
                         supplier.region === 'asia' ? 'ASIA' : 'INT'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={`${getCarbonImpactColor(supplier.carbonImpact)} text-white text-xs`}
                      >
                        {supplier.carbonImpact.replace('-', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {supplier.specialty.slice(0, 2).map((item, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {item}
                          </Badge>
                        ))}
                        {supplier.specialty.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{supplier.specialty.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSupplier(supplier)}
                      >
                        View Card
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Statistics Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-sm text-gray-500 mb-1">Low Carbon Suppliers</div>
          <div className="text-2xl font-bold text-green-600">
            {SUPPLIER_DATABASE.filter(s => s.carbonImpact === 'low').length}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500 mb-1">Average Distance</div>
          <div className="text-2xl font-bold text-blue-600 font-mono">
            {Math.round(
              SUPPLIER_DATABASE.reduce((sum, s) => sum + s.distance_km, 0) / 
              SUPPLIER_DATABASE.length
            ).toLocaleString()} km
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-gray-500 mb-1">Air Freight Suppliers</div>
          <div className="text-2xl font-bold text-red-600">
            {SUPPLIER_DATABASE.filter(s => s.transport.mode === 'air').length}
          </div>
        </Card>
      </div>

      {/* Logistics Card Dialog */}
      <Dialog open={selectedSupplier !== null} onOpenChange={() => setSelectedSupplier(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Supplier Logistics Profile</DialogTitle>
          </DialogHeader>
          {selectedSupplier && (
            <LogisticsCard supplier={selectedSupplier} showCalculation={true} />
          )}
        </DialogContent>
      </Dialog>

      {/* Supply Chain Guide */}
      <SupplyChainGuide />
    </div>
  );
}