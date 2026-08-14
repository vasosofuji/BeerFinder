import opening_hours from 'opening_hours';
import type { OpenStatusInfo } from '../types';

export function parseOpeningHours(rawHours?: string, date: Date = new Date()): OpenStatusInfo {
  if (!rawHours || !rawHours.trim()) {
    return {
      status: 'UNKNOWN',
      displayText: 'Hours not listed',
      is24_7: false,
    };
  }

  const cleanHours = rawHours.trim().toLowerCase();

  if (cleanHours === '24/7' || cleanHours === 'mo-su 00:00-24:00' || cleanHours === '24 hours') {
    return {
      status: 'OPEN',
      displayText: 'Open 24/7',
      is24_7: true,
      scheduleSummary: 'Open 24 Hours / 7 Days',
    };
  }

  try {
    const oh = new opening_hours(rawHours);
    const isOpen = oh.getState(date);

    if (isOpen) {
      // Find closing time
      const nextChange = oh.getNextChange(date);
      let closingText = 'Open now';
      let closingTime: string | undefined;

      if (nextChange) {
        const hours = nextChange.getHours().toString().padStart(2, '0');
        const minutes = nextChange.getMinutes().toString().padStart(2, '0');
        closingTime = `${hours}:${minutes}`;
        closingText = `Open • Closes ${closingTime}`;
      }

      return {
        status: 'OPEN',
        displayText: closingText,
        closingTime,
        is24_7: false,
        scheduleSummary: rawHours,
      };
    } else {
      // Find next opening time
      const nextChange = oh.getNextChange(date);
      let openText = 'Closed';
      if (nextChange) {
        const isToday = nextChange.toDateString() === date.toDateString();
        const hours = nextChange.getHours().toString().padStart(2, '0');
        const minutes = nextChange.getMinutes().toString().padStart(2, '0');
        openText = isToday 
          ? `Closed • Opens at ${hours}:${minutes}`
          : `Closed • Opens ${nextChange.toLocaleDateString(undefined, { weekday: 'short' })} ${hours}:${minutes}`;
      }

      return {
        status: 'CLOSED',
        displayText: openText,
        is24_7: false,
        scheduleSummary: rawHours,
      };
    }
  } catch {
    // If opening_hours library parsing fails on a custom or messy OSM string
    // Attempt basic regex heuristics
    const timeMatch = rawHours.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
    if (timeMatch) {
      return {
        status: 'UNKNOWN',
        displayText: `Hours: ${rawHours}`,
        scheduleSummary: rawHours,
        is24_7: false,
      };
    }

    return {
      status: 'UNKNOWN',
      displayText: 'Hours not verified',
      scheduleSummary: rawHours,
      is24_7: false,
    };
  }
}
