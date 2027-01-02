// [1]→[2] raw ファイルをパーサに通し、Zod 検証済みの parsed JSON を出力する。
// 使い方: bun run pipeline:parse <sourceId>
import { findSource } from "./registry/sources";
import { getParser } from "./parsers/index";
import { anyParsedDocSchema } from "./types";
import { excerptProblems } from "./lib/excerpt";
import { personalContact } from "./lib/private-raw";
import { parsedPath, readRawMeta, resolveRawFile, writeJson } from "./lib/store";

const sourceId = process.argv[2];
if (!sourceId) {
  console.error("使い方: bun run pipeline:parse <sourceId>");
  process.exit(1);
}
const source = findSource(sourceId);
const meta = readRawMeta(sourceId);
if (!meta) {
  console.error(`${sourceId}: raw がありません。先に pipeline:fetch / pipeline:ingest を実行してください。`);
  process.exit(1);
}

const excerptIssues = excerptProblems(source, meta);
if (excerptIssues.length > 0) {
  console.error(excerptIssues.join("\n"));
  process.exit(1);
}

const parser = getParser(source.parser);
// 1ソース=複数ファイル可。パーサが団体コードで facts をマージする
const files = meta.files.map((f) => ({
  path: resolveRawFile(sourceId, f.filename), // ハッシュ検証込み
  filename: f.filename,
}));
let parsed: unknown;
try {
  parsed = parser(files, source);
} catch (e) {
  // 照合の失敗文は原典の字を引用する。Actions のログは公開なので、公開しない資料では出さない
  if (source.privateRaw && process.env.GITHUB_ACTIONS) {
    console.error(`${sourceId}: 照合に失敗しました（公開しない資料なので、詳細は手元で parse して確かめてください）`);
    process.exit(1);
  }
  throw e;
}
const doc = anyParsedDocSchema.parse(parsed);
const contact = source.privateRaw ? personalContact(doc) : null;
if (contact) {
  console.error(`${sourceId}: 公開しない資料の${contact}らしいものが parsed に入ります（data/parsed は公開リポジトリに載ります）`);
  process.exit(1);
}
writeJson(parsedPath(sourceId), doc);
const what =
  doc.docType === "municipal-accounts" ? "自治体"
  : doc.docType === "council-composition" ? "会派"
  : doc.docType === "project-report" ? "詳細票"
  : "款";
const count = doc.docType === "council-composition" ? doc.factions.length : doc.facts.length;
console.log(
  `✓ ${sourceId}: ${files.length} ファイルから ${count} ${what}を抽出 → data/parsed/${sourceId}.json`,
);
console.log(`  次: bun run pipeline:validate ${sourceId}`);
