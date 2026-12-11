output "raw_bucket" {
  description = "raw のバケット"
  value       = google_storage_bucket.raw.name
}

output "raw_base_url" {
  description = "公開 URL の先頭（この後ろに raw/<sourceId>/<ファイル名>）"
  value       = "https://storage.googleapis.com/${google_storage_bucket.raw.name}"
}

output "raw_writer_email" {
  description = "書き込み用のサービスアカウント"
  value       = google_service_account.raw_writer.email
}
