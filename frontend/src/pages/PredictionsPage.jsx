import React from "react";
import PredictionPanel from "../components/PredictionPanel";
import GeminiChat from "../components/GeminiChat";
import PerformanceChart from "../components/PerformanceChart";

export default function PredictionsPage() {
  return (
    <div>
      <div className="grid-2-1" style={{ marginBottom: 16 }}>
        <PredictionPanel />
        <GeminiChat />
      </div>
      <PerformanceChart />
    </div>
  );
}
