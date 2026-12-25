/** Small, harmless, and possible from a chair or near one. Ids are stored, so keep them. */
const PENANCES = {
  water: "Drink a glass of water. All of it. Standing up.",
  window: "Look out of a window until something moves.",
  stand: "Stand for two minutes. No screen. Just stand there like it is 1994.",
  message: "Write to one person you like. Ask a question. Wait for the answer.",
  dish: "Wash one dish. Not the easy one.",
  breath: "Take ten slow breaths and count them. If you lose count, begin again.",
  tidy: "Put three things back where they live.",
  page: "Read one page of something printed on paper.",
  stretch: "Stretch your neck, then your hands. They have been working for someone else.",
  tomorrow: "Write down the first thing you will do tomorrow. On paper.",
  room: "Leave the phone here and walk to another room and back.",
  tab: "Close one tab you have been saving for later. You know which.",
};
const IDS = Object.keys(PENANCES);

export const isPenance = (id) => Object.hasOwn(PENANCES, id);
export const penanceText = (id) => PENANCES[id];

/** Picks a penance other than the previous one. */
export function pickPenance(previous, random) {
  const fresh = IDS.filter((id) => id !== previous);
  return fresh[Math.floor(random() * fresh.length)];
}
