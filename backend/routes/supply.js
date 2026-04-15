import express from "express";
import { 
  getAllVehicles, 
  getAllShipments, 
  getLatestTelemetry, 
  getAggregatedKPIs, 
  getHistoricalPerformance 
} from "../services/bigQueryService.js";

const router = express.Router();

// GET /api/supply/vehicles
router.get("/vehicles", async (req, res) => {
  try {
    const { status } = req.query;
    const baseVehicles = await getAllVehicles();
    const realTelemetry = await getLatestTelemetry();
    
    const data = baseVehicles.map(v => {
      const tel = realTelemetry.find(t => t.vehicle_id === v.id);
      return tel ? { ...v, lat: tel.lat, lng: tel.lng, fuel: tel.fuel_level } : v;
    });

    const filtered = status ? data.filter(v => v.status === status) : data;
    res.json({ success: true, vehicles: filtered, count: filtered.length });
  } catch (err) {
    res.status(500).json({ success: false, error: "BigQuery connectivity error" });
  }
});

// GET /api/supply/shipments
router.get("/shipments", async (req, res) => {
  try {
    const data = await getAllShipments();
    res.json({ success: true, shipments: data, count: data.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/supply/kpis
router.get("/kpis", async (req, res) => {
  try {
    const bqKpis = await getAggregatedKPIs();
    res.json({ 
      success: true, 
      kpis: {
        activeVehicles: { value: bqKpis?.active_vehicles || 0, unit: "vehicles" },
        routeEfficiency: { value: bqKpis?.route_efficiency || 0, unit: "%" },
        // ... other KPIs would be calculated similarly in production
      },
      source: "BigQuery Intelligence Store"
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/supply/performance
router.get("/performance", async (req, res) => {
  try {
    const history = await getHistoricalPerformance();
    res.json({ success: true, data: history });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
