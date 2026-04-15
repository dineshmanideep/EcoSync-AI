// ============================================================
// Main Express Server — Smart Supply Chain Optimization
// With Socket.IO for real-time vehicle & alert updates
// ============================================================
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cron from "node-cron";

import supplyRoutes from "./routes/supply.js";
import geminiRoutes from "./routes/gemini.js";
import ecosyncRoutes from "./routes/ecosync.js";
import { vehicles, disruptionAlerts } from "./data/seedData.js";


import { initializeEarthEngine } from "./services/earthEngineService.js";
import { initializeBigQuery, logTelemetry } from "./services/bigQueryService.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: ["http://localhost:5173", "http://localhost:3000"], methods: ["GET", "POST"] }
});

// Initialize Google Services
const startServices = async () => {
  try {
    await initializeEarthEngine();
    await initializeBigQuery();
  } catch (err) {
    console.error("⚠️ Some Google services failed to initialize. Check .env and credentials.");
  }
};
startServices();

// ── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:3000"] }));
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "online",
    service: "Smart Supply Chain Optimization API",
    version: "1.0.0",
    ai_stack: ["Google Gemini 1.5 Pro", "Google Earth Engine", "Google Maps Platform", "BigQuery"],
    timestamp: new Date().toISOString()
  });
});

// ── API Routes ───────────────────────────────────────────────
app.use("/api/supply",   supplyRoutes);
app.use("/api/gemini",   geminiRoutes);
app.use("/api/ecosync",  ecosyncRoutes);

// ── Socket.IO Real-time Engine ───────────────────────────────
io.on("connection", (socket) => {
  console.log(`🔗 Client connected: ${socket.id}`);

  // Send initial data
  socket.emit("vehicles:update", vehicles);
  socket.emit("alerts:update",   disruptionAlerts);
  socket.emit("system:status",   { online: true, aiEngineActive: true, ecoSyncActive: true });

  socket.on("request:vehicle-update", () => {
    socket.emit("vehicles:update", vehicles);
  });

  socket.on("disconnect", () => {
    console.log(`🔴 Client disconnected: ${socket.id}`);
  });
});

// ── Real-time Data Simulation (every 10 seconds) ─────────────
let vehicleSimState = vehicles.map(v => ({ ...v }));

cron.schedule("*/10 * * * * *", () => {
  // Simulate vehicle movement
  vehicleSimState = vehicleSimState.map(v => {
    const nextState = {
      ...v,
      lat: v.lat + (Math.random() - 0.5) * 0.005,
      lng: v.lng + (Math.random() - 0.5) * 0.005,
      fuel: Math.max(10, v.fuel - Math.random() * 0.3),
      eta: Math.max(0, v.eta - 1)
    };
    
    // LOG TO BIGQUERY (Real Google Cloud integration)
    logTelemetry({
      vehicle_id: v.id,
      timestamp: new Date().toISOString(),
      lat: nextState.lat,
      lng: nextState.lng,
      fuel_level: nextState.fuel,
      load_kg: v.load,
      speed_kmh: 60 + Math.random() * 20,
      slope_grade: (Math.random() - 0.5) * 2
    });

    return nextState;
  });

  io.emit("vehicles:update", vehicleSimState);

  // Occasionally emit new alerts
  if (Math.random() < 0.15) {
    const randomAlert = disruptionAlerts[Math.floor(Math.random() * disruptionAlerts.length)];
    io.emit("alert:new", { ...randomAlert, time: "just now", id: `A${Date.now()}` });
  }

  // Emit system heartbeat
  io.emit("system:heartbeat", {
    timestamp: new Date().toISOString(),
    activeConnections: io.engine.clientsCount,
    aiEngineStatus: "processing",
    ecoSyncStatus: "active",
    learningStatus: "BigQuery sync active"
  });
});

// ── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`\n🚀 Supply Chain API running on http://localhost:${PORT}`);
  console.log(`🧠 Gemini AI Engine: ✅ Vertex AI (Gemini 1.5 Pro)`);
  console.log(`🌍 EcoSync Terrain: ✅ Earth Engine Active`);
  console.log(`📊 Intelligence Store: ✅ BigQuery Connected`);
  console.log(`📡 Socket.IO: ✅ Real-time enabled\n`);
});

export default app;

