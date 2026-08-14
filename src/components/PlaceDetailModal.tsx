import React from 'react';
import type { Place } from '../types';
import {
  X,
  ExternalLink,
  Navigation,
  Footprints,
  Clock,
  CheckCircle2,
  AlertCircle,
  Share2,
  Phone,
  Globe,
  Sparkles,
  MapPin,
  Beer,
  Snowflake,
} from 'lucide-react';
import {
  openInGoogleMaps,
  openInAppleMaps,
  openInWaze,
} from '../services/routingService';

interface PlaceDetailModalProps {
  place: Place | null;
  onClose: () => void;
  onStartRoute: (place: Place) => void;
}

export const PlaceDetailModal: React.FC<PlaceDetailModalProps> = ({
  place,
  onClose,
  onStartRoute,
}) => {
  if (!place) return null;

  const { pricing, openInfo } = place;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${place.name} on BeerFinder`,
        text: `Check out ${place.name} - 0.5L beer for ~${pricing.symbol}${pricing.estimatedCan05L}!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(
        `${place.name} - 0.5L beer ~${pricing.symbol}${pricing.estimatedCan05L} (${place.address || ''})`
      );
      alert('Store details copied to clipboard!');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="detail-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="detail-header">
          <div className="detail-title-group">
            <div className="detail-tier-row">
              <span className="market-tier-badge">
                {place.marketTier.replace('_', ' ').toUpperCase()}
              </span>
              {pricing.savingsComparedToKioskPct > 0 && (
                <span className="savings-badge">
                  Save ~{pricing.savingsComparedToKioskPct}% vs Kiosks
                </span>
              )}
            </div>
            <h2 className="detail-title">{place.name}</h2>
            {place.address && (
              <p className="detail-address">
                <MapPin size={14} className="inline-icon" />
                {place.address}
              </p>
            )}
          </div>

          <button className="close-modal-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="detail-body">
          {/* Quick Distance & Walk Bar */}
          <div className="detail-stat-bar">
            <div className="stat-box">
              <span className="stat-label">Walk Time</span>
              <span className="stat-val">
                <Footprints size={15} />
                {place.walkingDurationMin} min
              </span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Distance</span>
              <span className="stat-val">{place.distance} meters</span>
            </div>
            <div className="stat-box">
              <span className="stat-label">Status</span>
              <span className={`stat-val status-text-${openInfo.status.toLowerCase()}`}>
                {openInfo.status === 'OPEN' ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <AlertCircle size={15} />
                )}
                {openInfo.displayText}
              </span>
            </div>
          </div>

          {/* Beer Economics Section */}
          <div className="detail-section">
            <div className="section-header-row">
              <div className="section-title">
                <Beer size={18} className="text-amber" />
                <span>Estimated Beer Pricing</span>
              </div>
              <span className="price-tag-badge">{pricing.priceTierDisplay} Tier</span>
            </div>

            <div className="pricing-grid">
              <div className="pricing-card highlighted">
                <span className="card-lbl">0.5L Standard Can</span>
                <div className="card-amount">
                  <span className="sym">{pricing.symbol}</span>
                  <span className="val">{pricing.estimatedCan05L}</span>
                </div>
                <span className="card-sub">Domestic / Lager</span>
              </div>

              <div className="pricing-card">
                <span className="card-lbl">6-Pack Cans</span>
                <div className="card-amount">
                  <span className="sym">{pricing.symbol}</span>
                  <span className="val">{pricing.estimated6Pack}</span>
                </div>
                <span className="card-sub">Bulk discount</span>
              </div>

              <div className="pricing-card">
                <span className="card-lbl">Craft / Import</span>
                <div className="card-amount">
                  <span className="sym">{pricing.symbol}</span>
                  <span className="val">{pricing.estimatedCraftBottle}</span>
                </div>
                <span className="card-sub">0.33L / 0.5L Specialty</span>
              </div>
            </div>

            {/* Beer Amenities */}
            <div className="amenities-row">
              <div className="amenity-chip">
                <Snowflake size={15} className={pricing.coldBeerProbability === 'high' ? 'text-blue' : 'text-gray'} />
                <span>
                  Cold Beer: <strong>{pricing.coldBeerProbability.toUpperCase()}</strong>
                </span>
              </div>
              <div className="amenity-chip">
                <Sparkles size={15} className="text-amber" />
                <span>
                  Variety: <strong>{pricing.varietyRating.replace('_', ' ').toUpperCase()}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Opening Schedule */}
          <div className="detail-section">
            <div className="section-title">
              <Clock size={17} className="text-amber" />
              <span>Opening Hours & Schedule</span>
            </div>
            <div className="schedule-box">
              <div className="schedule-status-row">
                <span className={`status-badge-lg ${openInfo.status.toLowerCase()}`}>
                  {openInfo.status === 'OPEN' ? 'Verified Open' : openInfo.status === 'CLOSED' ? 'Currently Closed' : 'Hours Unconfirmed'}
                </span>
                <span className="schedule-desc">{openInfo.displayText}</span>
              </div>
              {openInfo.scheduleSummary && (
                <div className="schedule-raw">
                  <code>{openInfo.scheduleSummary}</code>
                </div>
              )}
            </div>
          </div>

          {/* Contact & Extra Details */}
          {(place.phone || place.website) && (
            <div className="detail-section">
              <div className="contact-links">
                {place.phone && (
                  <a href={`tel:${place.phone}`} className="contact-btn">
                    <Phone size={16} />
                    <span>{place.phone}</span>
                  </a>
                )}
                {place.website && (
                  <a
                    href={place.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-btn"
                  >
                    <Globe size={16} />
                    <span>Official Website</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Navigation Action Launchers */}
          <div className="detail-nav-actions">
            <button
              className="primary-route-btn"
              onClick={() => {
                onStartRoute(place);
                onClose();
              }}
            >
              <Navigation size={18} />
              <span>Start In-App Route</span>
            </button>

            <div className="external-nav-row">
              <button
                className="external-map-btn google"
                onClick={() => openInGoogleMaps(place.lat, place.lon)}
              >
                <span>Google Maps</span>
                <ExternalLink size={14} />
              </button>

              <button
                className="external-map-btn apple"
                onClick={() => openInAppleMaps(place.lat, place.lon)}
              >
                <span>Apple Maps</span>
                <ExternalLink size={14} />
              </button>

              <button
                className="external-map-btn waze"
                onClick={() => openInWaze(place.lat, place.lon)}
              >
                <span>Waze</span>
                <ExternalLink size={14} />
              </button>

              <button className="share-btn" onClick={handleShare} title="Share place">
                <Share2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
