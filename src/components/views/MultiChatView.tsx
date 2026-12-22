// @ts-ignore
import React from "react";
import { ChatMessages } from "../../chat/ChatMessages";

type MultiChatViewProps = any;

export function MultiChatView(props: MultiChatViewProps) {
  return (
    <div className="cockpit-view-container full-height">
      <div className="cockpit-header-row" style={{ marginBottom: 12 }}>
        <div>
          <h2>Centrale Multi Chat</h2>
          <p>Realtime berichten uit TikTok, Twitch, YouTube en Kick in één geïntegreerd overzicht.</p>
        </div>
      </div>
      <div className="multichat-wrapper-inner">
        <ChatMessages {...props} />
      </div>
    </div>
  );
}
