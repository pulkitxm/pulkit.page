# X Chat Exporter

X Chat Exporter saves an X conversation as a web page you can open offline. One click gives you a zip with the full chat and its images, videos, avatars and fonts. The page looks like the real chat because it reuses the chat's own markup and styles.

## What it does

- Scrolls through the whole conversation for you and records every message
- Keeps shared posts, replies, reactions, dates and system notices
- Saves media from end-to-end encrypted chats
- Opens photos and videos full screen in the exported page
- Adds a report with message counts and whether it reached the start
- Falls back to recording while you scroll by hand

## How it works

X only keeps the visible part of a chat in the page. A content script watches messages as they appear and merges each window into one ordered list. Scrolling uses real browser events through the `debugger` permission, which is why the browser shows a debugging banner while it runs.

Media in encrypted chats never has a normal download link. The extension reads the decrypted copy from the page. Then it downloads the other media, points every link at local files and packs it all with a zip writer I wrote for it.

An export finishes only when it reaches the start of the chat. If it stalls, it waits for you, and if it still falls short, the report says so.

## Good to know

You build it with Bun and load it as an unpacked extension in Chrome, Edge, Brave or Dia. Nothing is uploaded anywhere. Stay on the chat tab while it scrolls.
