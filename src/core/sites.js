const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/;

export const isSite = (value) =>
  typeof value === "string" && value.length <= 253 && DOMAIN.test(value);

/** Turns whatever was typed or pasted into a bare domain, or null. */
export function parseSite(input) {
  const typed = input.trim();
  const url = URL.parse(/^https?:\/\//i.test(typed) ? typed : `https://${typed}`);
  const site = url?.hostname.replace(/^www\./, "");
  return isSite(site) ? site : null;
}

export const covers = (site, host) => host === site || host.endsWith(`.${site}`);

/** The match pattern for a site and its subdomains, https only. */
export const originOf = (site) => `https://*.${site}/*`;
