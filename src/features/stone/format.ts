export function delta(n: number) {
  return n > 0 ? "+" + n : String(n);
}
export function percent(p: number) {
  if (p === 0 || p === 1) return p * 100 + "%";
  if (p < 0.0001) return "<0.01%";
  if (p > 0.9999) return ">99.99%";
  return (100 * p).toFixed(2) + "%";
}
