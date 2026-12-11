output "raw_bucket" {
  description = "raw のバケット"
  value       = google_storage_bucket.raw.name
}

output "raw_writer_email" {
  description = "書き込み用のサービスアカウント"
  value       = google_service_account.raw_writer.email
}

output "raw_reader_email" {
  description = "GitHub Actions が成り代わる読み取り用のサービスアカウント（ワークフローの service_account）"
  value       = google_service_account.raw_reader.email
}

output "github_workload_identity_provider" {
  description = "ワークフローの workload_identity_provider に書く値"
  value       = google_iam_workload_identity_pool_provider.github.name
}

output "vercel_workload_identity_audience" {
  description = "Vercel の関数が STS に渡す audience（src/server/raw-bucket.ts）"
  value       = "//iam.googleapis.com/${google_iam_workload_identity_pool_provider.vercel.name}"
}
