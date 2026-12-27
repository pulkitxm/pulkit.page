# rasp

rasp checks, formats, lints and spell checks every language in a repository. It also runs your git hooks and your CI pipeline. I built it to replace the pile of linters, formatters and hook managers that every project collects.

## What it does

- Catches secrets, conflict markers, invisible Unicode, debug leftovers and broken JSON or TOML
- Formats and lints with `rasp fmt` and `rasp lint`, compatible with tools like Prettier, Biome, gofmt and RuboCop
- Rechecks what changed, and what depends on it, after every save with `rasp watch`
- Searches files, counts lines and checks spelling with the behavior of ripgrep, fd, tokei and typos
- Runs git hooks and cached, parallel pipelines from one `rasp.toml`
- Imports your existing CI with `rasp ci import`, so you can run it before you push
- Talks to editors through a language server and to coding agents through hooks and MCP

## How it works

rasp walks the repository in parallel and sends each file to the right engine. For many languages that engine is inside the binary. Some of that code comes from other open source projects: oxc and ruff are vendored, ripgrep powers search, and the Dart formatter is a port of dart\_style. The repo lists every origin and keeps each license.

The Ruby side is a port of RuboCop's cops, checked against the real RuboCop on whole projects. Languages such as shell, Java and Kotlin use pinned official tools, and `cargo clippy`, `go vet` and `dart analyze` run from your own toolchain.

## Good to know

It runs on macOS 12 or later, Linux and Windows. It can import settings from husky, lefthook, pre-commit, ESLint, Black, isort and Flake8. CI steps that need secrets, services or a deploy target stay on hosted CI. MIT licensed.
