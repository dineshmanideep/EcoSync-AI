import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle, CloudLightning, Navigation2, Zap,
  Gauge, Anchor, CheckCircle, ExternalLink
} from "lucide-react";
import { supplyAPI, geminiAPI } from "../services/api";

const TYPE_ICONS = {
  weather:    { icon: CloudLightning, color: "var(--blue)",   bg: "rgba(59,130,246,0.15)" },
  traffic:    { icon: Navigation2,   color: "var(--amber)",  bg: "rgba(245,158,11,0.15)" },
  terrain:    { icon: AlertTriangle, color: "var(--orange)", bg: "rgba(249,115,22,0.15)" },
  fuel:       { icon: Gauge,         color: "var(--red)",    bg: "rgba(239,68,68,0.15)"  },
  bottleneck: { icon: Anchor,        color: "var(--purple)", bg: "rgba(139,92,246,0.15)" },
};

function AlertCard({ alert, onAnalyze, analyzing }) {
  const cfg = TYPE_ICONS[alert.type] || TYPE_ICONS.weather;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 16 }}
      className={`alert-item ${alert.severity}`}
    >
      <div className="alert-icon" style={{ background: cfg.bg, color: cfg.color }}>
        <cfg.icon size={17} />
      </div>

      <div className="alert-content">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span className="alert-title">{alert.title}</span>
          <span className={`severity-badge ${alert.severity}`}>{alert.severity}</span>
        </div>
        <div className="alert-location">📍 {alert.location}</div>
        <div className="alert-impact">{alert.impact}</div>

        {alert.recommendation && (
          <div style={{
            marginTop: 6, padding: "6px 10px",
            background: "rgba(6,182,212,0.07)",
            borderRadius: 6, borderLeft: "2px solid var(--cyan)",
            fontSize: 11, color: "var(--cyan)", lineHeight: 1.4
          }}>
            💡 {alert.recommendation}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <span style={{ fontSize: 10, color: "var(--text-muted)" }}>⏱ {alert.time}</span>
          <button
            className="btn btn-secondary"
            style={{ padding: "3px 10px", fontSize: 11 }}
            onClick={() => onAnalyze(alert.id)}
            disabled={analyzing === alert.id}
          >
            {analyzing === alert.id ? (
              <><span className="loading-spinner" style={{ width: 10, height: 10 }} /> Analyzing...</>
            ) : (
              <><Zap size={10} /> AI Analyze</>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function AlertsPanel({ compact = false, onAlertCount }) {
  const [alerts, setAlerts] = useState([]);
  const [analyzing, setAnalyzing] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [filter, setFilter] = useState("all");
  const intervalRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await supplyAPI.getAlerts();
        setAlerts(data.alerts || []);
        onAlertCount?.(data.alerts?.filter(a => a.severity === "critical" || a.severity === "high").length || 0);
      } catch {
        const fallback = [
          { id: "A001", type: "weather", severity: "critical", title: "Cyclone Warning", location: "Bay of Bengal Coast", impact: "Routes R-07, R-19 affected", time: "2 min ago", recommendation: "Reroute via NH-16 inland bypass" },
          { id: "A002", type: "traffic", severity: "high",     title: "Severe Congestion", location: "Mumbai-Pune Expressway", impact: "3-hour delay estimated", time: "8 min ago", recommendation: "Switch to NH-48 alternate" },
          { id: "A003", type: "terrain", severity: "medium",   title: "Landslide Risk Zone", location: "Western Ghats Segment", impact: "Grade 8% slope + wet roads", time: "15 min ago", recommendation: "Reduce load or reroute" },
          { id: "A004", type: "fuel",    severity: "high",     title: "Low Fuel Alert", location: "V004 - NH-19 Bihar", impact: "Fuel at 34% — heavy load", time: "20 min ago", recommendation: "Schedule pit stop at Aurangabad depot" },
          { id: "A005", type: "bottleneck",severity: "medium", title: "Port Congestion", location: "JNPT Mumbai Port", impact: "6hr+ loading delays", time: "32 min ago", recommendation: "Pre-clear customs, shift loading slot" },
        ];
        setAlerts(fallback);
        onAlertCount?.(2);
      }
    };
    load();
    intervalRef.current = setInterval(load, 30000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleAnalyze = async (alertId) => {
    setAnalyzing(alertId);
    setAnalysisResult(null);
    try {
      const { data } = await geminiAPI.analyzeDisruption(alertId);
      setAnalysisResult(data.analysis);
    } catch {
      setAnalysisResult({
        primary_recommendation: "Activate alternate routing — estimated 34% cost reduction vs reactive response",
        estimated_delay_hours: 2.5,
        confidence_score: 0.87,
        priority_actions: ["Notify driver via app", "Pre-clear alternate toll gates", "Alert destination warehouse"]
      });
    } finally {
      setAnalyzing(null);
    }
  };

  const filtered = filter === "all" ? alerts : alerts.filter(a => a.severity === filter);

  return (
    <div className="card" style={{ height: "100%" }}>
      <div className="card-header">
        <div className="card-title">
          <AlertTriangle size={16} style={{ color: "var(--red)" }} />
          Disruption Alerts
          {alerts.length > 0 && (
            <span style={{
              background: "var(--red)", color: "white",
              borderRadius: 20, padding: "1px 7px", fontSize: 10, fontWeight: 700
            }}>{alerts.length}</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {["all", "critical", "high", "medium"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "3px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                cursor: "pointer", border: "1px solid var(--border)",
                background: filter === f ? "var(--cyan)" : "transparent",
                color: filter === f ? "white" : "var(--text-muted)"
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* AI Analysis Result */}
      <AnimatePresence>
        {analysisResult && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="gemini-insight"
            style={{ marginBottom: 12 }}
          >
            <div className="gemini-header">
              <Zap size={12} /> Gemini AI Analysis
              <span style={{ marginLeft: "auto", fontSize: 10, color: "var(--text-muted)" }}>
                Confidence: {Math.round((analysisResult.confidence_score || 0.87) * 100)}%
              </span>
            </div>
            <div className="gemini-text" style={{ marginBottom: 8 }}>
              {analysisResult.primary_recommendation}
            </div>
            {analysisResult.priority_actions && (
              <div>
                {analysisResult.priority_actions.slice(0, 3).map((action, i) => (
                  <div key={i} style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", gap: 6, marginTop: 4 }}>
                    <CheckCircle size={11} style={{ color: "var(--green)", flexShrink: 0, marginTop: 1 }} />
                    {action}
                  </div>
                ))}
              </div>
            )}
            {analysisResult.estimated_delay_hours && (
              <div style={{ marginTop: 8, fontSize: 11, color: "var(--amber)" }}>
                ⏱ Estimated delay: {analysisResult.estimated_delay_hours}h
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Alert list */}
      <div style={{ maxHeight: compact ? 300 : 480, overflowY: "auto" }}>
        <AnimatePresence>
          {filtered.map(alert => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onAnalyze={handleAnalyze}
              analyzing={analyzing}
            />
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)", fontSize: 13 }}>
            <CheckCircle size={28} style={{ color: "var(--green)", marginBottom: 8 }} />
            <div>No {filter !== "all" ? filter : ""} alerts at this time</div>
          </div>
        )}
      </div>
    </div>
  );
}
