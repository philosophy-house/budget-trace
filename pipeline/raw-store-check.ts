// 検証ゲート: raw-meta に載っているファイルが、原本のバケット（GCS）に同じバイト数であるか。
//   bun run pipeline:raw-check            # origin/main から変わった raw-meta だけ（CI）
//   bun run pipeline:raw-check --all      # 全件（月次の照合）
//   bun run pipeline:raw-check --all --sha256 [--sample N]  # 中身まで取って sha256 を照合（重い。N 件だけ抜き取る）
//
// raw は git に載せない（2026-12-11〜）ので、**「raw-meta だけコミットされて原本がどこにも無い」**を止めるのは
// このゲートだけ。バケットは非公開なので認証が要る（lib/raw-store.ts の rawStoreToken。CI は Workload Identity 連携）。
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { rawBlobUrl, rawStoreToken } from "./lib/raw-store";

const args = process.argv.slice(2);
const all = args.includes("--all");
const withSha = args.includes("--sha256");
const sampleAt = args.indexOf("--sample");
const sample = sampleAt >= 0 ? Number(args[sampleAt + 1]) : 0;
const META_DIR = join(process.cwd(), "data", "raw-meta");

let metaFiles: string[];
if (all) {
  metaFiles = readdirSync(META_DIR).filter((f) => f.endsWith(".json"));
} else {
  // 2点の比較にする（CI は浅い clone で merge base が無い。PR の checkout は main とのマージ結果なので、main との差が PR の差）
  const base = process.env.RAW_CHECK_BASE ?? "origin/main";
  const out = execFileSync("git", ["-c", "core.quotePath=false", "diff", "--name-only", "--diff-filter=AM", base, "HEAD", "--", "data/raw-meta"], { encoding: "utf8" });
  metaFiles = out.split("\n").filter((p) => p.endsWith(".json")).map((p) => p.replace(/^data\/raw-meta\//, "")).filter((f) => existsSync(join(META_DIR, f)));
}

type Meta = { sourceId: string; files: { filename: string; sha256: string; bytes: number }[] };
let jobs: { sourceId: string; filename: string; sha256: string; bytes: number }[] = [];
for (const f of metaFiles) {
  const meta = JSON.parse(readFileSync(join(META_DIR, f), "utf8")) as Meta;
  if (meta.sourceId.startsWith("fixture-")) continue;
  for (const file of meta.files) jobs.push({ sourceId: meta.sourceId, ...file });
}
if (sample > 0 && jobs.length > sample) {
  // 抜き取りは sha256 の順で決める（乱数を使わない＝同じ入力なら同じ標本。日を変えたければ --sample の数を変える）
  jobs = jobs.sort((a, b) => a.sha256.localeCompare(b.sha256)).filter((_, i) => i % Math.floor(jobs.length / sample) === 0).slice(0, sample);
}

if (jobs.length === 0) {
  // 変わった raw-meta が無ければ、認証も要らない（fork からの PR は認証を取れないが、raw を足さない限りここで終わる）
  console.log("✓ 確かめる raw-meta が無い（main から変わっていない）");
  process.exit(0);
}
const problems: string[] = [];
async function check(j: (typeof jobs)[number]): Promise<void> {
  const url = rawBlobUrl(j.sourceId, j.filename);
  for (let attempt = 0; ; attempt++) {
    try {
      const auth = { authorization: `Bearer ${rawStoreToken()}` };
      const res = await fetch(url, { method: withSha ? "GET" : "HEAD", cache: "no-store", headers: auth });
      if (res.status === 404) { problems.push(`バケットに無い: ${j.sourceId}/${j.filename}`); return; }
      if (res.status === 401 || res.status === 403) { problems.push(`読めない（認証か権限）: ${j.sourceId}/${j.filename} — HTTP ${res.status}`); return; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (withSha) {
        const buf = new Uint8Array(await res.arrayBuffer());
        const got = createHash("sha256").update(buf).digest("hex");
        if (got !== j.sha256) problems.push(`sha256 が合わない: ${j.sourceId}/${j.filename}`);
      } else {
        // content-length が付かない応答なら、中身を取って数える
        const header = res.headers.get("content-length");
        const len = header !== null ? Number(header) : (await (await fetch(url, { cache: "no-store", headers: auth })).arrayBuffer()).byteLength;
        if (len !== j.bytes) problems.push(`バイト数が合わない: ${j.sourceId}/${j.filename}（バケット ${len} ≠ raw-meta ${j.bytes}）`);
      }
      return;
    } catch (e) {
      if (attempt >= 4) { problems.push(`確かめられない: ${j.sourceId}/${j.filename} — ${String(e).slice(0, 120)}`); return; }
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
    }
  }
}
const queue = [...jobs];
await Promise.all(Array.from({ length: withSha ? 8 : 16 }, async () => {
  for (let j = queue.shift(); j; j = queue.shift()) await check(j);
}));
if (problems.length) {
  console.error(`✗ 原本のバケットと raw-meta が食い違う（${problems.length} 件 / ${jobs.length} ファイル）:`);
  for (const p of problems.slice(0, 50)) console.error("    " + p);
  console.error("  fetch / ingest はバケットへ送ってから raw-meta を書く。送信が失敗していないか確かめる");
  process.exit(1);
}
console.log(`✓ 原本のバケットに ${jobs.length} ファイルがある（${withSha ? "sha256" : "バイト数"}を raw-meta と照合${all ? "・全件" : "・main から変わった分"}）`);
