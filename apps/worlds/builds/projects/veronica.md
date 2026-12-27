# Veronica

Veronica is a desktop control center for Ubuntu. It brings the idea of my Mac app Edith to Linux: a small app plus a library of extensions you choose. The project belongs to Naman Dadhich, and I build it with him.

## What it does

- Tracks spend, tokens and rate limits for Claude, Codex, Cursor and Command Code
- Shows CPU, memory, disks, sensors and processes, with a per-app audio mixer
- Manages any SSH machine: live stats, files, containers and power
- Keeps clipboard history, with color and emoji pickers
- Lists apt, snap and flatpak updates in one place
- Adds a notch to the GNOME top bar with music, notifications and files
- Does the same work from the terminal through `vr`

## How it works

Edith is written in SwiftUI and AppKit, which do not exist on Linux. So Veronica keeps the models, such as the extension catalogue and the rate limit maths, and rebuilds the system layer in Rust on top of Linux services. The interface is React inside Tauri, using the system's own WebKit.

Each extension declares its pages, commands and permissions in a manifest. Its interface runs in a sandboxed frame, and its backend is a separate process. Extensions ship inside the app, so the library works offline. Newer versions come from a signed catalog, and an update that fails its health check rolls back.

## Good to know

It needs Ubuntu 24.04 or later on x86\_64 with GNOME Shell 46 to 50. Log out and back in once after installing to see the notch. There is no account and no telemetry. GPL-3.0 with attribution, copyright Naman Dadhich and me.
