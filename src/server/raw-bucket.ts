// 原本のバケット（GCS・非公開）を、アプリのサーバー側から読むための認証。
//
// - **本番・Preview（Vercel の関数）**: 鍵を持たない。Vercel がリクエストごとに渡す OIDC トークン
//   （`x-vercel-oidc-token` ヘッダ）を Google のトークンに引き換える（Workload Identity 連携・infra/terraform）。
//   バケットの読み取りは、このプロジェクトの関数にだけ与えてある
// - **手元（next dev / next start）**: pipeline と同じ認証（raw-writer の鍵か、gcloud の構成 budget-trace のログイン）
//
// ⚠ トークンの値はログにも応答にも出さない
export const RAW_BUCKET = "phh-budget-trace-raw";

// infra/terraform の output `vercel_workload_identity_audience`
const STS_AUDIENCE = "//iam.googleapis.com/projects/134036215784/locations/global/workloadIdentityPools/vercel/providers/vercel";

let cached: { value: string; expiresAt: number } | null = null;

export async function rawBucketToken(req: Request): Promise<string> {
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.value;
  const oidc = req.headers.get("x-vercel-oidc-token") ?? process.env.VERCEL_OIDC_TOKEN;
  if (!oidc) {
    if (process.env.VERCEL) throw new Error("Vercel の OIDC トークンが無い（プロジェクトの OIDC 連携が無効になっていないか）");
    // 手元。pipeline の認証をそのまま使う（本番の関数はここを通らない）
    const { rawStoreToken } = await import("../../pipeline/lib/raw-store");
    return rawStoreToken();
  }
  const res = await fetch("https://sts.googleapis.com/v1/token", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      grantType: "urn:ietf:params:oauth:grant-type:token-exchange",
      audience: STS_AUDIENCE,
      scope: "https://www.googleapis.com/auth/devstorage.read_only",
      requestedTokenType: "urn:ietf:params:oauth:token-type:access_token",
      subjectTokenType: "urn:ietf:params:oauth:token-type:jwt",
      subjectToken: oidc,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    // 本文にはトークンは含まれない（Google のエラーの説明だけ）
    throw new Error(`トークンの引き換えに失敗: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  }
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  cached = { value: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 600) * 1000 };
  return cached.value;
}

/** バケットのオブジェクトの URL（認証が要る）。key は `raw/` より後ろ（`<sourceId>/<ファイル名>`・NFC） */
export function rawObjectUrl(key: string): string {
  return `https://storage.googleapis.com/${RAW_BUCKET}/raw/${key.split("/").map(encodeURIComponent).join("/")}`;
}
