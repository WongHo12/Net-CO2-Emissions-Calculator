/**
 * Psychometric Parameters Table (Table 1 from IMMC 2026)
 * Category-specific parameters for sales probability modeling
 */

export interface PsychometricParams {
  β: number; // Price sensitivity (steepness of adoption curve)
  k: number; // Threshold discount (psychological tipping point at 50% probability)
  description: string;
}

/**
 * Table 1: Psychometric Parameters by Category
 * Derived from Section 2.1 and example calculations in Section 3.2.1
 */
export const PSYCHOMETRIC_PARAMETERS: Record<string, PsychometricParams> = {
  'Meat': {
    β: 10,
    k: 0.55,
    description: 'High-value protein: Decisive market, moderate threshold'
  },
  'Seafood': {
    β: 11,
    k: 0.58,
    description: 'Premium perishable: Sharp adoption, higher threshold for spoilage risk'
  },
  'Dairy & Eggs': {
    β: 12,
    k: 0.60,
    description: 'High-risk perishable: Very decisive, requires deeper discount (from spec: 0.769 @ 70%)'
  },
  'Produce': {
    β: 8,
    k: 0.50,
    description: 'Visual quality sensitive: Moderate sensitivity, lower threshold'
  },
  'Alternatives': {
    β: 9,
    k: 0.52,
    description: 'Niche products: Moderate-high sensitivity'
  },
  'Pantry/Grains': {
    β: 6,
    k: 0.45,
    description: 'Stable goods: Gradual adoption, low threshold'
  },
  'Snacks': {
    β: 7,
    k: 0.48,
    description: 'Low-value non-perishable: Gradual response (from spec: 0.924 @ 70%)'
  },
  'Drinks': {
    β: 7,
    k: 0.47,
    description: 'Stable beverages: Similar to snacks'
  },
  'Non-Food': {
    β: 8,
    k: 0.50,
    description: 'Indestructible goods: Moderate sensitivity (from spec: 0.916 @ 70%)'
  },
  // Combined categories
  'Snacks/Drinks': {
    β: 7,
    k: 0.475,
    description: 'Combined category: Average of Snacks and Drinks'
  },
  'Baked Goods': {
    β: 9,
    k: 0.53,
    description: 'Perishable bakery: Higher threshold (from spec: 0.880 @ 70%)'
  },
};

/**
 * Get psychometric parameters for a category
 * Falls back to moderate defaults if category not found
 */
export function getPsychometricParams(category: string): PsychometricParams {
  return PSYCHOMETRIC_PARAMETERS[category] || {
    β: 8,
    k: 0.50,
    description: 'Default: Moderate sensitivity and threshold'
  };
}

/**
 * Calculate sales probability using category-specific psychometric parameters
 * Formula: P_sold = 1 / (1 + e^(-β_i * (k_max - k_i)))
 * 
 * @param category - Product category
 * @param k_max - Maximum discount offered (0-1, e.g., 0.70 for 70%)
 * @returns Sales probability (0-1)
 */
export function calculateSalesProbability(category: string, k_max: number): number {
  const params = getPsychometricParams(category);
  const exponent = -params.β * (k_max - params.k);
  return 1 / (1 + Math.exp(exponent));
}

/**
 * Validation: Test against known values from Section 3.2.1
 */
export function validatePsychometricModel(): {
  category: string;
  expected: number;
  calculated: number;
  error: number;
}[] {
  const tests = [
    { category: 'Dairy & Eggs', k_max: 0.70, expected: 0.769 },
    { category: 'Snacks', k_max: 0.70, expected: 0.924 },
    { category: 'Baked Goods', k_max: 0.70, expected: 0.880 },
    { category: 'Non-Food', k_max: 0.70, expected: 0.916 },
  ];

  return tests.map(test => {
    const calculated = calculateSalesProbability(test.category, test.k_max);
    return {
      category: test.category,
      expected: test.expected,
      calculated,
      error: Math.abs(calculated - test.expected)
    };
  });
}
