import React, { useState, useEffect } from "react";
import {
  TrendingUp, TrendingDown, Truck, Package,
  AlertTriangle, Leaf, DollarSign, Clock
} from "lucide-react";
import { supplyAPI } from "../services/api";

const KPI_CONFIG = [
  { key: "totalShipments",  icon: Package,       color: "cyan",   label: "Total Shipments",   fmt: v => v.toLocaleString() },
  { key: "onTimeDelivery",  icon: Clock,         color: "green",  label: "On-Time Delivery",  fmt: v => `${v}%` },
  { key: "activeVehicles",  icon: Truck,         color: "blue",   label: "Active Vehicles",   fmt: v => v },
  { key: "fuelSaved",       icon: Leaf,          color: "green",  label: "Fuel Saved (L/wk)", fmt: v => v.toLocaleString() },
  { key: "carbonReduced",   icon: Leaf,          color: "purple", label: "CO₂ Reduced (t/wk)",fmt: v => `${v}t` },
  { key: "disruptions",     icon: AlertTriangle, color: "amber",  label: "Active Disruptions", fmt: v => v },
  { key: "routeEfficiency", icon: TrendingUp,    color: "cyan",   label: "Route Efficiency",  fmt: v => `${v}%` },
  { key: "costSavings",     icon: DollarSign,    color: "green",  label: "Cost Savings/wk",   fmt: v => `₹${(v/1000).toFixed(0)}K` },
];

function KPICard({ config, data }) {
  const val = data?.[config.key];
  const trend = val?.trend;
  const isUp = trend > 0;
  const isPositiveUp = !["disruptions"].includes(config.key);
  const trendGood = isPositiveUp ? isUp : !isUp;

  return (
    <div className={`kpi-card ${config.color}`}>
      <div className={`kpi-icon ${config.color}`}>
        <config.icon size={18} />
      </div>
      <div className="kpi-value">
        {val ? config.fmt(val.value) : <span className="skeleton" style={{ display: "inline-block", width: 70, height: 28 }} />}
      </div>
      <div className="kpi-label">{config.label}</div>
      {trend !== undefined && (
        <div className={`kpi-trend ${trendGood ? "up" : "down"}`}>
          {isUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
          {Math.abs(trend)}% vs last week
        </div>
      )}
    </div>
  );
}

export default function KPIPanel() {
  const [kpis, setKpis] = useState(null);

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        const { data } = await supplyAPI.getKPIs();
        setKpis(data.kpis);
      } catch {
        // fallback to mock
        setKpis({
          totalShipments:  { value: 1284, trend: 12.4 },
          onTimeDelivery:  { value: 87.3, trend: 3.2 },
          activeVehicles:  { value: 42,   trend: 5 },
          fuelSaved:       { value: 4280, trend: 18.7 },
          carbonReduced:   { value: 11.5, trend: 22.1 },
          disruptions:     { value: 7,    trend: -38 },
          routeEfficiency: { value: 94.1, trend: 7.8 },
          costSavings:     { value: 182000,trend: 14.3 },
        });
      }
    };

    fetchKPIs();
    const interval = setInterval(fetchKPIs, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="kpi-grid">
      {KPI_CONFIG.map(cfg => (
        <KPICard key={cfg.key} config={cfg} data={kpis} />
      ))}
    </div>
  );
}
