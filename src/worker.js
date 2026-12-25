import { createChapel } from "./chapel.js";
import { parseSettingsMessage } from "./core/messages.js";
import { originOf } from "./core/sites.js";
import { store } from "./store.js";

const grants = {
  has: (site) => chrome.permissions.contains({ origins: [originOf(site)] }),
  release: (site) => chrome.permissions.remove({ origins: [originOf(site)] }),
};
const chapel = createChapel({ store, grants });

async function answer(raw, sender) {
  const fromOwnPage = sender.url?.startsWith(chrome.runtime.getURL(""));
  const message = fromOwnPage ? parseSettingsMessage(raw) : null;
  return message ? chapel.changeSettings(message) : { ok: false, kind: "validation" };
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
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === "install") return openOptions();
});
