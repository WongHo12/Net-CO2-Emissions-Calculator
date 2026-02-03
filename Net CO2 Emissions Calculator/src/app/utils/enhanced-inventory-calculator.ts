// Enhanced Inventory Calculator with Multi-Supplier Support
// Extends the original calculator to support supplier allocations

import { CONSTANTS, type ProductType, type TransportMode } from './inventory-calculator';
import type { SupplierAllocation } from '@/app/components/SupplierAllocationInput';
import { calculateSalesProbability } from './psychometric-parameters';
import { getDiversionRate } from './diversion-rates';

// Re-export CONSTANTS and types for convenience
export { CONSTANTS, type ProductType, type TransportMode };

export interface EnhancedProduct {
  id: string;
  name: string;
  category: string; // Added category
  mass: number; // Total kg
  type: ProductType;
  lcaFactor: number; // EF_LCA - User input
  refrigerated: boolean;
  
  // Section 4 enhancements
  discountPercent: number; // Discount percentage (0-100)
  origin: string; // Origin location
  
  // Supplier allocations
  suppliers: SupplierAllocation[];
  
  // Calculated values (per product group)
  pSold: number;
  diversionRate: number; // R_i from category
  avoidedEmissions: number;
  inboundEmissions: number; // Calculated from supplier breakdown
  landfillEmissions: number;
  storageEmissions: number; // Allocated share
  operationalEmissions: number; // Allocated share
  netImpact: number;
}

export interface EnhancedInventorySummary {
  totalAvoided: number;
  totalInbound: number;
  totalLandfill: number;
  totalStorage: number;
  totalOperational: number;
  totalAdditional: number;
  finalNetEmissions: number;
}

/**
 * Calculate sales probability using category-specific psychometric parameters
 */
function calculateSalesProbabilityForProduct(category: string, discountPercent: number): number {
  const k_max = discountPercent / 100; // Convert to decimal
  return calculateSalesProbability(category, k_max);
}

/**
 * Get landfill emission factor
 */
function getLandfillFactor(type: ProductType): number {
  return type === 'Food' ? CONSTANTS.LANDFILL_FOOD : CONSTANTS.LANDFILL_NONFOOD;
}

/**
 * Calculate inbound transport emissions from supplier allocations with discrete trip modeling
 */
function calculateMultiSupplierInbound(
  mass_kg: number,
  diversionRate: number,
  suppliers: SupplierAllocation[],
  refrigerated: boolean
): number {
  let totalEmissions = 0;
  
  // Calculate diverted mass (m_i × R_i)
  const divertedMass = mass_kg * diversionRate;

  for (const allocation of suppliers) {
    const { supplier, mass_kg: supplierMass } = allocation;
    const { mode_type, mode_factor, distance_km } = supplier;
    
    // Calculate proportion of diverted mass for this supplier
    const supplierDivertedMass = (supplierMass / mass_kg) * divertedMass;

    if (mode_type === 'freight_mass') {
      // Mass-based: (tonnes) × distance × factor
      totalEmissions += (supplierDivertedMass / 1000) * distance_km * mode_factor;
    } else if (mode_type === 'vehicle_trips') {
      // Discrete trip modeling with ceiling function
      // ⌈mass/capacity⌉ × capacity × distance × EF
      const capacity = 100; // kg per trip for van deliveries
      const numTrips = Math.ceil(supplierDivertedMass / capacity);
      const theoreticalMass = numTrips * capacity;
      totalEmissions += theoreticalMass * distance_km * mode_factor;
    }
  }

  return totalEmissions;
}

/**
 * Calculate default transport emissions when no suppliers are specified
 */
function calculateDefaultTransport(
  mass_kg: number,
  diversionRate: number,
  refrigerated: boolean
): number {
  // Calculate diverted mass (m_i × R_i)
  const divertedMass = mass_kg * diversionRate;
  
  // Default values: Assume local van delivery (50 km average)
  const defaultDistance = 50; // km
  const defaultModeFactor = 0.42; // kgCO2e/(tonne*km) for light commercial vehicle
  
  // Mass-based calculation
  return (divertedMass / 1000) * defaultDistance * defaultModeFactor;
}

/**
 * Calculate emissions for a product with supplier allocations
 */
export function calculateEnhancedProduct(
  name: string,
  category: string, // Added param
  mass: number,
  type: ProductType,
  lcaFactor: number,
  refrigerated: boolean,
  discountPercent: number, // Added param
  origin: string, // Added param
  suppliers: SupplierAllocation[] = []
): EnhancedProduct {
  // Get category-specific parameters
  const diversionRate = getDiversionRate(category);
  const pSold = calculateSalesProbabilityForProduct(category, discountPercent);

  // Step 2: Calculate Avoided Emissions (Eq. 2)
  // E_avoided = m_i × R_i × P_sold × EF_LCA_i
  const avoidedEmissions = mass * diversionRate * pSold * lcaFactor;

  // Step 3: Calculate Inbound Transport Emissions (Multi-Supplier with discrete trip modeling)
  const inboundEmissions = suppliers.length > 0 
    ? calculateMultiSupplierInbound(mass, diversionRate, suppliers, refrigerated) 
    : calculateDefaultTransport(mass, diversionRate, refrigerated);

  // Step 4: Calculate Landfill Emissions (Eq. 8)
  // E_landfill = m_i × R_i × (1 - P_sold) × EF_landfill_i
  const landfillFactor = getLandfillFactor(type);
  const landfillEmissions = mass * diversionRate * (1 - pSold) * landfillFactor;

  // Net Impact (per product, excluding facility costs)
  const netImpact = avoidedEmissions - inboundEmissions - landfillEmissions;

  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name,
    category, // Store category
    mass,
    type,
    lcaFactor,
    refrigerated,
    discountPercent,
    origin,
    suppliers,
    pSold,
    diversionRate,
    avoidedEmissions,
    inboundEmissions,
    landfillEmissions,
    storageEmissions: 0, // Will be calculated at facility level
    operationalEmissions: 0, // Will be calculated at facility level
    netImpact,
  };
}

/**
 * Calculate facility emissions with bifurcated warehouse scheme (Eq. 5 & 7)
 */
export function calculateFacilityEmissions(
  products: EnhancedProduct[],
  retailArea: number,
  warehouseArea: number
): { storage: number; operational: number } {
  // Storage Emissions (Eq. 5 & 6): E_storage = 0.37 × Σ(I_k × A_whse_k)
  // Split warehouse area based on refrigerated needs
  const hasRefrigeratedProducts = products.some((p) => p.refrigerated);
  const hasAmbientProducts = products.some((p) => !p.refrigerated);
  
  let storage = 0;
  
  if (hasRefrigeratedProducts && hasAmbientProducts) {
    // Both types: split warehouse 50/50 (simplified allocation)
    const refArea = warehouseArea * 0.5;
    const ambArea = warehouseArea * 0.5;
    storage = CONSTANTS.GEF * (
      (CONSTANTS.I_WAREHOUSE_REF * refArea) +
      (CONSTANTS.I_WAREHOUSE_AMB * ambArea)
    );
  } else if (hasRefrigeratedProducts) {
    // All refrigerated
    storage = CONSTANTS.GEF * CONSTANTS.I_WAREHOUSE_REF * warehouseArea;
  } else {
    // All ambient
    storage = CONSTANTS.GEF * CONSTANTS.I_WAREHOUSE_AMB * warehouseArea;
  }

  // Operational Emissions (Eq. 7): E_operational = 0.37 × (626.9 × Σ A_retail_k)
  const operational = CONSTANTS.GEF * CONSTANTS.I_RETAIL * retailArea;

  return { storage, operational };
}

/**
 * Calculate enhanced inventory summary with proper allocation
 */
export function calculateEnhancedInventorySummary(
  products: EnhancedProduct[],
  retailArea: number,
  warehouseArea: number
): EnhancedInventorySummary {
  const totalAvoided = products.reduce((sum, p) => sum + p.avoidedEmissions, 0);
  const totalInbound = products.reduce((sum, p) => sum + p.inboundEmissions, 0);
  const totalLandfill = products.reduce((sum, p) => sum + p.landfillEmissions, 0);

  // Calculate facility-level emissions (Eq. 5 & 7)
  const { storage, operational } = calculateFacilityEmissions(products, retailArea, warehouseArea);

  // Allocate facility costs to products for display purposes
  const totalMass = products.reduce((sum, p) => sum + p.mass, 0);
  products.forEach(p => {
    if (totalMass > 0) {
      const massRatio = p.mass / totalMass;
      p.storageEmissions = storage * massRatio;
      p.operationalEmissions = operational * massRatio;
      // Recalculate net impact to include all emission sources (Eq. 1)
      // E_net = E_avoided - (E_inbound + E_storage + E_operational + E_landfill)
      p.netImpact = p.avoidedEmissions - p.inboundEmissions - p.storageEmissions - p.operationalEmissions - p.landfillEmissions;
    }
  });

  // Calculate totals (Eq. 3)
  const totalAdditional = totalInbound + storage + operational + totalLandfill;
  
  // Net emissions (Eq. 1): E_net = E_avoided - E_additional
  const finalNetEmissions = totalAvoided - totalAdditional;

  return {
    totalAvoided,
    totalInbound,
    totalLandfill,
    totalStorage: storage,
    totalOperational: operational,
    totalAdditional,
    finalNetEmissions,
  };
}