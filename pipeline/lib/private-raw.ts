// 公開しない資料（registry の privateRaw・docs/data-sources.md §6-88）の共通の検査。

/**
 * 電話番号・郵便番号・番地らしい字が、書き写した値に混じっていないか。あれば種類を返す（値そのものは出さない）。
 * URL とファイル名の中の数字は見ない。**網であって保証ではない**（「大字」も番地も無い地区名は捕まらない）ので、目でも確かめる。
 */
export function personalContact(value: unknown): string | null {
  const text = (JSON.stringify(value) ?? "").normalize("NFKC").replace(/"file":"[^"]*"/g, "").replace(/https?:\/\/[^"\s]+/g, "");
  if (/(?<!\d)0\d{1,4}\s*[-‐−–ー()]\s*\d{1,4}\s*[-‐−–ー()]\s*\d{3,4}(?!\d)/.test(text)) return "電話番号";
  if (/〒|(?<![\d-])\d{3}-\d{4}(?![\d-])/.test(text)) return "郵便番号";
  if (/大字|\d+\s*番地|\d+丁目/.test(text)) return "住所";
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) return "メールアドレス";
  return null;
}
