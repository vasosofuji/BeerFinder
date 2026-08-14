import type { RouteInfo, RouteStep } from '../types';

export type TransportMode = 'foot' | 'bike' | 'car';

const OSRM_PROFILES: Record<TransportMode, string> = {
  foot: 'foot',
  bike: 'bicycle',
  car: 'driving',
};

/**
 * Fetch detailed route from user location to destination
 */
export async function calculateRoute(
  startLat: number,
  startLon: number,
  destLat: number,
  destLon: number,
  mode: TransportMode = 'foot'
): Promise<RouteInfo> {
  const profile = OSRM_PROFILES[mode];
  const url = `https://router.project-osrm.org/route/v1/${profile}/${startLon},${startLat};${destLon},${destLat}?overview=full&geometries=geojson&steps=true`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Routing HTTP error: ${response.status}`);
    }

    const data = await response.json();

    if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      const coordinates: [number, number][] = route.geometry.coordinates.map(
        (c: [number, number]) => [c[1], c[0]]
      );

      const steps: RouteStep[] = [];
      if (route.legs && route.legs[0] && route.legs[0].steps) {
        for (const s of route.legs[0].steps) {
          const instruction = formatManeuver(s.maneuver, s.name);
          steps.push({
            instruction,
            distance: Math.round(s.distance),
            duration: Math.round(s.duration),
            name: s.name || 'Path',
            maneuver: s.maneuver,
          });
        }
      }

      return {
        coordinates,
        distanceMeters: Math.round(route.distance),
        durationSeconds: Math.round(route.duration),
        durationMinutes: Math.max(1, Math.round(route.duration / 60)),
        mode,
        steps,
      };
    }
  } catch (err) {
    console.warn('OSRM routing request failed, falling back to direct line:', err);
  }

  // Graceful Fallback: Generate direct line with estimated walking time
  const straightDistance = Math.round(
    calculateRoughDistance(startLat, startLon, destLat, destLon)
  );
  const walkingSpeedMps = mode === 'foot' ? 1.35 : mode === 'bike' ? 4.1 : 8.3; // m/s
  const durationSec = Math.round(straightDistance / walkingSpeedMps);

  return {
    coordinates: [
      [startLat, startLon],
      [destLat, destLon],
    ],
    distanceMeters: straightDistance,
    durationSeconds: durationSec,
    durationMinutes: Math.max(1, Math.round(durationSec / 60)),
    mode,
    steps: [
      {
        instruction: `Head directly toward destination (${straightDistance}m)`,
        distance: straightDistance,
        duration: durationSec,
        name: 'Direct path',
      },
    ],
  };
}

function calculateRoughDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatManeuver(maneuver: any, streetName?: string): string {
  if (!maneuver) return 'Continue straight';

  const street = streetName && streetName.trim() ? `onto ${streetName}` : '';
  const type = maneuver.type;
  const modifier = maneuver.modifier;

  if (type === 'depart') return 'Start your route';
  if (type === 'arrive') return 'Arrive at destination 🍺';
  if (type === 'turn') {
    if (modifier === 'right') return `Turn right ${street}`;
    if (modifier === 'left') return `Turn left ${street}`;
    if (modifier === 'slight right') return `Slight right ${street}`;
    if (modifier === 'slight left') return `Slight left ${street}`;
    if (modifier === 'sharp right') return `Sharp right ${street}`;
    if (modifier === 'sharp left') return `Sharp left ${street}`;
    if (modifier === 'uturn') return `Make a U-turn`;
  }
  if (type === 'roundabout') return `At the roundabout, take exit ${maneuver.exit || 1} ${street}`;
  if (type === 'fork') return `Keep ${modifier || 'right'} at the fork ${street}`;
  if (type === 'end of road') return `At the end of the road, turn ${modifier || 'right'} ${street}`;

  return `Continue ${street ? street : 'along path'}`;
}

/**
 * Open external navigation apps
 */
export function openInGoogleMaps(lat: number, lon: number, mode: TransportMode = 'foot'): void {
  const travelMode = mode === 'foot' ? 'walking' : mode === 'bike' ? 'bicycling' : 'driving';
  const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=${travelMode}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function openInAppleMaps(lat: number, lon: number): void {
  const url = `https://maps.apple.com/?daddr=${lat},${lon}&dirflg=w`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function openInWaze(lat: number, lon: number): void {
  const url = `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
