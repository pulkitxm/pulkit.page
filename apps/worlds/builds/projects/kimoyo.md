# Kimoyo

Kimoyo puts more than 400 tools for images, PDFs, audio, video, data and code into one native binary. It replaces the habit of uploading a file to a random website just to resize, merge or convert it. Everything runs on your machine and nothing is uploaded.

## What it does

- Resizes images, merges PDFs, compresses video and converts CSV to JSON from the command line
- Works without ffmpeg, ImageMagick, Ghostscript, Python or Node installed
- Serves a local web app with an editor for each kind of file through `kimoyo serve`
- Gives coding agents the same tools through a built-in MCP server
- Returns structured output from every tool with `--json`
- Keeps past runs as jobs that you can reopen, pin or delete
- Works as a Rust library, so you can call any tool in-process

## How it works

Every tool is declared once in a registry: its name, typed parameters, limits and runner. The CLI command, the MCP schema, the validator, the reference docs and the generic tests all come from that one declaration. Adding a tool never means updating four places by hand.

Formats are handled by Rust crates linked into the binary. Where a format allows it, Kimoyo edits the file instead of re-encoding it. Trimming an MP4 rewrites the container index and copies the frames as they are.

Hundreds of schemas would fill an agent's context, so by default the MCP server exposes four tools that search, describe, run and chain the rest.

## Good to know

It runs on macOS, Linux and Windows, and is MIT licensed. A format is supported only when a mature Rust implementation exists, so some video profiles and audio codecs are out of reach.
