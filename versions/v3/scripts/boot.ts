const root = document.documentElement;
const stored = localStorage.getItem("isDark");
const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
const isDark = stored === "true" || stored === "false" ? stored === "true" : prefersDark;
root.dataset.theme = isDark ? "dark" : "light";
const mobileAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
root.dataset.ua = mobileAgent.test(navigator.userAgent) ? "mobile" : "desktop";
const slide = Number(sessionStorage.getItem("slide"));
const elapsed = Date.now() - slide;
if (elapsed >= 0 && elapsed < 1000) {
  root.style.setProperty("--slide-offset", `-${elapsed}ms`);
  root.dataset.sliding = "";
}
