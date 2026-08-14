import React, { useState, useEffect, useRef } from 'react';
import { Search, X, MapPin, Navigation, Compass } from 'lucide-react';
import { searchAddress, type GeocodingResult } from '../services/geocodingService';

interface SearchBarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (lat: number, lon: number, label: string) => void;
  onUseCurrentGPS: () => void;
}

const POPULAR_PRESETS = [
  { name: 'Skopje (Centar)', country: 'North Macedonia', lat: 41.9965, lon: 21.4314 },
  { name: 'Munich (Altstadt)', country: 'Germany', lat: 48.1371, lon: 11.5754 },
  { name: 'Berlin (Mitte)', country: 'Germany', lat: 52.5200, lon: 13.4050 },
  { name: 'London (Soho)', country: 'United Kingdom', lat: 51.5136, lon: -0.1365 },
  { name: 'New York (Manhattan)', country: 'United States', lat: 40.7580, lon: -73.9855 },
  { name: 'Amsterdam (Centrum)', country: 'Netherlands', lat: 52.3676, lon: 4.9041 },
  { name: 'Vienna (Innere Stadt)', country: 'Austria', lat: 48.2082, lon: 16.3738 },
  { name: 'Prague (Old Town)', country: 'Czech Republic', lat: 50.0878, lon: 14.4205 },
];

export const SearchBarModal: React.FC<SearchBarModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation,
  onUseCurrentGPS,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const res = await searchAddress(query.trim());
      setResults(res);
      setIsSearching(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="search-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="search-modal-header">
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon-inside" />
            <input
              ref={inputRef}
              type="text"
              className="search-text-input"
              placeholder="Search city, neighborhood, or street..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button className="clear-btn" onClick={() => setQuery('')}>
                <X size={16} />
              </button>
            )}
          </div>
          <button className="close-modal-btn" onClick={onClose}>
            Done
          </button>
        </div>

        <div className="search-modal-body">
          <button
            className="gps-quick-btn"
            onClick={() => {
              onUseCurrentGPS();
              onClose();
            }}
          >
            <Navigation size={18} className="gps-icon" />
            <div className="gps-btn-text">
              <span className="gps-btn-title">Use My Exact Current Location</span>
              <span className="gps-btn-desc">High-precision GPS auto-center</span>
            </div>
          </button>

          {isSearching && (
            <div className="search-loading">
              <div className="spinner small"></div>
              <span>Searching locations worldwide...</span>
            </div>
          )}

          {results.length > 0 && (
            <div className="search-results-list">
              <div className="section-subtitle">Search Results</div>
              {results.map((res) => (
                <div
                  key={res.placeId}
                  className="search-result-item"
                  onClick={() => {
                    onSelectLocation(res.lat, res.lon, res.name || res.displayName);
                    onClose();
                  }}
                >
                  <MapPin size={18} className="item-pin" />
                  <div className="item-details">
                    <span className="item-title">{res.name}</span>
                    <span className="item-address">{res.displayName}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!query && (
            <div className="presets-section">
              <div className="section-subtitle">
                <Compass size={14} />
                <span>Popular Beer Cities</span>
              </div>
              <div className="preset-grid">
                {POPULAR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    className="preset-chip"
                    onClick={() => {
                      onSelectLocation(preset.lat, preset.lon, `${preset.name}, ${preset.country}`);
                      onClose();
                    }}
                  >
                    <span className="preset-city">{preset.name}</span>
                    <span className="preset-country">{preset.country}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
