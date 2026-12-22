const indices = [0, 1, 2, 3, 4];
const lines = [
  ...indices.map((row) => indices.map((col) => row * 5 + col)),
  ...indices.map((col) => indices.map((row) => row * 5 + col)),
  indices.map((i) => 6 * i),
  indices.map((i) => 4 + 4 * i),
];
export function countLines(selected: ReadonlySet<number>) {
  return lines.filter((line) => line.every((cell) => selected.has(cell)))
    .length;
}
