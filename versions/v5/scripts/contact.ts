import { initTabs, selectTab } from "./lib/tabs.ts";

initTabs();

const list = document.querySelector<HTMLElement>("[data-tabs]");
const calLink = document.querySelector<HTMLElement>("[data-cal-link]");

function choose(name: string): void {
  if (list && (name === "message" || name === "schedule")) {
    selectTab(list, name);
  }
}

list?.addEventListener("tab-change", () => {
  calLink?.classList.remove("hidden");
});

calLink?.addEventListener("click", (event) => {
  event.stopPropagation();
  globalThis.open(calLink.dataset.href, "_blank", "noopener,noreferrer");
});

const params = new URLSearchParams(globalThis.location.search);
if (params.has("schedule")) {
  choose("schedule");
} else if (params.has("message") || params.has("reach-out")) {
  choose("message");
}
const stored = sessionStorage.getItem("contact-tab");
if (stored) {
  sessionStorage.removeItem("contact-tab");
  choose(stored);
}
document.addEventListener("contact-tab", (event) => {
  if (event instanceof CustomEvent) {
    choose(String(event.detail));
  }
});

const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();
  if (!(name && email && message)) {
    return;
  }
  const subject = encodeURIComponent(`Message from ${name}`);
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  globalThis.location.href = `mailto:kpulkit15234@gmail.com?subject=${subject}&body=${body}`;
});
