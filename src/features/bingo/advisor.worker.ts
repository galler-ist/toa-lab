import { recommend } from "./solver";
self.onmessage = async ({
  data: { history, turns, base },
}: MessageEvent<{ history: number[]; turns: number; base: string }>) => {
  try {
    const table =
      history.length < 6 && turns >= 6
        ? await fetch(new URL("openings/v1-" + turns + ".json", base)).then(
            (r) => r.json(),
          )
        : undefined;
    self.postMessage(recommend(history, turns, table));
  } catch {
    self.postMessage(null);
  }
};
