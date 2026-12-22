import { expect, test } from "vitest";
import { cells, countLines, validateMove } from "./domain";
import { recommend } from "./solver";

test("마지막 두 턴을 독립적으로 완전 탐색한다", () => {
  const start = [1, 3, 5, 6, 7, 11, 13, 15, 18, 19, 21, 25];
  const empty = cells.filter((n) => !start.includes(n));
  const results = recommend(start, 8);
  for (const { cell, four, three } of results) {
    let a = 0,
      b = 0;
    for (const game of empty.filter((n) => n !== cell)) {
      const rest = empty.filter((n) => n !== game && n !== cell);
      let max4 = 0,
        max3 = 0;
      for (const next of rest) {
        let x = 0,
          y = 0;
        for (const last of rest.filter((n) => n !== next)) {
          const lines = countLines(
            new Set([...start, cell, game, next, last].map((n) => n - 1)),
          );
          if (lines >= 4) x++;
          if (lines >= 3) y++;
        }
        if (x > max4 || (x === max4 && y > max3)) {
          max4 = x;
          max3 = y;
        }
      }
      a += max4;
      b += max3;
    }
    expect([four, three]).toEqual([a / 120, b / 120]);
  }
});
test("불가능한 목표는 동률", () =>
  expect(recommend([], 5).every((r) => r.best && !r.three && !r.four)).toBe(
    true,
  ));
test("이미 달성한 판과 최대 횟수", () =>
  expect(
    recommend(cells.slice(0, 22), 12).every(
      (r) => r.four === 1 && r.three === 1,
    ),
  ).toBe(true));
test("4줄 불가능 시 3줄 우선", () => {
  const r = recommend([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 7);
  expect(r.every((x) => !x.four)).toBe(true);
  expect(r[0].three).toBeGreaterThan(r[r.length - 1].three);
});
test.each([0, 2.5, 26, NaN, 1])("입력 오류 %s", (n) =>
  expect(validateMove([1], n)).toBeTruthy(),
);
test("잘못된 입력과 계산표 누락", () => {
  expect(() => recommend([1, 1], 8)).toThrow();
  expect(() => recommend([1], 8)).toThrow();
  expect(() => recommend([], 13)).toThrow();
  expect(() => recommend([], 8, {})).toThrow();
});
test("14칸에서 이미 4빙고여도 마지막 턴의 모든 후보를 표시한다", () => {
  const result = recommend(
    [1, 2, 3, 4, 5, 7, 22, 9, 12, 13, 17, 19, 21, 25],
    8,
  );
  expect(result).toHaveLength(11);
  expect(result.every((r) => r.best && r.four === 1 && r.three === 1)).toBe(
    true,
  );
  expect(() => recommend(cells.slice(0, 16), 8)).toThrow();
});
