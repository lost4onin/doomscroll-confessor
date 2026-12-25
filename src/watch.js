import { ScrollTracker } from "./core/tracker.js";

const TICK_MS = 5_000;

const tracker = new ScrollTracker(Date.now());

async function tell(message) {
  try {
    return await chrome.runtime.sendMessage(message);
  } catch {
    return { ok: false, kind: "unreachable" };
  }
}

async function tick() {
  const activeMs = tracker.tick(Date.now(), document.visibilityState === "visible");
  if (activeMs === 0) return;
  const { kind } = await tell({ type: "progress", activeMs });
  // The site left the list, or the extension was updated and this copy is an orphan.
  if (kind === "not-listed" || !chrome.runtime?.id) stop();
}

const onScroll = () => tracker.scrolled(Date.now());
const timer = setInterval(tick, TICK_MS);
// Capture, because many feeds scroll an inner element and that event does not bubble.
document.addEventListener("scroll", onScroll, { capture: true, passive: true });

function stop() {
  clearInterval(timer);
  document.removeEventListener("scroll", onScroll, { capture: true });
}
