import { isSite } from "./sites.js";

export const MAX_CONFESSION = 500;
/** The oldest are forgotten first. */
export const MAX_KEPT = 500;

/** Trims a confession, or returns null when there is nothing in it or far too much. */
export function parseConfession(text) {
  if (typeof text !== "string" || text.length > MAX_CONFESSION) return null;
  return text.trim() || null;
}

const isConfession = (entry) =>
  isSite(entry?.site) && Number.isFinite(entry.at) && parseConfession(entry.text) !== null;

export const readConfessions = (raw) =>
  Array.isArray(raw)
    ? raw
        .filter(isConfession)
        .map(({ site, at, text }) => ({ site, at, text }))
        .slice(-MAX_KEPT)
    : [];

export const addConfession = (state, confession) => ({
  ...state,
  confessions: [...state.confessions, confession].slice(-MAX_KEPT),
});
