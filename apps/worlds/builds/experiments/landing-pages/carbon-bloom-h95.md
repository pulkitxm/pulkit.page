# Carbon Bloom

Big type, warm beige and a hot orange dot introduce Carbon Bloom, a made-up digital agency. The page works like a full studio site, with services, selected projects, questions, articles and a large orange footer card. Clients, reviews and contact details are placeholders.

## How it works

Most of the movement comes from `position: sticky`. On screens 1024px and wider, the hero text card sticks near the top while the large picture slides up over it. The three service cards share the same sticky offset with rising `z-index` values, so each one covers the last as you scroll.

The black, white and final black sections have 3rem rounded top corners, and the last two pull up by 2rem to overlap the section before. The questions use a small accordion. The script sets `max-height` to the real height of the answer and closes any other open one.

## Details to look for

- Open a question and its plus sign turns into a minus.
- Hover the row of client names to make it brighter.
- Blocks slide in from the left, right or below, based on a `data-reveal` value.
- Reduced motion stops both scrolling strips and shows all blocks in place.
