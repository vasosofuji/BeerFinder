import type { BeerPricingInfo, MarketTier, ShopType } from '../types';

export interface CountryPricingIndex {
  code: string;
  name: string;
  currency: string;
  currencyCode: string;
  symbol: string;
  baseDiscounterPrice: number; // Single 0.5L standard lager
  baseSupermarketPrice: number;
  baseConveniencePrice: number;
  baseSpecialtyPrice: number;
}

// Calibrated country baseline indices for accurate local beer economics
const COUNTRY_PRICING_TABLE: Record<string, CountryPricingIndex> = {
  MK: {
    code: 'MK',
    name: 'North Macedonia',
    currency: 'ден',
    currencyCode: 'MKD',
    symbol: 'ден',
    baseDiscounterPrice: 48,
    baseSupermarketPrice: 65,
    baseConveniencePrice: 90,
    baseSpecialtyPrice: 120,
  },
  DE: {
    code: 'DE',
    name: 'Germany',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.65,
    baseSupermarketPrice: 1.10,
    baseConveniencePrice: 2.10,
    baseSpecialtyPrice: 2.75,
  },
  AT: {
    code: 'AT',
    name: 'Austria',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.75,
    baseSupermarketPrice: 1.25,
    baseConveniencePrice: 2.30,
    baseSpecialtyPrice: 2.90,
  },
  US: {
    code: 'US',
    name: 'United States',
    currency: '$',
    currencyCode: 'USD',
    symbol: '$',
    baseDiscounterPrice: 1.49,
    baseSupermarketPrice: 2.19,
    baseConveniencePrice: 3.49,
    baseSpecialtyPrice: 4.49,
  },
  GB: {
    code: 'GB',
    name: 'United Kingdom',
    currency: '£',
    currencyCode: 'GBP',
    symbol: '£',
    baseDiscounterPrice: 1.15,
    baseSupermarketPrice: 1.65,
    baseConveniencePrice: 2.60,
    baseSpecialtyPrice: 3.50,
  },
  PL: {
    code: 'PL',
    name: 'Poland',
    currency: 'zł',
    currencyCode: 'PLN',
    symbol: 'zł',
    baseDiscounterPrice: 3.40,
    baseSupermarketPrice: 4.50,
    baseConveniencePrice: 6.80,
    baseSpecialtyPrice: 9.50,
  },
  CZ: {
    code: 'CZ',
    name: 'Czech Republic',
    currency: 'Kč',
    currencyCode: 'CZK',
    symbol: 'Kč',
    baseDiscounterPrice: 16,
    baseSupermarketPrice: 24,
    baseConveniencePrice: 38,
    baseSpecialtyPrice: 55,
  },
  RS: {
    code: 'RS',
    name: 'Serbia',
    currency: 'дин',
    currencyCode: 'RSD',
    symbol: 'дин',
    baseDiscounterPrice: 75,
    baseSupermarketPrice: 105,
    baseConveniencePrice: 145,
    baseSpecialtyPrice: 210,
  },
  BG: {
    code: 'BG',
    name: 'Bulgaria',
    currency: 'лв',
    currencyCode: 'BGN',
    symbol: 'лв',
    baseDiscounterPrice: 1.40,
    baseSupermarketPrice: 1.95,
    baseConveniencePrice: 2.80,
    baseSpecialtyPrice: 3.90,
  },
  GR: {
    code: 'GR',
    name: 'Greece',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.85,
    baseSupermarketPrice: 1.40,
    baseConveniencePrice: 2.20,
    baseSpecialtyPrice: 3.10,
  },
  ES: {
    code: 'ES',
    name: 'Spain',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.55,
    baseSupermarketPrice: 0.95,
    baseConveniencePrice: 1.80,
    baseSpecialtyPrice: 2.50,
  },
  IT: {
    code: 'IT',
    name: 'Italy',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.70,
    baseSupermarketPrice: 1.20,
    baseConveniencePrice: 2.20,
    baseSpecialtyPrice: 3.00,
  },
  FR: {
    code: 'FR',
    name: 'France',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.85,
    baseSupermarketPrice: 1.45,
    baseConveniencePrice: 2.50,
    baseSpecialtyPrice: 3.60,
  },
  NL: {
    code: 'NL',
    name: 'Netherlands',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.75,
    baseSupermarketPrice: 1.30,
    baseConveniencePrice: 2.40,
    baseSpecialtyPrice: 3.40,
  },
  HR: {
    code: 'HR',
    name: 'Croatia',
    currency: '€',
    currencyCode: 'EUR',
    symbol: '€',
    baseDiscounterPrice: 0.95,
    baseSupermarketPrice: 1.45,
    baseConveniencePrice: 2.30,
    baseSpecialtyPrice: 3.20,
  },
  CA: {
    code: 'CA',
    name: 'Canada',
    currency: 'CA$',
    currencyCode: 'CAD',
    symbol: '$',
    baseDiscounterPrice: 2.10,
    baseSupermarketPrice: 2.85,
    baseConveniencePrice: 4.10,
    baseSpecialtyPrice: 5.20,
  },
  AU: {
    code: 'AU',
    name: 'Australia',
    currency: 'A$',
    currencyCode: 'AUD',
    symbol: '$',
    baseDiscounterPrice: 2.40,
    baseSupermarketPrice: 3.50,
    baseConveniencePrice: 5.20,
    baseSpecialtyPrice: 6.80,
  },
};

// Default fallback (EUR / Global metric)
const DEFAULT_PRICING_INDEX: CountryPricingIndex = {
  code: 'GLOBAL',
  name: 'International',
  currency: '€',
  currencyCode: 'EUR',
  symbol: '€',
  baseDiscounterPrice: 0.79,
  baseSupermarketPrice: 1.35,
  baseConveniencePrice: 2.40,
  baseSpecialtyPrice: 3.20,
};

// Brand dictionary for ultra-accurate classification
const HARD_DISCOUNTERS = [
  'lidl', 'aldi', 'aldi süd', 'aldi nord', 'penny', 'penny markt', 'netto', 'netto marken-discount',
  'biedronka', 'hofer', 'mere', 'eurospin', 'dia', 'leader price', 'costco', 'winco', 'grocery outlet',
  'kam', 'кам', 'stokmak', 'стокмак', 'kipper', 'кипер', 'dino', 'aman', 'ts market', 'action', 'norma'
];

const HYPERMARKETS = [
  'kaufland', 'carrefour', 'auchan', 'real', 'walmart', 'meijer', 'intermarché', 'e.leclerc', 'cora',
  'target', 'tesco extra', 'asda supercentre', 'hipercor', 'vero jumbo'
];

const STANDARD_SUPERMARKETS = [
  'rewe', 'edeka', 'tesco', 'asda', 'sainsbury', "sainsbury's", 'morrisons', 'mercadona', 'albert heijn',
  'jumbo', 'spar', 'interspar', 'eurospar', 'coop', 'migros', 'kroger', 'safeway', 'publix', 'heb',
  'tinex', 'тинекс', 'vero', 'веро', 'ramstore', 'рамстор', 'maxi', 'макси', 'idea', 'идеа', 'roda', 'рода',
  'voli', 'franca', 'cba', 'billa', 'konsum', 'tegelse', 'conad', 'esselunga', 'pam', 'supercor',
  'pingo doce', 'continente', 'albert', 'billa plus'
];

const UPSCALE_GROCERY = [
  'whole foods', 'waitrose', 'monoprix', 'marks & spencer', 'm&s', 'trader joe', "trader joe's",
  'dean & deluca', 'marche', 'bio company', 'alnatura', 'denn\'s'
];

const CONVENIENCE_CHAINS = [
  '7-eleven', '7 eleven', 'seven eleven', 'oxxo', 'circle k', 'familymart', 'family mart', 'lawson',
  'wawa', 'sheetz', 'spar express', 'rewe to go', 'edeka express', 'coop pronto', 'zabka', 'żabka',
  'moj kiosk', 'штампа', 'relay', 'pressbyrån', 'narvesen', 'r-kioski', 'valora', 'k k kiosk',
  'tobacconist', 'tabak', 'trafika', 'трафика', 'ducan', 'дуќан', 'granap', 'гранап'
];

/**
 * Detect country code from coordinates (bounding boxes & heuristic detection)
 */
export function detectCountryFromCoords(lat: number, lon: number): CountryPricingIndex {
  // North Macedonia: ~40.8 to 42.4 N, 20.4 to 23.1 E
  if (lat >= 40.8 && lat <= 42.45 && lon >= 20.4 && lon <= 23.1) {
    return COUNTRY_PRICING_TABLE.MK;
  }
  // Germany: ~47.2 to 55.1 N, 5.8 to 15.1 E
  if (lat >= 47.2 && lat <= 55.1 && lon >= 5.8 && lon <= 15.1) {
    return COUNTRY_PRICING_TABLE.DE;
  }
  // Austria: ~46.3 to 49.1 N, 9.5 to 17.2 E
  if (lat >= 46.3 && lat <= 49.1 && lon >= 9.5 && lon <= 17.2) {
    return COUNTRY_PRICING_TABLE.AT;
  }
  // United Kingdom: ~49.8 to 60.9 N, -8.6 to 1.8 E
  if (lat >= 49.8 && lat <= 60.9 && lon >= -8.6 && lon <= 1.8) {
    return COUNTRY_PRICING_TABLE.GB;
  }
  // Poland: ~49.0 to 54.9 N, 14.1 to 24.2 E
  if (lat >= 49.0 && lat <= 54.9 && lon >= 14.1 && lon <= 24.2) {
    return COUNTRY_PRICING_TABLE.PL;
  }
  // Czech Republic: ~48.5 to 51.1 N, 12.0 to 18.9 E
  if (lat >= 48.5 && lat <= 51.1 && lon >= 12.0 && lon <= 18.9) {
    return COUNTRY_PRICING_TABLE.CZ;
  }
  // Serbia: ~42.2 to 46.2 N, 18.8 to 23.0 E
  if (lat >= 42.2 && lat <= 46.2 && lon >= 18.8 && lon <= 23.0) {
    return COUNTRY_PRICING_TABLE.RS;
  }
  // Bulgaria: ~41.2 to 44.3 N, 22.3 to 28.7 E
  if (lat >= 41.2 && lat <= 44.3 && lon >= 22.3 && lon <= 28.7) {
    return COUNTRY_PRICING_TABLE.BG;
  }
  // Greece: ~34.8 to 41.8 N, 19.3 to 29.7 E
  if (lat >= 34.8 && lat <= 41.8 && lon >= 19.3 && lon <= 29.7) {
    return COUNTRY_PRICING_TABLE.GR;
  }
  // Spain: ~35.9 to 43.8 N, -9.4 to 4.4 E
  if (lat >= 35.9 && lat <= 43.8 && lon >= -9.4 && lon <= 4.4) {
    return COUNTRY_PRICING_TABLE.ES;
  }
  // Italy: ~36.6 to 47.1 N, 6.6 to 18.6 E
  if (lat >= 36.6 && lat <= 47.1 && lon >= 6.6 && lon <= 18.6) {
    return COUNTRY_PRICING_TABLE.IT;
  }
  // France: ~41.3 to 51.1 N, -5.2 to 9.6 E
  if (lat >= 41.3 && lat <= 51.1 && lon >= -5.2 && lon <= 9.6) {
    return COUNTRY_PRICING_TABLE.FR;
  }
  // Netherlands: ~50.7 to 53.6 N, 3.3 to 7.3 E
  if (lat >= 50.7 && lat <= 53.6 && lon >= 3.3 && lon <= 7.3) {
    return COUNTRY_PRICING_TABLE.NL;
  }
  // Croatia: ~42.3 to 46.6 N, 13.4 to 19.5 E
  if (lat >= 42.3 && lat <= 46.6 && lon >= 13.4 && lon <= 19.5) {
    return COUNTRY_PRICING_TABLE.HR;
  }
  // USA: ~24.5 to 49.4 N, -125.0 to -66.9 E
  if (lat >= 24.5 && lat <= 49.4 && lon >= -125.0 && lon <= -66.9) {
    return COUNTRY_PRICING_TABLE.US;
  }
  // Canada: ~41.7 to 83.1 N, -141.0 to -52.6 E
  if (lat >= 41.7 && lat <= 83.1 && lon >= -141.0 && lon <= -52.6) {
    return COUNTRY_PRICING_TABLE.CA;
  }
  // Australia: ~-43.7 to -10.0 S, 113.0 to 154.0 E
  if (lat >= -43.7 && lat <= -10.0 && lon >= 113.0 && lon <= 154.0) {
    return COUNTRY_PRICING_TABLE.AU;
  }

  return DEFAULT_PRICING_INDEX;
}

/**
 * Determine Market Tier accurately from name, brand, and OSM shop type
 */
export function categorizeMarket(
  name: string,
  brand: string | undefined,
  shopType: ShopType,
  operator?: string
): { tier: MarketTier; matchedBrand?: string } {
  const searchStr = `${name} ${brand || ''} ${operator || ''}`.toLowerCase();

  // 1. Check Hard Discounters
  for (const discounter of HARD_DISCOUNTERS) {
    if (searchStr.includes(discounter)) {
      return { tier: 'hard_discount', matchedBrand: discounter };
    }
  }

  // 2. Check Upscale Grocery
  for (const upscale of UPSCALE_GROCERY) {
    if (searchStr.includes(upscale)) {
      return { tier: 'upscale_grocery', matchedBrand: upscale };
    }
  }

  // 3. Check Hypermarkets
  for (const hyper of HYPERMARKETS) {
    if (searchStr.includes(hyper)) {
      return { tier: 'hypermarket', matchedBrand: hyper };
    }
  }

  // 4. Check Standard Supermarkets
  for (const superm of STANDARD_SUPERMARKETS) {
    if (searchStr.includes(superm)) {
      return { tier: 'supermarket', matchedBrand: superm };
    }
  }

  // 5. Check Convenience chains & terms
  for (const conv of CONVENIENCE_CHAINS) {
    if (searchStr.includes(conv)) {
      return { tier: 'convenience_kiosk', matchedBrand: conv };
    }
  }

  // 6. Shop tag fallbacks
  if (shopType === 'alcohol' || shopType === 'beverages' || shopType === 'other') {
    return { tier: 'liquor_specialty' };
  }
  if (shopType === 'convenience' || shopType === 'kiosk' || shopType === 'tobacco') {
    return { tier: 'convenience_kiosk' };
  }
  if (shopType === 'supermarket' || shopType === 'department_store' || shopType === 'marketplace') {
    return { tier: 'supermarket' };
  }

  return { tier: 'supermarket' };
}

/**
 * Calculate accurate pricing model for a place
 */
export function calculateBeerPricing(
  lat: number,
  lon: number,
  tier: MarketTier,
  matchedBrand?: string
): BeerPricingInfo {
  const country = detectCountryFromCoords(lat, lon);
  const isBalkans = country.code === 'MK' || country.code === 'RS' || country.code === 'BG';

  let canPrice = country.baseSupermarketPrice;
  let priceTier: 1 | 2 | 3 | 4 = 2;
  let priceCategory: BeerPricingInfo['priceCategory'] = 'standard';
  let coldBeerProbability: BeerPricingInfo['coldBeerProbability'] = 'medium';
  let varietyRating: BeerPricingInfo['varietyRating'] = 'good';
  let featuredDealBadge: string | undefined;

  switch (tier) {
    case 'hard_discount':
      canPrice = country.baseDiscounterPrice;
      priceTier = 1;
      priceCategory = 'ultra_cheap';
      coldBeerProbability = 'medium';
      varietyRating = 'basic';
      featuredDealBadge = matchedBrand ? `Best Value ${matchedBrand.toUpperCase()}` : 'Best Value Discount';
      break;

    case 'hypermarket':
      canPrice = +(country.baseDiscounterPrice * 1.1 + country.baseSupermarketPrice * 0.9) / 2;
      priceTier = 1;
      priceCategory = 'budget';
      coldBeerProbability = 'high';
      varietyRating = 'extensive';
      featuredDealBadge = 'Huge Selection & Deals';
      break;

    case 'supermarket':
      canPrice = country.baseSupermarketPrice;
      priceTier = 2;
      priceCategory = 'standard';
      coldBeerProbability = 'high';
      varietyRating = 'good';
      break;

    case 'upscale_grocery':
      canPrice = country.baseSupermarketPrice * 1.3;
      priceTier = 3;
      priceCategory = 'standard';
      coldBeerProbability = 'high';
      varietyRating = 'craft_specialist';
      featuredDealBadge = 'Organic & Craft Picks';
      break;

    case 'liquor_specialty':
      canPrice = country.baseSpecialtyPrice * 0.9;
      priceTier = 4;
      priceCategory = 'premium_convenience';
      coldBeerProbability = 'high';
      varietyRating = 'craft_specialist';
      featuredDealBadge = 'Craft & Import Specialist';
      break;

    case 'convenience_kiosk':
    default:
      canPrice = country.baseConveniencePrice;
      priceTier = 3;
      priceCategory = 'premium_convenience';
      coldBeerProbability = 'high';
      varietyRating = 'basic';
      featuredDealBadge = 'Fast Grab & Cold Cans';
      break;
  }

  // Format can price cleanly
  const formattedCanPrice = isBalkans 
    ? Math.round(canPrice) 
    : Math.round(canPrice * 100) / 100;

  // 6-pack price (approx 5.2x can price with bulk discount)
  const sixPackPrice = isBalkans
    ? Math.round(formattedCanPrice * 5.3)
    : Math.round(formattedCanPrice * 5.4 * 100) / 100;

  // Craft bottle price
  const craftPrice = isBalkans
    ? Math.round(formattedCanPrice * 1.8)
    : Math.round(formattedCanPrice * 1.75 * 100) / 100;

  // Savings compared to highest convenience tier
  const maxKioskPrice = country.baseConveniencePrice;
  const savingsPct = Math.max(0, Math.round(((maxKioskPrice - formattedCanPrice) / maxKioskPrice) * 100));

  const priceTierSymbols = ['$', '$$', '$$$', '$$$$'];
  const priceTierDisplay = priceTierSymbols[priceTier - 1] || '$$';

  return {
    currency: country.currency,
    currencyCode: country.currencyCode,
    symbol: country.symbol,
    estimatedCan05L: formattedCanPrice,
    estimated6Pack: sixPackPrice,
    estimatedCraftBottle: craftPrice,
    priceTier,
    priceCategory,
    coldBeerProbability,
    varietyRating,
    savingsComparedToKioskPct: savingsPct,
    featuredDealBadge,
    priceTierDisplay,
  };
}

/**
 * Compute effective routing score:
 * Lower score = better recommendation.
 * Balances physical distance vs savings.
 * E.g., walking 150 meters further for a shop that saves 40% on beer is well worth it!
 */
export function calculateEffectiveScore(
  distanceMeters: number,
  pricing: BeerPricingInfo,
  isOpen: boolean
): number {
  // Penalty for closed / unknown
  const closedPenalty = !isOpen ? 5000 : 0;

  // Virtual distance offset based on price level ($ = 0m, $$ = +180m, $$$ = +400m, $$$$ = +550m)
  const priceLevelPenalty = (pricing.priceTier - 1) * 180;

  // Savings bonus: every 10% saved reduces effective distance by 60 meters
  const savingsBonus = (pricing.savingsComparedToKioskPct / 10) * 60;

  return Math.max(0, distanceMeters + priceLevelPenalty - savingsBonus + closedPenalty);
}
