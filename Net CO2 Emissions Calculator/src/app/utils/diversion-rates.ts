/**
 * Diversion Rates Table (Table 3 from IMMC 2026)
 * Baseline effective diversion rates R_i per category
 */

export interface DiversionRateInfo {
  R_i: number; // Diversion rate (0-1)
  marketLiquidity: 'Very High' | 'High' | 'Moderate' | 'Low' | 'Very Low';
  justification: string;
  includedProducts: string[];
}

/**
 * Table 3: Initial Effective Diversion Rates (R_i) per Category
 * Based on Market Liquidity Inverse principle
 */
export const DIVERSION_RATES: Record<string, DiversionRateInfo> = {
  'Meat': {
    R_i: 0.32,
    marketLiquidity: 'High',
    justification: 'High Demand: High intrinsic value and freezing capabilities mean suppliers rarely fail to sell stock. True waste risk is moderate.',
    includedProducts: ['Beef', 'Pork', 'Poultry']
  },
  'Seafood': {
    R_i: 0.40,
    marketLiquidity: 'Moderate',
    justification: 'Urgency Risk: Extreme perishability creates a "sell or toss" window, increasing the probability that startup stock is true rescue.',
    includedProducts: ['Fish', 'Crab', 'Shrimp']
  },
  'Dairy & Eggs': {
    R_i: 0.25,
    marketLiquidity: 'High',
    justification: 'Staple Good: High turnover and inelastic demand mean most stock clears standard retail channels easily.',
    includedProducts: ['Milk', 'Cheese', 'Eggs', 'Yogurt']
  },
  'Produce': {
    R_i: 0.45,
    marketLiquidity: 'Low',
    justification: 'Aesthetic Rejection: High rates of bruising cause shoppers to reject edible goods, creating high "artificial" waste potential.',
    includedProducts: ['Fruit', 'Vegetables', 'Tomatoes', 'Bananas', 'Apples', 'Potatoes']
  },
  'Alternatives': {
    R_i: 0.30,
    marketLiquidity: 'Moderate',
    justification: 'Niche Demand: Lower turnover than dairy increases the risk of expiration before sale, raising the recovery value.',
    includedProducts: ['Tofu', 'Soy Milk', 'Plant-based proteins']
  },
  'Pantry/Grains': {
    R_i: 0.08,
    marketLiquidity: 'Very High',
    justification: 'High Stability: Long shelf life + universal utility = almost zero risk of waste. Startup intervention is mostly displacement.',
    includedProducts: ['Rice', 'Flour', 'Pasta', 'Wheat']
  },
  'Snacks': {
    R_i: 0.12,
    marketLiquidity: 'Very High',
    justification: 'High Liquidity: Non-perishables allow suppliers months to liquidate stock. Rarely "doomed" to landfill.',
    includedProducts: ['Chocolate', 'Nuts', 'Chips', 'Cookies']
  },
  'Drinks': {
    R_i: 0.10,
    marketLiquidity: 'Very High',
    justification: 'Value Retention: Inventory retains value over time. Buying here has minimal impact on the supplier\'s waste stream.',
    includedProducts: ['Coffee', 'Beer', 'Wine', 'Soft drinks']
  },
  'Non-Food': {
    R_i: 0.02,
    marketLiquidity: 'Very High',
    justification: 'Indestructible: These goods do not expire. The probability that the startup saved them from a landfill is negligible.',
    includedProducts: ['Plastics', 'Paper', 'Cardboard', 'HDPE', 'PET']
  },
  // Combined categories
  'Snacks/Drinks': {
    R_i: 0.11,
    marketLiquidity: 'Very High',
    justification: 'Combined: Average of Snacks (0.12) and Drinks (0.10)',
    includedProducts: ['Snacks', 'Drinks']
  },
  'Baked Goods': {
    R_i: 0.35,
    marketLiquidity: 'Moderate',
    justification: 'Short shelf-life perishable: Similar to produce but with some brand loyalty',
    includedProducts: ['Bread', 'Pastries', 'Cakes']
  },
};

/**
 * Get diversion rate for a category
 * Falls back to moderate default if category not found
 */
export function getDiversionRate(category: string): number {
  return DIVERSION_RATES[category]?.R_i || 0.25; // Default to moderate 25%
}

/**
 * Get full diversion rate information
 */
export function getDiversionRateInfo(category: string): DiversionRateInfo {
  return DIVERSION_RATES[category] || {
    R_i: 0.25,
    marketLiquidity: 'Moderate',
    justification: 'Default: Moderate market liquidity',
    includedProducts: []
  };
}
