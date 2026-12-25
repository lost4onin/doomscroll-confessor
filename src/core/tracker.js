/** Reading a post without scrolling still counts, up to this long after the last scroll. */
const LINGER_MS = 30_000;
/** A tick later than this means the tab or the laptop was asleep, not scrolling. */
export const MAX_TICK_MS = 10_000;

/** Counts the time spent scrolling a visible page. Told the time, never asks for it. */
export class ScrollTracker {
  #lastTick;
  #lastScroll = -Infinity;

  constructor(now) {
    this.#lastTick = now;
  }

  scrolled(now) {
    this.#lastScroll = now;
  }

  /** Returns the active milliseconds since the previous tick. */
  tick(now, visible) {
    const elapsed = now - this.#lastTick;
    this.#lastTick = now;
    const active = visible && now - this.#lastScroll <= LINGER_MS;
    return active ? Math.min(Math.max(elapsed, 0), MAX_TICK_MS) : 0;
  }
}
