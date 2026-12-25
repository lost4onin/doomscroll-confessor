import { advance, wake } from "./core/session.js";
import { covers } from "./core/sites.js";
import { addSite, removeSite } from "./core/state.js";

/**
 * The use cases, and the only writer to storage.
 * `store` and `sessions` read and write; `grants` answers for the browser's site
 * permissions; `watchers` puts the tracking script on the listed sites; `now` is the clock.
 */
export function createChapel({ store, sessions, grants, watchers, now }) {
  let last = Promise.resolve();

  /** One job at a time, or two tabs would overwrite each other. */
  function enqueue(job) {
    const run = last.then(job);
    last = run.catch(() => {});
    return run;
  }

  const update = (change) =>
    enqueue(async () => {
      const before = await store.read();
      const after = await change(before);
      if (after !== before) await store.write(after);
      if (after.sites !== before.sites) await watchers.cover(after.sites);
      return { before, after };
    });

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

    /** A message from a page on `host`. */
    visit: (host, message) =>
      enqueue(async () => {
        const { sites, thresholdMinutes } = await store.read();
        const site = sites.find((listed) => covers(listed, host));
        if (!site) return { ok: false, kind: "not-listed" };
        const all = await sessions.read();
        const time = now();
        const session = advance(wake(all[site], time), {
          ...message,
          now: time,
          thresholdMs: thresholdMinutes * 60_000,
        });
        await sessions.write({ ...all, [site]: session });
        return { ok: true };
      }),

    /** The browser forgets the tracking script when the extension updates. */
    resume: () => enqueue(async () => watchers.cover((await store.read()).sites)),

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
