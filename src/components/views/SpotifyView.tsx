// @ts-ignore
import React, { useState } from "react";

export function SpotifyView() {
  const [spotifyConnected, setSpotifyConnected] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [authStatus, setAuthStatus] = useState("Niet gekoppeld (OAuth vereist)");

  const handleOAuthConnect = () => {
    if (spotifyConnected) {
      setSpotifyConnected(false);
      setAuthStatus("Ontkoppeld");
    } else {
      setAuthStatus("Spotify OAuth autorisatie starten...");
      setTimeout(() => {
        setSpotifyConnected(true);
        setAuthStatus("Verbonden (OAuth Access Token actief)");
      }, 900);
    }
  };

  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Spotify OAuth Koppeling & Miniplayer</h2>
          <p>Beheer achtergrondmuziek, afspeellijsten en live track-weergave via de officiële Spotify API.</p>
        </div>
        <button
          type="button"
          className={`cockpit-btn ${spotifyConnected ? "danger" : "primary"}`}
          onClick={handleOAuthConnect}
        >
          {spotifyConnected ? "Ontkoppel Spotify" : "Koppel Spotify via OAuth"}
        </button>
      </div>

      <div className="dashboard-grid single-col">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Huidige Afspeelserver & Miniplayer</h3>
            <span className={`badge ${spotifyConnected ? "success" : "warning"}`}>
              {authStatus}
            </span>
          </div>

          <div className="spotify-player-box">
            <div className="album-art-placeholder">
              <span>🎵</span>
            </div>
            <div className="track-info">
              <h4>{spotifyConnected ? "No Role Modelz" : "Geen actieve track"}</h4>
              <p>{spotifyConnected ? "J. Cole • 2014 Forest Hills Drive (Premium Device Active)" : "Verbind Spotify om af te spelen en metadata op te halen"}</p>
              <div className="playback-progress-bar">
                <div className="progress-fill" style={{ width: spotifyConnected ? "42%" : "0%" }} />
              </div>
            </div>
            <div className="player-controls">
              <button type="button" className="ctrl-btn" disabled={!spotifyConnected}>⏮</button>
              <button
                type="button"
                className="ctrl-btn primary"
                onClick={() => setIsPlaying(!isPlaying)}
                disabled={!spotifyConnected}
              >
                {isPlaying ? "⏸" : "▶"}
              </button>
              <button type="button" className="ctrl-btn" disabled={!spotifyConnected}>⏭</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
