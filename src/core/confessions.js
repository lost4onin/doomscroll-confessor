import { isPenance } from "./penances.js";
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
        .map(({ site, at, text, penance, atoned }) => ({
          site,
          at,
          text,
          penance: isPenance(penance) ? penance : null,
          atoned: atoned === true,
        }))
        .slice(-MAX_KEPT)
    : [];

export const addConfession = (state, confession) => ({
  ...state,
  confessions: [...state.confessions, confession].slice(-MAX_KEPT),
});

/** How many confessions were made on the same calendar day as `now`. */
export function countToday(confessions, now) {
  const today = new Date(now).toDateString();
  return confessions.filter(({ at }) => new Date(at).toDateString() === today).length;
}

/** Marks the penance of the latest confession about `site` as done. */
export function atone(state, site) {
  const index = state.confessions.findLastIndex((confession) => confession.site === site);
  if (index === -1) return state;
  const confessions = state.confessions.with(index, { ...state.confessions[index], atoned: true });
  return { ...state, confessions };
}
