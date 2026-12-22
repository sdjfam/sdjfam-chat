import React, { useState } from "react";

export function ModerationView() {
  const [bannedUsers, setBannedUsers] = useState<string[]>(["spam_bot_99", "troll_user_404"]);
  const [blockedWords, setBlockedWords] = useState<string[]>(["scheldwoord1", "spamlink.com"]);
  const [newWord, setNewWord] = useState("");

  const addWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (newWord.trim() && !blockedWords.includes(newWord.trim())) {
      setBlockedWords([...blockedWords, newWord.trim()]);
      setNewWord("");
    }
  };

  const removeWord = (word: string) => {
    setBlockedWords(blockedWords.filter((w) => w !== word));
  };

  const unbanUser = (user: string) => {
    setBannedUsers(bannedUsers.filter((u) => u !== user));
  };

  return (
    <div className="cockpit-view-container scrollable">
      <div className="cockpit-header-row">
        <div>
          <h2>Centrale Moderatie & Woordfilters</h2>
          <p>Beheer verbannen gebruikers, timeouts en automatische chatfilters over al je platforms.</p>
        </div>
      </div>

      <div className="obs-dashboard-grid">
        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Automatische Woordfilters</h3>
            <span className="badge success">{blockedWords.length} Woorden Actief</span>
          </div>
          <form onSubmit={addWord} style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            <input
              type="text"
              className="settings-input"
              placeholder="Voeg verboden woord of domein toe..."
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="cockpit-btn primary">Toevoegen</button>
          </form>
          <div className="filtered-words-list">
            {blockedWords.map((word) => (
              <div key={word} className="filter-chip">
                <span>{word}</span>
                <button type="button" className="remove-chip" onClick={() => removeWord(word)}>×</button>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-panel">
          <div className="panel-header">
            <h3>Handmatige Banlijst & Timeouts</h3>
            <span className="badge warning">{bannedUsers.length} Gebruikers Verbannen</span>
          </div>
          <div className="banned-users-list">
            {bannedUsers.map((user) => (
              <div key={user} className="banned-user-row">
                <span>👤 {user}</span>
                <button type="button" className="cockpit-btn small danger" onClick={() => unbanUser(user)}>
                  Unban
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
