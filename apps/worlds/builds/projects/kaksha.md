# Kaksha

My mother teaches at a government school in India, and she was making the timetable for the whole school on paper. Kaksha is the app I built for her. It does not generate a timetable. It lets her build one the way she always has, and tells her when a teacher is booked in two places at once.

## What it does

- Shows each class as a grid, with sections down the side and periods across the top
- Lists every clash with the teacher, the periods and the days involved
- Shows each teacher's weekly load as a bar
- Handles elective slots that split into several subjects at once
- Renders one teacher's week as an image to share on WhatsApp
- Keeps notes next to the timetable

## How it works

The repo has three parts. `core` holds the schemas, clash detection and other shared logic. `server` is an Express API over Postgres. `mobile` is the Expo app, laid out for Android tablets because that is what teachers at her school carry. The staff room does not have reliable wifi, so the app is built offline first.

Every read passes through a Zod schema. A bad row fails loudly and never shows up as a blank in the middle of a timetable. Days and teacher assignments are real tables, so "who teaches on Monday" is a simple query. Clash detection is a plain function over the entries.

## Good to know

The spec was a handwritten list on school notepaper, and the first version came together in one night. Android builds are on the GitHub releases page. The web version is offline right now. I wrote the full story on [my blog](https://pulkit.blog/kaksha/).
