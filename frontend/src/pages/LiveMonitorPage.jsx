import React, { useState, useEffect } from "react";
import FleetPanel from "../components/FleetPanel";
import LiveMapView from "../components/LiveMapView";
import AlertsPanel from "../components/AlertsPanel";
import { connectSocket, disconnectSocket } from "../services/api";
import { Activity, Wifi } from "lucide-react";

export default function LiveMonitorPage({ onAlertCount }) {
  const [liveVehicles, setLiveVehicles] = useState([]);
  const [heartbeat, setHeartbeat] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = connectSocket({
      onConnect:        () => setIsConnected(true),
      onDisconnect:     () => setIsConnected(false),
      onVehiclesUpdate: (v) => setLiveVehicles(v),
      onHeartbeat:      (h) => setHeartbeat(h),
    });
    return () => disconnectSocket();
  }, []);

  return (
    <div>
      {/* Live status bar */}
      <div style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "10px 16px", borderRadius: 10, marginBottom: 20,
        background: isConnected ? "rgba(16,185,129,0.08)" : "rgba(245,158,11,0.08)",
        border: `1px solid ${isConnected ? "rgba(16,185,129,0.25)" : "rgba(245,158,11,0.25)"}`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div className="status-dot" style={{ background: isConnected ? "var(--green)" : "var(--amber)" }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: isConnected ? "var(--green)" : "var(--amber)" }}>
            {isConnected ? "Live Feed Active" : "Establishing Connection..."}
          </span>
        </div>
        {heartbeat && (
          <>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>|</span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
              AI Engine: <strong style={{ color: "var(--cyan)" }}>{heartbeat.aiEngineStatus}</strong>
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>|</span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
              EcoSync: <strong style={{ color: "var(--green)" }}>{heartbeat.ecoSyncStatus}</strong>
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: "auto" }}>
              Updated: {new Date(heartbeat.timestamp).toLocaleTimeString()}
            </span>
          </>
        )}
      </div>

      <div className="grid-2-1" style={{ marginBottom: 16 }}>
        <LiveMapView liveVehicles={liveVehicles} />
        <AlertsPanel compact onAlertCount={onAlertCount} />
      </div>

      <FleetPanel liveVehicles={liveVehicles} />
    </div>
  );
}
