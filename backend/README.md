# EcoSync AI - Backend

This is the Node.js/Express backend for the EcoSync AI Supply Chain Optimization System. It manages data processing, AI interactions, and real-time communication.

## 🚀 Key Modules

- **AI Service**: Interfaces with Google Gemini for generating optimization strategies and analyzing disruptions.
- **Optimization Logic**: Background tasks that simulate terrain-aware routing using mock Earth Engine data.
- **Real-time Engine**: Powered by Socket.io to push updates to the dashboard.
- **REST API**: Provides endpoints for shipments, fleet status, and analytics.

## 🛠️ Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   Create a `.env` file based on `.env.example`.

3. Start the server:
   ```bash
   npm run dev
   ```

## 📡 API Endpoints (Quick Reference)

- `GET /api/shipments`: Fetch all current shipments.
- `GET /api/fleet`: Fetch fleet status.
- `GET /api/analytics`: Fetch logistics analytics data.
- `POST /api/optimize`: Trigger manual Gemini AI optimization.
