# 🍺 BeerFinder

BeerFinder is a fast, standalone, mobile-optimized application designed to help you quickly find the closest, cheapest open market or store to buy a beer. 

It is 100% free, open-source, and relies entirely on crowd-sourced data, requiring no paid APIs.

## 🚀 Features
- **Instant Location Snapping:** Uses your device's high-accuracy Geolocation API to instantly center the map on your exact coordinates.
- **Smart Price Auto-Routing:** If multiple shops are nearby, the app mathematically prioritizes and auto-routes you to the cheaper option (e.g. discount supermarkets) using an *Effective Distance* algorithm.
- **Verified Open Status:** Pulls live data from OpenStreetMap. Stores are clearly marked as **VERIFIED OPEN** or **HOURS UNKNOWN** (if their schedule isn't logged). Closed stores are completely hidden!
- **Gas Station Filter:** Excludes gas stations to prioritize genuine markets and supermarkets.
- **Progressive Web App (PWA):** Installs as a standalone native app on iOS and Android straight from your browser.
- **Global & Localized Support:** Contains custom logic for global discount chains (Aldi, Lidl, Walmart, etc.) as well as specific local chains in North Macedonia (KAM, Stokmak, Kipper).

## 📱 How to Use
1. Open the app on your mobile phone's browser.
2. Accept the **Location Permission** prompt when asked.
3. The app will instantly find nearby stores and draw the shortest walking path to the most optimal open location.
4. **(Optional)** To install it as a native standalone app:
   - **iOS:** Tap the "Share" button and select "Add to Home Screen".
   - **Android:** Tap the "Install App" banner or select "Add to Home screen" from the Chrome menu.

## 🛠️ Tech Stack
- **Frontend:** React + Vite
- **Mapping:** Leaflet (`react-leaflet`) for free tile rendering
- **Data Querying:** Overpass API (OpenStreetMap)
- **Routing:** Project-OSRM for pedestrian pathfinding
- **Native Wrapper:** Capacitor

---

## ⚠️ Legal & Safety Disclaimer

**By using this application, you acknowledge and agree to the following:**

1. **No Liability:** This application is provided "as is", without warranty of any kind. The developer(s) and creator(s) of BeerFinder assume **zero responsibility or liability** for any damages, injuries, accidents, legal issues, or negative consequences that arise from using this software. 
2. **Data Accuracy:** All mapping, location, routing, and store status data is crowdsourced via OpenStreetMap. We do not guarantee the accuracy of store hours, store existence, pricing, or the safety of the provided pedestrian routes.
3. **Safety & Trespassing:** You are entirely responsible for ensuring your travel path is safe and legal. Do not trespass on private property, ignore traffic signals, or enter dangerous areas simply because the map suggests a route.
4. **Age Restrictions & Laws:** You must be of legal drinking age in your respective jurisdiction to purchase and consume alcohol. This app does not promote underage drinking, illegal substance distribution, or illegal activities of any kind.
5. **Drink Responsibly:** Never drink and drive. Always act responsibly and within the bounds of your local laws.
