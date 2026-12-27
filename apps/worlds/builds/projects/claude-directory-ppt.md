# Claude Directory deck

This repo held a reveal.js presentation about Claude Directory, my collection of interface experiments built with AI. The deck is not available right now. I took it down, along with its promo recordings, while I review where the assets came from and how they are licensed.

## What it does

- Serves a short notice in place of the old deck
- Loads no outside scripts, fonts, images, video or tracking
- Checks itself with a script before anything is published

## How it works

The site is two HTML files with system fonts. A Python script reads both, rejects any media, script or embedded asset, and fails if the old presentation file is still in the repo. It then builds the output folder from an allowlist of exactly those two files.

Nothing goes live on a push. Publishing needs a review, the owner's approval and a deployment started by hand.

## Good to know

The review is tied to the one for the collection itself. A public preview does not give anyone the right to redistribute the work, and generated designs can still involve other people's rights. The script only checks what is in the files. It cannot say whether something is legally fine, so any future version of the deck needs a separate review. Until then, the collection is the better place to look.
