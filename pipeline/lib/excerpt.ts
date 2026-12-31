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
// ⚠ **残すページそのものに個人の情報があれば、抜粋しても入れられない**（議会が同意した公職の委員などの例外は docs/data-sources.md §6-69）。`pipeline:excerpt` で文字と紙面を見てから登録する。
// ⚠ ページを抜くだけでは足りない: 注釈・フォーム・添付・編集アプリの作業データなどから、抜いたページの中身がたどれることがある。
//   ページを描くのに要るものだけを列挙して残し（keepOnlyDrawn）、見た目と文字が元と同じことを確かめる。
// ⚠ 埋め込みフォントは文書全体で共有されているので、ほかのページの**字の形**は残る（並び順は無く、文章には戻せない）。
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SOURCES } from "../registry/sources";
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

/**
 * どの資料かに関わらず、**抜粋で持つと決めた PDF の全体版**なら止める。URL の書き方が違っても、別の場所に置かれた
 * 同じ PDF でも効くように、中身（sha256）で見る。バケットに送ったものは消せないので、**原本として登録する前に**呼ぶ。
 */
export function refuseWhole(id: string, body: Uint8Array): void {
  const sha = sha256Hex(body);
  const owner = SOURCES.find((s) => s.excerpts?.some((e) => e.originalSha256 === sha));
  if (owner) throw new Error(`${id}: この PDF は ${owner.id} が抜粋で持つ資料の全体版です。原本には入れられません（この資料にも excerpts を書いてください）`);
}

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

// ---- 残すものだけを書き出す -------------------------------------------------------
// ⚠ 「落とすキー」を並べる方式では、知らないキー（フォームの /AcroForm・関連ファイルの /AF・画像の /Alternates・
//   独自のキー）から抜いたページの中身が残った（2026-12-31・レビュー）。**ページを描くのに要るキーだけを列挙して残す**。
const keys = (s: string) => new Set(s.trim().split(/\s+/).map((k) => `/${k}`));
const PAGE_KEYS = keys("Type Parent MediaBox CropBox Rotate UserUnit Resources Contents Group");
const RESOURCE_MAPS = keys("Font XObject ColorSpace Pattern Shading ExtGState"); // /Properties（レイヤーや ActualText）は残さない
const DRAW_KEYS = keys(`
  Type Subtype Filter DecodeParms Length Predictor Colors Columns K EarlyChange JBIG2Globals BlackIs1 EncodedByteAlign EndOfLine
  EndOfBlock Rows DamagedRowsBeforeError ColorTransform
  FormType BBox Matrix Resources Group S CS I
  Width Height ColorSpace BitsPerComponent Intent ImageMask Mask Decode Interpolate SMask SMaskInData Matte
  PatternType PaintType TilingType XStep YStep Shading ExtGState
  ShadingType Background AntiAlias Coords Domain Function Extend BitsPerCoordinate BitsPerFlag VerticesPerRow
  FunctionType Range Size BitsPerSample Order Encode C0 C1 N Functions Bounds Alternate WhitePoint BlackPoint Gamma
  LW LC LJ ML D RI OP op OPM Font BG BG2 UCR UCR2 TR TR2 HT FL SM SA BM CA ca AIS TK G BC
  BaseFont FirstChar LastChar Widths FontDescriptor Encoding ToUnicode DescendantFonts CIDSystemInfo Registry Ordering Supplement
  DW W DW2 W2 CIDToGIDMap FontMatrix FontBBox BaseEncoding Differences FontName FontFamily FontStretch FontWeight Flags
  ItalicAngle Ascent Descent Leading CapHeight XHeight StemV StemH AvgWidth MaxWidth MissingWidth FontFile FontFile2 FontFile3
  CharSet CIDSet Style Panose FD Length1 Length2 Length3 CMapName UseCMap WMode`);
type Dict = Record<string, unknown>;
type PdfObj = { value?: unknown; stream?: { dict: Dict; data?: string } };
const isRef = (v: unknown): v is string => typeof v === "string" && /^\d+ \d+ R$/.test(v);
const isDict = (v: unknown): v is Dict => v !== null && typeof v === "object" && !Array.isArray(v);
// 名前は、バイト列（1バイト1字）にそろえて比べる。日本語のリソース名（UTF-8・Shift_JIS）があるため。
// qpdf の JSON は、UTF-8 として読める名前をその字で、読めない名前を「n:/…#xx」で書く
const unhash = (s: string) => s.replace(/#([0-9a-f]{2})/gi, (_m, h: string) => String.fromCharCode(parseInt(h, 16)));
const keyName = (k: string) => (k.startsWith("n:/") ? unhash(k.slice(3)) : Buffer.from(k.slice(1), "utf8").toString("latin1"));
// 内容の命令ごとに、引くリソースの種類が決まっている。種類を分けないと、同じ名前の使っていない別の種類が残る
const NAME = String.raw`\/([^\s()<>[\]{}/%]+)`;
const END = String.raw`(?![^\s()<>[\]{}/%])`;
const USES: [string, RegExp][] = [
  ["/XObject", new RegExp(`${NAME}\\s+Do${END}`, "g")],
  ["/Font", new RegExp(`${NAME}\\s*[-+.\\d]+\\s+Tf${END}`, "g")],
  ["/ExtGState", new RegExp(`${NAME}\\s+gs${END}`, "g")],
  ["/Pattern", new RegExp(`${NAME}\\s+(?:scn|SCN)${END}`, "g")],
  ["/Shading", new RegExp(`${NAME}\\s+sh${END}`, "g")],
  ["/ColorSpace", new RegExp(`${NAME}\\s+(?:cs|CS)${END}`, "g")],
  ["/ColorSpace", new RegExp(`/(?:CS|ColorSpace)\\s*${NAME}`, "g")], // 内容に直に書いた画像
];
const ALWAYS = new Set(["/ColorSpace /DefaultRGB", "/ColorSpace /DefaultCMYK", "/ColorSpace /DefaultGray"]); // 内容に名前が出ない

/** qpdf の JSON（mid の中身）を、残すキーだけにする。リソースは、そのページや部品が実際に使う名前だけにする */
function keepOnlyDrawn(doc: { qpdf: [unknown, Record<string, PdfObj>] }, mid: string): void {
  const objs = doc.qpdf[1];
  const at = (ref: string) => objs[`obj:${ref}`];
  const deref = (v: unknown): unknown => (isRef(v) ? deref(at(v)?.value ?? at(v)?.stream?.dict) : v);
  const done = new Set<string>();

  // 内容の中に出てくる名前（/F1 など）。リソースを持たない部品は親のリソースを使うので、その分も親に足す
  const cache = new Map<string, Set<string>>();
  const namesIn = (ref: string): Set<string> => {
    const hit = cache.get(ref);
    if (hit) return hit;
    const body = execFileSync("qpdf", ["--warning-exit-0", `--show-object=${ref.replace(/^(\d+) (\d+) R$/, "$1,$2")}`, "--filtered-stream-data", mid], { maxBuffer: MAX, stdio: ["ignore", "pipe", "pipe"] }).toString("latin1");
    const out = new Set(USES.flatMap(([kind, re]) => [...body.matchAll(re)].map((m) => `${kind} /${unhash(m[1]!)}`)));
    cache.set(ref, out);
    return out;
  };
  const usedBy = (streams: string[], resources: unknown, seen = new Set<string>()): Set<string> => {
    const out = new Set<string>();
    for (const r of streams) for (const n of namesIn(r)) out.add(n);
    const xo = deref((deref(resources) as Dict | undefined)?.["/XObject"]);
    if (isDict(xo)) for (const [k, ref] of Object.entries(xo)) {
      const d = deref(ref) as Dict | undefined;
      if (!isRef(ref) || seen.has(ref) || !out.has(`/XObject /${keyName(k)}`) || d?.["/Subtype"] !== "/Form" || d["/Resources"] !== undefined) continue;
      seen.add(ref);
      for (const n of usedBy([ref], resources, seen)) out.add(n);
    }
    return out;
  };
  const resourcesOf = (res: unknown, used: Set<string>): Dict => {
    const out: Dict = {};
    for (const [k, m] of Object.entries((deref(res) as Dict | undefined) ?? {})) {
      const map = deref(m);
      if (!RESOURCE_MAPS.has(k) || !isDict(map)) continue;
      const kept = Object.entries(map).filter(([n]) => [used, ALWAYS].some((x) => x.has(`${k} /${keyName(n)}`)));
      if (kept.length > 0) out[k] = Object.fromEntries(kept.map(([n, v]) => [n, walk(v)]));
    }
    return out;
  };
  const dict = (d: Dict, self: string | null): Dict => {
    // Type 3 フォントの字は、文章や画像も描ける。使っていない字に別のページの中身がありうるので、扱わない
    if (d["/Subtype"] === "/Type3") throw new Error("残すページに Type 3 フォントがある。この道具では抜粋にできない");
    return Object.fromEntries(
      Object.entries(d).filter(([k]) => DRAW_KEYS.has(k)).map(([k, v]) => {
        if (k === "/Resources") {
          return [k, resourcesOf(v, usedBy(self ? [self] : [], v))];
        }
        return [k, walk(v)];
      }),
    );
  };
  function walk(v: unknown): unknown {
    if (Array.isArray(v)) return v.map(walk);
    if (isDict(v)) return dict(v, null);
    if (isRef(v) && !done.has(v)) {
      done.add(v);
      const o = at(v);
      if (o?.stream) o.stream.dict = dict(o.stream.dict, v);
      else if (o) o.value = walk(o.value);
    }
    return v;
  }

  const trailer = objs.trailer!.value as Dict;
  const catalog = at(trailer["/Root"] as string)!;
  const pagesRef = (catalog.value as Dict)["/Pages"] as string;
  objs.trailer!.value = { "/Root": trailer["/Root"], "/Size": trailer["/Size"] };
  catalog.value = { "/Type": "/Catalog", "/Pages": pagesRef };
  const tree = (ref: string): void => {
    const o = at(ref)!;
    const d = o.value as Dict;
    if (d["/Type"] === "/Pages") {
      for (const kid of deref(d["/Kids"]) as string[]) tree(kid);
      o.value = Object.fromEntries(Object.entries(d).filter(([k]) => ["/Type", "/Kids", "/Count", "/Parent"].includes(k)));
      return;
    }
    const inner = deref(d["/Contents"]);
    const contents = (Array.isArray(inner) ? inner : [d["/Contents"]]).filter(isRef);
    const used = usedBy(contents, d["/Resources"]);
    o.value = Object.fromEntries(
      Object.entries(d).filter(([k]) => PAGE_KEYS.has(k)).map(([k, v]) =>
        k === "/Resources" ? [k, resourcesOf(v, used)] : k === "/Parent" ? [k, v] : [k, walk(v)]),
    );
  };
  tree(pagesRef);
  // たどれなかった物を消す（ここで消さないと、どこかの参照で書き出される余地が残る）
  const live = new Set<string>([trailer["/Root"] as string]);
  const mark = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(mark);
    if (isDict(v)) return Object.values(v).forEach(mark);
    if (!isRef(v) || live.has(v)) return;
    live.add(v);
    mark(at(v)?.value ?? at(v)?.stream?.dict);
  };
  mark(catalog.value);
  for (const k of Object.keys(objs)) if (k !== "trailer" && !live.has(k.replace(/^obj:/, ""))) delete objs[k];
}

/** ページの見た目（元と抜粋の比較に使う） */
const render = (path: string, page: number) =>
  sha256Hex(execFileSync("pdftoppm", ["-f", String(page), "-l", String(page), "-r", "72", path], { maxBuffer: MAX, stdio: ["ignore", "pipe", "pipe"] }));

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
    const mid = join(dir, "mid.pdf");
    qpdf(["--empty", "--remove-unreferenced-resources=yes", "--decode-level=none", "--pages", ...spec, "--", mid]);
    qpdf(["--decode-level=none", "--json-output", mid, json]);
    const doc = JSON.parse(readFileSync(json, "utf8")) as { qpdf: [unknown, Record<string, PdfObj>] };
    keepOnlyDrawn(doc, mid);
    writeFileSync(json, JSON.stringify(doc));
    qpdf(["--json-input", "--deterministic-id", "--object-streams=generate", json, out]);

    // ---- できたものを確かめる（1つでも合わなければ使わせない） ----
    const problems: string[] = [];
    if (Number(qpdf(["--show-npages", out]).trim()) !== total) problems.push("総ページ数が元と違う");
    for (let p = 1; p <= total; p++) {
      const t = pageText(out, p);
      if (!keep.has(p) && t !== "") problems.push(`p.${p} は白紙のはずなのに文字がある`);
      if (keep.has(p) && t !== pageText(src, p)) problems.push(`p.${p} の文字が元と違う（注釈や非表示のレイヤーの文字があるか、この道具が扱えない作りの PDF）`);
    }
    const imagePages = run("pdfimages", ["-list", out]).split("\n").slice(2).map((l) => Number(l.trim().split(/\s+/)[0])).filter(Boolean);
    if (imagePages.some((p) => !keep.has(p))) problems.push("白紙のはずのページに画像がある");
    for (const p of pages) if (render(out, p) !== render(src, p)) problems.push(`p.${p} の見た目が元と違う（注釈・フォーム・レイヤー・リンクの枠線があるか、この道具が扱えない作りの PDF）`);
    const objs = Object.values((JSON.parse(qpdf(["--json=2", "--json-key=qpdf", out])) as { qpdf: [unknown, Record<string, PdfObj>] }).qpdf[1]);
    if (objs.filter((o) => isDict(o.value) && o.value["/Type"] === "/Page").length !== total) problems.push("ページの物の数が総ページ数と違う（抜いたページがどこかから参照されている）");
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
  const urls = source.urls ?? (source.url ? [source.url] : []);
  for (const f of meta?.files ?? []) {
    const w = want.get(f.fetchedFrom);
    if (w && !f.excerpt) out.push(`${source.id}/${f.filename}: 抜粋にすると決めた資料なのに、全体版が原本になっています`);
    // 手動投入（manual:）や、urls から外れた取得元のファイルは、全体版かどうかを見分けられない
    if (want.size > 0 && !urls.includes(f.fetchedFrom)) out.push(`${source.id}/${f.filename}: 抜粋のある資料なのに、取得元が urls にないファイルがあります（${f.fetchedFrom}）`);
    if (!w && f.excerpt) out.push(`${source.id}/${f.filename}: 抜粋なのに registry の excerpts にありません`);
    if (w && f.excerpt && (w.pages.join() !== f.excerpt.pages.join() || w.originalSha256 !== f.excerpt.originalSha256))
      out.push(`${source.id}/${f.filename}: 残したページか元の sha256 が registry と違います`);
  }
  return out;
}
