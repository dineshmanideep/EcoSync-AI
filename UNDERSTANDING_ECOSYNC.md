# 🧠 EcoSync AI: Project Understanding & Architecture

EcoSync AI is a next-generation supply chain optimization platform designed to move beyond traditional "monitoring dashboards" into the realm of **Proactive Decision Intelligence**. 

## 🌟 The Core Vision
Most supply chain systems only show you *where* your trucks are. EcoSync AI uses the Google Cloud ecosystem to predict *what will happen next* and *how to optimize for terrain*.

## 🏗️ Intelligence Layers

### 1. The Terrain-Aware Brain (Google Earth Engine)
Unlike standard GPS systems, EcoSync AI "sees" the road through satellite feedback.
- **Problem**: A heavy truck consumes significantly more fuel on a 5% grade incline than on flat ground.
- **Solution**: We interrogate Earth Engine for SRTM elevation data. This allows the system to predict fuel consumption spikes and recommend engine-braking zones or load redistributions *before* the truck reaches the segment.

### 2. The Predictive Reasoning Engine (Vertex AI / Gemini 1.5 Pro)
Gemini acts as the system's "Chief Logistics Officer".
- **Dynamic Rerouting**: When a disruption (cyclone, landslide) is detected, Gemini doesn't just show an alert; it analyzes the specific vehicle load, fuel level, and destination, then proposes three alternative inland or coastal routes with a confidence score.
- **Autonomous Decisions**: The "Decision Engine" generates approved action steps that can be dispatched to drivers instantly.

### 3. The Continuous Learning Loop (BigQuery)
BigQuery is the system's long-term memory.
- **Telemetry Ingestion**: Every 10 seconds, real-time telemetry (lat/lng, fuel, speed, grade) is streamed into BigQuery.
- **Pattern Recognition**: The system analyzes historical "grade vs. fuel" performance to refine future predictions.

## 📡 System Workflow
1. **Satellite Feed**: Earth Engine provides terrain profiles.
2. **Maps Feed**: Google Maps Platform provides real-time routing and traffic.
3. **AI Analysis**: Gemini orchestrates the data to generate eco-optimized plans.
4. **Dashboard**: The React frontend provides a glassmorphic command center for logistics managers.
5. **Real-time Sync**: Socket.IO ensures that as vehicles move, the intelligence state updates globally without page refreshes.

---
© 2026 EcoSync AI | Built with Google Cloud & Gemini AI
