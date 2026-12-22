import { useState } from "react";
import { countLines } from "./domain";

export function Demo() {
  const [cells, setCells] = useState(new Set<number>());
  function toggle(i: number) {
    const next = new Set(cells);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setCells(next);
  }
  return (
    <section className="panel">
      <h2>5×5 빙고 데모</h2>
      <strong>일반 예시/실제 게임 미적용</strong>
      <p>
        칸을 눌러 선택하거나 해제하세요. 가로·세로·대각선 5칸이 모두 선택되면 한
        줄로 세어요. 실제 이벤트 규칙과 달성 확률은 미확인 상태입니다.
      </p>
      <div className="board">
        {Array.from({ length: 25 }, (_, i) => (
          <button key={i} aria-pressed={cells.has(i)} onClick={() => toggle(i)}>
            {cells.has(i) ? "✓ " : ""}
            {i + 1}
          </button>
        ))}
      </div>
      <div className="row">
        <output>완성 {countLines(cells)}줄</output>
        <button onClick={() => setCells(new Set())}>초기화</button>
      </div>
    </section>
  );
}
