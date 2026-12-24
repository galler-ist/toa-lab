import { copyFileSync, mkdirSync } from "node:fs";
import { tools } from "../src/features/tools.ts";

for (const { id } of tools) {
  mkdirSync(`dist/${id}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${id}/index.html`);
}
