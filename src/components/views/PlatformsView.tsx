
// @ts-ignore
import React from "react";
import { TwitchIcon } from "../../platforms/twitch/TwitchIcon";
import { YouTubeIcon } from "../../platforms/youtube/YouTubeIcon";
import { TikTokIcon } from "../../platforms/tiktok/TikTokIcon";
import { KickIcon } from "../../platforms/kick/KickIcon";

type PlatformsViewProps = any;

export function PlatformsView({
  twitchConnected,
  youtubeConnected,
  tiktokConnected,
  kickConnected,
  twitchEventSubStatus,
}: PlatformsViewProps) {
  const platforms = [
    {
      name: "Twitch",
      connected: twitchConnected,
      status: twitchConnected ? "Verbonden (EventSub + TMI)" : "Niet verbonden",
      chat: twitchConnected ? "Actief" : "Offline",
      events: twitchEventSubStatus?.status || "online",
      color: "#9146ff",
      icon: <TwitchIcon />,
    },
    {
      name: "YouTube LIVE",
      connected: youtubeConnected,
      status: youtubeConnected ? "Verbonden (OAuth Active)" : "Niet verbonden",
      chat: youtubeConnected ? "Actief" : "Offline",
      events: youtubeConnected ? "Actief" : "Inactief",
      color: "#ff0000",
      icon: <YouTubeIcon />,
    },
    {
      name: "TikTok LIVE",
      connected: tiktokConnected,
      status: tiktokConnected ? "Verbonden (Sidecar Active)" : "Wachten / Offline",
      chat: tiktokConnected ? "Actief" : "Offline",
      events: tiktokConnected ? "Actief" : "Inactief",
      color: "#fe2c55",
      icon: <TikTokIcon />,
    },
    {
      name: "Kick LIVE",
      connected: kickConnected,
      status: "Nog niet ondersteund (Placeholder)",
      chat: "Niet beschikbaar",
      events: "Niet beschikbaar",
      color: "#53fc18",
      icon: <KickIcon />,
    },
  ];

  return (
    <div className="cockpit-view-container scrollable platforms-view">
      <div className="cockpit-header-row">
        <div>
          <h2>Platforms → Status & Gezondheid</h2>
          <p>
            Overzicht van verbindingsstatus, chatbeschikbaarheid en LIVE-events
            per platform.
          </p>
        </div>
      </div>

      <div className="platforms-grid-stack platforms-compact-grid">
        {platforms.map((p) => (
          <div
            key={p.name}
            className={`platform-status-card ${p.connected ? "online" : "offline"}`}
          >
            <div className="card-top">
              <div
                className="platform-icon-wrap"
                style={{ color: p.color }}
              >
                {p.icon}
              </div>

              <div className="platform-info">
                <h4>{p.name}</h4>
                <span
                  className={`status-text ${p.connected ? "online" : "offline"}`}
                >
                  {p.connected
                    ? "● Verbonden & Operationeel"
                    : "○ Offline / Niet Gekoppeld"}
                </span>
              </div>
            </div>

            <div className="obs-stats-box">
              <div className="stat-row">
                <span>Verbindingsstatus:</span>
                <strong>{p.status}</strong>
              </div>

              <div className="stat-row">
                <span>Chat Beschikbaarheid:</span>
                <strong>{p.chat}</strong>
              </div>

              <div className="stat-row">
                <span>LIVE Events:</span>
                <strong>{p.events}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
