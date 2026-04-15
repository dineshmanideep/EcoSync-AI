import axios from "axios";
import io from "socket.io-client";

const BASE_URL = "http://localhost:5000/api";

// ── Axios instance ─────────────────────────────────────────
const api = axios.create({ baseURL: BASE_URL });

// ── Supply Chain APIs ──────────────────────────────────────
export const supplyAPI = {
  getVehicles:       (params) => api.get("/supply/vehicles",          { params }),
  getShipments:      (params) => api.get("/supply/shipments",         { params }),
  getAlerts:         (params) => api.get("/supply/alerts",            { params }),
  getKPIs:           ()       => api.get("/supply/kpis"),
  getPerformance:    ()       => api.get("/supply/performance"),
  getRiskZones:      ()       => api.get("/supply/risk-zones"),
  getDashboardSummary:()      => api.get("/supply/dashboard-summary"),
};

// ── Gemini AI APIs ─────────────────────────────────────────
export const geminiAPI = {
  analyzeDisruption: (alertId)           => api.post("/gemini/analyze-disruption", { alertId }),
  predictRisks:      ()                   => api.post("/gemini/predict-risks"),
  optimizeEcoRoute:  (routeId, vehicleId) => api.post("/gemini/eco-route",         { routeId, vehicleId }),
  chat:              (message)            => api.post("/gemini/chat",               { message }),
};

// ── EcoSync APIs ────────────────────────────────────────────
export const ecoSyncAPI = {
  getRoutes:          ()                   => api.get("/ecosync/routes"),
  getRoute:           (id)                 => api.get(`/ecosync/route/${id}`),
  calculateEcoRoute:  (data)               => api.post("/ecosync/calculate",          data),
  analyzeTerrain:     (coords)             => api.post("/ecosync/analyze-terrain",    coords),
  getTerrainProfile:  (waypoints)          => api.post("/ecosync/terrain-profile",    { waypoints }),
  predictFuel:        (vehicleId, routeId) => api.post("/ecosync/fuel-prediction",    { vehicleId, routeId }),
  optimizeLoad:       (vehicleId, pkgs)    => api.post("/ecosync/load-optimization",  { vehicleId, packages: pkgs }),
};


// ── WebSocket connection ────────────────────────────────────
let socket = null;

export function connectSocket(callbacks = {}) {
  socket = io("http://localhost:5000", { transports: ["websocket"] });

  socket.on("connect", () => {
    console.log("🔗 Socket connected:", socket.id);
    callbacks.onConnect?.();
  });

  socket.on("vehicles:update",   (data) => callbacks.onVehiclesUpdate?.(data));
  socket.on("alerts:update",     (data) => callbacks.onAlertsUpdate?.(data));
  socket.on("alert:new",         (data) => callbacks.onNewAlert?.(data));
  socket.on("system:heartbeat",  (data) => callbacks.onHeartbeat?.(data));
  socket.on("system:status",     (data) => callbacks.onSystemStatus?.(data));
  socket.on("disconnect",        ()     => callbacks.onDisconnect?.());

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
}

export function getSocket() {
  return socket;
}
