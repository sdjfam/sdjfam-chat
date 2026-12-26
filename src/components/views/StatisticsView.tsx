
import type { PlatformLiveStats } from "../../stats/types";

type StatisticsViewProps = {
  twitchViewerCount: number | null;
  youtubeViewerCount: number | null;
  tiktokViewerCount: number | null;
  twitchLiveStats?: PlatformLiveStats;
  youtubeLiveStats?: PlatformLiveStats;
  twitchEventSubStatus?: string;
};

export function StatisticsView({
  twitchViewerCount,
  youtubeViewerCount,
  tiktokViewerCount,
  twitchLiveStats,
  youtubeLiveStats,
  twitchEventSubStatus,
}: StatisticsViewProps) {
  const platforms = [
    { name: "Twitch", viewers: twitchViewerCount },
    { name: "YouTube", viewers: youtubeViewerCount },
    { name: "TikTok", viewers: tiktokViewerCount },
  ];

  const reportingPlatforms = platforms.filter(
    (platform) => platform.viewers !== null
  );

  const totalViewers =
    reportingPlatforms.length > 0
      ? reportingPlatforms.reduce(
          (total, platform) => total + (platform.viewers ?? 0),
          0
        )
      : null;

  const leadingPlatform =
    reportingPlatforms.length > 0
      ? [...reportingPlatforms].sort(
          (a, b) => (b.viewers ?? 0) - (a.viewers ?? 0)
        )[0]
      : null;

  const formatViewers = (count: number | null | undefined) =>
    count != null ? count.toLocaleString("nl-NL") : "—";

  const formatAverage = (count: number | null | undefined) =>
    count != null
      ? count.toLocaleString("nl-NL", {
          maximumFractionDigits: 1,
        })
      : "—";

  const formatSuperChatAmount = (
    amount: number | null | undefined,
    currency: string | null | undefined
  ) => {
    if (amount == null || !currency) return "—";

    return `${amount.toLocaleString("nl-NL", {
      maximumFractionDigits: 2,
    })} ${currency}`;
  };

  const twitch = twitchLiveStats;
  const youtube = youtubeLiveStats;

  const eventSubLabel =
    twitchEventSubStatus === "connected"
      ? "Verbonden"
      : twitchEventSubStatus === "reconnecting"
        ? "Opnieuw verbinden"
        : twitchEventSubStatus === "connecting"
          ? "Verbinden..."
          : twitchEventSubStatus === "error"
            ? "Fout"
            : twitchEventSubStatus === "missing_scopes"
              ? "Scopes ontbreken"
              : twitchEventSubStatus === "relink_required"
                ? "Opnieuw koppelen"
                : "Niet verbonden";

  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Statistieken & Dashboard</h2>
          <p>
            Centraal overzicht van kijkers, platformprestaties en LIVE-activiteit.
          </p>
        </div>
      </div>

      <section className="statistics-overview">
        <div className="statistics-overview-header">
          <h3>Live Dashboard</h3>
          <span className="statistics-live-indicator">
            ● LIVE OVERZICHT
          </span>
        </div>

        <div className="statistics-summary-grid">
          <div className="statistics-summary-card">
            <span>Totaal huidige kijkers</span>
            <strong>{formatViewers(totalViewers)}</strong>
            <small>Alle beschikbare platformen</small>
          </div>

          <div className="statistics-summary-card">
            <span>Platformen met data</span>
            <strong>{reportingPlatforms.length} / 3</strong>
            <small>Actuele kijkersgegevens</small>
          </div>

          <div className="statistics-summary-card">
            <span>Grootste publiek</span>
            <strong>{leadingPlatform?.name ?? "—"}</strong>
            <small>
              {leadingPlatform
                ? `${formatViewers(leadingPlatform.viewers)} kijkers`
                : "Nog geen gegevens"}
            </small>
          </div>
        </div>
      </section>

      <div className="statistics-section-heading">
        <h3>Platformstatistieken</h3>
        <p>Actuele gegevens per streamingplatform.</p>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Twitch Statistieken</h3>
          </div>

          <div className="obs-stats-box">
            <div className="stat-row">
              <span>Huidige kijkers</span>
              <strong>{formatViewers(twitchViewerCount)}</strong>
            </div>

            <div className="stat-row">
              <span>Piek kijkers</span>
              <strong>{formatViewers(twitch?.peakViewers)}</strong>
            </div>

            <div className="stat-row">
              <span>Gemiddelde kijkers</span>
              <strong>{formatAverage(twitch?.averageViewers)}</strong>
            </div>

            <div className="stat-row">
              <span>Chatberichten</span>
              <strong>{formatViewers(twitch?.chatMessagesObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Nieuwe volgers</span>
              <strong>{formatViewers(twitch?.followersObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Abonnementen</span>
              <strong>{formatViewers(twitch?.subscriptionsObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Cadeau-abonnementen</span>
              <strong>{formatViewers(twitch?.giftSubscriptionsObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Bits</span>
              <strong>{formatViewers(twitch?.bitsObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Raids</span>
              <strong>{formatViewers(twitch?.raidsObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Raidkijkers ontvangen</span>
              <strong>{formatViewers(twitch?.raidViewersObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>EventSub Status</span>
              <strong>{eventSubLabel}</strong>
            </div>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>YouTube Statistieken</h3>
          </div>

          <div className="obs-stats-box">
            <div className="stat-row">
              <span>Huidige kijkers</span>
              <strong>{formatViewers(youtubeViewerCount)}</strong>
            </div>

            <div className="stat-row">
              <span>Piek kijkers</span>
              <strong>{formatViewers(youtube?.peakViewers)}</strong>
            </div>

            <div className="stat-row">
              <span>Gemiddelde kijkers</span>
              <strong>{formatAverage(youtube?.averageViewers)}</strong>
            </div>

            <div className="stat-row">
              <span>Chatberichten</span>
              <strong>{formatViewers(youtube?.chatMessagesObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Super Chats</span>
              <strong>{formatViewers(youtube?.superChatsObserved)}</strong>
            </div>

            <div className="stat-row">
              <span>Super Chat-bedrag</span>
              <strong>
                {formatSuperChatAmount(
                  youtube?.superChatAmountObserved,
                  youtube?.superChatCurrency
                )}
              </strong>
            </div>

            <div className="stat-row">
              <span>Cadeaulidmaatschappen</span>
              <strong>
                {formatViewers(youtube?.membershipGiftsObserved)}
              </strong>
            </div>

            <div className="stat-row">
              <span>Nieuwe leden</span>
              <strong>
                {formatViewers(youtube?.membersJoinedObserved)}
              </strong>
            </div>
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>TikTok Statistieken</h3>
          </div>

          <div className="obs-stats-box">
            <div className="stat-row">
              <span>Huidige kijkers</span>
              <strong>{formatViewers(tiktokViewerCount)}</strong>
            </div>

            <div className="stat-row">
              <span>Gifts ontvangen</span>
              <strong>—</strong>
            </div>

            <div className="stat-row">
              <span>Diamanten</span>
              <strong>—</strong>
            </div>

            <div className="stat-row">
              <span>Likes</span>
              <strong>—</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
