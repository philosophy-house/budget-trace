// 公開しない資料（registry の privateRaw・docs/data-sources.md §6-88）の共通の部品。
// registry からも読むので、ここから registry/sources.ts を import しない（循環する）。
import { createHash } from "node:crypto";
import type { SourceEntry } from "../types";
import { readRawMeta } from "./store";

const DASH = "\\-‐‑‒–—―−ーｰ─━~〜";

/**
 * 電話番号・郵便番号・番地・メールアドレスらしい字が、書き写した値に混じっていないか。あれば種類を返す（値そのものは出さない）。
 * URL とファイル名の中の数字は見ない。**網であって保証ではない**。「123番」（議席番号と区別できない）・「電話」などの語が付かない市外局番なしの番号（22-0000）・
 * 数字が2つだけの番地（12-3）・地区名・年齢は捕まらないので、目でも確かめる。
 */
export function personalContact(value: unknown): string | null {
  const text = (JSON.stringify(value) ?? "")
    .normalize("NFKC")
    .replace(/"(file|filename|sourceFile)":"[^"]*"/g, "")
    .replace(/https?:\/\/[\x21\x23-\x7e]+/g, " ");
  const sep = `[\\s.・()${DASH}]{1,3}`;
  const has = (re: string) => new RegExp(re, "i").test(text);
  if (has(`(?<![\\d.])0\\d{1,4}${sep}\\d{1,4}${sep}\\d{3,4}(?!\\d)`)) return "電話番号";
  if (has("(?<![\\da-z_,])0\\d{9,10}(?![\\da-z_,])")) return "電話番号";
  if (has(`(tel|fax|電話|携帯|ファックス|ファクス)\\D{0,6}\\d{2,4}${sep}\\d{3,4}`)) return "電話番号";
  if (has(`〒\\s*\\d|(?<![\\d${DASH}])\\d{3}[${DASH}]\\d{4}(?![\\d${DASH}])(?!号)`)) return "郵便番号";
  if (has("大字[一-龥ぁ-んァ-ヶー]{1,12}\\s*[\\d一二三四五六七八九十]")) return "住所";
  if (has("[\\d一二三四五六七八九十百〇]\\s*(番地|丁目)")) return "住所";
  if (has(`(?<![和成第])[一-龥ぁ-んァ-ヶ]\\s*(?!(?:19|20)\\d\\d-)\\d{1,4}[${DASH}の]\\d{1,4}[${DASH}の]\\d{1,4}(?![\\d年])`)) return "住所";
  if (has("[\\w.+-]+@[\\w-]+\\.[\\w.]+")) return "メールアドレス";
  return null;
}

/** 印のある資料の registry の記述のうち、公開リポジトリに人が書いた文（発行元の利用条件の原文は除く） */
export const registryText = ({ license: _license, ...rest }: SourceEntry) => rest;

/** 魚拓の URL なら、中にある発行元の URL に戻す */
export const publisherUrl = (u: string) => u.slice(Math.max(0, u.search(/https?:\/\/(?!.*https?:\/\/)/i)));

/** 同じ資料を指す URL をそろえる（http と https・www・ポート・余分な /・% 表記・? の後ろ・魚拓の URL） */
export function sameDoc(u: string): string {
  let t = u;
  try { t = decodeURIComponent(t); } catch { /* 壊れた % はそのまま比べる */ }
  t = publisherUrl(t);
  try {
    const x = new URL(t);
    const path = decodeURIComponent(x.pathname).replace(/\/{2,}/g, "/").replace(/\/+$/, "");
    t = x.hostname.replace(/^www\./, "") + path + (/\.pdf$/i.test(path) ? "" : x.search);
  } catch { /* URL として読めなければ、そのまま比べる */ }
  return t.normalize("NFC").toLowerCase();
}

/** 公開しない資料のファイルの sha256 → 資料 id */
export const privateShas = (sources: SourceEntry[]) =>
  new Map(sources.filter((s) => s.privateRaw).flatMap((s) => (readRawMeta(s.id)?.files ?? []).map((f) => [f.sha256, s.id] as const)));

/** 公開しない資料と同じ中身を、印の無い資料として登録しようとしていたら止める（バケットへ送る前に呼ぶ） */
export function refusePrivate(source: SourceEntry, body: Uint8Array, sources: SourceEntry[]): void {
  if (source.privateRaw) return;
  const owner = privateShas(sources).get(createHash("sha256").update(body).digest("hex"));
  if (owner) throw new Error(`${source.id}: ${owner} が公開しない資料（privateRaw）と同じ中身です。この資料にも privateRaw を書いてください`);
}
