import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './index.css';
import opening_hours from 'opening_hours';

// Fix Leaflet's default icon issue with React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom beer icon
const beerIcon = new L.DivIcon({
  html: '<div style="font-size: 32px; filter: drop-shadow(0px 4px 4px rgba(0,0,0,0.5));">🍻</div>',
  className: 'custom-beer-icon',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

const activeBeerIcon = new L.DivIcon({
  html: '<div style="font-size: 48px; filter: drop-shadow(0px 6px 6px rgba(0,0,0,0.8));">🍻</div>',
  className: 'custom-beer-icon active',
  iconSize: [60, 60],
  iconAnchor: [30, 60],
});

const userIcon = new L.DivIcon({
  html: '<div style="width: 20px; height: 20px; background-color: #3b82f6; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.6);"></div>',
  className: 'user-location-icon',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

interface Place {
  id: number;
  lat: number;
  lon: number;
  name: string;
  type: string;
  distance?: number;
  effectiveDistance?: number;
  priceLevel: number; // 1 to 3
  opening_hours?: string;
  openStatus: 'OPEN' | 'CLOSED' | 'UNKNOWN';
}

const MapLogic = ({ userLocation, routeCoords }: {
  userLocation: L.LatLngExpression | null,
  routeCoords: L.LatLngExpression[]
}) => {
  const map = useMap();
  
  useEffect(() => {
    if (userLocation) {
      map.setView(userLocation, 15);
    }
  }, [userLocation, map]);

  useEffect(() => {
    if (routeCoords.length > 0) {
      const bounds = L.latLngBounds(routeCoords);
      map.fitBounds(bounds, { paddingBottomRight: [0, window.innerHeight * 0.4], paddingTopLeft: [50, 50], maxZoom: 16 });
    }
  }, [routeCoords, map]);

  return null;
};

export default function App() {
  const [location, setLocation] = useState<L.LatLng | null>(null);
  const [locError, setLocError] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [loading, setLoading] = useState(false);
  const [routeCoords, setRouteCoords] = useState<L.LatLngExpression[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSheetExpanded, setIsSheetExpanded] = useState(true);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation(L.latLng(pos.coords.latitude, pos.coords.longitude));
      },
      (_err) => {
        setLocError('Location error. Check browser permissions.');
        setLocation(L.latLng(40.7128, -74.0060));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    if (!location) return;

    const fetchPlaces = async () => {
      setLoading(true);
      setErrorMsg('');

      const radius = 4000; 
      const query = `
        [out:json][timeout:25];
        (
          node["shop"~"supermarket|convenience|alcohol|tobacco"](around:${radius},${location.lat},${location.lng});
          way["shop"~"supermarket|convenience|alcohol|tobacco"](around:${radius},${location.lat},${location.lng});
        );
        out center;
      `;

      try {
        const response = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: query
        });

        if (!response.ok) throw new Error('Failed to fetch');
        
        const data = await response.json();
        
        const parsedPlaces: Place[] = [];
        const now = new Date();

        // Well known cheap discount supermarkets globally & in North Macedonia
        const cheapBrands = ['lidl', 'aldi', 'penny', 'netto', 'kaufland', 'asda', 'walmart', 'tesco', 'biedronka', 'auchan', 'carrefour', 'hofer', 'mercadona', 'kam', 'кам', 'stokmak', 'стомак', 'kipper', 'кипер'];

        for (const el of data.elements) {
          const lat = el.type === 'node' ? el.lat : el.center.lat;
          const lon = el.type === 'node' ? el.lon : el.center.lon;
          const tags = el.tags || {};
          
          if (tags.amenity === 'fuel' || tags.shop === 'fuel') continue;

          let status: 'OPEN' | 'CLOSED' | 'UNKNOWN' = 'UNKNOWN';
          
          if (tags.opening_hours) {
            try {
              const oh = new opening_hours(tags.opening_hours);
              status = oh.getState(now) ? 'OPEN' : 'CLOSED';
            } catch (e) {
              status = 'UNKNOWN';
            }
          }

          if (status !== 'CLOSED') {
            const name = tags.name || tags.brand || 'Local Shop';
            const brandLower = (tags.brand || tags.name || '').toLowerCase();
            const shopType = tags.shop;

            let priceLevel = 2; // Default Medium $$
            
            // Determine price heuristically
            if (cheapBrands.some(b => brandLower.includes(b))) {
              priceLevel = 1; // $
            } else if (shopType === 'supermarket') {
              priceLevel = 1.5; // $-$$
            } else if (shopType === 'convenience' || shopType === 'tobacco') {
              priceLevel = 3; // $$$
            }

            const actualDistance = location.distanceTo(L.latLng(lat, lon));
            // Add a virtual distance penalty for expensive shops (e.g. +200m for a convenience store compared to a cheap supermarket)
            // This ensures if a cheap shop is slightly further away, we still guide the user to it!
            const effectiveDistance = actualDistance + ((priceLevel - 1) * 200);

            parsedPlaces.push({
              id: el.id,
              lat,
              lon,
              name,
              type: shopType,
              opening_hours: tags.opening_hours,
              openStatus: status,
              priceLevel,
              distance: actualDistance,
              effectiveDistance
            });
          }
        }

        const validPlaces = parsedPlaces
          .filter(p => !isNaN(p.lat) && !isNaN(p.lon))
          .sort((a, b) => {
            if (a.openStatus === 'OPEN' && b.openStatus !== 'OPEN') return -1;
            if (b.openStatus === 'OPEN' && a.openStatus !== 'OPEN') return 1;
            // Sort by EFFECTIVE distance to automatically prioritize cheaper shops
            return (a.effectiveDistance || 0) - (b.effectiveDistance || 0);
          })
          .slice(0, 15);

        setPlaces(validPlaces);
        if (validPlaces.length > 0) {
          setSelectedPlace(validPlaces[0]);
        } else {
          setErrorMsg('No currently open places found near you.');
        }

      } catch (err: any) {
        setErrorMsg('Error querying map data.');
      } finally {
        setLoading(false);
      }
    };

    fetchPlaces();
  }, [location]);

  useEffect(() => {
    if (!location || !selectedPlace) return;

    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/foot/${location.lng},${location.lat};${selectedPlace.lon},${selectedPlace.lat}?overview=full&geometries=geojson`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 'Ok' && data.routes.length > 0) {
          const coordinates = data.routes[0].geometry.coordinates;
          const latLngs = coordinates.map((coord: [number, number]) => [coord[1], coord[0]] as L.LatLngExpression);
          setRouteCoords(latLngs);
        }
      } catch (err) {
        console.error('Failed to calculate route', err);
      }
    };

    fetchRoute();
  }, [location, selectedPlace]);

  const getPriceString = (level: number) => {
    if (level === 1) return '$';
    if (level === 1.5) return '$$';
    if (level === 2) return '$$';
    return '$$$';
  };

  return (
    <div className="app-container">
      {locError && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', background: '#ef4444', color: 'white', padding: '12px', textAlign: 'center', zIndex: 2000, fontWeight: 600 }}>
          {locError}
        </div>
      )}

      {selectedPlace && routeCoords.length > 0 && (
        <div className="distance-meter">
          <div className="distance-value">{Math.round(selectedPlace.distance || 0)}</div>
          <div className="distance-unit">meters away</div>
        </div>
      )}

      <div className="overlay-ui">
        <div className={`glass-panel ${!isSheetExpanded ? 'collapsed' : ''}`}>
          <div 
            className="header-panel" 
            onClick={() => setIsSheetExpanded(!isSheetExpanded)}
          >
            <div className="pull-indicator"></div>
            <h1>🍺 BeerFinder</h1>
            <p>Closest path to a cheap cold one. 100% Free.</p>
          </div>

          <div className="results-panel">
            {loading && (
              <div className="status-indicator">
                <div className="spinner"></div>
                <span>Searching area...</span>
              </div>
            )}
            {errorMsg && (
              <div className="status-indicator" style={{color: '#ef4444'}}>
                {errorMsg}
              </div>
            )}
            
            {!loading && places.length === 0 && !errorMsg && (
              <div className="status-indicator">Waiting for location...</div>
            )}

            {places.map((place) => (
              <div 
                key={place.id} 
                className={`place-card ${selectedPlace?.id === place.id ? 'active' : ''}`}
                onClick={() => {
                  setSelectedPlace(place);
                  setIsSheetExpanded(false); 
                }}
              >
                <div className="place-name">{place.name}</div>
                <div className="place-details">
                  <span>{place.distance ? `${Math.round(place.distance)}m away` : ''}</span>
                  <div>
                    <span className={`badge ${place.openStatus === 'OPEN' ? 'open' : 'unknown'}`}>
                      {place.openStatus === 'OPEN' ? 'VERIFIED OPEN' : 'HOURS UNKNOWN'}
                    </span>
                    <span className="badge price" title="Price estimate">
                      {getPriceString(place.priceLevel)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="map-container">
        <MapContainer 
          center={location || [0, 0]} 
          zoom={15} 
          style={{ width: '100%', height: '100%', background: '#0f1115' }}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; OpenStreetMap &copy; CARTO'
          />

          <MapLogic 
            userLocation={location} 
            routeCoords={routeCoords} 
          />

          {location && (
            <Marker position={location} icon={userIcon}>
              <Popup>You are here</Popup>
            </Marker>
          )}

          {places.map(place => (
            <Marker 
              key={place.id} 
              position={[place.lat, place.lon]} 
              icon={selectedPlace?.id === place.id ? activeBeerIcon : beerIcon}
              eventHandlers={{
                click: () => {
                  setSelectedPlace(place);
                  setIsSheetExpanded(false);
                },
              }}
            >
              <Popup autoPan={false}>
                <div className="custom-popup-content">
                  <div className="custom-popup-title">{place.name}</div>
                  <div className="custom-popup-dist">{place.distance ? `${Math.round(place.distance)} meters away` : ''}</div>
                  <div style={{ marginTop: '4px', display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <span className={`badge ${place.openStatus === 'OPEN' ? 'open' : 'unknown'}`}>
                      {place.openStatus === 'OPEN' ? 'VERIFIED OPEN' : 'HOURS UNKNOWN'}
                    </span>
                    <span className="badge price" title="Price estimate">
                      {getPriceString(place.priceLevel)}
                    </span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {routeCoords.length > 0 && (
            <Polyline 
              positions={routeCoords} 
              pathOptions={{ color: '#f59e0b', weight: 6, opacity: 0.9 }} 
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
