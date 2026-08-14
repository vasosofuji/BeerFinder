export interface GeocodingResult {
  placeId: string;
  lat: number;
  lon: number;
  displayName: string;
  name: string;
  city?: string;
  country?: string;
  countryCode?: string;
}

/**
 * Search places/cities/addresses using Nominatim
 */
export async function searchAddress(query: string): Promise<GeocodingResult[]> {
  if (!query || query.trim().length < 2) return [];

  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    query
  )}&format=json&addressdetails=1&limit=5`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept-Language': 'en,mk,de,es,fr,it',
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) return [];

    const data = await response.json();
    return data.map((item: any) => ({
      placeId: item.place_id,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      displayName: item.display_name,
      name: item.name || item.display_name.split(',')[0],
      city: item.address?.city || item.address?.town || item.address?.village || item.address?.municipality,
      country: item.address?.country,
      countryCode: item.address?.country_code?.toUpperCase(),
    }));
  } catch (err) {
    console.warn('Geocoding search failed:', err);
    return [];
  }
}

/**
 * Reverse geocode coordinates to friendly city/country name
 */
export async function reverseGeocode(lat: number, lon: number): Promise<{
  city?: string;
  country?: string;
  countryCode?: string;
  label: string;
} | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept-Language': 'en,mk,de,es,fr,it',
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) return null;

    const data = await response.json();
    const addr = data.address || {};
    const city = addr.city || addr.town || addr.village || addr.municipality || addr.suburb || 'Current Area';
    const country = addr.country || '';
    const countryCode = addr.country_code?.toUpperCase() || '';

    return {
      city,
      country,
      countryCode,
      label: country ? `${city}, ${country}` : city,
    };
  } catch {
    return null;
  }
}
