// [0]→[1] 資料レジストリの URL から raw 層へダウンロードする。
// 使い方: bun run pipeline:fetch [sourceId] [--missing]（省略時は url を持つ全ソース）
//   --missing: raw-meta にまだ無い URL（と、残すページを変えた抜粋）だけを取る。登録済みの議会に1本足すとき、
//   発行元が書き換えたページや、止められている web.archive.org に触れないため。originalSha256 や reason だけを直したときは取らないので、--missing なしで流す
//
// 注: 政府系サイトはデータセンターIPからの自動取得を弾くことがある。
//     403 等で取れない場合は landingPage から手動ダウンロードして
//     `bun run pipeline:ingest <sourceId> <ファイルパス>` で投入する。
import { writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { SOURCES, findSource } from "./registry/sources";
import { rawDir, rawMetaPath, registerRawFile, readRawMeta, writeJson } from "./lib/store";
import { uploadRawFile } from "./lib/raw-store";
import { isWaybackUrl, waFetch } from "./lib/wayback-client";
import { takeWarpSlot, WARP_DAILY_REQUESTS } from "./lib/archive-state";
import { makeExcerpt, pagesLabel, refuseWhole, sha256Hex } from "./lib/excerpt";
import { refusePrivate } from "./lib/private-raw";

// 政府系サイトは既定 UA のプログラム的アクセスを弾くことがあるため、ブラウザ相当の UA を名乗る
const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

/**
 * raw のファイル名を決める。既定は URL の basename。
 *
 * ⚠⚠ **basename だけだと、別ディレクトリの同名ファイルが静かに上書きされる**
 * （2026-08-04・#164 で実害。横浜の事業計画書は医療局と議会局がどちらも
 * `0001_20260126.pdf` で、**62本のうち61本しか raw に残らなかった**）。
 * 上書きは「旧/新 の sha256 が違う」というログを出すだけで**エラーにならない**ので、
 * 件数を数えなければ気づけない。
 *
 * → **既に別の URL から同名で登録されていたら、親ディレクトリ名を前置して分ける**。
 *   同じ URL の取り直し（更新）はそのまま上書きさせる（それは意図した動作）。
 */
function uniqueFilename(id: string, url: string, rename: (name: string) => string = (n) => n): string {
  const parsed = new URL(url);
  const segs = parsed.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  // 新上五島町の配信CGIは、原本名を値のない「&/原本名.pdf」引数で渡す。
  const queryPdf = segs.at(-1) === "dlfile.php"
    ? [...parsed.searchParams].find(([key, value]) => value === "" && /^\/[^/\\\x00-\x1f]+\.pdf$/i.test(key))?.[0].slice(1)
    : undefined;
  // 抜粋は「p4」を付けた名前で置くので、衝突もその名前で見る
  const meta = readRawMeta(id);
  // 例規集（ops-jg.d1-law.com の `SrJbF01/init?jctcd=…&houcd=H…`）は、どの条例も末尾が `init` なので、条例の番号で名付ける（新上五島）。
  // `init` のまま登録済みの URL（南伊豆・水巻）は、取り直しても名前を変えない
  const houcd = segs.at(-1) === "init" ? parsed.searchParams.get("houcd") : null;
  const reiki = houcd && /^H\d{12}$/.test(houcd) && !meta?.files.some((f) => f.filename === "init" && f.fetchedFrom === url) ? `reiki_${houcd}.html` : undefined;
  const base = rename(queryPdf ?? reiki ?? (segs[segs.length - 1] || `${id}.bin`));
  const clash = meta?.files.find((f) => f.filename === base && f.fetchedFrom !== url);
  if (!clash) return base;
  // ⚠ **「一意になる最短の名前」ではなく「実際に違うセグメント」を採る** — 直上の
  //   ディレクトリは相手と同じことが多く（横浜はどちらも `r8jigyoukeikaku.files`）、
  //   一意ではあっても**どのファイルか人が読めない名前**になる。画面の出典ラベルに出るので、
  //   相手の URL と**食い違う一番深いセグメント**（横浜なら局名 `gikai`）を前置する。
  const other = new URL(clash.fetchedFrom).pathname.split("/").filter(Boolean).map(decodeURIComponent);
  for (let up = 2; up <= Math.min(6, segs.length); up++) {
    const mine = segs[segs.length - up];
    const theirs = other[other.length - up];
    if (mine === theirs) continue; // 同じ階層は名前を分けられない
    const cand = `${mine}__${base}`;
    if (!meta!.files.some((f) => f.filename === cand && f.fetchedFrom !== url)) {
      console.log(`  ⚠ ファイル名の衝突: ${base} → ${cand}（別の URL に同名がある）`);
      return cand;
    }
  }
  // パスが同じで引数だけ違う CGI（菰野町の会議録 `GetText3.exe?…/R080325A/6422/…` と `…/46050/…`）は、食い違う最初の引数を前置する
  // 復号はしない（Shift_JIS の引数で落ちる）。候補にするのは英数字の引数だけなので、% を含むものは自然に外れる
  const args = (u: string) => new URL(u).search.slice(1).split(/[/&=]/);
  const theirArgs = args(clash.fetchedFrom);
  const arg = args(url).find((a, i) => a !== theirArgs[i] && /^[\w.-]{1,40}$/.test(a));
  if (arg && !meta!.files.some((f) => f.filename === `${arg}__${base}` && f.fetchedFrom !== url)) {
    console.log(`  ⚠ ファイル名の衝突: ${base} → ${arg}__${base}（引数だけが違う URL）`);
    return `${arg}__${base}`;
  }
  throw new Error(`${id}: ${base} のファイル名衝突を解消できません（${url}）`);
}

/** 抜粋と決めた資料（registry の excerpts）。全体版は一時フォルダにだけ置き、data/raw にもバケットにも入れない */
async function registerExcerpt(id: string, url: string, buf: Buffer, ex: NonNullable<ReturnType<typeof findSource>["excerpts"]>[number]): Promise<void> {
  const got = sha256Hex(buf);
  if (got !== ex.originalSha256)
    throw new Error(`${id}: ${url} は、抜粋を決めたときの PDF と中身が違います（発行元が差し替えた可能性）。pipeline:excerpt で見直してください\n  registry: ${ex.originalSha256}\n  いま: ${got}`);
  // 同じ抜粋がすでにあれば作り直さない（qpdf の版が違うと、同じ中身でもバイト列が変わり、バケットで「中身が違う」と止まる）
  const meta = readRawMeta(id);
  const have = meta?.files.find((f) => f.fetchedFrom === url && f.excerpt?.originalSha256 === got && f.excerpt.pages.join() === ex.pages.join());
  if (have) {
    if (have.excerpt!.reason !== ex.reason) {
      have.excerpt!.reason = ex.reason;
      writeJson(rawMetaPath(id), meta);
    }
    console.log(`✓ ${id}/${have.filename}（抜粋・元の PDF は登録したときのまま）`);
    return;
  }
  const dir = mkdtempSync(join(tmpdir(), "fetch-excerpt-"));
  try {
    const whole = join(dir, "whole.pdf");
    writeFileSync(whole, buf);
    const filename = uniqueFilename(id, url, (n) => `${n.replace(/\.pdf$/i, "")}.${pagesLabel(ex.pages)}.pdf`);
    const { originalPages } = makeExcerpt(whole, ex.pages, join(dir, filename));
    // 送ってから raw-meta に書く（逆だと、送れなかったときに「登録したときのまま」と読み違える）
    const sent = await uploadRawFile(id, filename, join(dir, filename));
    const { meta } = registerRawFile(id, join(dir, filename), url, undefined, {
      pages: ex.pages, originalPages, originalSha256: got, originalBytes: buf.byteLength, reason: ex.reason,
    });
    const f = meta.files.find((x) => x.filename === filename)!;
    console.log(`✓ ${id}/${filename}（抜粋・全${originalPages}ページのうち ${pagesLabel(ex.pages)}。${f.bytes.toLocaleString()} bytes）` + (sent === "same" ? "・バケットに同じものがある" : "・バケットへ送った"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function fetchOne(id: string, url: string): Promise<void> {
  console.log(`↓ ${id}: ${url}`);
  // 魚拓から取る資料も、間隔・1日の上限・停止の印を通す（lib/wayback-client.ts）。国立国会図書館 WARP も pipeline:warp と同じ枠を通す
  if (new URL(url).hostname === "warp.ndl.go.jp" && !(await takeWarpSlot())) throw new Error(`${id}: WARP への今日の上限（${WARP_DAILY_REQUESTS} 要求）に達した`);
  const res = await (isWaybackUrl(url) ? waFetch(url, { headers: FETCH_HEADERS }) : fetch(url, { headers: FETCH_HEADERS }));
  if (!res.ok) {
    throw new Error(
      `${id}: HTTP ${res.status}。自動取得が拒否された場合は landingPage から手動取得 → pipeline:ingest してください。`,
    );
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const ex = findSource(id).excerpts?.find((e) => e.url === url);
  if (ex) return await registerExcerpt(id, url, buf, ex);
  refuseWhole(id, buf);
  refusePrivate(findSource(id), buf, SOURCES);
  const filename = uniqueFilename(id, url);
  const tmp = join(tmpdir(), filename);
  mkdirSync(tmpdir(), { recursive: true });
  writeFileSync(tmp, buf);
  const before = readRawMeta(id);
  const { meta } = registerRawFile(id, tmp, url);
  const f = meta.files.find((x) => x.filename === filename)!;
  // 原本の置き場は GCS のバケット（git には raw-meta だけが載る）。送れなければ throw して止める — 送らずに進むと
  // 「raw-meta だけコミットされて原本がどこにも無い」になる（CI の raw-store-check が落とす）
  // 送れなかったとき（「中身が違う」など）は raw-meta を元に戻す。戻さないと、置き場にあるものと違う来歴が残る（北秋田で実害・2027-01-02）
  const sent = await uploadRawFile(id, filename, join(rawDir(id), filename)).catch((e: unknown) => {
    if (before) writeJson(rawMetaPath(id), before);
    else rmSync(rawMetaPath(id), { force: true });
    throw e;
  });
  console.log(
    `✓ ${id}/${filename} (${f.bytes.toLocaleString()} bytes, sha256=${f.sha256.slice(0, 12)}…)` +
      (sent === "same" ? "・バケットに同じものがある" : "・バケットへ送った"),
  );
}

async function fetchSource(id: string): Promise<void> {
  const source = findSource(id);
  const urls = source.urls ?? (source.url ? [source.url] : []);
  if (urls.length === 0) {
    console.log(
      `– ${id}: url 未設定のためスキップ（手動投入: pipeline:ingest）` +
        (source.landingPage ? `\n  ランディングページ: ${source.landingPage}` : ""),
    );
    return;
  }
  const have = missingOnly ? (readRawMeta(id)?.files ?? []) : [];
  for (const url of urls) {
    const pages = source.excerpts?.find((e) => e.url === url)?.pages.join();
    if (have.some((f) => f.fetchedFrom === url && f.excerpt?.pages.join() === pages)) {
      console.log(`– ${id}: 登録済みなので取らない ${url}`);
      continue;
    }
    await fetchOne(id, url);
    // 多ファイル資料（札幌の事業評価調書は634本）で発行元へ連続アクセスしない
    if (urls.length > 1) await new Promise((r) => setTimeout(r, 300));
  }
}

// 知らない指定（打ち間違い）を捨てると、id なしと同じ＝全資料の取得が始まってしまう
const unknown = process.argv.slice(2).filter((a) => a.startsWith("--") && a !== "--missing");
if (unknown.length) throw new Error(`知らない指定です: ${unknown.join(" ")}（使えるのは --missing だけ）`);
const missingOnly = process.argv.includes("--missing");
const arg = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (missingOnly && !arg) throw new Error("--missing は sourceId と一緒に使います");
const targets = arg ? [arg] : SOURCES.filter((s) => !s.fixture).map((s) => s.id);
for (const id of targets) {
  await fetchSource(id);
}
