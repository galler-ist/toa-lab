const indices = [0, 1, 2, 3, 4];
export const lines = [
  ...indices.map((row) => indices.map((col) => row * 5 + col)),
  ...indices.map((col) => indices.map((row) => row * 5 + col)),
  indices.map((i) => 6 * i),
  indices.map((i) => 4 + 4 * i),
];
export function countLines(selected: ReadonlySet<number>) {
  return lines.filter((line) => line.every((cell) => selected.has(cell)))
    .length;
}

export const cells = Array.from({ length: 25 }, (_, i) => i + 1);
export function validateMove(history: number[], next: number) {
  if (!Number.isInteger(next) || next < 1 || next > 25)
    return "1부터 25까지의 정수를 입력하세요.";
  if (history.includes(next)) return "이미 선택한 칸입니다.";
  return "";
}
