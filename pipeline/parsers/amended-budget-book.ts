import { z } from "zod";
import { sha256Of } from "../lib/store";
import type { BudgetBookDoc, SourceEntry } from "../types";
import { parseKofuYosansho } from "./kofu-yosansho";

const amount = z.number().int().nonnegative();
const change = z.object({
  kanNo: z.number().int().positive(),
  kanName: z.string().min(1),
  before: amount,
  after: amount,
});
const options = z.object({
  kanFile: z.string().min(1),
  amendment: z.object({
    file: z.string().min(1),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
    draftSha256: z.string().regex(/^[0-9a-f]{64}$/),
    draftTotal: amount,
    enactedTotal: amount,
    pages: z.object({ revenue: z.number().int().positive(), expenditure: z.number().int().positive() }),
    changes: z.object({ revenue: z.array(change), expenditure: z.array(change) }),
  }),
});

/** 原案の総括を読み、議決された修正書の「第1表の一部を次のように改める」を適用する。 */
export function parseAmendedBudgetBook(
  files: { path: string; filename: string }[],
  source: SourceEntry,
  parseDraft: typeof parseKofuYosansho = parseKofuYosansho,
): BudgetBookDoc {
  const { kanFile, amendment } = options.parse(source.parserOptions);
  const draft = files.find((f) => f.filename === kanFile);
  const revisions = files.find((f) => f.filename === amendment.file);
  if (files.length !== 2 || !draft || !revisions || kanFile === amendment.file) {
    throw new Error(`${source.id}: 原案説明書と修正書の2つの原本が必要です`);
  }
  if (sha256Of(draft.path) !== amendment.draftSha256 || sha256Of(revisions.path) !== amendment.sha256) {
    throw new Error(`${source.id}: 原案説明書または修正書が転記時に確認した版と一致しません`);
  }

  const book = parseDraft([draft], source);
  if (book.revenueTotal !== amendment.draftTotal || book.expenditureTotal !== amendment.draftTotal) {
    throw new Error(`${source.id}: 原案の歳入・歳出合計が修正書の訂正前の額と一致しません`);
  }
  for (const side of ["revenue", "expenditure"] as const) {
    const facts = book.facts.filter((f) => f.side === side);
    for (const entry of amendment.changes[side]) {
      const matches = facts.filter((f) => f.kanNo === entry.kanNo);
      const fact = matches[0];
      if (matches.length !== 1 || !fact || fact.kanName !== entry.kanName || fact.amount !== entry.before ||
          fact.prevLocator || entry.before === entry.after) {
        throw new Error(`${source.id}: ${side} 款${entry.kanNo}「${entry.kanName}」の修正前の行を一意に照合できません`);
      }
      fact.prevLocator = fact.locator;
      fact.locator = { file: revisions.filename, page: amendment.pages[side] };
      fact.amount = entry.after;
    }
    if (facts.reduce((sum, f) => sum + f.amount, 0) !== amendment.enactedTotal) {
      throw new Error(`${source.id}: ${side} の修正後の款計が修正書の合計 ${amendment.enactedTotal} と一致しません`);
    }
  }
  return {
    ...book,
    parserVersion: `1.0.0+${source.parser === "oyamazaki-budget" ? "oyamazaki" : "kofu"}.${book.parserVersion}`,
    revenueTotal: amendment.enactedTotal,
    expenditureTotal: amendment.enactedTotal,
  };
}
