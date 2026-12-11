// 手動ダウンロードしたファイルを raw 層に登録する（fetch の代替経路）。
// 使い方: bun run pipeline:ingest <sourceId> <ファイルパス>
import { basename, join } from "node:path";
import { existsSync } from "node:fs";
import { findSource } from "./registry/sources";
import { rawDir, registerRawFile } from "./lib/store";
import { uploadRawFile } from "./lib/raw-store";

const [sourceId, filePath] = process.argv.slice(2);
if (!sourceId || !filePath) {
  console.error("使い方: bun run pipeline:ingest <sourceId> <ファイルパス>");
  process.exit(1);
}
findSource(sourceId); // 未登録ならここで一覧付きエラー
if (!existsSync(filePath)) {
  console.error(`ファイルがありません: ${filePath}`);
  process.exit(1);
}
const { meta } = registerRawFile(sourceId, filePath, `manual:${basename(filePath)}`);
const f = meta.files.find((x) => x.filename === basename(filePath))!;
// 原本の置き場はストア（git には raw-meta だけが載る）。送れなければ throw して止める
const sent = await uploadRawFile(sourceId, f.filename, join(rawDir(sourceId), f.filename));
console.log(
  `✓ ${sourceId}/${f.filename} を登録 (${f.bytes.toLocaleString()} bytes, sha256=${f.sha256.slice(0, 12)}…)` +
    (sent === "same" ? "・ストアに同じものがある" : sent === "replaced" ? "・⚠ ストアの前の版を raw-superseded へ写して差し替えた" : "・ストアへ送った"),
);
console.log(`  次: bun run pipeline:parse ${sourceId}`);
