import { useState } from "react";
import { ores, methods, keys, grade, type Ore } from "./rules";
import { advance, initial, forecast, finished, type Move } from "./solver";
import "./stone.css";

function delta(n: number) {
  return n > 0 ? "+" + n : String(n);
}
function percent(p: number) {
  if (p === 0 || p === 1) return p * 100 + "%";
  if (p < 0.0001) return "<0.01%";
  if (p > 0.9999) return ">99.99%";
  return (100 * p).toFixed(2) + "%";
}
export function StoneAdvisor() {
  const [ore, setOre] = useState<Ore>("high");
  const [records, setRecords] = useState<Record<Ore, Move[]>>({
    high: [],
    premium: [],
  });
  const history = records[ore];
  const update = (moves: Move[]) => setRecords({ ...records, [ore]: moves });
  const state = history.reduce(advance, initial(ore));
  const { position, left } = state;
  const end = finished(state);
  const options = forecast(state);
  const best = options.filter((x) => x.best);
  const goal = ores[ore].targets;
  return (
    <>
      <h1>시즈나이트 가공</h1>
      <p>
        원석을 선택하고 게임에서 나온 증감값을 눌러 다음 가공법을 확인하세요.
      </p>
      <div className="details stone">
        <section className="panel">
          <div className="ore-switch" role="group" aria-label="원석 등급">
            {(["high", "premium"] as const).map((id) => (
              <button
                key={id}
                aria-pressed={ore === id}
                onClick={() => setOre(id)}
              >
                {ores[id].name} · {ores[id].turns}회
              </button>
            ))}
          </div>
          <div className="row status">
            <output className="score">
              현재 <b>{position}</b>칸
            </output>
            <strong>남은 가공 {left}회</strong>
          </div>
          <div className="track" aria-label="가공 진행도">
            {Array.from({ length: 16 }, (_, i) => {
              const n = i + 1;
              return (
                <span
                  key={n}
                  aria-current={position === n}
                  className={
                    n === 16
                      ? "bust"
                      : goal.includes(n)
                        ? "target"
                        : position >= n
                          ? "filled"
                          : ""
                  }
                >
                  {n}
                </span>
              );
            })}
          </div>
          <p className="muted">
            마지막에 <strong>{goal.join("칸 또는 ")}칸</strong>이면
            슈퍼에픽입니다. 16칸 이상은 즉시 꽝이에요.
          </p>
          <div className="row actions">
            <button
              disabled={!history.length}
              onClick={() => update(history.slice(0, -1))}
            >
              한 단계 취소
            </button>
            <button disabled={!history.length} onClick={() => update([])}>
              이 원석 초기화
            </button>
          </div>
          {history.length > 0 && (
            <details className="log">
              <summary>가공 기록 · {history.length}회</summary>
              <ol>
                {history.map(({ method, value }, i) => (
                  <li key={i}>
                    {methods[method].name} {delta(value)} →{" "}
                    {
                      history.slice(0, i + 1).reduce(advance, initial(ore))
                        .position
                    }
                    칸
                  </li>
                ))}
              </ol>
            </details>
          )}
        </section>
        <section className="panel">
          <h2>{end ? "가공 결과" : "다음 가공 추천"}</h2>
          <div className="pick" role="status">
            {end ? (
              <strong>
                {position}칸 · {grade(ore, position)}
                {position >= 16 ? " (즉시 종료)" : ""}
              </strong>
            ) : best.length ? (
              <>
                <strong>
                  {best.map((x) => methods[x.method].name).join(" · ")}
                </strong>
                <div>
                  최종 슈퍼에픽 확률 <b>{percent(best[0].chance)}</b>
                </div>
              </>
            ) : (
              <strong>남은 가공으로는 슈퍼에픽을 완성할 수 없어요. (0%)</strong>
            )}
          </div>
          {!end && (
            <>
              <p className="muted">
                각 방법을 선택한 뒤에도 매번 최선의 방법을 쓸 때의 최종
                확률입니다.
              </p>
              {keys.map((method) => {
                const option = options.find((r) => r.method === method);
                const { name, values } = methods[method];
                return (
                  <div
                    key={method}
                    className={"choice" + (option?.best ? " best" : "")}
                  >
                    <div className="row">
                      <strong>{name}</strong>
                      <b>{option ? percent(option.chance) : "소진"}</b>
                    </div>
                    {method !== "hit" && (
                      <p className="muted">남은 사용 {state[method]}회</p>
                    )}
                    {option && (
                      <div className="values">
                        {values.map((value) => (
                          <button
                            key={value}
                            aria-label={name + " " + delta(value)}
                            onClick={() =>
                              update([...history, { method, value }])
                            }
                          >
                            {delta(value)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </section>
      </div>
      <details className="method">
        <summary>가공 규칙과 계산 원리</summary>
        <h3>가공별 결과와 확률</h3>
        <p>
          0칸에서 시작하며 음수가 되면 0칸으로 돌아옵니다. 매회 독립적으로 세게
          두드리기는 +3~+6 중 각각 25%, 세공은 −3~+2 중 각각 1/6, 안정제는 0~+4
          중 각각 20%입니다. 세공과 안정제는 각각 최대 3회 사용합니다.
        </p>
        <h3>마지막 가공 후 등급</h3>
        <p>
          상급은 1~9칸과 13~14칸이 레어, 10~12칸이 에픽, 15칸이 슈퍼에픽입니다.
          최상급은 13·15칸이 슈퍼에픽, 1~12칸과 14칸이 에픽입니다.
        </p>
        <h3>동적 계획법(DP)</h3>
        <p>
          현재 칸과 남은 가공·세공·안정제 횟수를 기준으로 다음 결과를 모두
          계산합니다. 각 결과에서 가장 높은 최종 성공 확률을 구하고, 발생 확률에
          따라 가중 평균을 냅니다. 같은 판정 조건의 결과는 재사용합니다. 동률은
          반올림 전에 비교해 모두 추천합니다.
        </p>
      </details>
      <p className="rules">
        시즈나이트 가공 규칙 v1 · 기획자 확인 · 2026-12-24 기준
      </p>
    </>
  );
}
