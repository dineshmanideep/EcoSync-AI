import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

// Pages
import DashboardPage    from "./pages/DashboardPage";
import LiveMonitorPage  from "./pages/LiveMonitorPage";
import PredictionsPage  from "./pages/PredictionsPage";
import DisruptionsPage  from "./pages/DisruptionsPage";
import DecisionsPage    from "./pages/DecisionsPage";
import EcoRoutingPage   from "./pages/EcoRoutingPage";
import TerrainPage      from "./pages/TerrainPage";
import FleetPage        from "./pages/FleetPage";
import ShipmentsPage    from "./pages/ShipmentsPage";
import AnalyticsPage    from "./pages/AnalyticsPage";

export default function App() {
  const [alertCount, setAlertCount] = useState(0);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar alertCount={alertCount} />
        <div className="main-content">
          <Header alertCount={alertCount} />
          <main className="page-content">
            <Routes>
              <Route path="/"              element={<DashboardPage   onAlertCount={setAlertCount} />} />
              <Route path="/monitor"       element={<LiveMonitorPage  onAlertCount={setAlertCount} />} />
              <Route path="/predictions"   element={<PredictionsPage />} />
              <Route path="/disruptions"   element={<DisruptionsPage  onAlertCount={setAlertCount} />} />
              <Route path="/decisions"     element={<DecisionsPage />} />
              <Route path="/eco-routing"   element={<EcoRoutingPage />} />
              <Route path="/terrain"       element={<TerrainPage />} />
              <Route path="/fleet"         element={<FleetPage />} />
              <Route path="/shipments"     element={<ShipmentsPage />} />
              <Route path="/analytics"     element={<AnalyticsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
