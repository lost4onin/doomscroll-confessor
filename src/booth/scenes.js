import { MAX_CONFESSION } from "../core/confessions.js";

function element(name, properties = {}, ...children) {
  const node = Object.assign(document.createElement(name), properties);
  node.append(...children);
  return node;
}

const heading = (text) => element("h1", { id: "title", tabIndex: -1, textContent: text });
const action = (textContent, onclick) =>
  element("button", { type: "button", textContent, onclick });
const minutes = (count) => (count === 1 ? "a minute" : `${count} minutes`);

/** What each phase puts on the user's side of the screen. Every word is set as text. */
export const scenes = {
  due: (booth, send) => [
    heading("The booth is open."),
    element("p", {
      textContent: `You have been scrolling ${booth.site} for ${minutes(booth.minutes)}.`,
    }),
    element(
      "div",
      { className: "actions" },
      action("Step inside", () => send({ type: "enter" })),
      action("Not today", () => send({ type: "leave" })),
    ),
  ],

  confessing(booth, send) {
    const text = element("textarea", {
      id: "confession",
      required: true,
      maxLength: MAX_CONFESSION,
    });
    const form = element(
      "form",
      {},
      element("label", { htmlFor: "confession", textContent: `What did you do on ${booth.site}?` }),
      text,
      element(
        "div",
        { className: "actions" },
        element("button", { textContent: "Confess" }),
        action("Not today", () => send({ type: "leave" })),
      ),
    );
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (text.value.trim() === "") {
        text.setCustomValidity("Silence is not a confession.");
        text.reportValidity();
        text.setCustomValidity("");
        return;
      }
      send({ type: "confess", text: text.value });
    });
    return [
      heading("Go on."),
      form,
      element("p", { className: "quiet", textContent: "Kept in this browser. Nobody is told." }),
    ];
  },

  penance: (booth, send) => [
    heading("So."),
    element("p", { textContent: booth.reply }),
    element("p", { className: "penance", textContent: booth.penance }),
    element(
      "div",
      { className: "actions" },
      action("It is done", () => send({ type: "atone" })),
      action("I refuse", () => send({ type: "leave" })),
    ),
  ],
};
