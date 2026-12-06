const segments = globalThis.location.pathname.split("/").filter(Boolean);
const [first] = segments;
if (segments.length === 1 && first && !first.includes(".")) {
  globalThis.location.replace(`https://www.pulkit.blog/${first}`);
}
if (first === "exp") {
  document.title = "Experience Not Found | Pulkit";
}
