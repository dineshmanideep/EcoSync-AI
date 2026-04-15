import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Truck, Package, AlertTriangle, Leaf,
  Brain, TrendingUp, Map, Settings, Zap, Activity
} from "lucide-react";

const navItems = [
  { section: "Overview" },
  { icon: LayoutDashboard, label: "Dashboard",      path: "/",              badge: null },
  { icon: Activity,         label: "Live Monitor",   path: "/monitor",       badge: "LIVE" },
  { section: "Intelligence" },
  { icon: Brain,            label: "AI Predictions", path: "/predictions",   badge: null },
  { icon: AlertTriangle,    label: "Disruptions",    path: "/disruptions",   badge: null },
  { icon: Zap,              label: "Decision Engine",path: "/decisions",     badge: null },
  { section: "EcoSync™" },
  { icon: Leaf,             label: "Eco-Routing",    path: "/eco-routing",   badge: "NEW" },
  { icon: Map,              label: "Terrain Intel",  path: "/terrain",       badge: null },
  { section: "Operations" },
  { icon: Truck,            label: "Fleet",          path: "/fleet",         badge: null },
  { icon: Package,          label: "Shipments",      path: "/shipments",     badge: null },
  { icon: TrendingUp,       label: "Analytics",      path: "/analytics",     badge: null },
];

export default function Sidebar({ alertCount = 0 }) {
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">⚡</div>
        <div className="sidebar-logo-text">
          <h2>SupplyAI</h2>
          <span>Google AI Stack</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map((item, idx) => {
          if (item.section) {
            return <div key={idx} className="nav-section-label">{item.section}</div>;
          }

          const isDisruptions = item.path === "/disruptions";
          const badge = isDisruptions && alertCount > 0 ? alertCount : item.badge;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <item.icon size={17} className="nav-icon" />
              {item.label}
              {badge && (
                <span className="nav-badge" style={
                  badge === "LIVE" ? { background: "var(--green)" } :
                  badge === "NEW"  ? { background: "var(--purple)" } : {}
                }>
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-status">
          <div className="status-dot" />
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--green)" }}>All Systems Operational</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "JetBrains Mono, monospace" }}>
              {time.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
