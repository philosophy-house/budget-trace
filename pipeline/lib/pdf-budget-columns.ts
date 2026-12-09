// 金額と一般財源の列が混在する表から、款名・当年度額・前年度額の3列を物理座標で読む。
// 各欄が1行で、款名と同じ高さに金額が印刷されている表が対象。
import { execFileSync } from "node:child_process";

export interface BudgetColumnLayout {
  /** 本文の先頭から合計行までの縦範囲（PDF 上端からの pt） */
  top: number;
  bottom: number;
  /** [左端, 右端]（pt） */
  name: [number, number];
  current: [number, number];
  previous: [number, number];
  /** 様式に欄だけが残り、両年とも空欄であることを別の原典で確認した款 */
  emptyRow?: string;
  /** 武雄市の予算議案参考資料。金額は億・万・千円の一の位に分かれる。 */
  amountFormat?: "oku-man-sen";
}

export function readBudgetColumns(path: string, page: number, layout: BudgetColumnLayout): string {
  const bands = [layout.name, layout.current, layout.previous];
  if (!(Number.isFinite(layout.top) && Number.isFinite(layout.bottom) && layout.top < layout.bottom &&
        bands.every(([l, r]) => Number.isFinite(l) && Number.isFinite(r) && l < r) &&
        layout.name[1] <= layout.current[0] && layout.current[1] <= layout.previous[0])) {
    throw new Error(`${path} p.${page}: 款別表の列範囲が不正です`);
  }
  const tsv = execFileSync("pdftotext", ["-f", String(page), "-l", String(page), "-tsv", path, "-"], { encoding: "utf8" });
  const words = [];
  for (const line of tsv.split("\n")) {
    const fields = line.split("\t");
    if (fields[0] !== "5") continue; // word
    const x = Number(fields[6]), y = Number(fields[7]), right = x + Number(fields[8]);
    if (y < layout.top || y > layout.bottom) continue;
    const col = bands.findIndex(([l, r]) => x < r && right > l);
    if (col < 0) continue;
    const [left, end] = bands[col]!;
    if (x < left || right > end) throw new Error(`${path} p.${page}: 列境界で文字が切れます: ${fields[11]}`);
    words.push({ x, y, col, text: fields[11]! });
  }
  words.sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: typeof words[] = [];
  for (const word of words) {
    const last = rows.at(-1);
    // 同じ行の和文と数字で活字の上端が少し違う（芽室町で 0.46pt）。
    if (last && word.y - last[0]!.y <= 1) last.push(word);
    else rows.push([word]);
  }
  const result = [];
  for (const row of rows) {
    row.sort((a, b) => a.x - b.x);
    const name = row.filter(w => w.col === 0).map(w => w.text).join("");
    const amounts = [1, 2].map(col => row.filter(w => w.col === col).map(w => w.text));
    if (name === layout.emptyRow && amounts.every(c => c.length === 0)) continue;
    if (layout.amountFormat === "oku-man-sen") {
      if (!name) throw new Error(`${path} p.${page}: 金額行に款名がありません`);
      const values = amounts.map(tokens => {
        const cell = tokens.join(" ");
        if (cell === "―") return 0; // 武雄市 R2 の新設・廃止款
        const match = /^(?:(\d+) 億 )?(?:(\d{1,4}) 万 )?(\d)$/.exec(cell);
        if (!match) throw new Error(`${path} p.${page}: ${name} の金額が億・万・千の表記ではありません: ${cell}`);
        return Number(match[1] ?? 0) * 100_000 + Number(match[2] ?? 0) * 10 + Number(match[3]);
      });
      // R2 の廃止款を示す大きな丸（U+25EF）を、通常の款行パーサが受け取る廃止記号に揃える。
      result.push([name.replace(/^◯/, "○"), ...values].join("  "));
      continue;
    }
    if (!name || !amounts.every(c => c.length === 1 && /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(c[0]!))) {
      throw new Error(`${path} p.${page}: ${name} の当年度・前年度の金額を特定できません: ${JSON.stringify(amounts)}`);
    }
    result.push([name, amounts[0]![0], amounts[1]![0]].join("  "));
  }
  return result.join("\n");
}
