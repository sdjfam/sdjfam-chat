
import { invoke } from "@tauri-apps/api/core";
import type { UnlistenFn } from "@tauri-apps/api/event";
import { listen } from "@tauri-apps/api/event";
import type * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  diagnosticError,
  diagnosticLog,
  incrementDiagnosticCounter,
  recordChatMessage,
  recordConnectionState,
  recordDiagnosticEvent,
  recordViewerCount,
} from "../../diagnostics";

import { usePlatformLiveStats } from "../../stats/usePlatformLiveStats";
import type { PlatformStatsEvent } from "../../stats/types";
import type { ChatMessage } from "../../types/chat";
import type { SdjfamEvent } from "../../types/events";
import { formatRemainingTime } from "../../utils/formatRemainingTime";
import { normalizeViewerCount } from "../../utils/normalizeViewerCount";

import type {
  YouTubeAuthStatus,
  YouTubeAutoConnectResult,
  YouTubeGrpcChatMessage,
  YouTubeGrpcStatus,
  YouTubeLoginResult,
  YouTubeViewerResult,
} from "./types";

type YouTubeOptions = {
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
};

function metadataObject(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }

  return value as Record<string, unknown>;
}

export function youtubeRetryDelay(attempts: number) {
  return Math.min(60000 * 2 ** Math.max(0, attempts - 1), 900000);
}

export function useYouTube({ setMessages }: YouTubeOptions) {
  const {
    stats: youtubeLiveStats,
    recordStats,
  } = usePlatformLiveStats("youtube");

  const youtubeStatsSessionRef = useRef<string | null>(null);

  const [youtubeConnected, setYoutubeConnected] = useState(false);
  const [youtubeStatus, setYoutubeStatus] = useState(
    "YouTube nog niet gekoppeld"
  );

  const [youtubeLiveChatId, setYoutubeLiveChatId] = useState<string | null>(
    null
  );

  const [youtubeVideoId, setYoutubeVideoId] = useState<string | null>(null);
  const [youtubeTitle, setYoutubeTitle] = useState<string | null>(null);
  const [youtubeViewerCount, setYoutubeViewerCount] = useState<number | null>(
    null
  );
  const [youtubeViewerLive, setYoutubeViewerLive] = useState(false);

  const endedChatIdsRef = useRef(
    new Map<string, { retryAt: number; attempts: number }>()
  );
  const connectedAtRef = useRef<number | null>(null);
  const messageChatIdRef = useRef<string | null>(null);
  const activeChatIdRef = useRef<string | null>(null);

  activeChatIdRef.current = youtubeLiveChatId;

  const youtubeMessageIdsRef = useRef<Set<string>>(new Set());

  const [oauthLoading, setOauthLoading] = useState(false);
  const [autoConnectLoading, setAutoConnectLoading] = useState(true);
  const [oauthStatus, setOauthStatus] = useState("");
  const [authStatus, setAuthStatus] = useState<YouTubeAuthStatus | null>(null);

  const youtubePlatformActive = youtubeConnected || youtubeViewerLive;

  const startStatsSession = useCallback(
    (videoId: string) => {
      if (!videoId) return;

      if (youtubeStatsSessionRef.current === videoId) return;

      if (youtubeStatsSessionRef.current !== null) {
        const previousSession = youtubeStatsSessionRef.current;

        recordStats({
          kind: "session",
          status: "ended",
          sessionId: previousSession,
          at: Date.now(),
        });
      }

      youtubeStatsSessionRef.current = videoId;

      recordStats({
        kind: "session",
        status: "connected",
        sessionId: videoId,
        at: Date.now(),
      });
    },
    [recordStats]
  );

  const endStatsSession = useCallback(() => {
    const sessionId = youtubeStatsSessionRef.current;

    if (sessionId === null) return;

    recordStats({
      kind: "session",
      status: "ended",
      sessionId,
      at: Date.now(),
    });

    youtubeStatsSessionRef.current = null;
  }, [recordStats]);

  const recordPlatformEvent = useCallback(
    (event: SdjfamEvent) => {
      if (event.platform !== "youtube") return;

      const sessionId = youtubeStatsSessionRef.current;

      if (sessionId === null) return;

      const rawType = (event.raw_event_type || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

      const normalizedType = event.event_type
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

      const metadata = metadataObject(event.metadata);
      const at = Date.now();

      const base = {
        sessionId,
        at,
        id: event.id,
      };

      // Super Chats and Super Stickers.
      if (
        rawType.includes("superchatevent") ||
        rawType.includes("superstickerevent") ||
        normalizedType === "superchat"
      ) {
        const amount =
          typeof event.amount?.value === "number" &&
          Number.isFinite(event.amount.value)
            ? event.amount.value
            : null;

        const currency =
          typeof event.amount?.currency === "string"
            ? event.amount.currency.toUpperCase()
            : null;

        const statsEvent: PlatformStatsEvent = {
          ...base,
          kind: "super_chat",
          amount,
          currency,
        };

        recordStats(statsEvent);
        return;
      }

      // Membership gifts sent by a viewer.
      if (
        rawType.includes("membershipgiftingevent") ||
        normalizedType === "giftsubscription"
      ) {
        const total =
          typeof metadata.total === "number" &&
          Number.isSafeInteger(metadata.total) &&
          metadata.total >= 0
            ? Math.max(0, Math.floor(metadata.total))
            : 1;

        if (total > 0) {
          recordStats({
            ...base,
            kind: "membership_gifts",
            count: total,
          });
        }

        return;
      }

      // New members, milestone messages and received gift memberships.
      if (
        rawType.includes("newsponsorevent") ||
        rawType.includes("membermilestonechatevent") ||
        rawType.includes("giftmembershipreceivedevent") ||
        normalizedType === "memberjoin"
      ) {
        recordStats({
          ...base,
          kind: "member_join",
        });
      }
    },
    [recordStats]
  );

  const refreshAuthStatus = useCallback(async () => {
    try {
      const result = await invoke<YouTubeAuthStatus>("youtube_auth_status");

      setAuthStatus(result);

      recordDiagnosticEvent("youtube", "auth", {
        connected: result.connected,
        expired: result.expired,
        needs_relogin: result.needs_relogin,
      });
    } catch (error) {
      console.error("YouTube auth status error:", error);

      setAuthStatus(null);
      diagnosticError("YOUTUBE_AUTH", error);
    }
  }, []);

  useEffect(() => {
    void refreshAuthStatus();

    const timer = window.setInterval(() => {
      void refreshAuthStatus();
    }, 60000);

    return () => {
      window.clearInterval(timer);
    };
  }, [refreshAuthStatus]);

  useEffect(() => {
    let cancelled = false;
    let discoveryRunning = false;

    async function autoConnectYouTube() {
      if (discoveryRunning || activeChatIdRef.current) return;

      discoveryRunning = true;

      try {
        setAutoConnectLoading(true);
        setYoutubeStatus("YouTube automatisch verbinden...");

        recordDiagnosticEvent("youtube", "connect", {
          method: "auto_connect_started",
        });

        const result = await invoke<YouTubeAutoConnectResult>(
          "youtube_auto_connect"
        );

        if (cancelled) return;

        if (result.needs_relogin) {
          setYoutubeConnected(false);
          setYoutubeViewerLive(false);
          setYoutubeLiveChatId(null);
          setYoutubeVideoId(null);
          setYoutubeTitle(null);

          setYoutubeStatus("Google opnieuw koppelen");
          setOauthStatus(result.message);

          recordDiagnosticEvent("youtube", "auth", {
            status: "needs_relogin",
          });

          endStatsSession();
          await refreshAuthStatus();
          return;
        }

        if (!result.discovery_available) {
          setYoutubeConnected(false);
          setYoutubeViewerLive(false);
          setYoutubeLiveChatId(null);
          setYoutubeVideoId(null);
          setYoutubeTitle(null);

          setYoutubeStatus(
            "YouTube livestream-detectie tijdelijk niet beschikbaar"
          );

          setOauthStatus(result.message);

          recordDiagnosticEvent("youtube", "status", {
            discovery_available: false,
          });

          return;
        }

        if (!result.live) {
          setYoutubeConnected(false);
          setYoutubeViewerLive(false);
          setYoutubeLiveChatId(null);
          setYoutubeVideoId(null);
          setYoutubeTitle(null);

          setYoutubeStatus("Geen actieve YouTube livestream");
          setOauthStatus(result.message);

          recordConnectionState(
            "youtube",
            false,
            "No active livestream"
          );

          endStatsSession();
          return;
        }

        setYoutubeViewerLive(true);

        if (!result.live_chat_id) {
          setYoutubeConnected(false);
          setYoutubeLiveChatId(null);
          setYoutubeVideoId(result.video_id);
          setYoutubeTitle(result.title);

          if (result.video_id) {
            startStatsSession(result.video_id);
          }

          setYoutubeStatus("YouTube live, maar livechat niet gevonden");
          setOauthStatus(
            "De actieve YouTube-stream heeft geen live chat."
          );

          recordDiagnosticEvent("youtube", "status", {
            live: true,
            live_chat: false,
          });

          return;
        }

        if (
          (endedChatIdsRef.current.get(result.live_chat_id)?.retryAt ?? 0) >
          Date.now()
        ) {
          setYoutubeStatus(
            "YouTube wacht op een nieuwe actieve livechat"
          );
          return;
        }

        setYoutubeLiveChatId(result.live_chat_id);
        setYoutubeVideoId(result.video_id);
        setYoutubeTitle(result.title);

        if (result.video_id) {
          startStatsSession(result.video_id);
        }

        setYoutubeStatus("YouTube livechat gevonden");

        setOauthStatus(
          result.title
            ? `${result.message} • ${result.title}`
            : result.message
        );

        recordDiagnosticEvent("youtube", "status", {
          live: true,
          live_chat: true,
        });

        await refreshAuthStatus();
      } catch (error) {
        if (cancelled) return;

        console.error("YouTube auto-connect error:", error);
        diagnosticError("YOUTUBE_AUTO_CONNECT", error);

        setYoutubeConnected(false);
        setYoutubeViewerLive(false);
        setYoutubeLiveChatId(null);

        const errorText = String(error);

        if (errorText.includes("quotaExceeded")) {
          setYoutubeStatus("YouTube quota bereikt");

          setOauthStatus(
            "YouTube API-quota is bereikt. Automatisch verbinden is gestopt."
          );
        } else {
          setYoutubeStatus("YouTube automatisch verbinden mislukt");
          setOauthStatus(`Auto-connect mislukt: ${errorText}`);
        }

        await refreshAuthStatus();
      } finally {
        discoveryRunning = false;

        if (!cancelled) {
          setAutoConnectLoading(false);
        }
      }
    }

    void autoConnectYouTube();

    const discoveryTimer = window.setInterval(() => {
      void autoConnectYouTube();
    }, 60000);

    return () => {
      window.clearInterval(discoveryTimer);
      cancelled = true;
    };
  }, [endStatsSession, refreshAuthStatus, startStatsSession]);

  useEffect(() => {
    if (!youtubeVideoId) {
      setYoutubeViewerCount(null);
      setYoutubeViewerLive(false);
      endStatsSession();
      return;
    }

    let cancelled = false;

    async function refreshYouTubeViewerCount() {
      try {
        const result = await invoke<YouTubeViewerResult>(
          "youtube_viewer_count",
          {
            videoId: youtubeVideoId,
          }
        );

        if (cancelled) return;

        setYoutubeViewerLive(result.live);

        const viewerCount = result.live
          ? normalizeViewerCount(result.viewer_count)
          : null;

        setYoutubeViewerCount(viewerCount);

        if (result.live && youtubeVideoId) {
          startStatsSession(youtubeVideoId);

          if (viewerCount !== null) {
            recordViewerCount("youtube", viewerCount);

            recordStats({
              kind: "viewers",
              sessionId: youtubeVideoId,
              count: viewerCount,
              at: Date.now(),
            });
          }
        } else {
          setYoutubeConnected(false);
          setYoutubeStatus("YouTube livestream offline");

          recordConnectionState(
            "youtube",
            false,
            "Livestream offline"
          );

          endStatsSession();
        }
      } catch (error) {
        if (cancelled) return;

        console.warn(
          "YouTube viewer count niet beschikbaar:",
          error
        );

        setYoutubeViewerCount(null);
        diagnosticError("YOUTUBE_VIEWERS", error);
      }
    }

    void refreshYouTubeViewerCount();

    const timer = window.setInterval(() => {
      void refreshYouTubeViewerCount();
    }, 30000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [
    youtubeVideoId,
    startStatsSession,
    endStatsSession,
    recordStats,
  ]);

  useEffect(() => {
    if (!youtubeLiveChatId) {
      setYoutubeConnected(false);
      return;
    }

    let cancelled = false;

    let unlistenMessage: UnlistenFn | null = null;
    let unlistenStatus: UnlistenFn | null = null;
    let unlistenError: UnlistenFn | null = null;

    if (messageChatIdRef.current !== youtubeLiveChatId) {
      youtubeMessageIdsRef.current.clear();
      messageChatIdRef.current = youtubeLiveChatId;
    }

    async function startYouTubeGrpcChat(liveChatId: string) {
      try {
        diagnosticLog(
          "YOUTUBE_GRPC",
          "Starting YouTube chat stream"
        );

        unlistenMessage = await listen<YouTubeGrpcChatMessage>(
          "youtube-chat-message",
          (event) => {
            if (cancelled) return;

            const chat = event.payload;

            setYoutubeConnected(true);
            setYoutubeViewerLive(true);
            setYoutubeStatus("YouTube verbonden");

            if (youtubeMessageIdsRef.current.has(chat.id)) return;

            youtubeMessageIdsRef.current.add(chat.id);

            if (!chat.message || !chat.message.trim()) return;

            recordChatMessage("youtube");

            const sessionId = youtubeStatsSessionRef.current;

            if (sessionId !== null) {
              recordStats({
                kind: "chat",
                sessionId,
                at: Date.now(),
                id: chat.id,
              });
            }

            setMessages((current) => [
              ...current,
              {
                id: chat.id,
                platform: "youtube",
                username: chat.author || "Unknown",
                message: chat.message,
              },
            ]);
          }
        );

        if (cancelled) {
          unlistenMessage();
          unlistenMessage = null;
          return;
        }

        unlistenStatus = await listen<YouTubeGrpcStatus>(
          "youtube-chat-status",
          (event) => {
            if (cancelled) return;

            const status = event.payload;

            recordDiagnosticEvent("youtube", "status", {
              chat_status: status.status,
              connected: status.connected,
            });

            switch (status.status) {
              case "connected":
                connectedAtRef.current = Date.now();

                setYoutubeConnected(true);
                setYoutubeViewerLive(true);
                setYoutubeStatus("YouTube verbonden");

                recordConnectionState(
                  "youtube",
                  true,
                  "gRPC chat connected"
                );
                break;

              case "stream_ended": {
                const previous = endedChatIdsRef.current.get(liveChatId);

                const stable =
                  connectedAtRef.current !== null &&
                  Date.now() - connectedAtRef.current >= 60000;

                const attempts = stable
                  ? 1
                  : Math.min((previous?.attempts ?? 0) + 1, 5);

                endedChatIdsRef.current.set(liveChatId, {
                  attempts,
                  retryAt: Date.now() + youtubeRetryDelay(attempts),
                });

                setYoutubeLiveChatId(null);
                setYoutubeViewerLive(false);
                setYoutubeViewerCount(null);
                setYoutubeConnected(false);

                setYoutubeStatus(
                  "YouTube wacht op een nieuwe actieve livechat"
                );

                recordConnectionState(
                  "youtube",
                  false,
                  "gRPC stream ended normally"
                );

                endStatsSession();
                break;
              }

              case "reconnecting":
                setYoutubeConnected(false);
                setYoutubeStatus(
                  "YouTube livechat opnieuw verbinden..."
                );

                incrementDiagnosticCounter("youtube_reconnects");

                recordDiagnosticEvent("youtube", "reconnect", {
                  source: "grpc_chat",
                });
                break;

              case "offline":
                endedChatIdsRef.current.set(liveChatId, {
                  attempts: 5,
                  retryAt: Infinity,
                });

                setYoutubeLiveChatId(null);
                setYoutubeConnected(false);
                setYoutubeViewerLive(false);

                setYoutubeStatus("YouTube livestream offline");

                incrementDiagnosticCounter("youtube_disconnects");
                endStatsSession();
                break;

              case "stopped":
                setYoutubeConnected(false);
                setYoutubeStatus("YouTube chatstream gestopt");
                break;

              case "error":
                setYoutubeConnected(false);
                setYoutubeStatus("YouTube chat fout");
                break;

              default:
                setYoutubeConnected(status.connected);

                if (status.connected) {
                  setYoutubeViewerLive(true);
                }

                setYoutubeStatus(status.message);
                break;
            }
          }
        );

        if (cancelled) {
          unlistenStatus();
          unlistenStatus = null;
          return;
        }

        unlistenError = await listen<string>(
          "youtube-chat-error",
          (event) => {
            if (cancelled) return;

            const errorText = String(event.payload);

            console.error("YouTube gRPC error:", errorText);
            diagnosticError("YOUTUBE_GRPC", errorText);

            setYoutubeConnected(false);

            if (
              errorText.includes("ResourceExhausted") ||
              errorText.includes("RESOURCE_EXHAUSTED")
            ) {
              setYoutubeStatus("YouTube quota bereikt");

              setOauthStatus(
                "YouTube streamList meldt dat de beschikbare API-capaciteit is bereikt."
              );
            } else if (
              errorText.includes("Unauthenticated") ||
              errorText.includes("PermissionDenied")
            ) {
              setYoutubeStatus("YouTube autorisatie mislukt");

              setOauthStatus(
                "Google/YouTube autorisatie voor de chatstream is mislukt."
              );
            } else {
              setYoutubeStatus("YouTube chat verbinding mislukt");
              setOauthStatus(errorText);
            }
          }
        );

        if (cancelled) {
          unlistenError();
          unlistenError = null;
          return;
        }

        setYoutubeConnected(false);
        setYoutubeStatus("YouTube livechat verbinden...");

        const result = await invoke<string>(
          "youtube_start_chat_stream",
          {
            liveChatId,
          }
        );

        if (cancelled) return;

        console.log("YouTube gRPC:", result);

        // Start acceptance is not a connection; backend status is authoritative.
      } catch (error) {
        if (cancelled) return;

        console.error("YouTube gRPC start error:", error);
        diagnosticError("YOUTUBE_GRPC", error);

        setYoutubeConnected(false);
        setYoutubeStatus("YouTube chat verbinding mislukt");

        setOauthStatus(
          `YouTube streamList starten mislukt: ${String(error)}`
        );
      }
    }

    void startYouTubeGrpcChat(youtubeLiveChatId);

    return () => {
      cancelled = true;

      diagnosticLog(
        "YOUTUBE_GRPC",
        "Stopping YouTube chat stream"
      );

      setYoutubeConnected(false);

      void invoke<string>("youtube_stop_chat_stream").catch((error) => {
        console.error("YouTube gRPC stop error:", error);
        diagnosticError("YOUTUBE_GRPC", error);
      });

      if (unlistenMessage) unlistenMessage();
      if (unlistenStatus) unlistenStatus();
      if (unlistenError) unlistenError();
    };
  }, [youtubeLiveChatId, endStatsSession, recordStats, setMessages]);

  async function handleYouTubeLogin() {
    if (oauthLoading) return;

    try {
      setOauthLoading(true);

      setOauthStatus("Google login openen...");
      setYoutubeStatus("YouTube koppelen...");

      recordDiagnosticEvent("youtube", "auth", {
        action: "login_started",
      });

      const result = await invoke<YouTubeLoginResult>("youtube_login");

      setYoutubeLiveChatId(result.live_chat_id);
      setYoutubeVideoId(result.video_id);
      setYoutubeTitle(result.title);
      setYoutubeViewerLive(true);

      setOauthStatus(`${result.message} • ${result.title}`);
      setYoutubeStatus("YouTube livechat gevonden");

      recordDiagnosticEvent("youtube", "auth", {
        action: "login_success",
      });

      await refreshAuthStatus();
    } catch (error) {
      console.error("OAuth error:", error);
      diagnosticError("YOUTUBE_AUTH", error);

      setYoutubeConnected(false);
      setYoutubeViewerLive(false);
      setYoutubeLiveChatId(null);
      setYoutubeVideoId(null);

      setYoutubeStatus("YouTube niet verbonden");
      setOauthStatus(`OAuth mislukt: ${String(error)}`);

      endStatsSession();
      await refreshAuthStatus();
    } finally {
      setOauthLoading(false);
    }
  }

  useEffect(() => {
    return () => {
      endStatsSession();
    };
  }, [endStatsSession]);

  let googleLinkText = "Google niet gekoppeld";

  if (authStatus?.connected) {
    if (authStatus.expired) {
      googleLinkText = "Google koppeling verlopen";
    } else {
      googleLinkText = `Google koppeling: nog ${formatRemainingTime(
        authStatus.seconds_remaining
      )}`;
    }
  }

  return {
    youtubeConnected,
    youtubeStatus,
    youtubeVideoId,
    youtubeTitle,
    youtubeViewerCount,
    youtubeViewerLive,
    youtubeLiveStats,
    oauthLoading,
    autoConnectLoading,
    oauthStatus,
    authStatus,
    youtubePlatformActive,
    handleYouTubeLogin,
    googleLinkText,
    recordPlatformEvent,
  };
}
