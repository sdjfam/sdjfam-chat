// eslint-disable-next-line @typescript-eslint/no-unused-vars

type SidebarNavProps = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
};

export function SidebarNav({ activeTab, setActiveTab }: SidebarNavProps) {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "multichat", label: "Multi Chat", icon: "💬" },
    { id: "platforms", label: "Platforms", icon: "🌐" },
    { id: "obs", label: "OBS Studio", icon: "🎛️" },
    { id: "spotify", label: "Spotify", icon: "🎵" },
    { id: "activity", label: "Activity Feed", icon: "⚡" },
    { id: "stats", label: "Statistieken", icon: "📈" },
    { id: "moderation", label: "Moderatie", icon: "🛡️" },
    { id: "settings", label: "Instellingen", icon: "⚙️" },
  ];

  return (
    <aside className="control-sidebar">
      <div className="sidebar-brand-box">
        <h2>SDJFAM</h2>
        <span>Stream Control Center</span>
      </div>
      <nav className="sidebar-nav-list">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`sidebar-nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span className="sidebar-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className="live-pill">● LIVE ENGINE v0.2</span>
      </div>
    </aside>
  );
}
