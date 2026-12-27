# Jev Reader

Jev Reader is a browser extension that explains difficult words on the page you are reading. Click once and it underlines the words that may need help. Hover over one to see a simple meaning, an example, and that example in plain words.

## What it does

- Finds the article text and skips forms, code and navigation
- Picks the meaning that fits the sentence, not the first one in a dictionary
- Has beginner and intermediate reading levels
- Shows progress, cached words and an estimated cost for each run
- Stops or clears everything when you ask
- Follows your system's light or dark theme

## How it works

The meanings are written ahead of time. The extension ships with 191 prepared meanings and their word forms. Jev, a decision model from TypeSafe, only decides which meaning fits the sentence, or skips the word. That means no explanation is made up on the spot.

Underlines are drawn over text ranges, so the page's own text is never replaced. Choices are cached for 30 days under hashed keys, without storing the article. A word with several meanings is cached per context, so "novel" the book and "novel" the idea stay separate.

## Good to know

This is a prototype that you load as an unpacked extension in Chrome or Edge. You need your own TypeSafe API key, and requests can cost money. Text is sent only when you click Analyze. Words outside the built-in list cannot be explained yet, and PDFs, embedded frames and text inside images are not supported.
