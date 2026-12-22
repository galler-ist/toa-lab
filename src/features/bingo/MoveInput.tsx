import { useState } from "react";
import { validateMove } from "./domain";

export function MoveInput({
  history,
  onMove,
}: {
  history: number[];
  onMove: (cell: number) => void;
}) {
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");
  const turn = history.length % 2 === 0 ? "내가 고른" : "게임이 뽑은";
  return (
    <form
      className="move"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const cell = /^[0-9]+$/.test(number.trim()) ? Number(number) : NaN;
        const message = validateMove(history, cell);
        setError(message);
        if (!message) {
          onMove(cell);
          setNumber("");
        }
      }}
    >
      <label htmlFor="move">{turn} 칸 번호</label>
      <div className="row">
        <input
          id="move"
          inputMode="numeric"
          placeholder="1~25"
          value={number}
          onChange={(e) => {
            setNumber(e.target.value);
            setError("");
          }}
        />
        <button>입력</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
