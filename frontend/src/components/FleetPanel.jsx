import React, { useState, useEffect } from "react";
import { Truck, MapPin, Battery, Clock, Package } from "lucide-react";
import { supplyAPI } from "../services/api";
import { motion } from "framer-motion";

const TYPE_EMOJIS = { heavy: "🚛", medium: "🚚", light: "🚐" };
const TYPE_COLORS  = {
  heavy:  { bg: "rgba(239,68,68,0.15)",  color: "var(--red)"   },
  medium: { bg: "rgba(245,158,11,0.15)", color: "var(--amber)" },
  light:  { bg: "rgba(6,182,212,0.15)",  color: "var(--cyan)"  },
};

function VehicleCard({ vehicle }) {
  const typeStyle = TYPE_COLORS[vehicle.type] || TYPE_COLORS.medium;
  const fuelClass = vehicle.fuel > 60 ? "high" : vehicle.fuel > 30 ? "medium" : "low";
  const loadPct = Math.round((vehicle.load / vehicle.capacity) * 100);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="vehicle-row"
    >
      <div className="vehicle-avatar" style={typeStyle}>
        {TYPE_EMOJIS[vehicle.type]}
      </div>

      <div className="vehicle-info">
        <div className="vehicle-name">{vehicle.name}</div>
        <div className="vehicle-meta">
          <MapPin size={10} style={{ display: "inline", marginRight: 3 }} />
          {vehicle.driver} · Route {vehicle.route}
        </div>
        {/* Load bar */}
        <div style={{ marginTop: 5, display: "flex", alignItems: "center", gap: 6 }}>
          <div className="progress-bar" style={{ flex: 1 }}>
            <div className="progress-fill" style={{ width: `${loadPct}%` }} />
          </div>
          <span style={{ fontSize: 10, color: "var(--text-muted)", whiteSpace: "nowrap" }}>
            {(vehicle.load / 1000).toFixed(1)}t / {(vehicle.capacity / 1000).toFixed(0)}t
          </span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
        <span className={`vehicle-status ${vehicle.status}`}>
          {vehicle.status.replace("_", " ")}
        </span>

        {vehicle.eta > 0 && (
          <span style={{ fontSize: 10, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3 }}>
            <Clock size={9} /> ETA {vehicle.eta}min
          </span>
        )}

        <div className="fuel-bar-wrap">
          <div className="fuel-label">⛽ {Math.round(vehicle.fuel)}%</div>
          <div className="fuel-bar">
            <div className={`fuel-fill ${fuelClass}`} style={{ width: `${vehicle.fuel}%` }} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function FleetPanel({ compact = false, liveVehicles }) {
  const [vehicles, setVehicles] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (liveVehicles?.length) {
      setVehicles(liveVehicles);
      return;
    }
    const load = async () => {
      try {
        const { data } = await supplyAPI.getVehicles();
        setVehicles(data.vehicles || []);
      } catch {
        setVehicles([
          { id: "V001", name: "Truck Alpha",  type: "heavy",  load: 18000, capacity: 20000, fuel: 85, status: "en_route", route: "R-12", driver: "Rajan Kumar",   eta: 42 },
          { id: "V002", name: "Truck Beta",   type: "medium", load: 9500,  capacity: 12000, fuel: 62, status: "en_route", route: "R-07", driver: "Priya Nair",    eta: 28 },
          { id: "V003", name: "Van Gamma",    type: "light",  load: 3200,  capacity: 5000,  fuel: 91, status: "idle",     route: "R-03", driver: "Amit Shah",     eta: 0  },
          { id: "V004", name: "Truck Delta",  type: "heavy",  load: 17500, capacity: 20000, fuel: 34, status: "delayed",  route: "R-19", driver: "Sneha Roy",     eta: 95 },
          { id: "V005", name: "Van Epsilon",  type: "light",  load: 4100,  capacity: 5000,  fuel: 78, status: "en_route", route: "R-22", driver: "Karthik Rajan", eta: 17 },
          { id: "V006", name: "Truck Zeta",   type: "medium", load: 11000, capacity: 14000, fuel: 55, status: "en_route", route: "R-08", driver: "Divya Menon",   eta: 63 },
        ]);
      }
    };
    load();
  }, [liveVehicles]);

  const filtered = filter === "all" ? vehicles : vehicles.filter(v => v.status === filter);

  const counts = {
    en_route: vehicles.filter(v => v.status === "en_route").length,
    delayed:  vehicles.filter(v => v.status === "delayed").length,
    idle:     vehicles.filter(v => v.status === "idle").length,
  };

  return (
    <div className="card" style={{ height: "100%" }}>
      <div className="card-header">
        <div className="card-title">
          <Truck size={16} style={{ color: "var(--cyan)" }} />
          Fleet Overview
          <span className="tag">{vehicles.length} vehicles</span>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          {[
            { key: "all",      label: "All" },
            { key: "en_route", label: `En Route (${counts.en_route})` },
            { key: "delayed",  label: `Delayed (${counts.delayed})` },
            { key: "idle",     label: `Idle (${counts.idle})` },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: "3px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                cursor: "pointer", border: "1px solid var(--border)",
                background: filter === f.key ? "var(--cyan)" : "transparent",
                color: filter === f.key ? "white" : "var(--text-muted)"
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxHeight: compact ? 280 : 500, overflowY: "auto" }}>
        {filtered.map(v => <VehicleCard key={v.id} vehicle={v} />)}
      </div>
    </div>
  );
}
