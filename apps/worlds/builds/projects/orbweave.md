# orbweave

orbweave is a small browser built in Rust on the web engine your system already has. People get a vertical sidebar and Spaces. Coding agents get the same browser through a command line and MCP. I plan to use it as my own daily browser.

## What it does

- Keeps cookies, storage, theme, pinned tabs and folders separate in each Space
- Has a command bar, split view and peek, in the style of Arc
- Lets agents work in hidden tabs, in parallel, with your signed-in sessions
- Fills passwords and 2FA codes from the OS keychain without showing them to the agent
- Browses inside the terminal with `orbweave term`, over SSH too
- Records tabs to video with the cursor, clicks and captions
- Makes encrypted, scheduled backups to a folder, a cloud drive or GitHub

## How it works

One binary plays several roles, chosen by its arguments. It can be the browser, a headless server for agents, a CLI client or an MCP bridge. The clients find the running browser through a small endpoint file and talk to it over a local socket.

Every action is a command in one registry. The CLI, its help text and the MCP tools are all built from it. Browser state lives in one place on the main thread, and there is no async runtime.

The dependency list is short on purpose: serde, serde\_json and thin bindings to system APIs. Encryption, compression and secret storage come from the operating system. Idle tabs go to sleep and old ones get archived.

## Good to know

This is not a final release. It is in active development and not ready to be your personal browser yet. Builds exist for macOS, Linux and Windows. MIT licensed.
