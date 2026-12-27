# Diagram design

[Documentation index](index.md) · [Media budgets](media.md) · [Authoring guide](authoring-guide.md)

Every explanatory graphic on pulkit.blog is drawn from code in [tooling/diagrams](../tooling/diagrams/), so they all share one look and can be redrawn together when the theme changes. Screenshots, photos, and recordings are not diagrams and stay as they are.

Never draw a diagram with text characters in a code block. Code blocks are for text a reader would copy or see on a screen: code, commands, output, folder trees, and lists of API calls.

![A producer sends messages through an exchange to three queues](../apps/blog/assets/content/blogs/async-processing/rabbitmq.webp)

## The idea

A diagram answers one question. If it needs a paragraph to explain it, it is two diagrams.

- One idea per image, with as few boxes as it takes.
- Labels of one to three words. At most one short sentence under the drawing.
- Numbers and names come from the post. Never invent a figure for a diagram.
- No icons, logos, outlines, shadows, gradients, or decoration.
- A tool such as Kafka is shown by what it does, with its name as the title.

## What each shape means

| Shape                        | Meaning                                             |
| ---------------------------- | --------------------------------------------------- |
| Pill                         | A person or a client                                |
| Rounded panel                | A service or a server                               |
| Panel with tiles inside      | Stored data: a database, a table, a file            |
| Row of square tiles          | Messages, requests, or time, one tile for each      |
| Large dim panel behind boxes | A group: one machine, one region, one service       |
| Thin line with an arrow      | A call and its direction                            |
| Line made of small squares   | Data moving on its own: queued, streamed, or copied |
| Blue line                    | The path the post is explaining                     |
| Gray line                    | Everything else                                     |
| Dim panel and a pixel cross  | Failed, skipped, or unreachable                     |

The square tile is the signature. It is the same tile as the activity grid on the portfolio, so a grid, a queue, a hash ring, and a timeline all look related.

## Variety without new colors

Pictures differ by form, not by hue. Pick the form that fits the question:

| Question                        | Form                         | Example                                           |
| ------------------------------- | ---------------------------- | ------------------------------------------------- |
| Who talks to whom?              | Boxes and lines              | `async-processing/async-flow`                     |
| In what order?                  | Sequence between two columns | `communication-protocols/sse-flow`                |
| How long, or how many?          | Rows of tiles                | `communication-protocols/http-1-1-flow`           |
| What changes between two cases? | Two halves with titles       | `circuit-breakers/with-without-comparison`        |
| Which steps apply to which?     | Table of tiles               | `offloading-motion-to-the-gpu/rendering-pipeline` |
| Where does it sit?              | Grid or ring of tiles        | `consistent-hashing/ring`                         |

## Color

One dark palette is used on both the light and the dark site, because each image carries its own background. The values live in [theme.ts](../tooling/diagrams/src/lib/theme.ts).

| Name     | Value     | Use                             |
| -------- | --------- | ------------------------------- |
| `ground` | `#0c0c0c` | Background                      |
| `raised` | `#181818` | Groups and failed panels        |
| `lifted` | `#262626` | Ordinary panels and empty tiles |
| `text`   | `#f4f4f2` | Labels                          |
| `soft`   | `#a2a29e` | Notes and gray lines            |
| `accent` | `#6db6ff` | The line being explained        |

The background is always the dark background of the portfolio, and ordinary panels are neutral grays. Never tint them blue: blue is only for the tiles, panels and lines that carry meaning.

Filled tiles and panels use five blues, from level 1 (dark) to level 5 (nearly white). Brighter means more important, newer, or more. Most drawings need one or two bright panels; if everything is bright, nothing is.

## Type

| Font              | Size     | Use                                          |
| ----------------- | -------- | -------------------------------------------- |
| Geist Pixel       | 30       | Titles and the one number that matters       |
| Geist, weight 600 | 20 to 22 | Labels in boxes                              |
| Geist, weight 500 | 20       | Notes, line labels, and the closing sentence |
| System monospace  | 20       | Keys, addresses, and code                    |

Both Geist files come from the redesigned site, in `apps/worlds/assets/fonts/`.

## Size and spacing

The canvas is 760 pixels wide, the width of an article, and 475 or 570 high. It is exported at twice that size. The renderer picks the height and centers the drawing, leaving at least 40 pixels around it, so a drawing has 680 by 395 or 680 by 490 to work with. Small drawings that sit between two paragraphs are wrapped in `short()` and can also be 285 or 380 high. Panels have a corner radius of 14, groups 16, and tiles none.

## Add or change a diagram

1. Add a drawing to the file for its post in [src/posts](../tooling/diagrams/src/posts/), or in [src/posts/inline](../tooling/diagrams/src/posts/inline/) if it is a small one. Common layouts such as steps, pairs, and trees are in [patterns.ts](../tooling/diagrams/src/lib/patterns.ts). The key is the file name of the image. A new post also needs an entry in [index.ts](../tooling/diagrams/src/posts/index.ts), keyed by its folder under `apps/blog/assets/content/blogs/`.
2. Render it.
3. Look at it at full size and at 350 pixels wide, which is what a phone shows.
4. Reference it in the post with alt text that says what the picture shows, not just its title.

```ts
"cache-hit"(s) {
  const api = s.box(0, 0, 140, 80, "API");
  const cache = s.box(300, 0, 140, 80, "Cache", { level: 4 });
  s.wire(api.port("right"), cache.port("left"), { hot: true, both: true });
  s.note(220, 120, "Found, so the database is not asked");
}
```

```sh
bun run diagrams:render
bun run diagrams:render caching
bun run diagrams:render caching/redis load-balancers/overview
```

Rendering uses headless Chromium. Set `PLAYWRIGHT_CHANNEL=chrome` to use an installed Chrome.

The renderer refuses to write an image when text leaves its box, words touch a line or each other, a line crosses a box, or the drawing is too large. Images that pass go through the same optimizer as `bun run media:optimize` and end up as lossless WebP, usually under 20 KiB. Moving drawings use `frames`, `delay`, and a `progress` from 0 to 1, as in [virtualized-list.ts](../tooling/diagrams/src/posts/virtualized-list.ts), and become an animated WebP.

A full redraw should leave unchanged drawings byte for byte the same. The renderer takes one throwaway capture first, because the first capture after Chromium starts can come out wrong.

Tests check that every drawing has an image of the right shape and that a post uses it.

## When the site theme changes

Change the values in `theme.ts`, run `bun run diagrams:render`, and review the result. Nothing else holds a color.
