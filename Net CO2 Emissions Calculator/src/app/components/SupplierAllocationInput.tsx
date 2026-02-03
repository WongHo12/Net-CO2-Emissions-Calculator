import { useState, useEffect } from 'react';
import { Card } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Truck, Ship, Plane, Plus, Trash2, AlertCircle, Settings2 } from 'lucide-react';
import { SUPPLIER_PROFILES, EF_CONSTANTS, type SupplierConfig } from '@/app/utils/product-database';

export type TransportModeType = 'van' | 'truck' | 'sea' | 'air';

export interface SupplierAllocation {
  supplier: SupplierConfig;
  mass_kg: number;
  // New: Allow per-supplier transport customization
  customTransport?: {
    mode: TransportModeType;
    distance_km: number;
  };
}

interface SupplierAllocationInputProps {
  productName: string;
  allocations: SupplierAllocation[];
  onChange: (allocations: SupplierAllocation[]) => void;
}

export function SupplierAllocationInput({ 
  productName, 
  allocations, 
  onChange 
}: SupplierAllocationInputProps) {
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [transportEditDialogOpen, setTransportEditDialogOpen] = useState(false);
  const [editingSupplierIndex, setEditingSupplierIndex] = useState<number | null>(null);
  const [customSupplier, setCustomSupplier] = useState({
    name: '',
    mode: 'van' as TransportModeType,
    distance: ''
  });
  const [tempTransportSettings, setTempTransportSettings] = useState<{
    mode: TransportModeType;
    distance: string;
  }>({
    mode: 'van',
    distance: ''
  });

  // Get available suppliers for this product, or default to empty
  // Map simplified names if needed, or rely on exact match
  const availableSuppliers = SUPPLIER_PROFILES[productName] || [];

  const getModeIcon = (mode: TransportModeType) => {
    switch (mode) {
      case 'air': return <Plane className="size-3 text-blue-600" />;
      case 'sea': return <Ship className="size-3 text-cyan-600" />;
      case 'truck': return <Truck className="size-3 text-orange-600" />;
      case 'van': return <Truck className="size-3 text-green-600" />;
      default: return <Truck className="size-3 text-gray-600" />;
    }
  };

  const handleAddSupplier = (supplierId: string) => {
    const supplier = availableSuppliers.find(s => s.id === supplierId);
    if (supplier) {
      const newAllocation: SupplierAllocation = {
        supplier,
        mass_kg: 0, // Start with 0, user inputs mass
      };
      onChange([...allocations, newAllocation]);
    }
  };

  const handleUpdateMass = (index: number, mass: number) => {
    const updated = [...allocations];
    updated[index].mass_kg = mass;
    onChange(updated);
  };

  const handleRemoveSupplier = (index: number) => {
    onChange(allocations.filter((_, i) => i !== index));
  };

  const handleOpenTransportEdit = (index: number) => {
    const allocation = allocations[index];
    setEditingSupplierIndex(index);
    setTempTransportSettings({
      mode: allocation.customTransport?.mode || allocation.supplier.mode_name,
      distance: (allocation.customTransport?.distance_km || allocation.supplier.distance_km).toString()
    });
    setTransportEditDialogOpen(true);
  };

  const handleSaveTransportSettings = () => {
    if (editingSupplierIndex === null) return;
    
    const distance = parseFloat(tempTransportSettings.distance);
    if (isNaN(distance) || distance <= 0) {
      alert('Please enter a valid distance.');
      return;
    }

    const updated = [...allocations];
    updated[editingSupplierIndex].customTransport = {
      mode: tempTransportSettings.mode,
      distance_km: distance
    };
    onChange(updated);
    setTransportEditDialogOpen(false);
    setEditingSupplierIndex(null);
  };

  const handleAddCustomSupplier = () => {
    if (!customSupplier.name || !customSupplier.distance || parseFloat(customSupplier.distance) <= 0) {
      alert('Please fill in all custom supplier fields.');
      return;
    }

    const modeType = 
      customSupplier.mode === 'van' || customSupplier.mode === 'truck' 
        ? 'vehicle_trips' 
        : 'freight_mass';

    // Map 'vehicle_trips' | 'freight_mass' to strictly string literal type if needed by TS
    // But here we just cast or ensure it matches.

    const newSupplier: SupplierConfig = {
      id: `custom_${Date.now()}`,
      label: `${customSupplier.name} (Custom)`,
      mode_type: modeType as 'vehicle_trips' | 'freight_mass',
      mode_factor: EF_CONSTANTS[customSupplier.mode],
      distance_km: parseFloat(customSupplier.distance),
      mode_name: customSupplier.mode
    };

    const newAllocation: SupplierAllocation = {
      supplier: newSupplier,
      mass_kg: 0
    };

    onChange([...allocations, newAllocation]);
    setCustomDialogOpen(false);
    setCustomSupplier({ name: '', mode: 'van', distance: '' });
  };

  // Filter out suppliers already added
  const unselectedSuppliers = availableSuppliers.filter(
    s => !allocations.some(a => a.supplier.id === s.id)
  );

  // Get effective transport settings for an allocation
  const getEffectiveTransport = (allocation: SupplierAllocation) => {
    if (allocation.customTransport) {
      return {
        mode: allocation.customTransport.mode,
        distance_km: allocation.customTransport.distance_km,
        mode_factor: EF_CONSTANTS[allocation.customTransport.mode]
      };
    }
    return {
      mode: allocation.supplier.mode_name,
      distance_km: allocation.supplier.distance_km,
      mode_factor: allocation.supplier.mode_factor
    };
  };

  return (
    <div className="space-y-4" data-tour="supplier-allocation">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">Supplier Sources</Label>
        <Badge variant="outline">
          {allocations.length} Source{allocations.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* List of Added Suppliers */}
      <div className="space-y-3">
        {allocations.map((allocation, index) => {
          const transport = getEffectiveTransport(allocation);
          const isCustomized = !!allocation.customTransport;
          
          return (
            <Card key={index} className="p-3 bg-blue-50/50 border-blue-200">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="bg-white p-1.5 rounded-md border shadow-sm">
                      {getModeIcon(transport.mode)}
                    </div>
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-2">
                        {allocation.supplier.label}
                        {isCustomized && (
                          <Badge variant="secondary" className="text-xs px-1.5 py-0">
                            CUSTOM
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {transport.distance_km} km • {transport.mode.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-blue-600"
                      onClick={() => handleOpenTransportEdit(index)}
                      title="Customize transport settings"
                    >
                      <Settings2 className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveSupplier(index)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <Label className="text-xs text-muted-foreground mb-1.5 block">
                      Mass Purchased (kg)
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="Enter mass..."
                      value={allocation.mass_kg || ''}
                      onChange={(e) => handleUpdateMass(index, parseFloat(e.target.value) || 0)}
                      className="h-9 bg-white"
                    />
                  </div>
                  <div className="w-[120px]">
                    <Label className="text-xs text-muted-foreground mb-1.5 block">
                      Est. Emissions
                    </Label>
                    <div className="h-9 flex items-center px-3 bg-muted/50 rounded-md border text-xs font-mono text-muted-foreground">
                      {/* Quick calc for preview - simplified */}
                      {((allocation.mass_kg / 1000) * transport.distance_km * transport.mode_factor).toFixed(2)} kg
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}

        {allocations.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed rounded-lg bg-muted/20">
            <p className="text-sm text-muted-foreground">No suppliers added yet.</p>
            <p className="text-xs text-muted-foreground mt-1">Select a supplier below to begin.</p>
          </div>
        )}
      </div>

      {/* Add Supplier Controls */}
      <div className="flex gap-2">
        <Select onValueChange={handleAddSupplier}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select a supplier to add..." />
          </SelectTrigger>
          <SelectContent>
            {unselectedSuppliers.map((supplier) => (
              <SelectItem key={supplier.id} value={supplier.id}>
                <div className="flex items-center gap-2">
                  <span>{supplier.label}</span>
                  <span className="text-muted-foreground text-xs">({supplier.distance_km} km)</span>
                </div>
              </SelectItem>
            ))}
            {unselectedSuppliers.length === 0 && (
              <div className="p-2 text-xs text-muted-foreground text-center">
                No more pre-configured suppliers available.
              </div>
            )}
          </SelectContent>
        </Select>

        <Dialog open={customDialogOpen} onOpenChange={setCustomDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Plus className="size-4 mr-2" />
              Custom
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Custom Supplier</DialogTitle>
              <DialogDescription>
                Define a new supplier source manually.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Supplier Name</Label>
                <Input
                  placeholder="e.g., My Specific Farm"
                  value={customSupplier.name}
                  onChange={(e) => setCustomSupplier({ ...customSupplier, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Transport Mode</Label>
                <Select
                  value={customSupplier.mode}
                  onValueChange={(val: TransportModeType) => setCustomSupplier({ ...customSupplier, mode: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="van">Van/Light Vehicle ({EF_CONSTANTS.van} kg/km)</SelectItem>
                    <SelectItem value="truck">Heavy Truck ({EF_CONSTANTS.truck} kg/km)</SelectItem>
                    <SelectItem value="sea">Sea Freight ({EF_CONSTANTS.sea} kg/tkm)</SelectItem>
                    <SelectItem value="air">Air Freight ({EF_CONSTANTS.air} kg/tkm)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Distance (km)</Label>
                <Input
                  type="number"
                  placeholder="1500"
                  min="0"
                  value={customSupplier.distance}
                  onChange={(e) => setCustomSupplier({ ...customSupplier, distance: e.target.value })}
                />
              </div>
              <Button onClick={handleAddCustomSupplier} className="w-full">
                Add Supplier Profile
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Transport Settings Edit Dialog */}
      <Dialog open={transportEditDialogOpen} onOpenChange={setTransportEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customize Transport Settings</DialogTitle>
            <DialogDescription>
              Override the default transport mode and distance for this specific supplier source.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Transport Mode</Label>
              <Select
                value={tempTransportSettings.mode}
                onValueChange={(val: TransportModeType) => 
                  setTempTransportSettings({ ...tempTransportSettings, mode: val })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="van">
                    <div className="flex items-center gap-2">
                      <Truck className="size-3 text-green-600" />
                      Van/Light Vehicle ({EF_CONSTANTS.van} kg/km)
                    </div>
                  </SelectItem>
                  <SelectItem value="truck">
                    <div className="flex items-center gap-2">
                      <Truck className="size-3 text-orange-600" />
                      Heavy Truck ({EF_CONSTANTS.truck} kg/km)
                    </div>
                  </SelectItem>
                  <SelectItem value="sea">
                    <div className="flex items-center gap-2">
                      <Ship className="size-3 text-cyan-600" />
                      Sea Freight ({EF_CONSTANTS.sea} kg/tkm)
                    </div>
                  </SelectItem>
                  <SelectItem value="air">
                    <div className="flex items-center gap-2">
                      <Plane className="size-3 text-blue-600" />
                      Air Freight ({EF_CONSTANTS.air} kg/tkm)
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Distance (km)</Label>
              <Input
                type="number"
                placeholder="Enter distance"
                min="0"
                value={tempTransportSettings.distance}
                onChange={(e) => 
                  setTempTransportSettings({ ...tempTransportSettings, distance: e.target.value })
                }
              />
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setTransportEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1"
                onClick={handleSaveTransportSettings}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}