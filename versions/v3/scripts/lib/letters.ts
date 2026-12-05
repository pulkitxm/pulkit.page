export function setupLetters(): void {
  setTimeout(() => {
    for (const letter of document.querySelectorAll("[data-letter]")) {
      letter.classList.replace("text-animate", "text-animate-hover");
    }
  }, 4000);
}
