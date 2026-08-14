import React from 'react';
import type { FilterState, FilterTierOption, SortOption } from '../types';
import { Sparkles, Clock, DollarSign, Footprints, ShieldCheck, Snowflake, X } from 'lucide-react';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onUpdateFilters: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilters,
  onResetFilters,
}) => {
  if (!isOpen) return null;

  const tiers: { id: FilterTierOption; label: string; icon: string; desc: string }[] = [
    { id: 'all', label: 'All Places', icon: '🏪', desc: 'All nearby stores' },
    { id: 'discount', label: 'Hard Discounters', icon: '🏷️', desc: 'Cheapest ($) - Lidl, KAM, Aldi' },
    { id: 'supermarket', label: 'Supermarkets', icon: '🛒', desc: 'Wide range - Vero, Rewe, Kaufland' },
    { id: 'kiosk', label: 'Kiosks & Spätis', icon: '🌙', desc: 'Fast grab, late night, cold cans' },
    { id: 'liquor', label: 'Specialty / Craft', icon: '🍺', desc: 'Craft beers & specialty alcohol' },
  ];

  const sortOptions: { id: SortOption; label: string; icon: any }[] = [
    { id: 'effective', label: 'Smart Best Value (Distance vs Savings)', icon: Sparkles },
    { id: 'cheapest', label: 'Lowest Beer Price ($)', icon: DollarSign },
    { id: 'distance', label: 'Shortest Walking Distance', icon: Footprints },
    { id: 'open', label: 'Verified Open First', icon: Clock },
  ];

  const walkTimes: { value: number | null; label: string }[] = [
    { value: null, label: 'Any' },
    { value: 5, label: '≤ 5 min' },
    { value: 10, label: '≤ 10 min' },
    { value: 15, label: '≤ 15 min' },
    { value: 25, label: '≤ 25 min' },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="filter-drawer-card" onClick={(e) => e.stopPropagation()}>
        <div className="filter-header">
          <div className="filter-title-row">
            <span className="filter-title">Filters & Sorting</span>
            <button className="close-filter-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
          <p className="filter-subtitle">Fine-tune your beer hunt parameters</p>
        </div>

        <div className="filter-scroll-area">
          {/* Sorting */}
          <div className="filter-section">
            <label className="section-label">Sort Priority</label>
            <div className="sort-grid">
              {sortOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = filters.sortBy === opt.id;
                return (
                  <button
                    key={opt.id}
                    className={`sort-option-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => onUpdateFilters({ sortBy: opt.id })}
                  >
                    <Icon size={16} className="sort-icon" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Market Type / Tier */}
          <div className="filter-section">
            <label className="section-label">Store Category</label>
            <div className="tier-list">
              {tiers.map((t) => (
                <button
                  key={t.id}
                  className={`tier-pill ${filters.tierFilter === t.id ? 'active' : ''}`}
                  onClick={() => onUpdateFilters({ tierFilter: t.id })}
                >
                  <span className="tier-emoji">{t.icon}</span>
                  <div className="tier-texts">
                    <span className="tier-name">{t.label}</span>
                    <span className="tier-desc">{t.desc}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Toggles */}
          <div className="filter-section">
            <label className="section-label">Status & Perks</label>
            <div className="toggle-list">
              <label className="toggle-row">
                <div className="toggle-info">
                  <span className="toggle-title">
                    <Clock size={16} className="text-green" />
                    Open Right Now Only
                  </span>
                  <span className="toggle-hint">Hide closed & unknown schedule stores</span>
                </div>
                <input
                  type="checkbox"
                  className="modern-switch"
                  checked={filters.openNowOnly}
                  onChange={(e) => onUpdateFilters({ openNowOnly: e.target.checked })}
                />
              </label>

              <label className="toggle-row">
                <div className="toggle-info">
                  <span className="toggle-title">
                    <Snowflake size={16} className="text-blue" />
                    High Cold Beer Probability
                  </span>
                  <span className="toggle-hint">Prioritize spots with chilled walk-in fridges</span>
                </div>
                <input
                  type="checkbox"
                  className="modern-switch"
                  checked={filters.coldBeerOnly}
                  onChange={(e) => onUpdateFilters({ coldBeerOnly: e.target.checked })}
                />
              </label>

              <label className="toggle-row">
                <div className="toggle-info">
                  <span className="toggle-title">
                    <ShieldCheck size={16} className="text-amber" />
                    Exclude Gas Stations
                  </span>
                  <span className="toggle-hint">Focus on genuine supermarkets & kiosks</span>
                </div>
                <input
                  type="checkbox"
                  className="modern-switch"
                  checked={filters.excludeGasStations}
                  onChange={(e) => onUpdateFilters({ excludeGasStations: e.target.checked })}
                />
              </label>
            </div>
          </div>

          {/* Walking Distance Limit */}
          <div className="filter-section">
            <label className="section-label">Max Walking Time</label>
            <div className="walk-pills-row">
              {walkTimes.map((w) => (
                <button
                  key={w.label}
                  className={`walk-pill ${filters.maxWalkMinutes === w.value ? 'active' : ''}`}
                  onClick={() => onUpdateFilters({ maxWalkMinutes: w.value })}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="filter-footer">
          <button className="reset-filter-btn" onClick={onResetFilters}>
            Reset Defaults
          </button>
          <button className="apply-filter-btn" onClick={onClose}>
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};
