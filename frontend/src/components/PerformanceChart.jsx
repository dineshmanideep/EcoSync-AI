import React, { useState, useEffect } from "react";
import { TrendingUp, BarChart2 } from "lucide-react";
import { supplyAPI } from "../services/api";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", fontSize: 12 }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 4, fontWeight: 600 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 500, display: "flex", justifyContent: "space-between", gap: 12 }}>
          <span>{p.name}</span>
          <span style={{ fontWeight: 700 }}>{p.value}{p.unit || "%"}</span>
        </div>
      ))}
    </div>
  );
};

export default function PerformanceChart({ compact = false }) {
  const [data, setData] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: res } = await supplyAPI.getPerformance();
        setData(res.data || []);
      } catch {
        setData([
          { week: "W1",  onTime: 72, fuelEffic: 64, disruptions: 18, carbon: 100 },
          { week: "W2",  onTime: 75, fuelEffic: 67, disruptions: 15, carbon: 95  },
          { week: "W3",  onTime: 73, fuelEffic: 66, disruptions: 17, carbon: 97  },
          { week: "W4",  onTime: 78, fuelEffic: 70, disruptions: 13, carbon: 90  },
          { week: "W5",  onTime: 80, fuelEffic: 72, disruptions: 11, carbon: 86  },
          { week: "W6",  onTime: 79, fuelEffic: 74, disruptions: 12, carbon: 84  },
          { week: "W7",  onTime: 83, fuelEffic: 78, disruptions: 9,  carbon: 78  },
          { week: "W8",  onTime: 85, fuelEffic: 80, disruptions: 8,  carbon: 75  },
          { week: "W9",  onTime: 84, fuelEffic: 82, disruptions: 7,  carbon: 72  },
          { week: "W10", onTime: 87, fuelEffic: 85, disruptions: 7,  carbon: 68  },
        ]);
      }
    };
    load();
  }, []);

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <TrendingUp size={16} style={{ color: "var(--cyan)" }} />
          10-Week Performance Trend
        </div>
        <span style={{ fontSize: 11, color: "var(--green)", fontWeight: 600 }}>↑ Improving</span>
      </div>

      <ResponsiveContainer width="100%" height={compact ? 180 : 220}>
        <AreaChart data={data} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="onTimeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.01} />
            </linearGradient>
            <linearGradient id="fuelGrad2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="week" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
          <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} domain={[50, 100]} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }} />
          <Area type="monotone" dataKey="onTime"    name="On-Time %"      stroke="#06b6d4" fill="url(#onTimeGrad)" strokeWidth={2} dot={false} />
          <Area type="monotone" dataKey="fuelEffic" name="Fuel Efficiency" stroke="#10b981" fill="url(#fuelGrad2)" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
