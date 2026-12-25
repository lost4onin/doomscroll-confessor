import { covers, originOf, parseSite } from "../core/sites.js";
import { isThreshold, MAX_SITES, THRESHOLD } from "../core/state.js";
import { lattice } from "../lattice.js";
import { store } from "../store.js";

const $ = (id) => document.getElementById(id);
const say = (text) => ($("notice").textContent = text);
const send = (message) => chrome.runtime.sendMessage(message);

let sites = [];

function siteRow(site) {
  const row = document.createElement("li");
  const name = document.createElement("span");
  name.textContent = site;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", `Remove ${site}`);
  remove.addEventListener("click", async () => {
    const { ok } = await send({ type: "remove-site", site });
    say(ok ? `${site} is off the list.` : `Could not remove ${site}. Try again.`);
    $("site").focus();
  });
  row.append(name, remove);
  return row;
}

async function render() {
  const state = await store.read();
  sites = state.sites;
  $("threshold").value = state.thresholdMinutes;
  $("sites").replaceChildren(...sites.map(siteRow));
  $("none").hidden = sites.length > 0;
}

/** Why a site cannot be added, or null when it can. */
function objection(site) {
  if (!site) return "That is not a site. Try something like example.com.";
  const listed = sites.find((other) => covers(other, site));
  if (listed) return `${listed} is already on the list.`;
  if (sites.length >= MAX_SITES) return `${MAX_SITES} sites is the limit.`;
  return null;
}

$("add").addEventListener("submit", async (event) => {
  event.preventDefault();
  const site = parseSite($("site").value);
  const problem = objection(site);
  if (problem) return say(problem);
  // Must be the first thing awaited: the browser only asks while the click is fresh.
  const allowed = await chrome.permissions.request({ origins: [originOf(site)] });
  if (!allowed) return say(`${site} was not added: the browser needs your permission first.`);
  const { ok } = await send({ type: "add-site", site });
  if (!ok) return say(`Could not add ${site}. Try again.`);
  $("site").value = "";
  say(`${site} is on the list. Reload any tab where it is already open.`);
});

Object.assign($("threshold"), { min: THRESHOLD.min, max: THRESHOLD.max });
$("threshold").addEventListener("change", async () => {
  const minutes = $("threshold").valueAsNumber;
  if (!isThreshold(minutes)) {
    $("patience").textContent = `Pick a whole number from ${THRESHOLD.min} to ${THRESHOLD.max}.`;
    return;
  }
  const { ok } = await send({ type: "set-threshold", minutes });
  $("patience").textContent = ok ? "Saved." : "Could not save that. Try again.";
});

$("export").addEventListener("click", async () => {
  const { confessions } = await store.read();
  const file = new Blob([JSON.stringify(confessions, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "confessions.json";
  link.click();
  // Not at once: a browser may still be reading it.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
});

$("delete").addEventListener("click", async () => {
  if (!confirm("Delete every confession? This cannot be undone.")) return;
  const { ok } = await send({ type: "delete-confessions" });
  $("kept").textContent = ok ? "All gone." : "Could not delete them. Try again.";
});

$("screen").append(lattice());
chrome.storage.local.onChanged.addListener(({ state: { oldValue, newValue } }) => {
  // A confession elsewhere should not redraw the form under someone's cursor.
  const settings = (value) => JSON.stringify([value?.sites, value?.thresholdMinutes]);
  if (settings(oldValue) !== settings(newValue)) render();
});
render();
