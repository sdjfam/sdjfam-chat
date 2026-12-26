
import type { Platform } from "../types/chat";

/** Serializable per-room observation, ready for a future history store. */
export type PlatformLiveStats = {
  schemaVersion: 1;
  platform: Platform;
  sessionId: string | null;
  connected: boolean;
  observedSince: number | null;
  updatedAt: number | null;
  endedAt: number | null;
  streamStartedAt: number | null;

  // Viewer statistics
  currentViewers: number | null;
  peakViewers: number | null;
  averageViewers: number | null;
  viewerObservedMs: number;
  viewerIntegral: number;
  lastViewerAt: number | null;

  // Shared engagement statistics
  totalLikes: number | null;
  followersObserved: number | null;
  chatMessagesObserved: number | null;

  // TikTok gifts and diamonds
  giftsObserved: number | null;
  diamondsObserved: number | null;
  diamondValuesComplete: boolean;

  // Twitch subscriptions and Bits
  subscriptionsObserved: number | null;
  giftSubscriptionsObserved: number | null;
  bitsObserved: number | null;
  raidsObserved: number | null;
  raidViewersObserved: number | null;

  // YouTube Super Chats and memberships
  superChatsObserved: number | null;
  superChatAmountObserved: number | null;
  superChatCurrency: string | null;
  superChatAmountsComplete: boolean;
  membershipGiftsObserved: number | null;
  membersJoinedObserved: number | null;

  // No revenue conversion without a documented estimation method.
  estimatedRevenue: {
    amount: number;
    currency: string;
    method: string;
  } | null;
};

export type PlatformStatsEvent = {
  sessionId: string;
  at: number;
  id?: string;
} & (
  | {
      kind: "session";
      status: "connected" | "disconnected" | "ended";
    }
  | {
      kind: "viewers";
      count: number;
    }
  | {
      kind: "likes";
      total: number;
    }
  | {
      kind: "follow";
      userId: string | null;
    }
  | {
      kind: "chat";
    }
  | {
      kind: "gift";
      count: number;
      diamondsPerGift: number | null;
    }
  | {
      kind: "subscription";
    }
  | {
      kind: "gift_subscriptions";
      count: number;
    }
  | {
      kind: "bits";
      amount: number;
    }
  | {
      kind: "raid";
      viewers: number | null;
    }
  | {
      kind: "super_chat";
      amount: number | null;
      currency: string | null;
    }
  | {
      kind: "membership_gifts";
      count: number;
    }
  | {
      kind: "member_join";
    }
);
