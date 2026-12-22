import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { solve } from "../src/features/bingo/solver.ts";

mkdirSync("public/openings", { recursive: true });
const turns = 8;
const table = {};
solve([], turns, table);
assert.equal(Object.keys(table).length, 55455);
assert.deepEqual(table[1 << 12], [1340490968, 4839863984]);
writeFileSync("public/openings/v1-" + turns + ".json", JSON.stringify(table));
