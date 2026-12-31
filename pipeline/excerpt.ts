// 原本の抜粋を作って、残すページを目で確かめるための道具（登録はしない。data/ もバケットも触らない）。
//
// 使い方:
//   bun run pipeline:excerpt <手元のPDF> --pages 4,9 --out <出力フォルダ>
//
// 出力フォルダに、抜粋の PDF と、残したページの画像（p4.png …）を書く。**画像を必ず見る** — 写真の中の名札や
// 画像の表は文字の検索に出ない。ページに埋め込まれた画像（切り抜きの外も入った元の画像）も p4-img-… に書くので、これも見る。
// 確かめたら、表示された excerpts を registry に書いて pipeline:fetch する。
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { makeExcerpt, offPageText, pagesLabel, sha256Hex } from "./lib/excerpt";

const [src, ...rest] = process.argv.slice(2);
const opt = (name: string) => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : undefined);
const pages = (opt("--pages") ?? "").split(",").filter(Boolean).flatMap((s) => {
  const [a, b] = s.split("-").map(Number);
  return b === undefined ? [a!] : Array.from({ length: b - a! + 1 }, (_, i) => a! + i);
});
const outDir = opt("--out");
if (!src || pages.length === 0 || !outDir) {
  console.error("使い方: bun run pipeline:excerpt <手元のPDF> --pages 4,9 --out <出力フォルダ>");
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const out = resolve(join(outDir, `${basename(src).replace(/\.pdf$/i, "")}.${pagesLabel(pages)}.pdf`));
const { originalPages } = makeExcerpt(resolve(src), pages, out);
console.log(`✓ 全${originalPages}ページのうち ${pagesLabel(pages)} を残した → ${out}（${statSync(out).size.toLocaleString()} bytes）`);
for (const p of pages) {
  execFileSync("pdftoppm", ["-f", String(p), "-l", String(p), "-r", "110", "-png", "-singlefile", out, join(outDir, `p${p}`)]);
  const text = execFileSync("pdftotext", ["-f", String(p), "-l", String(p), "-layout", out, "-"], { encoding: "utf8" });
  console.log(`\n---- p.${p} の文字（画像: ${join(outDir, `p${p}.png`)}） ----\n${text.trim() || "（文字の層が無い。画像で確かめる）"}`);
  execFileSync("pdfimages", ["-png", "-f", String(p), "-l", String(p), out, join(outDir, `p${p}-img`)]);
  const off = offPageText(out, p);
  console.log(off.length > 0 ? `⚠ 紙面の外に残っている文字: ${off.join(" ")}` : "紙面の外に残っている文字は無い");
}
console.log(`\nregistry に書く指定（reason は、丸ごと入れられない理由と、残すページを確かめた結果。氏名は書かない）:
    excerpts: [{ url: "<取得元のURL>", pages: [${pages.join(", ")}], originalSha256: "${sha256Hex(readFileSync(src))}", reason: "" }],`);
