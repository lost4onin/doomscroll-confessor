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

`dist/chromium` is for Chrome, Brave and Edge, `dist/firefox` for Firefox.

## Permissions

| Permission                      | Why                                                           |
| ------------------------------- | ------------------------------------------------------------- |
| `storage`                       | Keeps your settings in this browser.                          |
| Site access, one site at a time | Asked for when you add a site, given back when you remove it. |

## Licence

MIT, by Akrem Medimagh.
