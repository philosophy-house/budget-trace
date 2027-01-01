// [1]→ web.archive.org への要求の、ただ1つの出口（2027-01-01〜）。
//
// 一括登録と照合が集中し、web.archive.org に「大量の自動アクセスの疑い」で回線ごと止められた。
// 間隔・1日の上限・停止の印を**全部の要求**（索引・保存・状態・写しの取得）に掛け、全ワークツリーで共有する。
// ⚠ pipeline の中から `fetch("https://web.archive.org/…")` を直接呼ばない。手で索引を見るときも
//   curl ではなく `bun run pipeline:archive --captures <URL>` を使う。
import { markWaybackBlocked, clearWaybackBlock, positiveEnv, readWaybackBlock, takeDailyRequest, waitForSlot } from "./archive-state";

const INTERVAL_MS = 5_000;
const DAILY_REQUESTS = positiveEnv("ARCHIVE_DAILY_REQUESTS", 200);
const DAY = 86_400_000;

export const isWaybackUrl = (url: string) => /^https?:\/\/web\.archive\.org\//.test(url);

/** 実行ごと終える。台帳と控えは1件ごとに書いてあるので、途中で終えても失われない */
function stopRun(message: string): never {
  console.error(`\n⚠⚠ ${message}`);
  process.exit(2);
}

let probed = false;
async function send(url: string, init: RequestInit): Promise<Response> {
  if (!takeDailyRequest("wayback", DAILY_REQUESTS))
    stopRun(`web.archive.org への今日の上限（${DAILY_REQUESTS} 要求）に達した。続きは日を改めて流す`);
  await waitForSlot("wayback", INTERVAL_MS);
  // 順番を待つ間に、別のワークツリーが止められていることがある
  const block = readWaybackBlock();
  if (block && !probed) stopRun(blockedMessage(block));
  const res = await fetch(url, init);
  if (res.status === 429 && /suspected abusive bot|being blocked/i.test(await res.clone().text().catch(() => ""))) {
    markWaybackBlocked("429・大量の自動アクセスの疑い", 3 * DAY);
    stopRun("web.archive.org がこの回線を止めている（大量の自動アクセスの疑い）。回線や UA を変えて避けない");
  }
  return res;
}

const blockedMessage = (b: { at: string; until: string; reason: string }) =>
  `web.archive.org に止められている（${b.at} 確認・${b.reason}）。次に確かめるのは ${b.until} 以降。今回はアクセスしていない`;

/**
 * web.archive.org への要求。止められている印があれば、期限前は**1回もアクセスせず**に終え、期限後は
 * 1回だけ確かめてから進む。⚠ 呼び出し側には例外を握って次へ進むものがあるので、例外ではなくプロセスを終える。
 */
export async function waFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const block = readWaybackBlock();
  if (block) {
    if (Date.now() < Date.parse(block.until)) stopRun(blockedMessage(block));
    probed = true;
    let status = 0;
    try {
      status = (await send("https://web.archive.org/", { headers: init.headers, signal: AbortSignal.timeout(60_000) })).status;
    } catch {
      /* 応答なし。止められているときは無応答のこともある（2026-12-31）が、手元の回線が切れただけのこともある */
    }
    probed = false;
    if (status !== 200) {
      markWaybackBlocked(status ? `HTTP ${status}` : "応答なし", DAY);
      stopRun("web.archive.org がまだ応答しない。1日おいてから確かめる");
    }
    clearWaybackBlock();
    console.log("✓ web.archive.org は開ける（止められている印を消した）");
  }
  return send(url, init);
}
