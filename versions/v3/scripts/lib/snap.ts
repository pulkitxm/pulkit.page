const snapTo = (target: HTMLElement) => {
  const box = target.parentElement;
  if (!box) {
    return;
  }
  target.style.width = "";
  const rect = box.getBoundingClientRect();
  target.style.width = `${Math.round(rect.right) - Math.round(rect.left)}px`;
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
