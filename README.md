# Doomscroll Confessor

A browser extension. Scroll a site you listed for too long and a confessional
opens: you confess, a dry priest answers, and you get a small penance.

Being built in slices; [ROADMAP.md](ROADMAP.md) says what works so far.

## Build

Needs Node 22 or newer.

```sh
npm ci
npm run build
```

`npm run test:e2e` drives the built extension in a real Chromium
(`npx playwright install chromium` once, first; `E2E_CHANNEL=msedge` uses the installed Edge instead).

`dist/chromium` is for Chrome, Brave and Edge, `dist/firefox` for Firefox.

## What counts

Time counts while the tab is visible and you scrolled in the last 30 seconds.
Ten minutes away from a site resets it. Confessions stay in
this browser: the newest 500 are kept, then the oldest are forgotten.
The options page can export or delete them all.
The priest gets stranger with every confession on the same day.

## Permissions

| Permission                      | Why                                                            |
| ------------------------------- | -------------------------------------------------------------- |
| `storage`                       | Keeps your settings and confessions in this browser.           |
| `scripting`                     | Puts the scroll timer on the sites you listed, and only there. |
| Site access, one site at a time | Asked for when you add a site, given back when you remove it.  |

## Licence

MIT, by Akrem Medimagh.
