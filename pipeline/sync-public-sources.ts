// dev / build の前段。public/ に置く生成物をそろえる。
//
// **一次資料（PDF・HTML・Excel）はもう public/sources に置かない**（2026-12-11〜）。`/sources/<sourceId>/<ファイル名>` は
// 関数がその場で原本のバケットから読んで返す（src/app/sources/[...path]/route.ts）。配ってよいかどうかは
// derive が作る許可リスト（src/server/served-sources.gen.ts）で決まる。
// ⚠ **public/sources に古い配信コピーが残っていると、Next はそちらを先に返す**（ルートに届かない）ので、ここで消す
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

rmSync(join(process.cwd(), "public", "sources"), { recursive: true, force: true });

// PDF.js のワーカーを public へ同梱する（ドロワーの PDF ビューア用。
// iframe のブラウザ内蔵ビューアは Safari で1ページ目しか描画されないため、
// PDF.js でアプリ内描画する。CDN からはフェッチしない — オフライン方針）
const WORKER_SRC = join(process.cwd(), "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs");
const WORKER_OUT = join(process.cwd(), "public", "vendor", "pdf.worker.min.mjs");
mkdirSync(join(process.cwd(), "public", "vendor"), { recursive: true });
copyFileSync(WORKER_SRC, WORKER_OUT);
console.log("✓ PDF.js ワーカーを public/vendor へ同期");
