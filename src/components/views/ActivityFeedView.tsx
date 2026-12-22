// @ts-ignore
import React from "react";
import { AlertHistory } from "../../alerts/AlertHistory";

type ActivityFeedViewProps = {
  alertHistory: any[];
  tiktokJoins: any[];
};

export function ActivityFeedView({ alertHistory, tiktokJoins }: ActivityFeedViewProps) {
  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Activity Feed & Realtime Events</h2>
          <p>Overzicht van alle binnenkomende follows, abonnees, likes, gifts, raids en channel points.</p>
        </div>
      </div>

      <div className="dashboard-grid single-col">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Live Event Log</h3>
            <span className="badge success">Realtime Listener Actief</span>
          </div>
          <div className="activity-feed-wrapper">
            <AlertHistory alertHistory={alertHistory} tiktokJoins={tiktokJoins} />
          </div>
        </div>
      </div>
    </div>
  );
}
