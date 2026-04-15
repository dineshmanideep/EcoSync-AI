import React, { useState, useEffect, useCallback } from "react";
import KPIPanel from "../components/KPIPanel";
import AlertsPanel from "../components/AlertsPanel";
import FleetPanel from "../components/FleetPanel";
import PredictionPanel from "../components/PredictionPanel";
import PerformanceChart from "../components/PerformanceChart";
import LiveMapView from "../components/LiveMapView";
import GeminiChat from "../components/GeminiChat";
import { connectSocket, disconnectSocket } from "../services/api";
import { Wifi, WifiOff } from "lucide-react";

export default function DashboardPage({ onAlertCount }) {
  const [liveVehicles, setLiveVehicles] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket = connectSocket({
      onConnect:        ()   => setIsConnected(true),
      onDisconnect:     ()   => setIsConnected(false),
      onVehiclesUpdate: (v)  => setLiveVehicles(v),
    });
    return () => disconnectSocket();
  }, []);

  return (
    <div>
      {/* Connection status */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16, fontSize: 11, color: isConnected ? "var(--green)" : "var(--text-muted)" }}>
        {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
        {isConnected ? "Live data connected via Socket.IO" : "Connecting to live feed..."}
      </div>

      {/* KPI Row */}
      <KPIPanel />

      {/* Map + Alerts */}
      <div className="grid-2-1" style={{ marginBottom: 16 }}>
        <LiveMapView liveVehicles={liveVehicles} />
        <AlertsPanel compact onAlertCount={onAlertCount} />
      </div>

      {/* Fleet + Performance */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <FleetPanel compact liveVehicles={liveVehicles} />
        <PredictionPanel />
      </div>

      {/* Chart + Gemini Chat */}
      <div className="grid-2">
        <PerformanceChart compact />
        <GeminiChat />
      </div>
    </div>
  );
}
