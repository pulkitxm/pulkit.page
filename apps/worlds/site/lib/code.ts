import { highlightFence } from "@pulkit/code/highlight";
import { escapeHtml, unescapeHtml } from "@pulkit/shared/html";

type Reader = (text: string) => Promise<string> | string;

const known = new Map<string, Promise<string>>();

function whole(role: string): Reader {
  return (text) => `<span class="text-syn-${role}">${escapeHtml(text)}</span>`;
}

function language(id: string): Reader {
  return (text) => highlightFence(id, text);
}

async function declaration(text: string): Promise<string> {
  const block = await highlightFence("css", `a {\n${text}\n}`);
  return block.split("\n").slice(1, -1).join("\n");
}

const readers: readonly [RegExp, Reader][] = [
  [/^https?:\/\/\S+$/, whole("s")],
  [/^(?:~|\.{1,2}|@)?\/?[\w@.*-]+(?:\/[\w@.*[\]-]+)+\/?$/, whole("s")],
  [/^\/[\w/[\]:.-]*$/, whole("s")],
  [
    /^[\w.-]*\.(?:astro|css|env[\w.]*|html|js|json|jsx|lock|md|mjs|py|rs|sh|toml|ts|tsx|txt|xml|ya?ml)$/,
    whole("s"),
  ],
  [/^--?[a-z][\w-]*$/, whole("s")],
  [/^(?:@[a-z-]+|:[a-z-]+|[A-Z][A-Z0-9_]+)$/, whole("k")],
  [/^_*[A-Z]\w*$/, whole("t")],
  [/^[\d.]+[a-z%]*$/, whole("n")],
  [/^[a-z_$][\w$]*(?:-[a-z0-9]+)*$/, whole("f")],
  [/^</, language("tsx")],
  [
    /^(?:ALTER|BEGIN|COMMIT|CREATE|DELETE|DROP|EXPLAIN|INSERT|JOIN|SELECT|UPDATE|VACUUM|WHERE)\b/,
    language("sql"),
  ],
  [
    /^(?:\$ )?(?:ac|botch|brew|bun|bunx|cargo|cd|container|curl|dart|docker|ed|gh|git|go|kimoyo|make|node|npm|npx|orbweave|pnpm|psql|pukbot|quinjet|rasp|redis-cli|scoop|tmux|warden|yarn) \S/,
    language("bash"),
  ],
  [/^[A-Z][A-Z0-9_]*=\S*$/, language("bash")],
  [/^(?:--)?[a-z]+(?:-[a-z]+)*:\s+[^{}]+;?$/, declaration],
];

function colour(text: string): Promise<string> {
  const reader = readers.find(([pattern]) => pattern.test(text))?.[1] ?? language("tsx");
  const found = known.get(text) ?? Promise.resolve(reader(text));
  known.set(text, found);
  return found;
}

export async function colourCode(page: string): Promise<string> {
  const pieces = page.split(/(<code\b[^>]*>[^<]+<\/code>)/);
  const coloured = await Promise.all(
    pieces.map(async (piece, index) => {
      const code = index % 2 === 1 && /^(<code\b[^>]*>)([^<]+)<\/code>$/.exec(piece);
      return code ? `${code[1]}${await colour(unescapeHtml(code[2] ?? ""))}</code>` : piece;
    }),
  );
  return coloured.join("");
}
