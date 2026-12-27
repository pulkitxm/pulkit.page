# Atelier Press

Thin black rules divide this page like a printed sheet. It presents Atelier Press, a fictional membership of creative workspaces, with four kinds of space, a short manifesto and three membership plans. The paper is warm cream, the type is dark and one orange-red accent marks numbers and details.

## How it works

The ruled look comes from borders alone. The main wrapper is capped at 1440px and has a line down each side, and every section adds its own dividers. In the two-column grid of spaces, `:nth-child(odd)` cells draw the centre line, so it never doubles up. The hero splits into 62.7 and 37.3 percent columns.

There is very little script, and it sits at the end of the HTML file. One part uses an `IntersectionObserver` to fade sections in once. The other opens the mobile menu. The strip of workspace names is a doubled list that moves left by half its width.

## Details to look for

- Hover a space to zoom its picture and nudge the arrow up and to the right.
- The strip of names pauses while the pointer is over it.
- Below 860px the grids become one column, and the vertical rules turn into horizontal ones.
- Reduced motion stops the strip and shows every section at once.
