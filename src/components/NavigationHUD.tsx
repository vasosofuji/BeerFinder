import React, { useState } from 'react';
import type { Place, RouteInfo } from '../types';
import { openInGoogleMaps, type TransportMode } from '../services/routingService';
import {
  Footprints,
  Bike,
  Car,
  Navigation,
  ChevronDown,
  ChevronUp,
  X,
  ExternalLink,
} from 'lucide-react';

interface NavigationHUDProps {
  place: Place;
  route: RouteInfo | null;
  mode: TransportMode;
  onChangeMode: (mode: TransportMode) => void;
  onClose: () => void;
}

export const NavigationHUD: React.FC<NavigationHUDProps> = ({
  place,
  route,
  mode,
  onChangeMode,
  onClose,
}) => {
  const [showSteps, setShowSteps] = useState(false);

  const durationMin = route ? route.durationMinutes : place.walkingDurationMin;
  const distanceMeters = route ? route.distanceMeters : place.distance;

  const nextStep = route && route.steps.length > 0 ? route.steps[0] : null;

  return (
    <div className="nav-hud-floating">
      <div className="nav-hud-card">
        {/* Top Info Bar */}
        <div className="nav-hud-top">
          <div className="nav-hud-destination">
            <span className="dest-prefix">Routing to</span>
            <span className="dest-name">{place.name}</span>
          </div>

          <div className="nav-mode-selector">
            <button
              className={`mode-btn ${mode === 'foot' ? 'active' : ''}`}
              onClick={() => onChangeMode('foot')}
              title="Walking"
            >
              <Footprints size={16} />
            </button>
            <button
              className={`mode-btn ${mode === 'bike' ? 'active' : ''}`}
              onClick={() => onChangeMode('bike')}
              title="Cycling"
            >
              <Bike size={16} />
            </button>
            <button
              className={`mode-btn ${mode === 'car' ? 'active' : ''}`}
              onClick={() => onChangeMode('car')}
              title="Driving"
            >
              <Car size={16} />
            </button>
          </div>

          <button className="nav-close-btn" onClick={onClose} title="Cancel route">
            <X size={18} />
          </button>
        </div>

        {/* ETA & Distance Row */}
        <div className="nav-stats-row">
          <div className="nav-eta-block">
            <span className="eta-number">{durationMin}</span>
            <span className="eta-unit">min</span>
          </div>

          <div className="nav-dist-block">
            <span className="dist-number">
              {distanceMeters > 1000
                ? `${(distanceMeters / 1000).toFixed(1)} km`
                : `${distanceMeters} m`}
            </span>
            <span className="dist-label">distance</span>
          </div>

          <div className="nav-savings-block">
            <span className="savings-val">
              {place.pricing.symbol}{place.pricing.estimatedCan05L}
            </span>
            <span className="savings-label">per 0.5L beer</span>
          </div>
        </div>

        {/* Next Step / Maneuver */}
        {nextStep && (
          <div
            className="nav-next-step"
            onClick={() => setShowSteps(!showSteps)}
          >
            <div className="step-direction-icon">
              <Navigation size={18} />
            </div>
            <div className="step-text-wrap">
              <span className="step-instruction">{nextStep.instruction}</span>
              {nextStep.distance > 0 && (
                <span className="step-dist-sub">{nextStep.distance} meters ahead</span>
              )}
            </div>
            <button className="step-expand-icon">
              {showSteps ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        )}

        {/* Expandable Step List */}
        {showSteps && route && route.steps.length > 0 && (
          <div className="nav-steps-drawer">
            <div className="steps-list-title">Turn-by-Turn Directions</div>
            <div className="steps-scroll">
              {route.steps.map((st, idx) => (
                <div key={idx} className="step-item">
                  <span className="step-idx">{idx + 1}</span>
                  <div className="step-content">
                    <span className="step-desc">{st.instruction}</span>
                    {st.distance > 0 && (
                      <span className="step-sub">{st.distance}m</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions Footer */}
        <div className="nav-hud-actions">
          <button
            className="launch-live-gps-btn"
            onClick={() => openInGoogleMaps(place.lat, place.lon, mode)}
          >
            <Navigation size={16} />
            <span>Turn-by-Turn in Google Maps</span>
            <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
