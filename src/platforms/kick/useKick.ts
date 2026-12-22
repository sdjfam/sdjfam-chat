export type KickState = {
  kickConnected: boolean;
  kickViewerCount: number | null;
  kickStatus: string;
};

export function useKick() {
  return {
    kickConnected: false,
    kickViewerCount: null,
    kickStatus: "offline (onderzoek fase)",
  };
}
