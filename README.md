# 🌱 CarbonMind AI - AI-Powered Carbon Footprint Awareness Platform

CarbonMind AI is a modern, responsive single-page web application (React, Vite, Vanilla CSS) designed to help users calculate, track, and reduce their carbon footprint. The platform features personalized AI-driven advice, weekly reports, and gamified challenges powered by Google Gemini and Google Firebase.

---

## 🏗️ Technical Architecture & Decoupling

CarbonMind AI implements a highly modular, decoupled architecture where services are cleanly separated from the UI layer. This allows developers to mock, upgrade, or swap backend providers (e.g., from client-side SDKs to Vertex AI proxies or Cloud Run backend endpoints) without altering the React frontend.

### Architecture Data-Flow Diagram

```
                     +----------------------------+
                     |    React Frontend Views    |
                     |  (Pages & UI Components)   |
                     +--------------+-------------+
                                    |
                                    v
                     +--------------+-------------+
                     |    Global State Contexts   |
                     |  (AuthContext, AppDataContext)
                     +--------------+-------------+
                                    |
             +----------------------+----------------------+
             |                                             |
             v                                             v
+------------+------------+                  +-------------+------------+
|  Firebase Service Layer |                  |      AI Service Layer    |
| (Auth, DB, Storage,     |                  | (Router: Gemini, Vertex, |
|  Analytics wrappers)    |                  |  or offline local Mock)  |
+------------+------------+                  +-------------+------------+
             |                                             |
     +-------+-------+                             +-------+-------+
     v               v                             v               v
 [Firebase SDK] [Local Mock]                  [Gemini SDK]   [Local Mock]
 (Firestore,    (LocalStorage                 (Cloud API)    (Rules Engine)
  Auth, Cloud    Auth & DB)                                   
  Storage)
```

1. **AI Service Router (`src/services/ai/index.js`)**:
   Exposes standard promises (`chatWithCoach`, `generateWeeklyReport`, `generateCarbonReductionPlan`, `generatePersonalizedChallenges`) to the context. It dynamically forwards calls to:
   - **Gemini Client**: Client-side call using `@google/generative-ai` SDK.
   - **Vertex AI Client**: Standard proxy payloads ready to connect to a Vertex API backend service.
   - **Mock Client**: Offline rules-based engine generating recommendations using local state metrics.
2. **Firebase Service Gateway (`src/services/firebase/index.js`)**:
   Automatically detects if Firebase environment variables are loaded. If missing, it swaps active calls for local simulations, compiling database entities (users, footprints, challenges) to `localStorage` and generating local files to mimic cloud buckets.

---

## ⚡ Setup & Installation

### 1. Clone & Install Dependencies
First, ensure you have Node.js (version 18+) installed. In the project directory, run:
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in the root folder:
```bash
cp .env.example .env
```
Open `.env` and fill in your keys:
- **`VITE_AI_PROVIDER`**: Set to `gemini` to call Google Gemini API, or leave as `mock` for local-first testing.
- **`VITE_GEMINI_API_KEY`**: Put your Gemini Developer Key.
- **Firebase credentials**: Insert your Firestore/Auth credentials to sync database collections.

### 3. Launch Development Server
```bash
npm run dev
```
The app will launch on `http://localhost:3000`.

### 4. Execute Unit Tests
Verify mathematical formulas and form validation logic with Vitest:
```bash
npm run test
```

---

## 📈 Carbon Footprint Calculations & Coefficients

All calculations compile footprint sizes expressed in kilograms of CO2 equivalent (kg CO2e) per month.

| Category | Input Unit | Monthly Calculation Formula | EPA/IPCC Coefficient Reference |
| :--- | :--- | :--- | :--- |
| **🚗 Transportation** | Miles / Km per week | `Distance * 0.21 * 30` | 0.21 kg CO2e per mile/km |
| **⚡ Electricity** | kWh per month | `kWh * 0.45` | 0.45 kg CO2e per kWh (US Grid average) |
| **💧 Water Usage** | Gallons per day | `Gallons * 0.005 * 30` | 0.005 kg CO2e per gallon (treatment & heating) |
| **🍲 Food & Diet** | Preference category | `Daily Factor * 30` | Vegan: `2.5`, Vegetarian: `3.8`, Pescatarian: `5.4`, Omnivore: `7.2`, Heavy Meat: `10.5` |
| **🗑️ Waste** | Disposal frequency | `Daily Factor * 30` | Zero Waste: `0.5`, Low Waste: `1.5`, Medium Waste: `2.8`, High Waste: `4.5` |

---

## ♿ Accessibility & Security

- **Keyboard Focus Controls**: Custom outline rings styled in `src/styles/index.css` highlight interactive inputs, buttons, and nav anchors on tab focuses.
- **Semantic HTML**: Fully uses HTML5 structural items (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) to allow screen readers to parse the layout correctly.
- **Safe State Transfers**: Input forms validate variables range sizes in `src/utils/validation.js` to block invalid numeric entries. Credentials are protected within client environment variables.

---

## 🚀 Cloud Deployment

### 🐳 Google Cloud Run Deployment
CarbonMind AI is container-ready. To deploy using the multi-stage `Dockerfile` and `nginx.conf`:
```bash
# Build the container image in Google Cloud Build
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/carbonmind-ai

# Deploy to Cloud Run
gcloud run deploy carbonmind-ai --image gcr.io/YOUR_PROJECT_ID/carbonmind-ai --platform managed --allow-unauthenticated
```

### 🔥 Firebase Hosting Deployment
```bash
# Initialize firebase project
firebase init hosting

# Deploy production bundles
npm run build
firebase deploy --only hosting
```
