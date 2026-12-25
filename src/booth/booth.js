import { lattice } from "../lattice.js";
import css from "./booth.css";
import { scenes } from "./scenes.js";

const TYPING = [
  "keydown",
  "keypress",
  "keyup",
  "beforeinput",
  "input",
  "compositionstart",
  "compositionupdate",
  "compositionend",
  "paste",
  "dragstart",
  "drop",
];

/**
 * The confessional, drawn over the page in a closed shadow root.
 * `send` takes a message for the worker and resolves to whether it was heard.
 */
export function createBooth(send) {
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = css;
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-labelledby", "title");
  const screen = document.createElement("div");
  screen.className = "screen";
  screen.append(lattice());
  const words = document.createElement("div");
  words.className = "words";
  dialog.append(screen, words);
  root.append(style, dialog);

  let phase = null;

  // Key events escape a shadow root, so without this the page could read a confession as it
  // is typed. This runs before any page script, which makes these listeners the first in line.
  for (const type of TYPING) {
    window.addEventListener(
      type,
      (event) => {
        if (event.target === host) event.stopImmediatePropagation();
      },
      { capture: true },
    );
  }

  async function act(message) {
    const buttons = words.querySelectorAll("button");
    for (const button of buttons) button.disabled = true;
    const heard = await send(message);
    for (const button of buttons) button.disabled = false;
    if (heard) return;
    const notice = document.createElement("p");
    notice.setAttribute("role", "alert");
    notice.textContent = "Nobody answered. Try again, or reload the page.";
    words.querySelector("[role=alert]")?.remove();
    words.append(notice);
  }

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    act({ type: "leave" });
  });

  return {
    /** Shows a phase, or closes for null. Showing the same phase again keeps what was typed. */
    show(booth) {
      if (!booth) {
        phase = null;
        dialog.close();
        host.remove();
        return;
      }
      if (booth.phase !== phase) {
        phase = booth.phase;
        words.replaceChildren(...scenes[phase](booth, act));
      }
      // The page may have thrown the host out, which leaves the dialog open but not modal.
      if (!dialog.matches(":modal")) {
        dialog.close();
        document.documentElement.append(host);
        dialog.showModal();
      }
      focusFirst();
    },
  };

  function focusFirst() {
    if (words.contains(root.activeElement)) return;
    (words.querySelector("textarea") ?? words.querySelector("h1")).focus();
  }
}
