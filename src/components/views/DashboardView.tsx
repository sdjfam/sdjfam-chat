// @ts-ignore
import React from "react";
import { TwitchIcon } from "../../platforms/twitch/TwitchIcon";
import { YouTubeIcon } from "../../platforms/youtube/YouTubeIcon";
import { TikTokIcon } from "../../platforms/tiktok/TikTokIcon";
import { KickIcon } from "../../platforms/kick/KickIcon";

type DashboardViewProps = {
  twitchConnected: boolean;
  twitchViewerCount: number | null;
  youtubeConnected: boolean;
  youtubeViewerCount: number | null;
  tiktokConnected: boolean;
  tiktokViewerCount: number | null;
  kickConnected: boolean;
  kickViewerCount: number | null;
  setActiveTab: (tab: string) => void;
};

export function DashboardView({
  twitchConnected,
  twitchViewerCount,
  youtubeConnected,
  youtubeViewerCount,
  tiktokConnected,
  tiktokViewerCount,
  kickConnected,
  kickViewerCount,
  setActiveTab,
}: DashboardViewProps) {
  const totalViewers =
    (twitchConnected ? (twitchViewerCount || 0) : 0) +
    (youtubeConnected ? (youtubeViewerCount || 0) : 0) +
    (tiktokConnected ? (tiktokViewerCount || 0) : 0) +
    (kickConnected ? (kickViewerCount || 0) : 0);

  const platforms = [
    { name: "TikTok LIVE", connected: tiktokConnected, viewers: tiktokViewerCount, icon: <TikTokIcon />, color: "#fe2c55" },
    { name: "Twitch", connected: twitchConnected, viewers: twitchViewerCount, icon: <TwitchIcon />, color: "#9146ff" },
    { name: "YouTube LIVE", connected: youtubeConnected, viewers: youtubeViewerCount, icon: <YouTubeIcon />, color: "#ff0000" },
    { name: "Kick LIVE", connected: kickConnected, viewers: kickViewerCount, icon: <KickIcon />, color: "#53fc18" },
  ];

  return (
    <div className="cockpit-view-container">
      <div className="cockpit-header-row">
        <div>
          <h2>Stream Control Dashboard</h2>
          <p>Centraal overzicht van al je actieve livestreams, kijkers en status.</p>
        </div>
        <div className="total-viewers-badge">
          <span className="live-dot" />
          <span>Gecombineerde Kijkers:</span>
          <strong>{totalViewers.toLocaleString()}</strong>
        </div>
      </div>

      <div className="dashboard-grid">
        {platforms.map((p, idx) => (
          <div key={idx} className={`platform-status-card ${p.connected ? "online" : "offline"}`}>
            <div className="card-top">
              <div className="platform-icon-wrap" style={{ color: p.color }}>
                {p.icon}
              </div>
              <div className="platform-info">
                <h4>{p.name}</h4>
                <span className={`status-text ${p.connected ? "online" : "offline"}`}>
                  {p.connected ? "● Online & Verbonden" : "○ Offline / Niet Verbonden"}
                </span>
              </div>
            </div>
            <div className="card-bottom">
              <span className="label">Live Kijkers:</span>
              <strong>{p.connected && p.viewers !== null ? p.viewers.toLocaleString() : "—"}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-sections-split">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Centrale Streampreview & Quick Controls</h3>
            <button type="button" className="text-btn" onClick={() => setActiveTab("obs")}>OBS Beheren →</button>
          </div>
          <div className="preview-box">
            <div className="preview-placeholder">
              <span className="preview-icon">📺</span>
              <p>OBS Studio WebSocket Gekoppeld</p>
              <span>Geen actieve video preview stream ingesteld (CPU besparing actief).</span>
            </div>
          </div>
          <div className="quick-action-row">
            <button type="button" className="cockpit-btn primary" onClick={() => setActiveTab("obs")}>
              🎛️ Naar OBS Studio Panel
            </button>
            <button type="button" className="cockpit-btn secondary" onClick={() => setActiveTab("multichat")}>
              💬 Open Multi Chat
            </button>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Systeem & Verbindingsstatus</h3>
            <span className="badge success">Alles Stabiel</span>
          </div>
          <ul className="system-status-list">
            <li>
              <span>Tauri v2 Rust Core</span>
              <strong style={{ color: "#38ef7d" }}>Actief</strong>
            </li>
            <li>
              <span>TikTok Sidecar Process</span>
              <strong style={{ color: tiktokConnected ? "#38ef7d" : "#ffc107" }}>
                {tiktokConnected ? "Verbonden" : "Wachten / Offline"}
              </strong>
            </li>
            <li>
              <span>Twitch EventSub WebSocket</span>
              <strong style={{ color: twitchConnected ? "#38ef7d" : "#8f96a6" }}>
                {twitchConnected ? "Verbonden" : "Offline"}
              </strong>
            </li>
            <li>
              <span>YouTube Live API Poll</span>
              <strong style={{ color: youtubeConnected ? "#38ef7d" : "#8f96a6" }}>
                {youtubeConnected ? "Actief" : "Inactief"}
              </strong>
            </li>
            <li>
              <span>Spotify Miniplayer API</span>
              <strong style={{ color: "#38ef7d" }}>Gereed</strong>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
