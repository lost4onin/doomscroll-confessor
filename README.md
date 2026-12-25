# Doomscroll Confessor

A browser extension. Scroll a site you listed for too long and a confessional
opens: you confess, a dry priest answers, and you get a small penance.

## Install

Get a build: either run the two commands under [Build](#build), or, signed in to
GitHub, open the latest green run under
[Actions](https://github.com/lost4onin/doomscroll-confessor/actions), download
`doomscroll-confessor-chromium` and unzip it.

- **Chrome**: open `chrome://extensions`, turn on Developer mode, click Load
  unpacked and pick the folder (`dist/chromium` if you built it).
- **Brave**: the same from `brave://extensions`.
- **Firefox** 128 or newer: open `about:debugging#/runtime/this-firefox`, click
  Load Temporary Add-on and pick `manifest.json` in the Firefox build. It is
  gone after a restart.

The options open by themselves. Add a site, allow it, and reload any tab where
it was already open.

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
A page that scrolls itself counts too. Ten minutes away from a site resets it, but an open booth waits. Confessions stay in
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
