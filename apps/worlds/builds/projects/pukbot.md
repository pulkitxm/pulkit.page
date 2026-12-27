# Pukbot

Pukbot is a command line tool that lets coding agents work on GitHub in a controlled way. Comments, issues and workflow runs go through a GitHub App, so nobody has to hand an agent the App's private key. Commits and pull requests go through your own GitHub CLI session, so they stay yours.

## What it does

- Creates, edits and reacts to comments and issues, with image and video attachments
- Commits staged changes through the GitHub API with `pukbot commit create`
- Opens, reviews and squash-merges pull requests, including stacked ones
- Manages refs, tags and releases
- Dispatches workflows and follows their logs until they finish
- Accepts typed JSON requests through `pukbot apply`, with `--dry-run`
- Lists everything it can do with `pukbot capabilities --json`

## How it works

The CLI never sees the App's private key or an installation token. For App operations it starts a workflow in a protected GitHub Actions environment. That workflow creates a short-lived token for one repository, does the work and throws the token away. The CLI follows the run, shows failed logs and returns a failing exit code if something breaks.

Every result says who authored it, you or the App. Staged commits land exactly as staged, including executable bits, symlinks and binary files. Afterwards your local branch moves with a soft reset, so the working tree is never touched.

## Good to know

You need the GitHub CLI, signed in, and the Pukbot App installed on the repositories you want it to work in. Merges are squash only. Local media is uploaded publicly, so do not attach anything private. Every comment ends with a footer that says it was automated. MIT licensed.
