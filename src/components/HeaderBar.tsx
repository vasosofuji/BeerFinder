import React from 'react';
import { Locate, Search, SlidersHorizontal, RefreshCw } from 'lucide-react';
import type { FilterState } from '../types';

interface HeaderBarProps {
  locationLabel?: string;
  currencySymbol?: string;
  isLocating: boolean;
  onLocateMe: () => void;
  onOpenSearch: () => void;
  onToggleFilters: () => void;
  filters: FilterState;
  onRefresh: () => void;
  placesCount: number;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  locationLabel,
  currencySymbol,
  isLocating,
  onLocateMe,
  onOpenSearch,
  onToggleFilters,
  filters,
  onRefresh,
  placesCount,
}) => {
  const hasActiveFilters = filters.openNowOnly || filters.tierFilter !== 'all' || filters.coldBeerOnly || filters.maxWalkMinutes !== null;

  return (
    <header className="app-header">
      <div className="header-branding">
        <div className="logo-icon-wrap">
          <span className="logo-beer-emoji">🍺</span>
        </div>
        <div className="header-titles">
          <div className="logo-title">BeerFinder</div>
          <div className="location-pill" onClick={onOpenSearch} title="Click to change location">
            <span className="loc-dot"></span>
            <span className="loc-text">{locationLabel || 'Detecting location...'}</span>
            {currencySymbol && <span className="currency-tag">{currencySymbol}</span>}
          </div>
        </div>
      </div>

      <div className="header-actions">
        <button
          className="icon-btn"
          onClick={onOpenSearch}
          title="Search city or address"
          aria-label="Search location"
        >
          <Search size={18} />
        </button>

        <button
          className={`icon-btn ${hasActiveFilters ? 'btn-active' : ''}`}
          onClick={onToggleFilters}
          title="Filter markets & beer prices"
          aria-label="Filters"
        >
          <SlidersHorizontal size={18} />
          {hasActiveFilters && <span className="active-dot"></span>}
        </button>

        <button
          className={`icon-btn ${isLocating ? 'spin' : ''}`}
          onClick={onLocateMe}
          title="Snap to my exact GPS location"
          aria-label="Locate me"
          disabled={isLocating}
        >
          <Locate size={18} />
        </button>

        <button
          className="icon-btn"
          onClick={onRefresh}
          title={`Refresh (${placesCount} found)`}
          aria-label="Refresh"
        >
          <RefreshCw size={17} />
        </button>
      </div>
    </header>
  );
};
