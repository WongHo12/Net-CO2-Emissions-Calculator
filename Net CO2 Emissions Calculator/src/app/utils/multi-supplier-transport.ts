/**
 * Multi-Supplier Inbound Transport & Logistics Module (Category-First Model)
 * Green Solvency Emissions Calculator - IMMC 2026 Winter Regional
 * 
 * Implements CATEGORY-CENTRIC attribution: Each product category (Beef, Chicken, etc.)
 * sources from multiple suppliers with different transport modes and distances.
 * Uses EPA 2025 GHG Emission Factors Hub data.
 */

// ========== EMISSION FACTORS (EPA 2025 GHG Hub - Table 8) ==========
export const EMISSION_FACTORS = {
  // Light Duty Truck (Vans, Pickup Trucks, SUVs) - kg CO2e per tonne-km
  LIGHT_DUTY_TRUCK: 0.394,
  
  // Heavy Duty Truck (Freight) - kg CO2e per tonne-km
  HEAVY_DUTY_TRUCK: 0.186,
  
  // Sea Freight (Waterborne Craft) - kg CO2e per tonne-km
  SEA_FREIGHT: 0.053,
  
  // Air Freight - kg CO2e per tonne-km
  AIR_FREIGHT: 0.744,
};

// ========== TYPE DEFINITIONS ==========
export type TransportModeType = 'light_duty_truck' | 'heavy_duty_truck' | 'sea_freight' | 'air_freight';

export interface SupplierSource {
  id: string;
  name: string;
  region: string;
  share: number; // Percentage of category volume (0-1)
  mode: TransportModeType;
  distance_km: number;
  ef_per_tkm: number; // Emission factor (kg CO2e per tonne-km)
}

export interface ProductCategory {
  categoryName: string;
  foodType: 'Food' | 'Non-Food';
  total_annual_demand_kg: number;
  suppliers: SupplierSource[];
}

export interface SupplierEmissionDetail {
  supplier: SupplierSource;
  massKg: number;
  emissionsKg: number;
  contributionPercent: number;
}

export interface CategoryEmissionSummary {
  category: ProductCategory;
  totalEmissionsKg: number;
  emissionIntensity: number; // kg CO2e per kg product
  supplierBreakdown: SupplierEmissionDetail[];
}

export interface InboundTransportSummary {
  totalEmissionsKg: number;
  averageEmissionIntensity: number; // kg CO2e per kg product
  totalAnnualMassKg: number;
  breakdownByCategory: CategoryEmissionSummary[];
  breakdownByFoodType: {
    Food: number;
    'Non-Food': number;
  };
}

// ========== PRODUCT DATABASE (Category-First Structure) ==========
export const PRODUCT_DATABASE: ProductCategory[] = [
  // === BEEF ===
  {
    categoryName: 'Beef',
    foodType: 'Food',
    total_annual_demand_kg: 5000,
    suppliers: [
      {
        id: 'beef_loc_farm_01',
        name: 'Local Farm (Yuen Long)',
        region: 'Hong Kong',
        share: 0.20, // 20% of Beef
        mode: 'light_duty_truck',
        distance_km: 40,
        ef_per_tkm: EMISSION_FACTORS.LIGHT_DUTY_TRUCK,
      },
      {
        id: 'beef_reg_wh_02',
        name: 'Guangdong Hub',
        region: 'Guangdong',
        share: 0.50, // 50% of Beef
        mode: 'heavy_duty_truck',
        distance_km: 180,
        ef_per_tkm: EMISSION_FACTORS.HEAVY_DUTY_TRUCK,
      },
      {
        id: 'beef_int_imp_03',
        name: 'Brazil Import',
        region: 'Brazil',
        share: 0.30, // 30% of Beef
        mode: 'sea_freight',
        distance_km: 11000,
        ef_per_tkm: EMISSION_FACTORS.SEA_FREIGHT,
      },
    ],
  },

  // === CHICKEN ===
  {
    categoryName: 'Chicken',
    foodType: 'Food',
    total_annual_demand_kg: 8000,
    suppliers: [
      {
        id: 'chicken_loc_farm_01',
        name: 'Local Farm (Tai Po)',
        region: 'Hong Kong',
        share: 0.60, // 60% of Chicken
        mode: 'light_duty_truck',
        distance_km: 35,
        ef_per_tkm: EMISSION_FACTORS.LIGHT_DUTY_TRUCK,
      },
      {
        id: 'chicken_reg_02',
        name: 'Shenzhen Supplier',
        region: 'Guangdong',
        share: 0.40, // 40% of Chicken
        mode: 'heavy_duty_truck',
        distance_km: 120,
        ef_per_tkm: EMISSION_FACTORS.HEAVY_DUTY_TRUCK,
      },
    ],
  },

  // === CHEESE ===
  {
    categoryName: 'Cheese',
    foodType: 'Food',
    total_annual_demand_kg: 3000,
    suppliers: [
      {
        id: 'cheese_local_01',
        name: 'Hong Kong Dairy',
        region: 'Hong Kong',
        share: 0.15, // 15% of Cheese
        mode: 'light_duty_truck',
        distance_km: 25,
        ef_per_tkm: EMISSION_FACTORS.LIGHT_DUTY_TRUCK,
      },
      {
        id: 'cheese_asia_02',
        name: 'Australia Import',
        region: 'Australia',
        share: 0.35, // 35% of Cheese
        mode: 'sea_freight',
        distance_km: 7400,
        ef_per_tkm: EMISSION_FACTORS.SEA_FREIGHT,
      },
      {
        id: 'cheese_eu_03',
        name: 'French Cheese (Air)',
        region: 'France',
        share: 0.50, // 50% of Cheese (high value, air shipped)
        mode: 'air_freight',
        distance_km: 9600,
        ef_per_tkm: EMISSION_FACTORS.AIR_FREIGHT,
      },
    ],
  },

  // === BREAD ===
  {
    categoryName: 'Bread',
    foodType: 'Food',
    total_annual_demand_kg: 12000,
    suppliers: [
      {
        id: 'bread_local_01',
        name: 'Local Bakery Loop',
        region: 'Hong Kong',
        share: 0.70, // 70% of Bread
        mode: 'light_duty_truck',
        distance_km: 15,
        ef_per_tkm: EMISSION_FACTORS.LIGHT_DUTY_TRUCK,
      },
      {
        id: 'bread_reg_02',
        name: 'Guangzhou Bakery',
        region: 'Guangdong',
        share: 0.30, // 30% of Bread
        mode: 'heavy_duty_truck',
        distance_km: 140,
        ef_per_tkm: EMISSION_FACTORS.HEAVY_DUTY_TRUCK,
      },
    ],
  },

  // === BEVERAGES ===
  {
    categoryName: 'Beverages',
    foodType: 'Food',
    total_annual_demand_kg: 15000,
    suppliers: [
      {
        id: 'bev_local_01',
        name: 'Local Distributor',
        region: 'Hong Kong',
        share: 0.40, // 40% of Beverages
        mode: 'light_duty_truck',
        distance_km: 20,
        ef_per_tkm: EMISSION_FACTORS.LIGHT_DUTY_TRUCK,
      },
      {
        id: 'bev_sea_02',
        name: 'Thai Beverage Corp',
        region: 'Thailand',
        share: 0.60, // 60% of Beverages
        mode: 'sea_freight',
        distance_km: 2300,
        ef_per_tkm: EMISSION_FACTORS.SEA_FREIGHT,
      },
    ],
  },

  // === SNACKS ===
  {
    categoryName: 'Snacks',
    foodType: 'Food',
    total_annual_demand_kg: 6000,
    suppliers: [
      {
        id: 'snack_local_01',
        name: 'Local Manufacturer',
        region: 'Hong Kong',
        share: 0.30, // 30% of Snacks
        mode: 'light_duty_truck',
        distance_km: 30,
        ef_per_tkm: EMISSION_FACTORS.LIGHT_DUTY_TRUCK,
      },
      {
        id: 'snack_sea_02',
        name: 'Vietnam Snack Hub',
        region: 'Vietnam',
        share: 0.50, // 50% of Snacks
        mode: 'sea_freight',
        distance_km: 1500,
        ef_per_tkm: EMISSION_FACTORS.SEA_FREIGHT,
      },
      {
        id: 'snack_reg_03',
        name: 'Shenzhen Factory',
        region: 'Guangdong',
        share: 0.20, // 20% of Snacks
        mode: 'heavy_duty_truck',
        distance_km: 110,
        ef_per_tkm: EMISSION_FACTORS.HEAVY_DUTY_TRUCK,
      },
    ],
  },

  // === COSMETICS (Non-Food) ===
  {
    categoryName: 'Cosmetics',
    foodType: 'Non-Food',
    total_annual_demand_kg: 2000,
    suppliers: [
      {
        id: 'cosm_local_01',
        name: 'Hong Kong Retailer',
        region: 'Hong Kong',
        share: 0.20, // 20% of Cosmetics
        mode: 'light_duty_truck',
        distance_km: 18,
        ef_per_tkm: EMISSION_FACTORS.LIGHT_DUTY_TRUCK,
      },
      {
        id: 'cosm_eu_02',
        name: 'German Cosmetics (Air)',
        region: 'Germany',
        share: 0.50, // 50% of Cosmetics
        mode: 'air_freight',
        distance_km: 9100,
        ef_per_tkm: EMISSION_FACTORS.AIR_FREIGHT,
      },
      {
        id: 'cosm_asia_03',
        name: 'South Korea Import',
        region: 'South Korea',
        share: 0.30, // 30% of Cosmetics
        mode: 'sea_freight',
        distance_km: 1850,
        ef_per_tkm: EMISSION_FACTORS.SEA_FREIGHT,
      },
    ],
  },

  // === TEXTILES (Non-Food) ===
  {
    categoryName: 'Textiles',
    foodType: 'Non-Food',
    total_annual_demand_kg: 4000,
    suppliers: [
      {
        id: 'text_reg_01',
        name: 'Guangdong Textile Hub',
        region: 'Guangdong',
        share: 0.60, // 60% of Textiles
        mode: 'heavy_duty_truck',
        distance_km: 150,
        ef_per_tkm: EMISSION_FACTORS.HEAVY_DUTY_TRUCK,
      },
      {
        id: 'text_sea_02',
        name: 'Bangladesh Import',
        region: 'Bangladesh',
        share: 0.40, // 40% of Textiles
        mode: 'sea_freight',
        distance_km: 3800,
        ef_per_tkm: EMISSION_FACTORS.SEA_FREIGHT,
      },
    ],
  },
];

// ========== CALCULATION FUNCTIONS ==========

/**
 * Calculate emissions for a single supplier source
 * Formula: Emission = (Mass in tonnes) × Distance (km) × EF (kg CO2e/tonne-km)
 */
function calculateSupplierEmissions(
  supplierMassKg: number,
  distanceKm: number,
  efPerTonneKm: number
): number {
  const massTonnes = supplierMassKg / 1000;
  return massTonnes * distanceKm * efPerTonneKm;
}

/**
 * Calculate emissions for an entire product category
 * Uses the "Summation of Sources" logic:
 * 1. For each supplier in the category, calculate their specific mass and emissions
 * 2. Sum all supplier emissions to get total category emissions
 */
function calculateCategoryEmissions(category: ProductCategory): CategoryEmissionSummary {
  // Validate supplier shares sum to ~1.0
  const totalShare = category.suppliers.reduce((sum, s) => sum + s.share, 0);
  if (Math.abs(totalShare - 1.0) > 0.01) {
    console.warn(
      `Category "${category.categoryName}": Supplier shares sum to ${totalShare.toFixed(
        2
      )}, expected 1.0. Results may be inaccurate.`
    );
  }

  // Inner Loop: Calculate emissions for each supplier
  const supplierBreakdown: SupplierEmissionDetail[] = category.suppliers.map((supplier) => {
    // Step 1: Calculate supplier's specific mass
    const massKg = category.total_annual_demand_kg * supplier.share;

    // Step 2: Calculate transport emissions
    const emissionsKg = calculateSupplierEmissions(massKg, supplier.distance_km, supplier.ef_per_tkm);

    return {
      supplier,
      massKg,
      emissionsKg,
      contributionPercent: 0, // Will be calculated after total is known
    };
  });

  // Step 3: Sum all supplier emissions to get category total
  const totalEmissionsKg = supplierBreakdown.reduce((sum, item) => sum + item.emissionsKg, 0);

  // Step 4: Calculate contribution percentages
  supplierBreakdown.forEach((item) => {
    item.contributionPercent = totalEmissionsKg > 0 ? (item.emissionsKg / totalEmissionsKg) * 100 : 0;
  });

  // Step 5: Calculate emission intensity for this category
  const emissionIntensity =
    category.total_annual_demand_kg > 0 ? totalEmissionsKg / category.total_annual_demand_kg : 0;

  return {
    category,
    totalEmissionsKg,
    emissionIntensity,
    supplierBreakdown,
  };
}

/**
 * Main calculation function: Category-First Multi-Supplier Transport
 * 
 * Outer Loop: Iterates through each product category
 * Inner Loop: For each category, sums emissions from all its suppliers
 * 
 * @param productDatabase - Array of product categories with their supplier sources
 * @returns Complete inbound transport summary with category and food-type breakdowns
 */
export function calculateMultiSupplierTransport(
  productDatabase: ProductCategory[] = PRODUCT_DATABASE
): InboundTransportSummary {
  // Outer Loop: Calculate emissions for each category
  const categoryBreakdowns: CategoryEmissionSummary[] = productDatabase.map((category) =>
    calculateCategoryEmissions(category)
  );

  // Calculate totals
  const totalEmissionsKg = categoryBreakdowns.reduce((sum, cat) => sum + cat.totalEmissionsKg, 0);
  const totalAnnualMassKg = productDatabase.reduce((sum, cat) => sum + cat.total_annual_demand_kg, 0);
  const averageEmissionIntensity = totalAnnualMassKg > 0 ? totalEmissionsKg / totalAnnualMassKg : 0;

  // Calculate food type breakdown
  const foodEmissions = categoryBreakdowns
    .filter((cat) => cat.category.foodType === 'Food')
    .reduce((sum, cat) => sum + cat.totalEmissionsKg, 0);

  const nonFoodEmissions = categoryBreakdowns
    .filter((cat) => cat.category.foodType === 'Non-Food')
    .reduce((sum, cat) => sum + cat.totalEmissionsKg, 0);

  return {
    totalEmissionsKg,
    averageEmissionIntensity,
    totalAnnualMassKg,
    breakdownByCategory: categoryBreakdowns,
    breakdownByFoodType: {
      Food: foodEmissions,
      'Non-Food': nonFoodEmissions,
    },
  };
}

/**
 * Helper: Get total annual mass
 */
export function getTotalAnnualMass(productDatabase: ProductCategory[] = PRODUCT_DATABASE): number {
  return productDatabase.reduce((sum, cat) => sum + cat.total_annual_demand_kg, 0);
}

/**
 * Helper: Format emissions data to JSON for export/debugging
 */
export function formatTransportSummaryJSON(summary: InboundTransportSummary): string {
  return JSON.stringify(
    {
      inbound_summary: {
        total_emissions_kg: summary.totalEmissionsKg.toFixed(2),
        average_emission_intensity: summary.averageEmissionIntensity.toFixed(4),
        total_annual_mass_kg: summary.totalAnnualMassKg.toFixed(0),
      },
      breakdown_by_food_type: {
        food: summary.breakdownByFoodType.Food.toFixed(2),
        non_food: summary.breakdownByFoodType['Non-Food'].toFixed(2),
      },
      breakdown_by_category: summary.breakdownByCategory.map((cat) => ({
        category_name: cat.category.categoryName,
        food_type: cat.category.foodType,
        annual_demand_kg: cat.category.total_annual_demand_kg,
        total_emissions_kg: cat.totalEmissionsKg.toFixed(2),
        emission_intensity: cat.emissionIntensity.toFixed(4),
        suppliers: cat.supplierBreakdown.map((sup) => ({
          name: sup.supplier.name,
          region: sup.supplier.region,
          mode: sup.supplier.mode,
          mass_kg: sup.massKg.toFixed(0),
          emissions_kg: sup.emissionsKg.toFixed(2),
          contribution_percent: sup.contributionPercent.toFixed(1),
        })),
      })),
    },
    null,
    2
  );
}
