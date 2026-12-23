import { copyFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const source =
  "src-tauri/binaries/tiktok-chat-helper-x86_64-pc-windows-msvc.exe";

const destination =
  "src-tauri/binaries/tiktok-chat-helper.exe";

mkdirSync(dirname(destination), { recursive: true });
copyFileSync(source, destination);

console.log("TikTok sidecar succesvol voorbereid.");