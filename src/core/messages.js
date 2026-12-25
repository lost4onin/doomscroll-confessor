import { isSite } from "./sites.js";
import { isThreshold } from "./state.js";

const settings = {
  "add-site": ({ site }) => isSite(site) && { type: "add-site", site },
  "remove-site": ({ site }) => isSite(site) && { type: "remove-site", site },
  "set-threshold": ({ minutes }) => isThreshold(minutes) && { type: "set-threshold", minutes },
};

function parse(kinds, raw) {
  if (typeof raw !== "object" || raw === null || !Object.hasOwn(kinds, raw.type)) return null;
  return kinds[raw.type](raw) || null;
}

/** Messages the extension's own pages may send. Returns null for anything else. */
export const parseSettingsMessage = (raw) => parse(settings, raw);
