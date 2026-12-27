# Bold Typography Design System

OBELISK is a fictional type-first design system, and this page is its manifesto. Huge tight Inter Tight headlines sit on near-black, with a single vermilion accent and no rounded corners or shadows. Sections cover the manifesto, process, a type specimen, plans, a journal and questions.

## How it works

Colours are CSS variables, so the final section can add one `theme-invert` class and flip to a warm white poster while its components stay the same. The Tailwind config sets every radius to zero and defines a type scale that runs up to 10rem.

Motion lives in one file: a sharp `cubic-bezier(0.25, 0, 0, 1)` curve, a fade-up variant and an 80ms stagger, all played through Framer Motion. In the hero, `useScroll` and `useTransform` move the giant "001" numeral up by 160px and fade it as you scroll. Depth comes from a second copy of a numeral, offset by 2px in the border colour.

## Details to look for

- Hover a main link and its accent underline stretches from 100% to 110%.
- Hover the process steps to snap the large numbers from grey to vermilion.
- Press Tab at the top of the page to find a skip link.
- On small screens the menu becomes a full-screen list and locks page scroll.
