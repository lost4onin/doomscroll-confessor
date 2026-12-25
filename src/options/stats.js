import { perWeek } from "../core/stats.js";
import { lattice } from "../lattice.js";
import { store } from "../store.js";

const WEEKS = 8;
const dayAndMonth = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });

function cell(name, ...children) {
  const node = document.createElement(name);
  node.append(...children);
  return node;
}

function weekRow({ start, confessed, atoned }, most) {
  const week = cell("th", dayAndMonth.format(start));
  week.scope = "row";
  const bar = document.createElement("span");
  bar.className = "bar";
  bar.style.width = `${(confessed / most) * 80}%`;
  const count = cell("td", ...(confessed > 0 ? [bar] : []), String(confessed));
  return cell("tr", week, count, cell("td", String(atoned)));
}

async function render() {
  const weeks = perWeek((await store.read()).confessions, Date.now(), WEEKS);
  const most = Math.max(...weeks.map(({ confessed }) => confessed));
  const { confessed } = weeks.at(-1);
  document.getElementById("weeks").hidden = most === 0;
  document
    .querySelector("#weeks tbody")
    .replaceChildren(...weeks.map((week) => weekRow(week, most)));
  document.getElementById("summary").textContent =
    most === 0
      ? "Nothing confessed in the last eight weeks. Either you are well or you clicked Not today."
      : `${confessed} ${confessed === 1 ? "confession" : "confessions"} this week.`;
}

document.getElementById("screen").append(lattice());
chrome.storage.local.onChanged.addListener(render);
render();
