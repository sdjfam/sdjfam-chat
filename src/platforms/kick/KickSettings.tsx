// @ts-ignore
import React from "react";
import { KickIcon } from "./KickIcon";

export function KickSettings() {
  return (
    <div className="platform-settings-card">
      <div className="platform-settings-header">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <KickIcon />
          <h3>Kick Integratie</h3>
        </div>
        <span className="badge warning">Placeholder</span>
      </div>
      <p style={{ color: "#8f96a6", fontSize: 13, lineHeight: 1.5, margin: "10px 0 16px" }}>
        Kick livestream- en chatintegratie wordt voorbereid.
      </p>
    </div>
  );
}
