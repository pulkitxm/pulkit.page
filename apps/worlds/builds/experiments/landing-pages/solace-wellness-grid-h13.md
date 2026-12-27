# Solace Wellness Grid

Solace is a fictional wellness studio that offers breathwork, sound baths, movement and nutrition coaching. Its page is a calm grid of cream, rose, lilac and sage panels with small gaps between them. It introduces the practices and guides, then invites you to book a first session.

## How it works

The layout is a set of CSS grids held together by two variables, one for the gutter and one for the page padding. The hero uses a `740fr 380fr 324fr` split. The practices section is a three-column bento where one card spans two columns and one tile is a picture.

Below 680px both variables become zero and the gaps shrink to a single pixel, so the panels turn into full-width stripes. The guide portraits use a partial `grayscale` filter that clears on hover. The script handles the scroll reveals, the slide-in menu and the form.

## Details to look for

- Hover the strip of practice names to pause it.
- Submit the form with a bad email to see an inline message. A valid one thanks you by first name.
- Hover a practice card and its arrow moves up and to the right.
- The form note is an `aria-live` region, so its text is announced when it changes.
