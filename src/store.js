import { readState } from "./core/state.js";

const KEY = "state";

/** The state in `chrome.storage.local`. Pages read it; only the worker writes. */
export const store = {
  async read() {
    return readState((await chrome.storage.local.get(KEY))[KEY]);
  },
  write: (state) => chrome.storage.local.set({ [KEY]: state }),
};
