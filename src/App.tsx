import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Place, RouteInfo, FilterState, GeoLocationState } from './types';
import { detectCountryFromCoords } from './services/pricingService';
import { fetchNearbyBeerPlaces } from './services/osmService';
import { calculateRoute, type TransportMode } from './services/routingService';
import { reverseGeocode } from './services/geocodingService';
import { HeaderBar } from './components/HeaderBar';
import { SearchBarModal } from './components/SearchBarModal';
import { FilterDrawer } from './components/FilterDrawer';
import { PlaceDetailModal } from './components/PlaceDetailModal';
import { NavigationHUD } from './components/NavigationHUD';
import { BottomSheet } from './components/BottomSheet';
import { MapView } from './components/MapView';

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  openNowOnly: false,
  maxWalkMinutes: null,
  tierFilter: 'all',
  sortBy: 'effective',
  excludeGasStations: true,
  coldBeerOnly: false,
};

export default function App() {
  const [geoState, setGeoState] = useState<GeoLocationState>({
    coords: null,
    isLoading: true,
    error: null,
  });

  const [locationLabel, setLocationLabel] = useState<string>('Finding location...');
  const [currencySymbol, setCurrencySymbol] = useState<string>('€');
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [detailPlace, setDetailPlace] = useState<Place | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [transportMode, setTransportMode] = useState<TransportMode>('foot');
  const [loadingPlaces, setLoadingPlaces] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals & Panels
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  // 1. Initial Location Request
  const requestGPSLocation = useCallback(() => {
    setGeoState((prev) => ({ ...prev, isLoading: true, error: null }));
    if (!navigator.geolocation) {
      // Fallback: Skopje Centar
      setGeoState({
        coords: { lat: 41.9965, lng: 21.4314 },
        isLoading: false,
        error: 'Geolocation is not supported by your browser.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoState({
          coords: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          },
          accuracy: pos.coords.accuracy,
          heading: pos.coords.heading,
          speed: pos.coords.speed,
          isLoading: false,
          error: null,
        });
      },
      (_err) => {
        console.warn('Geolocation denied or failed, defaulting to Skopje:', _err);
        setGeoState({
          coords: { lat: 41.9965, lng: 21.4314 },
          isLoading: false,
          error: 'Location access disabled. Showing Skopje center.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    requestGPSLocation();
  }, [requestGPSLocation]);

  // 2. Reverse Geocode Location & Country Currency when coordinates change
  useEffect(() => {
    if (!geoState.coords) return;
    const { lat, lng } = geoState.coords;

    // Detect country pricing index immediately
    const country = detectCountryFromCoords(lat, lng);
    setCurrencySymbol(country.symbol);

    // Fetch friendly location name
    reverseGeocode(lat, lng).then((res) => {
      if (res) {
        setLocationLabel(res.label);
      } else {
        setLocationLabel(`${lat.toFixed(3)}, ${lng.toFixed(3)}`);
      }
    });
  }, [geoState.coords]);

  // 3. Fetch Nearby Places from Overpass API
  const loadPlaces = useCallback(
    async (lat: number, lon: number) => {
      setLoadingPlaces(true);
      setErrorMsg(null);

      try {
        const results = await fetchNearbyBeerPlaces(
          lat,
          lon,
          3200,
          filters.excludeGasStations
        );

        setPlaces(results);
        if (results.length > 0) {
          // Auto-select best place
          setSelectedPlace(results[0]);
        } else {
          setSelectedPlace(null);
          setErrorMsg('No open beer stores found within walking distance.');
        }
      } catch (err: any) {
        console.error('Failed to load places:', err);
        setErrorMsg(err.message || 'Error querying map data. Check internet connection.');
      } finally {
        setLoadingPlaces(false);
      }
    },
    [filters.excludeGasStations]
  );

  useEffect(() => {
    if (geoState.coords) {
      loadPlaces(geoState.coords.lat, geoState.coords.lng);
    }
  }, [geoState.coords, loadPlaces]);

  // 4. Calculate Route when selectedPlace or transportMode changes
  useEffect(() => {
    if (!geoState.coords || !selectedPlace) {
      setRouteInfo(null);
      return;
    }

    let isSubscribed = true;
    calculateRoute(
      geoState.coords.lat,
      geoState.coords.lng,
      selectedPlace.lat,
      selectedPlace.lon,
      transportMode
    ).then((route) => {
      if (isSubscribed) {
        setRouteInfo(route);
      }
    });

    return () => {
      isSubscribed = false;
    };
  }, [geoState.coords, selectedPlace, transportMode]);

  // 5. Apply Client-side Filtering & Sorting
  const filteredAndSortedPlaces = useMemo(() => {
    let list = [...places];

    // Filter: Open Now
    if (filters.openNowOnly) {
      list = list.filter((p) => p.openInfo.status === 'OPEN');
    }

    // Filter: Tier
    if (filters.tierFilter === 'discount') {
      list = list.filter((p) => p.marketTier === 'hard_discount');
    } else if (filters.tierFilter === 'supermarket') {
      list = list.filter(
        (p) => p.marketTier === 'supermarket' || p.marketTier === 'hypermarket'
      );
    } else if (filters.tierFilter === 'kiosk') {
      list = list.filter((p) => p.marketTier === 'convenience_kiosk');
    } else if (filters.tierFilter === 'liquor') {
      list = list.filter((p) => p.marketTier === 'liquor_specialty');
    }

    // Filter: Cold Beer Only
    if (filters.coldBeerOnly) {
      list = list.filter((p) => p.pricing.coldBeerProbability === 'high');
    }

    // Filter: Max Walking Time
    if (filters.maxWalkMinutes !== null) {
      list = list.filter((p) => p.walkingDurationMin <= (filters.maxWalkMinutes as number));
    }

    // Filter: Search query
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          (p.address && p.address.toLowerCase().includes(q))
      );
    }

    // Sorting
    list.sort((a, b) => {
      if (filters.sortBy === 'effective') {
        return a.effectiveScore - b.effectiveScore;
      }
      if (filters.sortBy === 'cheapest') {
        return a.pricing.estimatedCan05L - b.pricing.estimatedCan05L;
      }
      if (filters.sortBy === 'distance') {
        return a.distance - b.distance;
      }
      if (filters.sortBy === 'open') {
        if (a.openInfo.status === 'OPEN' && b.openInfo.status !== 'OPEN') return -1;
        if (b.openInfo.status === 'OPEN' && a.openInfo.status !== 'OPEN') return 1;
        return a.effectiveScore - b.effectiveScore;
      }
      return 0;
    });

    return list;
  }, [places, filters]);

  // Handlers
  const handleSelectLocation = (lat: number, lon: number, label: string) => {
    setGeoState({
      coords: { lat, lng: lon },
      isLoading: false,
      error: null,
    });
    setLocationLabel(label);
  };

  const handleUpdateFilters = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleSearchThisArea = (lat: number, lon: number) => {
    loadPlaces(lat, lon);
  };

  return (
    <div className="beerfinder-app">
      {/* Top Header */}
      <HeaderBar
        locationLabel={locationLabel}
        currencySymbol={currencySymbol}
        isLocating={geoState.isLoading}
        onLocateMe={requestGPSLocation}
        onOpenSearch={() => setIsSearchOpen(true)}
        onToggleFilters={() => setIsFilterDrawerOpen(true)}
        filters={filters}
        onRefresh={() => {
          if (geoState.coords) {
            loadPlaces(geoState.coords.lat, geoState.coords.lng);
          }
        }}
        placesCount={filteredAndSortedPlaces.length}
      />

      {/* Main Map & Navigation Layer */}
      <main className="map-viewport">
        <MapView
          userLocation={geoState.coords}
          places={filteredAndSortedPlaces}
          selectedPlace={selectedPlace}
          route={routeInfo}
          onSelectPlace={(p) => setSelectedPlace(p)}
          onOpenDetails={(p) => setDetailPlace(p)}
          onSearchThisArea={handleSearchThisArea}
        />

        {/* Floating Navigation HUD when a place is actively selected */}
        {selectedPlace && (
          <NavigationHUD
            place={selectedPlace}
            route={routeInfo}
            mode={transportMode}
            onChangeMode={(m) => setTransportMode(m)}
            onClose={() => {
              setSelectedPlace(null);
              setRouteInfo(null);
            }}
          />
        )}
      </main>

      {/* Bottom Sheet Drawer on Mobile & Split Sidebar on Desktop */}
      <BottomSheet
        places={filteredAndSortedPlaces}
        selectedPlace={selectedPlace}
        loading={loadingPlaces}
        errorMsg={errorMsg}
        filters={filters}
        onUpdateFilters={handleUpdateFilters}
        onOpenFullFilters={() => setIsFilterDrawerOpen(true)}
        onSelectPlace={(p) => setSelectedPlace(p)}
        onOpenDetails={(p) => setDetailPlace(p)}
        onRetry={() => {
          if (geoState.coords) {
            loadPlaces(geoState.coords.lat, geoState.coords.lng);
          }
        }}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* Search Modal */}
      <SearchBarModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectLocation={handleSelectLocation}
        onUseCurrentGPS={requestGPSLocation}
      />

      {/* Detailed Filters Modal */}
      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        filters={filters}
        onUpdateFilters={handleUpdateFilters}
        onResetFilters={handleResetFilters}
      />

      {/* Store & Beer Details Modal */}
      <PlaceDetailModal
        place={detailPlace}
        onClose={() => setDetailPlace(null)}
        onStartRoute={(p) => {
          setSelectedPlace(p);
        }}
      />
    </div>
  );
}
