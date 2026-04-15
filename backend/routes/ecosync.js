import express from "express";
import { calculateEcoSyncRoute, calculateOptimalLoadDistribution } from "../services/ecoSyncService.js";
import { getAllVehicles } from "../services/bigQueryService.js";

const router = express.Router();

// GET /api/ecosync/routes
router.get("/routes", async (req, res) => {
  // In production, fetch from a routes table in BigQuery or Spanner
  res.json({ success: true, routes: [], count: 0, message: "Use /calculate for real-time terrain-aware routing" });
});

/**
 * Real-time EcoSync Route Calculation
 * Uses Maps, Earth Engine, and Gemini
 */
router.post("/calculate", async (req, res) => {
  try {
    const { origin, destination, vehicleId } = req.body;
    const vehicles = await getAllVehicles();
    const vehicle = vehicles.find(v => v.id === vehicleId) || vehicles[0];
    
    const result = await calculateEcoSyncRoute(
      origin || "Mumbai", 
      destination || "Delhi", 
      vehicle.type, 
      vehicle.load
    );

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/ecosync/load-optimization
router.post("/load-optimization", async (req, res) => {
  try {
    const { vehicleId, packages } = req.body;
    const vehicles = await getAllVehicles();
    const vehicle = vehicles.find(v => v.id === vehicleId) || vehicles[0];
    
    const optimization = calculateOptimalLoadDistribution(packages || [], vehicle.type);
    res.json({ success: true, vehicle, optimization });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
