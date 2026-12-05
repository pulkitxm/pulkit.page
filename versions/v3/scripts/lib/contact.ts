export function setupContact(): void {
  const form = document.querySelector<HTMLFormElement>("[data-contact-form]");
  if (!form) {
    return;
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "");
    const message = `Name: ${value("name")}\nEmail: ${value("email")}\nSubject: ${value("subject")}\nMessage: ${value("message")}`;
    const query = `subject=${encodeURIComponent(value("subject"))}&body=${encodeURIComponent(message)}`;
    location.href = `mailto:${form.dataset.address ?? ""}?${query}`;
  });
}
