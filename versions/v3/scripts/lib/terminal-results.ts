import { isDark } from "./theme.ts";

const socials = [
  ["Github", "https://github.com/Pulkitxm"],
  ["Linkedin", "http://www.linkedin.com/in/pulkit-%E2%80%8E-75237a1b8"],
  ["Youtube", "https://www.youtube.com/@CodeWithPulkit"],
  ["Instgram", "https://www.instagram.com/teckypulkit"],
] as const;

const about =
  "Hi there! My name is Pulkit, and I'm a passionate and enthusiastic web developer. I love creating beautiful and interactive websites that provide a great user experience. Besides this I like content creation on youtube, Video Editing .  Besides coding, I enjoy exploring new technologies, attending tech meetups, and contributing to open-source projects. In my free time, you'll often find me reading tech blogs, playing video games, or spending quality time with friends and family.";

const projects = [
  "Rate-Repository-App (React Native App)",
  "Wanderlust",
  "BlogKit - the Blogging Application",
  "Whatsapp Clone",
];

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text?: string,
  themed = false,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== undefined) {
    node.textContent = text;
  }
  if (themed) {
    node.dataset.themed = "";
    node.style.color = isDark() ? "#fff" : "#000";
  }
  return node;
}

function list(items: readonly string[]): HTMLUListElement {
  const ul = element("ul");
  for (const item of items) {
    ul.append(element("li", item, true));
  }
  return ul;
}

function block(intro: string, ...children: Node[]): HTMLDivElement {
  const div = element("div");
  div.append(intro, ...children);
  return div;
}

function internalLink(href: string, text: string): HTMLAnchorElement {
  const link = element("a", text);
  link.href = href;
  return link;
}

function socialList(): HTMLUListElement {
  const ul = element("ul");
  for (const [label, href] of socials) {
    const link = element("a", label, true);
    link.href = href;
    link.target = "_blank";
    link.draggable = false;
    const li = element("li");
    li.append(link);
    ul.append(li);
  }
  return ul;
}

export function result(command: string): Node {
  switch (command.toLowerCase()) {
    case "help":
      return block("Available commands:", list(["help", "social", "about", "projects"]));
    case "social":
      return block("These are my Social Handles:", socialList());
    case "about": {
      const paragraph = element("p", undefined, true);
      paragraph.append(about, element("br"), "Well, I think that's enough introduction.");
      return block(
        "A liitle bit about me:",
        paragraph,
        internalLink("/about", "Read more"),
        element("br"),
      );
    }
    case "projects":
      return block(
        "These are some of my best projects:",
        list(projects),
        internalLink("/projects", "Checkout more"),
        element("br"),
      );
    default:
      return document.createTextNode(
        `Command '${command}' not recognized. Type 'help' for available commands.`,
      );
  }
}

export function recolor(root: ParentNode): void {
  for (const node of root.querySelectorAll<HTMLElement>("[data-themed]")) {
    node.style.color = isDark() ? "#fff" : "#000";
  }
}
