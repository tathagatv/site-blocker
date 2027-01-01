# Site Blocker

A Chrome extension that blocks the sites you choose. It has access to no sites until you add one, and then only to the ones you've added.

## Install

1. Download or clone this repo and keep the folder somewhere permanent.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose this folder.
4. Optional: to block in Incognito too, open the extension's **Details** and turn on **Allow in Incognito**.

## Use

Click the Site Blocker icon in the toolbar (it may be under the puzzle-piece menu).

- **Add a site:** type it (`example.com` or a full link) and click **Block**, or click **Block this site** while you're on it. Chrome then asks you to give the extension access to that site. Click **Allow** to block it.
- **Unblock a site:** click **Remove** next to it. This also takes away the extension's access to the site.

Blocking a site also blocks its subdomains, and closes off tabs that already have it open.

## Permissions

- **Sites you add:** needed to replace their pages with the "blocked" page. Chrome describes this as "read and change your data" on that site; the extension never reads page content.
- **`activeTab`:** lets the popup see the address of the tab you're on when you click the icon, for the **Block this site** button.
- **`declarativeNetRequestWithHostAccess`:** lets it block pages, but only on sites you've added.

The extension makes no network requests. Your block list is just the set of sites you've allowed, kept by Chrome.

After changing the code, click the reload icon on the extension's card in `chrome://extensions`.
