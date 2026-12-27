# Quinjet

Quinjet is a keyboard-first Git interface for the terminal. It finds the repository you are in, watches it for changes, and puts the changes list, diffs, history and pull requests on one screen. The changes list is inspired by the one in VS Code.

## What it does

- Shows live changes with staging, branches, stashes and commit history
- Renders syntax-highlighted diffs, unified or side by side
- Opens a pull request by number, with its conversation, changed files and checks
- Tails check logs while CI is still running
- Exposes every Git and GitHub action as a subcommand with `--json` and `--watch`
- Lets coding agents drive it over MCP after `quinjet mcp install`
- Runs on a remote machine over SSH with `--remote`

## How it works

The render path never starts Git or walks the filesystem. The interface only changes state in memory and draws the visible rows. Git work goes to a background worker, and every request carries a generation number, so a late answer to an old question is dropped.

The terminal interface and the subcommands share one command vocabulary. Pressing a key and running `quinjet status --json` go through the same code, so the two cannot drift apart. File watcher events settle for 250 milliseconds before one status refresh, and patch reads have a size cap so a huge diff cannot eat all the memory.

It drives your own Git. Your config, credentials, SSH keys and hooks work as they are.

## Good to know

It runs on macOS, Linux and Windows, and is in most package managers. Git is required, and pull requests need the GitHub CLI. A true-color terminal and a Nerd Font are recommended. MIT licensed.
