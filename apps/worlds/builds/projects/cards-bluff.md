# Cards: Bluff

This is the card game Bluff, played online with friends. You put cards face down and say what they are. The others decide whether to believe you. I made it as a quick experiment with Convex, a backend that pushes data to every player as it changes.

## What it does

- Creates a room with a six-character code and an optional password
- Seats two to six players and deals the whole deck between them
- Lets you play any number of cards and call any rank
- Lets players challenge the last call
- Gives the pile to whoever was wrong, who then plays next
- Shows recent moves, past challenges and how many cards each player holds
- Ends the game when someone runs out of cards

## How it works

The rules run on the server as Convex functions. Each move is a mutation that checks whose turn it is, moves the cards and passes the turn. Screens subscribe to queries, so everyone sees the new state without a refresh.

Every move stores both the rank that was called and the cards that were really played. A challenge compares the two. If they do not match, the bluffer takes the pile. If they do, the challenger takes it. If the host leaves the room, the next player becomes the host.

## Good to know

It was built with [Chef](https://chef.convex.dev), Convex's app builder. Treat it as a fun starter and not a finished game: it needs a review before any serious use. There is no public deployment linked, so run it with your own Convex project.
