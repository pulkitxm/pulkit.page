import type { z } from "zod";
import type { Build } from "../builds.ts";
import { anchorOf, html, type Markup, raw } from "../html.ts";
import type { activitySchema } from "../lib/activity-schema.ts";
import { rounded } from "../lib/round.ts";
import { goal } from "../lib/usage-schema.ts";
import { smallPhoto } from "../photos.ts";
import { buildCard, type Shown, starred } from "./card.ts";
import { pageSteps } from "./opening.ts";
import { footer, frame, person, shell } from "./shell.ts";

interface Photo {
  event: string;
  file: number;
  alt: string;
}

interface Chapter {
  year: string;
  title: string;
  body: Markup;
  photos?: readonly Photo[];
  after?: Markup;
}

const solved = [
  ["4 → 1.75 GiB", "peak ClickHouse memory for our heaviest workload"],
  ["23 s → 1 query", "a trace search that scanned once per word, until it timed out"],
  ["146 tests", "around a credit wallet that cannot overspend or charge twice"],
  ["220+ routes", "that an AI assistant can now call through our MCP server"],
  ["22,000 lines", "of dead code deleted, with a check so that it stays deleted"],
  ["6 min 17 s", "to restore the production database, because I tested it"],
] as const;

function photo({ event, file, alt }: Photo, first: boolean): Markup {
  const path = `/events/${event}/`;
  return html`<a class="photo" href="${path}"${first && html` data-picture="${path}"`}><img src="${smallPhoto(`/assets/content/events/${event}/${file}.webp`)}" alt="${alt}" loading="lazy" decoding="async" /></a>`;
}

function chapter({ year, title, body, photos, after }: Chapter): Markup {
  return html`<section class="chapter">
        <p class="year-mark">${year}</p>
        <div class="telling">
          <h2 id="${anchorOf(title)}">${title}</h2>
          ${body}
        </div>
        ${photos && html`<div class="photos count-${photos.length}">${photos.map((entry) => photo(entry, photos.find(({ event }) => event === entry.event) === entry))}</div>`}
        ${after}
      </section>`;
}

function chapters(shown: Markup, stars: number): readonly Chapter[] {
  return [
    {
      year: "2022",
      title: "A restaurant in a terminal",
      body: html`<p>My first real program was a restaurant. It was called <a href="https://github.com/pulkitxm/Pulkit_Eatries">Pulkit Eatries</a>, it ran in a terminal, and you signed up, picked from the menu and got your bill. I wrote it in Python for a school project. The year after, I learned SQL and turned it into a delivery service with riders and many restaurants, called <a href="https://github.com/pulkitxm/Goose_Foot">Goose Foot</a>.</p>
          <p>I left school with 100 out of 100 in computer science and a trophy. I took this photo of it in the car.</p>`,
      photos: [
        {
          event: "computer-science-excellence-award",
          file: 2,
          alt: "My subject topper trophy, held up in a car.",
        },
        {
          event: "computer-science-excellence-award",
          file: 1,
          alt: "The subject toppers on stage at my school.",
        },
      ],
    },
    {
      year: "2023",
      title: "One page of HTML",
      body: html`<p>In my first year of college I made a calculator and a portfolio, each of them one page of HTML and CSS. Then I rebuilt the things that I used every day, to find out how they worked: a weather app, YouTube, WhatsApp, Quora.</p>
          <p>That first portfolio is <a href="https://v1.pulkit.page/">still online</a>. So are the <a href="/designs/">next four</a>. You are reading the seventh.</p>
          <p>I also got into competitive programming, and it took a few of us all the way to Kerala for the ICPC regionals.</p>`,
      photos: [
        { event: "icpc-amritapuri", file: 1, alt: "Four of us on the way to ICPC Amritapuri." },
        { event: "icpc-amritapuri", file: 5, alt: "The backwaters next to the Amritapuri campus." },
      ],
    },
    {
      year: "2024",
      title: "Our college had no good coding club",
      body: html`<p>So a few friends and I started one. <a href="/exp/deviators/">Deviators</a> was independent, and it ran like a startup that happened to be made of students. I was the chairperson, and I looked after everything technical.</p>
          <p>The same year I was an intern at <a href="/exp/datawavelabs/">DatawaveLabs</a>. I built sign in, connections to three clouds, and clusters that reported back while they were starting.</p>`,
      photos: [
        {
          event: "devolympus-hackathon",
          file: 6,
          alt: "The Deviators team on stage at the end of DevOlympus.",
        },
        {
          event: "github-constellation",
          file: 1,
          alt: "Me inside the Octocat sign at GitHub Constellation.",
        },
        { event: "devolympus-hackathon", file: 3, alt: "A full auditorium at DevOlympus." },
      ],
    },
    {
      year: "Early 2025",
      title: "I got the job, then I lost it",
      body: html`<p>In February I joined <a href="/exp/crowdvolt/">CrowdVolt</a>, a startup from Y Combinator. It was my first full-time offer, and 66,000 people saw me post about it. About six weeks later it was over.</p>
          <p>It was a rough patch. But our club had a 36-hour hackathon coming up, and now I had time. I built the whole platform for it: registration, payments, consent forms and support, for more than 350 people in 80 teams. There were bugs, and I fixed them while people were signing up. It held.</p>
          <p>Around then a mentor sent my name to a team called API.market. I am still with them.</p>`,
    },
    {
      year: "2025 to now",
      title: "The only person on infrastructure",
      body: html`<p>That team went on to start <a href="https://noveum.ai">Noveum.ai</a>, which tests AI agents and finds the fix when they fail. I was there when it was still an idea, and at the start I was the only person on infrastructure. I have since built the way traces come in, the jobs that score them, the billing, and most of what sits on ClickHouse. I have also moved all of it between clouds twice.</p>
          <p>I like the problems that do not throw an error. A backlog that never scales up. A cleanup job that quietly deletes the billing schedule.</p>`,
      after: html`<dl class="solved">${solved.map(([figure, note]) => html`<div><dd>${figure}</dd><dt>${note}</dt></div>`)}</dl>
        <p class="aside"><a href="/exp/magicapi/">Read the long version, with the debugging stories</a></p>`,
    },
    {
      year: "2026",
      title: "I started to build in the open",
      body: html`<p>My mother makes the timetable for a whole government school, by hand. One night I sat down with her, got the rules on a sheet of notepaper, and built <a href="/projects/kaksha/">Kaksha</a> for her tablet. She uses it. <a href="/writing/kaksha/">That story has its own post.</a></p>
          <p>In June I put my interface experiments online as the <a href="/claude-directory/">Claude directory</a>. It now has ${starred(stars)} on GitHub, more than anything else I own. While it was taking off I was sitting at a meetup at Microsoft, so I borrowed the stage and gave <a href="/writing/my-first-talk/">my first talk</a>, with a slide that I had just thrown together. In September somebody wanted a free version of an app that folds your desktop as you close the lid. I made <a href="/projects/hinge/">Hinge</a> that day, and 170,000 people saw it.</p>`,
      photos: [
        {
          event: "openai-codex-hackathon",
          file: 1,
          alt: "Our team outside the OpenAI Codex hackathon, where we came seventh.",
        },
        {
          event: "fish-a-thon",
          file: 1,
          alt: "Everybody who took part in Fish-a-Thon.",
        },
      ],
      after: html`<div class="grid">${shown}</div>`,
    },
    {
      year: "Today",
      title: "More things, faster",
      body: html`<p>I work with AI agents all day, and my total comes to ${goal.billions} billion tokens by the end of 2026. <a href="/ai/">I wrote down how that went</a>, from the first editor to the models I use now.</p>
          <p>Right now I am building <a href="/projects/edith/">a Mac app</a> that does the work of a hundred small ones, <a href="/projects/orbweave/">a browser</a> that agents can drive, <a href="/projects/rasp/">one binary</a> that keeps any codebase clean, and <a href="/projects/slow-voyage/">a game</a> where you just drive.</p>`,
    },
  ];
}

export function aboutPage(
  builds: readonly Shown[],
  activity: z.infer<typeof activitySchema>,
): string {
  const named = (slug: string): Shown => {
    const build = builds.find((entry: Build) => entry.slug === slug);
    if (!build) {
      throw new Error(`The about page shows a missing build: ${slug}`);
    }
    return build;
  };
  const shown = html`${["kaksha", "claude-directory", "hinge"].map((slug) => buildCard(named(slug)))}`;
  const total = activity.days.reduce((sum, day) => sum + day, 0);
  return shell({
    path: "/about/",
    markdown: true,
    title: "About Pulkit",
    description:
      "How Pulkit went from a restaurant in a terminal to building developer tools, Mac apps, games and AI infrastructure.",
    script: "letters",
    data: { "@type": "ProfilePage", mainEntity: person },
    current: "about",
    preload: ["/tiles.json"],
    body: html`<main id="main" class="story">
      <header class="opening-words enter">
        <img src="${smallPhoto("/assets/content/pulkit-portrait.webp")}" width="640" height="640" alt="Pulkit" fetchpriority="high" />
        <div>
          <h1>Hi, I'm Pulkit</h1>
          <p>I'm an engineer. I build things for the web, the terminal and the Mac, mostly because something annoyed me that week.</p>
          <p>Some of it runs at work in front of customers. Some of it runs on my mother's tablet. This is how I got here.</p>
          <div class="keys">
            <a class="key dark" href="/work-with-me/">Work with me</a>
            <a class="key" href="/projects/">See ${rounded(builds.length)} projects</a>
          </div>
        </div>
      </header>
      ${chapters(shown, activity.directoryStars).map(chapter)}
      <section class="now">
        <canvas data-letters="clock" role="img" aria-label="The time where I am"></canvas>
        <div>
          <p>I made ${rounded(total)} contributions on GitHub in the last year, so there is a fair chance that I am awake.</p>
          <div class="keys">
            <a class="key dark" href="https://cal.com/pulkitxm" target="_blank" rel="noopener">Book a call</a>
            <a class="key" href="mailto:me@pulkit.page">me@pulkit.page</a>
            <a class="key" href="/exp/">Experience</a>
            <a class="key" href="/guestbook/">Sign the guestbook</a>
          </div>
        </div>
      </section>
      ${pageSteps("/about/")}
    </main>
    ${footer}`,
  });
}

export function notFoundPage(): string {
  return shell({
    path: "/404.html",
    title: "Page not found",
    description: "This page does not exist.",
    body: frame({
      title: "This tile is missing",
      intro: "Nothing lives at this address. It may have moved when I redrew the site.",
      actions: html`<a class="key dark" href="/projects/">See the projects</a>
          <button type="button" class="key" data-find>Search</button>`,
      content: html`<div class="lost" aria-hidden="true">${raw(
        Array.from({ length: 60 }, (_, index) =>
          index === 33 ? '<i class="gap"></i>' : "<i></i>",
        ).join(""),
      )}</div>`,
    }),
  });
}
