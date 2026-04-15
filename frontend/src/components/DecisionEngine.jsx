import React, { useState, useEffect } from "react";
import { Zap, CheckCircle, Clock, AlertTriangle, RefreshCw, Target, ArrowRight, ChevronRight } from "lucide-react";
import { geminiAPI, supplyAPI } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

const ACTION_ICONS = {
  reroute:    { emoji: "🗺️", color: "var(--cyan)" },
  fuel:       { emoji: "⛽", color: "var(--amber)" },
  realloc:    { emoji: "🔄", color: "var(--blue)" },
  eco:        { emoji: "🌿", color: "var(--green)" },
  alert:      { emoji: "🚨", color: "var(--red)" },
};

const MOCK_DECISIONS = [
  {
    id: "D001", type: "reroute", priority: "critical", status: "pending",
    title: "Emergency Reroute — S-4422",
    description: "Cyclone alert on NH-16 coastal. Gemini recommends immediate inland reroute via NH-44.",
    shipment: "S-4422", vehicle: "V002",
    impact: { time: "+1.5h", fuel: "-12L", cost: "-₹1,800", carbon: "-32 kg CO₂" },
    confidence: 0.91, generatedAt: "2 min ago",
    actions: ["Switch to NH-44 inland route", "Notify driver via app", "Update destination ETA", "Alert warehouse Bengaluru"]
  },
  {
    id: "D002", type: "fuel", priority: "high", status: "pending",
    title: "Fuel Crisis — V004",
    description: "V004 at 34% fuel with 18-ton load on NH-19. Predicted range insufficient for destination.",
    shipment: "S-4423", vehicle: "V004",
    impact: { time: "+45min", fuel: "Refuel 80L", cost: "+₹7,360", carbon: "neutral" },
    confidence: 0.95, generatedAt: "8 min ago",
    actions: ["Dispatch to Aurangabad fuel depot (28km)", "Pre-authorize fleet card", "Reschedule delivery window", "Notify recipient of delay"]
  },
  {
    id: "D003", type: "realloc", priority: "high", status: "recommended",
    title: "Resource Reallocation — V003 Idle",
    description: "V003 idle in Pune. S-4426 pending pickup in Delhi. Gemini suggests V003 reassignment to reduce fleet underutilization.",
    shipment: "S-4426", vehicle: "V003",
    impact: { time: "-3h vs booking new truck", fuel: "+22L", cost: "-₹14,200 vs alternate", carbon: "-59 kg CO₂" },
    confidence: 0.84, generatedAt: "15 min ago",
    actions: ["Assign V003 to pickup S-4426", "Generate digital trip sheet", "Notify driver Amit Shah", "Update fleet dashboard"]
  },
  {
    id: "D004", type: "eco", priority: "medium", status: "recommended",
    title: "EcoSync Activation — V001 Mumbai-Delhi",
    description: "EcoSync terrain analysis shows 28L fuel savings opportunity on V001 route via alternate NH-48 corridor.",
    shipment: "S-4421", vehicle: "V001",
    impact: { time: "+2h", fuel: "-28L", cost: "-₹2,576", carbon: "-75 kg CO₂" },
    confidence: 0.87, generatedAt: "20 min ago",
    actions: ["Enable EcoSync routing on V001", "Reduce speed to 45kmh on Ghat section", "Redistribute load: 8% rear axle shift", "Update ETA to warehouse Delhi"]
  },
];

function DecisionCard({ decision, onApprove, onDismiss }) {
  const [expanded, setExpanded] = useState(false);
  const iconCfg = ACTION_ICONS[decision.type] || ACTION_ICONS.alert;
  const priorityColors = {
    critical: { bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.3)", color: "var(--red)" },
    high:     { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.25)", color: "var(--amber)" },
    medium:   { bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.25)", color: "var(--blue)" },
  };
  const pColor = priorityColors[decision.priority] || priorityColors.medium;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 20 }}
      style={{
        background: pColor.bg, border: `1px solid ${pColor.border}`,
        borderRadius: 14, padding: 16, marginBottom: 12,
        borderLeft: `3px solid ${pColor.color}`
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 10, flexShrink: 0,
          background: "rgba(255,255,255,0.05)", display: "flex",
          alignItems: "center", justifyContent: "center", fontSize: 20
        }}>
          {iconCfg.emoji}
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{decision.title}</span>
            <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 700, textTransform: "uppercase", background: pColor.bg, color: pColor.color, border: `1px solid ${pColor.border}` }}>
              {decision.priority}
            </span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>{decision.description}</div>
        </div>

        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: iconCfg.color }}>{Math.round(decision.confidence * 100)}%</div>
          <div style={{ fontSize: 10, color: "var(--text-muted)" }}>AI Confidence</div>
        </div>
      </div>

      {/* Impact Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 12 }}>
        {Object.entries(decision.impact).map(([key, val]) => (
          <div key={key} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "8px 10px", textAlign: "center" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: val.startsWith("-") ? "var(--green)" : val.startsWith("+") ? "var(--amber)" : "var(--text-primary)" }}>
              {val}
            </div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "capitalize" }}>{key}</div>
          </div>
        ))}
      </div>

      {/* Expand Actions */}
      {expanded && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", marginBottom: 6, letterSpacing: 0.8 }}>
            Action Steps
          </div>
          {decision.actions.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", padding: "5px 0", fontSize: 12, color: "var(--text-secondary)" }}>
              <div style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(6,182,212,0.15)", color: "var(--cyan)", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i+1}</div>
              {a}
            </div>
          ))}
        </motion.div>
      )}

      {/* CTAs */}
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button className="btn btn-primary" style={{ fontSize: 12, padding: "6px 14px" }} onClick={() => onApprove(decision.id)}>
          <CheckCircle size={12} /> Approve & Execute
        </button>
        <button className="btn btn-secondary" style={{ fontSize: 12, padding: "6px 10px" }} onClick={() => setExpanded(!expanded)}>
          {expanded ? "Hide" : "View Actions"}
          <ChevronRight size={12} style={{ transform: expanded ? "rotate(90deg)" : "none", transition: "0.2s" }} />
        </button>
        <button className="btn btn-danger" style={{ fontSize: 12, padding: "6px 10px" }} onClick={() => onDismiss(decision.id)}>
          Dismiss
        </button>
        <span style={{ marginLeft: "auto", fontSize: 10, color: "var(--text-muted)" }}>
          <Clock size={9} style={{ display: "inline", marginRight: 3 }} />
          {decision.generatedAt}
        </span>
      </div>
    </motion.div>
  );
}

export default function DecisionEngine() {
  const [decisions, setDecisions] = useState([]);
  const [executed, setExecuted] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setDecisions(MOCK_DECISIONS);
  }, []);

  const handleApprove = (id) => {
    const d = decisions.find(d => d.id === id);
    setDecisions(prev => prev.filter(d => d.id !== id));
    setExecuted(prev => [{ ...d, status: "executed", executedAt: new Date().toLocaleTimeString() }, ...prev]);
  };

  const handleDismiss = (id) => {
    setDecisions(prev => prev.filter(d => d.id !== id));
  };

  const refreshDecisions = async () => {
    setLoading(true);
    setTimeout(() => {
      setDecisions(MOCK_DECISIONS.map(d => ({
        ...d, generatedAt: "just now", id: d.id + "_" + Date.now()
      })));
      setLoading(false);
    }, 1500);
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Zap size={22} style={{ color: "var(--amber)" }} />
            Autonomous Decision Engine
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 3 }}>
            Gemini AI autonomously generates and prioritizes supply chain actions
          </p>
        </div>
        <button className="btn btn-secondary" onClick={refreshDecisions} disabled={loading}>
          {loading ? <span className="loading-spinner" style={{ width: 14, height: 14 }} /> : <RefreshCw size={14} />}
          Refresh
        </button>
      </div>

      {/* Stats bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Pending Actions", value: decisions.length, color: "var(--amber)" },
          { label: "Executed Today", value: executed.length + 12, color: "var(--green)" },
          { label: "Critical Priority", value: decisions.filter(d => d.priority === "critical").length, color: "var(--red)" },
          { label: "Avg AI Confidence", value: `${Math.round(decisions.reduce((s, d) => s + d.confidence, 0) / Math.max(decisions.length, 1) * 100)}%`, color: "var(--cyan)" },
        ].map((s, i) => (
          <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2-1">
        {/* Pending decisions */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 }}>
            <Target size={12} style={{ display: "inline", marginRight: 6 }} />
            Pending Actions ({decisions.length})
          </div>
          <AnimatePresence>
            {decisions.map(d => (
              <DecisionCard key={d.id} decision={d} onApprove={handleApprove} onDismiss={handleDismiss} />
            ))}
          </AnimatePresence>
          {decisions.length === 0 && (
            <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>
              <CheckCircle size={36} style={{ color: "var(--green)", marginBottom: 12 }} />
              <div style={{ fontSize: 14, fontWeight: 600 }}>All decisions executed</div>
            </div>
          )}
        </div>

        {/* Executed log */}
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 12 }}>
            Execution Log
          </div>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 14, padding: 16, maxHeight: 500, overflowY: "auto" }}>
            {executed.map((d, i) => (
              <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <CheckCircle size={15} style={{ color: "var(--green)", flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{d.title}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Executed at {d.executedAt}</div>
                </div>
              </div>
            ))}

            {/* Preconfigured history */}
            {[
              { title: "EcoSync activated — V006 Surat-Jaipur", time: "11:42 AM" },
              { title: "Load redistributed — V001 rear axle +8%", time: "10:15 AM" },
              { title: "Alternate route deployed — S-4424 Kolkata", time: "09:28 AM" },
              { title: "Fuel stop scheduled — V005 at Agra depot", time: "08:50 AM" },
              { title: "Dynamic reroute — cyclone avoidance R-07", time: "07:33 AM" },
            ].map((h, i) => (
              <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <CheckCircle size={15} style={{ color: "var(--green)", flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{h.title}</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{h.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
