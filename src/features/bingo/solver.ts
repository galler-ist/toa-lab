import { cells, lines } from "./domain.ts";

const bit = (cell: number) => 1 << (cell - 1);
const lineMasks = lines.map((line) =>
  line.reduce((mask, i) => mask | (1 << i), 0),
);
export const maskOf = (history: number[]) =>
  history.reduce((mask, n) => mask | bit(n), 0);
export type Counts = [number, number];
export type Table = Record<number, Counts>;

// Each outcome has the same denominator at a given depth. Compare integer
// path counts first for >=4, then for >=3 to preserve exact ties.
export function solve(history: number[], turns: number, opening?: Table) {
  const fixed = maskOf(history);
  const free = cells.filter((n) => !(fixed & bit(n)));
  const steps = 2 * turns - history.length;
  if (
    steps <= 0 ||
    steps > free.length ||
    steps % 2 ||
    !Number.isInteger(turns) ||
    free.length + history.length !== 25 ||
    history.some((n) => !cells.includes(n))
  )
    throw new Error("판 상태와 남은 횟수를 확인하세요.");
  const size = 1 << free.length;
  const four = new Float64Array(size);
  const three = new Float64Array(size);
  // Compress the board to the remaining cells. Supersets have larger indices.
  const targets = lineMasks.map((line) =>
    free.reduce((m, n, i) => (line & bit(n) ? m | (1 << i) : m), 0),
  );
  const depth = new Uint8Array(size);
  for (let i = 1; i < size; i++) depth[i] = depth[i & (i - 1)] + 1;
  for (let index = size - 1; index > 0; index--) {
    const left = steps - depth[index];
    if (left < 0) continue;
    let a = 0,
      b = 0;
    if (left === 0) {
      let complete = 0;
      for (const line of targets) if ((index & line) === line) complete++;
      a = Number(complete >= 4);
      b = Number(complete >= 3);
    } else {
      const random = left % 2 === 1;
      for (let empty = (size - 1) ^ index; empty; empty &= empty - 1) {
        const next = index | (empty & -empty);
        const x = four[next],
          y = three[next];
        if (random) {
          a += x;
          b += y;
        } else if (x > a || (x === a && y > b)) {
          a = x;
          b = y;
        }
      }
    }
    four[index] = a;
    three[index] = b;
    if (opening && history.length === 0 && depth[index] <= 5 && left % 2)
      opening[index] = [a, b];
  }
  return free.map((cell, i) => ({
    cell,
    counts: [four[1 << i], three[1 << i]] as Counts,
  }));
}

export function recommend(history: number[], turns: number, table?: Table) {
  if (
    !Number.isInteger(turns) ||
    turns < 1 ||
    turns > 12 ||
    history.length % 2 ||
    history.length >= 2 * turns ||
    new Set(history).size !== history.length ||
    history.some((n) => !cells.includes(n))
  )
    throw new Error("판 상태와 선택 횟수를 확인하세요.");
  let total = 1;
  for (let i = history.length; i < turns * 2; i += 2) total *= 24 - i;
  const options =
    history.length >= 6 && turns >= 6
      ? solve(history, turns)
      : cells
          .filter((cell) => !history.includes(cell))
          .map((cell) => {
            // Three distinct lines need at least 5+4+3 cells.
            const counts: Counts | undefined =
              turns < 6 ? [0, 0] : table?.[maskOf([...history, cell])];
            if (
              !counts ||
              counts.length !== 2 ||
              counts.some(
                (x) => !Number.isSafeInteger(x) || x < 0 || x > total,
              ) ||
              counts[0] > counts[1]
            )
              throw new Error("계산표를 확인할 수 없습니다.");
            return { cell, counts };
          });
  options.sort(
    (a, b) => b.counts[0] - a.counts[0] || b.counts[1] - a.counts[1],
  );
  const [a, b] = options[0].counts;
  return options.map(({ cell, counts: [x, y] }) => ({
    cell,
    four: x / total,
    three: y / total,
    best: x === a && y === b,
  }));
}
