import React, { useState, useRef, useEffect } from 'react';
import type { Place, FilterState } from '../types';
import { PlaceCard } from './PlaceCard';
import { FilterBar } from './FilterBar';
import { Sparkles, ChevronUp, ChevronDown, Compass } from 'lucide-react';

interface BottomSheetProps {
  places: Place[];
  selectedPlace: Place | null;
  loading: boolean;
  errorMsg: string | null;
  filters: FilterState;
  onUpdateFilters: (newFilters: Partial<FilterState>) => void;
  onOpenFullFilters: () => void;
  onSelectPlace: (place: Place) => void;
  onOpenDetails: (place: Place) => void;
  onRetry: () => void;
  onOpenSearch: () => void;
}

export type SheetSnap = 'collapsed' | 'half' | 'expanded';

export const BottomSheet: React.FC<BottomSheetProps> = ({
  places,
  selectedPlace,
  loading,
  errorMsg,
  filters,
  onUpdateFilters,
  onOpenFullFilters,
  onSelectPlace,
  onOpenDetails,
  onRetry,
  onOpenSearch,
}) => {
  const [snap, setSnap] = useState<SheetSnap>('half');
  const touchStartY = useRef<number>(0);
  const currentSnapRef = useRef<SheetSnap>('half');

  useEffect(() => {
    currentSnapRef.current = snap;
  }, [snap]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchEndY - touchStartY.current;

    // Swiped Down
    if (deltaY > 50) {
      if (currentSnapRef.current === 'expanded') setSnap('half');
      else if (currentSnapRef.current === 'half') setSnap('collapsed');
    }
    // Swiped Up
    else if (deltaY < -50) {
      if (currentSnapRef.current === 'collapsed') setSnap('half');
      else if (currentSnapRef.current === 'half') setSnap('expanded');
    }
  };

  const cycleSnap = () => {
    if (snap === 'collapsed') setSnap('half');
    else if (snap === 'half') setSnap('expanded');
    else setSnap('collapsed');
  };

  const bestValuePlace = places.length > 0 ? places[0] : null;

  return (
    <div className={`bottom-sheet-container snap-${snap}`}>
      {/* Drag & Header Zone */}
      <div
        className="sheet-header"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={cycleSnap}
      >
        <div className="sheet-drag-handle"></div>

        <div className="sheet-header-content">
          <div className="sheet-title-group">
            <h2 className="sheet-main-title">
              {loading ? (
                'Scanning for cheap cold beer...'
              ) : places.length > 0 ? (
                <>
                  <span>Nearby Markets</span>
                  <span className="places-count-pill">{places.length}</span>
                </>
              ) : (
                'No Stores in Range'
              )}
            </h2>

            {!loading && bestValuePlace && (
              <div className="sheet-best-hint">
                <Sparkles size={12} className="text-amber" />
                <span>
                  Best Deal: <strong>{bestValuePlace.name}</strong> (~{bestValuePlace.pricing.symbol}{bestValuePlace.pricing.estimatedCan05L})
                </span>
              </div>
            )}
          </div>

          <button
            className="sheet-snap-toggle"
            aria-label="Toggle sheet height"
            onClick={(e) => {
              e.stopPropagation();
              cycleSnap();
            }}
          >
            {snap === 'expanded' ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>
      </div>

      {/* Quick Filters Scroll Bar */}
      <div className="sheet-filter-bar">
        <FilterBar
          filters={filters}
          onUpdateFilters={onUpdateFilters}
          onOpenFullFilters={onOpenFullFilters}
        />
      </div>

      {/* Results Scroll Area */}
      <div className="sheet-scroll-area">
        {loading && (
          <div className="sheet-status-box">
            <div className="beer-loading-animation">
              <span className="beer-foam">🍺</span>
              <div className="loading-bar">
                <div className="loading-progress"></div>
              </div>
            </div>
            <span className="loading-text">Analyzing local markets, discount stores & beer prices...</span>
          </div>
        )}

        {!loading && errorMsg && (
          <div className="sheet-error-box">
            <span className="error-icon">⚠️</span>
            <span className="error-text">{errorMsg}</span>
            <div className="error-btn-row">
              <button className="error-action-btn" onClick={onRetry}>
                Retry Search
              </button>
              <button className="error-action-btn secondary" onClick={onOpenSearch}>
                Choose Different City
              </button>
            </div>
          </div>
        )}

        {!loading && !errorMsg && places.length === 0 && (
          <div className="sheet-empty-box">
            <div className="empty-icon-wrap">
              <Compass size={36} />
            </div>
            <h3>No open beer spots match your filters</h3>
            <p>Try easing your filters or searching another neighborhood or city.</p>
            <div className="empty-actions">
              <button
                className="empty-btn"
                onClick={() =>
                  onUpdateFilters({
                    openNowOnly: false,
                    tierFilter: 'all',
                    coldBeerOnly: false,
                    maxWalkMinutes: null,
                  })
                }
              >
                Reset All Filters
              </button>
              <button className="empty-btn secondary" onClick={onOpenSearch}>
                Search Another City
              </button>
            </div>
          </div>
        )}

        {!loading &&
          places.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              isSelected={selectedPlace?.id === place.id}
              onSelect={(p) => {
                onSelectPlace(p);
                // Collapse slightly to give room to the map & route
                if (window.innerWidth < 768) {
                  setSnap('collapsed');
                }
              }}
              onOpenDetails={onOpenDetails}
            />
          ))}
      </div>
    </div>
  );
};
