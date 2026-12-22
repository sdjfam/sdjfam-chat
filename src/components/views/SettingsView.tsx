import React from "react";

type SettingsViewProps = {
  children?: React.ReactNode;
};

export function SettingsView({ children }: SettingsViewProps) {
  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Instellingen & Geavanceerde Configuratie</h2>
          <p>Systeemvoorkeuren, diagnostiek, event testen en API authenticatie.</p>
        </div>
      </div>

      <div className="dashboard-grid single-col">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Systeeminstellingen & Platform Config</h3>
          </div>
          <div className="settings-embedded-content">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
