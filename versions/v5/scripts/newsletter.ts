const form = document.querySelector<HTMLFormElement>("[data-newsletter-form]");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = String(new FormData(form).get("email") ?? "").trim();
  if (!email) {
    return;
  }
  const subject = encodeURIComponent("Newsletter subscription");
  const body = encodeURIComponent(`Please subscribe ${email} to the newsletter.`);
  globalThis.location.href = `mailto:kpulkit15234@gmail.com?subject=${subject}&body=${body}`;
});
