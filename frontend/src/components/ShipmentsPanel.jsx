import React, { useState, useEffect } from "react";
import { Package, TrendingUp } from "lucide-react";
import { supplyAPI } from "../services/api";
import { motion } from "framer-motion";

const RISK_COLORS = {
  high:   { color: "var(--red)",   bg: "rgba(239,68,68,0.12)"  },
  medium: { color: "var(--amber)", bg: "rgba(245,158,11,0.12)" },
  low:    { color: "var(--green)", bg: "rgba(16,185,129,0.12)" },
};

const STATUS_COLORS = {
  in_transit: { color: "var(--cyan)",   label: "In Transit" },
  delayed:    { color: "var(--red)",    label: "Delayed"    },
  delivered:  { color: "var(--green)",  label: "Delivered"  },
  pending:    { color: "var(--text-muted)", label: "Pending" },
};

function ShipmentRow({ shipment }) {
  const risk   = RISK_COLORS[shipment.risk]   || RISK_COLORS.low;
  const status = STATUS_COLORS[shipment.status] || STATUS_COLORS.pending;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: "grid",
        gridTemplateColumns: "80px 1fr 1fr 80px 80px 120px",
        gap: 10,
        alignItems: "center",
        padding: "10px 14px",
        borderRadius: 10,
        border: "1px solid var(--border)",
        marginBottom: 8,
        background: "rgba(255,255,255,0.02)",
        fontSize: 12,
        transition: "all 0.2s",
        cursor: "pointer"
      }}
      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(99,179,237,0.25)"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.borderColor = "var(--border)"; }}
    >
      {/* ID */}
      <span style={{ fontFamily: "JetBrains Mono, monospace", color: "var(--cyan)", fontWeight: 600 }}>
        {shipment.id}
      </span>

      {/* Route */}
      <div>
        <div style={{ color: "var(--text-primary)", fontWeight: 500 }}>
          {shipment.origin} → {shipment.destination}
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: 11 }}>
          {shipment.category} · {(shipment.weight / 1000).toFixed(1)}t
        </div>
      </div>

      {/* Vehicle */}
      <div style={{ color: "var(--text-secondary)", fontSize: 11 }}>
        🚛 {shipment.vehicle}
      </div>

      {/* Progress */}
      <div>
        <div style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: 11, marginBottom: 3 }}>
          {shipment.progress}%
        </div>
        <div className="progress-bar" style={{ height: 4 }}>
          <div className="progress-fill" style={{ width: `${shipment.progress}%` }} />
        </div>
      </div>

      {/* Risk */}
      <span style={{
        padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 700,
        textTransform: "uppercase", background: risk.bg, color: risk.color
      }}>
        {shipment.risk}
      </span>

      {/* Status */}
      <span style={{ color: status.color, fontWeight: 600, fontSize: 11 }}>
        {status.label}
      </span>
    </motion.div>
  );
}

export default function ShipmentsPanel() {
  const [shipments, setShipments] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supplyAPI.getShipments();
        setShipments(data.shipments || []);
      } catch {
        setShipments([
          { id: "S-4421", origin: "Mumbai",  destination: "Delhi",     weight: 12000, status: "in_transit", risk: "high",   vehicle: "V001", progress: 68,  category: "Electronics", value: 2400000 },
          { id: "S-4422", origin: "Chennai", destination: "Bengaluru", weight: 8500,  status: "in_transit", risk: "medium", vehicle: "V002", progress: 45,  category: "Pharma",      value: 1800000 },
          { id: "S-4423", origin: "Pune",    destination: "Hyderabad", weight: 3200,  status: "delayed",    risk: "high",   vehicle: "V004", progress: 22,  category: "FMCG",        value: 650000  },
          { id: "S-4424", origin: "Kolkata", destination: "Patna",     weight: 5600,  status: "delivered",  risk: "low",    vehicle: "V005", progress: 100, category: "Textiles",    value: 920000  },
          { id: "S-4425", origin: "Surat",   destination: "Jaipur",    weight: 9800,  status: "in_transit", risk: "medium", vehicle: "V006", progress: 55,  category: "Auto Parts",  value: 3100000 },
          { id: "S-4426", origin: "Delhi",   destination: "Lucknow",   weight: 2400,  status: "pending",    risk: "low",    vehicle: "V003", progress: 0,   category: "Food & Bev",  value: 480000  },
        ]);
      }
    };
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const filtered = filter === "all" ? shipments : shipments.filter(s =>
    filter === "high-risk" ? s.risk === "high" : s.status === filter
  );

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <Package size={16} style={{ color: "var(--blue)" }} />
          Active Shipments
          <span className="tag">{shipments.length} total</span>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          {[
            { key: "all",        label: "All" },
            { key: "in_transit", label: "In Transit" },
            { key: "delayed",    label: "Delayed" },
            { key: "high-risk",  label: "High Risk" },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: "3px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                cursor: "pointer", border: "1px solid var(--border)",
                background: filter === f.key ? "var(--blue)" : "transparent",
                color: filter === f.key ? "white" : "var(--text-muted)"
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table Header */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "80px 1fr 1fr 80px 80px 120px",
        gap: 10,
        padding: "6px 14px",
        fontSize: 10,
        fontWeight: 700,
        color: "var(--text-muted)",
        textTransform: "uppercase",
        letterSpacing: "0.8px",
        marginBottom: 6
      }}>
        <span>ID</span>
        <span>Route</span>
        <span>Vehicle</span>
        <span>Progress</span>
        <span>Risk</span>
        <span>Status</span>
      </div>

      <div style={{ maxHeight: 400, overflowY: "auto" }}>
        {filtered.map(s => <ShipmentRow key={s.id} shipment={s} />)}
      </div>
    </div>
  );
}
