import React, { useEffect, useState, useMemo } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place, RouteInfo } from '../types';
import { Footprints, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface MapViewProps {
  userLocation: { lat: number; lng: number } | null;
  places: Place[];
  selectedPlace: Place | null;
  route: RouteInfo | null;
  onSelectPlace: (place: Place) => void;
  onOpenDetails: (place: Place) => void;
  onSearchThisArea: (lat: number, lon: number) => void;
}

// User location marker
const createUserIcon = () =>
  new L.DivIcon({
    html: `
      <div class="user-pulse-marker">
        <div class="user-pulse-ring"></div>
        <div class="user-core-dot"></div>
      </div>
    `,
    className: 'user-marker-container',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

// Dynamic Store Pin with Price Bubble
const createPlaceIcon = (place: Place, isSelected: boolean) => {
  const { pricing } = place;
  const isDiscount = place.marketTier === 'hard_discount';
  const isKiosk = place.marketTier === 'convenience_kiosk';

  let tierClass = 'pin-standard';
  let emoji = '🍺';
  if (isDiscount) {
    tierClass = 'pin-discount';
    emoji = '🏷️';
  } else if (isKiosk) {
    tierClass = 'pin-kiosk';
    emoji = '🌙';
  } else if (place.marketTier === 'liquor_specialty') {
    tierClass = 'pin-liquor';
    emoji = '🍻';
  }

  const selectedClass = isSelected ? 'pin-selected' : '';

  return new L.DivIcon({
    html: `
      <div class="custom-map-pin ${tierClass} ${selectedClass}">
        <div class="pin-price-pill">
          <span class="pin-price-val">${pricing.symbol}${pricing.estimatedCan05L}</span>
        </div>
        <div class="pin-icon-circle">
          <span>${emoji}</span>
        </div>
        <div class="pin-pointer"></div>
      </div>
    `,
    className: 'custom-leaflet-marker',
    iconSize: [44, 48],
    iconAnchor: [22, 48],
    popupAnchor: [0, -48],
  });
};

// Map controller for panning and bounds fitting
const MapController: React.FC<{
  userLocation: { lat: number; lng: number } | null;
  selectedPlace: Place | null;
  routeCoords: [number, number][];
  onMapCenterChange: (center: L.LatLng) => void;
}> = ({ userLocation, selectedPlace, routeCoords, onMapCenterChange }) => {
  const map = useMap();

  useMapEvents({
    dragend: () => {
      onMapCenterChange(map.getCenter());
    },
    zoomend: () => {
      onMapCenterChange(map.getCenter());
    },
  });

  useEffect(() => {
    if (routeCoords.length > 0) {
      const bounds = L.latLngBounds(
        routeCoords.map((c) => L.latLng(c[0], c[1]))
      );
      const isMobile = window.innerWidth < 768;
      map.fitBounds(bounds, {
        paddingTopLeft: [40, 40],
        paddingBottomRight: isMobile ? [40, window.innerHeight * 0.35] : [350, 40],
        maxZoom: 17,
        animate: true,
      });
    } else if (selectedPlace) {
      map.flyTo([selectedPlace.lat, selectedPlace.lon], 16, {
        animate: true,
        duration: 0.8,
      });
    } else if (userLocation) {
      map.setView([userLocation.lat, userLocation.lng], 15);
    }
  }, [userLocation, selectedPlace, routeCoords, map]);

  return null;
};

export const MapView: React.FC<MapViewProps> = ({
  userLocation,
  places,
  selectedPlace,
  route,
  onSelectPlace,
  onOpenDetails,
  onSearchThisArea,
}) => {
  const [mapCenter, setMapCenter] = useState<L.LatLng | null>(null);
  const [showSearchAreaBtn, setShowSearchAreaBtn] = useState(false);

  const initialCenter = useMemo<[number, number]>(() => {
    if (userLocation) return [userLocation.lat, userLocation.lng];
    return [41.9965, 21.4314]; // Default to Skopje Center
  }, [userLocation]);

  const userIcon = useMemo(() => createUserIcon(), []);

  const handleCenterChange = (center: L.LatLng) => {
    setMapCenter(center);
    if (userLocation) {
      const distFromUser = center.distanceTo(L.latLng(userLocation.lat, userLocation.lng));
      setShowSearchAreaBtn(distFromUser > 900);
    } else {
      setShowSearchAreaBtn(true);
    }
  };

  const handleSearchThisAreaClick = () => {
    if (mapCenter) {
      onSearchThisArea(mapCenter.lat, mapCenter.lng);
      setShowSearchAreaBtn(false);
    }
  };

  const routePolylineCoords = useMemo<[number, number][]>(() => {
    if (!route || !route.coordinates) return [];
    return route.coordinates;
  }, [route]);

  return (
    <div className="map-view-wrapper">
      {showSearchAreaBtn && (
        <button
          className="search-this-area-btn"
          onClick={handleSearchThisAreaClick}
        >
          <RefreshCw size={15} />
          <span>Search this area</span>
        </button>
      )}

      <MapContainer
        center={initialCenter}
        zoom={15}
        style={{ width: '100%', height: '100%', background: '#0b0d11' }}
        zoomControl={false}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
          maxZoom={19}
        />

        <MapController
          userLocation={userLocation}
          selectedPlace={selectedPlace}
          routeCoords={routePolylineCoords}
          onMapCenterChange={handleCenterChange}
        />

        {/* User Location Marker */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={userIcon}
            zIndexOffset={1000}
          >
            <Popup className="user-popup">
              <div className="user-popup-content">
                <strong>📍 You are here</strong>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Store Markers */}
        {places.map((place) => {
          const isSelected = selectedPlace?.id === place.id;
          return (
            <Marker
              key={place.id}
              position={[place.lat, place.lon]}
              icon={createPlaceIcon(place, isSelected)}
              zIndexOffset={isSelected ? 900 : 100}
              eventHandlers={{
                click: () => onSelectPlace(place),
              }}
            >
              <Popup autoPan={false} className="beer-place-popup">
                <div className="popup-card">
                  <div className="popup-tier">
                    {place.marketTier.replace('_', ' ').toUpperCase()}
                  </div>
                  <h4 className="popup-title">{place.name}</h4>
                  <div className="popup-price-row">
                    <span className="popup-beer-price">
                      ~{place.pricing.symbol}{place.pricing.estimatedCan05L}
                    </span>
                    <span className="popup-price-sub">/ 0.5L</span>
                  </div>
                  <div className="popup-stats">
                    <span>
                      <Footprints size={12} /> {place.walkingDurationMin} min ({place.distance}m)
                    </span>
                    <span className={`popup-status status-${place.openInfo.status.toLowerCase()}`}>
                      {place.openInfo.status === 'OPEN' ? (
                        <CheckCircle2 size={11} />
                      ) : (
                        <AlertCircle size={11} />
                      )}
                      {place.openInfo.displayText}
                    </span>
                  </div>
                  <button
                    className="popup-details-btn"
                    onClick={() => onOpenDetails(place)}
                  >
                    View Details & Deals
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Route Polylines */}
        {routePolylineCoords.length > 0 && (
          <>
            {/* Outer Glow Polyline */}
            <Polyline
              positions={routePolylineCoords}
              pathOptions={{
                color: '#f59e0b',
                weight: 9,
                opacity: 0.35,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
            {/* Core Polyline */}
            <Polyline
              positions={routePolylineCoords}
              pathOptions={{
                color: '#fbbf24',
                weight: 5,
                opacity: 0.95,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
          </>
        )}
      </MapContainer>
    </div>
  );
};
