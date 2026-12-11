# infra/terraform — 一次資料の原本（raw）の置き場

GCP プロジェクト `phh-budget-trace` に、raw を置く GCS のバケットと、書き込み用のサービスアカウントを作る。
コード側は `pipeline/lib/raw-store.ts`。経緯は `docs/handoff.md` §4。

| 作るもの | 内容 |
| --- | --- |
| バケット `phh-budget-trace-raw` | 東京・Standard。オブジェクトは公開（一覧は非公開）。バージョニングと、削除後30日の復元つき |
| サービスアカウント `raw-writer` | バケットに新しく置くだけ（`roles/storage.objectCreator`）。上書きも削除もできない |
| 組織ポリシーの上書き | `iam.allowedPolicyMemberDomains` を**このプロジェクトに限って**外す（バケットを公開読み取りにするため。適用には組織ポリシー管理者の権限が要る） |
| API の有効化 | `storage.googleapis.com`・`iam.googleapis.com`・`orgpolicy.googleapis.com` |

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

- この鍵でできるのは「バケットに新しいオブジェクトを置く」ことだけ。読むのに鍵は要らない
- 鍵が要らなくなった端末の分は `gcloud iam service-accounts keys list` / `delete` で消す
- 鍵を置いていない端末では、`pipeline/lib/raw-store.ts` が gcloud の構成 `budget-trace` のログインで送る（本人の権限になる）

## 人が手で触るとき

- 発行元が資料を差し替え、fetch が「中身が違う」で止まったとき: 前の版と見比べてから
  `gcloud storage cp <ファイル> gs://phh-budget-trace-raw/raw/<sourceId>/<ファイル名> --configuration=budget-trace`。
  前の版はバージョニングで残る（`gcloud storage ls -a` で見える）
- 全件の照合: `bun run pipeline:raw-check --all`（中身まで見るなら `--sha256 --sample 200`）
