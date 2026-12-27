# Voltaic Grid Advisory

Voltaic is an imaginary business consultancy with a loud side. Putty grey and white tiles hold the content, while electric lime, lavender, pink and pale yellow mark the parts that matter. The page covers services, a client quote, past results and articles.

## How it works

The four service cards stack as you scroll. Each one is `position: sticky` with the same top offset of 100px, so the next card slides over the last like sheets of paper. Every card has its own background colour. Below 1024px they switch to a normal list.

The articles run in a loop. The HTML holds the four cards twice, and the track moves by minus 50% over 34 seconds behind a mask that fades both sides. Because colours are set with `:nth-child(4n)` patterns, the copies match the originals. The results list keeps one row bright and dims the others.

## Details to look for

- Scroll slowly through the services to see the coloured cards cover each other.
- Click a row in the portfolio list to make it the active one. Its dark icon chip turns too.
- Hover the articles to stop the loop and read a card.
- Reduced motion stops the article loop and shows all sections without the slide.
