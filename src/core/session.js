/** Away from a site for this long and the count starts again. */
const GAP_MS = 10 * 60_000;

const IDLE = { phase: "idle", activeMs: 0 };

/** The stored session, or a fresh one when there is none or it went stale. */
export const wake = (session, now) => (session && now - session.seenAt <= GAP_MS ? session : IDLE);

const transitions = {
  progress(session, { activeMs, thresholdMs }) {
    if (session.phase !== "idle" && session.phase !== "tracking") return session;
    const total = session.activeMs + activeMs;
    return { phase: total >= thresholdMs ? "due" : "tracking", activeMs: total };
  },
};

/**
 * One visit to a listed site: idle, tracking, then due.
 * An event that makes no sense in the current phase changes nothing.
 */
export const advance = (session, event) => ({
  ...transitions[event.type](session, event),
  seenAt: event.now,
});
