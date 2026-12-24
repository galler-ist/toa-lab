import { useState } from "react";
import { methods, ores } from "./rules";
import type { analyze, initial } from "./solver";
import { delta, percent } from "./format";

export function Explanation({
  state,
  analysis,
}: {
  state: ReturnType<typeof initial>;
  analysis: ReturnType<typeof analyze>;
}) {
  const { options, branches, states } = analysis;
  const [selected, select] = useState<string>();
  const index = Math.max(
    0,
    options.findIndex((o) => o.method === selected),
  );
  const choice = options[index];
  return (
    <>
      <h3>1. 현재 판을 네 숫자로 표현합니다</h3>
      <p>
        원석 등급을 고정하면 지금까지의 가공 순서와 무관하게 현재 칸 p, 남은
        가공 t, 남은 세공 c, 남은 안정제 a만으로 다음 선택을 결정할 수 있어요.
        각 추첨이 서로 독립이기 때문입니다.
      </p>
      <div className="formula">
        {ores[state.ore].name} 원석 · S = ({state.position}, {state.left},{" "}
        {state.cut}, {state.stabilize})
      </div>
      <h3>2. 각 방법의 기대 성공 확률을 비교합니다</h3>
      <p>
        상태 S에서 얻을 수 있는 최대 슈퍼에픽 확률을 V(S)라 부릅니다. 16칸
        이상이면 즉시 0입니다. 가공을 모두 마쳤다면 목표 칸에서만 1이고 나머지는
        0입니다.
      </p>
      <div className="formula">
        Q(S, m) = Σ P(d | m) × V(다음 상태)
        <br />
        V(S) = maxₘ Q(S, m)
      </div>
      <p>
        가공법 m에서 나올 수 있는 각 증감값 d에 대해 다음 판의 최적 확률을
        구합니다. 그 값을 발생 확률로 가중 평균한 것이 Q입니다. 사용 가능한 방법
        중 Q가 가장 큰 방법을 모두 추천합니다. 전부 0이면 달성 불가로 표시해요.
      </p>
      {choice && (
        <div className="breakdown">
          <h3>현재 판에서 직접 비교해 보세요</h3>
          <p>아래 선택은 가공 횟수를 소모하지 않습니다.</p>
          <div className="inspect">
            {options.map((o) => (
              <button
                key={o.method}
                aria-pressed={choice.method === o.method}
                onClick={() => select(o.method)}
              >
                {methods[o.method].name}
              </button>
            ))}
          </div>
          <table>
            <caption>
              {methods[choice.method].name} · 결과별 발생 확률 1/
              {branches[index].length}
            </caption>
            <thead>
              <tr>
                <th>증감</th>
                <th>도착 칸</th>
                <th>이후 최적 확률</th>
              </tr>
            </thead>
            <tbody>
              {branches[index].map((b) => (
                <tr key={b.value}>
                  <td>{delta(b.value)}</td>
                  <td>
                    {b.position}
                    {b.position >= 16 ? " · 꽝" : ""}
                  </td>
                  <td>{percent(b.chance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <strong role="status">
            반올림 전 확률의 평균 · {percent(choice.chance)}
          </strong>
        </div>
      )}
      <h3>3. 같은 상태의 답을 재사용합니다</h3>
      <p>
        필요한 다음 상태를 재귀적으로 탐색하고, 계산한 값을 저장하는
        메모이제이션을 사용합니다. 세공으로 칸 수가 감소해도 남은 가공 횟수는
        항상 1씩 줄어 순환하지 않아요.
      </p>
      <p>
        이번 계산에서 저장한 중간 상태는{" "}
        <b>{states.toLocaleString("ko-KR")}개</b>입니다. 시작 상태와 종료 판정은
        제외합니다. 새 결과를 입력하면 변경된 판을 기준으로 다시 계산해요.
      </p>
      <h3>4. 정확한 동률을 구합니다</h3>
      <p>
        결과 수 4·6·5의 최소공배수는 60입니다. 각 결과를 각각 15·10·12개씩 같은
        비중의 경우로 환산해 정수로 비교합니다. 최대 분모 60⁸도 JavaScript의
        안전한 정수 범위 안에 있어요. 표시할 때만 반올림합니다.
      </p>
      <p>
        예를 들어 상급 11칸에서 가공이 2회, 세공과 안정제가 각 1회 남았다면 세게
        두드리기 10%, 세공과 안정제는 각각 20%로 공동 추천입니다.
      </p>
    </>
  );
}
