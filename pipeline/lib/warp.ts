// [1b]→ 国立国会図書館 WARP（インターネット資料収集保存事業）の写しを、第三者の写しとして使うための部品。
//
// 2027-01-01・ユーザー判断。Wayback への一括登録が web.archive.org に「大量の自動アクセス」と見なされて
// 回線ごと止められたので、**先に WARP を確かめ、足りない分だけ Wayback に登録する**形にした。
// 標本調査（PDF・Excel 98件中81件が公開・照合した31件は全部 raw と一致）は docs/data-strategy.md。
//
// ここは通信をしない（台帳の型と判定だけ）。通信は pipeline/warp.ts。
import { existsSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { DATA_DIR, readJson } from "./store";

export const WARP_LEDGER_PATH = join(DATA_DIR, "warp.json");

/**
 * 確かめた結果。
 * - `match`      … ネットで開けて、raw と sha256 が一致した（＝第三者の写しとして使える唯一の状態）
 * - `mismatch`   … 開けるが、どの版も raw と一致しない（発行元が差し替えた・原本が別版）
 * - `in-library` … 館内限定公開（発行元がネット公開を許諾していない）
 * - `absent`     … 収集の記録が無い
 * - `html`       … ウェブページ。WARP がリンクを書き換えて返すので、raw と照合できない（Wayback に登録する）
 * - `unavailable`… 記録はあるが開けない（公開前の直近の収集・収集時に発行元が拒否など）
 */
export const warpEntrySchema = z.object({
  sourceId: z.string(),
  url: z.string().url(),
  status: z.enum(["match", "mismatch", "in-library", "absent", "html", "unavailable"]),
  /** 一致した写しの URL と収集の時刻（`match` のときだけ） */
  warpUrl: z.string().url().optional(),
  timestamp: z.string().length(14).optional(),
  /** 照合した raw の sha256。raw が取り直しで変わったら、この行は無効（`warpCopyOf` が見る） */
  rawSha256: z.string().length(64),
  checkedAt: z.string(),
});
export type WarpEntry = z.infer<typeof warpEntrySchema>;
const warpLedgerSchema = z.object({ note: z.string(), entries: z.array(warpEntrySchema) });

export function loadWarpLedger(): WarpEntry[] {
  return existsSync(WARP_LEDGER_PATH) ? warpLedgerSchema.parse(readJson(WARP_LEDGER_PATH)).entries : [];
}

export function saveWarpLedger(entries: WarpEntry[]): void {
  const sorted = [...entries].sort((a, b) => a.sourceId.localeCompare(b.sourceId) || a.url.localeCompare(b.url));
  const tmp = `${WARP_LEDGER_PATH}.${process.pid}.tmp`;
  const note = "一次資料の国立国会図書館 WARP の写しの台帳。追記: bun run pipeline:warp";
  writeFileSync(tmp, JSON.stringify({ note, entries: sorted }, null, 2) + "\n", "utf8");
  renameSync(tmp, WARP_LEDGER_PATH);
}

/** 保存名で HTML と分かる原本。WARP には当てず、はじめから Wayback に登録する */
export const isHtmlFile = (filename: string): boolean => /\.html?$/i.test(filename);

export const warpKey = (sourceId: string, url: string) => `${sourceId}\n${url}`;

/** いまの raw と一致している WARP の写し。raw が変わっていれば使わない */
export const isUsableWarp = (e: WarpEntry | undefined, rawSha: string | undefined): e is WarpEntry & { warpUrl: string } =>
  e?.status === "match" && e.warpUrl !== undefined && rawSha !== undefined && e.rawSha256 === rawSha;

const DAY = 86_400_000;
/** 収集は年4回。公開までの間も見て、取得からこの日数がたつまでは「まだ無いだけ」とみなす */
export const WARP_WAIT_DAYS = 150;

/**
 * WARP では賄えないと決まったか（＝Wayback に登録してよいか）。
 * 館内限定は発行元ごとの設定なので、待っても変わらないとみて1回で決める。それ以外は、取得から
 * `WARP_WAIT_DAYS` たったあとに確かめた結果だけで決める（収集の前に「無い」と決めない）。
 */
export function warpSettledWithout(e: WarpEntry | undefined, raw: { sha256: string; fetchedAt: string } | undefined): boolean {
  if (!e || !raw || e.rawSha256 !== raw.sha256 || e.status === "match") return false;
  if (e.status === "in-library" || e.status === "html") return true;
  return Date.parse(e.checkedAt) - Date.parse(raw.fetchedAt) >= WARP_WAIT_DAYS * DAY;
}

/** もう一度 WARP を確かめる時期か。一致・館内限定は確かめ直さない */
export function warpCheckDue(e: WarpEntry | undefined, raw: { sha256: string; fetchedAt: string }, now = Date.now()): boolean {
  if (!e || e.rawSha256 !== raw.sha256) return true;
  if (e.status === "match" || warpSettledWithout(e, raw)) return false;
  return now - Date.parse(e.checkedAt) >= 60 * DAY || now - Date.parse(raw.fetchedAt) >= WARP_WAIT_DAYS * DAY;
}

/** TimeMap の応答か。混雑の案内などの HTML が 200 で返っても「記録なし」と読まない */
export const isTimemap = (text: string): boolean => /rel="original"/.test(text);

/** TimeMap（RFC 7089）から収集の時刻を取り出す。⚠ 記録が無くても 200 で original の行だけが返る */
export const parseTimemap = (text: string): string[] =>
  [...new Set([...text.matchAll(/<https:\/\/warp\.ndl\.go\.jp\/web\/(\d{14})\/[^>]*>\s*;\s*rel="[^"]*memento"/g)].map((m) => m[1]!))].sort();

/** 原本のバイト列をそのまま返す URL（`/web/<ts>/` は閲覧画面の HTML が返る） */
export const warpRawUrl = (ts: string, url: string) => `https://warp.ndl.go.jp/${ts.slice(0, 8)}/${ts}/${url}`;

/** 試す順: 取得した日に近い版から（使った版に当たりやすい） */
export function orderCaptures(timestamps: string[], fetchedAt: string): string[] {
  const at = Date.parse(fetchedAt);
  const ms = (t: string) =>
    Date.parse(`${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6, 8)}T${t.slice(8, 10)}:${t.slice(10, 12)}:${t.slice(12, 14)}Z`);
  return [...timestamps].sort((a, b) => Math.abs(ms(a) - at) - Math.abs(ms(b) - at));
}
