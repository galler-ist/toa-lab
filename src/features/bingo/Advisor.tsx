import { useEffect, useState } from "react";
import { cells, countLines } from "./domain";
import { MoveInput } from "./MoveInput";
import type { recommend } from "./solver";

type Results = ReturnType<typeof recommend>;
function percent(value: number) {
  if (value === 0 || value === 1) return value * 100 + "%";
  if (value < 0.0001) return "<0.01%";
  if (value > 0.9999) return ">99.99%";
  return (value * 100).toFixed(2) + "%";
}

function Forecast({ history, turns }: { history: number[]; turns: number }) {
  const [results, setResults] = useState<Results | null>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const worker = new Worker(new URL("./advisor.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = (e) => setResults(e.data);
    worker.onerror = () => setResults(null);
    worker.postMessage({
      history,
      turns,
      base: new URL(import.meta.env.BASE_URL, document.baseURI).href,
    });
    return () => worker.terminate();
  }, [history, turns, retry]);
  if (results === undefined)
    return <p role="status">남은 경우의 수를 계산하고 있어요…</p>;
  if (!results)
    return (
      <button
        onClick={() => {
          setResults(undefined);
          setRetry(retry + 1);
        }}
      >
        계산 실패 · 다시 시도
      </button>
    );
  const top = results[0];
  const best = results.filter((r) => r.best);
  return (
    <>
      <div className="pick" role="status">
        <strong>
          {!top.three
            ? "3빙고와 4빙고 모두 불가능해요"
            : best.length === results.length
              ? "모든 빈칸의 확률이 같아요"
              : "추천 " + best.map((r) => r.cell + "번").join(", ")}
        </strong>
        <div>
          4빙고 이상 <b>{percent(top.four)}</b> · 3빙고 이상{" "}
          {percent(top.three)}
        </div>
        {!top.four && !!top.three && (
          <div>4빙고가 불가능해 3빙고를 기준으로 비교했어요.</div>
        )}
      </div>
      <table>
        <caption>다음 한 칸을 고른 뒤 최종 달성 확률</caption>
        <thead>
          <tr>
            <th>칸 번호</th>
            <th>4빙고 이상</th>
            <th>3빙고 이상</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.cell} className={r.best ? "optimal" : ""}>
              <th>
                {r.cell}번 {r.best && best.length < results.length ? "★" : ""}
              </th>
              <td>{percent(r.four)}</td>
              <td>{percent(r.three)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
export function Advisor() {
  const turns = 8;
  const [history, setHistory] = useState<number[]>([]);
  const lines = countLines(new Set(history.map((n) => n - 1)));
  const pending = history.length % 2 === 1;
  const done = history.length === 2 * turns;
  const add = (n: number) => setHistory([...history, n]);
  return (
    <>
      <h1>빙고 이벤트</h1>
      <p>
        4빙고 이상을 우선하고, 확률이 같으면 3빙고 이상 달성 확률이 높은 칸을
        추천해요.
      </p>
      <details className="method">
        <summary>
          추천은 어떻게 계산하나요?{" "}
          <span>동적 계획법(DP) · 55,455개 상태 사전 계산</span>
        </summary>
        <h3>같은 판은 한 번만 계산해요</h3>
        <p>
          내가 13번을 고르고 게임이 1번을 뽑아도, 순서가 반대여도 남은 칸은
          같아요. 각 칸의 선택 여부를 25개의 비트로 기록해 같은 판의 계산 결과를
          재사용합니다.
        </p>
        <h3>마지막 추첨부터 거꾸로 계산해요</h3>
        <p>
          16칸이 채워진 판에서 목표 달성 여부를 판정합니다. 게임 차례에는 남은
          칸별 결과를 같은 비중으로 평균 내고, 내 차례에는 4빙고 이상 확률이
          가장 높은 선택을 남깁니다. 동률이면 3빙고 이상 확률을 비교합니다.
        </p>
        <h3>첫 세 번의 선택은 미리 계산해요</h3>
        <p>
          내가 고른 직후의 판은 1칸, 3칸, 5칸이 채워져요. 25칸에서 이만큼 고르는
          조합을 모두 더하면 아래와 같습니다.
        </p>
        <strong>25 + 2,300 + 53,130 = 55,455개</strong>
        <p>
          이 결과는 사이트를 빌드할 때 저장해요. 네 번째 선택부터는 이미 6칸이
          정해져 있으므로 현재 판에서 가능한 경우만 브라우저의 별도 작업
          스레드(Web Worker)에서 계산합니다.
        </p>
      </details>
      <div className="details advisor">
        <section className="panel">
          <h2>
            {done ? "입력 완료" : pending ? "게임이 뽑은 칸" : "내가 고른 칸"}
          </h2>
          <p>
            내 선택 → 게임 추첨을 8회 반복해요. 왼쪽 위부터 1~25번으로 보고 판을
            누르거나 번호를 입력하세요.
          </p>
          <div className="row">
            <output className="score" aria-live="polite">
              완성 <b>{lines}</b>줄
            </output>
            <span>
              내 선택 {Math.ceil(history.length / 2)} / {turns}회
            </span>
          </div>
          <div className="board">
            {cells.map((n) => {
              const i = history.indexOf(n);
              const who = i < 0 ? "" : i % 2 ? "게임" : "나";
              return (
                <button
                  key={n}
                  disabled={done || i >= 0}
                  className={i < 0 ? "" : i % 2 ? "game" : "mine"}
                  onClick={() => add(n)}
                >
                  {n}
                  {who && <small>{who}</small>}
                </button>
              );
            })}
          </div>
          {!done && <MoveInput history={history} onMove={add} />}
          <div className="row">
            <button
              disabled={!history.length}
              onClick={() => setHistory(history.slice(0, -1))}
            >
              한 칸 취소
            </button>
            <button disabled={!history.length} onClick={() => setHistory([])}>
              판 초기화
            </button>
          </div>
        </section>
        <section className="panel">
          <h2>{done ? "최종 결과" : "다음 칸 추천"}</h2>
          {done ? (
            <strong>
              {lines >= 4
                ? lines + "빙고 · 최대 보상 달성!"
                : "선택 종료 · " + lines + "빙고"}
            </strong>
          ) : pending ? (
            <p role="status">게임이 뽑은 칸을 입력하면 다시 계산해요.</p>
          ) : (
            <Forecast
              key={history.join("-") + "/" + turns}
              history={history}
              turns={turns}
            />
          )}
        </section>
      </div>
      <p className="rules">
        계산 기준 · 기획자 확인 규칙 v1 (2026-12-22) · 빈 5×5 판에서
        가로·세로·대각선 12줄을 셉니다. 4빙고를 달성해도 8회차까지 매번 게임이
        남은 칸 중 하나를 균등하게 뽑습니다. 이후에도 매번 최선의 칸을 선택할
        때의 확률이며, 반올림 전 값으로 순위를 정합니다.
      </p>
    </>
  );
}
