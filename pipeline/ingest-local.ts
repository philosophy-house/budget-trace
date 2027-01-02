// 手動ダウンロードしたファイルを raw 層に登録する（fetch の代替経路）。
// 使い方: bun run pipeline:ingest <sourceId> <ファイルパス>
import { basename } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { findSource, SOURCES } from "./registry/sources";
import { registerAndUpload } from "./lib/raw-register";
import { refuseWhole } from "./lib/excerpt";
import { refusePrivate } from "./lib/private-raw";

const [sourceId, filePath] = process.argv.slice(2);
if (!sourceId || !filePath) {
  console.error("使い方: bun run pipeline:ingest <sourceId> <ファイルパス>");
  process.exit(1);
}
const source = findSource(sourceId); // 未登録ならここで一覧付きエラー
if (source.excerpts) {
  // 手動投入は取得元の URL を持たないので、全体版か抜粋かを見分けられない。バケットからは消せないので、入口で止める
  console.error(`${sourceId}: 原本を抜粋で持つ資料です（registry の excerpts）。ingest では登録できません。pipeline:fetch を使ってください。`);
  process.exit(1);
}
if (!existsSync(filePath)) {
  console.error(`ファイルがありません: ${filePath}`);
  process.exit(1);
}
refuseWhole(sourceId, readFileSync(filePath));
refusePrivate(source, readFileSync(filePath), SOURCES);
const { file: f, sent } = await registerAndUpload(sourceId, filePath, basename(filePath), `manual:${basename(filePath)}`);
console.log(
  `✓ ${sourceId}/${f.filename} を登録 (${f.bytes.toLocaleString()} bytes, sha256=${f.sha256.slice(0, 12)}…)` +
    (sent === "same" ? "・バケットに同じものがある" : "・バケットへ送った"),
);
console.log(`  次: bun run pipeline:parse ${sourceId}`);
