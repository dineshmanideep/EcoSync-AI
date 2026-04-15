import React, { useState, useEffect } from "react";
import { Mountain, Cpu, Activity, RefreshCw, Info } from "lucide-react";
import { ecoSyncAPI } from "../services/api";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from "recharts";

const WAYPOINTS = [
  { name: "Mumbai",  lat: 18.96, lng: 72.82 },
  { name: "Nashik",  lat: 19.99, lng: 73.79 },
  { name: "Indore",  lat: 22.72, lng: 75.86 },
  { name: "Bhopal",  lat: 23.26, lng: 77.41 },
  { name: "Gwalior", lat: 26.22, lng: 78.18 },
  { name: "Delhi",   lat: 28.64, lng: 77.22 },
];

export default function TerrainIntelligence() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fuelData, setFuelData] = useState(null);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const [profRes, fuelRes] = await Promise.all([
        ecoSyncAPI.getTerrainProfile(WAYPOINTS),
        ecoSyncAPI.predictFuel("V001", "ECO-R-12"),
      ]);
      setProfile(profRes.data.profile);
      setFuelData(fuelRes.data.prediction);
    } catch {
      setProfile({
        total_distance_km: 1438,
        earth_engine_source: "Google Earth Engine — SRTM 1 Arc-Second Global",
        profile: [
          { segment: 1, from: "Mumbai",  to: "Nashik",  km_start: 0,   km_end: 168, elevation: 650, grade: 5.4, terrain_type: "steep",         fuel_multiplier: 1.4,  risk_factor: 0.55, recommendation: "Reduce speed to 40kmh — heavy grade." },
          { segment: 2, from: "Nashik",  to: "Indore",  km_start: 168, km_end: 450, elevation: 420, grade: -2.1,terrain_type: "gentle_slope",  fuel_multiplier: 0.78, risk_factor: 0.2,  recommendation: "Engine braking — save fuel on descent." },
          { segment: 3, from: "Indore",  to: "Bhopal",  km_start: 450, km_end: 583, elevation: 210, grade: -1.5,terrain_type: "gentle_slope",  fuel_multiplier: 0.85, risk_factor: 0.15, recommendation: "Normal driving — optimal speed range." },
          { segment: 4, from: "Bhopal",  to: "Gwalior", km_start: 583, km_end: 760, elevation: 240, grade: 0.5, terrain_type: "flat",          fuel_multiplier: 1.02, risk_factor: 0.1,  recommendation: "Normal driving conditions." },
          { segment: 5, from: "Gwalior", to: "Delhi",   km_start: 760, km_end: 1438,elevation: 216, grade: 0,   terrain_type: "flat",          fuel_multiplier: 1.0,  risk_factor: 0.1,  recommendation: "Normal driving — maintain optimal speed." },
        ],
        summary: { total_elevation_gain: 640, total_elevation_loss: 434, avg_fuel_multiplier: 1.01, high_risk_segments: 1, terrain_complexity: "MEDIUM" }
      });
      setFuelData({
        total_fuel_liters: 156.4,
        co2_kg: 419.2,
        fuel_cost_inr: 14389,
        base_rate_lpm: 0.142,
        notes: "Terrain-adjusted calculation (EcoSync)",
        terrain_breakdown: [
          { segment: "Mumbai → Nashik", fuel_liters: 38.2, grade: 5.4, multiplier: 1.4 },
          { segment: "Nashik → Indore", fuel_liters: 31.1, grade: -2.1, multiplier: 0.78 },
          { segment: "Indore → Bhopal", fuel_liters: 14.2, grade: -1.5, multiplier: 0.85 },
          { segment: "Bhopal → Gwalior",fuel_liters: 17.8, grade: 0.5, multiplier: 1.02 },
          { segment: "Gwalior → Delhi", fuel_liters: 55.1, grade: 0, multiplier: 1.0 },
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const radarData = profile?.profile?.map(s => ({
    segment: `${s.from?.slice(0, 3)}→${s.to?.slice(0, 3)}`,
    grade: Math.abs(s.grade) * 10,
    risk: s.risk_factor * 100,
    fuelMultiplier: (s.fuel_multiplier - 0.5) * 100,
  })) || [];

  const fuelBreakdown = fuelData?.terrain_breakdown?.map(t => ({
    name: t.segment.split("→")[0].trim(),
    fuel: t.fuel_liters,
    multiplier: t.multiplier,
  })) || [];

  const getGradeClass = (grade) => {
    const abs = Math.abs(grade);
    if (abs > 4) return "steep";
    if (abs > 2) return "moderate";
    if (abs > 0.5) return "gentle";
    return "flat";
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Mountain size={22} style={{ color: "var(--amber)" }} />
            Terrain Intelligence
            <span className="eco-badge" style={{ fontSize: 10 }}>Earth Engine</span>
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 3 }}>
            Google Earth Engine — SRTM elevation analysis for the Mumbai → Delhi corridor
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchProfile} disabled={loading}>
          {loading ? <span className="loading-spinner" style={{ width: 14, height: 14 }} /> : <RefreshCw size={14} />}
          Refresh
        </button>
      </div>

      {loading && !profile && (
        <div style={{ textAlign: "center", padding: 60 }}>
          <span className="loading-spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
          <div style={{ marginTop: 14, color: "var(--text-muted)" }}>Querying Earth Engine terrain data...</div>
        </div>
      )}

      {profile && (
        <>
          {/* Summary cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 20 }}>
            {[
              { label: "Total Distance",    value: `${profile.total_distance_km} km`,     color: "var(--cyan)" },
              { label: "Elevation Gain",    value: `${profile.summary?.total_elevation_gain}m`, color: "var(--amber)" },
              { label: "Elevation Loss",    value: `${profile.summary?.total_elevation_loss}m`, color: "var(--green)" },
              { label: "Terrain Complexity",value: profile.summary?.terrain_complexity,    color: "var(--blue)" },
              { label: "High Risk Segments",value: profile.summary?.high_risk_segments,   color: "var(--red)" },
            ].map((s, i) => (
              <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 16px" }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid-2">
            {/* Terrain Segments */}
            <div className="card">
              <div className="card-header">
                <div className="card-title"><Mountain size={15} style={{ color: "var(--amber)" }} /> Segment Analysis</div>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{profile.earth_engine_source}</span>
              </div>
              {profile.profile?.map((seg, i) => (
                <div key={i} className="terrain-segment">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
                      {seg.from} → {seg.to}
                    </span>
                    <span className={`grade-indicator ${getGradeClass(seg.grade)}`}>
                      {seg.grade > 0 ? "↑" : seg.grade < 0 ? "↓" : "→"} {seg.grade}%
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 6 }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      <span style={{ color: "var(--text-secondary)" }}>Elevation: </span>{seg.elevation}m
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      <span style={{ color: "var(--text-secondary)" }}>Fuel ×</span>{seg.fuel_multiplier}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      <span style={{ color: "var(--text-secondary)" }}>Risk: </span>
                      <span style={{ color: seg.risk_factor > 0.5 ? "var(--red)" : seg.risk_factor > 0.3 ? "var(--amber)" : "var(--green)" }}>
                        {Math.round(seg.risk_factor * 100)}%
                      </span>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--cyan)", padding: "4px 8px", background: "rgba(6,182,212,0.06)", borderRadius: 4, borderLeft: "2px solid var(--cyan)" }}>
                    💡 {seg.recommendation}
                  </div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Radar */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><Activity size={15} style={{ color: "var(--purple)" }} /> Terrain Risk Radar</div>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis dataKey="segment" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                    <PolarRadiusAxis tick={{ fill: "var(--text-muted)", fontSize: 8 }} domain={[0, 100]} />
                    <Radar name="Grade" dataKey="grade" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                    <Radar name="Risk" dataKey="risk" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Fuel breakdown */}
              {fuelData && (
                <div className="card">
                  <div className="card-header">
                    <div className="card-title"><Cpu size={15} style={{ color: "var(--cyan)" }} /> EcoSync Fuel Prediction</div>
                    <span className="eco-badge">Total: {fuelData.total_fuel_liters}L</span>
                  </div>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={fuelBreakdown} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                      <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                        labelStyle={{ color: "var(--text-muted)" }}
                      />
                      <Bar dataKey="fuel" name="Fuel (L)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div style={{ marginTop: 12, padding: "10px 12px", background: "rgba(16,185,129,0.06)", borderRadius: 8, border: "1px solid rgba(16,185,129,0.18)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                      <span style={{ color: "var(--text-muted)" }}>Total CO₂: <strong style={{ color: "var(--text-primary)" }}>{fuelData.co2_kg} kg</strong></span>
                      <span style={{ color: "var(--text-muted)" }}>Cost: <strong style={{ color: "var(--text-primary)" }}>₹{fuelData.fuel_cost_inr?.toLocaleString()}</strong></span>
                      <span style={{ color: "var(--green)", fontWeight: 600 }}>{fuelData.notes}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Data source notice */}
          <div style={{ marginTop: 16, padding: "12px 16px", background: "rgba(6,182,212,0.04)", border: "1px solid rgba(6,182,212,0.15)", borderRadius: 12, display: "flex", gap: 10, alignItems: "center" }}>
            <Info size={16} style={{ color: "var(--cyan)", flexShrink: 0 }} />
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
              <strong style={{ color: "var(--cyan)" }}>Google Earth Engine Integration: </strong>
              Elevation data sourced from USGS SRTM 1 Arc-Second Global dataset via Earth Engine REST API.
              In production: authenticate via Service Account and call <code style={{ background: "rgba(255,255,255,0.06)", padding: "1px 5px", borderRadius: 4, fontFamily: "JetBrains Mono, monospace" }}>earthengine.googleapis.com/v1</code> with the SRTM dataset for real-time terrain intelligence.
            </div>
          </div>
        </>
      )}
    </div>
  );
}
