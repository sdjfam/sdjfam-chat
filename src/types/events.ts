
import type { Platform } from "./chat";

export type SdjfamEventUser = {
  id?: string | null;
  username: string | null;
  display_name: string | null;
};

export type SdjfamEventAmount = {
  value: number;
  currency: string | null;
};

export type SdjfamEvent = {
  id: string;
  platform: Platform | "system";
  event_type: string;

  timestamp?: string | null;

  user: SdjfamEventUser | null;
  message: string | null;
  amount?: SdjfamEventAmount | null;

  raw_event_type?: string | null;
  metadata?: unknown;
};
