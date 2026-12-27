import { html } from "../html.ts";
import { shell } from "./shell.ts";

export function aboutPage(): string {
  return shell({
    path: "/about/",
    title: "About Pulkit",
    description:
      "Pulkit is a founding engineer in New Delhi working on Noveum.ai, developer tools and open source.",
    script: "about",
    current: "about",
    body: html`<main id="main" class="page about">
      <canvas data-clock role="img" aria-label="The time in New Delhi"></canvas>
      <div class="bio">
        <h1>Pulkit, in New Delhi</h1>
        <p>I'm a founding engineer at <a href="https://noveum.ai" target="_blank" rel="noopener">Noveum.ai</a>. The clock above is the time where I am, drawn with my builds and posts.</p>
        <p>I like small, fast tools. Many of mine are written in Rust, and most of them started because something annoyed me that week.</p>
        <p>Before this I worked at <a href="https://www.crowdvolt.com" target="_blank" rel="noopener">CrowdVolt</a> and DatawaveLabs, and ran Deviators, a college coding club with a 350-person hackathon.</p>
        <nav class="keys" aria-label="Profiles">
          <a class="key" href="https://x.com/puulkit" target="_blank" rel="noopener">X</a>
          <a class="key" href="https://github.com/pulkitxm" target="_blank" rel="noopener">GitHub</a>
          <a class="key" href="https://www.linkedin.com/in/pulkitxm" target="_blank" rel="noopener">LinkedIn</a>
          <a class="key" href="https://pulkit.page/exp/">Experience</a>
          <a class="key" href="https://pulkit.page/resume/">Résumé</a>
          <a class="key" href="mailto:me@pulkit.page">Email</a>
        </nav>
      </div>
    </main>`,
  });
}

export function notFoundPage(): string {
  return shell({
    path: "/404.html",
    title: "Page not found",
    description: "This page does not exist.",
    body: html`<main id="main" class="page lost">
      <i aria-hidden="true"></i>
      <h1>This tile is missing</h1>
      <p>The page you asked for does not exist.</p>
      <div class="keys">
        <a class="key dark" href="/builds/">See all builds</a>
        <a class="key" href="/">Go home</a>
      </div>
    </main>`,
  });
}
