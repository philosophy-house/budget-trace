import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { z } from "zod";
import { sha256Of } from "../lib/store";
import type { BudgetBookDoc, BudgetLineFact, SourceEntry } from "../types";
import { parseAmendedBudgetBook } from "./amended-budget-book";

type SourceFile = { path: string; filename: string };
const hash = z.string().regex(/^[0-9a-f]{64}$/);
const options = z.object({
  kanFile: z.string().min(1),
  draftSha256: hash,
  verifiedRowsSha256: hash,
  layout: z.enum(["split-revenue", "standard", "2026"]),
});

// 版固定した総括の行見出し。R2だけは○印（款番号なし）の廃止款が末尾にもう1行ある。
const revenueNames = "町税 地方譲与税 利子割交付金 配当割交付金 株式等譲渡所得割交付金 法人事業税交付金 地方消費税交付金 環境性能割交付金 地方特例交付金 地方交付税 交通安全対策特別交付金 分担金及び負担金 使用料及び手数料 国庫支出金 府支出金 財産収入 寄附金 繰入金 繰越金 諸収入 町債".split(" ");
const expenditureNames = "議会費 総務費 民生費 衛生費 労働費 農林水産業費 商工費 土木費 消防費 教育費 災害復旧費 公債費 予備費".split(" ");

// 金額が文字でなく個々の数字を描く輪郭。PopplerのSVGで1字を作る3次ベジエ曲線(C)・直線(L)を数える。
// 同じ数字でも閉曲線の末端がL/Zのどちらに載るかが異なる。全7年で出現した組み合わせだけを認める。
const digits = new Map<string, string>([
  ["20/0", "0"], ["4/10", "1"], ["4/11", "1"], ["18/5", "2"], ["33/1", "3"],
  ["2/16", "4"], ["2/17", "4"], ["2/18", "4"], ["20/5", "5"], ["20/6", "5"],
  ["25/0", "6"], ["10/4", "7"], ["10/5", "7"], ["26/0", "8"], ["28/0", "9"],
]);

function readRows(file: SourceFile, page: number, bounds: [number, number, number, number]) {
  const svg = execFileSync("pdftocairo", ["-f", String(page), "-l", String(page), "-svg", file.path, "-"], {
    encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
  });
  const glyphs: { x: number; y: number; column: number; digit: string }[] = [];
  for (const match of svg.slice(svg.indexOf("</defs>") + 7).matchAll(/<path\b[^>]*? d="([^"]+)"/g)) {
    const path = match[1]!;
    const coords = (path.match(/-?[\d.]+/g) ?? []).map(Number);
    const xs = coords.filter((_, i) => i % 2 === 0);
    const ys = coords.filter((_, i) => i % 2 === 1);
    const x = Math.min(...xs), right = Math.max(...xs), y = Math.min(...ys);
    const height = Math.max(...ys) - y;
    // 罫線・見出し・三桁区切りのコンマを除き、本年度/前年度の整数数字がある2列に絞る。
    if (y < 90 || height <= 5 || height >= 8.5 || right - x <= 0.5 || right - x >= 8) continue;
    const column = x > bounds[0] && right < bounds[1] ? 0 : x > bounds[2] && right < bounds[3] ? 1 : -1;
    if (column === -1) continue;
    const signature = (path.match(/C/g)?.length ?? 0) + "/" + (path.match(/L/g)?.length ?? 0);
    const digit = digits.get(signature);
    if (digit === undefined) throw new Error(file.filename + " p." + page + ": 未知の数字輪郭 " + signature);
    glyphs.push({ x, y, column, digit });
  }
  const rows: typeof glyphs[] = [];
  for (const glyph of glyphs.sort((a, b) => a.y - b.y)) {
    const row = rows.at(-1);
    if (row && Math.abs(row[0]!.y - glyph.y) < 2) row.push(glyph);
    else rows.push([glyph]);
  }
  return rows.map((row) => {
    const cell = (column: number) => {
      const value = row.filter((g) => g.column === column).sort((a, b) => a.x - b.x).map((g) => g.digit).join("");
      if (!value) throw new Error(file.filename + " p." + page + ": 空欄の予算額");
      return Number(value);
    };
    return { page, amount: cell(0), prevAmount: cell(1) };
  });
}

function parseOutlineDraft(files: SourceFile[], source: SourceEntry): BudgetBookDoc {
  const opts = options.parse(source.parserOptions);
  const file = files[0];
  if (files.length !== 1 || !file || file.filename !== opts.kanFile || sha256Of(file.path) !== opts.draftSha256) {
    throw new Error(source.id + ": 款別総括が確認した版と一致しません");
  }
  const newer = opts.layout === "2026", split = opts.layout === "split-revenue";
  const revBounds: [number, number, number, number] = newer ? [333.5, 483.8, 482.5, 636.3] : [328.5, 487.3, 489.5, 647.3];
  const expBounds: [number, number, number, number] = newer ? [252.5, 329.3, 333.5, 407.3] : [248.5, 325.3, 328.5, 406.3];
  const revenues = readRows(file, 3, revBounds);
  if (split) revenues.push(...readRows(file, 4, revBounds)); // R2は歳入合計のみ次頁
  const expenditures = readRows(file, split ? 5 : 4, expBounds);
  function sideRows(side: BudgetLineFact["side"], rows: typeof revenues, names: string[]) {
    const total = rows.pop();
    if (!total || rows.length !== names.length ||
        rows.reduce((sum, r) => sum + r.amount, 0) !== total.amount ||
        rows.reduce((sum, r) => sum + r.prevAmount, 0) !== total.prevAmount) {
      throw new Error(source.id + ": " + side + " 原案の行数または当年・前年の款計が一致しません");
    }
    const facts: BudgetLineFact[] = rows.map((r, i) => ({
      side, kanNo: names[i] === "自動車取得税交付金" ? null : i + 1, kanName: names[i]!,
      amount: r.amount, prevAmount: r.prevAmount, locator: { file: file!.filename, page: r.page },
    }));
    return { facts, total };
  }
  const revenue = sideRows("revenue", revenues, split ? [...revenueNames, "自動車取得税交付金"] : revenueNames);
  const expenditure = sideRows("expenditure", expenditures, expenditureNames);
  return {
    docType: "budget-book", sourceId: source.id, fiscalYear: source.fiscalYear, parser: source.parser,
    parserVersion: "1.0.0", parsedAt: new Date().toISOString(), account: "一般会計", unit: "thousandYen", prevBasis: "当初",
    revenueTotal: revenue.total.amount, expenditureTotal: expenditure.total.amount,
    prevRevenueTotal: revenue.total.prevAmount, prevExpenditureTotal: expenditure.total.prevAmount,
    facts: [...revenue.facts, ...expenditure.facts],
  };
}

export function parseOyamazakiBudget(files: SourceFile[], source: SourceEntry): BudgetBookDoc {
  const opts = options.parse(source.parserOptions);
  const book = source.parserOptions?.amendment
    ? parseAmendedBudgetBook(files, source, parseOutlineDraft)
    : parseOutlineDraft(files, source);
  // SHA固定の原案と修正書から得た全行を、議決版・5月広報・隣接年の総括で照合済みの控えと比較。
  const rows = book.facts.map((f) => [f.side, f.kanNo, f.kanName, f.amount, f.prevAmount]);
  if (createHash("sha256").update(JSON.stringify(rows)).digest("hex") !== opts.verifiedRowsSha256) {
    throw new Error(source.id + ": 成立予算の款名・金額・前年度額が照合済みの全款と一致しません");
  }
  return book;
}
