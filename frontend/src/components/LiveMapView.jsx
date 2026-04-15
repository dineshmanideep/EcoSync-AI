import React, { useEffect, useRef } from "react";
import { Map } from "lucide-react";

// Vehicle positions mapped to relative percentage positions on India map
const VEHICLE_POSITIONS = [
  { id: "V001", name: "Truck Alpha", x: 28, y: 35, status: "en_route", color: "var(--cyan)" },
  { id: "V002", name: "Truck Beta",  x: 68, y: 68, status: "en_route", color: "var(--cyan)" },
  { id: "V003", name: "Van Gamma",   x: 25, y: 50, status: "idle",     color: "var(--text-muted)" },
  { id: "V004", name: "Truck Delta", x: 72, y: 30, status: "delayed",  color: "var(--red)" },
  { id: "V005", name: "Van Epsilon", x: 40, y: 22, status: "en_route", color: "var(--cyan)" },
  { id: "V006", name: "Truck Zeta",  x: 20, y: 52, status: "en_route", color: "var(--cyan)" },
];

const RISK_ZONES = [
  { x: 68, y: 72, risk: 0.92, type: "weather", label: "Cyclone Zone", size: 32 },
  { x: 28, y: 48, risk: 0.78, type: "traffic",  label: "Traffic",     size: 22 },
  { x: 22, y: 58, risk: 0.65, type: "terrain",  label: "Slope Risk",  size: 18 },
  { x: 74, y: 28, risk: 0.71, type: "fuel",     label: "Fuel Zone",   size: 20 },
];

const ROUTES = [
  { from: { x: 28, y: 35 }, to: { x: 40, y: 22 }, color: "rgba(6,182,212,0.4)" },
  { from: { x: 68, y: 68 }, to: { x: 58, y: 60 }, color: "rgba(16,185,129,0.4)" },
  { from: { x: 72, y: 30 }, to: { x: 65, y: 25 }, color: "rgba(239,68,68,0.4)" },
];

export default function LiveMapView({ liveVehicles }) {
  const positions = liveVehicles?.map((v, i) => ({
    ...VEHICLE_POSITIONS[i % VEHICLE_POSITIONS.length],
    ...v,
    color: v.status === "delayed" ? "var(--red)" : v.status === "idle" ? "var(--text-muted)" : "var(--cyan)"
  })) || VEHICLE_POSITIONS;

  return (
    <div className="card" style={{ height: "100%" }}>
      <div className="card-header">
        <div className="card-title">
          <Map size={16} style={{ color: "var(--cyan)" }} />
          Live Fleet Radar — India
        </div>
        <div style={{ display: "flex", gap: 12, fontSize: 11, color: "var(--text-muted)" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--cyan)", display: "inline-block" }} />
            En Route
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--red)", display: "inline-block" }} />
            Delayed
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(239,68,68,0.3)", display: "inline-block" }} />
            Risk Zone
          </span>
        </div>
      </div>

      <div className="map-container" style={{ minHeight: 340 }}>
        <div className="map-grid" />

        {/* India Map Outline SVG */}
        <svg
          width="100%" height="100%"
          viewBox="0 0 100 100"
          style={{ position: "absolute", inset: 0, opacity: 0.08 }}
          preserveAspectRatio="none"
        >
          <path d="M35,5 L55,5 L70,15 L75,25 L72,35 L80,45 L75,55 L70,65 L65,75 L60,85 L50,90 L40,85 L35,75 L30,65 L25,55 L20,45 L25,35 L20,25 L28,15 Z"
            fill="none" stroke="rgba(6,182,212,0.6)" strokeWidth="0.5" />
        </svg>

        {/* Risk Zones */}
        {RISK_ZONES.map((rz, i) => (
          <div
            key={i}
            className="risk-zone-dot"
            title={rz.label}
            style={{
              left: `${rz.x}%`, top: `${rz.y}%`,
              width: rz.size, height: rz.size,
              background: `rgba(239,68,68,${rz.risk * 0.25})`,
              border: `1px solid rgba(239,68,68,${rz.risk * 0.5})`,
            }}
          />
        ))}

        {/* Route Lines */}
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0. }}>
          {ROUTES.map((r, i) => (
            <line
              key={i}
              x1={`${r.from.x}%`} y1={`${r.from.y}%`}
              x2={`${r.to.x}%`}   y2={`${r.to.y}%`}
              stroke={r.color} strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          ))}
        </svg>

        {/* Vehicle Dots */}
        {positions.map((v, i) => (
          <div
            key={v.id || i}
            className="map-vehicle-dot"
            title={`${v.name || v.id} — ${v.status}`}
            style={{
              left: `${v.x}%`, top: `${v.y}%`,
              background: v.color || "var(--cyan)",
              color: v.color || "var(--cyan)",
              boxShadow: `0 0 8px ${v.color || "var(--cyan)"}`,
            }}
          />
        ))}

        {/* Legend overlay */}
        <div style={{
          position: "absolute", bottom: 12, right: 12,
          background: "rgba(6,9,20,0.85)", backdropFilter: "blur(8px)",
          border: "1px solid var(--border)", borderRadius: 8,
          padding: "8px 12px", fontSize: 10, color: "var(--text-muted)"
        }}>
          <div style={{ fontWeight: 700, color: "var(--cyan)", marginBottom: 4 }}>📡 Live Telemetry</div>
          <div>Updates every 10s via Socket.IO</div>
          <div style={{ color: "var(--green)", marginTop: 2 }}>● {positions.filter(v => v.status === "en_route").length} Active</div>
        </div>
      </div>
    </div>
  );
}
