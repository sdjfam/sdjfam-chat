
import { useState } from "react";
import { ChatMessages } from "../../chat/ChatMessages";
import { AlertHistory } from "../../alerts/AlertHistory";

type DashboardViewProps = React.ComponentProps<typeof ChatMessages> & {
  alertHistory: React.ComponentProps<typeof AlertHistory>["alertHistory"];
  tiktokJoins?: React.ComponentProps<typeof AlertHistory>["tiktokJoins"];
};

export function DashboardView({
  alertHistory,
  tiktokJoins,
  ...chatProps
}: DashboardViewProps) {
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [feedCollapsed, setFeedCollapsed] = useState(false);

  const bothCollapsed = chatCollapsed && feedCollapsed;

  return (
    <div className="chat-workspace">
      <div className="workspace-toolbar">
        <div className="workspace-title">
          <h2>Dashboard</h2>
          <p>Alle live chats, alerts en gebeurtenissen op één plek.</p>
        </div>

        <div className="workspace-controls">
          <button
            type="button"
            className="cockpit-btn small secondary"
            onClick={() => setChatCollapsed(current => !current)}
            aria-expanded={!chatCollapsed}
          >
            {chatCollapsed ? "Chat tonen" : "Chat inklappen"}
          </button>

          <button
            type="button"
            className="cockpit-btn small secondary"
            onClick={() => setFeedCollapsed(current => !current)}
            aria-expanded={!feedCollapsed}
          >
            {feedCollapsed ? "Activity Feed tonen" : "Activity Feed inklappen"}
          </button>
        </div>
      </div>

      {bothCollapsed ? (
        <div className="workspace-empty-state">
          <strong>Beide panelen zijn ingeklapt.</strong>
          <p>Gebruik de knoppen hierboven om Chat of Activity Feed weer te openen.</p>
        </div>
      ) : (
        <div
          className={[
            "main-content-layout",
            chatCollapsed ? "chat-collapsed" : "",
            feedCollapsed ? "feed-collapsed" : "",
          ].filter(Boolean).join(" ")}
        >
          {!chatCollapsed && (
            <section className="workspace-chat-column">
              <ChatMessages {...chatProps} />
            </section>
          )}

          {!feedCollapsed && (
            <section className="workspace-feed-column">
              <AlertHistory
                alertHistory={alertHistory}
                tiktokJoins={tiktokJoins}
              />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
