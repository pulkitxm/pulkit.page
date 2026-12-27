# Aegis Console

Aegis is a fictional security platform, and this page sells it by showing the product early. Under the headline sits a mock console with counters, a line chart and node statuses. White space, black pills and one bright lime accent run through the features, workflow, pricing and footer.

## How it works

The console is real HTML, laid out with a one-to-two column grid. Its chart is an inline SVG. The script reads the line's length with `getTotalLength()`, hides it with `stroke-dashoffset`, then lets it draw itself over 1.8 seconds when the console comes into view.

Separate `IntersectionObserver` instances handle the section reveals, the console and the number counters. Counters take a target, decimal places and a suffix from data attributes, so one function covers whole numbers, percentages and decimals. The faint square grid behind the hero is two linear gradients, faded out towards the edges with a radial CSS mask.

## Details to look for

- Watch the chart line draw and the progress bar fill when the console arrives.
- Hover "Platform" in the nav to open a small panel of links.
- The risk bars and the resolved playbook in the three-step section are sample data built with CSS.
- Below 920px the nav becomes a sliding sheet, and reduced motion shows the finished chart and numbers.
