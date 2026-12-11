variable "project_id" {
  description = "GCP のプロジェクト ID"
  type        = string
  default     = "phh-budget-trace"
}

variable "region" {
  description = "バケットの場所（東京）"
  type        = string
  default     = "asia-northeast1"
}

variable "raw_bucket_name" {
  description = "一次資料の原本（raw）を置くバケット。pipeline/lib/raw-store.ts の RAW_BUCKET と同じにする"
  type        = string
  default     = "phh-budget-trace-raw"
}

variable "github_repository" {
  description = "raw を読んでよい GitHub のリポジトリ（owner/name）"
  type        = string
  default     = "philosophy-house/budget-trace"
}
