import express from "express";
import { analyzeDisruption, predictSupplyChainRisks, chatWithGemini } from "../services/geminiService.js";
import { getAllVehicles, getAllShipments } from "../services/bigQueryService.js";

const router = express.Router();

// POST /api/gemini/analyze-disruption
router.post("/analyze-disruption", async (req, res) => {
  try {
    const { alertData } = req.body; // Expecting alert data from the frontend
    const vehicles = await getAllVehicles();
    const shipments = await getAllShipments();
    
    // Pass real data to Gemini for reasoning
    const analysis = await analyzeDisruption(alertData, vehicles[0], shipments);
    res.json({ success: true, analysis, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/gemini/predict-risks
router.post("/predict-risks", async (req, res) => {
  try {
    const vehicles = await getAllVehicles();
    const shipments = await getAllShipments();
    const prediction = await predictSupplyChainRisks({ vehicles, shipments });
    res.json({ success: true, prediction, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/gemini/chat
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    const vehicles = await getAllVehicles();
    const context = {
      vehicleCount: vehicles.length,
      alertCount: 0, // In production, query the database
      riskShipments: 0
    };
    const response = await chatWithGemini(message, context);
    res.json({ success: true, response, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
