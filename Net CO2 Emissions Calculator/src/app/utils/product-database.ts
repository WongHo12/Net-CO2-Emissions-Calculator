/**
 * Green Solvency Product Database (v5.0 Enterprise) - IMMC 2026 Winter Regional
 * 
 * Professional ledger system with auto-refrigeration inference.
 * Emission factors are in kg CO2e per kg of product (LCA basis).
 * Auto-Ref Logic: Categories [Meat, Seafood, Dairy, Produce, Drinks] → TRUE
 */

export interface ProductData {
  name: string;
  category: string;
  emissionFactor: number;
  foodType: 'Food' | 'Non-Food';
  refrigerated: boolean; // Auto-inferred from category
}

/**
 * Auto-refrigeration inference based on category
 */
function inferRefrigeration(category: string, name: string): boolean {
  const refrigeratedCategories = ['Meat & Seafood', 'Dairy & Plant-Based', 'Produce', 'Drinks'];
  
  // Special exceptions for specific products
  const exceptions: Record<string, boolean> = {
    'Spirits': false,
    'Water (Bottled)': false,
  };
  
  if (exceptions[name] !== undefined) {
    return exceptions[name];
  }
  
  return refrigeratedCategories.includes(category);
}

export const PRODUCT_DATABASE: ProductData[] = [
  // [CATEGORY: MEAT & SEAFOOD] - Auto-Ref: TRUE
  { name: 'Beef (Beef Herd)', category: 'Meat & Seafood', emissionFactor: 99.48, foodType: 'Food', refrigerated: true },
  { name: 'Beef (Dairy Herd)', category: 'Meat & Seafood', emissionFactor: 33.30, foodType: 'Food', refrigerated: true },
  { name: 'Lamb / Mutton', category: 'Meat & Seafood', emissionFactor: 39.72, foodType: 'Food', refrigerated: true },
  { name: 'Pork', category: 'Meat & Seafood', emissionFactor: 12.31, foodType: 'Food', refrigerated: true },
  { name: 'Chicken', category: 'Meat & Seafood', emissionFactor: 9.87, foodType: 'Food', refrigerated: true },
  { name: 'Salmon (Farmed)', category: 'Meat & Seafood', emissionFactor: 11.90, foodType: 'Food', refrigerated: true },
  { name: 'Shrimp', category: 'Meat & Seafood', emissionFactor: 26.87, foodType: 'Food', refrigerated: true },
  { name: 'Tuna', category: 'Meat & Seafood', emissionFactor: 6.10, foodType: 'Food', refrigerated: true },

  // [CATEGORY: DAIRY & PLANT-BASED] - Auto-Ref: TRUE
  { name: 'Butter', category: 'Dairy & Plant-Based', emissionFactor: 11.92, foodType: 'Food', refrigerated: true },
  { name: 'Cheese (Cheddar)', category: 'Dairy & Plant-Based', emissionFactor: 23.88, foodType: 'Food', refrigerated: true },
  { name: 'Cheese (Mozzarella)', category: 'Dairy & Plant-Based', emissionFactor: 14.30, foodType: 'Food', refrigerated: true },
  { name: 'Milk (Cow)', category: 'Dairy & Plant-Based', emissionFactor: 3.15, foodType: 'Food', refrigerated: true },
  { name: 'Yogurt', category: 'Dairy & Plant-Based', emissionFactor: 2.62, foodType: 'Food', refrigerated: true },
  { name: 'Soy Milk', category: 'Dairy & Plant-Based', emissionFactor: 0.98, foodType: 'Food', refrigerated: true },
  { name: 'Oat Milk', category: 'Dairy & Plant-Based', emissionFactor: 0.90, foodType: 'Food', refrigerated: true },
  { name: 'Tofu', category: 'Dairy & Plant-Based', emissionFactor: 3.16, foodType: 'Food', refrigerated: true },

  // [CATEGORY: PRODUCE] - Auto-Ref: TRUE
  { name: 'Tomato', category: 'Produce', emissionFactor: 2.09, foodType: 'Food', refrigerated: true },
  { name: 'Potato', category: 'Produce', emissionFactor: 0.46, foodType: 'Food', refrigerated: true },
  { name: 'Onion', category: 'Produce', emissionFactor: 0.50, foodType: 'Food', refrigerated: true },
  { name: 'Lettuce', category: 'Produce', emissionFactor: 0.70, foodType: 'Food', refrigerated: true },
  { name: 'Mushroom', category: 'Produce', emissionFactor: 1.40, foodType: 'Food', refrigerated: true },
  { name: 'Avocado', category: 'Produce', emissionFactor: 1.30, foodType: 'Food', refrigerated: true },
  { name: 'Apple', category: 'Produce', emissionFactor: 0.43, foodType: 'Food', refrigerated: true },
  { name: 'Banana', category: 'Produce', emissionFactor: 0.86, foodType: 'Food', refrigerated: true },
  { name: 'Orange', category: 'Produce', emissionFactor: 0.39, foodType: 'Food', refrigerated: true },

  // [CATEGORY: DRY GOODS] - Auto-Ref: FALSE
  { name: 'Rice (White)', category: 'Dry Goods', emissionFactor: 4.45, foodType: 'Food', refrigerated: false },
  { name: 'Pasta', category: 'Dry Goods', emissionFactor: 1.24, foodType: 'Food', refrigerated: false },
  { name: 'Bread', category: 'Dry Goods', emissionFactor: 0.85, foodType: 'Food', refrigerated: false },
  { name: 'Chocolate (Dark)', category: 'Dry Goods', emissionFactor: 46.65, foodType: 'Food', refrigerated: false },
  { name: 'Coffee', category: 'Dry Goods', emissionFactor: 28.53, foodType: 'Food', refrigerated: false },
  { name: 'Sugar', category: 'Dry Goods', emissionFactor: 3.20, foodType: 'Food', refrigerated: false },
  
  // [CATEGORY: MATERIALS] - Auto-Ref: FALSE
  { name: 'Plastic (PET)', category: 'Materials', emissionFactor: 2.45, foodType: 'Non-Food', refrigerated: false },
  { name: 'Cotton', category: 'Materials', emissionFactor: 5.50, foodType: 'Non-Food', refrigerated: false },

  // [CATEGORY: DRINKS] - Auto-Ref: TRUE (with exceptions)
  { name: 'Beer', category: 'Drinks', emissionFactor: 1.10, foodType: 'Food', refrigerated: true },
  { name: 'Wine', category: 'Drinks', emissionFactor: 1.79, foodType: 'Food', refrigerated: true },
  { name: 'Spirits', category: 'Drinks', emissionFactor: 3.50, foodType: 'Food', refrigerated: false },
  { name: 'Water (Bottled)', category: 'Drinks', emissionFactor: 0.20, foodType: 'Food', refrigerated: false },
];

export interface SupplierConfig {
  id: string;
  label: string;
  mode_type: 'vehicle_trips' | 'freight_mass';
  mode_factor: number;
  distance_km: number;
  mode_name: 'van' | 'truck' | 'sea' | 'air';
}

export const EF_CONSTANTS = {
  van: 0.245,      // kg CO2e/km (vehicle trip)
  truck: 0.806,    // kg CO2e/km (vehicle trip)
  sea: 0.053,      // kg CO2e/tkm (freight mass)
  air: 0.744       // kg CO2e/tkm (freight mass)
};

export const SUPPLIER_PROFILES: Record<string, SupplierConfig[]> = {
  "Beef (Beef Herd)": [
    { id: "beef_local_01", label: "Local Farm (Yuen Long)", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 45, mode_name: "van" },
    { id: "beef_import_br", label: "Brazil Import (Frozen)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 11000, mode_name: "sea" },
    { id: "beef_reg_gd", label: "Guangdong Hub (Truck)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.truck, distance_km: 180, mode_name: "truck" },
    { id: "beef_import_aus", label: "Australian Premium (Air)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.air, distance_km: 7200, mode_name: "air" }
  ],
  "Beef (Dairy Herd)": [
    { id: "beef_local_01", label: "Local Farm (Yuen Long)", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 45, mode_name: "van" },
    { id: "beef_import_br", label: "Brazil Import (Frozen)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 11000, mode_name: "sea" },
  ],
  "Pork": [
    { id: "pork_local_01", label: "Local Farm (New Territories)", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 40, mode_name: "van" },
    { id: "pork_mainland_01", label: "Mainland China (Truck)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.truck, distance_km: 250, mode_name: "truck" },
    { id: "pork_import_es", label: "Spain Import (Frozen)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 10500, mode_name: "sea" }
  ],
  "Chicken": [
    { id: "chicken_local_01", label: "Local Farm (Tai Po)", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 35, mode_name: "van" },
    { id: "chicken_reg_01", label: "Shenzhen Supplier (Truck)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.truck, distance_km: 120, mode_name: "truck" },
    { id: "chicken_import_br", label: "Brazil Frozen (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 11000, mode_name: "sea" }
  ],
  "Salmon (Farmed)": [
    { id: "salmon_norway_air", label: "Norway Fresh (Air)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.air, distance_km: 8500, mode_name: "air" },
    { id: "salmon_chile_sea", label: "Chile Frozen (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 16000, mode_name: "sea" }
  ],
  "Cheese (Cheddar)": [
    { id: "cheese_local_01", label: "Hong Kong Dairy", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 25, mode_name: "van" },
    { id: "cheese_aus_01", label: "Australia Import (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 7400, mode_name: "sea" },
    { id: "cheese_fr_01", label: "French Cheese (Air)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.air, distance_km: 9600, mode_name: "air" },
    { id: "cheese_uk_sea", label: "UK Cheddar (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 9600, mode_name: "sea" }
  ],
  "Rice (White)": [
    { id: "rice_thai", label: "Thai Hom Mali (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 1700, mode_name: "sea" },
    { id: "rice_local", label: "Local Hong Kong Supplier", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 30, mode_name: "van" },
    { id: "rice_viet", label: "Vietnam Jasmine (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 1300, mode_name: "sea" },
    { id: "rice_jp", label: "Japan Sushi Rice (Air)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.air, distance_km: 2900, mode_name: "air" }
  ],
  "Bread": [
    { id: "bread_local_01", label: "Local Bakery Loop", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 15, mode_name: "van" },
    { id: "bread_reg_02", label: "Guangzhou Bakery", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.truck, distance_km: 140, mode_name: "truck" }
  ],
  "Beer": [
    { id: "bev_local_01", label: "Local Distributor", mode_type: "vehicle_trips", mode_factor: EF_CONSTANTS.van, distance_km: 20, mode_name: "van" },
    { id: "bev_thai_01", label: "Thai Beverage Corp (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 2300, mode_name: "sea" },
    { id: "bev_eu_sea", label: "European Import (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 9000, mode_name: "sea" }
  ],
  "Coffee": [
    { id: "coffee_colombia", label: "Colombia (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 15000, mode_name: "sea" },
    { id: "coffee_ethiopia", label: "Ethiopia (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 8000, mode_name: "sea" },
    { id: "coffee_indonesia", label: "Indonesia (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 3200, mode_name: "sea" }
  ],
  "Chocolate (Dark)": [
    { id: "choc_swiss_air", label: "Swiss Premium (Air)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.air, distance_km: 9500, mode_name: "air" },
    { id: "choc_belgian_sea", label: "Belgian Bulk (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 9600, mode_name: "sea" }
  ],
  "Avocado": [
    { id: "avo_mex_sea", label: "Mexico (Sea)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.sea, distance_km: 14000, mode_name: "sea" },
    { id: "avo_aus_air", label: "Australia (Air)", mode_type: "freight_mass", mode_factor: EF_CONSTANTS.air, distance_km: 7200, mode_name: "air" }
  ]
};

/**
 * Search for products by partial name match
 */
export function searchProducts(query: string): ProductData[] {
  if (!query.trim()) {
    return [];
  }

  const lowerQuery = query.toLowerCase().trim();
  
  return PRODUCT_DATABASE.filter(product => 
    product.name.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Get exact product by name
 */
export function getProductByName(name: string): ProductData | undefined {
  return PRODUCT_DATABASE.find(
    product => product.name.toLowerCase() === name.toLowerCase()
  );
}

/**
 * Get all products in a category
 */
export function getProductsByCategory(category: string): ProductData[] {
  return PRODUCT_DATABASE.filter(product => product.category === category);
}

/**
 * Get all unique categories
 */
export function getCategories(): string[] {
  const categories = new Set(PRODUCT_DATABASE.map(p => p.category));
  return Array.from(categories);
}