const fewestWords = 60;
const heading = /(<h[23]\b[^>]*>[\s\S]*?<\/h[23]>)/;
const endings = /^(?:conclusion|final thoughts|summary|wrapping up)$/i;

function plain(markup: string): string {
  return markup
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isShort(section: string): boolean {
  const onlyText = section.replace(/<p\b[^>]*>[\s\S]*?<\/p>/g, "").trim() === "";
  const words = plain(section);
  return onlyText && words !== "" && words.split(" ").length < fewestWords;
}

export function joinShortSections(body: string): string {
  const [start = "", ...parts] = body.split(heading);
  let joined = start;
  for (let at = 0; at < parts.length; at += 2) {
    const title = parts[at] ?? "";
    const section = parts[at + 1] ?? "";
    const next = parts[at + 2] ?? "";
    const opensGroup = title.startsWith("<h2") && next.startsWith("<h3");
    if (opensGroup || !isShort(section)) {
      joined += title + section;
      continue;
    }
    const words = title.replace(/^<h[23][^>]*>|<\/h[23]>$/g, "").trim();
    const id = /\bid="[^"]*"/.exec(title)?.[0] ?? "";
    const label = /[.?!]$/.test(plain(words)) ? words : `${words}.`;
    joined += endings.test(plain(words))
      ? section
      : section.replace(/<p\b([^>]*)>/, `<p ${id}$1><strong>${label}</strong> `);
  }
  return joined;
}
