// 原本の抜粋（2026-12-31・ユーザー判断）。
//
// 必要な原文は PDF の数ページにあるのに、**別のページに議員でない人の氏名・住所や子どもの写真がある**資料は、
// 丸ごとを原本の置き場に入れられない。そこで **必要なページだけを残し、ほかのページを白紙に置き換えた PDF** を原本にする。
// - **総ページ数とページ番号は元の PDF と同じ**。パーサの `page`・locator・`#page=N` のリンクがそのまま使える
// - どこから何を抜いたかは raw-meta の `excerpt`（残したページ・元の総ページ数・元の sha256 とバイト数・理由）に残す。
//   raw-meta の `sha256` / `bytes` は抜粋のもの、`fetchedFrom` は元の PDF の URL
// - **画面の出典は発行元の全体版へ向ける**（抜粋を「原本」として見せない。evidence-policy.gen.ts）
// - **魚拓は取らない**（全体版の写しを第三者のサーバーに増やさないため。archive.ts が対象から外す）
//
// ⚠ **残すページそのものに個人の情報があれば、抜粋しても入れられない**。`pipeline:excerpt` で文字と紙面を見てから登録する。
// ⚠ ページを抜くだけでは足りない: 注釈・記事スレッド・構造木・編集アプリの作業データ（PieceInfo）・サムネイルから、
//   抜いたページの中身がたどれることがある。下で落としてから書き直す（たどれなくなった物は qpdf が書き出さない）。
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { RawMeta, SourceEntry } from "../types";

const MAX = 1024 * 1024 * 1024;
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: MAX, stdio: ["ignore", "pipe", "pipe"] });
/** qpdf は警告だけのとき 3 で終わる（出力はできている） */
function qpdf(args: string[]): string {
  try {
    return run("qpdf", args);
  } catch (e) {
    const err = e as { status?: number; stdout?: string; stderr?: string; code?: string };
    if (err.status === 3) return err.stdout ?? "";
    if (err.code === "ENOENT") throw new Error("qpdf がありません（brew install qpdf）");
    throw new Error(`qpdf が失敗: ${String(err.stderr ?? e).slice(0, 300)}`);
  }
}
export const sha256Hex = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const pageText = (path: string, page: number) => run("pdftotext", ["-f", String(page), "-l", String(page), "-layout", path, "-"]).replace(/\f/g, "").trimEnd();

/** 何ページ目を残すかの名前（`p5-7`・`p4,9`） */
export function pagesLabel(pages: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    let j = i;
    while (pages[j + 1] === pages[j]! + 1) j++;
    out.push(i === j ? `${pages[i]}` : `${pages[i]}-${pages[j]}`);
    i = j;
  }
  return `p${out.join(",")}`;
}

const DROP_ANYWHERE = new Set(["/PieceInfo", "/Metadata", "/Thumb", "/StructParents", "/StructParent", "/LastModified"]);
const DROP_ON_PAGE = new Set(["/Annots", "/B", "/AA", "/Tabs", "/PresSteps"]);
function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v === null || typeof v !== "object") return v;
  const isPage = (v as Record<string, unknown>)["/Type"] === "/Page";
  return Object.fromEntries(
    Object.entries(v).filter(([k]) => !DROP_ANYWHERE.has(k) && !(isPage && DROP_ON_PAGE.has(k))).map(([k, x]) => [k, strip(x)]),
  );
}

const BLANK_PDF = "%PDF-1.4\n1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<<>>>>\nendobj\ntrailer\n<</Root 1 0 R/Size 4>>\n%%EOF\n";

/** `pages`（1始まり）だけを残し、ほかを白紙にした PDF を out に書く。できたものを確かめてから返す */
export function makeExcerpt(src: string, pages: number[], out: string): { originalPages: number } {
  const total = Number(qpdf(["--show-npages", src]).trim());
  if (pages.length === 0 || new Set(pages).size !== pages.length || pages.some((p, i) => !Number.isInteger(p) || p < 1 || p > total || (i > 0 && p < pages[i - 1]!)))
    throw new Error(`残すページの指定が正しくない: ${pages.join(",")}（全 ${total} ページ・昇順で重複なし）`);
  const dir = mkdtempSync(join(tmpdir(), "excerpt-"));
  try {
    const blank = join(dir, "blank.pdf");
    const json = join(dir, "a.json");
    writeFileSync(blank, BLANK_PDF);
    const keep = new Set(pages);
    const spec: string[] = [];
    for (let p = 1; p <= total; p++) spec.push(...(keep.has(p) ? [src, String(p)] : [blank, "1"]));
    qpdf(["--empty", "--remove-unreferenced-resources=yes", "--decode-level=none", "--json-output", "--pages", ...spec, "--", json]);
    writeFileSync(json, JSON.stringify(strip(JSON.parse(readFileSync(json, "utf8")))));
    qpdf(["--json-input", "--deterministic-id", "--object-streams=generate", json, out]);

    // ---- できたものを確かめる（1つでも合わなければ使わせない） ----
    const problems: string[] = [];
    if (Number(qpdf(["--show-npages", out]).trim()) !== total) problems.push("総ページ数が元と違う");
    for (let p = 1; p <= total; p++) {
      const t = pageText(out, p);
      if (!keep.has(p) && t !== "") problems.push(`p.${p} は白紙のはずなのに文字がある`);
      if (keep.has(p) && t !== pageText(src, p)) problems.push(`p.${p} の文字が元と違う`);
    }
    const imagePages = run("pdfimages", ["-list", out]).split("\n").slice(2).map((l) => Number(l.trim().split(/\s+/)[0])).filter(Boolean);
    if (imagePages.some((p) => !keep.has(p))) problems.push("白紙のはずのページに画像がある");
    // ページから参照されない画像が残っていないか（XObject の総数で見る）
    const objs = JSON.parse(qpdf(["--json=2", "--json-key=qpdf", out])) as { qpdf: [unknown, Record<string, { value?: Record<string, unknown> }>] };
    const pageObjs = Object.values(objs.qpdf[1]).filter((o) => o.value && typeof o.value === "object" && o.value["/Type"] === "/Page").length;
    if (pageObjs !== total) problems.push(`ページの物が ${pageObjs} 個ある（${total} 個のはず。抜いたページがどこかから参照されている）`);
    if (problems.length > 0) {
      rmSync(out, { force: true });
      throw new Error(`抜粋を作れない（${src}）: ${problems.join(" / ")}`);
    }
    return { originalPages: total };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * 残したページの**紙面の外（断ち落としの外）にある文字**。見た目にも普通の文字の取り出しにも出ないが、ファイルには残る
 * （見開きで組んだ隣のページの本文が残っていることがある）。紙面を広げてから取り出し、増えた行を返す。
 */
export function offPageText(excerpt: string, page: number): string[] {
  const dir = mkdtempSync(join(tmpdir(), "offpage-"));
  try {
    const json = join(dir, "a.json");
    const wide = join(dir, "wide.pdf");
    qpdf(["--empty", "--decode-level=none", "--json-output", "--pages", excerpt, String(page), "--", json]);
    const widen = (v: unknown): unknown => {
      if (Array.isArray(v)) return v.map(widen);
      if (v === null || typeof v !== "object") return v;
      const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, widen(x)]));
      if (o["/Type"] !== "/Page") return o;
      for (const k of ["/CropBox", "/TrimBox", "/BleedBox", "/ArtBox"]) delete o[k];
      return { ...o, "/MediaBox": [-3000, -3000, 6000, 6000] };
    };
    writeFileSync(json, JSON.stringify(widen(JSON.parse(readFileSync(json, "utf8")))));
    qpdf(["--json-input", json, wide]);
    const words = (path: string, p: number) => run("pdftotext", ["-raw", "-f", String(p), "-l", String(p), path, "-"]).split(/\s+/).filter(Boolean);
    const left = new Map<string, number>();
    for (const w of words(excerpt, page)) left.set(w, (left.get(w) ?? 0) + 1);
    return words(wide, 1).filter((w) => {
      const n = left.get(w) ?? 0;
      if (n > 0) left.set(w, n - 1);
      return n === 0;
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * registry の `excerpts` と raw-meta の `excerpt` が、両方向で合っているか。
 * **抜粋と決めた資料の全体版が原本に入っている／抜粋なのに registry に理由が無い**、を止める。
 */
export function excerptProblems(source: SourceEntry, meta: RawMeta | null): string[] {
  const out: string[] = [];
  const want = new Map((source.excerpts ?? []).map((e) => [e.url, e]));
  for (const u of want.keys()) if (!(source.urls ?? (source.url ? [source.url] : [])).includes(u)) out.push(`${source.id}: excerpts の ${u} が urls にありません`);
  for (const f of meta?.files ?? []) {
    const w = want.get(f.fetchedFrom);
    if (w && !f.excerpt) out.push(`${source.id}/${f.filename}: 抜粋にすると決めた資料なのに、全体版が原本になっています`);
    if (!w && f.excerpt) out.push(`${source.id}/${f.filename}: 抜粋なのに registry の excerpts にありません`);
    if (w && f.excerpt && (w.pages.join() !== f.excerpt.pages.join() || w.originalSha256 !== f.excerpt.originalSha256))
      out.push(`${source.id}/${f.filename}: 残したページか元の sha256 が registry と違います`);
  }
  return out;
}
