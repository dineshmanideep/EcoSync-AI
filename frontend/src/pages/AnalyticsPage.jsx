import React from "react";
import PerformanceChart from "../components/PerformanceChart";
import KPIPanel from "../components/KPIPanel";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const RISK_DATA = [
  { name: "Weather", value: 28, color: "#3b82f6" },
  { name: "Traffic", value: 35, color: "#f59e0b" },
  { name: "Terrain", value: 18, color: "#f97316" },
  { name: "Fuel",    value: 12, color: "#ef4444" },
  { name: "Port",    value: 7,  color: "#8b5cf6" },
];

const WEEKLY_SAVINGS = [
  { week: "W7",  fuelL: 3200, co2Kg: 8560,  costKr: 142 },
  { week: "W8",  fuelL: 3580, co2Kg: 9594,  costKr: 159 },
  { week: "W9",  fuelL: 3980, co2Kg: 10665, costKr: 171 },
  { week: "W10", fuelL: 4280, co2Kg: 11470, costKr: 182 },
];

export default function AnalyticsPage() {
  return (
    <div>
      <KPIPanel />
      <PerformanceChart />

      <div className="grid-2" style={{ marginTop: 16 }}>
        {/* Disruption types */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Disruption Type Distribution</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <PieChart width={160} height={160}>
              <Pie data={RISK_DATA} cx={75} cy={75} innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                {RISK_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
            </PieChart>
            <div style={{ flex: 1 }}>
              {RISK_DATA.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, fontSize: 12 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: d.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, color: "var(--text-secondary)" }}>{d.name}</span>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{d.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Weekly savings */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">EcoSync Weekly Savings</div>
            <span className="eco-badge">Cumulative</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={WEEKLY_SAVINGS} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="week" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: "var(--text-muted)" }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="fuelL" name="Fuel Saved (L)" fill="#10b981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="co2Kg" name="CO₂ Saved (kg)" fill="#06b6d4" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
