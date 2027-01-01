// Shared helpers. There is no separate block list: a site is blocked exactly
// when the user has granted this extension access to it.

const siteFromOrigin = (origin) => origin.match(/^[^:]+:\/\/(?:\*\.)?([^/*]+)\//)?.[1];

async function getOrigins() {
  const { origins = [] } = await chrome.permissions.getAll();
  return origins.filter(siteFromOrigin);
}

export async function getSites() {
  return [...new Set((await getOrigins()).map(siteFromOrigin))].sort();
}

// Shows Chrome's permission prompt, so it must be called straight from a click.
export function requestSite(site) {
  return chrome.permissions.request({ origins: [`*://*.${site}/*`] });
}

export async function removeSite(site) {
  const origins = (await getOrigins()).filter((origin) => siteFromOrigin(origin) === site);
  return chrome.permissions.remove({ origins });
}

// "https://www.Example.com/page" -> "example.com". Returns null if it isn't a website.
export function normalizeSite(input) {
  const text = input.trim();
  if (!text) return null;
  let url;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol)) return null;
  const host = url.hostname.replace(/\.$/, "").replace(/^www\./, "");
  return host === "localhost" || /^[^.*]+(\.[^.*]+)+$/.test(host) ? host : null;
}

// The blocked site that covers this URL (subdomains included), if any.
export function findBlockingSite(url, sites) {
  const host = normalizeSite(url);
  return host && sites.find((site) => host === site || host.endsWith(`.${site}`));
}
