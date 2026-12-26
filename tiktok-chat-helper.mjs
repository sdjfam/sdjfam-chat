
import { TikTokLiveConnection, WebcastEvent, ControlEvent } from "tiktok-live-connector";
import { attachTikTokEvents } from "./sidecar/tiktok-events.mjs";

// Offline packaging probe.
if (process.argv[2] === "--self-test") {
  console.log("TIKTOK_SIDECAR_READY");
  process.exit(0);
}

const username = process.argv[2]?.replace(/^@/, "").trim();

if (!username) {
  console.error("Gebruik: node tiktok-chat-helper.mjs <TikTok-gebruikersnaam>");
  process.exit(1);
}

let isConnecting = false;
let retryCount = 0;
const BASE_RETRY_DELAY_MS = 5000;

const counters = {
  decodedChat: 0,
  connectorChat: 0,
  normalizedChat: 0,
};

setInterval(() => {
  console.log(JSON.stringify({
    type: "diagnostic",
    platform: "tiktok",
    ...counters,
    rejectedByNormalizer: counters.connectorChat - counters.normalizedChat,
  }));
}, 30000);

async function connectTikTok() {
  if (isConnecting) return;
  isConnecting = true;

  console.log(`TikTok LIVE verbinden met @${username} (poging ${retryCount + 1})...`);

  const connection = new TikTokLiveConnection(username, {
    processInitialData: false,
    enableExtendedGiftInfo: false,
  });

  // Count decoded protobuf chat messages before connector event dispatch.
  connection.on("decodedData", (_method, decodedMessage) => {
    if (decodedMessage?.type === "WebcastChatMessage") {
      counters.decodedChat++;
    }
  });

  // Count chat events before normalization.
  connection.on(WebcastEvent.CHAT, () => {
    counters.connectorChat++;
  });

  const detach = attachTikTokEvents(
    connection,
    { WebcastEvent, ControlEvent },
    payload => {
      if (payload.type === "chat") {
        counters.normalizedChat++;
      }
      console.log(JSON.stringify(payload));
    }
  );

  connection.on(ControlEvent.ERROR, error => {
    console.error("TIKTOK_ERROR", error instanceof Error ? error.message : String(error));
  });

  connection.on(ControlEvent.DISCONNECTED, () => {
    console.log("TIKTOK_DISCONNECTED");
    detach();
    scheduleReconnect();
  });

  try {
    const state = await connection.connect();
    console.log(`TikTok LIVE actief voor @${username} (roomId ${state.roomId})`);
    console.log("TIKTOK_CONNECTED");
    retryCount = 0;
    isConnecting = false;
  } catch (error) {
    detach();
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("TikTok LIVE verbinden mislukt:", errMsg);
    isConnecting = false;
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  retryCount++;
  const delay = Math.min(60000, BASE_RETRY_DELAY_MS * Math.pow(1.5, Math.min(retryCount, 6)));

  console.log(`TikTok reconnect over ${Math.round(delay / 1000)} seconden (poging ${retryCount})...`);

  setTimeout(() => {
    connectTikTok();
  }, delay);
}

connectTikTok();
