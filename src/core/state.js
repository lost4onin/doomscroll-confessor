import { readConfessions } from "./confessions.js";
import { covers, isSite } from "./sites.js";

const VERSION = 1;
export const MAX_SITES = 50;
export const THRESHOLD = { min: 1, max: 120, default: 15 };

export const emptyState = () => ({
  version: VERSION,
  sites: [],
  thresholdMinutes: THRESHOLD.default,
  confessions: [],
});

export const isThreshold = (value) =>
  Number.isInteger(value) && value >= THRESHOLD.min && value <= THRESHOLD.max;

/** Storage is untrusted: anything that does not fit the schema falls back to its default. */
export function readState(raw) {
  if (raw?.version !== VERSION) return emptyState();
  return {
    version: VERSION,
    sites: Array.isArray(raw.sites) ? raw.sites.filter(isSite).slice(0, MAX_SITES) : [],
    thresholdMinutes: isThreshold(raw.thresholdMinutes) ? raw.thresholdMinutes : THRESHOLD.default,
    confessions: readConfessions(raw.confessions),
  };
}

/** Listed sites never overlap: a parent domain replaces the subdomains it covers. */
export function addSite(state, site) {
  if (state.sites.some((listed) => covers(listed, site))) return state;
  const sites = [...state.sites.filter((listed) => !covers(site, listed)), site].sort();
  return sites.length > MAX_SITES ? state : { ...state, sites };
}

export const removeSite = (state, site) => ({
  ...state,
  sites: state.sites.filter((listed) => listed !== site),
});
