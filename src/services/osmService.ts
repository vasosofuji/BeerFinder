import type { Place, ShopType } from '../types';
import { categorizeMarket, calculateBeerPricing, calculateEffectiveScore } from './pricingService';
import { parseOpeningHours } from './openingHoursService';

// Overpass API mirror endpoints for maximum reliability & zero downtime
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

interface CacheEntry {
  timestamp: number;
  places: Place[];
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Calculates Haversine great-circle distance between two points in meters
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Fetch nearby beer-selling markets & stores from Overpass with multi-endpoint fallback
 */
export async function fetchNearbyBeerPlaces(
  lat: number,
  lon: number,
  radiusMeters: number = 3000,
  excludeGasStations: boolean = true
): Promise<Place[]> {
  const cacheKey = `${lat.toFixed(2)}_${lon.toFixed(2)}_${radiusMeters}_${excludeGasStations}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    // Recalculate distance from current exact lat/lon
    return cached.places.map((place) => {
      const dist = calculateHaversineDistance(lat, lon, place.lat, place.lon);
      const effectiveScore = calculateEffectiveScore(
        dist,
        place.pricing,
        place.openInfo.status === 'OPEN'
      );
      return {
        ...place,
        distance: dist,
        effectiveScore,
        walkingDurationMin: Math.max(1, Math.round(dist / 80)), // ~4.8 km/h
        cyclingDurationMin: Math.max(1, Math.round(dist / 250)), // ~15 km/h
        drivingDurationMin: Math.max(1, Math.round(dist / 500)), // ~30 km/h in city
      };
    });
  }

  const query = `
    [out:json][timeout:12];
    (
      node["shop"~"supermarket|convenience|alcohol|beverages|kiosk|tobacco|wine|beer|department_store|general|variety_store|grocery|liquor|wholesale"](around:${radiusMeters},${lat},${lon});
      way["shop"~"supermarket|convenience|alcohol|beverages|kiosk|tobacco|wine|beer|department_store|general|variety_store|grocery|liquor|wholesale"](around:${radiusMeters},${lat},${lon});
    );
    out center;
  `;

  let rawData: any = null;
  let lastError: any = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        rawData = await response.json();
        break;
      }
    } catch (err) {
      lastError = err;
      // try next endpoint in pool
      continue;
    }
  }

  if (!rawData || !rawData.elements) {
    throw lastError || new Error('All Overpass servers are currently unreachable. Please try again.');
  }

  const parsedPlaces: Place[] = [];
  const now = new Date();

  for (const el of rawData.elements) {
    const elLat = el.type === 'node' ? el.lat : el.center?.lat;
    const elLon = el.type === 'node' ? el.lon : el.center?.lon;
    if (!elLat || !elLon || isNaN(elLat) || isNaN(elLon)) continue;

    const tags = el.tags || {};

    // Exclude fuel stations if requested
    if (excludeGasStations && (tags.amenity === 'fuel' || tags.shop === 'fuel' || tags.fuel)) {
      continue;
    }

    // Exclude closed or unoperational nodes
    if (tags.disused || tags.abandoned || tags.end_date) {
      continue;
    }

    const shopType = (tags.shop as ShopType) || 'supermarket';
    const name = tags.name || tags.brand || tags.operator || `${formatShopType(shopType)}`;
    const brand = tags.brand;
    const operator = tags.operator;

    // Market Categorization & Pricing
    const { tier, matchedBrand } = categorizeMarket(name, brand, shopType, operator);
    const pricing = calculateBeerPricing(elLat, elLon, tier, matchedBrand);

    // Opening Hours
    const openInfo = parseOpeningHours(tags.opening_hours, now);

    // Address construction
    const street = tags['addr:street'];
    const housenumber = tags['addr:housenumber'];
    const city = tags['addr:city'] || tags['addr:suburb'] || tags['addr:town'];
    const address = street 
      ? `${street}${housenumber ? ` ${housenumber}` : ''}${city ? `, ${city}` : ''}`
      : undefined;

    const dist = calculateHaversineDistance(lat, lon, elLat, elLon);
    const effectiveScore = calculateEffectiveScore(
      dist,
      pricing,
      openInfo.status === 'OPEN'
    );

    parsedPlaces.push({
      id: el.id,
      osmType: el.type,
      lat: elLat,
      lon: elLon,
      name,
      brand,
      operator,
      address,
      street,
      housenumber,
      city,
      shopType,
      marketTier: tier,
      pricing,
      openInfo,
      openingHoursRaw: tags.opening_hours,
      distance: dist,
      effectiveScore,
      walkingDurationMin: Math.max(1, Math.round(dist / 80)), // ~4.8 km/h
      cyclingDurationMin: Math.max(1, Math.round(dist / 250)),
      drivingDurationMin: Math.max(1, Math.round(dist / 500)),
      wheelchair: tags.wheelchair,
      website: tags.website || tags['contact:website'],
      phone: tags.phone || tags['contact:phone'],
    });
  }

  // Deduplicate places very close to each other (e.g. within 15 meters)
  const uniquePlaces = deduplicateNearbyPlaces(parsedPlaces);

  // Store in cache
  cache.set(cacheKey, {
    timestamp: Date.now(),
    places: uniquePlaces,
  });

  return uniquePlaces;
}

function formatShopType(shopType: string): string {
  switch (shopType) {
    case 'supermarket': return 'Supermarket';
    case 'convenience': return 'Convenience Store';
    case 'alcohol':
    case 'beverages':
    case 'beer': return 'Beverage & Beer Shop';
    case 'kiosk': return 'Kiosk / Späti';
    case 'tobacco': return 'Tobacco & Drinks';
    default: return 'Market';
  }
}

function deduplicateNearbyPlaces(places: Place[]): Place[] {
  const seen: Place[] = [];
  for (const place of places) {
    const isDuplicate = seen.some(
      (existing) =>
        calculateHaversineDistance(existing.lat, existing.lon, place.lat, place.lon) < 15 &&
        existing.name.toLowerCase() === place.name.toLowerCase()
    );
    if (!isDuplicate) {
      seen.push(place);
    }
  }
  return seen;
}
