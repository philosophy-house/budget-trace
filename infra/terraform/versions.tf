terraform {
  required_version = ">= 1.9"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 7.0"
    }
  }

  # 状態は同じプロジェクトの非公開バケットに置く（README の「最初の1回」で作る）。鍵などの秘密は状態に入れていない
  backend "gcs" {
    bucket = "phh-budget-trace-tfstate"
    prefix = "raw-store"
  }
}

provider "google" {
  project = var.project_id
  region  = var.region

  # 組織ポリシーの API は、呼び出し元のプロジェクトを明示しないと課金先を決められない
  user_project_override = true
  billing_project       = var.project_id
}
