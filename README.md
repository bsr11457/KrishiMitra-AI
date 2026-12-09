# KrishiMitra AI

**Smart Farming, Better Harvests.**

KrishiMitra AI is a full-stack Indian AgriTech web application built with React, TypeScript, Tailwind CSS, Node.js Express, Mongoose/MongoDB Atlas (with automatic local server-side persistence fallback), and Google Gemini AI.

## Key Features

1. **Farmer Authentication & Profile (`/auth`, `/profile`)**
   - Email or mobile number login with `scrypt` password hashing and JWT Bearer authentication.
   - Farmer registration with State, District, Village, and preferred language (`English`, `Hindi`, `Telugu`, `Kannada`).
   - Profile management, saved crops, saved disease reports, saved crop recommendations, and permanent account deletion.
   - Guest access to Plant Disease Screening without mandatory login.
2. **Farmer Dashboard (`/`)**
   - Localized greeting, live weather snapshot, agricultural alerts, quick action cards, recent disease scans, and seasonal tips.
3. **Crop Selection Library (`/crops`)**
   - Searchable catalog of 11 Indian crops (Rice, Wheat, Cotton, Maize, Tomato, Chilli, Groundnut, Sugarcane, Soybean, Potato, Onion) with soil, water, season, and disease details.
4. **AI Plant Disease Screening (`/disease`)**
   - Live camera capture, gallery image upload (JPEG, PNG, WebP up to 5 MB), and a built-in sample tomato leaf image.
   - Supports two-stage PlantVillage MobileNetV2 classification (`HUGGINGFACE_API_KEY`) paired with Google Gemini explanations, or preliminary AI visual screening when no external classifier key is configured.
   - Explicitly displays confidence, uncertainty notes, `"Unable to identify"` handling for unclear photos, and safe non-chemical/expert-referral guidance without invented pesticide dosages.
5. **Weather & Agricultural Advisories (`/weather`)**
   - Search by Indian village, district, or city.
   - Uses OpenWeatherMap API when `OPENWEATHER_API_KEY` is configured, or live Open-Meteo meteorological data with transparent source labeling and last-updated timestamp.
   - 7-day temperature & rain probability charts plus irrigation, heat stress, and spray-drift advisories.
6. **AI Crop Recommendations (`/recommendations`)**
   - Multi-factor agronomic suitability scoring across Soil Type, pH, N/P/K, Temperature, Humidity, Rainfall, Water availability, and Season, paired with Gemini explanations.
7. **Agricultural Market Prices (`/market`)**
   - Filterable Indian mandi price table, highest/lowest modal mandi cards, and Recharts price trend chart.
   - Uses `data.gov.in` AGMARKNET live feed when `DATA_GOV_API_KEY` is set, and clearly labels offline fallback records as **Demo Reference Data**.
8. **KrishiBot Floating Assistant**
   - Multilingual agricultural Q&A in English, Hindi, Telugu, and Kannada with optional browser voice input (`Web Speech API`) and persistent chat history for logged-in farmers.

## Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting environment):

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
MONGODB_URI=
OPENWEATHER_API_KEY=
DATA_GOV_API_KEY=
HUGGINGFACE_API_KEY=
```

## Local Development

```bash
npm install
npm run dev
```

The Express + Vite dev server starts on `http://localhost:3000`.

## Production Build & Run

```bash
npm run build
npm start
```
