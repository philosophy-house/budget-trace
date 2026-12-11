// 一次資料の原本（raw）の置き場 — Vercel Blob の公開ストア `budget-trace-raw`（東京・2026-12-11〜）。
//
// raw は 22GB を超え、git に載せ続けると clone・作業ツリー・本番デプロイのどれもが重くなった。
// git に残すのは来歴（data/raw-meta・sha256 とバイト数）だけで、実体はストアの `raw/<sourceId>/<ファイル名>` に置く。
// - **読むのに鍵は要らない**（公開ストア）。parse・CI のゲート・本番デプロイは URL から取り、sha256 を raw-meta と照合する
// - **書くには BLOB_READ_WRITE_TOKEN が要る**（本体の .env と Actions のシークレット）。上書きは拒否のまま使う
// - **削除の処理はパイプラインに書かない**。原本は消さない
// - 要許可の資料もここに置くが、**画面からはリンクしない**（リンクの振替は evidence-policy.gen.ts が決める）
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync, rmdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { copy, list, put } from "@vercel/blob";

export const RAW_STORE_ID = "store_oLREhiLc4VhTMlRQ";
export const RAW_STORE_BASE = "https://olrehilc4vhtmlrq.public.blob.vercel-storage.com";

/** ストアの中での置き場所（先頭に / を付けない） */
export const rawBlobPath = (sourceId: string, filename: string) => `raw/${sourceId}/${filename}`;
/** 公開 URL（ファイル名は区切りごとに URL エンコードする） */
export const rawBlobUrl = (sourceId: string, filename: string) =>
  `${RAW_STORE_BASE}/${rawBlobPath(sourceId, filename).split("/").map(encodeURIComponent).join("/")}`;

/**
 * 書き込み用のトークン。bun はカレントの `.env` / `.env.local` を読むので、まず環境変数を見る。ワークツリーには
 * 無いことが多いので、次に**本体のチェックアウトの `.env.local` → `.env`**（git の共通ディレクトリの親）を読む。
 * ⚠ **値はどこにも出さない**（ログ・例外のメッセージのどれにも）。
 */
let cachedToken: string | null = null;
export function rawStoreToken(): string {
  if (cachedToken) return cachedToken;
  let token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    try {
      const common = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      for (const name of [".env.local", ".env"]) {
        const file = join(common, "..", name);
        if (!existsSync(file)) continue;
        const m = readFileSync(file, "utf8").match(/^BLOB_READ_WRITE_TOKEN=["']?([^"'\r\n]+)["']?\s*$/m);
        if (m) { token = m[1]; break; }
      }
    } catch {
      // git の外で動いている。下で throw する
    }
  }
  if (!token) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN がありません。raw をストアへ送るには、本体のチェックアウトの .env.local（または .env）に置いてください",
    );
  }
  return (cachedToken = token);
}

const sha256 = (buf: Uint8Array) => createHash("sha256").update(buf).digest("hex");

/** ストアにある raw の一覧（置き場所 → バイト数）。1,000件ずつ取る */
export async function listRawStore(prefix = "raw/"): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000, token: rawStoreToken() });
    for (const b of page.blobs) out.set(b.pathname, b.size);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

/**
 * 1ファイルをストアへ送る。**同じ場所に別の中身を黙って上書きしない**:
 * - 同じ場所に無ければ、そのまま送る
 * - すでにあれば、中身（sha256）が同じなら何もしない
 * - 中身が違えば（＝発行元が資料を差し替えた）、**前の版を `raw-superseded/<sourceId>/<前の sha256 の先頭12桁>/` へ写してから**上書きする
 */
export async function uploadRawFile(sourceId: string, filename: string, localPath: string): Promise<"sent" | "same" | "replaced"> {
  const token = rawStoreToken();
  const body = readFileSync(localPath);
  const key = rawBlobPath(sourceId, filename);
  const opts = { access: "public" as const, addRandomSuffix: false, multipart: body.byteLength > 8 * 1024 * 1024, token };
  const existing = await fetch(rawBlobUrl(sourceId, filename), { cache: "no-store" });
  if (existing.status === 404) {
    await put(key, body, { ...opts, allowOverwrite: false });
    return "sent";
  }
  if (!existing.ok) throw new Error(`ストアを読めない: ${key} — HTTP ${existing.status}`);
  const prev = sha256(new Uint8Array(await existing.arrayBuffer()));
  if (prev === sha256(body)) return "same";
  await copy(key, `raw-superseded/${sourceId}/${prev.slice(0, 12)}/${filename}`, { access: "public", addRandomSuffix: false, allowOverwrite: true, token });
  await put(key, body, { ...opts, allowOverwrite: true });
  return "replaced";
}

// ---- 同期の取得（パーサ用） ------------------------------------------------------

/** この実行でストアから取ったファイル。終了時に消す（手元のディスクに溜めない）。`KEEP_RAW=1` で残す */
const fetchedThisRun = new Set<string>();
let cleanupRegistered = false;
function releaseFetchedRaw(): void {
  for (const path of fetchedThisRun) {
    rmSync(path, { force: true });
    try {
      rmdirSync(dirname(path)); // 空になったときだけ消える
    } catch {
      // ほかのファイルが残っている
    }
  }
  fetchedThisRun.clear();
}

/**
 * 1ファイルをストアから取って localPath に置く（同期）。**sha256 が raw-meta と合わなければ throw して置かない**。
 * 取ったファイルはプロセスの終了時に消す — 全件を parse し直しても、手元に要るのは最大1資料分で済む。
 */
export function fetchRawFileSync(sourceId: string, filename: string, expectedSha256: string, localPath: string): void {
  const url = rawBlobUrl(sourceId, filename);
  mkdirSync(dirname(localPath), { recursive: true });
  const tmp = `${localPath}.${process.pid}.part`;
  try {
    execFileSync("curl", ["-sS", "--fail", "--location", "--retry", "4", "--retry-all-errors", "--max-time", "600", "-o", tmp, url], {
      stdio: ["ignore", "ignore", "pipe"],
    });
  } catch (e) {
    rmSync(tmp, { force: true });
    try {
      rmdirSync(dirname(localPath)); // 空のフォルダを残さない
    } catch {
      // ほかのファイルがある
    }
    throw new Error(
      `raw をストアから取れない: ${sourceId}/${filename}（${url}）。` +
        `fetch / ingest したばかりなら、ストアへの送信が済んでいるか確かめてください — ${String(e).slice(0, 300)}`,
    );
  }
  const got = sha256(readFileSync(tmp));
  if (got !== expectedSha256) {
    rmSync(tmp, { force: true });
    throw new Error(
      `ストアの ${sourceId}/${filename} の sha256 が raw-meta と合いません。来歴が壊れています。\n  メタ: ${expectedSha256}\n  実体: ${got}`,
    );
  }
  renameSync(tmp, localPath);
  if (process.env.KEEP_RAW !== "1") {
    fetchedThisRun.add(localPath);
    if (!cleanupRegistered) {
      cleanupRegistered = true;
      process.on("exit", releaseFetchedRaw);
    }
  }
}
