# Grove Kitchen Fresh

Grove Kitchen is a fictional fresh dog food service that cooks in small batches and delivers chilled. Its page feels like a neighbourhood deli, with cream and kraft paper tones, forest green, italic serif accents and a light grain over everything. It sells recipes, explains the process and answers questions.

## How it works

Everything lives in one HTML file. Recipes, quotes, offers and FAQ entries are arrays that the script turns into cards. The grain is a fixed layer with an inline SVG noise filter that repeats every 160px.

The hero swaps between three backgrounds every five seconds with an opacity transition, while the main card pops in from a smaller scale. In-page links are handled by one function that closes the menu and scrolls to the section minus 70px, so the fixed header never covers a heading. The offer ticker holds two copies of its content and pauses on hover.

## Details to look for

- Press Menu: its two bars cross into an X and a card rises in the bottom left corner.
- Click anywhere outside that card to close it.
- Add to box confirms with a tick for a moment, then resets itself.
- The giant FRESH. in the footer bounces letter by letter.
