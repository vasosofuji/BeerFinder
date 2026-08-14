# 🍺 BeerFinder

**BeerFinder** is an ultra-fast, mobile-first, zero-cost intelligence application designed to find the closest, cheapest open market or store to buy cold beer anywhere in the world.

100% Free & Open-Source. Relies on open crowdsourced geographic data with zero paid API dependencies.

---

## 🚀 Key Features

### 1. 🎯 Precision Beer Pricing & Market Engine
- **Geo-Aware Currency & Price Calibration:** Automatically detects country, currency (`MKD ден`, `EUR €`, `USD $`, `GBP £`, `PLN zł`, `CZK Kč`, etc.), and baseline retail beer economics.
- **Granular Store Categorization:**
  - **Hard Discounters (Tier 1):** Global (`Lidl`, `Aldi`, `Penny`, `Netto`, `Biedronka`, `Hofer`, `Mere`) & Regional (`KAM`, `Stokmak`, `Kipper`, `Aman`) with maximum savings (up to 48% vs kiosks).
  - **Supermarkets & Hypermarkets (Tier 2):** `Kaufland`, `Vero`, `Tinex`, `Rewe`, `Edeka`, `Tesco`, `Carrefour`, `Mercadona`, `Albert Heijn`, `Spar`.
  - **Kiosks, Spätis & Bodegas (Tier 3):** `7-Eleven`, `OXXO`, `Circle K`, `Trafika`, `Tabak`, `Späti`, 24/7 night shops.
  - **Craft & Specialty Alcohol (Tier 4):** Dedicated bottle shops, beverage centers, import specialists.
- **Detailed Price Breakdown:** Single 0.5L can estimate, 6-pack bulk pricing, craft bottle rates, and cold beer likelihood score.

### 2. 🚶 Intelligent Auto-Routing & Navigation
- **Effective Score Algorithm:** Intelligently balances physical walking meters against percentage beer savings — prioritizing stores where a slightly longer walk saves significant money.
- **Turn-by-Turn Guidance:** Step-by-step pedestrian maneuver directions, live ETA, and distance calculations.
- **Multi-Mode Support:** Seamlessly switch between **Walking (Foot)**, **Cycling (Bike)**, and **Driving (Car)**.
- **1-Tap External Navigation:** Deep links to **Google Maps**, **Apple Maps**, and **Waze** for voice-guided turn-by-turn navigation.

### 3. 🌐 Zero-Downtime Overpass Fallback Cluster
- Connects to a resilient multi-mirror Overpass API pool (`overpass-api.de`, `kumi.systems`, `private.coffee`, `mail.ru`) with automatic failover, request timeouts, and client-side in-memory caching.

### 4. 📱 Mobile-Native Experience & PWA
- **Silky Touch Gestures:** 3-state bottom sheet drawer (Peek, Half Sheet, Full Expanded) with smooth inertial drag.
- **Adaptive Layout:** Mobile bottom drawer transitions into a desktop split-screen sidebar on screens $\ge 960\text{px}$.
- **Worldwide City Search:** Instant Nominatim search bar with preset major cities or high-accuracy GPS auto-centering.
- **Deep Filter Drawer:** Filter by "Open Now", "Hard Discounters Only", "Cold Beer Priority", "Max Walking Time", and "Exclude Gas Stations".

---

## 🛠️ Tech Stack

- **Frontend:** React 19 + TypeScript + Vite 8
- **Styling:** Modern Vanilla CSS Design Tokens (Zero Tailwind overhead, smooth 60fps animations)
- **Mapping:** Leaflet & React-Leaflet with Dark Matter vector tiles
- **Data Engine:** OpenStreetMap & Overpass API Multi-Mirror Pool
- **Routing Engine:** Project-OSRM Pedestrian & Transport Router
- **Schedules:** `opening_hours` parser
- **PWA & Native:** `vite-plugin-pwa` + Capacitor Android

---

## 📱 How to Run & Install

### Development
```bash
npm install
npm run dev
```

### Production Build
```bash
npm run build
```

### Install as Standalone App (PWA)
- **iOS Safari:** Tap the **Share** button $\rightarrow$ **Add to Home Screen**.
- **Android Chrome:** Tap the menu ($\vdots$) $\rightarrow$ **Install App** / **Add to Home Screen**.

---

## ⚠️ Legal & Safety Disclaimer

1. **No Liability:** This application is provided "as is", without warranty of any kind. The creators assume zero responsibility or liability for damages, accidents, or legal consequences arising from use.
2. **Crowdsourced Data:** Opening hours, pricing estimates, and map paths are crowdsourced from OpenStreetMap and calculated mathematically.
3. **Safety & Laws:** Obey all local laws, pedestrian rules, private property restrictions, and legal drinking age requirements. Never drink and drive.
