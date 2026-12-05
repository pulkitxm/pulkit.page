const typeSpeed = 100;
const backSpeed = 100;
const backDelay = 1000;

function humanize(speed: number): number {
  return Math.round((Math.random() * speed) / 2) + speed;
}

function commonPrefix(left: string, right: string): number {
  let length = 0;
  while (length < left.length && left[length] === right[length]) {
    length++;
  }
  return length;
}

function start(element: HTMLElement): void {
  const strings = (element.dataset.typed ?? "").split("|");
  const cursor = document.createElement("span");
  cursor.className = "typed-cursor text-cyan animate-cursor-blink";
  cursor.setAttribute("aria-hidden", "true");
  cursor.textContent = "|";
  element.after(cursor);
  let index = 0;

  const blink = (enabled: boolean) => {
    cursor.classList.toggle("animate-cursor-blink", enabled);
  };

  const type = (text: string, position: number) => {
    blink(false);
    setTimeout(() => {
      if (position === text.length) {
        blink(true);
        setTimeout(() => erase(text, position), backDelay);
        return;
      }
      element.textContent = text.slice(0, position + 1);
      type(text, position + 1);
    }, humanize(typeSpeed));
  };

  const erase = (text: string, position: number) => {
    blink(false);
    setTimeout(() => {
      element.textContent = text.slice(0, position);
      const next = strings[(index + 1) % strings.length] ?? "";
      const stop = commonPrefix(text, next);
      if (position > stop) {
        erase(text, position - 1);
        return;
      }
      index = (index + 1) % strings.length;
      type(next, position);
    }, humanize(backSpeed));
  };

  setTimeout(() => type(strings[index] ?? "", 0), 0);
}

for (const element of document.querySelectorAll<HTMLElement>("[data-typed]")) {
  start(element);
}
