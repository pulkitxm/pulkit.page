export function revealWords(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle("shown", entry.isIntersecting);
      }
    },
    { threshold: 0.35 },
  );
  for (const element of document.querySelectorAll("[data-reveal]")) {
    observer.observe(element);
  }
}
