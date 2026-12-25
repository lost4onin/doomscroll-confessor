import { readState } from "./core/state.js";

const KEY = "state";

const SESSIONS = "sessions";

/** Visits in progress, by site. Held in memory by the browser and gone when it closes. */
export const sessions = {
  async read() {
    return (await chrome.storage.session.get(SESSIONS))[SESSIONS] ?? {};
  },
  write: (all) => chrome.storage.session.set({ [SESSIONS]: all }),
};

/** The state in `chrome.storage.local`. Pages read it; only the worker writes. */
export const store = {
  async read() {
    return readState((await chrome.storage.local.get(KEY))[KEY]);
  },
  write: (state) => chrome.storage.local.set({ [KEY]: state }),
};
