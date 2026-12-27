# Jev Chess Agent

Jev Chess Agent plays bot games on chess.com by itself. Jev, a decision model from TypeSafe, picks every move from the full list of legal moves. I wanted to see how far a model that only makes choices could get in a real game.

## What it does

- Opens Chrome, starts a bot game and plays it to the end
- Records the match as video, with an optional 4K export
- Saves the game as a PGN with a log of every decision
- Audits a finished game to confirm that each move was Jev's own answer
- Can also run as a Chrome extension with a local dashboard
- Refuses to play against people

## How it works

The runner reads the move list from the page, and chess.js works out the legal moves. Each option gets a short factual note, such as what it captures or what it might lose. Jev picks one. If the pick loses material while a safer move exists, it gets one warning and a second try. Its final answer is always played, even when it is bad.

There is also an assisted mode, where Stockfish scores each legal move and Jev sees those scores before choosing. No move is ever swapped or hidden.

## Good to know

The wins came with help. With Stockfish advice, Jev beat the Advanced bot three times and the Maximum bot once. Without an engine it lost to Maximum, and its latest engine-free trials were all losses. Those few wins are not a reliable win rate. You need Node.js 22, desktop Chrome and a paid TypeSafe key. It is a local prototype, and changes on chess.com can break it.
