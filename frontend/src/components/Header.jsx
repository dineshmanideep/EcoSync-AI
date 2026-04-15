import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Bell, Cpu, Leaf, RefreshCw } from "lucide-react";

const pageTitles = {
  "/":           { title: "Command Center",    sub: "Real-time supply chain intelligence overview" },
  "/monitor":    { title: "Live Monitor",      sub: "Real-time vehicle and shipment tracking" },
  "/predictions":{ title: "AI Predictions",   sub: "Gemini-powered 48-hour risk forecasting" },
  "/disruptions":{ title: "Disruption Hub",   sub: "Active alerts and AI-recommended mitigations" },
  "/decisions":  { title: "Decision Engine",  sub: "Autonomous action recommendations" },
  "/eco-routing":{ title: "EcoSync™ Routing", sub: "Terrain-aware eco-intelligent routing system" },
  "/terrain":    { title: "Terrain Intelligence", sub: "Google Earth Engine elevation analysis" },
  "/fleet":      { title: "Fleet Management", sub: "Live vehicle telemetry and status" },
  "/shipments":  { title: "Shipments",        sub: "Track all active and pending shipments" },
  "/analytics":  { title: "Analytics",        sub: "Historical performance and trend analysis" },
};

export default function Header({ alertCount = 0, isConnected = false, onRefresh }) {
  const location = useLocation();
  const [time, setTime] = useState(new Date());
  const page = pageTitles[location.pathname] || pageTitles["/"];

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const dateStr = time.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const timeStr = time.toLocaleTimeString("en-IN", { hour12: false });

  return (
    <header className="header">
      <div className="header-title">
        <h1>{page.title}</h1>
        <p>{page.sub}</p>
      </div>

      <div className="header-actions">
        {/* AI Status */}
        <div className="header-badge ai-active">
          <Cpu size={12} />
          Gemini Active
        </div>

        {/* EcoSync Status */}
        <div className="header-badge eco-active">
          <Leaf size={12} />
          EcoSync™ ON
        </div>

        {/* Alert Bell */}
        <button
          className="btn btn-secondary"
          style={{ position: "relative", padding: "6px 10px" }}
          title="Disruption Alerts"
        >
          <Bell size={15} />
          {alertCount > 0 && (
            <span style={{
              position: "absolute", top: -4, right: -4,
              background: "var(--red)", color: "white",
              fontSize: 9, fontWeight: 700,
              borderRadius: "50%", width: 16, height: 16,
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              {alertCount}
            </span>
          )}
        </button>

        {/* Refresh */}
        <button className="btn btn-secondary" style={{ padding: "6px 10px" }} onClick={onRefresh} title="Refresh Data">
          <RefreshCw size={14} />
        </button>

        {/* Time */}
        <div className="header-time">
          {dateStr} &nbsp;|&nbsp; {timeStr}
        </div>
      </div>
    </header>
  );
}
