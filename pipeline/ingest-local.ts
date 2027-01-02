// 手動ダウンロードしたファイルを raw 層に登録する（fetch の代替経路）。
// 使い方: bun run pipeline:ingest <sourceId> <ファイルパス>
import { basename, join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { findSource, SOURCES } from "./registry/sources";
import { rawDir, registerRawFile } from "./lib/store";
import { uploadRawFile } from "./lib/raw-store";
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
const { meta } = registerRawFile(sourceId, filePath, `manual:${basename(filePath)}`);
const f = meta.files.find((x) => x.filename === basename(filePath))!;
// 原本の置き場は GCS のバケット（git には raw-meta だけが載る）。送れなければ throw して止める
const sent = await uploadRawFile(sourceId, f.filename, join(rawDir(sourceId), f.filename));
console.log(
  `✓ ${sourceId}/${f.filename} を登録 (${f.bytes.toLocaleString()} bytes, sha256=${f.sha256.slice(0, 12)}…)` +
    (sent === "same" ? "・バケットに同じものがある" : "・バケットへ送った"),
);
console.log(`  次: bun run pipeline:parse ${sourceId}`);
