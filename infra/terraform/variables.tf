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

variable "vercel_team_slug" {
  description = "Vercel のチームのスラグ（OIDC の発行者と audience に入る）"
  type        = string
  default     = "philosophyhouse"
}

variable "vercel_team_id" {
  description = "Vercel のチーム ID（OIDC トークンの owner_id）"
  type        = string
  default     = "team_O7x8Sewr49UwDa5EXlxlyv9E"
}

variable "vercel_project_id" {
  description = "Vercel のプロジェクト ID（OIDC トークンの project_id）"
  type        = string
  default     = "prj_uqFGnSl1z5GCiGI1kgsL18xZyo43"
}
