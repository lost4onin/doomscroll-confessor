import { createBooth } from "./booth/booth.js";
import { ScrollTracker } from "./core/tracker.js";

const TICK_MS = 5_000;

const tracker = new ScrollTracker(Date.now());
const booth = createBooth(tell);
const isVisible = () => document.visibilityState === "visible";

/** Sends a message and shows what the worker answers. Resolves to whether it was heard. */
async function tell(message) {
  let answer;
  try {
    answer = await chrome.runtime.sendMessage(message);
  } catch {
    answer = { ok: false, kind: "unreachable" };
  }
  if (answer.ok) booth.show(answer.booth);
  // The site left the list, or the extension was updated and this copy is an orphan.
  if (answer.kind === "not-listed" || !chrome.runtime?.id) stop();
  return answer.ok;
}

const onScroll = () => tracker.scrolled(Date.now());
// Another tab may have been to confession meanwhile.
const onReturn = () => isVisible() && tell({ type: "look" });
const timer = setInterval(() => {
  const activeMs = tracker.tick(Date.now(), isVisible());
  if (activeMs > 0) tell({ type: "progress", activeMs });
}, TICK_MS);
// Capture, because many feeds scroll an inner element and that event does not bubble.
document.addEventListener("scroll", onScroll, { capture: true, passive: true });
document.addEventListener("visibilitychange", onReturn);
onReturn();

function stop() {
  clearInterval(timer);
  document.removeEventListener("scroll", onScroll, { capture: true });
  document.removeEventListener("visibilitychange", onReturn);
  booth.show(null);
}
