/**
 * Green Solvency Supply Chain Intelligence (v5.0)
 * Enterprise-Grade Supplier Database
 * 
 * This module contains hardcoded supplier profiles with real logistics data
 * including specific locations, distances, transport modes, and specialties.
 */

import { EF_CONSTANTS } from './product-database';

export type TransportModeType = 'van' | 'truck' | 'sea' | 'air';
export type RegionType = 'local' | 'asia' | 'international';
export type RefrigerationType = 'ambient' | 'refrigerated' | 'frozen';

export interface SupplierIntelligence {
  id: string;
  name: string;
  location: {
    city: string;
    country: string;
    countryCode: string;
  };
  distance_km: number;
  transport: {
    mode: TransportModeType;
    icon: string;
    refrigeration: RefrigerationType;
    emissionFactor: number;
    modeType: 'vehicle_trips' | 'freight_mass';
  };
  region: RegionType;
  specialty: string[];
  carbonImpact: 'low' | 'medium' | 'high' | 'very-high';
  description: string;
}

/**
 * THE SUPPLIER DATABASE - 6 Enterprise-Grade Profiles
 */
export const SUPPLIER_DATABASE: SupplierIntelligence[] = [
  // ========== ASIA REGION - Low Carbon ==========
  {
    id: 'SUP-01',
    name: 'Pearl River Organics',
    location: {
      city: 'Guangdong',
      country: 'China',
      countryCode: 'CN'
    },
    distance_km: 120,
    transport: {
      mode: 'van',
      icon: '🚛',
      refrigeration: 'ambient',
      emissionFactor: EF_CONSTANTS.van,
      modeType: 'vehicle_trips'
    },
    region: 'asia',
    specialty: ['Vegetables', 'Rice', 'Tofu', 'Produce'],
    carbonImpact: 'low',
    description: 'Regional organic supplier specializing in fresh produce and plant-based products'
  },
  {
    id: 'SUP-02',
    name: 'Kowloon Dairy Ltd',
    location: {
      city: 'New Territories',
      country: 'Hong Kong',
      countryCode: 'HK'
    },
    distance_km: 35,
    transport: {
      mode: 'van',
      icon: '🚛',
      refrigeration: 'refrigerated',
      emissionFactor: EF_CONSTANTS.van,
      modeType: 'vehicle_trips'
    },
    region: 'local',
    specialty: ['Milk', 'Fresh Yogurt', 'Eggs', 'Dairy Products'],
    carbonImpact: 'low',
    description: 'Local dairy farm with refrigerated transport for fresh dairy products'
  },
  {
    id: 'SUP-03',
    name: 'Thai Harvest Co.',
    location: {
      city: 'Bangkok',
      country: 'Thailand',
      countryCode: 'TH'
    },
    distance_km: 1730,
    transport: {
      mode: 'sea',
      icon: '🚢',
      refrigeration: 'ambient',
      emissionFactor: EF_CONSTANTS.sea,
      modeType: 'freight_mass'
    },
    region: 'asia',
    specialty: ['Rice', 'Coconuts', 'Spices', 'Tropical Fruit'],
    carbonImpact: 'low',
    description: 'Thai agricultural exporter with sea freight for bulk commodities'
  },
  
  // ========== EUROPE/AMERICAS - High Carbon ==========
  {
    id: 'SUP-04',
    name: 'Nordic Catch',
    location: {
      city: 'Oslo',
      country: 'Norway',
      countryCode: 'NO'
    },
    distance_km: 8600,
    transport: {
      mode: 'air',
      icon: '✈️',
      refrigeration: 'refrigerated',
      emissionFactor: EF_CONSTANTS.air,
      modeType: 'freight_mass'
    },
    region: 'international',
    specialty: ['Salmon', 'Cod', 'Fresh Seafood'],
    carbonImpact: 'very-high',
    description: 'Premium Norwegian seafood with air freight for freshness'
  },
  {
    id: 'SUP-05',
    name: 'Alpine Cheese Reserve',
    location: {
      city: 'Bern',
      country: 'Switzerland',
      countryCode: 'CH'
    },
    distance_km: 9300,
    transport: {
      mode: 'air',
      icon: '✈️',
      refrigeration: 'refrigerated',
      emissionFactor: EF_CONSTANTS.air,
      modeType: 'freight_mass'
    },
    region: 'international',
    specialty: ['Hard Cheese', 'Chocolate', 'Premium Dairy'],
    carbonImpact: 'very-high',
    description: 'Swiss specialty foods with express air freight'
  },
  {
    id: 'SUP-06',
    name: 'US Angus Prime',
    location: {
      city: 'Texas',
      country: 'USA',
      countryCode: 'US'
    },
    distance_km: 12500,
    transport: {
      mode: 'sea',
      icon: '🚢',
      refrigeration: 'frozen',
      emissionFactor: EF_CONSTANTS.sea,
      modeType: 'freight_mass'
    },
    region: 'international',
    specialty: ['Beef', 'Pork', 'Premium Meat'],
    carbonImpact: 'medium',
    description: 'US meat exporter with frozen sea freight'
  }
];

/**
 * Product-to-Supplier Mapping
 * Maps product names/categories to their most likely supplier
 */
export const PRODUCT_SUPPLIER_MAP: Record<string, string> = {
  // Vegetables & Produce -> Pearl River Organics or Kowloon
  'Tomato': 'SUP-01',
  'Potato': 'SUP-01',
  'Onion': 'SUP-01',
  'Carrot': 'SUP-01',
  'Lettuce': 'SUP-01',
  'Spinach': 'SUP-01',
  'Broccoli': 'SUP-01',
  'Cauliflower': 'SUP-01',
  'Mushroom': 'SUP-01',
  'Tofu': 'SUP-01',
  'Tempeh': 'SUP-01',
  
  // Dairy -> Kowloon Dairy Ltd
  'Milk (Cow)': 'SUP-02',
  'Yogurt': 'SUP-02',
  'Butter': 'SUP-02',
  
  // Rice & Asian Products -> Thai Harvest Co.
  'Rice (White)': 'SUP-03',
  'Rice (Brown)': 'SUP-03',
  'Banana': 'SUP-03',
  'Coconut': 'SUP-03',
  
  // Seafood -> Nordic Catch
  'Salmon': 'SUP-04',
  'Fish (Wild Catch)': 'SUP-04',
  
  // Cheese & Chocolate -> Alpine Cheese Reserve
  'Cheese (Cheddar)': 'SUP-05',
  'Cheese (Mozzarella)': 'SUP-05',
  'Cheese (Parmesan)': 'SUP-05',
  'Chocolate (Dark)': 'SUP-05',
  'Chocolate (Milk)': 'SUP-05',
  
  // Meat -> US Angus Prime
  'Beef (Beef Herd)': 'SUP-06',
  'Beef (Dairy Herd)': 'SUP-06',
  'Pork (Pig Meat)': 'SUP-06',
};

/**
 * Get supplier by ID
 */
export function getSupplierById(id: string): SupplierIntelligence | undefined {
  return SUPPLIER_DATABASE.find(s => s.id === id);
}

/**
 * Get supplier by name (case-insensitive)
 */
export function getSupplierByName(name: string): SupplierIntelligence | undefined {
  return SUPPLIER_DATABASE.find(
    s => s.name.toLowerCase() === name.toLowerCase()
  );
}

/**
 * Find best supplier for a product
 */
export function findSupplierForProduct(productName: string): SupplierIntelligence | undefined {
  const supplierId = PRODUCT_SUPPLIER_MAP[productName];
  if (supplierId) {
    return getSupplierById(supplierId);
  }
  
  // Fallback: Search by category match
  const lowerProduct = productName.toLowerCase();
  
  const supplierMatch = SUPPLIER_DATABASE.find(supplier => 
    supplier.specialty.some(spec => 
      lowerProduct.includes(spec.toLowerCase()) || 
      spec.toLowerCase().includes(lowerProduct)
    )
  );
  
  return supplierMatch;
}

/**
 * Calculate transport emission for a product from a supplier
 */
export function calculateTransportEmission(
  supplier: SupplierIntelligence,
  mass_kg: number
): number {
  if (supplier.transport.modeType === 'vehicle_trips') {
    // Vehicle trips: emission per km (not dependent on mass)
    return supplier.transport.emissionFactor * supplier.distance_km;
  } else {
    // Freight mass: emission per tonne-km
    const mass_tonnes = mass_kg / 1000;
    return supplier.transport.emissionFactor * supplier.distance_km * mass_tonnes;
  }
}

/**
 * Get suppliers by region
 */
export function getSuppliersByRegion(region: RegionType): SupplierIntelligence[] {
  return SUPPLIER_DATABASE.filter(s => s.region === region);
}

/**
 * Get suppliers by carbon impact
 */
export function getSuppliersByCarbonImpact(
  impact: 'low' | 'medium' | 'high' | 'very-high'
): SupplierIntelligence[] {
  return SUPPLIER_DATABASE.filter(s => s.carbonImpact === impact);
}

/**
 * Get transport mode icon
 */
export function getTransportIcon(mode: TransportModeType): string {
  const icons: Record<TransportModeType, string> = {
    van: '🚛',
    truck: '🚚',
    sea: '🚢',
    air: '✈️'
  };
  return icons[mode] || '📦';
}

/**
 * Get carbon impact badge color
 */
export function getCarbonImpactColor(impact: string): string {
  const colors: Record<string, string> = {
    'low': 'bg-green-500',
    'medium': 'bg-yellow-500',
    'high': 'bg-orange-500',
    'very-high': 'bg-red-500'
  };
  return colors[impact] || 'bg-gray-500';
}

/**
 * Get region badge color
 */
export function getRegionBadgeColor(region: RegionType): string {
  const colors: Record<RegionType, string> = {
    'local': 'bg-green-600',
    'asia': 'bg-blue-600',
    'international': 'bg-purple-600'
  };
  return colors[region];
}
