/**
 * IMMC 2026 Winter Regional - Green Solvency Calculator
 * Implements exact specification from Task 1 & Task 2
 */

import { calculateSalesProbability } from './psychometric-parameters';
import { getDiversionRate } from './diversion-rates';

// ============================================================================
// CONSTANTS (from IMMC specification)
// ============================================================================

export const IMMC_CONSTANTS = {
  // Grid Emission Factor (kg CO2e/kWh) - CLP Power Hong Kong 2024
  GEF: 0.37,
  
  // Landfill Emission Factors (kg CO2e/kg) - Hong Kong EPD
  EF_LANDFILL_FOOD: 0.700,
  EF_LANDFILL_NONFOOD: 0.222,
  
  // Energy Intensities (kWh/m²) - Hong Kong EMSD
  I_RETAIL: 626.9, // Retail stores
  I_WAREHOUSE_REFRIGERATED: 446.1, // Refrigerated warehouse
  I_WAREHOUSE_AMBIENT: 86.1, // Ambient warehouse
  
  // Transport Emission Factors (kg CO2e/(kg·km)) - BEIS/EPA
  EF_VAN_REFRIGERATED: 2.76e-4,
  EF_VAN_AMBIENT: 1.41e-4,
  EF_SHIP_REFRIGERATED: 1.41e-4,
  EF_SHIP_AMBIENT: 1.61e-5,
  EF_AIR: 1.02e-3,
  
  // Vehicle Capacities (kg)
  CAPACITY_VAN_SMALL: 800,
  CAPACITY_VAN_LARGE: 1500,
  CAPACITY_TRUCK: 5000,
  
  // Standard Routes to Hong Kong (km) - Table 5
  DISTANCE_EUROPE_SEA: 18350, // Rotterdam
  DISTANCE_EUROPE_AIR: 9150, // Frankfurt
  DISTANCE_SEASIA_SEA: 2650, // Singapore
  DISTANCE_SEASIA_AIR: 2590, // Singapore
  DISTANCE_LOCAL: 50, // Local collection
};

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type ProductCategory =
  | 'Meat'
  | 'Seafood'
  | 'Dairy & Eggs'
  | 'Produce'
  | 'Alternatives'
  | 'Pantry/Grains'
  | 'Snacks'
  | 'Drinks'
  | 'Non-Food'
  | 'Snacks/Drinks'
  | 'Baked Goods';

export type TransportModeType = 'van' | 'ship' | 'air';

export interface SourceAllocation {
  sourceName: string; // e.g., "Europe", "SE Asia", "Local"
  ratio: number; // r_i,s (0-1)
  distance_km: number;
  transportModeRatios: {
    air?: number; // α_s,air
    sea?: number; // α_s,sea
    van?: number; // α_s,van
  };
}

export interface IMMCProduct {
  id: string;
  name: string;
  category: ProductCategory;
  mass_kg: number; // m_i
  lcaFactor: number; // EF_LCA_i (user input)
  refrigerated: boolean;
  discountPercent: number; // k_max (0-100)
  
  // Source allocation (for disaggregated logistics)
  sourceAllocations?: SourceAllocation[];
  
  // Calculated values
  R_i: number; // Diversion rate (from category)
  k_max: number; // Discount as decimal (discountPercent / 100)
  P_sold: number; // Sales probability
  
  // Emissions breakdown
  E_avoided: number;
  E_inbound: number;
  E_landfill: number;
  
  // Per-product share of facility costs (for display only)
  E_storage_allocated?: number;
  E_operational_allocated?: number;
  
  // Net impact (avoided - inbound - landfill, excluding facility)
  netImpact: number;
}

export interface FacilityConfig {
  // Retail
  retailArea_m2: number; // Σ A_retail_k
  
  // Warehouses (can have multiple)
  warehouses: {
    area_m2: number;
    refrigerated: boolean;
  }[];
}

export interface IMMCInventorySummary {
  // Avoided
  E_avoided_total: number;
  
  // Additional (4 components)
  E_inbound_total: number;
  E_storage_total: number;
  E_operational_total: number;
  E_landfill_total: number;
  E_additional_total: number;
  
  // Net
  E_net: number;
}

// ============================================================================
// CORE CALCULATION FUNCTIONS
// ============================================================================

/**
 * Calculate avoided emissions (Eq. 2)
 * E_avoided = m_i × R_i × P_sold × EF_LCA_i
 */
export function calculateAvoidedEmissions(
  mass_kg: number,
  category: ProductCategory,
  discountPercent: number,
  lcaFactor: number
): { E_avoided: number; R_i: number; P_sold: number } {
  const R_i = getDiversionRate(category);
  const k_max = discountPercent / 100;
  const P_sold = calculateSalesProbability(category, k_max);
  
  const E_avoided = mass_kg * R_i * P_sold * lcaFactor;
  
  return { E_avoided, R_i, P_sold };
}

/**
 * Calculate inbound transport emissions with discrete trip modeling (Eq. 4)
 * Implements ceiling function: ⌈mass/capacity⌉
 */
export function calculateInboundEmissions(
  mass_kg: number,
  category: ProductCategory,
  refrigerated: boolean,
  sourceAllocations?: SourceAllocation[]
): number {
  // If no source allocations, use simple local collection model
  if (!sourceAllocations || sourceAllocations.length === 0) {
    return calculateLocalInbound(mass_kg, category, refrigerated);
  }
  
  const R_i = getDiversionRate(category);
  const divertedMass = mass_kg * R_i;
  
  let totalEmissions = 0;
  
  for (const source of sourceAllocations) {
    const sourceMass = divertedMass * source.ratio; // m_i × R_i × r_i,s
    
    // Calculate for each transport mode
    for (const [mode, modeRatio] of Object.entries(source.transportModeRatios)) {
      if (modeRatio === 0) continue;
      
      const modeMass = sourceMass * modeRatio; // × α_s,TM
      
      // Get emission factor and capacity based on mode
      let EF_TM: number;
      let capacity: number;
      
      if (mode === 'air') {
        EF_TM = IMMC_CONSTANTS.EF_AIR;
        capacity = 5000; // Large air cargo
      } else if (mode === 'sea') {
        EF_TM = refrigerated 
          ? IMMC_CONSTANTS.EF_SHIP_REFRIGERATED 
          : IMMC_CONSTANTS.EF_SHIP_AMBIENT;
        capacity = 20000; // Container ship
      } else { // van
        EF_TM = refrigerated 
          ? IMMC_CONSTANTS.EF_VAN_REFRIGERATED 
          : IMMC_CONSTANTS.EF_VAN_AMBIENT;
        capacity = IMMC_CONSTANTS.CAPACITY_VAN_LARGE;
      }
      
      // Discrete trip modeling with ceiling function
      const numTrips = Math.ceil(modeMass / capacity);
      const theoreticalMass = numTrips * capacity;
      
      // E = n_trips × C_TM × D_s,TM × EF_TM
      const emissions = theoreticalMass * source.distance_km * EF_TM;
      totalEmissions += emissions;
    }
  }
  
  return totalEmissions;
}

/**
 * Simple local collection model (for products without source allocations)
 */
function calculateLocalInbound(
  mass_kg: number,
  category: ProductCategory,
  refrigerated: boolean
): number {
  const R_i = getDiversionRate(category);
  const divertedMass = mass_kg * R_i;
  
  const EF = refrigerated 
    ? IMMC_CONSTANTS.EF_VAN_REFRIGERATED 
    : IMMC_CONSTANTS.EF_VAN_AMBIENT;
  
  const capacity = IMMC_CONSTANTS.CAPACITY_VAN_LARGE;
  const distance = IMMC_CONSTANTS.DISTANCE_LOCAL;
  
  // Discrete trip modeling
  const numTrips = Math.ceil(divertedMass / capacity);
  const theoreticalMass = numTrips * capacity;
  
  return theoreticalMass * distance * EF;
}

/**
 * Calculate landfill emissions (Eq. 8)
 * E_landfill = m_i × R_i × (1 - P_sold) × EF_landfill_i
 */
export function calculateLandfillEmissions(
  mass_kg: number,
  category: ProductCategory,
  discountPercent: number
): number {
  const R_i = getDiversionRate(category);
  const k_max = discountPercent / 100;
  const P_sold = calculateSalesProbability(category, k_max);
  
  // Determine landfill factor based on category
  const isFood = category !== 'Non-Food';
  const EF_landfill = isFood 
    ? IMMC_CONSTANTS.EF_LANDFILL_FOOD 
    : IMMC_CONSTANTS.EF_LANDFILL_NONFOOD;
  
  return mass_kg * R_i * (1 - P_sold) * EF_landfill;
}

/**
 * Calculate storage emissions (Eq. 5 & 6)
 * E_storage = 0.37 × Σ(I_k × A_whse_k)
 * where I_k = 446.1 (refrigerated) or 86.1 (ambient)
 */
export function calculateStorageEmissions(facility: FacilityConfig): number {
  let totalEnergyConsumption = 0;
  
  for (const warehouse of facility.warehouses) {
    const I_k = warehouse.refrigerated 
      ? IMMC_CONSTANTS.I_WAREHOUSE_REFRIGERATED 
      : IMMC_CONSTANTS.I_WAREHOUSE_AMBIENT;
    
    totalEnergyConsumption += I_k * warehouse.area_m2;
  }
  
  return IMMC_CONSTANTS.GEF * totalEnergyConsumption;
}

/**
 * Calculate operational emissions (Eq. 7)
 * E_operational = 0.37 × (626.9 × Σ A_retail_k)
 */
export function calculateOperationalEmissions(facility: FacilityConfig): number {
  const energyConsumption = IMMC_CONSTANTS.I_RETAIL * facility.retailArea_m2;
  return IMMC_CONSTANTS.GEF * energyConsumption;
}

/**
 * Calculate complete product emissions
 */
export function calculateIMMCProduct(
  name: string,
  category: ProductCategory,
  mass_kg: number,
  lcaFactor: number,
  refrigerated: boolean,
  discountPercent: number,
  sourceAllocations?: SourceAllocation[]
): IMMCProduct {
  // Avoided emissions
  const { E_avoided, R_i, P_sold } = calculateAvoidedEmissions(
    mass_kg,
    category,
    discountPercent,
    lcaFactor
  );
  
  // Inbound emissions
  const E_inbound = calculateInboundEmissions(
    mass_kg,
    category,
    refrigerated,
    sourceAllocations
  );
  
  // Landfill emissions
  const E_landfill = calculateLandfillEmissions(
    mass_kg,
    category,
    discountPercent
  );
  
  // Net impact (per product, excluding facility costs)
  const netImpact = E_avoided - E_inbound - E_landfill;
  
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name,
    category,
    mass_kg,
    lcaFactor,
    refrigerated,
    discountPercent,
    sourceAllocations,
    R_i,
    k_max: discountPercent / 100,
    P_sold,
    E_avoided,
    E_inbound,
    E_landfill,
    netImpact,
  };
}

/**
 * Calculate inventory summary (Eq. 1)
 * E_net = E_avoided - E_additional
 * where E_additional = E_inbound + E_storage + E_operational + E_landfill
 */
export function calculateIMMCInventorySummary(
  products: IMMCProduct[],
  facility: FacilityConfig
): IMMCInventorySummary {
  // Sum per-product emissions
  const E_avoided_total = products.reduce((sum, p) => sum + p.E_avoided, 0);
  const E_inbound_total = products.reduce((sum, p) => sum + p.E_inbound, 0);
  const E_landfill_total = products.reduce((sum, p) => sum + p.E_landfill, 0);
  
  // Calculate facility-level emissions (once for entire inventory)
  const E_storage_total = calculateStorageEmissions(facility);
  const E_operational_total = calculateOperationalEmissions(facility);
  
  // Total additional
  const E_additional_total = 
    E_inbound_total + 
    E_storage_total + 
    E_operational_total + 
    E_landfill_total;
  
  // Net emissions (Eq. 1)
  const E_net = E_avoided_total - E_additional_total;
  
  return {
    E_avoided_total,
    E_inbound_total,
    E_storage_total,
    E_operational_total,
    E_landfill_total,
    E_additional_total,
    E_net,
  };
}