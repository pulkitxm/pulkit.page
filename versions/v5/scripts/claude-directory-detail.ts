type FileNode = string | [string, FileNode[]];

const preferred = ["prompt.md", "index.html", "package.json", "README.md"];
const selectedClasses = ["bg-muted", "font-medium", "text-foreground"];
const idleClasses = ["text-muted-foreground", "hover:bg-muted/60", "hover:text-foreground"];
const activeView = ["bg-background", "text-foreground", "shadow-sm"];
const idleView = ["text-muted-foreground", "hover:text-foreground"];
const wrapKey = "claude-directory-code-wrap-enabled";

const tree = document.querySelector<HTMLElement>("[data-cd-tree]");
const nav = tree?.closest<HTMLElement>("[data-cd-files]");
const dirTemplate = document.querySelector<HTMLTemplateElement>("template[data-cd-dir-template]");
const fileTemplate = document.querySelector<HTMLTemplateElement>("template[data-cd-file-template]");
const pathLabel = document.querySelector<HTMLElement>("[data-cd-path]");
const fileLink = document.querySelector<HTMLAnchorElement>("[data-cd-file-link]");
const wrapButton = document.querySelector<HTMLElement>("[data-cd-wrap]");
const previewPane = document.querySelector<HTMLElement>("[data-cd-preview-pane]");
const codePane = document.querySelector<HTMLElement>("[data-cd-code]");
const viewButtons = [...document.querySelectorAll<HTMLElement>("[data-cd-view]")];

function parseFiles(): FileNode[] {
  try {
    const parsed: unknown = JSON.parse(nav?.dataset.cdFiles ?? "[]");
    return Array.isArray(parsed) ? (parsed as FileNode[]) : [];
  } catch {
    return [];
  }
}

const files = parseFiles();

function firstFile(nodes: FileNode[], prefix: string): string | null {
  for (const node of nodes) {
    if (typeof node === "string") {
      return `${prefix}${node}`;
    }
    const nested = firstFile(node[1], `${prefix}${node[0]}/`);
    if (nested) {
      return nested;
    }
  }
  return null;
}

function defaultFile(): string | null {
  for (const name of preferred) {
    if (files.includes(name)) {
      return name;
    }
  }
  return firstFile(files, "");
}

let selected = defaultFile();
const expanded = new Set<string>();
if (selected) {
  const segments = selected.split("/");
  for (let index = 1; index < segments.length; index += 1) {
    expanded.add(segments.slice(0, index).join("/"));
  }
}

function row(
  template: HTMLTemplateElement | null,
  name: string,
  padding: number,
): HTMLElement | null {
  const source = template?.content.firstElementChild;
  if (!source) {
    return null;
  }
  const button = document.importNode(source, true);
  if (!(button instanceof HTMLElement)) {
    return null;
  }
  button.style.paddingLeft = `${padding}px`;
  const label = button.querySelector("span");
  if (label) {
    label.textContent = name;
  }
  return button;
}

function renderList(nodes: FileNode[], depth: number, prefix: string): HTMLUListElement {
  const list = document.createElement("ul");
  list.className = "space-y-0.5";
  for (const node of nodes) {
    const item = document.createElement("li");
    if (typeof node === "string") {
      const path = `${prefix}${node}`;
      const button = row(fileTemplate, node, depth * 12 + 26);
      if (button) {
        const active = path === selected;
        button.classList.remove(...(active ? idleClasses : selectedClasses));
        button.classList.add(...(active ? selectedClasses : idleClasses));
        button.addEventListener("click", () => select(path));
        item.append(button);
      }
    } else {
      const [name, children] = node;
      const path = `${prefix}${name}`;
      const open = expanded.has(path);
      const button = row(dirTemplate, name, depth * 12 + 8);
      if (button) {
        button.querySelector(".lucide-chevron-right")?.classList.toggle("rotate-90", open);
        button.querySelector(".lucide-folder")?.classList.toggle("hidden", open);
        button.querySelector(".lucide-folder-open")?.classList.toggle("hidden", !open);
        button.addEventListener("click", () => toggle(path));
        item.append(button);
      }
      if (open) {
        item.append(renderList(children, depth + 1, `${path}/`));
      }
    }
    list.append(item);
  }
  return list;
}

function renderTree(): void {
  if (!tree) {
    return;
  }
  tree.replaceChildren(...renderList(files, 0, "").childNodes);
  if (pathLabel) {
    pathLabel.textContent = selected ?? "";
  }
  if (fileLink && selected) {
    const encoded = selected.split("/").map(encodeURIComponent).join("/");
    fileLink.href = `${fileLink.dataset.cdBase ?? ""}${encoded}`;
    fileLink.setAttribute("aria-label", `Open ${selected} on GitHub`);
    fileLink.title = `Open ${selected} on GitHub`;
  }
}

function select(path: string): void {
  selected = path;
  renderTree();
}

function toggle(path: string): void {
  if (expanded.has(path)) {
    expanded.delete(path);
  } else {
    expanded.add(path);
  }
  renderTree();
}

function readWrap(): boolean {
  try {
    return localStorage.getItem(wrapKey) !== "false";
  } catch {
    return true;
  }
}

function renderWrap(enabled: boolean): void {
  if (!wrapButton) {
    return;
  }
  const label = enabled ? "Disable word wrap" : "Enable word wrap";
  wrapButton.setAttribute("aria-label", label);
  wrapButton.title = label;
  wrapButton.querySelector(".lucide-text-wrap")?.classList.toggle("hidden", !enabled);
  wrapButton.querySelector(".lucide-menu")?.classList.toggle("hidden", enabled);
}

wrapButton?.addEventListener("click", () => {
  const next = !readWrap();
  try {
    localStorage.setItem(wrapKey, String(next));
  } catch {
    return;
  }
  renderWrap(next);
});

function showView(code: boolean): void {
  previewPane?.classList.toggle("hidden", code);
  codePane?.classList.toggle("hidden", !code);
  for (const button of viewButtons) {
    const active = (button.dataset.cdView === "code") === code;
    button.classList.remove(...(active ? idleView : activeView));
    button.classList.add(...(active ? activeView : idleView));
  }
}

for (const button of viewButtons) {
  button.addEventListener("click", () => {
    const code = button.dataset.cdView === "code";
    const url = new URL(globalThis.location.href);
    if (code) {
      url.searchParams.set("view", "code");
    } else {
      url.searchParams.delete("view");
    }
    globalThis.history.replaceState(null, "", url);
    showView(code);
  });
}

renderTree();
renderWrap(readWrap());
showView(
  new URLSearchParams(globalThis.location.search).get("view") === "code" && files.length > 0,
);
