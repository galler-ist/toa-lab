import { ores, methods, keys, type Ore, type Method } from "./rules.ts";

export type Move = { method: Method; value: number };
export type State = {
  ore: Ore;
  position: number;
  left: number;
  cut: number;
  stabilize: number;
};
export function initial(ore: Ore): State {
  return { ore, position: 0, left: ores[ore].turns, cut: 3, stabilize: 3 };
}
export function finished(s: State) {
  return s.left === 0 || s.position >= 16;
}
function available(s: State, method: Method) {
  return !finished(s) && (method === "hit" || s[method] > 0);
}
export function advance(s: State, { method, value }: Move): State {
  if (!available(s, method) || !methods[method].values.includes(value))
    throw new Error("허용되지 않은 가공 결과입니다.");
  const next = {
    ...s,
    position: Math.max(0, s.position + value),
    left: s.left - 1,
  };
  if (method !== "hit") next[method]--;
  return next;
}

// With 4, 6 or 5 equally likely outcomes, every turn can be
// represented by 60 equally weighted branches. Integer scores preserve ties.
export function analyze(start: State) {
  const cache = new Map<string, number>();
  function best(s: State): number {
    if (s.position >= 16) return 0;
    if (s.left === 0) return Number(ores[s.ore].targets.includes(s.position));
    const key = [s.position, s.left, s.cut, s.stabilize].join(",");
    const cached = cache.get(key);
    if (cached !== undefined) return cached;
    const score = Math.max(
      ...keys.filter((m) => available(s, m)).map((m) => evaluate(s, m)),
    );
    cache.set(key, score);
    return score;
  }
  function evaluate(s: State, method: Method) {
    const values = methods[method].values;
    return (
      values.reduce(
        (sum, value) => sum + best(advance(s, { method, value })),
        0,
      ) *
      (60 / values.length)
    );
  }
  const scores = keys
    .filter((m) => available(start, m))
    .map((method) => ({ method, score: evaluate(start, method) }));
  const max = Math.max(0, ...scores.map((x) => x.score));
  const options = scores.map(({ method, score }) => ({
    method,
    chance: score / 60 ** start.left,
    best: score > 0 && score === max,
  }));

  const branches = options.map(({ method }) =>
    methods[method].values.map((value) => {
      const next = advance(start, { method, value });
      return {
        value,
        position: next.position,
        chance: best(next) / 60 ** next.left,
      };
    }),
  );
  return { options, branches, states: cache.size };
}

export function forecast(start: State) {
  return analyze(start).options;
}
