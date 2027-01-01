import { findBlockingSite, getSites, normalizeSite, removeSite, requestSite } from "./sites.js";

const $ = (id) => document.getElementById(id);
const say = (text) => ($("message").textContent = text);

// Opening the popup reveals the current tab's URL (activeTab), and no others.
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const currentSite = normalizeSite(tab?.url ?? "");
let sites = [];

async function render() {
  sites = await getSites();
  $("list").replaceChildren(
    ...sites.map((site) => {
      const name = document.createElement("span");
      name.textContent = site;
      const remove = document.createElement("button");
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", `Remove ${site}`);
      remove.onclick = async () => {
        await removeSite(site);
        say(`${site} is no longer blocked.`);
      };
      const item = document.createElement("li");
      item.append(name, remove);
      return item;
    }),
  );
  $("empty").hidden = sites.length > 0;
  $("current").hidden = !currentSite || Boolean(findBlockingSite(currentSite, sites));
  $("current").textContent = `Block this site (${currentSite})`;
}

// Chrome may close the popup while its prompt is open. That's fine: the
// background worker starts blocking as soon as access is granted.
async function add(site) {
  const existing = findBlockingSite(site, sites);
  if (existing) return say(`${existing} is already blocked.`);
  try {
    const granted = await requestSite(site);
    say(granted ? `${site} is now blocked.` : `${site} was not blocked: access wasn't allowed.`);
    if (granted) $("input").value = "";
  } catch (error) {
    say(`Could not block ${site}: ${error.message}`);
  }
}

$("form").onsubmit = (event) => {
  event.preventDefault();
  const site = normalizeSite($("input").value);
  if (site) add(site);
  else say("Enter a site like example.com.");
};
$("current").onclick = () => add(currentSite);
chrome.permissions.onAdded.addListener(render);
chrome.permissions.onRemoved.addListener(render);

render();
