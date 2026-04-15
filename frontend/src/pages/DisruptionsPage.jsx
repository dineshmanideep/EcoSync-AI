import React from "react";
import AlertsPanel from "../components/AlertsPanel";
import GeminiChat from "../components/GeminiChat";

export default function DisruptionsPage({ onAlertCount }) {
  return (
    <div className="grid-1-2">
      <GeminiChat />
      <AlertsPanel onAlertCount={onAlertCount} />
    </div>
  );
}
