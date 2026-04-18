import React, { useState, useEffect } from "react";
import { Leaf, TrendingDown, Fuel, Mountain, Package, ArrowRight, CheckCircle, RefreshCw } from "lucide-react";
import { ecoSyncAPI, geminiAPI } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend
} from "recharts";

const ECO_RATING_COLORS = {
  "A+": "#10b981", "A": "#34d399", "B": "#f59e0b", "C": "#f97316", "D": "#ef4444"
};

function ComparisonBar({ label, standard, eco, unit, color }) {
  const max = Math.max(standard, eco);
  const savingPct = Math.round(((standard - eco) / standard) * 100);
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
        <span style={{ color: "var(--text-secondary)" }}>{label}</span>
        <span style={{ color: "var(--green)", fontWeight: 600, fontSize: 11 }}>-{savingPct}% saved</span>
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 2 }}>Standard</div>
          <div style={{ height: 8, borderRadius: 4, background: "rgba(239,68,68,0.2)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(standard/max)*100}%`, background: "var(--red)", borderRadius: 4 }} />
          </div>
          <div style={{ fontSize: 11, color: "var(--red)", marginTop: 2, fontWeight: 600 }}>{standard}{unit}</div>
        </div>
        <ArrowRight size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 2 }}>EcoSync™</div>
          <div style={{ height: 8, borderRadius: 4, background: "rgba(16,185,129,0.2)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${(eco/max)*100}%`, background: color || "var(--green)", borderRadius: 4, transition: "width 1s ease" }} />
          </div>
          <div style={{ fontSize: 11, color: "var(--green)", marginTop: 2, fontWeight: 600 }}>{eco}{unit}</div>
        </div>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", fontSize: 12 }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 4 }}>km {label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}</div>
      ))}
    </div>
  );
};

export default function EcoSyncRouting() {
  const [routes, setRoutes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await ecoSyncAPI.getRoutes();
        setRoutes(data.routes || []);
        setSelected(data.routes?.[0] || null);
      } catch {
        const fallback = [
          {
            id: "ECO-R-12", shipmentId: "S-4421",
            origin: "Mumbai", destination: "Delhi",
            standard: { distance: 1412, time: 22, fuel: 184, carbon: 496, cost: 28600 },
            ecoSync:  { distance: 1438, time: 24, fuel: 156, carbon: 421, cost: 26200, savings: { fuel: 28, carbon: 75, cost: 2400 } },
            terrainProfile: [
              { km: 0, elevation: 14, grade: 0, fuelRate: 1.0 },
              { km: 120, elevation: 650, grade: 5.4, fuelRate: 1.35 },
              { km: 280, elevation: 980, grade: 3.8, fuelRate: 1.22 },
              { km: 520, elevation: 420, grade: -2.1, fuelRate: 0.78 },
              { km: 780, elevation: 210, grade: -1.5, fuelRate: 0.85 },
              { km: 1100, elevation: 240, grade: 0.5, fuelRate: 1.02 },
              { km: 1412, elevation: 216, grade: 0, fuelRate: 1.0 },
            ],
            waypoints: ["Nashik", "Dhule", "Indore", "Bhopal", "Gwalior"],
            loadOptimization: { current: "18000kg front-heavy", recommended: "Redistribute 8% to rear axle", efficiency: "+6.2%" }
          }
        ];
        setRoutes(fallback);
        setSelected(fallback[0]);
      }
    };
    load();
  }, []);

  const runAIAnalysis = async () => {
    if (!selected) return;
    setLoadingAI(true);
    setAiAnalysis(null);
    try {
      const { data } = await geminiAPI.optimizeEcoRoute(selected.id, "V001");
      setAiAnalysis(data.ecoAnalysis);
    } catch {
      setAiAnalysis({
        eco_score: 74,
        eco_rating: "B",
        fuel_prediction: { standard_route_liters: 184, eco_route_liters: 156, savings_liters: 28, savings_percentage: 15.2 },
        carbon_analysis: { standard_kg_co2: 496, eco_kg_co2: 421, reduction_kg: 75 },
        terrain_analysis: {
          critical_grades: ["km 120-180: 5.4% grade — high fuel drain", "km 250-320: 4.8% incline"],
          recovery_zones: ["Nashik descent (km 200-260) — engine braking", "Flat NH-48 corridor (km 500-750)"]
        },
        load_optimization: {
          recommended_redistribution: "Shift 8% load to rear axle — improves grade traction",
          estimated_efficiency_gain: "+6.2% fuel efficiency on gradient segments"
        },
        speed_profile: "Maintain 45kmh on >4% grades | 65kmh on flat | 55kmh descents — engine braking",
        gemini_reasoning: "EcoSync routing avoids 3 critical high-grade segments accounting for 40% of excess fuel. Load redistribution further amplifies savings by reducing drivetrain stress."
      });
    } finally {
      setLoadingAI(false);
    }
  };

  const [calcLoading, setCalcLoading] = useState(false);
  const [calcInput, setCalcInput] = useState({ origin: "", destination: "" });

  const handleCalculateReal = async (e) => {
    e.preventDefault();
    if (!calcInput.origin || !calcInput.destination) return;
    setCalcLoading(true);
    try {
      const { data } = await ecoSyncAPI.calculateEcoRoute({
        origin: calcInput.origin,
        destination: calcInput.destination,
        vehicleId: "V001"
      });
      
      const newRoute = {
        id: `REAL-${Date.now()}`,
        shipmentId: "NEW-DISPATCH",
        origin: calcInput.origin,
        destination: calcInput.destination,
        standard: { 
          distance: Math.round(data.distance_km), 
          time: Math.round(data.duration_hrs), 
          fuel: data.ai_insights.fuel_prediction.standard_route_liters,
          carbon: data.ai_insights.carbon_analysis.standard_kg_co2,
          cost: Math.round(data.distance_km * 20), 
        },
        ecoSync: {
          distance: Math.round(data.distance_km),
          time: Math.round(data.duration_hrs),
          fuel: data.ai_insights.fuel_prediction.eco_route_liters,
          carbon: data.ai_insights.carbon_analysis.eco_kg_co2,
          cost: Math.round(data.distance_km * 18),
          savings: {
            fuel: data.ai_insights.fuel_prediction.savings_liters,
            carbon: data.ai_insights.carbon_analysis.reduction_kg,
            cost: Math.round(data.distance_km * 2)
          }
        },
        terrainProfile: data.terrain_profile,
        waypoints: [],
        loadOptimization: {
          current: "User defined",
          recommended: data.ai_insights.load_optimization.recommended_redistribution,
          efficiency: data.ai_insights.load_optimization.estimated_efficiency_gain
        }
      };

      setRoutes(prev => [newRoute, ...prev]);
      setSelected(newRoute);
      setAiAnalysis(data.ai_insights);
      setCalcInput({ origin: "", destination: "" });
    } catch (err) {
      console.error("Calculation failed", err);
      alert("Failed to calculate real-time route. Check backend logs and Google API configuration.");
    } finally {
      setCalcLoading(false);
    }
  };

  if (!selected) return <div style={{ padding: 40, textAlign: "center" }}><span className="loading-spinner" /></div>;

  const gradeData = selected.terrainProfile?.map(p => ({
    km: p.km, elevation: p.elevation,
    grade: p.grade, fuelRate: p.fuelRate || (1 + (Math.abs(p.grade) * 0.05))
  })) || [];

  return (
    <div>
      {/* Header */}
      <div className="section-header">
        <div>
          <h2 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Leaf size={22} style={{ color: "var(--green)" }} />
            EcoSync™ Terrain Intelligence
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 3 }}>
            Satellite elevation profile via Google Earth Engine · Decision reasoning by Gemini
          </p>
        </div>
        <button className="btn btn-eco" onClick={runAIAnalysis} disabled={loadingAI}>
          {loadingAI ? <span className="loading-spinner" style={{ width: 14, height: 14 }} /> : <Leaf size={14} />}
          {loadingAI ? "Gemini Analysis..." : "Run AI Analysis"}
        </button>
      </div>

      <div className="grid-2-1" style={{ marginBottom: 20 }}>
        {/* Route Selector */}
        <div className="card" style={{ marginBottom: 0 }}>
          <div className="card-header"><div className="card-title">Select Route</div></div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {routes.map(r => (
              <button
                key={r.id}
                onClick={() => { setSelected(r); setAiAnalysis(null); }}
                style={{
                  padding: "10px 16px", borderRadius: 10, cursor: "pointer", flex: "1 1 calc(50% - 10px)", textAlign: "left",
                  border: selected?.id === r.id ? "1px solid var(--green)" : "1px solid var(--border)",
                  background: selected?.id === r.id ? "rgba(16,185,129,0.1)" : "var(--bg-card)",
                  color: selected?.id === r.id ? "var(--green)" : "var(--text-secondary)",
                  transition: "all 0.2s"
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13 }}>{r.origin} → {r.destination}</div>
                <div style={{ fontSize: 11, fontWeight: 400, marginTop: 2, color: "var(--text-muted)" }}>{r.shipmentId}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Real-time Calculator */}
        <div className="card" style={{ marginBottom: 0, border: "1px solid rgba(16,185,129,0.2)" }}>
          <div className="card-header">
            <div className="card-title" style={{ color: "var(--green)" }}><RefreshCw size={14} /> Real-Time Engine</div>
          </div>
          <form onSubmit={handleCalculateReal}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
              <input 
                type="text" placeholder="Origin (e.g. Pune)" className="chat-input" 
                value={calcInput.origin} onChange={e => setCalcInput({...calcInput, origin: e.target.value})}
                style={{ padding: "8px 12px", fontSize: 12 }}
              />
              <input 
                type="text" placeholder="Dest (e.g. Surat)" className="chat-input" 
                value={calcInput.destination} onChange={e => setCalcInput({...calcInput, destination: e.target.value})}
                style={{ padding: "8px 12px", fontSize: 12 }}
              />
            </div>
            <button type="submit" className="btn btn-eco" style={{ width: "100%", justifyContent: "center" }} disabled={calcLoading}>
              {calcLoading ? "Consulting Satellites..." : "Calculate Real EcoSync™ Route"}
            </button>
          </form>
        </div>
      </div>


      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 16, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {["overview", "terrain", "ai-analysis"].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "8px 16px", borderRadius: "8px 8px 0 0", cursor: "pointer",
              border: "none", fontSize: 13, fontWeight: 600,
              background: activeTab === tab ? "var(--bg-card)" : "transparent",
              color: activeTab === tab ? "var(--green)" : "var(--text-muted)",
              borderBottom: activeTab === tab ? "2px solid var(--green)" : "2px solid transparent",
              transition: "all 0.2s"
            }}
          >
            {tab === "overview" ? "Route Overview" : tab === "terrain" ? "Terrain Profile" : "AI Analysis"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "overview" && (
          <motion.div key="overview" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            <div className="grid-2">
              {/* Comparison */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><TrendingDown size={15} style={{ color: "var(--green)" }} /> Route Comparison</div>
                  <span className="eco-badge"><Leaf size={10} /> EcoSync™</span>
                </div>

                <ComparisonBar label="Fuel Consumption" standard={selected.standard.fuel} eco={selected.ecoSync.fuel} unit="L" color="var(--green)" />
                <ComparisonBar label="Carbon Emissions" standard={selected.standard.carbon} eco={selected.ecoSync.carbon} unit=" kg CO₂" color="var(--emerald)" />
                <ComparisonBar label="Shipping Cost" standard={selected.standard.cost} eco={selected.ecoSync.cost} unit=" ₹" color="var(--cyan)" />

                <div className="divider" />

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[
                    { label: "Extra Distance", val: `+${selected.ecoSync.distance - selected.standard.distance} km`, color: "var(--text-muted)" },
                    { label: "Extra Time", val: `+${selected.ecoSync.time - selected.standard.time}h`, color: "var(--text-muted)" },
                    { label: "Fuel Saved", val: `${selected.ecoSync.savings?.fuel}L`, color: "var(--green)" },
                    { label: "CO₂ Reduced", val: `${selected.ecoSync.savings?.carbon} kg`, color: "var(--emerald)" },
                  ].map((s, i) => (
                    <div key={i} style={{ padding: "10px 12px", background: "rgba(255,255,255,0.02)", borderRadius: 8, border: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 4 }}>{s.label}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.val}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Load Optimization */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title"><Package size={15} style={{ color: "var(--blue)" }} /> Load Optimization</div>
                </div>

                <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: 14, border: "1px solid var(--border)", marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 6 }}>Current Distribution</div>
                  <div style={{ fontSize: 13, color: "var(--amber)", fontWeight: 500 }}>{selected.loadOptimization?.current}</div>
                </div>

                <div style={{ background: "rgba(16,185,129,0.05)", borderRadius: 10, padding: 14, border: "1px solid rgba(16,185,129,0.2)", marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "var(--green)", marginBottom: 6, fontWeight: 700 }}>
                    <CheckCircle size={11} style={{ display: "inline", marginRight: 4 }} />
                    AI Recommended
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 500 }}>{selected.loadOptimization?.recommended}</div>
                  <div style={{ fontSize: 12, color: "var(--green)", marginTop: 6, fontWeight: 700 }}>Efficiency: {selected.loadOptimization?.efficiency}</div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8 }}>Waypoints</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {selected.waypoints?.map((wp, i) => (
                      <span key={i} style={{
                        padding: "3px 10px", borderRadius: 20, fontSize: 11,
                        background: "rgba(6,182,212,0.1)", color: "var(--cyan)",
                        border: "1px solid rgba(6,182,212,0.2)", fontWeight: 500
                      }}>{wp}</span>
                    ))}
                  </div>
                </div>

                <div style={{ padding: "12px 14px", background: "rgba(6,182,212,0.05)", borderRadius: 10, border: "1px solid rgba(6,182,212,0.15)" }}>
                  <div style={{ fontSize: 11, color: "var(--cyan)", fontWeight: 700, marginBottom: 4 }}>📡 Earth Engine Data Source</div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>USGS SRTM 1 Arc-Second Global Elevation Dataset · Real-time terrain intelligence</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "terrain" && (
          <motion.div key="terrain" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            <div className="card">
              <div className="card-header">
                <div className="card-title"><Mountain size={15} style={{ color: "var(--amber)" }} /> Elevation & Grade Profile — {selected.origin} → {selected.destination}</div>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Source: Google Earth Engine · SRTM</span>
              </div>

              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={gradeData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="elevGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="km" tick={{ fill: "var(--text-muted)", fontSize: 10 }} tickFormatter={v => `${v}km`} />
                  <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: "var(--text-muted)" }} />
                  <Area type="monotone" dataKey="elevation" name="Elevation (m)" stroke="#f59e0b" fill="url(#elevGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="fuelRate" name="Fuel Multiplier" stroke="#ef4444" fill="url(#fuelGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>

              <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                {gradeData.filter((_, i) => i % 2 === 0).slice(0, 6).map((seg, i) => {
                  const gClass = Math.abs(seg.grade) > 4 ? "steep" : Math.abs(seg.grade) > 2 ? "moderate" : Math.abs(seg.grade) > 0.5 ? "gentle" : "flat";
                  return (
                    <div key={i} className="terrain-segment">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                        <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>km {seg.km}</span>
                        <span className={`grade-indicator ${gClass}`}>{seg.grade > 0 ? "+" : ""}{seg.grade}%</span>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                        Elev: {seg.elevation}m · Fuel ×{seg.fuelRate}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "ai-analysis" && (
          <motion.div key="ai" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            {!aiAnalysis && !loadingAI && (
              <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>
                <Leaf size={40} style={{ color: "var(--green)", marginBottom: 12 }} />
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Run Gemini AI Analysis</div>
                <div style={{ fontSize: 13, marginBottom: 20 }}>Get terrain-aware fuel predictions and eco-routing recommendations</div>
                <button className="btn btn-eco" onClick={runAIAnalysis}>
                  <Leaf size={14} /> Start Analysis
                </button>
              </div>
            )}

            {loadingAI && (
              <div style={{ textAlign: "center", padding: 60 }}>
                <span className="loading-spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
                <div style={{ marginTop: 14, color: "var(--text-muted)", fontSize: 13 }}>Gemini analyzing terrain + vehicle data...</div>
              </div>
            )}

            {aiAnalysis && (
              <div className="grid-2">
                <div className="card">
                  <div className="card-header">
                    <div className="card-title"><Leaf size={14} style={{ color: "var(--green)" }} /> EcoSync AI Results</div>
                    <div style={{
                      width: 40, height: 40, borderRadius: "50%",
                      background: `${ECO_RATING_COLORS[aiAnalysis.eco_rating] || "var(--green)"}20`,
                      border: `2px solid ${ECO_RATING_COLORS[aiAnalysis.eco_rating] || "var(--green)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 14, fontWeight: 800, color: ECO_RATING_COLORS[aiAnalysis.eco_rating]
                    }}>
                      {aiAnalysis.eco_rating}
                    </div>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <ComparisonBar
                      label="Fuel Consumption"
                      standard={aiAnalysis.fuel_prediction?.standard_route_liters}
                      eco={aiAnalysis.fuel_prediction?.eco_route_liters}
                      unit="L"
                    />
                    <ComparisonBar
                      label="CO₂ Emissions"
                      standard={aiAnalysis.carbon_analysis?.standard_kg_co2}
                      eco={aiAnalysis.carbon_analysis?.eco_kg_co2}
                      unit=" kg"
                    />
                  </div>

                  <div className="gemini-insight">
                    <div className="gemini-header"><Leaf size={11} /> Gemini Reasoning</div>
                    <div className="gemini-text">{aiAnalysis.gemini_reasoning}</div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <div className="card-title"><Mountain size={14} style={{ color: "var(--amber)" }} /> Terrain Analysis</div>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 11, color: "var(--red)", fontWeight: 700, marginBottom: 6 }}>⚠️ Critical Grades</div>
                    {aiAnalysis.terrain_analysis?.critical_grades?.map((g, i) => (
                      <div key={i} style={{ fontSize: 12, color: "var(--text-secondary)", padding: "4px 0", borderBottom: "1px solid var(--border)" }}>{g}</div>
                    ))}
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 11, color: "var(--green)", fontWeight: 700, marginBottom: 6 }}>✅ Recovery Zones</div>
                    {aiAnalysis.terrain_analysis?.recovery_zones?.map((z, i) => (
                      <div key={i} style={{ fontSize: 12, color: "var(--text-secondary)", padding: "4px 0", borderBottom: "1px solid var(--border)" }}>{z}</div>
                    ))}
                  </div>

                  <div style={{ background: "rgba(6,182,212,0.05)", borderRadius: 8, padding: 12, border: "1px solid rgba(6,182,212,0.15)" }}>
                    <div style={{ fontSize: 11, color: "var(--cyan)", fontWeight: 700, marginBottom: 4 }}>🚛 Speed Profile</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{aiAnalysis.speed_profile}</div>
                  </div>

                  <div style={{ marginTop: 12, background: "rgba(16,185,129,0.05)", borderRadius: 8, padding: 12, border: "1px solid rgba(16,185,129,0.2)" }}>
                    <div style={{ fontSize: 11, color: "var(--green)", fontWeight: 700, marginBottom: 4 }}>📦 Load Optimization</div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 4 }}>{aiAnalysis.load_optimization?.recommended_redistribution}</div>
                    <div style={{ fontSize: 12, color: "var(--green)", fontWeight: 600 }}>{aiAnalysis.load_optimization?.estimated_efficiency_gain}</div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
