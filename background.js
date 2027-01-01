import { findBlockingSite, getSites } from "./sites.js";

const blockedPath = (site) => `/blocked.html?site=${encodeURIComponent(site)}`;

// Network rules stop pages before they load.
async function updateRules() {
  const sites = await getSites();
  const addRules = sites.map((site, i) => ({
    id: i + 1,
    condition: { requestDomains: [site], resourceTypes: ["main_frame", "sub_frame"] },
    action: { type: "redirect", redirect: { extensionPath: blockedPath(site) } },
  }));
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = [...new Set([...existing, ...addRules].map((rule) => rule.id))];
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}

// Backstop for pages that never hit the network rules: tabs that were already
// open, and pages served by a site's own service worker or the back/forward cache.
// Chrome only reveals a tab's URL here if the user granted access to that site.
async function checkTab(tabId, url) {
  const site = url && findBlockingSite(url, await getSites());
  if (!site) return;
  // The tab may have closed in the meantime.
  await chrome.tabs.update(tabId, { url: chrome.runtime.getURL(blockedPath(site)) }).catch(() => {});
}

// Run updates one at a time so the newest list always wins.
let queue = Promise.resolve();
function apply() {
  queue = queue
    .then(async () => {
      await updateRules();
      const tabs = await chrome.tabs.query({});
      await Promise.all(tabs.map((tab) => checkTab(tab.id, tab.url)));
    })
    .catch((error) => console.error("Could not apply the block list:", error));
}

chrome.runtime.onInstalled.addListener(apply);
chrome.runtime.onStartup.addListener(apply);
chrome.permissions.onAdded.addListener(apply);
chrome.permissions.onRemoved.addListener(apply);
chrome.tabs.onUpdated.addListener((tabId, { status, url }, tab) => {
  if (url || status) checkTab(tabId, url ?? tab.url);
});
