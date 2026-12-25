import { parseConfession } from "./confessions.js";
import { isSite } from "./sites.js";
import { isThreshold } from "./state.js";
import { MAX_TICK_MS } from "./tracker.js";

const settings = {
  "add-site": ({ site }) => isSite(site) && { type: "add-site", site },
  "remove-site": ({ site }) => isSite(site) && { type: "remove-site", site },
  "set-threshold": ({ minutes }) => isThreshold(minutes) && { type: "set-threshold", minutes },
  "delete-confessions": () => ({ type: "delete-confessions" }),
};

const isActiveMs = (value) => Number.isFinite(value) && value > 0 && value <= MAX_TICK_MS;

const visits = {
  progress: ({ activeMs }) => isActiveMs(activeMs) && { type: "progress", activeMs },
  look: () => ({ type: "look" }),
  enter: () => ({ type: "enter" }),
  leave: () => ({ type: "leave" }),
  atone: () => ({ type: "atone" }),
  confess: (raw) => {
    const text = parseConfession(raw.text);
    return text && { type: "confess", text };
  },
};

function parse(kinds, raw) {
  if (typeof raw !== "object" || raw === null || !Object.hasOwn(kinds, raw.type)) return null;
  return kinds[raw.type](raw) || null;
}

/** Messages the extension's own pages may send. Returns null for anything else. */
export const parseSettingsMessage = (raw) => parse(settings, raw);

/** Messages the script on a listed site may send. Returns null for anything else. */
export const parseVisitMessage = (raw) => parse(visits, raw);
