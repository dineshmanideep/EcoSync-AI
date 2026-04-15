// ============================================================
// MOCK DATA — Simulates real-time supply chain telemetry
// In production: replace with BigQuery / Pub/Sub streams
// ============================================================

export const vehicles = [
  { id: "V001", name: "Truck Alpha",  type: "heavy",  lat: 12.9716, lng: 77.5946, load: 18000, capacity: 20000, fuel: 85, status: "en_route", route: "R-12", driver: "Rajan Kumar",   eta: 42 },
  { id: "V002", name: "Truck Beta",   type: "medium", lat: 13.0827, lng: 80.2707, load: 9500,  capacity: 12000, fuel: 62, status: "en_route", route: "R-07", driver: "Priya Nair",    eta: 28 },
  { id: "V003", name: "Van Gamma",    type: "light",  lat: 18.5204, lng: 73.8567, load: 3200,  capacity: 5000,  fuel: 91, status: "idle",     route: "R-03", driver: "Amit Shah",     eta: 0  },
  { id: "V004", name: "Truck Delta",  type: "heavy",  lat: 22.5726, lng: 88.3639, load: 17500, capacity: 20000, fuel: 34, status: "delayed",  route: "R-19", driver: "Sneha Roy",     eta: 95 },
  { id: "V005", name: "Van Epsilon",  type: "light",  lat: 28.7041, lng: 77.1025, load: 4100,  capacity: 5000,  fuel: 78, status: "en_route", route: "R-22", driver: "Karthik Rajan", eta: 17 },
  { id: "V006", name: "Truck Zeta",   type: "medium", lat: 21.1702, lng: 72.8311, load: 11000, capacity: 14000, fuel: 55, status: "en_route", route: "R-08", driver: "Divya Menon",   eta: 63 },
];

export const shipments = [
  { id: "S-4421", origin: "Mumbai",   destination: "Delhi",     weight: 12000, status: "in_transit", risk: "high",   vehicle: "V001", progress: 68, category: "Electronics",  value: 2400000 },
  { id: "S-4422", origin: "Chennai",  destination: "Bengaluru", weight: 8500,  status: "in_transit", risk: "medium", vehicle: "V002", progress: 45, category: "Pharma",       value: 1800000 },
  { id: "S-4423", origin: "Pune",     destination: "Hyderabad", weight: 3200,  status: "delayed",    risk: "high",   vehicle: "V004", progress: 22, category: "FMCG",         value: 650000  },
  { id: "S-4424", origin: "Kolkata",  destination: "Patna",     weight: 5600,  status: "delivered",  risk: "low",    vehicle: "V005", progress: 100,category: "Textiles",     value: 920000  },
  { id: "S-4425", origin: "Surat",    destination: "Jaipur",    weight: 9800,  status: "in_transit", risk: "medium", vehicle: "V006", progress: 55, category: "Auto Parts",   value: 3100000 },
  { id: "S-4426", origin: "Delhi",    destination: "Lucknow",   weight: 2400,  status: "pending",    risk: "low",    vehicle: "V003", progress: 0,  category: "Food & Bev",   value: 480000  },
];

export const disruptionAlerts = [
  { id: "A001", type: "weather",   severity: "critical", title: "Cyclone Warning",     location: "Bay of Bengal Coast",  impact: "Routes R-07, R-19 affected", time: "2 min ago", lat: 13.5,  lng: 81.2,  affectedShipments: ["S-4422","S-4423"], recommendation: "Reroute via NH-16 inland bypass" },
  { id: "A002", type: "traffic",   severity: "high",     title: "Severe Congestion",   location: "Mumbai-Pune Expressway",impact: "3-hour delay estimated",       time: "8 min ago", lat: 18.9,  lng: 73.5,  affectedShipments: ["S-4421"],           recommendation: "Switch to NH-48 alternate" },
  { id: "A003", type: "terrain",   severity: "medium",   title: "Landslide Risk Zone", location: "Western Ghats Segment", impact: "Grade 8% slope + wet roads",   time: "15 min ago",lat: 15.4,  lng: 74.1,  affectedShipments: ["S-4425"],           recommendation: "Reduce load or reroute via coastal road" },
  { id: "A004", type: "fuel",      severity: "high",     title: "Low Fuel Alert",      location: "V004 - NH-19 Bihar",    impact: "Fuel at 34% — heavy load",      time: "20 min ago",lat: 25.0,  lng: 85.0,  affectedShipments: ["S-4423"],           recommendation: "Schedule pit stop at Aurangabad depot" },
  { id: "A005", type: "bottleneck",severity: "medium",   title: "Port Congestion",     location: "JNPT Mumbai Port",      impact: "6hr+ loading delays",          time: "32 min ago",lat: 18.95, lng: 72.95, affectedShipments: ["S-4421","S-4426"],  recommendation: "Pre-clear customs, shift loading slot" },
];

export const ecoRoutes = [
  {
    id: "ECO-R-12",
    shipmentId: "S-4421",
    origin: "Mumbai",
    destination: "Delhi",
    standard: { distance: 1412, time: 22, fuel: 184, carbon: 496, cost: 28600 },
    ecoSync:   { distance: 1438, time: 24, fuel: 156, carbon: 421, cost: 26200, savings: { fuel: 28, carbon: 75, cost: 2400 } },
    terrainProfile: [
      { km: 0,   elevation: 14,  grade: 0,   fuelRate: 1.0 },
      { km: 120, elevation: 650, grade: 5.4, fuelRate: 1.35 },
      { km: 280, elevation: 980, grade: 3.8, fuelRate: 1.22 },
      { km: 520, elevation: 420, grade: -2.1,fuelRate: 0.78 },
      { km: 780, elevation: 210, grade: -1.5,fuelRate: 0.85 },
      { km: 1100,elevation: 240, grade: 0.5, fuelRate: 1.02 },
      { km: 1412,elevation: 216, grade: 0,   fuelRate: 1.0  },
    ],
    waypoints: ["Nashik","Dhule","Indore","Bhopal","Gwalior"],
    loadOptimization: { current: "18000kg front-heavy", recommended: "Redistribute 8% to rear axle", efficiency: "+6.2%" }
  },
  {
    id: "ECO-R-07",
    shipmentId: "S-4422",
    origin: "Chennai",
    destination: "Bengaluru",
    standard: { distance: 346, time: 6.5, fuel: 45, carbon: 121, cost: 7200 },
    ecoSync:   { distance: 362, time: 7.2, fuel: 36, carbon: 97,  cost: 6100, savings: { fuel: 9, carbon: 24, cost: 1100 } },
    terrainProfile: [
      { km: 0,   elevation: 6,   grade: 0,   fuelRate: 1.0  },
      { km: 90,  elevation: 440, grade: 4.8, fuelRate: 1.28 },
      { km: 200, elevation: 880, grade: 5.2, fuelRate: 1.38 },
      { km: 290, elevation: 920, grade: 0.4, fuelRate: 1.01 },
      { km: 346, elevation: 900, grade: -0.2,fuelRate: 0.96 },
    ],
    waypoints: ["Vellore","Krishnagiri","Hosur"],
    loadOptimization: { current: "9500kg balanced", recommended: "Optimal — no change needed", efficiency: "+1.1%" }
  }
];

export const kpiMetrics = {
  totalShipments:   { value: 1284, trend: +12.4, unit: "shipments" },
  onTimeDelivery:   { value: 87.3, trend: +3.2,  unit: "%" },
  fuelSaved:        { value: 4280, trend: +18.7,  unit: "liters/wk" },
  carbonReduced:    { value: 11.5, trend: +22.1,  unit: "tons CO₂/wk" },
  activeVehicles:   { value: 42,   trend: +5,     unit: "vehicles" },
  disruptions:      { value: 7,    trend: -38,    unit: "active alerts" },
  routeEfficiency:  { value: 94.1, trend: +7.8,   unit: "%" },
  costSavings:      { value: 182000,trend: +14.3, unit: "₹/week" },
};

export const historicalPerformance = [
  { week: "W1",  onTime: 72, fuelEffic: 64, disruptions: 18, carbon: 100 },
  { week: "W2",  onTime: 75, fuelEffic: 67, disruptions: 15, carbon: 95  },
  { week: "W3",  onTime: 73, fuelEffic: 66, disruptions: 17, carbon: 97  },
  { week: "W4",  onTime: 78, fuelEffic: 70, disruptions: 13, carbon: 90  },
  { week: "W5",  onTime: 80, fuelEffic: 72, disruptions: 11, carbon: 86  },
  { week: "W6",  onTime: 79, fuelEffic: 74, disruptions: 12, carbon: 84  },
  { week: "W7",  onTime: 83, fuelEffic: 78, disruptions: 9,  carbon: 78  },
  { week: "W8",  onTime: 85, fuelEffic: 80, disruptions: 8,  carbon: 75  },
  { week: "W9",  onTime: 84, fuelEffic: 82, disruptions: 7,  carbon: 72  },
  { week: "W10", onTime: 87, fuelEffic: 85, disruptions: 7,  carbon: 68  },
];

export const riskZones = [
  { id: "RZ-1", lat: 13.5,  lng: 81.2,  risk: 0.92, type: "weather",    label: "Cyclone Zone"       },
  { id: "RZ-2", lat: 18.9,  lng: 73.5,  risk: 0.78, type: "traffic",    label: "Traffic Bottleneck" },
  { id: "RZ-3", lat: 15.4,  lng: 74.1,  risk: 0.65, type: "terrain",    label: "Slope Risk"         },
  { id: "RZ-4", lat: 25.0,  lng: 85.0,  risk: 0.71, type: "fuel",       label: "Fuel Desert Zone"   },
  { id: "RZ-5", lat: 26.85, lng: 80.9,  risk: 0.45, type: "bottleneck", label: "Port Congestion"    },
];
