// 一次資料の原本（raw）の置き場 — Google Cloud Storage のバケット `phh-budget-trace-raw`（東京・2026-12-11〜）。
// 設定は infra/terraform/（プロジェクト phh-budget-trace）。
//
// raw は 22GB を超え、git に載せ続けると clone・作業ツリー・本番デプロイのどれもが重くなった。
// git に残すのは来歴（data/raw-meta・sha256 とバイト数）だけで、実体はバケットの `raw/<sourceId>/<ファイル名>` に置く。
// - **バケットは非公開**。読むにも書くにも認証が要る（`rawStoreToken`）
//   - 手元: サービスアカウント `raw-writer` の鍵（`~/.config/phh-budget-trace/raw-writer.json`。リポジトリには置かない）。
//     権限は「読む」と「新しく置く」だけで、**上書きも削除もできない**。鍵が無ければ gcloud の構成 `budget-trace` のログイン
//   - GitHub Actions: 鍵を持たず、Workload Identity 連携で `raw-reader`（読むだけ）になる（各ワークフローの auth の手順）
// - 発行元が資料を差し替えて中身が変わったときは、パイプラインからは上書きできない。人が判断して置き換える
//   （バケットはバージョニングつきなので、前の版は残る）
// - 要許可の資料もここに置く。**画面からはリンクしない**（リンクの振替は evidence-policy.gen.ts が決める）
//
// ⚠ 最初は Vercel Blob の公開ストアに置いた（同日）。全件の照合で公開 URL を43秒に 11,047 回叩いたところ、
//   Vercel の攻撃対策（x-vercel-mitigated: challenge）がストアごと 403 にして、別の IP からも読めなくなった。
//   こちらで解除できず、本番デプロイも parse も止まるので、GCS へ移した。
import { createHash, createSign } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, rmdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, join } from "node:path";

export const RAW_BUCKET = "phh-budget-trace-raw";
export const RAW_STORE_BASE = `https://storage.googleapis.com/${RAW_BUCKET}`;
const WRITER_KEY_FILE = process.env.RAW_STORE_KEY_FILE ?? join(homedir(), ".config", "phh-budget-trace", "raw-writer.json");

/** バケットの中での置き場所（先頭に / を付けない） */
// ⚠ **名前は NFC にそろえる**。macOS で ingest した raw-meta には、濁点が分かれた形（NFD）のファイル名が
//   混じっている（いちはら議会だよりNo232WEB.pdf）。macOS のファイルシステムは両者を同じ名前として扱うが、
//   バケットは別の名前として扱うので、そろえないと「置いたのに無い」になる
export const rawBlobPath = (sourceId: string, filename: string) => `raw/${sourceId}/${filename}`.normalize("NFC");
/** オブジェクトの URL（認証が要る。ファイル名は区切りごとに URL エンコードする） */
export const rawBlobUrl = (sourceId: string, filename: string) =>
  `${RAW_STORE_BASE}/${rawBlobPath(sourceId, filename).split("/").map(encodeURIComponent).join("/")}`;

const sha256 = (buf: Uint8Array) => createHash("sha256").update(buf).digest("hex");
const b64url = (input: Buffer | string) => Buffer.from(input).toString("base64url");

/**
 * バケットを読み書きするアクセストークン。順に:
 * 1. 環境変数 `RAW_STORE_ACCESS_TOKEN`
 * 2. サービスアカウント raw-writer の鍵（`~/.config/phh-budget-trace/raw-writer.json`。`RAW_STORE_KEY_FILE` で変えられる）
 * 3. gcloud のログイン — 構成 `budget-trace` があればそれ（手元）、無ければ既定（GitHub Actions。auth の手順が設定する）
 * パーサが同期で書いてあるので、ここも同期で取る（curl / gcloud を呼ぶ）。
 * ⚠ **値はどこにも出さない**（ログ・例外のメッセージ・コマンドの引数のどれにも）。
 */
let cachedToken: { value: string; expiresAt: number } | null = null;
export function rawStoreToken(): string {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  if (process.env.RAW_STORE_ACCESS_TOKEN) return process.env.RAW_STORE_ACCESS_TOKEN;
  if (existsSync(WRITER_KEY_FILE)) {
    const key = JSON.parse(readFileSync(WRITER_KEY_FILE, "utf8")) as { client_email: string; private_key: string };
    const now = Math.floor(Date.now() / 1000);
    const unsigned =
      b64url(JSON.stringify({ alg: "RS256", typ: "JWT" })) +
      "." +
      b64url(JSON.stringify({
        iss: key.client_email,
        scope: "https://www.googleapis.com/auth/devstorage.read_write",
        aud: "https://oauth2.googleapis.com/token",
        iat: now,
        exp: now + 3600,
      }));
    const assertion = unsigned + "." + createSign("RSA-SHA256").update(unsigned).sign(key.private_key).toString("base64url");
    let out: string;
    try {
      // 署名は引数に載せず、標準入力で渡す（プロセスの一覧に出さない）
      out = execFileSync("curl", ["-sS", "--fail", "--max-time", "30", "--data", "@-", "https://oauth2.googleapis.com/token"], {
        input: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }).toString(),
        encoding: "utf8",
        stdio: ["pipe", "pipe", "ignore"],
      });
    } catch {
      throw new Error("raw-writer の鍵でトークンを取れない。鍵が無効になっていないか確かめてください（infra/terraform/README.md）");
    }
    const json = JSON.parse(out) as { access_token: string; expires_in: number };
    cachedToken = { value: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
    return cachedToken.value;
  }
  const gcloud = (args: string[]) =>
    execFileSync("gcloud", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  try {
    let hasConfig = false;
    try {
      hasConfig = gcloud(["config", "configurations", "list", "--format=value(name)"]).split("\n").includes("budget-trace");
    } catch {
      // 構成の一覧を取れない環境。既定で試す
    }
    const value = gcloud(["auth", "print-access-token", ...(hasConfig ? ["--configuration=budget-trace"] : [])]);
    if (!value) throw new Error("empty");
    cachedToken = { value, expiresAt: Date.now() + 20 * 60_000 };
    return value;
  } catch {
    throw new Error(
      `raw のバケットを読み書きする認証がありません。${WRITER_KEY_FILE} に raw-writer の鍵を置くか（infra/terraform/README.md）、` +
        "`gcloud auth login --configuration=budget-trace` でログインしてください",
    );
  }
}

const CONTENT_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".html": "text/html",
  ".htm": "text/html",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".csv": "text/csv",
};

/**
 * 1ファイルをバケットへ送る。**すでにあるものは上書きしない**（`ifGenerationMatch=0`＝無いときだけ置く）:
 * - 無ければ送る → "sent"
 * - あって中身（sha256）が同じなら何もしない → "same"
 * - あって中身が違えば（＝発行元が資料を差し替えた）throw する。raw-writer には上書きの権限が無い。
 *   人が中身を確かめて `gcloud storage cp` で置き換える（バージョニングで前の版は残る）
 */
export async function uploadRawFile(sourceId: string, filename: string, localPath: string): Promise<"sent" | "same"> {
  const body = readFileSync(localPath);
  const name = rawBlobPath(sourceId, filename);
  const url =
    `https://storage.googleapis.com/upload/storage/v1/b/${RAW_BUCKET}/o?uploadType=media&ifGenerationMatch=0&name=` +
    encodeURIComponent(name);
  let lastError = "";
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${rawStoreToken()}`,
        "content-type": CONTENT_TYPES[extname(filename).toLowerCase()] ?? "application/octet-stream",
      },
      body,
    });
    if (res.ok) return "sent";
    if (res.status === 412) {
      const existing = await fetch(rawBlobUrl(sourceId, filename), { cache: "no-store", headers: { authorization: `Bearer ${rawStoreToken()}` } });
      if (!existing.ok) throw new Error(`バケットを読めない: ${name} — HTTP ${existing.status}`);
      if (sha256(new Uint8Array(await existing.arrayBuffer())) === sha256(body)) return "same";
      throw new Error(
        `バケットの ${name} は中身が違います（発行元が資料を差し替えた可能性）。パイプラインからは上書きできません。\n` +
          `  前の版と見比べたうえで、人が置き換えてください: gcloud storage cp '${localPath}' 'gs://${RAW_BUCKET}/${name}' --configuration=budget-trace\n` +
          "  （バケットはバージョニングつきなので、前の版は残ります）\n" +
          `  置き換えたら、もう一度 pipeline:fetch / pipeline:ingest を流してください（raw-meta は前の版に戻っています）。置き換えないなら手元の ${localPath} を消してください`,
      );
    }
    lastError = `HTTP ${res.status} ${(await res.text()).slice(0, 200)}`;
    if (res.status < 500 && res.status !== 429 && res.status !== 408) break;
    await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
  }
  throw new Error(`raw をバケットへ送れない: ${name} — ${lastError}`);
}

// ---- 同期の取得（パーサ用） ------------------------------------------------------

/** この実行でバケットから取ったファイル。終了時に消す（手元のディスクに溜めない）。`KEEP_RAW=1` で残す */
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
 * 1ファイルをバケットから取って localPath に置く（同期）。**sha256 が raw-meta と合わなければ throw して置かない**。
 * 取ったファイルはプロセスの終了時に消す — 全件を parse し直しても、手元に要るのは最大1資料分で済む。
 */
export function fetchRawFileSync(sourceId: string, filename: string, expectedSha256: string, localPath: string): void {
  const url = rawBlobUrl(sourceId, filename);
  mkdirSync(dirname(localPath), { recursive: true });
  const tmp = `${localPath}.${process.pid}.part`;
  try {
    // トークンは引数に載せず、標準入力の設定（-K -）で渡す（プロセスの一覧に出さない）
    execFileSync("curl", ["-sS", "--fail", "--location", "--retry", "4", "--retry-all-errors", "--max-time", "600", "-K", "-", "-o", tmp, url], {
      input: `header = "Authorization: Bearer ${rawStoreToken()}"\n`,
      stdio: ["pipe", "ignore", "pipe"],
    });
  } catch (e) {
    rmSync(tmp, { force: true });
    try {
      rmdirSync(dirname(localPath)); // 空のフォルダを残さない
    } catch {
      // ほかのファイルがある
    }
    throw new Error(
      `raw をバケットから取れない: ${sourceId}/${filename}（${url}）。` +
        `fetch / ingest したばかりなら、バケットへの送信が済んでいるか確かめてください — ${String(e).slice(0, 300)}`,
    );
  }
  const got = sha256(readFileSync(tmp));
  if (got !== expectedSha256) {
    rmSync(tmp, { force: true });
    throw new Error(
      `バケットの ${sourceId}/${filename} の sha256 が raw-meta と合いません。来歴が壊れています。\n  メタ: ${expectedSha256}\n  実体: ${got}`,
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
