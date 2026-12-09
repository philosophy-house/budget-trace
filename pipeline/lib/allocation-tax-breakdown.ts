// 普通交付税と特別交付税の内訳が款名の上下に配置され、款の額が下段にある表（坂出市）。
// 両年度の内訳和を印刷された下段の額と照合し、通常の款行1行に戻す。
export function foldAllocationTaxBreakdown(text: string, label: string): string {
  const lines = text.split("\n");
  const indices = lines.flatMap((line, i) => /^\s*地方交付税\s+/.test(line) ? [i] : []);
  if (indices.length !== 1) throw new Error(`${label}: 地方交付税の内訳がある款名行を一意に特定できません`);
  const i = indices[0]!;
  const ordinary = lines[i - 1]?.trim().match(/^([\d,]+)\s+普通\s+([\d,]+)\s+普通\s+[△▲]?[\d,]+$/);
  const special = lines[i]!.trim().match(/^地方交付税\s+([\d,]+)\s+特別\s+([\d,]+)\s+特別\s+[△▲]?[\d,]+$/);
  const totalLine = lines[i + 1]?.trim() ?? "";
  const total = totalLine.match(/^([\d,]+)\s+\d+\.\d+\s+([\d,]+)\s+\d+\.\d+\s+[△▲]?[\d,]+\s+[△▲]?\d+\.\d+$/);
  if (!ordinary || !special || !total) throw new Error(`${label}: 地方交付税の普通・特別・款計の3行が揃いません`);
  const amount = (s: string) => Number(s.replace(/,/g, ""));
  for (const column of [1, 2]) {
    if (amount(ordinary[column]!) + amount(special[column]!) !== amount(total[column]!)) {
      throw new Error(`${label}: 地方交付税の普通・特別の内訳が款計と一致しません（${column}列目）`);
    }
  }
  lines.splice(i - 1, 3, `地方交付税   ${totalLine}`);
  return lines.join("\n");
}
