# ⚡ EcoSync AI: Smart Supply Chain Optimization

EcoSync AI is a proactive decision-making engine built entirely on the Google Cloud / AI stack. It leverages satellite intelligence and generative AI to optimize logistics for the modern world.

## 🚀 Quick Setup

### 1. Google Cloud Configuration
You need a GCP Project with the following APIs enabled:
- **Vertex AI API** (for Gemini 1.5 Pro)
- **Google Earth Engine API** (for terrain intelligence)
- **BigQuery API** (for the intelligence store)
- **Maps Directions & Elevation APIs**

### 2. Authentication
1. Create a **Service Account** in your GCP Console.
2. Grant it these roles: `Vertex AI User`, `Earth Engine Resource Viewer`, `BigQuery Data Editor`.
3. Download the **JSON Key** and save it to your local machine.

### 3. Environment Variables
Create a `.env` file in the `backend/` directory:
```env
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account.json
GOOGLE_MAPS_API_KEY=your-maps-api-key
EARTH_ENGINE_PROJECT=your-project-id
PORT=5000
```

### 4. Running the System
```bash
# Install dependencies for both tiers
npm run install:all

# Launch the full stack (Frontend + Backend + Real-time Simulator)
npm run dev
```

## 🏗️ Technology Stack
- **Frontend**: React (Vite), Framer Motion (Animations), Recharts (Analytics), Lucide (Icons).
- **Backend**: Node.js, Express, Socket.IO (Real-time), Node-Cron (Simulation).
- **AI Stack**: Google Gemini 1.5 Pro via Vertex AI.
- **Geospatial**: Google Earth Engine, Google Maps Platform.
- **Analytics**: Google BigQuery.

## 🛠️ Main Features
- **Live Fleet Radar**: Real-time Socket.IO vehicle telemetry on an interactive risk map.
- **EcoSync™ Calculator**: Real-time terrain-aware route optimization using satellite elevation profiles.
- **Autonomous Decision Engine**: AI-generated mitagation strategies for supply chain disruptions.
- **Gemini Logistics Chat**: Interact with your supply chain data using natural language.

---
**Note**: This system is designed for production integration. Ensure your GCP quotas are configured for Earth Engine and Vertex AI usage.
