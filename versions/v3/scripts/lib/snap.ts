const snapTo = (target: HTMLElement) => {
  const box = target.parentElement;
  if (!box) {
    return;
  }
  target.style.width = "";
  target.style.left = "";
  target.style.top = "";
  const rect = box.getBoundingClientRect();
  const left = Math.round(rect.left);
  target.style.width = `${Math.round(rect.right) - left}px`;
  target.style.left = `${left - rect.left}px`;
  target.style.top = `${Math.round(rect.top) - rect.top}px`;
};

export const setupSnap = () => {
  const targets = document.querySelectorAll<HTMLElement>("[data-snap]");
  if (targets.length === 0) {
    return;
  }
  const update = () => {
    for (const target of targets) {
      snapTo(target);
    }
  };
  update();
  addEventListener("resize", update);
};
