import { parseSettingsMessage, parseVisitMessage } from "./messages.js";

/**
 * Decides who is talking and what they may ask for, or returns null.
 * Where a message came from is the browser's word (`sender`), never the message's own.
 */
export function route(raw, sender, ownPages) {
  if (sender.url?.startsWith(ownPages)) {
    const settings = parseSettingsMessage(raw);
    return settings && { settings };
  }
  if (!sender.tab || !sender.url) return null;
  const visit = parseVisitMessage(raw);
  return visit && { visit, host: new URL(sender.url).hostname };
}
