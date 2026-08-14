import React from 'react';
import type { FilterState, FilterTierOption } from '../types';
import { Sparkles, Clock, DollarSign, Snowflake } from 'lucide-react';

interface FilterBarProps {
  filters: FilterState;
  onUpdateFilters: (newFilters: Partial<FilterState>) => void;
  onOpenFullFilters: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onUpdateFilters,
  onOpenFullFilters,
}) => {
  const toggleTier = (tier: FilterTierOption) => {
    onUpdateFilters({
      tierFilter: filters.tierFilter === tier ? 'all' : tier,
    });
  };

  return (
    <div className="filter-chips-scroll">
      <button
        className={`chip ${filters.sortBy === 'effective' ? 'chip-active' : ''}`}
        onClick={() =>
          onUpdateFilters({
            sortBy: filters.sortBy === 'effective' ? 'distance' : 'effective',
          })
        }
      >
        <Sparkles size={13} />
        <span>Best Value</span>
      </button>

      <button
        className={`chip ${filters.tierFilter === 'discount' ? 'chip-active' : ''}`}
        onClick={() => toggleTier('discount')}
      >
        <DollarSign size={13} />
        <span>Hard Discounters</span>
      </button>

      <button
        className={`chip ${filters.openNowOnly ? 'chip-active' : ''}`}
        onClick={() => onUpdateFilters({ openNowOnly: !filters.openNowOnly })}
      >
        <Clock size={13} />
        <span>Open Now</span>
      </button>

      <button
        className={`chip ${filters.tierFilter === 'supermarket' ? 'chip-active' : ''}`}
        onClick={() => toggleTier('supermarket')}
      >
        <span>🛒 Supermarkets</span>
      </button>

      <button
        className={`chip ${filters.tierFilter === 'kiosk' ? 'chip-active' : ''}`}
        onClick={() => toggleTier('kiosk')}
      >
        <span>🌙 Kiosks & Spätis</span>
      </button>

      <button
        className={`chip ${filters.coldBeerOnly ? 'chip-active' : ''}`}
        onClick={() => onUpdateFilters({ coldBeerOnly: !filters.coldBeerOnly })}
      >
        <Snowflake size={13} />
        <span>Cold Beer</span>
      </button>

      <button className="chip chip-more" onClick={onOpenFullFilters}>
        <span>⚙️ More</span>
      </button>
    </div>
  );
};
