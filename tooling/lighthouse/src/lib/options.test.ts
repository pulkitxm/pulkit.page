import { expect, test } from "bun:test";
import { partOf, readPart } from "./options.ts";

test("the parts cover every page once", () => {
  const pages = Array.from({ length: 11 }, (_, index) => index);
  const parts = [1, 2, 3].map((index) => partOf(pages, readPart(`${index}/3`)));
  expect(parts.flat().toSorted((a, b) => a - b)).toEqual(pages);
});

test.each(["", "3", "0/2", "3/2", "1/2/3", "a/b"])("%p is not a part", (value) => {
  expect(() => readPart(value)).toThrow("--part");
});
