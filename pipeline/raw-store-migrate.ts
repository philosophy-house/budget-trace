// 一度きりの移行: git に載っていた data/raw を全部ストアへ送る（2026-12-11）。
//   bun pipeline/raw-store-migrate.ts <raw を全部取り出してある checkout のパス>
// 送る前に手元の sha256 を raw-meta と照合し、ストアにすでに同じバイト数であるものは飛ばす（途中から再開できる）。
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { listRawStore, rawBlobPath, uploadRawFile } from "./lib/raw-store";

const root = process.argv[2];
if (!root) throw new Error("checkout のパスを渡してください");
const metaDir = join(root, "data", "raw-meta");
type Meta = { sourceId: string; files: { filename: string; sha256: string; bytes: number }[] };
const jobs: { sourceId: string; filename: string; sha256: string; bytes: number; path: string }[] = [];
const problems: string[] = [];
for (const f of readdirSync(metaDir)) {
  if (!f.endsWith(".json")) continue;
  const meta = JSON.parse(readFileSync(join(metaDir, f), "utf8")) as Meta;
  if (meta.sourceId.startsWith("fixture-")) continue;
  for (const file of meta.files) {
    const path = join(root, "data", "raw", meta.sourceId, file.filename);
    if (!existsSync(path)) { problems.push(`手元に無い: ${meta.sourceId}/${file.filename}`); continue; }
    jobs.push({ sourceId: meta.sourceId, ...file, path });
  }
}
console.log(`raw-meta: ${jobs.length} ファイル・${(jobs.reduce((s, j) => s + j.bytes, 0) / 2 ** 30).toFixed(2)} GiB`);
const remote = await listRawStore();
console.log(`ストアに既にある: ${remote.size} ファイル`);
let done = 0, skipped = 0, sent = 0, sentBytes = 0;
const started = Date.now();
async function work(j: (typeof jobs)[number]) {
  const key = rawBlobPath(j.sourceId, j.filename);
  if (remote.get(key) === j.bytes) { skipped++; return; }
  if (remote.has(key)) { problems.push(`ストアのバイト数が違う: ${key}（${remote.get(key)} ≠ ${j.bytes}）`); return; }
  const buf = readFileSync(j.path);
  if (statSync(j.path).size !== j.bytes || createHash("sha256").update(buf).digest("hex") !== j.sha256) {
    problems.push(`手元の中身が raw-meta と合わない: ${key}`); return;
  }
  for (let attempt = 0; ; attempt++) {
    try { await uploadRawFile(j.sourceId, j.filename, j.path); break; }
    catch (e) {
      if (attempt >= 4) { problems.push(`送れない: ${key} — ${String(e).slice(0, 200)}`); return; }
      await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
    }
  }
  sent++; sentBytes += j.bytes;
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let j = queue.shift(); j; j = queue.shift()) {
    await work(j);
    if (++done % 250 === 0) {
      const mbps = sentBytes / 2 ** 20 / ((Date.now() - started) / 1000);
      console.log(`${done}/${jobs.length}  送信 ${sent}（${(sentBytes / 2 ** 30).toFixed(2)} GiB・${mbps.toFixed(1)} MiB/s）  既存 ${skipped}  問題 ${problems.length}`);
    }
  }
}));
console.log(`完了: 送信 ${sent}（${(sentBytes / 2 ** 30).toFixed(2)} GiB） 既存 ${skipped} 問題 ${problems.length}`);
for (const p of problems) console.log("  ✗ " + p);
process.exit(problems.length ? 1 : 0);
