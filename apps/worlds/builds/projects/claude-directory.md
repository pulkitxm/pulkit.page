# Claude Directory

Claude Directory is a collection of interface experiments built with AI. It started because I wanted a reference library of what a coding model can design and build. You can browse the previews, open the live versions and read the source of each one.

## What it does

- Collects 145 projects in nine categories
- Covers landing pages, hero sections, portfolios, components and templates
- Includes shaders, a scroll animation and a 3D walk through a coastal town
- Shows many visual styles, from Swiss and Bauhaus to vaporwave and neo-brutalism
- Keeps each project in its own folder, so you can read or run it alone
- Publishes [live versions](https://claude-directory.pulkitxm.com/) next to the preview gallery

## How it works

Projects are independent. Some are plain HTML and CSS, others are React or Three.js apps with their own `package.json`. A build script goes through the approved list, builds what needs building and publishes only that.

Most of the shared tooling is about rights. Generated code can still end up close to someone else's work, so each project is reviewed before it joins the list. Local assets are recorded with their origin, license and a hash. `make compliance` checks those records, and the build does not run without it. A person still has to review the sources, because a script cannot judge that.

## Good to know

My own code and docs are MIT licensed. Third-party parts keep their own licenses, which are listed in the repo. Contributions need original or properly licensed assets, and must not copy paid templates.
