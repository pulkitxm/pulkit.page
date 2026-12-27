# Spectral Orbit Novascale

NovaScale is an invented agency that runs paid ads for growing brands. The page is almost black, lit by blurred orbs in red, blue and orange. It runs through testimonials, services, a comparison with other agencies, a three-step process, results and an FAQ.

## How it works

The glow comes from simple circles with a `conic-gradient` background and a heavy blur. In the hero, a cool orb and a warm orb spin in opposite directions at different speeds. The same orbs return behind the service cards, the results panel and the closing call to action.

Three strips scroll sideways. The script doubles the content of each track, then CSS moves it by minus 50% forever. A gradient mask fades the edges. The FAQ is a small accordion: it closes every item, then sets `max-height` on the clicked one from its `scrollHeight`, so the panel can animate to its real size.

## Details to look for

- Open one FAQ answer and the previous one closes, while the plus icon turns.
- Hover the testimonials to stop them from moving.
- On phones the menu drops down from the top and fills the screen.
- Reduced motion does not remove the orbs and strips, it slows them down a lot.
