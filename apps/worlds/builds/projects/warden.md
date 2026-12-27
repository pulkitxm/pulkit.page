# Warden

Warden makes dependency changes safer for people and coding agents. When you install one package, a whole tree of other packages comes with it, and their install scripts can run code. Warden looks at the full change first, then gives one decision.

## What it does

- Plans an install and lists every direct and transitive change, without running package code
- Answers with allow, warn, needs approval or block, each tied to an exit code
- Applies the plan with install scripts turned off, then runs your tests
- Restores the root manifest if something fails, and writes a receipt
- Fails a pull request in CI when the dependency graph changed without a receipt
- Explains a single package with `warden explain`
- Checks a code diff against the prompt an agent was given

## How it works

A plan copies the manifest and lockfile to a temporary folder and asks your own package manager to resolve there, with no scripts and no downloads. If the manager cannot do that, Warden walks the registry metadata itself. It compares the result with your lockfile and checks every package that was added or changed.

Coverage is part of the answer. If Warden could only check some of the packages, the plan says so and cannot return allow. Applying replays the exact command that was planned, and refuses if the project's graph has moved since then.

## Good to know

We built Warden as a hackathon team: me, Manas-thakur, Bhavishya-Chaturvedi and menacethakur. It works with npm, pnpm, Yarn and Bun. The docs are honest about the prompt check: its claim matching is not precise enough to block merges. MIT licensed.
