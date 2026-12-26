
import { useEffect, useState } from "react";

import { TIKTOK_STATS_PREVIEW } from "./events/testLiveStats";
import { EventTestPanel } from "./events/EventTestPanel";
import { usePlatformEvents } from "./events/usePlatformEvents";

import AlertOverlay from "./alerts/AlertOverlay";
import { useAlerts } from "./alerts/useAlerts";

import "./App.css";

import { useChat } from "./chat/useChat";
import {
  startFrontendDiagnostics,
  updateDiagnosticSnapshot,
} from "./diagnostics";

import { useTikTok } from "./platforms/tiktok/useTikTok";
import { useTwitch } from "./platforms/twitch/useTwitch";
import { useYouTube } from "./platforms/youtube/useYouTube";
import { useKick } from "./platforms/kick/useKick";

import { UpdatePopup } from "./updater/UpdatePopup";
import { useUpdater } from "./updater/useUpdater";

import { SidebarNav } from "./components/SidebarNav";
import { Topbar } from "./components/Topbar";

import { DashboardView } from "./components/views/DashboardView";
import { PlatformsView } from "./components/views/PlatformsView";
import { ObsStudioView } from "./components/views/ObsStudioView";
import { SpotifyView } from "./components/views/SpotifyView";
import { StatisticsView } from "./components/views/StatisticsView";
import { ModerationView } from "./components/views/ModerationView";
import { SettingsView } from "./components/views/SettingsView";

function App() {
  useEffect(() => startFrontendDiagnostics(), []);

  const alerts = useAlerts();
  const chat = useChat();

  const twitch = useTwitch({
    setMessages: chat.setMessages,
    chatUserProfilesRef: chat.chatUserProfilesRef,
  });

  const youtube = useYouTube({
    setMessages: chat.setMessages,
  });

  const events = usePlatformEvents({
    pushAlert: alerts.pushAlert,
    setMessages: chat.setMessages,
    onStatsEvent: (event) => {
      twitch.recordPlatformEvent(event);
      youtube.recordPlatformEvent(event);
    },
  });

  const tiktok = useTikTok({
    receiveEvent: events.receiveEvent,
    setMessages: chat.setMessages,
  });

  const kick = useKick();
  const updater = useUpdater();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [statsPreviewEnabled, setStatsPreviewEnabled] = useState(false);

  const statsPreviewActive =
    import.meta.env.DEV && statsPreviewEnabled;

  useEffect(() => {
    updateDiagnosticSnapshot({
      twitchConnected: twitch.twitchConnected,
      twitchViewerCount: twitch.twitchViewerCount,

      youtubeConnected: youtube.youtubeConnected,
      youtubeViewerCount: youtube.youtubeViewerCount,

      tiktokConnected: tiktok.tiktokConnected,
      tiktokViewerCount: tiktok.tiktokViewerCount,

      youtubeChatStatus: youtube.youtubeConnected
        ? "connected"
        : "disconnected",

      twitchEventSubStatus: twitch.twitchEventSubStatus.status,

      tiktokSidecarRunning:
        tiktok.tiktokChildRef.current !== null,
    });
  }, [
    twitch.twitchConnected,
    twitch.twitchViewerCount,
    twitch.twitchEventSubStatus.status,
    youtube.youtubeConnected,
    youtube.youtubeViewerCount,
    tiktok.tiktokConnected,
    tiktok.tiktokViewerCount,
  ]);

  return (
    <main className="app-shell">
      <AlertOverlay event={alerts.activeAlert} />

      {updater.updatePopupOpen && updater.updateVersion && (
        <UpdatePopup {...updater} />
      )}

      <Topbar
        {...twitch}
        {...youtube}
        {...tiktok}
        {...updater}
        {...(statsPreviewActive
          ? {
              tiktokLiveStats: TIKTOK_STATS_PREVIEW,
              tiktokConnected: true,
              tiktokViewerCount:
                TIKTOK_STATS_PREVIEW.currentViewers,
            }
          : {})}
        statsPreviewActive={statsPreviewActive}
        onResetStatsPreview={() => setStatsPreviewEnabled(false)}
        settingsActive={activeTab === "settings"}
        onOpenSettings={() => setActiveTab("settings")}
      />

      <div className="cockpit-layout">
        <SidebarNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <div className="main-cockpit-content">
          {activeTab === "dashboard" && (
            <DashboardView
              {...chat}
              {...twitch}
              {...youtube}
              {...tiktok}
              alertHistory={alerts.alertHistory}
              tiktokJoins={events.tiktokJoins}
            />
          )}

          {activeTab === "platforms" && (
            <PlatformsView
              {...twitch}
              {...youtube}
              {...tiktok}
              {...kick}
            />
          )}

          {activeTab === "obs" && <ObsStudioView />}

          {activeTab === "spotify" && <SpotifyView />}

          {activeTab === "stats" && (
            <StatisticsView
              twitchViewerCount={twitch.twitchViewerCount}
              youtubeViewerCount={youtube.youtubeViewerCount}
              tiktokViewerCount={tiktok.tiktokViewerCount}
              twitchLiveStats={twitch.twitchLiveStats}
              youtubeLiveStats={youtube.youtubeLiveStats}
              twitchEventSubStatus={twitch.twitchEventSubStatus.status}
            />
          )}

          {activeTab === "moderation" && <ModerationView />}

          {activeTab === "settings" && (
            <SettingsView
              {...twitch}
              {...youtube}
              {...tiktok}
              {...kick}
            >
              <EventTestPanel
                {...events}
                statsPreviewActive={statsPreviewActive}
                onEnableStatsPreview={() => {
                  if (import.meta.env.DEV) {
                    setStatsPreviewEnabled(true);
                  }
                }}
                onResetStatsPreview={() =>
                  setStatsPreviewEnabled(false)
                }
              />
            </SettingsView>
          )}
        </div>
      </div>
    </main>
  );
}

export default App;
