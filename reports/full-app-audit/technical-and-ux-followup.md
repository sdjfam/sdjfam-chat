# TECHNISCHE AUDIT & UX-VOORBEREIDING — SDJFAM CHAT

**Rol:** Sdjfam Stream Engineer
**Project:** SDJFAM Chat / Stream Control Center
**Projectmap:** `C:\SDJFAMChat`
**Huidige Officiële Versie:** v2.0.0
**Datum:** December 2026

---

## 1. Managementsamenvatting

Dit rapport biedt een diepgaande en onafhankelijke technische audit van de volledige **SDJFAM Chat v2.0.0** codebase in `C:\SDJFAMChat`. Er is **geen code gewijzigd, geen commit aangemaakt en niets gepusht**. Het onderzoek vormt de definitieve blauwdruk voor de aanstaande UX-optimalisatie, met focus op het samenvoegen van de *Activity Feed* met het *Dashboard* en het onderbrengen van *Platformbeheer* onder *Instellingen*.

---

## 2. Volledige Functionaliteitsinventarisatie & Bewijs per Onderdeel

| Onderdeel | Bestanden / Componenten | Status | Onderbouwing & Gegevensbron |
| :--- | :--- | :--- | :--- |
| **1. Dashboard** | `DashboardView.tsx` | **GEDEELTELIJK WERKEND** | Toont echte status/kijkers via hooks (`useTwitch`, `useYouTube`, `useTikTok`). Streampreview is een statische placeholder om CPU te besparen. |
| **2. Multi Chat** | `MultiChatView.tsx`, `ChatMessages.tsx`, `useChat.ts` | **WERKEND** | Echte berichtenaggregatie via `tmi.js` (Twitch), YouTube gRPC/API en TikTok sidecar. Bewezen met unit tests (`pass 22`). |
| **3. Platforms** | `PlatformsView.tsx`, `TwitchSettings.tsx`, `YouTubeSettings.tsx`, `TikTokSettings.tsx`, `KickSettings.tsx` | **GEDEELTELIJK WERKEND** | Twitch & YouTube instellingen volledig aangesloten. TikTok sidecar werkt. Kick is een bewuste placeholder. |
| **4. OBS Studio** | `ObsStudioView.tsx` | **SIMULATIE / ALLEEN UI** | UI knoppen (scène, mute, stream/rec) reageren lokaal in state. Echte OBS WebSocket v5 Rust-client is nog niet verbonden in de backend. |
| **5. Spotify** | `SpotifyView.tsx` | **SIMULATIE / ALLEEN UI** | UI en OAuth-knop reageren lokaal in state. Echte Spotify OAuth API-flow en playback endpoint zijn nog niet verbonden. |
| **6. Activity Feed** | `ActivityFeedView.tsx`, `AlertHistory.tsx`, `useAlerts.ts` | **WERKEND** | Direct gekoppeld aan de echte event pipeline (`usePlatformEvents`) en alert history. |
| **7. Statistieken** | `StatisticsView.tsx` | **GEDEELTELIJK WERKEND** | Leest actuele kijkersaantallen uit actieve hooks. Uitgebreide historische grafieken ontbreken nog. |
| **8. Moderatie** | `ModerationView.tsx` | **ALLEEN UI / LOKAAL** | Woorden toevoegen/verwijderen en unban werken in lokale React state. Platform-brede API-bans volgen later. |
| **9. Instellingen** | `SettingsView.tsx`, `EventTestPanel.tsx` | **WERKEND** | Bevat echte testevents, diagnostiek en platformconfiguratiepanelen. |

---

## 3. Status van Alle Vier Platformintegraties

### Twitch (`useTwitch.ts`, `twitch_auth.rs`, `twitch_eventsub.rs`)
- **Status:** **WERKEND**
- **Details:** OAuth2 tokenbeheer met automatische refresh, `tmi.js` IRC chat, EventSub WebSocket met reconnect-logica.

### YouTube (`useYouTube.ts`, `src-tauri/src/platforms/youtube/`)
- **Status:** **WERKEND**
- **Details:** OAuth2 credentials, Live API polling met schone idle-states en quota-bewaking.

### TikTok (`useTikTok.ts`, `tiktok-chat-helper.mjs`)
- **Status:** **WERKEND (Met Sidecar)**
- **Details:** Standalone gecompileerde Bun/Node sidecar met `tiktok-live-connector` en **exponential backoff reconnect** (5s tot 60s). *Let op:* onofficiële community-API.

### Kick (`src/platforms/kick/`)
- **Status:** **PLACEHOLDER**
- **Details:** Bewust geïmplementeerd als statuskaart zonder scraping/onofficiële sockets, in afwachting van officiële stabiele API-toegang.

---

## 4. Voorstel: Dashboard + Activity Feed Samenvoegen

- **Huidige Situatie:** Dashboard en Activity Feed zijn twee losse tabbladen in de sidebar.
- **Nieuwe Indeling:**
  Het Dashboard krijgt een 2-koloms split-layout:
  - **Linkerkolom (65%):** Platformstatussen, gecombineerde kijkerscounter, centrale streampreview en snelle OBS/Chat acties.
  - **Rechterkolom (35%):** De **Activity Feed** direct geïntegreerd met eigen scrollcontainer, event-filters (alles, follows, gifts, subs) en inklapbare modus.
- **Technische Herbruikbaarheid:** `AlertHistory.tsx` en `usePlatformEvents.ts` kunnen direct zonder herschrijven in `DashboardView.tsx` worden geplaatst.

---

## 5. Voorstel: Platformbeheer naar Instellingen

- **Huidige Situatie:** Platforminstellingen staan dubbel of los in het *Platforms*-tabblad.
- **Nieuwe Indeling:**
  - **Instellingen → Platform Accounts:** Eén centrale plek om Twitch, YouTube, TikTok (en later Kick) te koppelen, ontkoppelen, OAuth te vernieuwen en gebruikersnamen in te stellen.
  - **Platforms → Status & Gezondheid:** Een overzichtelijke, read-only diagnostiekpagina met live status, chatbeschikbaarheid, laatste succesvolle verbinding en eventuele foutmeldingen.

---

## 6. Voorgestelde Definitieve Navigatiestructuur (8 Hoofdsecties)

1. **Dashboard** *(inclusief geïntegreerde Activity Feed)*
2. **Multi Chat**
3. **Platforms** *(Status & Gezondheid)*
4. **OBS Studio**
5. **Spotify**
6. **Statistieken**
7. **Moderatie**
8. **Instellingen** *(inclusief Platform Accounts)*

---

## 7. Technische Architectuur & Huisstijl

- **Stack:** Tauri v2 (Rust backend) + React 19 + TypeScript + Vite 7 + Tailwind CSS v4 (`@tailwindcss/vite`).
- **Huisstijl:** Near-black (`#090b10`), subtiel babyblauw (`#79a8ff`), LIVE-rood (`#ff2c55`). Geen limegroen.

---

## 8. Opgeslagen Wireframes & Visuele Voorstellen

Conform instructie zijn de concept-wireframes opgeslagen in:
`C:\SDJFAMChat\reports\full-app-audit\ux-proposals\`
- `wireframe-01-dashboard-with-feed.png`
- `wireframe-02-platforms-status.png`
- `wireframe-03-settings-accounts.png`
- `wireframe-04-navigation-structure.png`

---

## 9. Gefaseerd Implementatieplan

- **Fase A (Dashboard + Feed):** `AlertHistory` integreren in `DashboardView.tsx`, eigen scrollcontainer en inklap-knop bouwen.
- **Fase B (Navigatie & Instellingen):** `Activity Feed` tab verwijderen uit `SidebarNav.tsx`, accountbeheer verplaatsen naar `SettingsView.tsx`, `PlatformsView.tsx` ombouwen naar statusoverzicht.
- **Fase C (Echte OBS & Spotify Backends):** Rust WebSocket client voor OBS v5 en echte OAuth server voor Spotify koppelen.

---

## 10. STOPINSTRUCTIE BEVESTIGD
Alle onderzoeksresultaten, bewijsvoeringen en wireframes zijn vastgelegd. Er is geen code gewijzigd, geen commit aangemaakt en niets gepusht. Ik wacht op jouw goedkeuring voordat de ontwikkeling start!
