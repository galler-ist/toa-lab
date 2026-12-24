// 기획자 제공 시즈나이트 규칙 v1 · 2026-12-24
export const ores = {
  high: { name: "상급", turns: 8, targets: [15], epic: [10, 11, 12] },
  premium: {
    name: "최상급",
    turns: 7,
    targets: [13, 15],
    epic: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14],
  },
};
export type Ore = keyof typeof ores;
export const methods = {
  hit: { name: "세게 두드리기", values: [3, 4, 5, 6] },
  cut: { name: "세공하기", values: [-3, -2, -1, 0, 1, 2] },
  stabilize: { name: "안정제 사용", values: [0, 1, 2, 3, 4] },
};
export type Method = keyof typeof methods;
export const keys = Object.keys(methods) as Method[];
export function grade(ore: Ore, position: number) {
  if (position >= 16) return "꽝";
  if (position < 1) return "등급 미확인";
  if (ores[ore].targets.includes(position)) return "슈퍼에픽";
  return ores[ore].epic.includes(position) ? "에픽" : "레어";
}
