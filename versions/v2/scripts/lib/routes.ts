import { clearTimers, later, type Timers, typeText } from "./typewriter.ts";

type Cleanup = () => void;

function initHome(scope: HTMLElement): Cleanup {
  const timers: Timers = { ids: [] };
  for (const element of scope.querySelectorAll<HTMLElement>("[data-type]")) {
    const text = element.dataset.type ?? "";
    const speed = Number(element.dataset.speed ?? 50);
    later(timers, () => typeText(element, text, speed, timers), Number(element.dataset.delay ?? 0));
  }
  const dingles = [...scope.querySelectorAll<SVGElement>("[data-dingle]")];
  const parallax = (event: MouseEvent) => {
    for (const dingle of dingles) {
      const value = Number(dingle.dataset.value ?? 0);
      const x = (event.clientX * value) / 900;
      const y = (event.clientY * value) / 900;
      dingle.style.transform = `translate(${x}px, ${y}px)`;
    }
  };
  const block = (event: Event) => event.preventDefault();
  document.addEventListener("mousemove", parallax);
  for (const dingle of dingles) {
    dingle.addEventListener("contextmenu", block);
  }
  return () => {
    clearTimers(timers);
    document.removeEventListener("mousemove", parallax);
  };
}

function initProjects(scope: HTMLElement): Cleanup {
  const buttons = [...scope.querySelectorAll<HTMLButtonElement>("[data-genre]")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      for (const other of buttons) {
        other.toggleAttribute("data-selected", other === button);
      }
    });
  }
  const list = scope.querySelector<HTMLElement>("[data-projects]");
  const top = scope.querySelector<HTMLButtonElement>("[data-scroll-top]");
  if (list && top) {
    list.addEventListener("scroll", () => {
      top.toggleAttribute("data-shown", list.scrollTop > 0);
    });
    top.addEventListener("click", () => {
      list.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  return () => undefined;
}

function initContact(scope: HTMLElement): Cleanup {
  const form = scope.querySelector<HTMLFormElement>("[data-contact]");
  const submit = scope.querySelector<HTMLButtonElement>("[data-submit]");
  if (!(form && submit)) {
    return () => undefined;
  }
  const fields = [
    ...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea"),
  ];
  const values = () => fields.map((field) => field.value);
  const update = () => {
    submit.toggleAttribute(
      "data-valid",
      values().every((value) => value !== ""),
    );
  };
  form.addEventListener("input", update);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const [name = "", email = "", subject = "", message = ""] = values();
    if (!(name && email && subject && message)) {
      return;
    }
    const body = `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\nMessage: ${message}`;
    const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    globalThis.location.href = `mailto:kpulkit15234@gmail.com?${query}`;
  });
  return () => undefined;
}

export function initRoute(route: HTMLElement): Cleanup {
  if (route.querySelector("[data-home]")) {
    return initHome(route);
  }
  if (route.querySelector("[data-projects]")) {
    return initProjects(route);
  }
  return initContact(route);
}
