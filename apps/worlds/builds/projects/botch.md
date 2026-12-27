# Botch

Botch is a small browser that hides in the notch. Hover it and a tabbed browser opens, already signed in with one of your Chrome profiles. Move the pointer away and it folds back up. It is for the quick look at a page that does not deserve a full window.

## What it does

- Opens on hover or click, from the notch or from a small pill on an external display
- Uses the cookies and local storage of the Chrome profile you pick
- Supports tabs, drag to reorder and the usual Chrome shortcuts
- Opens any link in Chrome with the same profile
- Restores your tabs, selected tab and size the next time
- Searches with Google, DuckDuckGo, Bing or Kagi

## How it works

Pages run in WebKit, the engine macOS already has, so the app itself stays small. When you attach a profile, Botch reads Chrome's files on disk and decrypts the cookies with the key from your login keychain. It copies them into a private WebKit data store and refreshes them every five minutes while you use it.

Local storage needed more work. Chrome keeps it in LevelDB with Snappy compression, so Botch has its own small readers for both. Nothing leaves your Mac, and there is no telemetry.

## Good to know

The Mac version needs macOS 14 or later, Apple silicon and Google Chrome. There is a separate Tauri edition for Linux and Windows that imports only cookies. Passwords, extensions, history and bookmarks do not come across. Builds are not notarized, so the install script clears the quarantine flag. Botch started as the Notch Browser in Edith. GPL-3.0.
