# Snip And Snout Grooming

Chunky borders, hard shadows and bright teal, coral and mustard give this pet grooming page its cartoon feel. Snip & Snout is a made-up studio. The page lists three services, shows customer reviews and ends with a booking form.

## How it works

Every box shares the same recipe: a 2.5px dark border and a solid offset `box-shadow` with no blur. Buttons move toward their shadow on hover while the shadow shrinks, so they look pressed. Most transitions use a `cubic-bezier` that overshoots, which gives the motion a small bounce.

The service cards sit in a fanned deck, rotated by a few degrees and pulled together with `translateX`. The script builds the word strip and two rows of reviews from arrays, and repeats each list so it can loop. The two review rows scroll in opposite directions.

## Details to look for

- Hover a service card to straighten it, lift it and grow its shadow.
- Point at the reviews and both rows pause so you can read them.
- Request an appointment: the button shows Sending Request, turns teal with Request Sent, then resets.
- With reduced motion on, sections are visible straight away and do not slide in.
