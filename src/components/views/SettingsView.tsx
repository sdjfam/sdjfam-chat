// @ts-ignore
import React, { useState } from "react";
import { TwitchSettings } from "../../platforms/twitch/TwitchSettings";
import { YouTubeSettings } from "../../platforms/youtube/YouTubeSettings";
import { TikTokSettings } from "../../platforms/tiktok/TikTokSettings";
import { KickSettings } from "../../platforms/kick/KickSettings";

type SettingsViewProps = any;

export function SettingsView(props: SettingsViewProps) {
  const [activeSettingsTab, setActiveSettingsTab] = useState<"general" | "accounts">("general");

  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Instellingen & Platform Accounts</h2>
          <p>Beheer accountkoppelingen, OAuth autorisatie, API tokens en systeemvoorkeuren.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className={`cockpit-btn small ${activeSettingsTab === "general" ? "primary" : "secondary"}`}
            onClick={() => setActiveSettingsTab("general")}
          >
            ⚙️ Algemeen & Diagnostiek
          </button>
          <button
            type="button"
            className={`cockpit-btn small ${activeSettingsTab === "accounts" ? "primary" : "secondary"}`}
            onClick={() => setActiveSettingsTab("accounts")}
          >
            🌐 Platform Accounts
          </button>
        </div>
      </div>

      <div className="dashboard-grid single-col">
        {activeSettingsTab === "general" ? (
          <div className="dashboard-panel">
            <div className="panel-header">
              <h3>Systeeminstellingen, Diagnostiek & Event Testing</h3>
            </div>
            <div className="settings-embedded-content" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {props.children}
            </div>
          </div>
        ) : (
          <div className="platforms-grid-stack">
            <div className="dashboard-panel">
              <div className="panel-header">
                <h3>Gekoppelde Platform Accounts & Autorisatie</h3>
                <span className="badge success">Secure Token Storage</span>
              </div>
              <p style={{ color: "#8f96a6", fontSize: 13, lineHeight: 1.5, margin: "0 data 16px" }}>
                Hier beheer je alle actieve platformkoppelingen, OAuth tokens en kanaalconfiguraties voor Twitch, YouTube, TikTok en Kick.
              </p>
            </div>
            <TwitchSettings {...props} />
            <YouTubeSettings {...props} />
            <TikTokSettings {...props} />
            <KickSettings />
          </div>
        )}
      </div>
    </div>
  );
}
