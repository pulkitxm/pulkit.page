# ac

Apple ships a tool called `container` that runs Linux containers on a Mac, but it has no answer to `docker compose`. `ac` fills that gap. It runs whole service stacks from one JSON file, and it also covers the everyday commands such as `run`, `build` and `logs`.

## What it does

- Starts and stops a full stack with `ac <project> start` and `ac <project> stop`
- Starts services in order and waits for each one's readiness command
- Runs, builds and inspects single containers without a manifest
- Follows the logs of every service at once, prefixed and colored
- Starts the container daemon when it is needed and stops it when it is not
- Prints JSON from every read command for scripts and coding agents
- Prints its own manual with `ac guide`

## How it works

The interesting part is who owns the daemon. If the daemon is already running, `ac` uses it and never stops it. If it is not, `ac` starts it, writes an ownership file and leaves a small supervisor behind. The supervisor stops the daemon once the last container managed by `ac` is gone, even if that container crashed.

Ownership lives in a file, not in memory, so a second terminal makes the same decision. The count covers all projects.

Apple's tool has no health checks, so each service can declare a `readyCmd` that stands in for one. Unknown fields in a manifest are rejected by name, so typos show up right away.

## Good to know

You need an Apple silicon Mac on macOS 15 or newer, and Apple `container` 1.1.0 or newer. Each container runs in its own small VM, so memory limits cost real RAM. MIT licensed.
