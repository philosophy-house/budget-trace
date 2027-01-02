// raw-meta への登録とバケットへの送信を1つにまとめる（pipeline:fetch と pipeline:ingest が使う）。
import { rmSync } from "node:fs";
import { join } from "node:path";
import { uploadRawFile } from "./raw-store";
import { rawDir, rawMetaPath, readRawMeta, registerRawFile, writeJson } from "./store";

/**
 * 原本の置き場は GCS のバケット（git には raw-meta だけが載る）。送れなければ throw して止める — 送らずに進むと
 * 「raw-meta だけコミットされて原本がどこにも無い」になる（CI の raw-store-check が落とす）。
 * 送れなかったとき（「中身が違う」など）は raw-meta を元に戻す。戻さないと、置き場にあるものと違う来歴が残る（北秋田で実害・2027-01-02）
 */
export async function registerAndUpload(id: string, path: string, filename: string, fetchedFrom: string) {
  const before = readRawMeta(id);
  const { meta } = registerRawFile(id, path, fetchedFrom);
  try {
    const sent = await uploadRawFile(id, filename, join(rawDir(id), filename));
    return { file: meta.files.find((x) => x.filename === filename)!, sent };
  } catch (e) {
    if (before) writeJson(rawMetaPath(id), before);
    else rmSync(rawMetaPath(id), { force: true });
    throw e;
  }
}
