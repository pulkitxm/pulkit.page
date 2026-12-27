# Slate Stone Architectural

Slate & Stone is an imaginary property advisory run by a fictional agent, Elias Morand. The page looks like a printed catalogue, with off-white paper, thin rules between columns and one rust-coloured accent. It shows three residences, four services and an enquiry form.

## How it works

Most sections share one uneven split, a grid of `62.7% 37.3%` that also comes in a mirrored version. A thin vertical rule sits between the halves. This keeps the hero, the residences heading and the advisory section on the same lines.

On load, the script adds a `loaded` class to the body. The headline lines then rise and sharpen from a 6px blur, each a little later than the last. The hero picture opens from top to bottom by animating `clip-path: inset()`. Further down, an `IntersectionObserver` reveals blocks using a `data-delay` value and starts the statistics.

## Details to look for

- Open the menu on a phone: the links rise in one by one, and Escape closes it.
- Send the enquiry form with a name filled in and the thank you line uses your first name.
- The form message sits in an `aria-live` region, so screen readers announce it.
- Below 820px the split layout drops its rules and stacks into one column.
