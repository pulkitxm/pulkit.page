# Orbit

Orbit is an open source task manager with issues, boards, sprints, projects and docs. When someone changes something, everyone allowed to see it gets the update right away. It comes from my work at Noveum AI, which owns and sponsors it. I maintain the repo together with Shashank Agarwal.

## What it does

- Tracks issues as a fast list or a drag-and-drop board
- Plans sprints with scope, points, burndown and carryover
- Keeps docs and self-contained HTML pages next to the work they describe
- Shows the whole workspace in a standup view, filtered to one person with a click
- Works from the keyboard, with a command palette and single-key actions
- Links GitHub pull requests to the issues they close
- Lets AI agents read and file work over MCP, with your permissions

## How it works

A change is written to Postgres and gets a sync number that only goes up. It then goes to a realtime hub, which sends it only to the connections allowed to see it. The browser patches its own cache and does not refetch, so your scroll position and selection stay put.

The same domain code serves the REST API, the MCP tools and the realtime hub. An agent therefore never has more access than the person who approved it. The hosted version runs as a Cloudflare Worker with a Durable Object as the hub. With Docker, a separate realtime service uses Redis.

## Good to know

There are no paid tiers, and no billing code in the repo. You can host it yourself, though self-hosting is still marked as a preview. Slack features need extra setup by an operator. Many other people have contributed. Apache-2.0.
