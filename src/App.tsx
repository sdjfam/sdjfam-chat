
import { EventTestPanel } from "./events/EventTestPanel";
import { usePlatformEvents } from "./events/usePlatformEvents";
import { useEffect, useState } from "react";
import AlertOverlay from "./alerts/AlertOverlay";
import { useAlerts } from "./alerts/useAlerts";
import "./App.css";
import { useChat } from "./chat/useChat";
import { startFrontendDiagnostics, updateDiagnosticSnapshot } from "./diagnostics";
import { TikTokSettings } from "./platforms/tiktok/TikTokSettings";
import { useTikTok } from "./platforms/tiktok/useTikTok";
import { TwitchSettings } from "./platforms/twitch/TwitchSettings";
import { useTwitch } from "./platforms/twitch/useTwitch";
import { useYouTube } from "./platforms/youtube/useYouTube";
import { YouTubeSettings } from "./platforms/youtube/YouTubeSettings";
import { UpdatePopup } from "./updater/UpdatePopup";
import { useUpdater } from "./updater/useUpdater";
import { SidebarNav } from "./components/SidebarNav";
import { DashboardView } from "./components/views/DashboardView";
import { MultiChatView } from "./components/views/MultiChatView";
import { PlatformsView } from "./components/views/PlatformsView";
import { ObsStudioView } from "./components/views/ObsStudioView";
import { SpotifyView } from "./components/views/SpotifyView";
import { ActivityFeedView } from "./components/views/ActivityFeedView";
import { StatisticsView } from "./components/views/StatisticsView";
import { ModerationView } from "./components/views/ModerationView";
import { SettingsView } from "./components/views/SettingsView";
import { useKick } from "./platforms/kick/useKick";

function App() {
  useEffect(() => startFrontendDiagnostics(), []);

  const alerts = useAlerts();
  const chat = useChat();
  const events = usePlatformEvents({ pushAlert: alerts.pushAlert, setMessages: chat.setMessages });
  const twitch = useTwitch({
    setMessages: chat.setMessages,
    chatUserProfilesRef: chat.chatUserProfilesRef,
  });
  const youtube = useYouTube({ setMessages: chat.setMessages });
  const tiktok = useTikTok({
    receiveEvent: events.receiveEvent,
    setMessages: chat.setMessages,
  });
  const kick = useKick();
  const updater = useUpdater();
  const [activeTab, setActiveTab] = useState("dashboard");

  // Memory-only and dev-only stats preview
  const [statsPreviewEnabled, setStatsPreviewEnabled] = useState(false);
  const statsPreviewActive = import.meta.env.DEV && statsPreviewEnabled;

  useEffect(() => {
    updateDiagnosticSnapshot({
      twitchConnected: twitch.twitchConnected,
      twitchViewerCount: twitch.twitchViewerCount,
      youtubeConnected: youtube.youtubeConnected,
      youtubeViewerCount: youtube.youtubeViewerCount,
      tiktokConnected: tiktok.tiktokConnected,
      tiktokViewerCount: tiktok.tiktokViewerCount,
      youtubeChatStatus: youtube.youtubeConnected ? "connected" : "disconnected",
      twitchEventSubStatus: twitch.twitchEventSubStatus.status,
      tiktokSidecarRunning: tiktok.tiktokChildRef.current !== null,
    });
  }, [
    twitch.twitchConnected,
    twitch.twitchViewerCount,
    youtube.youtubeConnected,
    youtube.youtubeViewerCount,
    tiktok.tiktokConnected,
    tiktok.tiktokViewerCount,
    twitch.twitchEventSubStatus.status,
  ]);

  return (
    <main className="app-shell">
      <AlertOverlay event={alerts.activeAlert} />
      {updater.updatePopupOpen && updater.updateVersion && (
        <UpdatePopup {...updater} />
      )}

      <div className="cockpit-layout">
        <SidebarNav activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="main-cockpit-content">
          {activeTab === "dashboard" && (
            <DashboardView
              twitchConnected={twitch.twitchConnected}
              twitchViewerCount={twitch.twitchViewerCount}
              youtubeConnected={youtube.youtubeConnected}
              youtubeViewerCount={youtube.youtubeViewerCount}
              tiktokConnected={tiktok.tiktokConnected}
              tiktokViewerCount={tiktok.tiktokViewerCount}
              kickConnected={kick.kickConnected}
              kickViewerCount={kick.kickViewerCount}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "multichat" && (
            <MultiChatView
              {...chat}
              {...twitch}
              {...youtube}
              {...tiktok}
            />
          )}

          {activeTab === "platforms" && (
            <PlatformsView
              {...twitch}
              {...youtube}
              {...tiktok}
            />
          )}

          {activeTab === "obs" && <ObsStudioView />}

          {activeTab === "spotify" && <SpotifyView />}

          {activeTab === "activity" && (
            <ActivityFeedView
              alertHistory={alerts.alertHistory}
              tiktokJoins={events.tiktokJoins}
            />
          )}

          {activeTab === "stats" && (
            <StatisticsView
              twitchViewerCount={twitch.twitchViewerCount}
              youtubeViewerCount={youtube.youtubeViewerCount}
              tiktokViewerCount={tiktok.tiktokViewerCount}
            />
          )}

          {activeTab === "moderation" && <ModerationView />}

          {activeTab === "settings" && (
            <SettingsView>
              <EventTestPanel
                {...events}
                statsPreviewActive={statsPreviewActive}
                onEnableStatsPreview={() => {
                  if (import.meta.env.DEV) {
                    setStatsPreviewEnabled(true);
                  }
                }}
                onResetStatsPreview={() => setStatsPreviewEnabled(false)}
              />
              <TwitchSettings {...twitch} />
              <YouTubeSettings {...youtube} />
              <TikTokSettings {...tiktok} />
            </SettingsView>
          )}
        </div>
      </div>
    </main>
  );
}

export default App;
