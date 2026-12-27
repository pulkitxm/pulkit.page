# Lumina Minimalist Modern

Lumina is a fictional product analytics tool, and this is its landing page. It is a light, quiet layout with Calistoga headings, one electric blue and a small animated scene of sample charts beside the headline. A dark stats band breaks up the white sections.

## How it works

The hero graphic is a stack of positioned elements, not an image. One ring turns once every 60 seconds and another turns the other way every 90. Three cards drift up and down on 4, 4.5 and 5 second loops, so they never move in step. The bar chart is seven `span` elements with percentage heights.

Framer Motion drives the entrances with one shared easing curve and a 0.1 second stagger. A `useInView` check starts the stats, which count up with an ease-out cubic curve. The featured plan gets its gradient outline from a coloured wrapper with a white card inside it.

## Details to look for

- Watch the hero cards for a few seconds to see their loops slip out of sync.
- Hover a feature card: it lifts, its icon grows and a faint blue tint appears.
- The header turns into a frosted glass bar once you scroll past 16px.
- `MotionConfig` follows the system setting, so reduced motion stops the rings and the drifting cards.
