import React from 'react';
import type { Place } from '../types';
import { Footprints, Snowflake, ArrowRight, Info, CheckCircle2, AlertCircle } from 'lucide-react';

interface PlaceCardProps {
  place: Place;
  isSelected: boolean;
  onSelect: (place: Place) => void;
  onOpenDetails: (place: Place) => void;
}

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  isSelected,
  onSelect,
  onOpenDetails,
}) => {
  const { pricing, openInfo } = place;

  const getTierColorClass = () => {
    switch (place.marketTier) {
      case 'hard_discount':
        return 'tier-discount';
      case 'hypermarket':
      case 'supermarket':
        return 'tier-supermarket';
      case 'convenience_kiosk':
        return 'tier-kiosk';
      case 'liquor_specialty':
        return 'tier-liquor';
      default:
        return 'tier-default';
    }
  };

  const getTierLabel = () => {
    switch (place.marketTier) {
      case 'hard_discount':
        return 'Hard Discount';
      case 'hypermarket':
        return 'Hypermarket';
      case 'supermarket':
        return 'Supermarket';
      case 'convenience_kiosk':
        return 'Kiosk / Späti';
      case 'liquor_specialty':
        return 'Craft & Liquor';
      case 'upscale_grocery':
        return 'Specialty Market';
    }
  };

  return (
    <div
      className={`place-card ${isSelected ? 'place-card-active' : ''} ${getTierColorClass()}`}
      onClick={() => onSelect(place)}
    >
      <div className="card-top-row">
        <div className="card-badges">
          <span className={`market-tier-badge ${getTierColorClass()}`}>
            {getTierLabel()}
          </span>

          {pricing.savingsComparedToKioskPct > 15 && (
            <span className="savings-badge">
              Save ~{pricing.savingsComparedToKioskPct}%
            </span>
          )}

          {pricing.featuredDealBadge && (
            <span className="deal-badge">{pricing.featuredDealBadge}</span>
          )}
        </div>

        <div className="price-tier-symbol" title={`Price category: ${pricing.priceTierDisplay}`}>
          {pricing.priceTierDisplay}
        </div>
      </div>

      <div className="card-main">
        <div className="card-title-block">
          <h3 className="card-title">{place.name}</h3>
          {place.address && <p className="card-address">{place.address}</p>}
        </div>

        <div className="beer-price-highlight">
          <div className="price-primary">
            <span className="price-currency">{pricing.symbol}</span>
            <span className="price-number">{pricing.estimatedCan05L}</span>
            <span className="price-unit">/ 0.5L can</span>
          </div>
          <div className="price-secondary">
            <span>6-pack ~{pricing.symbol}{pricing.estimated6Pack}</span>
          </div>
        </div>
      </div>

      <div className="card-meta-row">
        <div className="meta-left">
          <div className="walk-stat">
            <Footprints size={14} className="meta-icon" />
            <span>{place.walkingDurationMin} min ({place.distance}m)</span>
          </div>

          <div className={`status-pill status-${openInfo.status.toLowerCase()}`}>
            {openInfo.status === 'OPEN' ? (
              <CheckCircle2 size={12} />
            ) : (
              <AlertCircle size={12} />
            )}
            <span>{openInfo.displayText}</span>
          </div>

          {pricing.coldBeerProbability === 'high' && (
            <span className="cold-badge" title="High likelihood of chilled beer">
              <Snowflake size={11} /> Cold
            </span>
          )}
        </div>

        <div className="card-actions">
          <button
            className="card-info-btn"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetails(place);
            }}
            title="View store & beer details"
          >
            <Info size={16} />
          </button>

          <button
            className="card-route-btn"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(place);
            }}
            title="Navigate here"
          >
            <span>Route</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
