// まとめて parse し直す（パーサを直したあとの全件など）。raw は1資料ずつバケットから取り、終わるたびに消す。
//   bun run pipeline:reparse --parser <名前> [--shard i/n]
//   bun run pipeline:reparse <sourceId...>
// 1資料ごとに parse → validate を別プロセスで回す（1つ落ちても続け、最後にまとめて報告する）。
// 手元で回してもディスクは最大1資料分しか使わない。全件は GitHub Actions の「再パース」（reparse.yml）で回せる。
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { SOURCES } from "./registry/sources";
import { parsedPath, rawMetaPath, validationPath } from "./lib/store";

const args = process.argv.slice(2);
const take = (flag: string) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const parser = take("--parser");
const shard = take("--shard");
let ids = parser ? SOURCES.filter((s) => s.parser === parser).map((s) => s.id) : args;
const unknown = ids.filter((id) => !SOURCES.some((s) => s.id === id));
if (ids.length === 0 || unknown.length) {
  console.error(unknown.length ? `ソースが見つかりません: ${unknown.join(", ")}` : "sourceId か --parser <名前> を渡してください");
  process.exit(1);
}
ids = ids.filter((id) => !id.startsWith("fixture-") && existsSync(rawMetaPath(id)));
if (shard) {
  const [i, n] = shard.split("/").map(Number);
  ids = ids.filter((_, k) => k % n === i);
}
// parse し直すと parsedAt（validate は checkedAt など）だけが変わる。**時刻だけの差分は元に戻す** —
// 残すと全資料が「変わった」ことになり、パーサの直しで本当に変わった資料が埋もれる
const stripTimes = (text: string) => text.replace(/^\s*"(parsedAt|validatedAt|checkedAt|generatedAt)": "[^"]*",?\n/gm, "");
function revertIfOnlyTimestamps(path: string): void {
  const rel = relative(process.cwd(), path);
  const head = spawnSync("git", ["show", `HEAD:${rel}`], { encoding: "utf8", maxBuffer: 1 << 28 });
  if (head.status !== 0 || !existsSync(path)) return; // 新しいファイル
  if (stripTimes(head.stdout) === stripTimes(readFileSync(path, "utf8"))) writeFileSync(path, head.stdout);
}
const failed: string[] = [];
let done = 0;
for (const id of ids) {
  const run = (script: string) => spawnSync("bun", [`pipeline/${script}.ts`, id], { encoding: "utf8" });
  const p = run("parse");
  if (p.status !== 0) { failed.push(`${id}: parse — ${(p.stderr || p.stdout).trim().split("\n").slice(-2).join(" / ").slice(0, 300)}`); continue; }
  const v = run("validate");
  revertIfOnlyTimestamps(parsedPath(id));
  revertIfOnlyTimestamps(validationPath(id));
  if (v.status !== 0) failed.push(`${id}: validate — ${(v.stderr || v.stdout).trim().split("\n").slice(-2).join(" / ").slice(0, 300)}`);
  if (++done % 50 === 0) console.log(`${done}/${ids.length}（失敗 ${failed.length}）`);
}
console.log(`完了: ${ids.length} 資料・失敗 ${failed.length}`);
for (const f of failed) console.log("  ✗ " + f);
process.exit(failed.length ? 1 : 0);
