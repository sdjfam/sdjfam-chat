import type { SdjfamEvent } from "../../types/events";
import type { PlatformStatsEvent } from "../../stats/types";

function metadataObject(value: unknown): Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return {};
  }

  return value as Record<string, unknown>;
}

function metadataCount(
  metadata: Record<string, unknown>,
  ...keys: string[]
): number | null {
  for (const key of keys) {
    const value = metadata[key];

    if (
      typeof value === "number" &&
      Number.isSafeInteger(value) &&
      value >= 0
    ) {
      return value;
    }
  }

  return null;
}

export function toTwitchStatsEvent(
  event: SdjfamEvent,
  sessionId: string,
  at = Date.now()
): PlatformStatsEvent | null {
  if (event.platform !== "twitch" || !sessionId) {
    return null;
  }

  const metadata = metadataObject(event.metadata);
  const eventId = event.id;

  switch (event.event_type) {
    case "follow":
    case "channel_follow":
      return {
        kind: "follow",
        sessionId,
        at,
        id: eventId,
        userId: event.user?.id ?? null,
      };

    case "subscription":
    case "subscribe":
    case "channel_subscribe":
      return {
        kind: "subscription",
        sessionId,
        at,
        id: eventId,
      };

    case "gift_subscription":
    case "subscription_gift":
    case "channel_subscription_gift": {
      const giftCount = metadataCount(metadata, "total") ?? 1;

      return {
        kind: "gift_subscriptions",
        sessionId,
        at,
        id: eventId,
        count: Math.max(1, giftCount),
      };
    }

    case "bits":
    case "cheer":
    case "channel_cheer": {
      const amount = event.amount?.value;

      if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount < 1 ||
        (event.amount?.currency &&
          event.amount.currency.toUpperCase() !== "BITS")
      ) {
        return null;
      }

      return {
        kind: "bits",
        sessionId,
        at,
        id: eventId,
        amount,
      };
    }

    case "raid":
    case "channel_raid":
      return {
        kind: "raid",
        sessionId,
        at,
        id: eventId,
        viewers: metadataCount(metadata, "viewers", "viewer_count"),
      };

    default:
      return null;
  }
}