import { createChapel } from "./chapel.js";
import { parseSettingsMessage, parseVisitMessage } from "./core/messages.js";
import { originOf } from "./core/sites.js";
import { sessions, store } from "./store.js";

const grants = {
  has: (site) => chrome.permissions.contains({ origins: [originOf(site)] }),
  release: (site) => chrome.permissions.remove({ origins: [originOf(site)] }),
};

const WATCHER = { id: "watch", js: ["watch.js"], runAt: "document_start" };
const watchers = {
  async cover(sites) {
    const ids = [WATCHER.id];
    const running = await chrome.scripting.getRegisteredContentScripts({ ids });
    if (running.length > 0) await chrome.scripting.unregisterContentScripts({ ids });
    if (sites.length === 0) return;
    await chrome.scripting.registerContentScripts([{ ...WATCHER, matches: sites.map(originOf) }]);
  },
};

const chapel = createChapel({
  store,
  sessions,
  grants,
  watchers,
  now: Date.now,
  random: Math.random,
});

async function answer(raw, sender) {
  // Where a message came from is the browser's word, never the message's own.
  if (sender.url?.startsWith(chrome.runtime.getURL(""))) {
    const message = parseSettingsMessage(raw);
    if (message) return chapel.changeSettings(message);
  } else if (sender.tab) {
    const message = parseVisitMessage(raw);
    if (message) return chapel.visit(new URL(sender.url).hostname, message);
  }
  return { ok: false, kind: "validation" };
}

chrome.runtime.onMessage.addListener((raw, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return;
  answer(raw, sender).then(reply, (error) => {
    console.error(error);
    reply({ ok: false, kind: "internal" });
  });
  return true;
});

chrome.permissions.onRemoved.addListener(() => chapel.dropRevoked());

const openOptions = () => chrome.runtime.openOptionsPage();

chrome.action.onClicked.addListener(openOptions);
chrome.runtime.onStartup.addListener(() => chapel.resume());
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await chapel.resume();
  if (reason === "install") return openOptions();
});
