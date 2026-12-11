// 一次資料の配信コピー `/sources/<sourceId>/<ファイル名>`。
//
// **ビルドには含めず、リクエストのたびに原本のバケット（GCS・非公開）から読んで返す**（2026-12-11〜）。
// それまでは配る約 0.7GB をデプロイのたびにバケットから取ってビルドに入れていた（デプロイが約19分）。
//
// - **配るのは `SERVED_SOURCES` に載っているファイルだけ**（derive が raw-meta とリンク方針から作る許可リスト）。
//   バケットには要許可の資料もあるので、**載っていないものは 404**。「載っていなければ出さない」の向きにしてある
// - 同じオリジンで返す（HTML ビューアが iframe の中身を読むため。バケットへリダイレクトしない）
// - 応答は Vercel の CDN に載る（デプロイごとに作り直されるので、要許可へ変えた資料はデプロイで消える）
// - 手元（dev）は、data/raw にあればそれを、無ければバケットから返す
// - `/sources`（スラッシュ無し・資料の一覧ページ）はこのルートではなく catch-all のページ
import { createReadStream, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { SERVED_SOURCES } from "@/server/served-sources.gen";
import { rawBucketToken, rawObjectUrl } from "@/server/raw-bucket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// バケットは東京。関数も東京で動かす（vercel.json の regions）
export const maxDuration = 120;

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  html: "text/html; charset=utf-8",
  htm: "text/html; charset=utf-8",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  csv: "text/csv; charset=utf-8",
};

function notFound(): Response {
  return new Response("Not Found", { status: 404, headers: { "cache-control": "public, max-age=60", "x-robots-tag": "noindex" } });
}

async function serve(req: Request, params: Promise<{ path: string[] }>, head: boolean): Promise<Response> {
  const { path } = await params;
  // Next が渡す区切りは復号済みのことも、されていないこともある。どちらでも同じキーになるようにする
  const key = path
    .map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    })
    .join("/")
    .normalize("NFC");
  if (!Object.hasOwn(SERVED_SOURCES, key)) return notFound();
  const bytes = SERVED_SOURCES[key];
  const ext = key.slice(key.lastIndexOf(".") + 1).toLowerCase();
  const headers = new Headers({
    "content-type": TYPES[ext] ?? "application/octet-stream",
    "accept-ranges": "bytes",
    // 同じパスの中身は変わらない（バケットは上書き不可）。CDN はデプロイごとに作り直される
    "cache-control": "public, max-age=3600, s-maxage=31536000",
    "x-content-type-options": "nosniff",
    "x-robots-tag": "noindex",
  });

  // 手元だけ: 収録したばかりの資料は data/raw にある（バケットを待たずに開ける）
  if (!process.env.VERCEL) {
    const local = [key, key.normalize("NFD")].map((k) => join(process.cwd(), "data", "raw", k)).find((p) => existsSync(p));
    if (local) {
      headers.set("content-length", String(statSync(local).size));
      headers.delete("accept-ranges");
      return new Response(head ? null : (Readable.toWeb(createReadStream(local)) as ReadableStream), { status: 200, headers });
    }
  }

  let upstream: Response;
  try {
    const range = req.headers.get("range");
    upstream = await fetch(rawObjectUrl(key), {
      method: head ? "HEAD" : "GET",
      headers: { authorization: `Bearer ${await rawBucketToken(req)}`, ...(range ? { range } : {}) },
      cache: "no-store",
    });
  } catch (e) {
    console.error(`[sources] ${key}: ${e instanceof Error ? e.message : String(e)}`);
    return new Response("Bad Gateway", { status: 502, headers: { "cache-control": "no-store" } });
  }
  if (upstream.status !== 200 && upstream.status !== 206) {
    console.error(`[sources] ${key}: バケットが HTTP ${upstream.status}`);
    // 許可リストにあるのにバケットに無い・読めない。キャッシュさせない
    return new Response("Bad Gateway", { status: 502, headers: { "cache-control": "no-store" } });
  }
  if (upstream.status === 206) {
    const cr = upstream.headers.get("content-range");
    if (cr) headers.set("content-range", cr);
  }
  headers.set("content-length", upstream.headers.get("content-length") ?? String(bytes));
  return new Response(head ? null : upstream.body, { status: upstream.status, headers });
}

export function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }): Promise<Response> {
  return serve(req, ctx.params, false);
}

export function HEAD(req: Request, ctx: { params: Promise<{ path: string[] }> }): Promise<Response> {
  return serve(req, ctx.params, true);
}
