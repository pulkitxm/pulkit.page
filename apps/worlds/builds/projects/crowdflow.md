# CrowdFlow

CrowdFlow predicts where a large venue will get congested and tests what to do about it. It offers a reroute only if that reroute passes a safety review. The demo scenario is a race day at the Silverstone circuit.

## What it does

- Shows operators a live map with cohorts, a heat map and a table of sectors
- Simulates people entering through gates and walking to their viewing areas
- Compares the same crowd with and without a change, such as a reroute
- Models fires and closed gates, walkways or exits, then reroutes the people affected
- Gives spectators a phone app that tells them where to walk
- Runs scenarios and checks from the command line

## How it works

The core package does the simulation, routing, prediction and safety checks. It is deterministic and never touches the network or the disk. To judge a change, it runs two crowds from the same seed, one with the change and one without. Any difference comes from the change itself.

One server hosts the dashboard, the simulator, the API and the WebSocket feed. The AI part can only give advice and cannot skip the safety review. Missing data stays unknown and is never read as an empty space.

The two apps have opposite briefs. The operator screen is dense on purpose. The phone app hides density figures and model confidence, and shows only what helps you decide where to walk next.

## Good to know

I built this with a team: agayushh, menacethakur, namannn04 and Manas-thakur. The repo also has our pitch decks for the online and final rounds. The Silverstone data is a demonstration set, not a surveyed model, so do not use it to run a real event.
