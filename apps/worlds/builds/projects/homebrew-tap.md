# Homebrew tap

This is the Homebrew tap for my projects. It is a small package index: Homebrew reads it to know where to download each tool and how to install it.

## What it does

- Installs Quinjet with `brew install pulkitxm/tap/quinjet`
- Installs Kimoyo with `brew install pulkitxm/tap/kimoyo`
- Installs rasp with `brew install pulkitxm/tap/rasp`
- Installs orbweave with `brew install pulkitxm/tap/orbweave`

## How it works

The files are generated, so I do not edit them by hand. The Kimoyo formula and the orbweave cask update from each project's latest GitHub release. The orbweave cask installs the app and the command on macOS, and only the binary on Linux.
