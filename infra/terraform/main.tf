# 予算トレースの一次資料の原本（raw）の置き場。
#
# - バケットは非公開。読むにも認証が要る（2026-12-11・ユーザー判断。いったん公開読み取りにして、同日に戻した）
# - 手元のパイプラインはサービスアカウント raw-writer で動く。権限は「読む」と「新しく置く」だけで、上書きも削除もできない
# - GitHub Actions（CI・本番デプロイ・再パース）は、鍵を持たずに Workload Identity 連携で raw-reader になり、読むだけ
# - バージョニングと、削除後30日の復元を付ける（原本は消さない・消えても戻せる）
#
# 使い方は README.md。コード側は pipeline/lib/raw-store.ts

resource "google_project_service" "storage" {
  service            = "storage.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "iam" {
  service            = "iam.googleapis.com"
  disable_on_destroy = false
}

resource "google_storage_bucket" "raw" {
  name     = var.raw_bucket_name
  location = var.region

  storage_class               = "STANDARD"
  uniform_bucket_level_access = true
  # 公開できないようにする（allUsers / allAuthenticatedUsers を付けようとしても拒否される）
  public_access_prevention = "enforced"

  # 原本を消さないための守り。terraform destroy でも、中身があれば消えない
  force_destroy = false

  versioning {
    enabled = true
  }

  soft_delete_policy {
    retention_duration_seconds = 30 * 24 * 60 * 60
  }

  depends_on = [google_project_service.storage]

  lifecycle {
    prevent_destroy = true
  }
}

resource "google_project_service" "iamcredentials" {
  service            = "iamcredentials.googleapis.com"
  disable_on_destroy = false
}

resource "google_project_service" "sts" {
  service            = "sts.googleapis.com"
  disable_on_destroy = false
}

# 手元のパイプライン（fetch / ingest / parse）の身元
resource "google_service_account" "raw_writer" {
  account_id   = "raw-writer"
  display_name = "予算トレース: raw を読む・新しく置く"
  description  = "手元の pipeline が一次資料の原本を読み、新しく置く。上書きと削除はできない"

  depends_on = [google_project_service.iam]
}

# objectCreator は storage.objects.create だけ。既にあるオブジェクトの上書きには delete の権限が要るので、できない
resource "google_storage_bucket_iam_member" "raw_writer_create" {
  bucket = google_storage_bucket.raw.name
  role   = "roles/storage.objectCreator"
  member = "serviceAccount:${google_service_account.raw_writer.email}"
}

# parse は raw を読む。fetch も、同じ場所に既にあるものと中身を見比べるために読む
resource "google_storage_bucket_iam_member" "raw_writer_read" {
  bucket = google_storage_bucket.raw.name
  role   = "roles/storage.objectViewer"
  member = "serviceAccount:${google_service_account.raw_writer.email}"
}

# ---- GitHub Actions（鍵を持たせない） ---------------------------------------------
#
# Actions が発行する OIDC トークンを Google のトークンに引き換える（Workload Identity 連携）。
# **このリポジトリのワークフローだけ**が raw-reader になれる。raw-reader は読むだけ

data "google_project" "this" {}

resource "google_iam_workload_identity_pool" "github" {
  workload_identity_pool_id = "github"
  display_name              = "GitHub Actions"

  depends_on = [google_project_service.iam, google_project_service.sts]
}

resource "google_iam_workload_identity_pool_provider" "github" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github-actions"
  display_name                       = "GitHub Actions"

  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.repository" = "assertion.repository"
  }
  # ほかのリポジトリのトークンは受け付けない
  attribute_condition = "assertion.repository == \"${var.github_repository}\""

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account" "raw_reader" {
  account_id   = "raw-reader"
  display_name = "予算トレース: raw を読む（GitHub Actions）"
  description  = "CI・本番デプロイ・再パースが一次資料の原本を読む。書けない"

  depends_on = [google_project_service.iam]
}

resource "google_storage_bucket_iam_member" "raw_reader_read" {
  bucket = google_storage_bucket.raw.name
  role   = "roles/storage.objectViewer"
  member = "serviceAccount:${google_service_account.raw_reader.email}"
}

resource "google_service_account_iam_member" "github_as_raw_reader" {
  service_account_id = google_service_account.raw_reader.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository/${var.github_repository}"

  depends_on = [google_project_service.iamcredentials]
}

# ---- Vercel（本番の関数。鍵を持たせない） --------------------------------------------
#
# 画面の出典（/sources/…）は、Vercel の関数が**その場でバケットから読んで返す**（src/app/sources/[...path]/route.ts）。
# Vercel が関数に渡す OIDC トークンを Google のトークンに引き換える。サービスアカウントは挟まず、
# **このプロジェクトの関数だけ**にバケットの読み取りを直接与える。配ってよい資料かどうかは関数の側で決める

resource "google_iam_workload_identity_pool" "vercel" {
  workload_identity_pool_id = "vercel"
  display_name              = "Vercel"

  depends_on = [google_project_service.iam, google_project_service.sts]
}

resource "google_iam_workload_identity_pool_provider" "vercel" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.vercel.workload_identity_pool_id
  workload_identity_pool_provider_id = "vercel"
  display_name                       = "Vercel"

  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.project_id" = "assertion.project_id"
  }
  # ほかのチーム・ほかのプロジェクトのトークンは受け付けない（名前ではなく、変わらない ID で見る）
  attribute_condition = "assertion.owner_id == \"${var.vercel_team_id}\" && assertion.project_id == \"${var.vercel_project_id}\""

  oidc {
    issuer_uri        = "https://oidc.vercel.com/${var.vercel_team_slug}"
    allowed_audiences = ["https://vercel.com/${var.vercel_team_slug}"]
  }
}

resource "google_storage_bucket_iam_member" "vercel_read" {
  bucket = google_storage_bucket.raw.name
  role   = "roles/storage.objectViewer"
  member = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.vercel.name}/attribute.project_id/${var.vercel_project_id}"
}

# ---- raw-writer の鍵（手元のパイプライン用） -----------------------------------------
#
# 組織の方針はサービスアカウントの鍵の作成を禁じている（iam.disableServiceAccountKeyCreation）。
# 収録の巡を人が居ない間も回すために、**このプロジェクトだけ**外す（2026-12-11・ユーザー判断）。
# 本人のログインは数日ごとに再認証が要り、切れると fetch が止まるため。
# 作る鍵は raw-writer の1つだけ（読む・新しく置くだけ。上書きも削除もできない）。鍵そのものは Terraform で作らない
# （状態ファイルに秘密を入れないため。作り方は README.md）

resource "google_project_service" "orgpolicy" {
  service            = "orgpolicy.googleapis.com"
  disable_on_destroy = false
}

resource "google_org_policy_policy" "allow_sa_key_creation" {
  name   = "projects/${var.project_id}/policies/iam.disableServiceAccountKeyCreation"
  parent = "projects/${var.project_id}"

  spec {
    rules {
      enforce = "FALSE"
    }
  }

  depends_on = [google_project_service.orgpolicy]
}
