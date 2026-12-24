export const tools = [
  {
    id: "upgrade",
    name: "시즈나이트 가공",
    description: "상급·최상급 원석에서 슈퍼에픽 확률이 가장 높은 가공법을 찾아요.",
  },
  {
    id: "bingo",
    name: "빙고 이벤트",
    description: "남은 기회로 4빙고 이상 달성할 확률이 가장 높은 칸을 찾아요.",
    input: "현재 빙고판, 남은 선택 기회",
    output: "칸별 목표 달성 확률과 추천 칸 (동률 포함)",
    needed: "판 크기와 줄 인정 기준, 추첨 방식, 숨은 값 분포와 추가 기회 규칙",
  },
  {
    id: "gear",
    name: "장비 세팅",
    description: "쿠키와 콘텐츠에 맞춰 보유 장비의 조합별 성능을 비교해요.",
    input: "쿠키, 콘텐츠, 보유 장비와 현재 세팅",
    output: "목적별 추천 조합, 현재 대비 변화와 교체 우선순위",
    needed:
      "쿠키 능력치와 스킬 계수, 장비·세트·아티팩트·시즈나이트 효과와 전투 공식",
  },
] as const;
export function route(path: string) {
  return tools.find(
    (tool) =>
      path === tool.id ||
      path === tool.id + "/" ||
      path === tool.id + "/index.html",
  );
}
