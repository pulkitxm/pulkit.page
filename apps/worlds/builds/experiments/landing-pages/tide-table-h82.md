# Tide Table

Here is the page for Tide & Table, a fictional seafood restaurant and oyster bar. Navy, cream and pale seafoam carry the coastal theme, with big serif headings. You can read the seasonal menu, see the terrace and send a table request.

## How it works

Behind the hero title stand five tall picture strips with rounded tops. They begin below the edge and slide up when the page loads, each with a different `transition-delay`, so they arrive out of order like waves. The pictures inside use `mix-blend-mode: multiply` at low opacity to stay behind the text.

Each dish in the menu hides a picture card above its row. The card fades in on hover, and its frame turns from a slight tilt to straight. The tilt is different for each row through `:nth-child`. The reservation form only changes its own state in the browser and sends nothing.

## Details to look for

- Hover the dishes one after another to see their pictures appear.
- A Reserve pill stays in the corner and jumps to the booking form.
- Send the form: the button changes to Table Secured and a confirmation line shows up.
- Reduced motion shows the hero strips in place, with no slide.
