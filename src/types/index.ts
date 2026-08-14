export type ShopType = 
  | 'supermarket' 
  | 'convenience' 
  | 'alcohol' 
  | 'beverages' 
  | 'kiosk' 
  | 'tobacco' 
  | 'department_store' 
  | 'general' 
  | 'marketplace' 
  | 'other';

export type MarketTier = 
  | 'hard_discount' 
  | 'supermarket' 
  | 'hypermarket' 
  | 'convenience_kiosk' 
  | 'liquor_specialty' 
  | 'upscale_grocery';

export interface BeerPricingInfo {
  currency: string;
  currencyCode: string;
  symbol: string;
  estimatedCan05L: number;
  estimated6Pack: number;
  estimatedCraftBottle: number;
  priceTier: 1 | 2 | 3 | 4; // 1 = $ (hard discount), 2 = $$ (supermarket), 3 = $$$ (convenience/kiosk), 4 = $$$$ (specialty/craft)
  priceCategory: 'ultra_cheap' | 'budget' | 'standard' | 'premium_convenience';
  coldBeerProbability: 'high' | 'medium' | 'low';
  varietyRating: 'basic' | 'good' | 'extensive' | 'craft_specialist';
  savingsComparedToKioskPct: number;
  featuredDealBadge?: string;
  priceTierDisplay: string;
}

export interface OpenStatusInfo {
  status: 'OPEN' | 'CLOSED' | 'UNKNOWN';
  displayText: string;
  closingTime?: string;
  is24_7: boolean;
  scheduleSummary?: string;
}

export interface Place {
  id: number | string;
  osmType: 'node' | 'way' | 'relation';
  lat: number;
  lon: number;
  name: string;
  brand?: string;
  operator?: string;
  address?: string;
  street?: string;
  housenumber?: string;
  city?: string;
  shopType: ShopType;
  marketTier: MarketTier;
  pricing: BeerPricingInfo;
  openInfo: OpenStatusInfo;
  openingHoursRaw?: string;
  distance: number; // in meters (great circle or road)
  effectiveScore: number; // Effective score balancing distance and savings
  walkingDurationMin: number;
  cyclingDurationMin: number;
  drivingDurationMin: number;
  wheelchair?: string;
  website?: string;
  phone?: string;
}

export interface RouteStep {
  instruction: string;
  distance: number;
  duration: number;
  name: string;
  maneuver?: {
    type: string;
    modifier?: string;
  };
}

export interface RouteInfo {
  coordinates: [number, number][]; // [lat, lng] for leaflet
  distanceMeters: number;
  durationSeconds: number;
  durationMinutes: number;
  mode: 'foot' | 'bike' | 'car';
  steps: RouteStep[];
}

export type SortOption = 'effective' | 'cheapest' | 'distance' | 'open';
export type FilterTierOption = 'all' | 'discount' | 'supermarket' | 'kiosk' | 'liquor';

export interface FilterState {
  searchQuery: string;
  openNowOnly: boolean;
  maxWalkMinutes: number | null; // null = any
  tierFilter: FilterTierOption;
  sortBy: SortOption;
  excludeGasStations: boolean;
  coldBeerOnly: boolean;
}

export interface GeoLocationState {
  coords: {
    lat: number;
    lng: number;
  } | null;
  accuracy?: number;
  heading?: number | null;
  speed?: number | null;
  countryCode?: string;
  countryName?: string;
  cityName?: string;
  isLoading: boolean;
  error?: string | null;
}
