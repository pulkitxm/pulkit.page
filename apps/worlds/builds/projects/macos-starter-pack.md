# macOS Starter Pack

This is a template for native Mac apps. It gives you a small working app with a sidebar, a home screen and settings. It also gives you the part that usually takes longer: tests, CI checks and a signed release pipeline.

## What it does

- Starts you with a SwiftUI app: sidebar, home, detail pages and a tabbed Settings window
- Renames the app and its bundle identifier with one `make rename` command
- Tests the models, the store and the layout of every screen
- Builds a DMG on every pull request that you can download from the run
- Publishes a release with a checksum when the app changes on `main`
- Scans for leaked secrets, risky code and vulnerable dependencies

## How it works

The app is a Swift package with no dependencies. A Makefile runs the same steps on your machine and in CI, so `make ci` tells you what the pull request will say. `make verify` checks the built bundle and fails if the binary grows past a 500 KB budget.

Signing works at three levels. With no setup, releases are signed ad hoc. Add your own certificate as a repository secret and the same workflow uses it. Add a Developer ID and an App Store Connect key, and it notarizes the app too.

## Good to know

You need macOS 15 or later and Xcode 16 or later. Click "Use this template" on GitHub to start. Code comments fail the build, which is a house rule you may want to remove. MIT licensed.
