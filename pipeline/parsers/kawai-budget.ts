import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { sha256Of } from "../lib/store";
import type { BudgetBookDoc, BudgetLineFact, SourceEntry } from "../types";

// 河合町R3「予算の概要」の物理p3/4。数字はPDFの文字ではなく、1字ずつ塗りつぶす輪郭。
// 款名はこの版の行見出し。全款の当年額はR4概要の前年列、前年額はR2概要の当年列でも個別に照合。
const pdfSha = "74b399ea08dda08451174fb7c7b9209c2314c314c3d5008dbabaaab83cbc5a87";
const verifiedRowsSha = "1be1991b2bc9fa0ad7b42f2f77b8798c542e5d8956a39eafb27355cca0f9b53c";

// Popplerが出す各数字のSVGコマンドの順。6と9は曲線の本数が同じで直線Lの位置が異なる。
// 8は曲線の分割が異なる2種あり、カンマは高さが数字より小さい。
const digits = new Map<string, string>([
  ["MCCCCCCCCZMCCCCCCCCZM", "0"], ["MLLCLLLZM", "1"], ["MCCCCCCLCCCCCCLLLZM", "2"],
  ["MLCCCCCCCCCCCCLCCCCCCLCCCCCCZM", "3"], ["MLLLLLLLLLLZMLLZM", "4"],
  ["MLCCCCCCCLLLLLLCCCCCCCZM", "5"], ["MLCCCCCCCCCCCCCCCZMCCCCCCCCZM", "6"],
  ["MLLLLLLZM", "7"], ["MCCCCCCCCZMCCCCCCCCCCCCCCCCZMCCCCCCCCZM", "8"],
  ["MCCCCCCCCZMCCLCCCCLCCCCCCCCCCZMCCLCCCCLCCZM", "8"], ["MCCCCCCCCCCLCCCCCZMCCCCCCCCZM", "9"],
]);

const revNames = "町税 地方譲与税 利子割交付金 配当割交付金 株式等譲渡所得割交付金 法人事業税交付金 地方消費税交付金 環境性能割交付金 地方特例交付金 地方交付税 交通安全対策特別交付金 分担金及び負担金 使用料及び手数料 国庫支出金 県支出金 財産収入 寄付金 繰入金 繰越金 諸収入 町債".split(" ");
const expNames = "議会費 総務費 民生費 衛生費 農林商工費 土木費 消防費 教育費 公債費 予備費".split(" ");
const expNumbers = [1, 2, 3, 4, 6, 7, 8, 9, 11, 14];

type Digit = { x: number; y: number; column: number; digit: string };

function readSide(file: { path: string; filename: string }, side: BudgetLineFact["side"]) {
  const revenue = side === "revenue";
  const page = revenue ? 3 : 4;
  const svg = execFileSync("pdftocairo", ["-f", String(page), "-l", String(page), "-svg", file.path, "-"], {
    encoding: "utf8", maxBuffer: 8 * 1024 * 1024,
  });
  const [left, firstEnd, secondStart, right] = revenue ? [193, 255, 301, 365] as const : [181, 247, 297, 365] as const;
  const glyphs: Digit[] = [];
  for (const [tag] of svg.matchAll(/<path\b[^>]*>/g)) {
    // 変換付きのパスはグラフや罫線。表の文字はすべて用紙上の絶対座標。
    if (tag.includes(" transform=") || !tag.includes('fill="rgb(0%, 0%, 0%)"')) continue;
    const path = / d="([^"]+)"/.exec(tag)?.[1];
    if (!path) continue;
    const numbers = (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const xs = numbers.filter((_, i) => i % 2 === 0);
    const ys = numbers.filter((_, i) => i % 2 === 1);
    const x = Math.min(...xs), xEnd = Math.max(...xs), y = Math.min(...ys);
    const height = Math.max(...ys) - y;
    if (y < 110 || y > (revenue ? 523 : 456) || height < 5 || height > 9) continue;
    const column = x > left && xEnd < firstEnd ? 0 : x > secondStart && xEnd < right ? 1 : -1;
    if (column < 0) continue;
    const commands = (path.match(/[A-Z]/g) ?? []).join("");
    const digit = digits.get(commands);
    if (digit === undefined) throw new Error(`${file.filename} p.${page}: 数字の輪郭を識別できません`);
    glyphs.push({ x, y, column, digit });
  }

  const lines: Digit[][] = [];
  for (const glyph of glyphs.sort((a, b) => a.y - b.y)) {
    const last = lines.at(-1);
    if (last && glyph.y - last[0]!.y < 2) last.push(glyph);
    else lines.push([glyph]);
  }
  // 歳入は町税の内訳6行、歳出は教育費の内訳5行（幼稚園費は空欄）と各合計1行を含む。
  if (lines.length !== (revenue ? 28 : 16)) throw new Error(`${file.filename} p.${page}: 金額行数が一致しません`);
  const values = lines.map((line) => {
    const cell = (column: number) => {
      const chars = line.filter((g) => g.column === column).sort((a, b) => a.x - b.x);
      if (!chars.length) throw new Error(`${file.filename} p.${page}: 金額が空欄です`);
      return Number(chars.map((g) => g.digit).join(""));
    };
    return { amount: cell(0), prevAmount: cell(1) };
  });
  const total = values.pop()!;
  const kans = revenue ? [values[0]!, ...values.slice(7)] : [...values.slice(0, 8), ...values.slice(13)];
  // 歳入第8款と歳出第12款は両年度に金額の印字がない。原典どおり欠番とする。
  const facts: BudgetLineFact[] = kans.map((row, i) => ({
    side, kanNo: revenue ? (i < 7 ? i + 1 : i + 2) : expNumbers[i]!,
    kanName: (revenue ? revNames : expNames)[i]!, ...row, locator: { file: file.filename, page },
  }));
  if (facts.reduce((sum, f) => sum + f.amount, 0) !== total.amount ||
      facts.reduce((sum, f) => sum + f.prevAmount!, 0) !== total.prevAmount) {
    throw new Error(`${file.filename} p.${page}: 款の合計と紙面の合計が一致しません`);
  }
  return { facts, total };
}

export function parseKawaiBudget(files: { path: string; filename: string }[], source: SourceEntry): BudgetBookDoc {
  const file = files[0];
  if (files.length !== 1 || !file || source.fiscalYear !== "R3" || sha256Of(file.path) !== pdfSha) {
    throw new Error(`${source.id}: 照合済みの令和3年度河合町予算の概要と一致しません`);
  }
  const revenue = readSide(file, "revenue"), expenditure = readSide(file, "expenditure");
  const facts = [...revenue.facts, ...expenditure.facts];
  const verified = facts.map((f) => [f.side, f.kanNo, f.kanName, f.amount, f.prevAmount]);
  if (createHash("sha256").update(JSON.stringify(verified)).digest("hex") !== verifiedRowsSha) {
    throw new Error(`${source.id}: 款名・当年度額・前年度額が全款の照合結果と一致しません`);
  }
  return {
    docType: "budget-book", sourceId: source.id, fiscalYear: source.fiscalYear, parser: source.parser,
    parserVersion: "1.0.0", parsedAt: new Date().toISOString(), account: "一般会計", unit: "thousandYen", prevBasis: "当初",
    revenueTotal: revenue.total.amount, prevRevenueTotal: revenue.total.prevAmount,
    expenditureTotal: expenditure.total.amount, prevExpenditureTotal: expenditure.total.prevAmount, facts,
  };
}
