// Green Solvency Backend Engine - Emissions Calculator
// Based on IMMC 2026 Winter Regional Round documentation

// Constants from Data Dictionary
export const CONSTANTS = {
  GEF: 0.37, // Grid Emission Factor (kg CO2e/kWh)
  I_RETAIL: 626.9, // Retail Energy Intensity (kWh/m²)
  I_REF: 446.1, // Refrigerated Warehouse Intensity (kWh/m²)
  I_NOREF: 86.1, // Ambient Warehouse Intensity (kWh/m²)
  R_I: 0.9, // Waste Diversion Rate (90%)
  K_MAX: 0.8, // Max Discount (80%)
  LANDFILL_FOOD: 0.7, // Landfill Emission Factor for Food (kg CO2e/kg)
  LANDFILL_NONFOOD: 0.222, // Landfill Emission Factor for Non-Food (kg CO2e/kg)
  LCA_FOOD: 2.5, // LCA Factor for Food
  LCA_NONFOOD: 3.0, // LCA Factor for Non-Food
  DEFAULT_BETA: 15, // Default Price Sensitivity
  DEFAULT_K: 0.5, // Default Threshold Discount
  DEFAULT_WAREHOUSE_AREA: 50, // Default Warehouse Area (m²)
  DEFAULT_RETAIL_AREA: 100, // Default Retail Area (m²)
};

// Distance data (km)
export const DISTANCES = {
  EUROPE_SEA: 18350,
  EUROPE_AIR: 9150,
  SE_ASIA_SEA: 2650,
  SE_ASIA_AIR: 2590,
};

// Transport Emission Factors (kg CO2e per kg·km)
export const TRANSPORT_FACTORS = {
  PLANE: 1.02e-3,
  VAN_REF: 2.76e-4,
  VAN_AMB: 1.41e-4,
  SHIP_REF: 1.41e-4,
  SHIP_AMB: 1.61e-5,
};

export interface CalculationInput {
  productName: string;
  category: 'Food' | 'Non-Food';
  mass: number; // kg
  origin: 'Europe' | 'SE Asia' | 'Local';
  transportMode: 'Air' | 'Ship' | 'Van';
  // Optional advanced parameters
  beta?: number;
  k?: number;
  warehouseArea?: number;
  retailArea?: number;
}

export interface CalculationResult {
  pSold: number;
  avoidedEmissions: number;
  inboundTransport: number;
  storage: number;
  operational: number;
  landfill: number;
  totalAdditional: number;
  netEmissions: number;
}

/**
 * Step A: Calculate Sales Probability (P_sold)
 * Formula: P_sold = 1 / (1 + e^(-β * (k_max - k)))
 */
function calculateSalesProbability(
  beta: number,
  k: number,
  kMax: number = CONSTANTS.K_MAX
): number {
  const exponent = -beta * (kMax - k);
  return 1 / (1 + Math.exp(exponent));
}

/**
 * Step B: Calculate Avoided Emissions
 * Formula: E_avoided = Mass × R_i × P_sold × EF_LCA
 */
function calculateAvoidedEmissions(
  mass: number,
  pSold: number,
  category: 'Food' | 'Non-Food'
): number {
  const efLCA = category === 'Food' ? CONSTANTS.LCA_FOOD : CONSTANTS.LCA_NONFOOD;
  return mass * CONSTANTS.R_I * pSold * efLCA;
}

/**
 * Get transport distance based on origin and mode
 */
function getTransportDistance(origin: string, mode: string): number {
  if (origin === 'Local') return 100; // Assume 100km for local transport
  
  if (origin === 'Europe') {
    return mode === 'Air' ? DISTANCES.EUROPE_AIR : DISTANCES.EUROPE_SEA;
  } else if (origin === 'SE Asia') {
    return mode === 'Air' ? DISTANCES.SE_ASIA_AIR : DISTANCES.SE_ASIA_SEA;
  }
  return 0;
}

/**
 * Get transport emission factor based on mode and category
 */
function getTransportFactor(mode: string, category: 'Food' | 'Non-Food'): number {
  const isRefrigerated = category === 'Food';
  
  if (mode === 'Air') {
    return TRANSPORT_FACTORS.PLANE;
  } else if (mode === 'Van') {
    return isRefrigerated ? TRANSPORT_FACTORS.VAN_REF : TRANSPORT_FACTORS.VAN_AMB;
  } else if (mode === 'Ship') {
    return isRefrigerated ? TRANSPORT_FACTORS.SHIP_REF : TRANSPORT_FACTORS.SHIP_AMB;
  }
  return 0;
}

/**
 * Step C1: Calculate Inbound Transport Emissions
 * Formula: E_inbound = Distance × Transport_EF × Mass
 */
function calculateInboundTransport(
  mass: number,
  origin: string,
  mode: string,
  category: 'Food' | 'Non-Food'
): number {
  const distance = getTransportDistance(origin, mode);
  const factor = getTransportFactor(mode, category);
  return distance * factor * mass;
}

/**
 * Step C2: Calculate Storage Emissions
 * Formula: E_storage = GEF × I_whse × A_whse
 */
function calculateStorage(
  warehouseArea: number,
  category: 'Food' | 'Non-Food'
): number {
  const intensity = category === 'Food' ? CONSTANTS.I_REF : CONSTANTS.I_NOREF;
  return CONSTANTS.GEF * intensity * warehouseArea;
}

/**
 * Step C3: Calculate Operational (Retail) Emissions
 * Formula: E_operational = GEF × I_retail × A_retail
 */
function calculateOperational(retailArea: number): number {
  return CONSTANTS.GEF * CONSTANTS.I_RETAIL * retailArea;
}

/**
 * Step C4: Calculate Landfill Emissions
 * Formula: E_landfill = Mass × R_i × (1 - P_sold) × EF_landfill
 */
function calculateLandfill(
  mass: number,
  pSold: number,
  category: 'Food' | 'Non-Food'
): number {
  const efLandfill = category === 'Food' ? CONSTANTS.LANDFILL_FOOD : CONSTANTS.LANDFILL_NONFOOD;
  return mass * CONSTANTS.R_I * (1 - pSold) * efLandfill;
}

/**
 * Main calculation function
 * Step D: E_net = E_avoided - E_additional
 */
export function calculateEmissions(input: CalculationInput): CalculationResult {
  // Use provided values or defaults
  const beta = input.beta ?? CONSTANTS.DEFAULT_BETA;
  const k = input.k ?? CONSTANTS.DEFAULT_K;
  const warehouseArea = input.warehouseArea ?? CONSTANTS.DEFAULT_WAREHOUSE_AREA;
  const retailArea = input.retailArea ?? CONSTANTS.DEFAULT_RETAIL_AREA;

  // Step A: Calculate Sales Probability
  const pSold = calculateSalesProbability(beta, k);

  // Step B: Calculate Avoided Emissions
  const avoidedEmissions = calculateAvoidedEmissions(input.mass, pSold, input.category);

  // Step C: Calculate Additional Emissions
  const inboundTransport = calculateInboundTransport(
    input.mass,
    input.origin,
    input.transportMode,
    input.category
  );
  const storage = calculateStorage(warehouseArea, input.category);
  const operational = calculateOperational(retailArea);
  const landfill = calculateLandfill(input.mass, pSold, input.category);

  const totalAdditional = inboundTransport + storage + operational + landfill;

  // Step D: Calculate Net Emissions
  const netEmissions = avoidedEmissions - totalAdditional;

  return {
    pSold,
    avoidedEmissions,
    inboundTransport,
    storage,
    operational,
    landfill,
    totalAdditional,
    netEmissions,
  };
}
