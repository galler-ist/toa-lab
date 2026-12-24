import { expect, test } from "vitest";
import { grade } from "./rules";
import { analyze, advance, initial, forecast, finished } from "./solver";
test("두 원석의 완성 구간과 초과 실패", () => {
  for (let n = 1; n <= 21; n++) {
    expect(grade("high", n)).toBe(
      n >= 16
        ? "꽝"
        : n === 15
          ? "슈퍼에픽"
          : n >= 10 && n <= 12
            ? "에픽"
            : "레어",
    );
    expect(grade("premium", n)).toBe(
      n >= 16 ? "꽝" : n === 13 || n === 15 ? "슈퍼에픽" : "에픽",
    );
  }
});

test.each(["high", "premium"] as const)("%s 가공 횟수와 즉시 종료", (ore) => {
  let s = initial(ore);
  expect(s.left).toBe(ore === "high" ? 8 : 7);
  for (const value of [6, 6, 3]) s = advance(s, { method: "hit", value });
  expect(finished(s)).toBe(false);
  for (const value of [3, 6]) {
    const bust = advance(s, { method: "hit", value });
    expect(finished(bust)).toBe(true);
    expect(forecast(bust)).toEqual([]);
    expect(() => advance(bust, { method: "cut", value: -3 })).toThrow();
  }
});
test("무효 결과와 소진된 방법을 차단한다", () => {
  let s = initial("high");
  expect(() => advance(s, { method: "hit", value: 2 })).toThrow();
  expect(() => advance(s, { method: "stabilize", value: 5 })).toThrow();
  for (let i = 0; i < 3; i++) s = advance(s, { method: "stabilize", value: 4 });
  expect(s.cut).toBe(3);
  expect(() => advance(s, { method: "stabilize", value: 0 })).toThrow();
  expect(forecast(s).some((x) => x.method === "stabilize")).toBe(false);
  for (let i = 0; i < 3; i++) s = advance(s, { method: "cut", value: -1 });
  expect(forecast(s).map((x) => x.method)).toEqual(["hit"]);
});
test("16칸에 정확히 도달해도 실패", () => {
  const end = advance(
    { ...initial("premium"), position: 12, left: 3 },
    { method: "stabilize", value: 4 },
  );
  expect(finished(end)).toBe(true);
  expect(grade(end.ore, end.position)).toBe("꽝");
});
test("불가능한 판에서 추천 표시 안 함", () => {
  const r = forecast({ ...initial("high"), left: 1, position: 8 });
  expect(r.every((x) => !x.best && x.chance === 0)).toBe(true);
});

test("최상급 마지막 9칸에서 두 목표를 모두 반영", () => {
  const options = forecast({ ...initial("premium"), position: 9, left: 1 });
  expect(options.filter((x) => x.best).map((x) => x.method)).toEqual(["hit"]);
  expect(options.map((x) => x.chance)).toEqual([0.5, 0, 0.2]);
});
test("목표 칸이라도 강제 가공이 남아 있으면 확정 성공이 아니다", () => {
  const options = forecast({
    ...initial("high"),
    position: 15,
    left: 1,
    cut: 0,
    stabilize: 0,
  });
  expect(options).toEqual([{ method: "hit", chance: 0, best: false }]);
});
test.each(["high", "premium"] as const)(
  "%s 마지막 두 번의 전체 경로와 일치",
  (ore) => {
    const choices = [
      [3, 4, 5, 6],
      [-3, -2, -1, 0, 1, 2],
      [0, 1, 2, 3, 4],
    ];
    const targets = ore === "high" ? [15] : [13, 15];
    for (let position = 6; position < 16; position++) {
      const actual = forecast({
        ...initial(ore),
        position,
        left: 2,
        cut: 1,
        stabilize: 1,
      });
      choices.forEach((values, i) => {
        const expected =
          values
            .map((v) => {
              const p = position + v;
              if (p >= 16) return 0;
              return Math.max(
                ...choices.map((moves, j) =>
                  i === j && j !== 0
                    ? 0
                    : moves.filter((d) => targets.includes(p + d)).length /
                      moves.length,
                ),
              );
            })
            .reduce((a, b) => a + b, 0) / values.length;
        expect(actual[i].chance).toBeCloseTo(expected, 12);
      });
    }
  },
);
test("세공 하한과 0칸 등급 미확인", () => {
  const next = advance(initial("high"), { method: "cut", value: -3 });
  expect(next.position).toBe(0);
  expect(next.cut).toBe(2);
  expect(next.left).toBe(7);
  expect(grade("high", 0)).toBe("등급 미확인");
});
test("상급 두 번 남은 11칸에서 서로 다른 방법의 정확한 동률", () => {
  const options = forecast({
    ...initial("high"),
    left: 2,
    position: 11,
    cut: 1,
    stabilize: 1,
  });
  expect(options.filter((r) => r.best).map((r) => r.method)).toEqual([
    "cut",
    "stabilize",
  ]);
  expect(options.map((r) => r.chance)).toEqual([0.1, 0.2, 0.2]);
});
test("초기 추천 확률", () => {
  for (const ore of ["high", "premium"] as const) {
    const r = forecast(initial(ore)).filter((x) => x.best);
    expect(r.map((x) => x.method)).toEqual(["hit"]);
    expect(r[0].chance).toBeCloseTo(
      ore === "high" ? 0.19171122685185185 : 0.41244010416666665,
      12,
    );
  }
});

test.each(["high", "premium"] as const)(
  "%s 결과별 확률 평균과 추천 확률 일치",
  (ore) => {
    for (const state of [
      initial(ore),
      { ...initial(ore), position: 14, left: 1, cut: 0 },
    ]) {
      const { options, branches } = analyze(state);
      options.forEach(({ chance }, i) => {
        expect(
          branches[i].reduce((sum, b) => sum + b.chance, 0) /
            branches[i].length,
        ).toBeCloseTo(chance, 12);
      });
    }
    expect(analyze({ ...initial(ore), left: 0 }).branches).toEqual([]);
  },
);
