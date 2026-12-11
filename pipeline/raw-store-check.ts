// 検証ゲート: raw-meta に載っているファイルが、原本のストア（Vercel Blob）に同じバイト数であるか。
//   bun run pipeline:raw-check            # origin/main から変わった raw-meta だけ（PR の CI）
//   bun run pipeline:raw-check --all      # 全件（main の CI・月次の照合）
//   bun run pipeline:raw-check --all --sha256 [--sample N]  # 中身まで取って sha256 を照合（重い。N 件だけ抜き取る）
//
// raw は git に載せない（2026-12-11〜）ので、**「raw-meta だけコミットされて原本がどこにも無い」**を止めるのは
// このゲートだけ。
// - 変わった分だけのとき: 公開 URL を HEAD で見る（鍵は要らない。CI はこれ）
// - `--all` のとき: **ストアの一覧 API で見る**（BLOB_READ_WRITE_TOKEN が要る）。全件を HEAD で叩くと、Vercel の
//   攻撃対策に引っかかって 403（x-vercel-mitigated: challenge）で弾かれる — 11,047 件を43秒で叩いて実際に弾かれた（2026-12-11）
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { listRawStore, rawBlobPath, rawBlobUrl } from "./lib/raw-store";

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

const problems: string[] = [];
async function check(j: (typeof jobs)[number]): Promise<void> {
  const url = rawBlobUrl(j.sourceId, j.filename);
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { method: withSha ? "GET" : "HEAD", cache: "no-store" });
      if (res.status === 404) { problems.push(`ストアに無い: ${j.sourceId}/${j.filename}`); return; }
      if (res.status === 403 || res.status === 429) {
        // 攻撃対策に弾かれた。retry-after だけ待つ（回数には数えない上限つき）
        if (attempt >= 20) throw new Error(`HTTP ${res.status}（弾かれ続けている）`);
        await new Promise((r) => setTimeout(r, (Number(res.headers.get("retry-after")) || 30) * 1000));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (withSha) {
        const buf = new Uint8Array(await res.arrayBuffer());
        const got = createHash("sha256").update(buf).digest("hex");
        if (got !== j.sha256) problems.push(`sha256 が合わない: ${j.sourceId}/${j.filename}`);
      } else {
        // HTML などは圧縮して返り、HEAD に content-length が付かないことがある。そのときは中身を取って数える
        const header = res.headers.get("content-length");
        const len = header !== null ? Number(header) : (await (await fetch(url, { cache: "no-store" })).arrayBuffer()).byteLength;
        if (len !== j.bytes) problems.push(`バイト数が合わない: ${j.sourceId}/${j.filename}（ストア ${len} ≠ raw-meta ${j.bytes}）`);
      }
      return;
    } catch (e) {
      if (attempt >= 4 || String(e).includes("弾かれ続けている")) { problems.push(`確かめられない: ${j.sourceId}/${j.filename} — ${String(e).slice(0, 120)}`); return; }
      await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
    }
  }
}
if (all && !withSha) {
  const remote = await listRawStore();
  for (const j of jobs) {
    const size = remote.get(rawBlobPath(j.sourceId, j.filename));
    if (size === undefined) problems.push(`ストアに無い: ${j.sourceId}/${j.filename}`);
    else if (size !== j.bytes) problems.push(`バイト数が合わない: ${j.sourceId}/${j.filename}（ストア ${size} ≠ raw-meta ${j.bytes}）`);
  }
} else {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let j = queue.shift(); j; j = queue.shift()) await check(j);
  }));
}
if (problems.length) {
  console.error(`✗ 原本のストアと raw-meta が食い違う（${problems.length} 件 / ${jobs.length} ファイル）:`);
  for (const p of problems.slice(0, 50)) console.error("    " + p);
  console.error("  fetch / ingest はストアへ送ってから raw-meta を書く。送信が失敗していないか確かめる（BLOB_READ_WRITE_TOKEN は本体の .env.local）");
  process.exit(1);
}
console.log(`✓ 原本のストアに ${jobs.length} ファイルがある（${withSha ? "sha256" : "バイト数"}を raw-meta と照合${all ? "・全件" : "・main から変わった分"}）`);
