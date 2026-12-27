# Cards: Rummy

This is an online table for Rummy. Players join a room, get their hands and take turns picking and discarding cards. It is an experiment with Convex, which keeps every player's screen in sync without extra networking code.

## What it does

- Lists open rooms that players can join, with a ready switch
- Lets only the host start the game, with at least two players
- Deals 13 cards each for up to four players, or 10 each for bigger tables
- Adds a second deck when more than four people play
- Includes printed jokers and picks a random wild joker for each game
- Lets you draw from the closed or the open pile, then discard
- Sorts your hand by suit and rank

## How it works

The deck, the piles and the hands live on the server. Drawing and discarding are Convex mutations that check that you are signed in, sitting in the room and playing on your turn. Each client subscribes to the game state, so a discard shows up for everyone right away.

Rooms, seats and game state are kept in separate tables, and the room records which game it is for. That leaves space to add other card games later. Every pick and discard is also written to a move history.

## Good to know

It was built with [Chef](https://chef.convex.dev), Convex's app builder, and it is not finished. You can draw and discard, but declaring a winning hand and scoring are not there yet. There is no public deployment linked, so run it with your own Convex project.
