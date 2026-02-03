// Green Solvency Inventory Database & Calculation Engine
// Task 1: Net Carbon Emissions with Inventory Management

// GLOBAL CONSTANTS (from IMMC Document)
export const CONSTANTS = {
  GEF: 0.37, // Grid Emission Factor (kg CO2e/kWh)
  R_I: 0.9, // Diversion Rate (90%)
  BETA: 15, // Price Sensitivity
  K_MAX: 0.8, // Max Discount (80%)
  K_I: 0.5, // Threshold Discount
  LANDFILL_FOOD: 0.7, // Landfill Factor for Food (kg CO2e/kg)
  LANDFILL_NONFOOD: 0.222, // Landfill Factor for Non-Food (kg CO2e/kg)
  I_RETAIL: 626.9, // Retail Energy Intensity (kWh/m²)
  I_WAREHOUSE_REF: 446.1, // Warehouse Refrigerated Intensity (kWh/m²)
  I_WAREHOUSE_AMB: 86.1, // Warehouse Ambient Intensity (kWh/m²)
  DEFAULT_RETAIL_AREA: 100, // Default Retail Area (m²)
  DEFAULT_WAREHOUSE_AREA: 50, // Default Warehouse Area (m²)
};

// TRANSPORT EMISSION FACTORS (EF_TM) in kg CO2e per kg·km
export const TRANSPORT_FACTORS = {
  AIR: 1.02e-3,
  VAN_REF: 2.76e-4,
  VAN_AMB: 1.41e-4,
  SHIP_REF: 1.41e-4,
  SHIP_AMB: 1.61e-5,
};

export type ProductType = 'Food' | 'Non-Food';
export type TransportMode = 'Air' | 'Ship' | 'Van';

export interface Product {
  id: string;
  name: string;
  mass: number; // kg
  type: ProductType;
  lcaFactor: number; // EF_LCA - User input
  distance: number; // km - User input
  transportMode: TransportMode;
  refrigerated: boolean; // Yes/No
  // Calculated values
  pSold: number;
  avoidedEmissions: number;
  inboundEmissions: number;
  landfillEmissions: number;
  netImpact: number; // Per-item net (avoided - inbound - landfill, excluding facility costs)
}

export interface FacilitySettings {
  retailArea: number; // m²
  warehouseArea: number; // m²
}

export interface InventorySummary {
  totalAvoided: number;
  totalInbound: number;
  totalLandfill: number;
  totalStorage: number;
  totalOperational: number;
  totalAdditional: number;
  finalNetEmissions: number;
}

/**
 * Calculate Sales Probability (P_sold)
 * Formula: 1 / (1 + e^(-β * (k_max - k_i)))
 */
function calculateSalesProbability(): number {
  const exponent = -CONSTANTS.BETA * (CONSTANTS.K_MAX - CONSTANTS.K_I);
  return 1 / (1 + Math.exp(exponent));
}

/**
 * Get transport emission factor based on mode and refrigeration
 */
function getTransportFactor(mode: TransportMode, refrigerated: boolean): number {
  switch (mode) {
    case 'Air':
      return TRANSPORT_FACTORS.AIR;
    case 'Van':
      return refrigerated ? TRANSPORT_FACTORS.VAN_REF : TRANSPORT_FACTORS.VAN_AMB;
    case 'Ship':
      return refrigerated ? TRANSPORT_FACTORS.SHIP_REF : TRANSPORT_FACTORS.SHIP_AMB;
  }
}

/**
 * Get landfill emission factor based on product type
 */
function getLandfillFactor(type: ProductType): number {
  return type === 'Food' ? CONSTANTS.LANDFILL_FOOD : CONSTANTS.LANDFILL_NONFOOD;
}

/**
 * Calculate emissions for a single product
 */
export function calculateProductEmissions(
  name: string,
  mass: number,
  type: ProductType,
  lcaFactor: number,
  distance: number,
  transportMode: TransportMode,
  refrigerated: boolean
): Product {
  // Step 1: Calculate Sales Probability
  const pSold = calculateSalesProbability();

  // Step 2: Calculate Avoided Emissions
  // E_avoided = Mass × R_i × P_sold × User_Input_ER
  const avoidedEmissions = mass * CONSTANTS.R_I * pSold * lcaFactor;

  // Step 3: Calculate Inbound Transport Emissions
  // E_inbound = Distance × EF_TM × Mass
  const transportFactor = getTransportFactor(transportMode, refrigerated);
  const inboundEmissions = distance * transportFactor * mass;

  // Step 4: Calculate Landfill Emissions
  // E_landfill = Mass × R_i × (1 - P_sold) × EF_landfill
  const landfillFactor = getLandfillFactor(type);
  const landfillEmissions = mass * CONSTANTS.R_I * (1 - pSold) * landfillFactor;

  // Net Impact (per item, excluding facility costs)
  const netImpact = avoidedEmissions - inboundEmissions - landfillEmissions;

  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    name,
    mass,
    type,
    lcaFactor,
    distance,
    transportMode,
    refrigerated,
    pSold,
    avoidedEmissions,
    inboundEmissions,
    landfillEmissions,
    netImpact,
  };
}

/**
 * Calculate facility-level operational emissions
 */
export function calculateFacilityEmissions(
  products: Product[],
  facility: FacilitySettings
): { storage: number; operational: number } {
  // Determine if any products need refrigeration
  const needsRefrigeration = products.some((p) => p.refrigerated);
  const warehouseIntensity = needsRefrigeration
    ? CONSTANTS.I_WAREHOUSE_REF
    : CONSTANTS.I_WAREHOUSE_AMB;

  // Storage Emissions: GEF × I_whse × A_whse
  const storage = CONSTANTS.GEF * warehouseIntensity * facility.warehouseArea;

  // Operational Emissions: GEF × I_retail × A_retail
  const operational = CONSTANTS.GEF * CONSTANTS.I_RETAIL * facility.retailArea;

  return { storage, operational };
}

/**
 * Calculate inventory-wide summary
 */
export function calculateInventorySummary(
  products: Product[],
  facility: FacilitySettings
): InventorySummary {
  // Sum up per-product emissions
  const totalAvoided = products.reduce((sum, p) => sum + p.avoidedEmissions, 0);
  const totalInbound = products.reduce((sum, p) => sum + p.inboundEmissions, 0);
  const totalLandfill = products.reduce((sum, p) => sum + p.landfillEmissions, 0);

  // Calculate facility-level emissions (once for entire inventory)
  const { storage, operational } = calculateFacilityEmissions(products, facility);

  const totalAdditional = totalInbound + storage + operational + totalLandfill;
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
