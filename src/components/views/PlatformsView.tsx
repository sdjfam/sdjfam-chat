// @ts-ignore
import React from "react";
import { TwitchSettings } from "../../platforms/twitch/TwitchSettings";
import { YouTubeSettings } from "../../platforms/youtube/YouTubeSettings";
import { TikTokSettings } from "../../platforms/tiktok/TikTokSettings";
import { KickSettings } from "../../platforms/kick/KickSettings";

type PlatformsViewProps = any;

export function PlatformsView(props: PlatformsViewProps) {
  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Platform Beheer & Integraties</h2>
          <p>Beheer accountverbindingsstatus, API tokens en platformspecifieke instellingen.</p>
        </div>
      </div>

      <div className="platforms-grid-stack">
        <TwitchSettings {...props} />
        <YouTubeSettings {...props} />
        <TikTokSettings {...props} />
        <KickSettings />
      </div>
    </div>
  );
}
