# pulkit.blog

This repo hosts the built version of my blog. It holds finished HTML, images and styles, and no source. I write about system design, frontend work and the things I build.

## How it works

The posts are Markdown files in the [pulkit.page](https://github.com/pulkitxm/pulkit.page) repo, next to the generator that builds both sites. When every check passes there, CI pushes the finished blog to this repo and GitHub Pages serves it.

## Good to know

Changes made here would be overwritten by the next deploy. To see how a post is written or built, look at `apps/blog` in the main repo. The blog has an Atom feed, and every post is also available as plain Markdown.
