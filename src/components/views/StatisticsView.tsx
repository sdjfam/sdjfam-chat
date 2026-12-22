// @ts-ignore
import React from "react";

type StatisticsViewProps = {
  twitchViewerCount: number | null;
  youtubeViewerCount: number | null;
  tiktokViewerCount: number | null;
};

export function StatisticsView({ twitchViewerCount, youtubeViewerCount, tiktokViewerCount }: StatisticsViewProps) {
  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Stream Statistieken & Kijkersanalyse</h2>
          <p>Gedetailleerde statistieken per platform en gecombineerde prestatiecijfers.</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Twitch Statistieken</h3>
          </div>
          <div className="obs-stats-box">
            <div className="stat-row">
              <span>Huidige Kijkers:</span>
              <strong>{twitchViewerCount !== null ? twitchViewerCount.toLocaleString() : "—"}</strong>
            </div>
            <div className="stat-row">
              <span>Chat Berichten (Sessie):</span>
              <strong>Actief</strong>
            </div>
            <div className="stat-row">
              <span>EventSub Status:</span>
              <strong style={{ color: "#38ef7d" }}>Verbonden</strong>
            </div>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>YouTube Statistieken</h3>
          </div>
          <div className="obs-stats-box">
            <div className="stat-row">
              <span>Huidige Kijkers:</span>
              <strong>{youtubeViewerCount !== null ? youtubeViewerCount.toLocaleString() : "—"}</strong>
            </div>
            <div className="stat-row">
              <span>Broadcast Status:</span>
              <strong>Gereed / Polling</strong>
            </div>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>TikTok Statistieken</h3>
          </div>
          <div className="obs-stats-box">
            <div className="stat-row">
              <span>Huidige Kijkers:</span>
              <strong>{tiktokViewerCount !== null ? tiktokViewerCount.toLocaleString() : "—"}</strong>
            </div>
            <div className="stat-row">
              <span>Gifts Ontvangen:</span>
              <span>Gemonitord via Sidecar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
