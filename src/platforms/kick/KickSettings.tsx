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
        <span className="badge warning">Onderzoek & Placeholder</span>
      </div>
      <p style={{ color: "#8f96a6", fontSize: 13, lineHeight: 1.5, margin: "10px 0 16px" }}>
        Kick livestream- en chatintegratie wordt voorbereid. Volgens het technische ontwikkelplan is de officiële public API voor Kick nog in ontwikkeling of beperkt beschikbaar. Deze sectie toont de status en opties zodra stabiele API-toegang gegarandeerd is.
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" className="settings-action-btn" disabled style={{ opacity: 0.6, cursor: "not-allowed" }}>
          Koppel Kick Kanaal (Binnenkort)
        </button>
      </div>
    </div>
  );
}
