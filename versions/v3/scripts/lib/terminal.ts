import { recolor, result } from "./terminal-results.ts";
import { persistTheme } from "./theme.ts";

interface Entry {
  command: string;
  result: string;
}

interface TerminalState {
  open: boolean;
  top: string;
  left: string;
  history: Entry[];
  maximize: boolean;
}

const storageKey = "terminal";
const letters = /^[a-z]$/;

function freshLoad(): boolean {
  const entry = performance.getEntriesByType("navigation")[0];
  const type = entry instanceof PerformanceNavigationTiming ? entry.type : "navigate";
  if (type === "reload") {
    return true;
  }
  if (type === "back_forward") {
    return false;
  }
  try {
    return document.referrer === "" || new URL(document.referrer).origin !== location.origin;
  } catch {
    return true;
  }
}

function load(): TerminalState {
  const fallback: TerminalState = {
    open: false,
    top: "50%",
    left: "50%",
    history: [],
    maximize: false,
  };
  try {
    if (freshLoad()) {
      sessionStorage.removeItem(storageKey);
      return fallback;
    }
    const stored = sessionStorage.getItem(storageKey);
    return stored ? { ...fallback, ...(JSON.parse(stored) as Partial<TerminalState>) } : fallback;
  } catch {
    return fallback;
  }
}

function prompt(form: HTMLFormElement): HTMLElement {
  const source = form.querySelector("p");
  const copy = source ? (source.cloneNode(true) as HTMLElement) : document.createElement("p");
  return copy;
}

export function setupTerminal(): void {
  const terminal = document.querySelector<HTMLElement>("[data-terminal]");
  const output = terminal?.querySelector<HTMLElement>("[data-terminal-output]");
  const form = terminal?.querySelector<HTMLFormElement>("[data-terminal-form]");
  const handle = terminal?.querySelector<HTMLElement>("[data-terminal-handle]");
  const input = form?.querySelector<HTMLInputElement>("input");
  if (!(terminal && output && form && handle && input)) {
    return;
  }
  const state = load();
  let active = false;

  const save = () => {
    sessionStorage.setItem(storageKey, JSON.stringify(state));
    persistTheme();
  };

  const render = () => {
    for (const node of output.querySelectorAll("[data-entry]")) {
      node.remove();
    }
    for (const entry of state.history) {
      const line = document.createElement("div");
      line.className = "term-line";
      line.dataset.entry = "";
      const command = document.createElement("p");
      command.className = "m-0 inline-block p-0";
      command.textContent = entry.command;
      line.append(prompt(form), command);
      const response = document.createElement("div");
      response.className = "term-res";
      response.dataset.entry = "";
      response.append(result(entry.result));
      form.before(line, response);
    }
    terminal.toggleAttribute("data-open", state.open);
    terminal.classList.toggle("max", state.maximize);
  };

  const setActive = (value: boolean) => {
    active = value;
    terminal.toggleAttribute("data-active", value);
  };

  const close = () => {
    state.open = false;
    save();
    render();
  };

  terminal.style.top = state.top;
  terminal.style.left = state.left;
  render();
  output.scrollTop = output.scrollHeight;

  const toggle = document.querySelector("[data-terminal-toggle]");
  toggle?.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });
  toggle?.addEventListener("click", () => {
    state.open = !state.open;
    save();
    render();
  });
  terminal.querySelector("[data-terminal-close]")?.addEventListener("click", () => {
    close();
    setActive(false);
  });
  terminal.querySelector("[data-terminal-max]")?.addEventListener("click", () => {
    state.maximize = !state.maximize;
    save();
    render();
  });
  terminal.querySelector("[data-terminal-quit]")?.addEventListener("click", () => {
    state.history = [];
    close();
    setActive(false);
  });

  addEventListener("click", (event) => {
    setActive(event.target instanceof Node && terminal.contains(event.target));
  });
  addEventListener("keydown", (event) => {
    if (!(event instanceof KeyboardEvent && active && state.open)) {
      return;
    }
    if (letters.test(event.key)) {
      input.focus();
    } else if (event.key === "Escape") {
      close();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = input.value.trim();
    if (command === "") {
      return;
    }
    if (command === "clear" || command === "cls") {
      state.history = [];
    } else if (command === "exit") {
      state.open = false;
    } else {
      state.history.push({ command, result: command.toLowerCase() });
    }
    save();
    render();
    form.reset();
  });

  handle.addEventListener("mousedown", (start) => {
    start.preventDefault();
    let lastX = start.clientX;
    let lastY = start.clientY;
    const move = (event: MouseEvent) => {
      event.preventDefault();
      const deltaX = lastX - event.clientX;
      const deltaY = lastY - event.clientY;
      lastX = event.clientX;
      lastY = event.clientY;
      state.top = `${terminal.offsetTop - deltaY}px`;
      state.left = `${terminal.offsetLeft - deltaX}px`;
      terminal.style.top = state.top;
      terminal.style.left = state.left;
      save();
    };
    const stop = () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", stop);
    };
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", stop);
  });

  document.documentElement.addEventListener("themechange", () => recolor(terminal));
}
