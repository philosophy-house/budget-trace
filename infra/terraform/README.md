# infra/terraform — 一次資料の原本（raw）の置き場

GCP プロジェクト `phh-budget-trace` に、raw を置く GCS のバケットと、書き込み用のサービスアカウントを作る。
コード側は `pipeline/lib/raw-store.ts`。経緯は `docs/handoff.md` §4。

| 作るもの | 内容 |
| --- | --- |
| バケット `phh-budget-trace-raw` | 東京・Standard。**非公開**（公開できない設定）。バージョニングと、削除後30日の復元つき |
| サービスアカウント `raw-writer` | 手元のパイプライン用。読む・新しく置くだけ（`objectViewer` と `objectCreator`）。上書きも削除もできない |
| サービスアカウント `raw-reader` | GitHub Actions 用。読むだけ |
| Workload Identity 連携 `github` | このリポジトリのワークフローだけが、鍵なしで `raw-reader` になれる |
| 組織ポリシーの上書き | サービスアカウントの鍵の作成の禁止（`iam.disableServiceAccountKeyCreation`）を、このプロジェクトだけ外す。`raw-writer` の鍵を1つ作るため |
| Workload Identity 連携 `vercel` | Vercel のプロジェクト budget-trace の関数だけが、鍵なしでバケットを読める（画面の出典 `/sources/…` を返すため） |
| API の有効化 | `storage.googleapis.com`・`iam.googleapis.com`・`iamcredentials.googleapis.com`・`sts.googleapis.com` |

## gcloud の構成

ほかの案件の構成を有効にしたまま打たないよう、専用の構成を作って**毎回明示する**。

```bash
gcloud config configurations create budget-trace --no-activate
gcloud config set project phh-budget-trace --configuration=budget-trace
gcloud config set account <プロジェクトのオーナーのアカウント> --configuration=budget-trace
gcloud auth login --configuration=budget-trace
```

## 最初の1回（API の有効化と、状態を置くバケット）

Terraform 自身が使う API と、状態を置く非公開バケットだけは Terraform の外で用意する。

```bash
gcloud services enable cloudresourcemanager.googleapis.com orgpolicy.googleapis.com serviceusage.googleapis.com --configuration=budget-trace
```

```bash
gcloud storage buckets create gs://phh-budget-trace-tfstate --configuration=budget-trace \
  --location=asia-northeast1 --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets update gs://phh-budget-trace-tfstate --configuration=budget-trace --versioning
```

## 適用

認証は gcloud のログインを借りる（アプリケーションの既定の認証情報は使わない）。

```bash
cd infra/terraform
export GOOGLE_OAUTH_ACCESS_TOKEN="$(gcloud auth print-access-token --configuration=budget-trace)"
terraform init
terraform plan
terraform apply
```

## 書き込み用の鍵

`raw-writer` の鍵は Terraform で作らない（状態に秘密を入れないため）。端末ごとに1つ作り、リポジトリの外に置く。

```bash
mkdir -p ~/.config/phh-budget-trace && chmod 700 ~/.config/phh-budget-trace
gcloud iam service-accounts keys create ~/.config/phh-budget-trace/raw-writer.json --configuration=budget-trace \
  --iam-account=raw-writer@phh-budget-trace.iam.gserviceaccount.com
chmod 600 ~/.config/phh-budget-trace/raw-writer.json
```

- この鍵でできるのは「バケットを読む」「新しいオブジェクトを置く」だけ
- 鍵が要らなくなった端末の分は `gcloud iam service-accounts keys list` / `delete` で消す
- 鍵を置いていない端末では、`pipeline/lib/raw-store.ts` が gcloud の構成 `budget-trace` のログインで読み書きする（本人の権限になり、数日ごとに再ログインが要る）

## 人が手で触るとき

- 発行元が資料を差し替え、fetch が「中身が違う」で止まったとき: 前の版と見比べてから
  `gcloud storage cp <ファイル> gs://phh-budget-trace-raw/raw/<sourceId>/<ファイル名> --configuration=budget-trace`。
  前の版はバージョニングで残る（`gcloud storage ls -a` で見える）
- 全件の照合: `bun run pipeline:raw-check --all`（中身まで見るなら `--sha256 --sample 200`）

## GitHub Actions からの読み取り

ワークフロー（`.github/workflows/`）は `google-github-actions/auth` で `raw-reader` になる。鍵もシークレットも要らない。
書く値は `terraform output` の `github_workload_identity_provider` と `raw_reader_email`。ジョブに `permissions: id-token: write` が要る。

## Vercel の関数からの読み取り

`src/server/raw-bucket.ts` が、Vercel がリクエストごとに渡す OIDC トークンを STS で引き換える。鍵も環境変数も要らない。
Vercel 側はプロジェクトの OIDC 連携が有効（発行者はチーム `https://oidc.vercel.com/philosophyhouse`）であること。
STS に渡す audience は `terraform output` の `vercel_workload_identity_audience`。
