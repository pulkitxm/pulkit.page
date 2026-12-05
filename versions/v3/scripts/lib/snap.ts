const snapTo = (target: HTMLElement) => {
  const box = target.parentElement;
  if (!box) {
    return;
  }
  target.style.transform = "";
  target.style.width = "";
  const rect = box.getBoundingClientRect();
  const left = Math.round(rect.left);
  target.style.width = `${Math.round(rect.right) - left}px`;
  target.style.transform = `translateX(${left - rect.left}px)`;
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
