import { createChapel } from "./chapel.js";
import { route } from "./core/route.js";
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
    const scripts = [{ ...WATCHER, matches: sites.map(originOf) }];
    // Updated in place, because a tab that loads between a removal and an addition goes unwatched.
    if (sites.length === 0) {
      if (running.length > 0) await chrome.scripting.unregisterContentScripts({ ids });
    } else if (running.length > 0) await chrome.scripting.updateContentScripts(scripts);
    else await chrome.scripting.registerContentScripts(scripts);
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
  const { settings, visit, host } = route(raw, sender, chrome.runtime.getURL("")) ?? {};
  if (settings) return chapel.changeSettings(settings);
  if (visit) return chapel.visit(host, visit);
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
