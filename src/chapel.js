import { addSite, removeSite } from "./core/state.js";

/**
 * The use cases, and the only writer to storage.
 * `store` reads and writes the state; `grants` answers for the browser's site permissions.
 */
export function createChapel({ store, grants }) {
  let last = Promise.resolve();

  /** One change at a time, or two tabs would overwrite each other. */
  function update(change) {
    const run = last.then(async () => {
      const before = await store.read();
      const after = await change(before);
      if (after !== before) await store.write(after);
      return { before, after };
    });
    last = run.catch(() => {});
    return run;
  }

  return {
    async changeSettings(message) {
      switch (message.type) {
        case "add-site": {
          const { before, after } = await update((state) => addSite(state, message.site));
          if (!after.sites.includes(message.site)) return { ok: false, kind: "not-added" };
          const absorbed = before.sites.filter((site) => !after.sites.includes(site));
          await Promise.all(absorbed.map(grants.release));
          return { ok: true };
        }
        case "remove-site":
          await update((state) => removeSite(state, message.site));
          await grants.release(message.site);
          return { ok: true };
        case "set-threshold":
          await update((state) => ({ ...state, thresholdMinutes: message.minutes }));
          return { ok: true };
      }
    },

    /** Permission can be taken back in the browser's own settings; the list follows. */
    async dropRevoked() {
      await update(async (state) => {
        const held = await Promise.all(state.sites.map((site) => grants.has(site)));
        return held.every(Boolean)
          ? state
          : state.sites.filter((_, i) => !held[i]).reduce(removeSite, state);
      });
    },
  };
}
