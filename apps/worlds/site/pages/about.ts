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
    body: html`<main id="main" class="about scene">
      <canvas aria-hidden="true"></canvas>
      <div class="bio">
        <h1>I'm a founding engineer at <a href="https://noveum.ai" target="_blank" rel="noopener">Noveum.ai</a>, working from New Delhi.</h1>
        <p>I like small, fast tools. Many of mine are written in Rust, and most of them started because something annoyed me that week.</p>
        <p>Before this I worked at <a href="https://www.crowdvolt.com" target="_blank" rel="noopener">CrowdVolt</a> and DatawaveLabs, and ran Deviators, a college coding club with a 350-person hackathon.</p>
        <nav aria-label="Profiles">
          <a href="https://x.com/puulkit" target="_blank" rel="noopener">X</a>
          <a href="https://github.com/pulkitxm" target="_blank" rel="noopener">GitHub</a>
          <a href="https://www.linkedin.com/in/pulkitxm" target="_blank" rel="noopener">LinkedIn</a>
          <a href="https://pulkit.page/exp/">Experience</a>
          <a href="https://pulkit.page/resume/">Résumé</a>
          <a href="mailto:me@pulkit.page">Email</a>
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
    script: "writing",
    body: html`<main id="main" class="lost scene">
      <canvas aria-hidden="true" data-pattern="lost at sea"></canvas>
      <h1>This page drifted off</h1>
      <div class="actions">
        <a class="button" href="/builds/">See the builds</a>
        <a class="button quiet" href="/">Go home</a>
      </div>
    </main>`,
  });
}
