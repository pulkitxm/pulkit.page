const glyphs: Readonly<Record<string, readonly string[]>> = {
  a: ["", "", "111.", "...1", ".111", "1..1", ".111"],
  b: ["1...", "1...", "111.", "1..1", "1..1", "1..1", "111."],
  c: ["", "", ".111", "1...", "1...", "1...", ".111"],
  d: ["...1", "...1", ".111", "1..1", "1..1", "1..1", ".111"],
  e: ["", "", ".11.", "1..1", "1111", "1...", ".111"],
  f: [".11", "1..", "111", "1..", "1..", "1..", "1.."],
  g: ["", "", ".111", "1..1", "1..1", "1..1", ".111", "...1", ".11."],
  h: ["1...", "1...", "111.", "1..1", "1..1", "1..1", "1..1"],
  m: ["", "", "1111.", "1.1.1", "1.1.1", "1.1.1", "1.1.1"],
  n: ["", "", "111.", "1..1", "1..1", "1..1", "1..1"],
  o: ["", "", ".11.", "1..1", "1..1", "1..1", ".11."],
  r: ["", "", "1.1", "11.", "1..", "1..", "1.."],
  s: ["", "", ".111", "1...", ".11.", "...1", "111."],
  v: ["", "", "1..1", "1..1", "1..1", "1..1", ".11."],
  w: ["", "", "1.1.1", "1.1.1", "1.1.1", "1.1.1", ".1.1."],
  x: ["", "", "1..1", "1..1", ".11.", "1..1", "1..1"],
  y: ["", "", "1..1", "1..1", "1..1", "1..1", ".111", "...1", ".11."],
  p: ["", "", "111.", "1..1", "1..1", "1..1", "111.", "1...", "1..."],
  u: ["", "", "1..1", "1..1", "1..1", "1..1", ".111"],
  l: ["1", "1", "1", "1", "1", "1", "1"],
  k: ["1...", "1...", "1..1", "1.1.", "11..", "1.1.", "1..1"],
  i: ["1", "", "1", "1", "1", "1", "1"],
  t: ["", ".1.", "111", ".1.", ".1.", ".1.", ".11"],
  "@": ["", ".11111.", "1.....1", "1.111.1", "1.1.1.1", "1.11111", "1......", ".11111."],
  ":": ["", "", "1", "", "", "1", ""],
  0: ["1111", "1..1", "1..1", "1..1", "1..1", "1..1", "1111"],
  1: [".1", "11", ".1", ".1", ".1", ".1", ".1"],
  2: ["1111", "...1", "...1", "1111", "1...", "1...", "1111"],
  3: ["1111", "...1", "...1", ".111", "...1", "...1", "1111"],
  4: ["1..1", "1..1", "1..1", "1111", "...1", "...1", "...1"],
  5: ["1111", "1...", "1...", "1111", "...1", "...1", "1111"],
  6: ["1111", "1...", "1...", "1111", "1..1", "1..1", "1111"],
  7: ["1111", "...1", "...1", "..1.", "..1.", ".1..", ".1.."],
  8: ["1111", "1..1", "1..1", "1111", "1..1", "1..1", "1111"],
  9: ["1111", "1..1", "1..1", "1111", "...1", "...1", "1111"],
};

const linePitch = 11;

export interface Cell {
  x: number;
  y: number;
  letter: string;
}

export interface Lettering {
  cells: Cell[];
  columns: number;
  rows: number;
  end: { x: number; y: number };
}

function letterKey(text: string, index: number): string {
  const letter = text[index] ?? "";
  return letter + [...text.slice(0, index)].filter((other) => other === letter).length;
}

export function setLetters(lines: readonly string[], detail = 1): Lettering {
  const text = lines.join("");
  const rows = lines.some((line) => /[@pgy]/.test(line)) ? 9 : 7;
  const cells: Cell[] = [];
  let columns = 0;
  let end = { x: 0, y: 0 };
  let place = 0;
  for (const [line, letters] of lines.entries()) {
    let left = 0;
    const top = line * linePitch;
    for (const letter of letters) {
      const shape = glyphs[letter] ?? [];
      const key = letterKey(text, place);
      place += 1;
      for (const [y, row] of shape.entries()) {
        for (const [x, mark] of [...row].entries()) {
          for (let part = 0; mark === "1" && part < detail * detail; part += 1) {
            cells.push({
              x: (left + x) * detail + (part % detail),
              y: (top + y) * detail + Math.floor(part / detail),
              letter: key,
            });
          }
        }
      }
      left += Math.max(...shape.map((row) => row.length)) + 1;
    }
    columns = Math.max(columns, (left - 1) * detail);
    end = { x: left * detail, y: (top + 7) * detail - 1 };
  }
  return {
    cells,
    columns: Math.max(columns, end.x + 1),
    rows: ((lines.length - 1) * linePitch + rows) * detail,
    end,
  };
}
