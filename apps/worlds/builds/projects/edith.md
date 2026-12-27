# Edith

Edith is a Mac app that brings many small utilities into one window. Coding agents, terminals, remote machines, music, clipboard and downloads each live in their own extension. You turn on only the ones you need.

## What it does

- Offers more than 40 extensions that you install, enable and remove one by one
- Tracks coding agent usage: limits, cost, tokens and projects
- Connects to your machines over SSH, with files, Docker, services and terminals
- Edits, converts and compresses images, PDFs, video and audio in Studio
- Keeps clipboard history, a launcher, calendar, camera controls and window tools
- Does the same work from the terminal through the `ed` command
- Lets coding agents use it over MCP

## How it works

Extensions are separate packages. Installing one downloads it and checks that it is compatible. Disabling one stops its work and keeps your data. Removing one deletes the package files but still keeps your data.

The `ed` command reaches everything the interface reaches. The MCP server is built on top of it: each command becomes one tool, runs with JSON output and returns the result unchanged. Commands that change or delete something only show a preview until the caller confirms, so an agent that forgets to confirm changes nothing.

Closing the window keeps enabled background work running. Quitting the app stops it.

## Good to know

Edith needs macOS 14 or later on Apple silicon, and it updates itself. The app's source is closed. The public repo is its community home, with the docs, agent skills, bug reports and feature requests.
