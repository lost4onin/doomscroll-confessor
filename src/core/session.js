import { penanceText } from "./penances.js";

/** Away from a site for this long and the count starts again. */
const GAP_MS = 10 * 60_000;
/** An open booth waits much longer: some penances take a while, and so does honesty. */
const BOOTH_GAP_MS = 12 * 60 * 60_000;

const IDLE = { phase: "idle", activeMs: 0 };
const DONE = { phase: "done", activeMs: 0 };

const countable = new Set(["idle", "tracking", "done"]);
const inBooth = new Set(["due", "confessing", "penance"]);

/** The stored session, or a fresh one when there is none, it is damaged or it went stale. */
export function wake(session, now) {
  const away = now - session?.seenAt;
  if (countable.has(session?.phase) && away <= GAP_MS) return session;
  if (inBooth.has(session?.phase) && away <= BOOTH_GAP_MS) return session;
  return IDLE;
}

/** An event that makes no sense in the current phase changes nothing. */
const transitions = {
  look: (session) => session,
  progress(session, { activeMs, thresholdMs }) {
    if (!countable.has(session.phase)) return session;
    const total = session.activeMs + activeMs;
    return { phase: total >= thresholdMs ? "due" : "tracking", activeMs: total };
  },
  enter: (session) => (session.phase === "due" ? { ...session, phase: "confessing" } : session),
  leave: (session) => (countable.has(session.phase) ? session : DONE),
  confess: (session, { reply, penance }) =>
    session.phase === "confessing" ? { phase: "penance", activeMs: 0, reply, penance } : session,
  atone: (session) => (session.phase === "penance" ? DONE : session),
};

/** One visit to a listed site: idle, tracking, due, confessing, penance, done, and round again. */
export const advance = (session, event) => ({
  ...transitions[event.type](session, event),
  seenAt: event.now,
});

/** What the page should show for a session, or null when the booth is closed. */
export function boothFor(session, site) {
  switch (session.phase) {
    case "due":
      return { phase: "due", site, minutes: Math.round(session.activeMs / 60_000) };
    case "confessing":
      return { phase: "confessing", site };
    case "penance":
      return { phase: "penance", reply: session.reply, penance: penanceText(session.penance) };
    default:
      return null;
  }
}
