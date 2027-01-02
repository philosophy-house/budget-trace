// [1]→ 国立国会図書館 WARP に、raw と同じ写しがあるかを確かめて data/warp.json に書く。
// 使い方: bun run pipeline:warp [sourceId...] [--limit 50]
//   引数なしは、第三者の写しがまだ無い資料を、取得の古い順に --limit 件だけ確かめる
//
// 手順: 公式の API（TimeMap・手続き不要）で収集の一覧を引き、取得した日に近い版から最大3つを落として
// sha256 を比べる。一致したものだけを写しとして使う（pipeline/lib/warp.ts）。
//
// 行儀: WARP は大量アクセスを遮断すると明記している。1件ずつ・6秒以上空け、1日の要求数に上限を置く
// （どちらも全ワークツリーで共有）。「アクセスが集中」・429 が返ったら、その場で止める。
import { createHash } from "node:crypto";
import { SOURCES } from "./registry/sources";
import { DATA_DIR, readJson, readRawMeta } from "./lib/store";
import { acquireArchiveLock, positiveEnv, takeDailyRequest, waitForSlot } from "./lib/archive-state";
import { VERIFIABLE_RE } from "./lib/wayback";
import { archivesLedgerSchema } from "./types";
import { join } from "node:path";
import {
  isHtmlFile, isTimemap, isUsableWarp, loadWarpLedger, orderCaptures, parseTimemap, saveWarpLedger, warpCheckDue, warpKey, warpRawUrl,
  type WarpEntry,
} from "./lib/warp";

const UA = "budget-trace warp check (github.com/philosophy-house/budget-trace)";
const INTERVAL_MS = 6_000;
const DAILY_REQUESTS = positiveEnv("WARP_DAILY_REQUESTS", 400);
const TRY_CAPTURES = 3;

const args = process.argv.slice(2);
const li = args.indexOf("--limit");
const limit = li >= 0 ? Number(args[li + 1]) : 50;
if (!Number.isInteger(limit) || limit <= 0) throw new Error("--limit は1以上の整数");
const ids = args.filter((a, i) => !a.startsWith("--") && (li < 0 || i !== li + 1));
const unknown = ids.filter((id) => !SOURCES.some((s) => s.id === id));
if (unknown.length) {
  console.error(`ソースが見つかりません: ${unknown.join(", ")}`);
  process.exit(1);
}
await acquireArchiveLock(args, args.includes("--wait"));

/** 実行ごと止める理由（上限・遮断）。1件の失敗とは分ける */
class StopRun extends Error {}

async function get(url: string): Promise<Response> {
  if (!takeDailyRequest("warp", DAILY_REQUESTS)) throw new StopRun(`今日の上限（${DAILY_REQUESTS} 要求）に達した`);
  await waitForSlot("warp", INTERVAL_MS);
  return fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(180_000) });
}

const ledger = new Map(loadWarpLedger().map((e) => [warpKey(e.sourceId, e.url), e]));
const verifiedOnWayback = new Set(
  archivesLedgerSchema.parse(readJson(join(DATA_DIR, "archives.json"))).entries
    .filter((e) => e.sha256Match === true)
    .map((e) => `${warpKey(e.sourceId, e.url)}\n${e.rawSha256 ?? ""}`),
);

type Target = { sourceId: string; url: string; filename: string; sha256: string; fetchedAt: string };
const targets: Target[] = [];
for (const s of SOURCES) {
  // HTML は WARP がリンクを書き換えるので照合できない。抜粋を原本にした資料は全体版を落とさない（§6-69）
  // 公開しない資料（privateRaw）は、写しへのリンクを出さないので照合もしない
  if (s.fixture || s.privateRaw || (ids.length && !ids.includes(s.id))) continue;
  for (const f of readRawMeta(s.id)?.files ?? []) {
    if (f.excerpt || isHtmlFile(f.filename) || !/^https?:/.test(f.fetchedFrom) || /^https?:\/\/(web\.archive\.org|warp\.ndl\.go\.jp)\//.test(f.fetchedFrom)) continue;
    // 種別が page の資料にも PDF は混じる（議会の議決結果など）。拡張子の無いものは HTML とみて飛ばす
    if (s.kind === "page" && !VERIFIABLE_RE.test(f.filename)) continue;
    const key = warpKey(s.id, f.fetchedFrom);
    if (ids.length === 0 && (verifiedOnWayback.has(`${key}\n${f.sha256}`) || !warpCheckDue(ledger.get(key), f))) continue;
    if (isUsableWarp(ledger.get(key), f.sha256)) continue;
    targets.push({ sourceId: s.id, url: f.fetchedFrom, filename: f.filename, sha256: f.sha256, fetchedAt: f.fetchedAt });
  }
}
targets.sort((a, b) => a.fetchedAt.localeCompare(b.fetchedAt));
const batch = ids.length ? targets : targets.slice(0, limit);
console.log(`確かめる対象 ${batch.length} 件（残り ${targets.length - batch.length} 件）`);

async function check(t: Target): Promise<WarpEntry> {
  const base = { sourceId: t.sourceId, url: t.url, rawSha256: t.sha256 };
  const done = (status: WarpEntry["status"], extra: Partial<WarpEntry> = {}): WarpEntry => ({
    ...base, status, ...extra, checkedAt: new Date().toISOString(),
  });
  const tm = await get(`https://warp.ndl.go.jp/collections/timemap/${t.url}`);
  const text = await tm.text();
  if (!tm.ok) {
    if (tm.status === 429 || tm.status === 403) throw new StopRun(`一覧の要求を断られた（HTTP ${tm.status}）`);
    throw new Error(`一覧が HTTP ${tm.status}`);
  }
  if (!isTimemap(text)) throw new Error("一覧の形をした応答が返らない");
  const captures = orderCaptures(parseTimemap(text), t.fetchedAt);
  if (captures.length === 0) return done("absent");
  let opened = false;
  for (const ts of captures.slice(0, TRY_CAPTURES)) {
    const url = warpRawUrl(ts, t.url);
    const res = await get(url);
    if (res.ok) {
      if (/^text\/html/i.test(res.headers.get("content-type") ?? "")) {
        res.body?.cancel();
        // PDF や表計算のはずなのに HTML が返ったら、案内や「見つかりません」のページ。別の版を試す
        if (VERIFIABLE_RE.test(t.filename)) continue;
        return done("html");
      }
      const buf = Buffer.from(await res.arrayBuffer());
      opened = true;
      if (createHash("sha256").update(buf).digest("hex") === t.sha256) return done("match", { warpUrl: url, timestamp: ts });
      continue;
    }
    const body = await res.text();
    if (res.status === 429 || body.includes("アクセスが集中")) throw new StopRun(`WARP がアクセスを止めた（HTTP ${res.status}）`);
    // ⚠「館内限定」だけで見ない — 閲覧画面のカレンダーの凡例にも出る（data-sources.md）
    if (!opened && res.status === 403 && body.includes("館内限定公開")) return done("in-library");
    if (res.status >= 500) throw new Error(`写しが HTTP ${res.status}`);
  }
  return done(opened ? "mismatch" : "unavailable");
}

const tally = new Map<string, number>();
let stopped: string | null = null;
let streak = 0;
for (const t of batch) {
  try {
    const e = await check(t);
    streak = 0;
    ledger.set(warpKey(t.sourceId, t.url), e);
    saveWarpLedger([...ledger.values()]);
    tally.set(e.status, (tally.get(e.status) ?? 0) + 1);
    console.log(`${e.status === "match" ? "✓" : "-"} ${e.status} ${t.sourceId} ${e.warpUrl ?? t.url}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (err instanceof StopRun) stopped = msg;
    // 続けて失敗するのは相手が落ちているか断っている。叩き続けない
    else if (++streak >= 3) stopped = `3回続けて失敗（最後: ${msg}）`;
    console.log(`✗ ${t.sourceId}: ${msg}`);
    tally.set("失敗", (tally.get("失敗") ?? 0) + 1);
    if (stopped) break;
  }
}
console.log(`\n結果: ${[...tally].map(([k, v]) => `${k} ${v}`).join("・") || "なし"}（台帳 ${ledger.size} 件）`);
if (stopped) {
  console.log(`⚠ 途中で止めた: ${stopped}。日を改めて流す`);
  process.exit(2);
}
