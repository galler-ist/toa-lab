import { test, expect } from "vitest";
import { route, tools } from "./tools";
import { countLines } from "./bingo/domain";

test.each(tools)("$name 직접 링크", (tool) => {
  for (const suffix of ["", "/", "/index.html"])
    expect(route(tool.id + suffix)).toBe(tool);
});
test.each(["", "/", "unknown/", "bingo/extra"])("홈 이동 %s", (path) =>
  expect(route(path)).toBeUndefined(),
);
test.each([
  { cells: [], total: 0 },
  { cells: [1, 2, 3, 4, 5], total: 0 },
  { cells: [0, 6, 12, 18, 24], total: 1 },
  { cells: [4, 8, 12, 16, 20], total: 1 },
  { cells: [0, 1, 2, 3, 4, 5, 10, 15, 20], total: 2 },
  { cells: Array.from({ length: 25 }, (_, i) => i), total: 12 },
])("완성 $total 줄", ({ cells, total }) =>
  expect(countLines(new Set(cells))).toBe(total),
);
