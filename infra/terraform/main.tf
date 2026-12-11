# 予算トレースの一次資料の原本（raw）の置き場。
#
# - オブジェクトは誰でも読める（parse・CI・本番デプロイが鍵なしで URL から取る）。一覧は公開しない
# - 書くのはサービスアカウント raw-writer だけ。権限は「新しく置く」だけで、上書きも削除もできない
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
  # オブジェクトを公開するので inherited（組織の方針に従う）。enforced にすると allUsers を付けられない
  public_access_prevention = "inherited"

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

resource "google_project_service" "orgpolicy" {
  service            = "orgpolicy.googleapis.com"
  disable_on_destroy = false
}

# 組織（phh.jp）は、権限を渡せる相手を自組織のアカウントに限っている（iam.allowedPolicyMemberDomains）。
# そのままでは allUsers を付けられないので、**このプロジェクトに限って**制限を外す（2026-12-11・ユーザー判断）。
# このプロジェクトにあるのは raw のバケットだけで、守る情報は無い。組織のほかのプロジェクトには及ばない
resource "google_org_policy_policy" "allow_public_members" {
  name   = "projects/${var.project_id}/policies/iam.allowedPolicyMemberDomains"
  parent = "projects/${var.project_id}"

  spec {
    rules {
      allow_all = "TRUE"
    }
  }

  depends_on = [google_project_service.orgpolicy]
}

# オブジェクトの読み取りを公開する。legacyObjectReader は「取得」だけで「一覧」を含まない
# （要許可の資料もここにあるので、何があるかの一覧は配らない。URL を知っていれば読める）
resource "google_storage_bucket_iam_member" "public_read" {
  bucket = google_storage_bucket.raw.name
  role   = "roles/storage.legacyObjectReader"
  member = "allUsers"

  depends_on = [google_org_policy_policy.allow_public_members]
}

# パイプライン（fetch / ingest）がバケットへ送るときの身元
resource "google_service_account" "raw_writer" {
  account_id   = "raw-writer"
  display_name = "予算トレース: raw をバケットへ置く（新規作成だけ）"
  description  = "pipeline:fetch / pipeline:ingest が一次資料の原本を置く。上書きと削除はできない"

  depends_on = [google_project_service.iam]
}

# objectCreator は storage.objects.create だけ。既にあるオブジェクトの上書きには delete の権限が要るので、できない
resource "google_storage_bucket_iam_member" "raw_writer_create" {
  bucket = google_storage_bucket.raw.name
  role   = "roles/storage.objectCreator"
  member = "serviceAccount:${google_service_account.raw_writer.email}"
}
