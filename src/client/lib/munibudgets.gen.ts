// このファイルは自動生成です。手で編集しないこと。
// 再生成: bun run pipeline:derive（pipeline/derive-app-data.ts）
// 甲府の類似4市（豊川・山口・沼津・和泉）の当初予算（款別歳入歳出・前年当初比較つき）。
// budget 階層: 予算資料に主な事業・執行・評価が無いため款別＋前年比較のみ。金額は億円

export interface MuniKanRow {
  name: string;
  /** 当年度予算額（億円） */
  v: number;
  /** 前年度予算額（億円） */
  prevV: number | null;
  /** 対前年度（%） */
  yoy: number | null;
  /** 「その他」集約の内訳（実款） */
  children?: MuniKanRow[];
  /** 議会修正を反映した予算の、金額ごとの原典と物理ページ。 */
  evidence?: {
    current: { filename: string; page: number; localUrl: string };
    previous: { filename: string; page: number; localUrl: string };
  };
}

export interface MuniProject {
  name: string;
  /** 予算額（億円） */
  amountOku: number;
  /** 属する款（豊川など款が取れる様式のみ。和泉の重点事業は null） */
  kan: string | null;
  /** 施策（山梨県の中項目《…》など施策別グルーピング。無い様式は空文字） */
  shisaku: string;
  /** 新規/拡充/繰越 */
  kubun: "新規" | "拡充" | "繰越" | null;
  /** 前年度予算額（億円。事業単位の前年度がある豊川のみ、他は null） */
  prevAmountOku: number | null;
  description: string;
  refLabel: string;
  /** 自サーバー配信の原本コピー（#page=N 付き） */
  refLocalUrl: string;
}

/** 決算＋執行率の1行（款別）。KofuExecRow と同形 */
export interface MuniExecRow {
  name: string;
  /** 予算現額（億円・補正/繰越込み） */
  budgetOku: number;
  /** 収入済額（歳入）/ 支出済額（歳出）（億円） */
  settledOku: number;
  /** 資料記載の収入率/執行率（%）。予算現額0の款は null */
  ratePct: number | null;
  ref: string;
  refLabel: string;
  /** 内訳（甲府の市税内訳など。山梨県決算にはないので通常 undefined） */
  breakdownNote?: string;
}

/** 決算＋執行率の1年度分（款別歳入歳出・KofuExecutionYear と同形） */
export interface MuniExecutionYear {
  fy: string;
  basis: "速報" | "確定";
  fyLabel: string;
  asOf: string;
  asOfNote: string;
  population: number | null;
  revenueBudgetTotalOku: number;
  revenueSettledTotalOku: number;
  expenditureBudgetTotalOku: number;
  expenditureSettledTotalOku: number;
  revenue: MuniExecRow[];
  expenditure: MuniExecRow[];
  sourceTitle: string;
  sourceUrl: string;
  originUrl: string;
  sourceLocalUrl: string;
  evidence: { title: string; type: string; url: string; localUrl: string; source: string; thumb: string }[];
}

export interface MuniBudget {
  amended?: true;
  muniCode: string;
  muniName: string;
  prefName: string;
  /** 都道府県エンティティ（県全体）か。市町村比較・主な事業は出さない */
  isPref: boolean;
  fy: string;
  fyLabel: string;
  population: number;
  populationLabel: string;
  totalOku: number;
  prevTotalOku: number | null;
  yoyLabel: string;
  prevBasis: "当初" | "補正後";
  /** 前年度列に関する資料注記。基準が「当初」でないときの根拠を画面に出す。無ければ空文字 */
  prevNote: string;
  revenue: MuniKanRow[];
  expenditure: MuniKanRow[];
  /** 主な事業（豊川・和泉のみ。他市は空配列） */
  projects: MuniProject[];
  /** 決算＋執行率（山梨県のみ。当初予算とは別年度。他は空配列） */
  execution: MuniExecutionYear[];
  sourceTitle: string;
  sourceUrl: string;
  originUrl: string;
  sourceLocalUrl: string;
  /**
   * 歳入・歳出が別ファイルの分冊形式（revenueFile/expenditureFile）の歳出側のコピー（#257）。
   * sourceLocalUrl は歳入側。1ファイルの資料は null（画面は sourceLocalUrl だけを使う）
   */
  expenditureEvidence: { localUrl: string; originUrl: string; sourceUrl: string } | null;
  pagesLabel: string;
  evidence: { title: string; type: string; url: string; localUrl: string; source: string; thumb: string }[];
}

/**
 * 団体コード → 当初予算の索引。**本体は載せない**（#216）。
 *
 * ⚠⚠ **予算の中身をここに焼き込まないこと**。全エンティティ・全年度を TS モジュールで持つと
 * バンドルが 6.8MB になり、**ビルドのほぼ全部がその解析時間**になる（実測: 6.8MB で
 * Compiled in 3.2min、重複込みの 8.9MB では 6.0min。**サイズに対して超線形に効く**）。
 * 本体は public/munibudgets/《団体コード》.json から useMuniBudgets が実行時に取る
 * （decision 階層の県シャードと同じ作法）。
 *
 * ここに置いてよいのは**サーバ側で同期的に要るものだけ** — サイトマップ（sitemap.ts）と
 * URL 解決（routing.ts）はビルド時に全団体の名前を引くので、フェッチでは間に合わない。
 */
export interface MuniBudgetIndexEntry {
  muniName: string;
  prefName: string;
  /** 都道府県エンティティ（県全体）か */
  isPref: boolean;
  /** 収録年度（新しい順）。年度ドロップダウンはこれで作る */
  fys: string[];
  /** いずれかの年度に主な事業があるか（トップの「収録の深さ」の段割り用） */
  hasProjects: boolean;
}

export const MUNI_BUDGET_INDEX: Record<string, MuniBudgetIndexEntry> = {
  "100005": {
    "muniName": "群馬県",
    "prefName": "群馬県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "102016": {
    "muniName": "前橋市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "102024": {
    "muniName": "高崎市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2",
      "H30",
      "H29",
      "H26",
      "H25",
      "H23",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "102032": {
    "muniName": "桐生市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "102041": {
    "muniName": "伊勢崎市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H29",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23"
    ],
    "hasProjects": false
  },
  "102059": {
    "muniName": "太田市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "102067": {
    "muniName": "沼田市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "102075": {
    "muniName": "館林市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "102091": {
    "muniName": "藤岡市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "102105": {
    "muniName": "富岡市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R2"
    ],
    "hasProjects": false
  },
  "102113": {
    "muniName": "安中市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "102121": {
    "muniName": "みどり市",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "103454": {
    "muniName": "吉岡町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "103829": {
    "muniName": "下仁田町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "103845": {
    "muniName": "甘楽町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "104213": {
    "muniName": "中之条町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "104248": {
    "muniName": "長野原町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "104434": {
    "muniName": "片品村",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "104485": {
    "muniName": "昭和村",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "104493": {
    "muniName": "みなかみ町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "105210": {
    "muniName": "板倉町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "105228": {
    "muniName": "明和町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "105244": {
    "muniName": "大泉町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "105252": {
    "muniName": "邑楽町",
    "prefName": "群馬県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "110001": {
    "muniName": "埼玉県",
    "prefName": "埼玉県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "111007": {
    "muniName": "さいたま市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "112011": {
    "muniName": "川越市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112020": {
    "muniName": "熊谷市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23"
    ],
    "hasProjects": false
  },
  "112038": {
    "muniName": "川口市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "112062": {
    "muniName": "行田市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112071": {
    "muniName": "秩父市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112089": {
    "muniName": "所沢市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "112097": {
    "muniName": "飯能市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "112101": {
    "muniName": "加須市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112119": {
    "muniName": "本庄市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112127": {
    "muniName": "東松山市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "112143": {
    "muniName": "春日部市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R6"
    ],
    "hasProjects": false
  },
  "112151": {
    "muniName": "狭山市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26"
    ],
    "hasProjects": false
  },
  "112160": {
    "muniName": "羽生市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112178": {
    "muniName": "鴻巣市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "112194": {
    "muniName": "上尾市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112216": {
    "muniName": "草加市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "112224": {
    "muniName": "越谷市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "112232": {
    "muniName": "蕨市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112241": {
    "muniName": "戸田市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "112259": {
    "muniName": "入間市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26"
    ],
    "hasProjects": false
  },
  "112275": {
    "muniName": "朝霞市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26"
    ],
    "hasProjects": false
  },
  "112283": {
    "muniName": "志木市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112291": {
    "muniName": "和光市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112305": {
    "muniName": "新座市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "112313": {
    "muniName": "桶川市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112321": {
    "muniName": "久喜市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "112330": {
    "muniName": "北本市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "112348": {
    "muniName": "八潮市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112356": {
    "muniName": "富士見市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112372": {
    "muniName": "三郷市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "112381": {
    "muniName": "蓮田市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112399": {
    "muniName": "坂戸市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112402": {
    "muniName": "幸手市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "112411": {
    "muniName": "鶴ケ島市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "112429": {
    "muniName": "日高市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112437": {
    "muniName": "吉川市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "112453": {
    "muniName": "ふじみ野市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "112461": {
    "muniName": "白岡市",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113018": {
    "muniName": "伊奈町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "113247": {
    "muniName": "三芳町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113263": {
    "muniName": "毛呂山町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113417": {
    "muniName": "滑川町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "113425": {
    "muniName": "嵐山町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113433": {
    "muniName": "小川町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113468": {
    "muniName": "川島町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113476": {
    "muniName": "吉見町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R5"
    ],
    "hasProjects": false
  },
  "113484": {
    "muniName": "鳩山町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "113492": {
    "muniName": "ときがわ町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "113611": {
    "muniName": "横瀬町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113620": {
    "muniName": "皆野町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "113638": {
    "muniName": "長瀞町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113654": {
    "muniName": "小鹿野町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113697": {
    "muniName": "東秩父村",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "113816": {
    "muniName": "美里町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "113832": {
    "muniName": "神川町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "113859": {
    "muniName": "上里町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "114081": {
    "muniName": "寄居町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "114421": {
    "muniName": "宮代町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "114642": {
    "muniName": "杉戸町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "114651": {
    "muniName": "松伏町",
    "prefName": "埼玉県",
    "isPref": false,
    "fys": [
      "R5"
    ],
    "hasProjects": false
  },
  "120006": {
    "muniName": "千葉県",
    "prefName": "千葉県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "121002": {
    "muniName": "千葉市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R4"
    ],
    "hasProjects": false
  },
  "122025": {
    "muniName": "銚子市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122033": {
    "muniName": "市川市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "122041": {
    "muniName": "船橋市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1"
    ],
    "hasProjects": false
  },
  "122050": {
    "muniName": "館山市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122068": {
    "muniName": "木更津市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "122076": {
    "muniName": "松戸市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "122084": {
    "muniName": "野田市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "122106": {
    "muniName": "茂原市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122114": {
    "muniName": "成田市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H20"
    ],
    "hasProjects": false
  },
  "122122": {
    "muniName": "佐倉市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H23",
      "H21",
      "H20",
      "H19"
    ],
    "hasProjects": false
  },
  "122131": {
    "muniName": "東金市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122157": {
    "muniName": "旭市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122165": {
    "muniName": "習志野市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27"
    ],
    "hasProjects": false
  },
  "122173": {
    "muniName": "柏市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122181": {
    "muniName": "勝浦市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122190": {
    "muniName": "市原市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "122203": {
    "muniName": "流山市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21",
      "H20"
    ],
    "hasProjects": false
  },
  "122211": {
    "muniName": "八千代市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21",
      "H18"
    ],
    "hasProjects": false
  },
  "122220": {
    "muniName": "我孫子市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "122238": {
    "muniName": "鴨川市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122246": {
    "muniName": "鎌ケ谷市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122254": {
    "muniName": "君津市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122262": {
    "muniName": "富津市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122271": {
    "muniName": "浦安市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "122289": {
    "muniName": "四街道市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122297": {
    "muniName": "袖ケ浦市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122301": {
    "muniName": "八街市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122319": {
    "muniName": "印西市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122327": {
    "muniName": "白井市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122335": {
    "muniName": "富里市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122343": {
    "muniName": "南房総市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122351": {
    "muniName": "匝瑳市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122360": {
    "muniName": "香取市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122378": {
    "muniName": "山武市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122386": {
    "muniName": "いすみ市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "122394": {
    "muniName": "大網白里市",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "123226": {
    "muniName": "酒々井町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "123293": {
    "muniName": "栄町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "123421": {
    "muniName": "神崎町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "123471": {
    "muniName": "多古町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "123498": {
    "muniName": "東庄町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124036": {
    "muniName": "九十九里町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124095": {
    "muniName": "芝山町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124109": {
    "muniName": "横芝光町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124214": {
    "muniName": "一宮町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "124222": {
    "muniName": "睦沢町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R4"
    ],
    "hasProjects": false
  },
  "124231": {
    "muniName": "長生村",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124249": {
    "muniName": "白子町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124265": {
    "muniName": "長柄町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "124273": {
    "muniName": "長南町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124419": {
    "muniName": "大多喜町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124435": {
    "muniName": "御宿町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "124630": {
    "muniName": "鋸南町",
    "prefName": "千葉県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "130001": {
    "muniName": "東京都",
    "prefName": "東京都",
    "isPref": true,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "131016": {
    "muniName": "千代田区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "131024": {
    "muniName": "中央区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "131032": {
    "muniName": "港区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H28",
      "H27",
      "H26",
      "H25",
      "H23",
      "H22",
      "H21",
      "H20",
      "H19"
    ],
    "hasProjects": true
  },
  "131041": {
    "muniName": "新宿区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21",
      "H20",
      "H19",
      "H18",
      "H17",
      "H16",
      "H15",
      "H14",
      "H13"
    ],
    "hasProjects": true
  },
  "131059": {
    "muniName": "文京区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H24",
      "H23",
      "H22",
      "H21",
      "H20",
      "H19",
      "H18",
      "H17",
      "H16"
    ],
    "hasProjects": false
  },
  "131067": {
    "muniName": "台東区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27"
    ],
    "hasProjects": false
  },
  "131075": {
    "muniName": "墨田区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21",
      "H20",
      "H19",
      "H18",
      "H17"
    ],
    "hasProjects": false
  },
  "131083": {
    "muniName": "江東区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "131091": {
    "muniName": "品川区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "131105": {
    "muniName": "目黒区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "131113": {
    "muniName": "大田区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21",
      "H20"
    ],
    "hasProjects": false
  },
  "131121": {
    "muniName": "世田谷区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "131130": {
    "muniName": "渋谷区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "131148": {
    "muniName": "中野区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "131156": {
    "muniName": "杉並区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "131164": {
    "muniName": "豊島区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "131172": {
    "muniName": "北区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H24"
    ],
    "hasProjects": true
  },
  "131181": {
    "muniName": "荒川区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "131199": {
    "muniName": "板橋区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "131202": {
    "muniName": "練馬区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23"
    ],
    "hasProjects": false
  },
  "131211": {
    "muniName": "足立区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "131229": {
    "muniName": "葛飾区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "131237": {
    "muniName": "江戸川区",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27"
    ],
    "hasProjects": false
  },
  "132012": {
    "muniName": "八王子市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132021": {
    "muniName": "立川市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "132039": {
    "muniName": "武蔵野市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "132047": {
    "muniName": "三鷹市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26"
    ],
    "hasProjects": false
  },
  "132055": {
    "muniName": "青梅市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132063": {
    "muniName": "府中市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22"
    ],
    "hasProjects": false
  },
  "132071": {
    "muniName": "昭島市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132080": {
    "muniName": "調布市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "132098": {
    "muniName": "町田市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "132101": {
    "muniName": "小金井市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132110": {
    "muniName": "小平市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R4",
      "R3",
      "R2",
      "R1"
    ],
    "hasProjects": false
  },
  "132128": {
    "muniName": "日野市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21",
      "H20",
      "H19",
      "H18",
      "H17",
      "H16"
    ],
    "hasProjects": false
  },
  "132136": {
    "muniName": "東村山市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "132152": {
    "muniName": "国立市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132187": {
    "muniName": "福生市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132195": {
    "muniName": "狛江市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132209": {
    "muniName": "東大和市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "132217": {
    "muniName": "清瀬市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "132225": {
    "muniName": "東久留米市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "132233": {
    "muniName": "武蔵村山市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132241": {
    "muniName": "多摩市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "132250": {
    "muniName": "稲城市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132276": {
    "muniName": "羽村市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132284": {
    "muniName": "あきる野市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "132292": {
    "muniName": "西東京市",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "133035": {
    "muniName": "瑞穂町",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "133051": {
    "muniName": "日の出町",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "133078": {
    "muniName": "檜原村",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "133086": {
    "muniName": "奥多摩町",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "133612": {
    "muniName": "大島町",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "133621": {
    "muniName": "利島村",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "133647": {
    "muniName": "神津島村",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "134015": {
    "muniName": "八丈町",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "134210": {
    "muniName": "小笠原村",
    "prefName": "東京都",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "140007": {
    "muniName": "神奈川県",
    "prefName": "神奈川県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "141003": {
    "muniName": "横浜市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": true
  },
  "141305": {
    "muniName": "川崎市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "141500": {
    "muniName": "相模原市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": true
  },
  "142018": {
    "muniName": "横須賀市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "142034": {
    "muniName": "平塚市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "142042": {
    "muniName": "鎌倉市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "142051": {
    "muniName": "藤沢市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "142069": {
    "muniName": "小田原市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "142077": {
    "muniName": "茅ヶ崎市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H24",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "142085": {
    "muniName": "逗子市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "142107": {
    "muniName": "三浦市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "142115": {
    "muniName": "秦野市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "142123": {
    "muniName": "厚木市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "142131": {
    "muniName": "大和市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "142140": {
    "muniName": "伊勢原市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "142158": {
    "muniName": "海老名市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "142166": {
    "muniName": "座間市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "142174": {
    "muniName": "南足柄市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "142182": {
    "muniName": "綾瀬市",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4"
    ],
    "hasProjects": false
  },
  "143014": {
    "muniName": "葉山町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "143219": {
    "muniName": "寒川町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "143413": {
    "muniName": "大磯町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "143421": {
    "muniName": "二宮町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "143618": {
    "muniName": "中井町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "143626": {
    "muniName": "大井町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "143634": {
    "muniName": "松田町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "143642": {
    "muniName": "山北町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "143669": {
    "muniName": "開成町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "143821": {
    "muniName": "箱根町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "143839": {
    "muniName": "真鶴町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "143847": {
    "muniName": "湯河原町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "144011": {
    "muniName": "愛川町",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "144029": {
    "muniName": "清川村",
    "prefName": "神奈川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "150002": {
    "muniName": "新潟県",
    "prefName": "新潟県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "151009": {
    "muniName": "新潟市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "152021": {
    "muniName": "長岡市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152048": {
    "muniName": "三条市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152056": {
    "muniName": "柏崎市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152064": {
    "muniName": "新発田市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152081": {
    "muniName": "小千谷市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152099": {
    "muniName": "加茂市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "152102": {
    "muniName": "十日町市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152111": {
    "muniName": "見附市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152129": {
    "muniName": "村上市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152137": {
    "muniName": "燕市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152161": {
    "muniName": "糸魚川市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152170": {
    "muniName": "妙高市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "152188": {
    "muniName": "五泉市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152226": {
    "muniName": "上越市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H28",
      "H27"
    ],
    "hasProjects": false
  },
  "152234": {
    "muniName": "阿賀野市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152242": {
    "muniName": "佐渡市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "152251": {
    "muniName": "魚沼市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "152269": {
    "muniName": "南魚沼市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "152277": {
    "muniName": "胎内市",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R4"
    ],
    "hasProjects": false
  },
  "153079": {
    "muniName": "聖籠町",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "153427": {
    "muniName": "弥彦村",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "153613": {
    "muniName": "田上町",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "154059": {
    "muniName": "出雲崎町",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "154610": {
    "muniName": "湯沢町",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "154822": {
    "muniName": "津南町",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "155047": {
    "muniName": "刈羽村",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "155861": {
    "muniName": "粟島浦村",
    "prefName": "新潟県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "160008": {
    "muniName": "富山県",
    "prefName": "富山県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "162019": {
    "muniName": "富山市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27"
    ],
    "hasProjects": false
  },
  "162027": {
    "muniName": "高岡市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "162043": {
    "muniName": "魚津市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "162051": {
    "muniName": "氷見市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "162060": {
    "muniName": "滑川市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "162078": {
    "muniName": "黒部市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "162086": {
    "muniName": "砺波市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "162094": {
    "muniName": "小矢部市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "162108": {
    "muniName": "南砺市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "162116": {
    "muniName": "射水市",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "163210": {
    "muniName": "舟橋村",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "163228": {
    "muniName": "上市町",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "163236": {
    "muniName": "立山町",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "163422": {
    "muniName": "入善町",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "163431": {
    "muniName": "朝日町",
    "prefName": "富山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "170003": {
    "muniName": "石川県",
    "prefName": "石川県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "172014": {
    "muniName": "金沢市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "172022": {
    "muniName": "七尾市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "172031": {
    "muniName": "小松市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "172049": {
    "muniName": "輪島市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "172057": {
    "muniName": "珠洲市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "172065": {
    "muniName": "加賀市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "172073": {
    "muniName": "羽咋市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "172090": {
    "muniName": "かほく市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "172103": {
    "muniName": "白山市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "172111": {
    "muniName": "能美市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "172120": {
    "muniName": "野々市市",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "173657": {
    "muniName": "内灘町",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "173860": {
    "muniName": "宝達志水町",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "174637": {
    "muniName": "能登町",
    "prefName": "石川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "180009": {
    "muniName": "福井県",
    "prefName": "福井県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "182010": {
    "muniName": "福井市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "182028": {
    "muniName": "敦賀市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "182044": {
    "muniName": "小浜市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "182052": {
    "muniName": "大野市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "182061": {
    "muniName": "勝山市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "182079": {
    "muniName": "鯖江市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "182087": {
    "muniName": "あわら市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "182095": {
    "muniName": "越前市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "182109": {
    "muniName": "坂井市",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "184233": {
    "muniName": "越前町",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "184420": {
    "muniName": "美浜町",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "184811": {
    "muniName": "高浜町",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "184837": {
    "muniName": "おおい町",
    "prefName": "福井県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "190004": {
    "muniName": "山梨県",
    "prefName": "山梨県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": true
  },
  "192023": {
    "muniName": "富士吉田市",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": true
  },
  "192040": {
    "muniName": "都留市",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "192066": {
    "muniName": "大月市",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "192082": {
    "muniName": "南アルプス市",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "192091": {
    "muniName": "北杜市",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "192112": {
    "muniName": "笛吹市",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": true
  },
  "192139": {
    "muniName": "甲州市",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "193461": {
    "muniName": "市川三郷町",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "193658": {
    "muniName": "身延町",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "193844": {
    "muniName": "昭和町",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "194239": {
    "muniName": "西桂町",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "194301": {
    "muniName": "富士河口湖町",
    "prefName": "山梨県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "200000": {
    "muniName": "長野県",
    "prefName": "長野県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "202011": {
    "muniName": "長野市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "202029": {
    "muniName": "松本市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "202037": {
    "muniName": "上田市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202045": {
    "muniName": "岡谷市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202053": {
    "muniName": "飯田市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202061": {
    "muniName": "諏訪市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "202070": {
    "muniName": "須坂市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202088": {
    "muniName": "小諸市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202096": {
    "muniName": "伊那市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202100": {
    "muniName": "駒ケ根市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202118": {
    "muniName": "中野市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202126": {
    "muniName": "大町市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202134": {
    "muniName": "飯山市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "202142": {
    "muniName": "茅野市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "202151": {
    "muniName": "塩尻市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202177": {
    "muniName": "佐久市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "202185": {
    "muniName": "千曲市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "202193": {
    "muniName": "東御市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "202207": {
    "muniName": "安曇野市",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203033": {
    "muniName": "小海町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R3"
    ],
    "hasProjects": false
  },
  "203076": {
    "muniName": "北相木村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R2"
    ],
    "hasProjects": false
  },
  "203092": {
    "muniName": "佐久穂町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203211": {
    "muniName": "軽井沢町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "203238": {
    "muniName": "御代田町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203505": {
    "muniName": "長和町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203611": {
    "muniName": "下諏訪町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "203629": {
    "muniName": "富士見町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203637": {
    "muniName": "原村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203823": {
    "muniName": "辰野町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203831": {
    "muniName": "箕輪町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203840": {
    "muniName": "飯島町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203858": {
    "muniName": "南箕輪村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "203866": {
    "muniName": "中川村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "203882": {
    "muniName": "宮田村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "204021": {
    "muniName": "松川町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "204030": {
    "muniName": "高森町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "204137": {
    "muniName": "天龍村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R4"
    ],
    "hasProjects": false
  },
  "204145": {
    "muniName": "泰阜村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "204153": {
    "muniName": "喬木村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "204161": {
    "muniName": "豊丘村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "204234": {
    "muniName": "南木曽町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "204251": {
    "muniName": "木祖村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "204293": {
    "muniName": "王滝村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "204307": {
    "muniName": "大桑村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "204323": {
    "muniName": "木曽町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "204510": {
    "muniName": "朝日村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R2"
    ],
    "hasProjects": false
  },
  "204528": {
    "muniName": "筑北村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "204811": {
    "muniName": "池田町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "204820": {
    "muniName": "松川村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "204854": {
    "muniName": "白馬村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "205214": {
    "muniName": "坂城町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "205419": {
    "muniName": "小布施町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "205435": {
    "muniName": "高山村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "205834": {
    "muniName": "信濃町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "205907": {
    "muniName": "飯綱町",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "206024": {
    "muniName": "栄村",
    "prefName": "長野県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "210005": {
    "muniName": "岐阜県",
    "prefName": "岐阜県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "212016": {
    "muniName": "岐阜市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "212024": {
    "muniName": "大垣市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H24",
      "H23"
    ],
    "hasProjects": false
  },
  "212032": {
    "muniName": "高山市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212041": {
    "muniName": "多治見市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212059": {
    "muniName": "関市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212067": {
    "muniName": "中津川市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212075": {
    "muniName": "美濃市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212083": {
    "muniName": "瑞浪市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212091": {
    "muniName": "羽島市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212105": {
    "muniName": "恵那市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212121": {
    "muniName": "土岐市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212130": {
    "muniName": "各務原市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "212148": {
    "muniName": "可児市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212156": {
    "muniName": "山県市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212164": {
    "muniName": "瑞穂市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212172": {
    "muniName": "飛騨市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212181": {
    "muniName": "本巣市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "212202": {
    "muniName": "下呂市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "212211": {
    "muniName": "海津市",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "213021": {
    "muniName": "岐南町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "213411": {
    "muniName": "養老町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "213616": {
    "muniName": "垂井町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "213811": {
    "muniName": "神戸町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "213829": {
    "muniName": "輪之内町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "213837": {
    "muniName": "安八町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "214019": {
    "muniName": "揖斐川町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "214035": {
    "muniName": "大野町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "215015": {
    "muniName": "坂祝町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "215023": {
    "muniName": "富加町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "215031": {
    "muniName": "川辺町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "215040": {
    "muniName": "七宗町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "215058": {
    "muniName": "八百津町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "215066": {
    "muniName": "白川町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "215210": {
    "muniName": "御嵩町",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R8",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "216046": {
    "muniName": "白川村",
    "prefName": "岐阜県",
    "isPref": false,
    "fys": [
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "220001": {
    "muniName": "静岡県",
    "prefName": "静岡県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "221007": {
    "muniName": "静岡市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "221309": {
    "muniName": "浜松市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": true
  },
  "222038": {
    "muniName": "沼津市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "222054": {
    "muniName": "熱海市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "222062": {
    "muniName": "三島市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "222071": {
    "muniName": "富士宮市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "222089": {
    "muniName": "伊東市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "222097": {
    "muniName": "島田市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "222101": {
    "muniName": "富士市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "222119": {
    "muniName": "磐田市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26"
    ],
    "hasProjects": false
  },
  "222127": {
    "muniName": "焼津市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "222135": {
    "muniName": "掛川市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "222143": {
    "muniName": "藤枝市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "H30"
    ],
    "hasProjects": false
  },
  "222151": {
    "muniName": "御殿場市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "222160": {
    "muniName": "袋井市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "222208": {
    "muniName": "裾野市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "222216": {
    "muniName": "湖西市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "222224": {
    "muniName": "伊豆市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "222232": {
    "muniName": "御前崎市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "222241": {
    "muniName": "菊川市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "222259": {
    "muniName": "伊豆の国市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "222267": {
    "muniName": "牧之原市",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "223026": {
    "muniName": "河津町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "223042": {
    "muniName": "南伊豆町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "223255": {
    "muniName": "函南町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "223417": {
    "muniName": "清水町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "223425": {
    "muniName": "長泉町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "223441": {
    "muniName": "小山町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "224243": {
    "muniName": "吉田町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "224294": {
    "muniName": "川根本町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "224618": {
    "muniName": "森町",
    "prefName": "静岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "230006": {
    "muniName": "愛知県",
    "prefName": "愛知県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "231002": {
    "muniName": "名古屋市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232017": {
    "muniName": "豊橋市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "232025": {
    "muniName": "岡崎市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "232033": {
    "muniName": "一宮市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "232041": {
    "muniName": "瀬戸市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232050": {
    "muniName": "半田市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "232068": {
    "muniName": "春日井市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "232076": {
    "muniName": "豊川市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": true
  },
  "232084": {
    "muniName": "津島市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232092": {
    "muniName": "碧南市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232106": {
    "muniName": "刈谷市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "232114": {
    "muniName": "豊田市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "232122": {
    "muniName": "安城市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "232131": {
    "muniName": "西尾市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "232149": {
    "muniName": "蒲郡市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232157": {
    "muniName": "犬山市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232165": {
    "muniName": "常滑市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "232173": {
    "muniName": "江南市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232190": {
    "muniName": "小牧市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "232203": {
    "muniName": "稲沢市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "232211": {
    "muniName": "新城市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232220": {
    "muniName": "東海市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232238": {
    "muniName": "大府市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232246": {
    "muniName": "知多市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232254": {
    "muniName": "知立市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232262": {
    "muniName": "尾張旭市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232271": {
    "muniName": "高浜市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232289": {
    "muniName": "岩倉市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "232297": {
    "muniName": "豊明市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232301": {
    "muniName": "日進市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232319": {
    "muniName": "田原市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232327": {
    "muniName": "愛西市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232335": {
    "muniName": "清須市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "232343": {
    "muniName": "北名古屋市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232351": {
    "muniName": "弥富市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "232360": {
    "muniName": "みよし市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232378": {
    "muniName": "あま市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "232386": {
    "muniName": "長久手市",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "233021": {
    "muniName": "東郷町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "233617": {
    "muniName": "大口町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "233625": {
    "muniName": "扶桑町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "234249": {
    "muniName": "大治町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "234257": {
    "muniName": "蟹江町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "234419": {
    "muniName": "阿久比町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "234427": {
    "muniName": "東浦町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "234451": {
    "muniName": "南知多町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "234460": {
    "muniName": "美浜町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "234478": {
    "muniName": "武豊町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "235016": {
    "muniName": "幸田町",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "235636": {
    "muniName": "豊根村",
    "prefName": "愛知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "240001": {
    "muniName": "三重県",
    "prefName": "三重県",
    "isPref": true,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "242012": {
    "muniName": "津市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "242021": {
    "muniName": "四日市市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242039": {
    "muniName": "伊勢市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242047": {
    "muniName": "松阪市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H30",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "242055": {
    "muniName": "桑名市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "242071": {
    "muniName": "鈴鹿市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "242080": {
    "muniName": "名張市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R2"
    ],
    "hasProjects": false
  },
  "242098": {
    "muniName": "尾鷲市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242101": {
    "muniName": "亀山市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242110": {
    "muniName": "鳥羽市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242128": {
    "muniName": "熊野市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242144": {
    "muniName": "いなべ市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242152": {
    "muniName": "志摩市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "242161": {
    "muniName": "伊賀市",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "243248": {
    "muniName": "東員町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "243418": {
    "muniName": "菰野町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "243434": {
    "muniName": "朝日町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "243442": {
    "muniName": "川越町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "244414": {
    "muniName": "多気町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "244422": {
    "muniName": "明和町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "244431": {
    "muniName": "大台町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "244619": {
    "muniName": "玉城町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "244708": {
    "muniName": "度会町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "244724": {
    "muniName": "南伊勢町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "245623": {
    "muniName": "紀宝町",
    "prefName": "三重県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "250007": {
    "muniName": "滋賀県",
    "prefName": "滋賀県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "252018": {
    "muniName": "大津市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "252026": {
    "muniName": "彦根市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "252034": {
    "muniName": "長浜市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "252042": {
    "muniName": "近江八幡市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "252069": {
    "muniName": "草津市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H25"
    ],
    "hasProjects": false
  },
  "252077": {
    "muniName": "守山市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "252085": {
    "muniName": "栗東市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "252093": {
    "muniName": "甲賀市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "252115": {
    "muniName": "湖南市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "252123": {
    "muniName": "高島市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "252131": {
    "muniName": "東近江市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "252140": {
    "muniName": "米原市",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "253839": {
    "muniName": "日野町",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "253847": {
    "muniName": "竜王町",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "254258": {
    "muniName": "愛荘町",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "254428": {
    "muniName": "甲良町",
    "prefName": "滋賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "260002": {
    "muniName": "京都府",
    "prefName": "京都府",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "261009": {
    "muniName": "京都市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262013": {
    "muniName": "福知山市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "262021": {
    "muniName": "舞鶴市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "262030": {
    "muniName": "綾部市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262056": {
    "muniName": "宮津市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262064": {
    "muniName": "亀岡市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262072": {
    "muniName": "城陽市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262081": {
    "muniName": "向日市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262099": {
    "muniName": "長岡京市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262102": {
    "muniName": "八幡市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262111": {
    "muniName": "京田辺市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262129": {
    "muniName": "京丹後市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262137": {
    "muniName": "南丹市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "262145": {
    "muniName": "木津川市",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "263036": {
    "muniName": "大山崎町",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "263435": {
    "muniName": "井手町",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "263443": {
    "muniName": "宇治田原町",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "263664": {
    "muniName": "精華町",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "263672": {
    "muniName": "南山城村",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "264075": {
    "muniName": "京丹波町",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "264636": {
    "muniName": "伊根町",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "264652": {
    "muniName": "与謝野町",
    "prefName": "京都府",
    "isPref": false,
    "fys": [
      "R8",
      "R2"
    ],
    "hasProjects": false
  },
  "270008": {
    "muniName": "大阪府",
    "prefName": "大阪府",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "271004": {
    "muniName": "大阪市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "271403": {
    "muniName": "堺市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272027": {
    "muniName": "岸和田市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26"
    ],
    "hasProjects": false
  },
  "272035": {
    "muniName": "豊中市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R1",
      "H30"
    ],
    "hasProjects": false
  },
  "272043": {
    "muniName": "池田市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272051": {
    "muniName": "吹田市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "272060": {
    "muniName": "泉大津市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272078": {
    "muniName": "高槻市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "272086": {
    "muniName": "貝塚市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272094": {
    "muniName": "守口市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "272108": {
    "muniName": "枚方市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5"
    ],
    "hasProjects": false
  },
  "272124": {
    "muniName": "八尾市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "272132": {
    "muniName": "泉佐野市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272141": {
    "muniName": "富田林市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272167": {
    "muniName": "河内長野市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272175": {
    "muniName": "松原市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "272183": {
    "muniName": "大東市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "272191": {
    "muniName": "和泉市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": true
  },
  "272205": {
    "muniName": "箕面市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "272213": {
    "muniName": "柏原市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272221": {
    "muniName": "羽曳野市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272230": {
    "muniName": "門真市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272248": {
    "muniName": "摂津市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272256": {
    "muniName": "高石市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272264": {
    "muniName": "藤井寺市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272272": {
    "muniName": "東大阪市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "272281": {
    "muniName": "泉南市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272299": {
    "muniName": "四條畷市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R3"
    ],
    "hasProjects": false
  },
  "272302": {
    "muniName": "交野市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272311": {
    "muniName": "大阪狭山市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "272329": {
    "muniName": "阪南市",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "273015": {
    "muniName": "島本町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "273228": {
    "muniName": "能勢町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R3"
    ],
    "hasProjects": false
  },
  "273414": {
    "muniName": "忠岡町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "273619": {
    "muniName": "熊取町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "273627": {
    "muniName": "田尻町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "273660": {
    "muniName": "岬町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "273813": {
    "muniName": "太子町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "273821": {
    "muniName": "河南町",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "273830": {
    "muniName": "千早赤阪村",
    "prefName": "大阪府",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "281000": {
    "muniName": "神戸市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "282014": {
    "muniName": "姫路市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "282022": {
    "muniName": "尼崎市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "282031": {
    "muniName": "明石市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282049": {
    "muniName": "西宮市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "282057": {
    "muniName": "洲本市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282065": {
    "muniName": "芦屋市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R2"
    ],
    "hasProjects": false
  },
  "282073": {
    "muniName": "伊丹市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "282081": {
    "muniName": "相生市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "282090": {
    "muniName": "豊岡市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282103": {
    "muniName": "加古川市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282120": {
    "muniName": "赤穂市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282138": {
    "muniName": "西脇市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282146": {
    "muniName": "宝塚市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "H25",
      "H24",
      "H23",
      "H22",
      "H19",
      "H18",
      "H17"
    ],
    "hasProjects": false
  },
  "282154": {
    "muniName": "三木市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282162": {
    "muniName": "高砂市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282171": {
    "muniName": "川西市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "282189": {
    "muniName": "小野市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282197": {
    "muniName": "三田市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282201": {
    "muniName": "加西市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282219": {
    "muniName": "丹波篠山市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282227": {
    "muniName": "養父市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282235": {
    "muniName": "丹波市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282243": {
    "muniName": "南あわじ市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282251": {
    "muniName": "朝来市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282260": {
    "muniName": "淡路市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282278": {
    "muniName": "宍粟市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "282286": {
    "muniName": "加東市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "282294": {
    "muniName": "たつの市",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "283011": {
    "muniName": "猪名川町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "283657": {
    "muniName": "多可町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "283819": {
    "muniName": "稲美町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "283827": {
    "muniName": "播磨町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "284432": {
    "muniName": "福崎町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "284467": {
    "muniName": "神河町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "284645": {
    "muniName": "太子町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "284815": {
    "muniName": "上郡町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "285854": {
    "muniName": "香美町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "285862": {
    "muniName": "新温泉町",
    "prefName": "兵庫県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R2"
    ],
    "hasProjects": false
  },
  "290009": {
    "muniName": "奈良県",
    "prefName": "奈良県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "292010": {
    "muniName": "奈良市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "292028": {
    "muniName": "大和高田市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "292036": {
    "muniName": "大和郡山市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "292044": {
    "muniName": "天理市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "292052": {
    "muniName": "橿原市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "292061": {
    "muniName": "桜井市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "292079": {
    "muniName": "五條市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "292087": {
    "muniName": "御所市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "292095": {
    "muniName": "生駒市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "292109": {
    "muniName": "香芝市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R6",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "292117": {
    "muniName": "葛城市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "292125": {
    "muniName": "宇陀市",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "293229": {
    "muniName": "山添村",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "293423": {
    "muniName": "平群町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "293431": {
    "muniName": "三郷町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "293458": {
    "muniName": "安堵町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "293628": {
    "muniName": "三宅町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "293636": {
    "muniName": "田原本町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "293865": {
    "muniName": "御杖村",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "294012": {
    "muniName": "高取町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "294250": {
    "muniName": "王寺町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "294268": {
    "muniName": "広陵町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "294276": {
    "muniName": "河合町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "294411": {
    "muniName": "吉野町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "294438": {
    "muniName": "下市町",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R7"
    ],
    "hasProjects": false
  },
  "294446": {
    "muniName": "黒滝村",
    "prefName": "奈良県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "300004": {
    "muniName": "和歌山県",
    "prefName": "和歌山県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "302015": {
    "muniName": "和歌山市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "302023": {
    "muniName": "海南市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "302031": {
    "muniName": "橋本市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "302040": {
    "muniName": "有田市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "302058": {
    "muniName": "御坊市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "302066": {
    "muniName": "田辺市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "302074": {
    "muniName": "新宮市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "302082": {
    "muniName": "紀の川市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "302091": {
    "muniName": "岩出市",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "303046": {
    "muniName": "紀美野町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "303411": {
    "muniName": "かつらぎ町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "303437": {
    "muniName": "九度山町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "303445": {
    "muniName": "高野町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "303666": {
    "muniName": "有田川町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "303828": {
    "muniName": "日高町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "303836": {
    "muniName": "由良町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "303909": {
    "muniName": "印南町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "303917": {
    "muniName": "みなべ町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "303925": {
    "muniName": "日高川町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "304018": {
    "muniName": "白浜町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "304042": {
    "muniName": "上富田町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "304212": {
    "muniName": "那智勝浦町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "304280": {
    "muniName": "串本町",
    "prefName": "和歌山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "310000": {
    "muniName": "鳥取県",
    "prefName": "鳥取県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "312029": {
    "muniName": "米子市",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22"
    ],
    "hasProjects": false
  },
  "312037": {
    "muniName": "倉吉市",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "312045": {
    "muniName": "境港市",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "313645": {
    "muniName": "三朝町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "313700": {
    "muniName": "湯梨浜町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "313718": {
    "muniName": "琴浦町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "313726": {
    "muniName": "北栄町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "313840": {
    "muniName": "日吉津村",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "313866": {
    "muniName": "大山町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "313891": {
    "muniName": "南部町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R6"
    ],
    "hasProjects": false
  },
  "313904": {
    "muniName": "伯耆町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "314013": {
    "muniName": "日南町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "314021": {
    "muniName": "日野町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "314030": {
    "muniName": "江府町",
    "prefName": "鳥取県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "320005": {
    "muniName": "島根県",
    "prefName": "島根県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "322016": {
    "muniName": "松江市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "322024": {
    "muniName": "浜田市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "322032": {
    "muniName": "出雲市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H24",
      "H23",
      "H18"
    ],
    "hasProjects": false
  },
  "322041": {
    "muniName": "益田市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "322059": {
    "muniName": "大田市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "322067": {
    "muniName": "安来市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "322075": {
    "muniName": "江津市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "322091": {
    "muniName": "雲南市",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "323438": {
    "muniName": "奥出雲町",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "323861": {
    "muniName": "飯南町",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "324418": {
    "muniName": "川本町",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "324485": {
    "muniName": "美郷町",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "325015": {
    "muniName": "津和野町",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "325058": {
    "muniName": "吉賀町",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "325287": {
    "muniName": "隠岐の島町",
    "prefName": "島根県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "330001": {
    "muniName": "岡山県",
    "prefName": "岡山県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "331007": {
    "muniName": "岡山市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "332020": {
    "muniName": "倉敷市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "332038": {
    "muniName": "津山市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "332046": {
    "muniName": "玉野市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "332054": {
    "muniName": "笠岡市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "332071": {
    "muniName": "井原市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "332089": {
    "muniName": "総社市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "332097": {
    "muniName": "高梁市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "332101": {
    "muniName": "新見市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "332119": {
    "muniName": "備前市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "332127": {
    "muniName": "瀬戸内市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "332135": {
    "muniName": "赤磐市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "332143": {
    "muniName": "真庭市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "332151": {
    "muniName": "美作市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "332160": {
    "muniName": "浅口市",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "333468": {
    "muniName": "和気町",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "334235": {
    "muniName": "早島町",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "336238": {
    "muniName": "奈義町",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "336432": {
    "muniName": "西粟倉村",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "336637": {
    "muniName": "久米南町",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "336661": {
    "muniName": "美咲町",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "336815": {
    "muniName": "吉備中央町",
    "prefName": "岡山県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "340006": {
    "muniName": "広島県",
    "prefName": "広島県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "341002": {
    "muniName": "広島市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "342025": {
    "muniName": "呉市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "342033": {
    "muniName": "竹原市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "342041": {
    "muniName": "三原市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "342050": {
    "muniName": "尾道市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "342076": {
    "muniName": "福山市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30"
    ],
    "hasProjects": false
  },
  "342084": {
    "muniName": "府中市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "342092": {
    "muniName": "三次市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "342106": {
    "muniName": "庄原市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "342114": {
    "muniName": "大竹市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4"
    ],
    "hasProjects": false
  },
  "342122": {
    "muniName": "東広島市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "342131": {
    "muniName": "廿日市市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "342149": {
    "muniName": "安芸高田市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "342157": {
    "muniName": "江田島市",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "343021": {
    "muniName": "府中町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "343048": {
    "muniName": "海田町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "343072": {
    "muniName": "熊野町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "343099": {
    "muniName": "坂町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "343684": {
    "muniName": "安芸太田町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "343692": {
    "muniName": "北広島町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "344311": {
    "muniName": "大崎上島町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "345458": {
    "muniName": "神石高原町",
    "prefName": "広島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "350001": {
    "muniName": "山口県",
    "prefName": "山口県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "352012": {
    "muniName": "下関市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "352021": {
    "muniName": "宇部市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "352039": {
    "muniName": "山口市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": true
  },
  "352063": {
    "muniName": "防府市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "352071": {
    "muniName": "下松市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "352080": {
    "muniName": "岩国市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "352101": {
    "muniName": "光市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "352110": {
    "muniName": "長門市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "352128": {
    "muniName": "柳井市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "352136": {
    "muniName": "美祢市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "352152": {
    "muniName": "周南市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "352161": {
    "muniName": "山陽小野田市",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "353051": {
    "muniName": "周防大島町",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "353442": {
    "muniName": "平生町",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "355020": {
    "muniName": "阿武町",
    "prefName": "山口県",
    "isPref": false,
    "fys": [
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "360007": {
    "muniName": "徳島県",
    "prefName": "徳島県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "362018": {
    "muniName": "徳島市",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "362026": {
    "muniName": "鳴門市",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "362034": {
    "muniName": "小松島市",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "362042": {
    "muniName": "阿南市",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "362051": {
    "muniName": "吉野川市",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "362069": {
    "muniName": "阿波市",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R2"
    ],
    "hasProjects": false
  },
  "362077": {
    "muniName": "美馬市",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "363014": {
    "muniName": "勝浦町",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "364029": {
    "muniName": "北島町",
    "prefName": "徳島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "370002": {
    "muniName": "香川県",
    "prefName": "香川県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "372013": {
    "muniName": "高松市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H21"
    ],
    "hasProjects": false
  },
  "372021": {
    "muniName": "丸亀市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "372030": {
    "muniName": "坂出市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "372048": {
    "muniName": "善通寺市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "372056": {
    "muniName": "観音寺市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "372064": {
    "muniName": "さぬき市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "372072": {
    "muniName": "東かがわ市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "372081": {
    "muniName": "三豊市",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "373249": {
    "muniName": "小豆島町",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "373419": {
    "muniName": "三木町",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "373877": {
    "muniName": "綾川町",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "374032": {
    "muniName": "琴平町",
    "prefName": "香川県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "380008": {
    "muniName": "愛媛県",
    "prefName": "愛媛県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "382019": {
    "muniName": "松山市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "382027": {
    "muniName": "今治市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "382035": {
    "muniName": "宇和島市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "382043": {
    "muniName": "八幡浜市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "382060": {
    "muniName": "西条市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "382078": {
    "muniName": "大洲市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "382108": {
    "muniName": "伊予市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "382132": {
    "muniName": "四国中央市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "382141": {
    "muniName": "西予市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "382159": {
    "muniName": "東温市",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "383864": {
    "muniName": "久万高原町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "384011": {
    "muniName": "松前町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "384020": {
    "muniName": "砥部町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "384224": {
    "muniName": "内子町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "384429": {
    "muniName": "伊方町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "384844": {
    "muniName": "松野町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "384887": {
    "muniName": "鬼北町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "385069": {
    "muniName": "愛南町",
    "prefName": "愛媛県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "390003": {
    "muniName": "高知県",
    "prefName": "高知県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "392014": {
    "muniName": "高知市",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R5",
      "R4",
      "R3",
      "H30"
    ],
    "hasProjects": false
  },
  "392031": {
    "muniName": "安芸市",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "392065": {
    "muniName": "須崎市",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "392090": {
    "muniName": "土佐清水市",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "392103": {
    "muniName": "四万十市",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "392111": {
    "muniName": "香南市",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "392120": {
    "muniName": "香美市",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "393037": {
    "muniName": "田野町",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "393070": {
    "muniName": "芸西村",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "393860": {
    "muniName": "いの町",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "394017": {
    "muniName": "中土佐町",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "394122": {
    "muniName": "四万十町",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "394289": {
    "muniName": "黒潮町",
    "prefName": "高知県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "400009": {
    "muniName": "福岡県",
    "prefName": "福岡県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "401005": {
    "muniName": "北九州市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": true
  },
  "401307": {
    "muniName": "福岡市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402028": {
    "muniName": "大牟田市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402036": {
    "muniName": "久留米市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "402044": {
    "muniName": "直方市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "402052": {
    "muniName": "飯塚市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402061": {
    "muniName": "田川市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402079": {
    "muniName": "柳川市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "402109": {
    "muniName": "八女市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402117": {
    "muniName": "筑後市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402125": {
    "muniName": "大川市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R3"
    ],
    "hasProjects": false
  },
  "402133": {
    "muniName": "行橋市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402141": {
    "muniName": "豊前市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402150": {
    "muniName": "中間市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "402168": {
    "muniName": "小郡市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402176": {
    "muniName": "筑紫野市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "402184": {
    "muniName": "春日市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "402206": {
    "muniName": "宗像市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402214": {
    "muniName": "太宰府市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402231": {
    "muniName": "古賀市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402249": {
    "muniName": "福津市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402257": {
    "muniName": "うきは市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402265": {
    "muniName": "宮若市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402273": {
    "muniName": "嘉麻市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402281": {
    "muniName": "朝倉市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402290": {
    "muniName": "みやま市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402303": {
    "muniName": "糸島市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "402311": {
    "muniName": "那珂川市",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "403423": {
    "muniName": "篠栗町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "403431": {
    "muniName": "志免町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "403440": {
    "muniName": "須恵町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "403458": {
    "muniName": "新宮町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "403482": {
    "muniName": "久山町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "403491": {
    "muniName": "粕屋町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "403814": {
    "muniName": "芦屋町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "403822": {
    "muniName": "水巻町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R3"
    ],
    "hasProjects": false
  },
  "403831": {
    "muniName": "岡垣町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "403849": {
    "muniName": "遠賀町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "404012": {
    "muniName": "小竹町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "404021": {
    "muniName": "鞍手町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "404217": {
    "muniName": "桂川町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "404471": {
    "muniName": "筑前町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "405035": {
    "muniName": "大刀洗町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "405221": {
    "muniName": "大木町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "405442": {
    "muniName": "広川町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "406015": {
    "muniName": "香春町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "406023": {
    "muniName": "添田町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "406058": {
    "muniName": "川崎町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "406104": {
    "muniName": "福智町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "406210": {
    "muniName": "苅田町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "406473": {
    "muniName": "築上町",
    "prefName": "福岡県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "410004": {
    "muniName": "佐賀県",
    "prefName": "佐賀県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "412015": {
    "muniName": "佐賀市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R5"
    ],
    "hasProjects": false
  },
  "412023": {
    "muniName": "唐津市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "412031": {
    "muniName": "鳥栖市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "412040": {
    "muniName": "多久市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "412058": {
    "muniName": "伊万里市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "412066": {
    "muniName": "武雄市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "412074": {
    "muniName": "鹿島市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "412082": {
    "muniName": "小城市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "412091": {
    "muniName": "嬉野市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "412104": {
    "muniName": "神埼市",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "413275": {
    "muniName": "吉野ヶ里町",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "413411": {
    "muniName": "基山町",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "413461": {
    "muniName": "みやき町",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "414018": {
    "muniName": "有田町",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "414247": {
    "muniName": "江北町",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "414255": {
    "muniName": "白石町",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "414417": {
    "muniName": "太良町",
    "prefName": "佐賀県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "420000": {
    "muniName": "長崎県",
    "prefName": "長崎県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "422011": {
    "muniName": "長崎市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R2",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "422029": {
    "muniName": "佐世保市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "H25",
      "H23",
      "H21",
      "H20",
      "H19"
    ],
    "hasProjects": false
  },
  "422037": {
    "muniName": "島原市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "422045": {
    "muniName": "諫早市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "422053": {
    "muniName": "大村市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "422070": {
    "muniName": "平戸市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "422088": {
    "muniName": "松浦市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "422096": {
    "muniName": "対馬市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "422100": {
    "muniName": "壱岐市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "422118": {
    "muniName": "五島市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "422126": {
    "muniName": "西海市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "422134": {
    "muniName": "雲仙市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "422142": {
    "muniName": "南島原市",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "423076": {
    "muniName": "長与町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "423084": {
    "muniName": "時津町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "423211": {
    "muniName": "東彼杵町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "423220": {
    "muniName": "川棚町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "423238": {
    "muniName": "波佐見町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "423831": {
    "muniName": "小値賀町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "423912": {
    "muniName": "佐々町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "424111": {
    "muniName": "新上五島町",
    "prefName": "長崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "430005": {
    "muniName": "熊本県",
    "prefName": "熊本県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "431001": {
    "muniName": "熊本市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "432024": {
    "muniName": "八代市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "432032": {
    "muniName": "人吉市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "432059": {
    "muniName": "水俣市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "432067": {
    "muniName": "玉名市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "432083": {
    "muniName": "山鹿市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "432105": {
    "muniName": "菊池市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "432113": {
    "muniName": "宇土市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "432121": {
    "muniName": "上天草市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "432130": {
    "muniName": "宇城市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "432148": {
    "muniName": "阿蘇市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "432156": {
    "muniName": "天草市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "432164": {
    "muniName": "合志市",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "433489": {
    "muniName": "美里町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "433641": {
    "muniName": "玉東町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R6"
    ],
    "hasProjects": false
  },
  "433691": {
    "muniName": "和水町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "434035": {
    "muniName": "大津町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "434043": {
    "muniName": "菊陽町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "434230": {
    "muniName": "南小国町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "434248": {
    "muniName": "小国町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "434281": {
    "muniName": "高森町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "434329": {
    "muniName": "西原村",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "434337": {
    "muniName": "南阿蘇村",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "434418": {
    "muniName": "御船町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "434426": {
    "muniName": "嘉島町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "434434": {
    "muniName": "益城町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "434442": {
    "muniName": "甲佐町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "434477": {
    "muniName": "山都町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "434841": {
    "muniName": "津奈木町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "435015": {
    "muniName": "錦町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "435104": {
    "muniName": "相良村",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R2"
    ],
    "hasProjects": false
  },
  "435139": {
    "muniName": "球磨村",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "435317": {
    "muniName": "苓北町",
    "prefName": "熊本県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "440001": {
    "muniName": "大分県",
    "prefName": "大分県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "442011": {
    "muniName": "大分市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "442020": {
    "muniName": "別府市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "442038": {
    "muniName": "中津市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "442046": {
    "muniName": "日田市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "442054": {
    "muniName": "佐伯市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "442071": {
    "muniName": "津久見市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "442089": {
    "muniName": "竹田市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "442097": {
    "muniName": "豊後高田市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "442101": {
    "muniName": "杵築市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "442119": {
    "muniName": "宇佐市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "442127": {
    "muniName": "豊後大野市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "442135": {
    "muniName": "由布市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "442143": {
    "muniName": "国東市",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "443417": {
    "muniName": "日出町",
    "prefName": "大分県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "450006": {
    "muniName": "宮崎県",
    "prefName": "宮崎県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "452017": {
    "muniName": "宮崎市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "452025": {
    "muniName": "都城市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R6",
      "R4",
      "R3",
      "H30",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "452033": {
    "muniName": "延岡市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "452041": {
    "muniName": "日南市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "452050": {
    "muniName": "小林市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "452068": {
    "muniName": "日向市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "452076": {
    "muniName": "串間市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "452084": {
    "muniName": "西都市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "452092": {
    "muniName": "えびの市",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "453820": {
    "muniName": "国富町",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "453838": {
    "muniName": "綾町",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R7",
      "R3"
    ],
    "hasProjects": false
  },
  "454311": {
    "muniName": "美郷町",
    "prefName": "宮崎県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5"
    ],
    "hasProjects": false
  },
  "460001": {
    "muniName": "鹿児島県",
    "prefName": "鹿児島県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "462012": {
    "muniName": "鹿児島市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "462039": {
    "muniName": "鹿屋市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "462047": {
    "muniName": "枕崎市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462080": {
    "muniName": "出水市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462101": {
    "muniName": "指宿市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "462136": {
    "muniName": "西之表市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "462144": {
    "muniName": "垂水市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "462152": {
    "muniName": "薩摩川内市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462161": {
    "muniName": "日置市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462179": {
    "muniName": "曽於市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462187": {
    "muniName": "霧島市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "H31"
    ],
    "hasProjects": false
  },
  "462195": {
    "muniName": "いちき串木野市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "462209": {
    "muniName": "南さつま市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462217": {
    "muniName": "志布志市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462225": {
    "muniName": "奄美市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "462233": {
    "muniName": "南九州市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "462241": {
    "muniName": "伊佐市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "462250": {
    "muniName": "姶良市",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "463922": {
    "muniName": "さつま町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "464686": {
    "muniName": "大崎町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "464902": {
    "muniName": "錦江町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "464911": {
    "muniName": "南大隅町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "464929": {
    "muniName": "肝付町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "465011": {
    "muniName": "中種子町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "465054": {
    "muniName": "屋久島町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "465232": {
    "muniName": "大和村",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "465241": {
    "muniName": "宇検村",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "465259": {
    "muniName": "瀬戸内町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "465291": {
    "muniName": "喜界町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "465313": {
    "muniName": "天城町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "465321": {
    "muniName": "伊仙町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "465330": {
    "muniName": "和泊町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R7",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "465348": {
    "muniName": "知名町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "465356": {
    "muniName": "与論町",
    "prefName": "鹿児島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "472018": {
    "muniName": "那覇市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "472051": {
    "muniName": "宜野湾市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "472077": {
    "muniName": "石垣市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "472085": {
    "muniName": "浦添市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "472093": {
    "muniName": "名護市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "472107": {
    "muniName": "糸満市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "472115": {
    "muniName": "沖縄市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "472123": {
    "muniName": "豊見城市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "472131": {
    "muniName": "うるま市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "472140": {
    "muniName": "宮古島市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "472158": {
    "muniName": "南城市",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473022": {
    "muniName": "大宜味村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473065": {
    "muniName": "今帰仁村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "473111": {
    "muniName": "恩納村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473146": {
    "muniName": "金武町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "473260": {
    "muniName": "北谷町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "473278": {
    "muniName": "北中城村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "473286": {
    "muniName": "中城村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473294": {
    "muniName": "西原町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473481": {
    "muniName": "与那原町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473502": {
    "muniName": "南風原町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "473537": {
    "muniName": "渡嘉敷村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473553": {
    "muniName": "粟国村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R3"
    ],
    "hasProjects": false
  },
  "473618": {
    "muniName": "久米島町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "473626": {
    "muniName": "八重瀬町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "473758": {
    "muniName": "多良間村",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "473821": {
    "muniName": "与那国町",
    "prefName": "沖縄県",
    "isPref": false,
    "fys": [
      "R3"
    ],
    "hasProjects": false
  },
  "011002": {
    "muniName": "札幌市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "041009": {
    "muniName": "仙台市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "010006": {
    "muniName": "北海道",
    "prefName": "北海道",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "040002": {
    "muniName": "宮城県",
    "prefName": "宮城県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "080004": {
    "muniName": "茨城県",
    "prefName": "茨城県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "090000": {
    "muniName": "栃木県",
    "prefName": "栃木県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "070009": {
    "muniName": "福島県",
    "prefName": "福島県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "020001": {
    "muniName": "青森県",
    "prefName": "青森県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "030007": {
    "muniName": "岩手県",
    "prefName": "岩手県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "050008": {
    "muniName": "秋田県",
    "prefName": "秋田県",
    "isPref": true,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "092011": {
    "muniName": "宇都宮市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "012041": {
    "muniName": "旭川市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "072036": {
    "muniName": "郡山市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "072044": {
    "muniName": "いわき市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H20"
    ],
    "hasProjects": false
  },
  "032018": {
    "muniName": "盛岡市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "052019": {
    "muniName": "秋田市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "082015": {
    "muniName": "水戸市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "H30"
    ],
    "hasProjects": false
  },
  "072010": {
    "muniName": "福島市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28"
    ],
    "hasProjects": false
  },
  "022012": {
    "muniName": "青森市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "082201": {
    "muniName": "つくば市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "062014": {
    "muniName": "山形市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "022039": {
    "muniName": "八戸市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "012131": {
    "muniName": "苫小牧市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H26",
      "H25"
    ],
    "hasProjects": false
  },
  "092088": {
    "muniName": "小山市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "082023": {
    "muniName": "日立市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "022021": {
    "muniName": "弘前市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "012076": {
    "muniName": "帯広市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "082210": {
    "muniName": "ひたちなか市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012068": {
    "muniName": "釧路市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "092037": {
    "muniName": "栃木市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30"
    ],
    "hasProjects": false
  },
  "082031": {
    "muniName": "土浦市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27"
    ],
    "hasProjects": false
  },
  "092029": {
    "muniName": "足利市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "R1",
      "H30",
      "H29"
    ],
    "hasProjects": false
  },
  "082040": {
    "muniName": "古河市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "042021": {
    "muniName": "石巻市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24"
    ],
    "hasProjects": false
  },
  "042153": {
    "muniName": "大崎市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "012173": {
    "muniName": "江別市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "062031": {
    "muniName": "鶴岡市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "092134": {
    "muniName": "那須塩原市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31"
    ],
    "hasProjects": false
  },
  "092045": {
    "muniName": "佐野市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "072028": {
    "muniName": "会津若松市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012084": {
    "muniName": "北見市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "032158": {
    "muniName": "奥州市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082171": {
    "muniName": "取手市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032093": {
    "muniName": "一関市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012033": {
    "muniName": "小樽市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082279": {
    "muniName": "筑西市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "062049": {
    "muniName": "酒田市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "082325": {
    "muniName": "神栖市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "092053": {
    "muniName": "鹿沼市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "042030": {
    "muniName": "塩竈市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "022080": {
    "muniName": "むつ市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082261": {
    "muniName": "那珂市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082287": {
    "muniName": "坂東市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "062103": {
    "muniName": "天童市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "092169": {
    "muniName": "下野市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "072125": {
    "muniName": "南相馬市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032166": {
    "muniName": "滝沢市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "084433": {
    "muniName": "阿見町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082368": {
    "muniName": "小美玉市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082341": {
    "muniName": "鉾田市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082121": {
    "muniName": "常陸太田市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032026": {
    "muniName": "宮古市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "092142": {
    "muniName": "さくら市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "012301": {
    "muniName": "登別市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "072087": {
    "muniName": "喜多方市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "042111": {
    "muniName": "岩沼市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "082104": {
    "muniName": "下妻市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082074": {
    "muniName": "結城市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082317": {
    "muniName": "桜川市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082295": {
    "muniName": "稲敷市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "022071": {
    "muniName": "三沢市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "012254": {
    "muniName": "滝川市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "044067": {
    "muniName": "利府町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "072117": {
    "muniName": "田村市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "043613": {
    "muniName": "亘理町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "033219": {
    "muniName": "紫波町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "062057": {
    "muniName": "新庄市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012114": {
    "muniName": "網走市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032034": {
    "muniName": "大船渡市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032077": {
    "muniName": "久慈市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082333": {
    "muniName": "行方市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012335": {
    "muniName": "伊達市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "052116": {
    "muniName": "潟上市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "032085": {
    "muniName": "遠野市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "024121": {
    "muniName": "おいらせ町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "052060": {
    "muniName": "男鹿市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012211": {
    "muniName": "名寄市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032131": {
    "muniName": "二戸市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "016438": {
    "muniName": "幕別町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "052159": {
    "muniName": "仙北市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "062090": {
    "muniName": "長井市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "032140": {
    "muniName": "八幡平市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "045055": {
    "muniName": "美里町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "012238": {
    "muniName": "根室市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "016926": {
    "muniName": "中標津町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "052141": {
    "muniName": "にかほ市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "063819": {
    "muniName": "高畠町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "044458": {
    "muniName": "加美町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "074616": {
    "muniName": "西郷村",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "012190": {
    "muniName": "紋別市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "016101": {
    "muniName": "新ひだか町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "042145": {
    "muniName": "東松島市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082252": {
    "muniName": "常陸大宮市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "083411": {
    "muniName": "東海村",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "093611": {
    "muniName": "壬生町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "022101": {
    "muniName": "平川市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032115": {
    "muniName": "釜石市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "062138": {
    "muniName": "南陽市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "044211": {
    "muniName": "大和町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R3"
    ],
    "hasProjects": false
  },
  "052132": {
    "muniName": "北秋田市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "062073": {
    "muniName": "上山市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R4"
    ],
    "hasProjects": false
  },
  "013374": {
    "muniName": "七飯町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "052094": {
    "muniName": "鹿角市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "042081": {
    "muniName": "角田市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "033227": {
    "muniName": "矢巾町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "093017": {
    "muniName": "上三川町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "042064": {
    "muniName": "白石市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "083020": {
    "muniName": "茨城町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "012149": {
    "muniName": "稚内市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "092118": {
    "muniName": "矢板市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "093866": {
    "muniName": "高根沢町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "064289": {
    "muniName": "庄内町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "012289": {
    "muniName": "深川市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012122": {
    "muniName": "留萌市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "074471": {
    "muniName": "会津美里町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "016616": {
    "muniName": "釧路町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015555": {
    "muniName": "遠軽町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "083101": {
    "muniName": "城里町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "044041": {
    "muniName": "七ケ浜町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "054348": {
    "muniName": "美郷町",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015431": {
    "muniName": "美幌町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "093645": {
    "muniName": "野木町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R2"
    ],
    "hasProjects": false
  },
  "085464": {
    "muniName": "境町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R7",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "094072": {
    "muniName": "那須町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "092151": {
    "muniName": "那須烏山市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082236": {
    "muniName": "潮来市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "082147": {
    "muniName": "高萩市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "032107": {
    "muniName": "陸前高田市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014001": {
    "muniName": "倶知安町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014087": {
    "muniName": "余市町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R7"
    ],
    "hasProjects": false
  },
  "013706": {
    "muniName": "今金町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015491": {
    "muniName": "訓子府町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "016021": {
    "muniName": "平取町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "016047": {
    "muniName": "新冠町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "016411": {
    "muniName": "大樹町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "016446": {
    "muniName": "池田町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "016349": {
    "muniName": "鹿追町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4"
    ],
    "hasProjects": false
  },
  "016632": {
    "muniName": "浜中町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "075612": {
    "muniName": "新地町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "034029": {
    "muniName": "平泉町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "064262": {
    "muniName": "三川町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "063622": {
    "muniName": "最上町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R2"
    ],
    "hasProjects": false
  },
  "024414": {
    "muniName": "三戸町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014231": {
    "muniName": "南幌町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "016365": {
    "muniName": "清水町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "023621": {
    "muniName": "大鰐町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "014699": {
    "muniName": "美深町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "013331": {
    "muniName": "知内町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "013340": {
    "muniName": "木古内町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014818": {
    "muniName": "増毛町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "013633": {
    "muniName": "厚沢部町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "035033": {
    "muniName": "野田村",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "013323": {
    "muniName": "福島町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015121": {
    "muniName": "浜頓別町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014559": {
    "muniName": "比布町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "015717": {
    "muniName": "豊浦町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "063673": {
    "muniName": "戸沢村",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "073679": {
    "muniName": "只見町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "063665": {
    "muniName": "鮭川村",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "014095": {
    "muniName": "赤井川村",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "014711": {
    "muniName": "中川町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R7",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "063240": {
    "muniName": "大江町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014681": {
    "muniName": "下川町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "074829": {
    "muniName": "矢祭町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R5"
    ],
    "hasProjects": false
  },
  "034843": {
    "muniName": "田野畑村",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "074845": {
    "muniName": "鮫川村",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "015504": {
    "muniName": "置戸町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "013935": {
    "muniName": "黒松内町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "016390": {
    "muniName": "更別村",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014303": {
    "muniName": "月形町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "053686": {
    "muniName": "大潟村",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "014826": {
    "muniName": "小平町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R5"
    ],
    "hasProjects": false
  },
  "013048": {
    "muniName": "新篠津村",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014656": {
    "muniName": "剣淵町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014877": {
    "muniName": "天塩町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5"
    ],
    "hasProjects": false
  },
  "013978": {
    "muniName": "留寿都村",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015202": {
    "muniName": "幌延町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "013986": {
    "muniName": "喜茂別町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "074021": {
    "muniName": "北塩原村",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "034851": {
    "muniName": "普代村",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R5"
    ],
    "hasProjects": false
  },
  "014702": {
    "muniName": "音威子府村",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R7",
      "R3"
    ],
    "hasProjects": false
  },
  "045811": {
    "muniName": "女川町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "014524": {
    "muniName": "鷹栖町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014842": {
    "muniName": "羽幌町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014320": {
    "muniName": "新十津川町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012092": {
    "muniName": "夕張市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "053490": {
    "muniName": "八峰町",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "016659": {
    "muniName": "弟子屈町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "016462": {
    "muniName": "本別町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "016497": {
    "muniName": "浦幌町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015440": {
    "muniName": "津別町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "024066": {
    "muniName": "横浜町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "015814": {
    "muniName": "厚真町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "016641": {
    "muniName": "標茶町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015458": {
    "muniName": "斜里町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "024465": {
    "muniName": "階上町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "024015": {
    "muniName": "野辺地町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "014290": {
    "muniName": "栗山町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012165": {
    "muniName": "芦別市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "075213": {
    "muniName": "三春町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012262": {
    "muniName": "砂川市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "013030": {
    "muniName": "当別町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "015784": {
    "muniName": "白老町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "033812": {
    "muniName": "金ケ崎町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "024422": {
    "muniName": "五戸町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "024457": {
    "muniName": "南部町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "012203": {
    "muniName": "士別市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "033014": {
    "muniName": "雫石町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "043419": {
    "muniName": "丸森町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "034614": {
    "muniName": "大槌町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "046060": {
    "muniName": "南三陸町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "054631": {
    "muniName": "羽後町",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "035246": {
    "muniName": "一戸町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "044016": {
    "muniName": "松島町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "084425": {
    "muniName": "美浦村",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "094111": {
    "muniName": "那珂川町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "074837": {
    "muniName": "塙町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "085421": {
    "muniName": "五霞町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "084476": {
    "muniName": "河内町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "093459": {
    "muniName": "芳賀町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "083097": {
    "muniName": "大洗町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "085642": {
    "muniName": "利根町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "083640": {
    "muniName": "大子町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "013463": {
    "muniName": "八雲町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "075477": {
    "muniName": "浪江町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "075019": {
    "muniName": "石川町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "045012": {
    "muniName": "涌谷町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "074217": {
    "muniName": "会津坂下町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "024023": {
    "muniName": "七戸町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "013455": {
    "muniName": "森町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "023612": {
    "muniName": "藤崎町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "043222": {
    "muniName": "村田町",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "014591": {
    "muniName": "美瑛町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "075221": {
    "muniName": "小野町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "023876": {
    "muniName": "中泊町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8"
    ],
    "hasProjects": false
  },
  "093441": {
    "muniName": "市貝町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "063827": {
    "muniName": "川西町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "073687": {
    "muniName": "南会津町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "073083": {
    "muniName": "川俣町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "074811": {
    "muniName": "棚倉町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R5"
    ],
    "hasProjects": false
  },
  "074080": {
    "muniName": "猪苗代町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R7",
      "R3"
    ],
    "hasProjects": false
  },
  "064025": {
    "muniName": "白鷹町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5"
    ],
    "hasProjects": false
  },
  "093432": {
    "muniName": "茂木町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "073016": {
    "muniName": "桑折町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "064611": {
    "muniName": "遊佐町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6"
    ],
    "hasProjects": false
  },
  "063649": {
    "muniName": "真室川町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "064033": {
    "muniName": "飯豊町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "063231": {
    "muniName": "朝日町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "063223": {
    "muniName": "西川町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "075035": {
    "muniName": "平田村",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R7"
    ],
    "hasProjects": false
  },
  "075469": {
    "muniName": "双葉町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "063614": {
    "muniName": "金山町",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "073628": {
    "muniName": "下郷町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "023078": {
    "muniName": "外ヶ浜町",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "033669": {
    "muniName": "西和賀町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "034410": {
    "muniName": "住田町",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "093840": {
    "muniName": "塩谷町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R3"
    ],
    "hasProjects": false
  },
  "022047": {
    "muniName": "黒石市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "016373": {
    "muniName": "芽室町",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "074667": {
    "muniName": "矢吹町",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "093424": {
    "muniName": "益子町",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5"
    ],
    "hasProjects": false
  },
  "085219": {
    "muniName": "八千代町",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "052078": {
    "muniName": "湯沢市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "062065": {
    "muniName": "寒河江市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "082155": {
    "muniName": "北茨城市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082309": {
    "muniName": "かすみがうら市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "062111": {
    "muniName": "東根市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "052027": {
    "muniName": "能代市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012025": {
    "muniName": "函館市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R5",
      "R4",
      "R3",
      "R2",
      "H31",
      "H30",
      "H29",
      "H28",
      "H27",
      "H26",
      "H25",
      "H24",
      "H23",
      "H22",
      "H20"
    ],
    "hasProjects": false
  },
  "022055": {
    "muniName": "五所川原市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "072109": {
    "muniName": "二本松市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "082112": {
    "muniName": "常総市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R2"
    ],
    "hasProjects": false
  },
  "042137": {
    "muniName": "栗原市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "082228": {
    "muniName": "鹿嶋市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "052043": {
    "muniName": "大館市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "092100": {
    "muniName": "大田原市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "072079": {
    "muniName": "須賀川市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "032051": {
    "muniName": "花巻市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "012246": {
    "muniName": "千歳市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "042072": {
    "muniName": "名取市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "082082": {
    "muniName": "龍ケ崎市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "012050": {
    "muniName": "室蘭市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R7",
      "R6",
      "R5",
      "R3"
    ],
    "hasProjects": false
  },
  "062022": {
    "muniName": "米沢市",
    "prefName": "山形県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "042129": {
    "muniName": "登米市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082244": {
    "muniName": "守谷市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012319": {
    "muniName": "恵庭市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "052108": {
    "muniName": "由利本荘市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082058": {
    "muniName": "石岡市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3"
    ],
    "hasProjects": false
  },
  "032069": {
    "muniName": "北上市",
    "prefName": "岩手県",
    "isPref": false,
    "fys": [
      "R8",
      "R7"
    ],
    "hasProjects": false
  },
  "052035": {
    "muniName": "横手市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "092061": {
    "muniName": "日光市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082198": {
    "muniName": "牛久市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R2"
    ],
    "hasProjects": false
  },
  "082163": {
    "muniName": "笠間市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "092096": {
    "muniName": "真岡市",
    "prefName": "栃木県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012106": {
    "muniName": "岩見沢市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "052124": {
    "muniName": "大仙市",
    "prefName": "秋田県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "042099": {
    "muniName": "多賀城市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "082350": {
    "muniName": "つくばみらい市",
    "prefName": "茨城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "022063": {
    "muniName": "十和田市",
    "prefName": "青森県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012351": {
    "muniName": "石狩市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "012343": {
    "muniName": "北広島市",
    "prefName": "北海道",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4",
      "R3",
      "R2"
    ],
    "hasProjects": false
  },
  "042056": {
    "muniName": "気仙沼市",
    "prefName": "宮城県",
    "isPref": false,
    "fys": [
      "R8",
      "R7",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  },
  "072133": {
    "muniName": "伊達市",
    "prefName": "福島県",
    "isPref": false,
    "fys": [
      "R8",
      "R6",
      "R5",
      "R4"
    ],
    "hasProjects": false
  }
};

/** budget 階層（予算ベースの款別ダッシュボードを持つ）自治体の団体コード */
export const BUDGET_MUNIS: string[] = ["100005","102016","102024","102032","102041","102059","102067","102075","102091","102105","102113","102121","103454","103829","103845","104213","104248","104434","104485","104493","105210","105228","105244","105252","110001","111007","112011","112020","112038","112062","112071","112089","112097","112101","112119","112127","112143","112151","112160","112178","112194","112216","112224","112232","112241","112259","112275","112283","112291","112305","112313","112321","112330","112348","112356","112372","112381","112399","112402","112411","112429","112437","112453","112461","113018","113247","113263","113417","113425","113433","113468","113476","113484","113492","113611","113620","113638","113654","113697","113816","113832","113859","114081","114421","114642","114651","120006","121002","122025","122033","122041","122050","122068","122076","122084","122106","122114","122122","122131","122157","122165","122173","122181","122190","122203","122211","122220","122238","122246","122254","122262","122271","122289","122297","122301","122319","122327","122335","122343","122351","122360","122378","122386","122394","123226","123293","123421","123471","123498","124036","124095","124109","124214","124222","124231","124249","124265","124273","124419","124435","124630","130001","131016","131024","131032","131041","131059","131067","131075","131083","131091","131105","131113","131121","131130","131148","131156","131164","131172","131181","131199","131202","131211","131229","131237","132012","132021","132039","132047","132055","132063","132071","132080","132098","132101","132110","132128","132136","132152","132187","132195","132209","132217","132225","132233","132241","132250","132276","132284","132292","133035","133051","133078","133086","133612","133621","133647","134015","134210","140007","141003","141305","141500","142018","142034","142042","142051","142069","142077","142085","142107","142115","142123","142131","142140","142158","142166","142174","142182","143014","143219","143413","143421","143618","143626","143634","143642","143669","143821","143839","143847","144011","144029","150002","151009","152021","152048","152056","152064","152081","152099","152102","152111","152129","152137","152161","152170","152188","152226","152234","152242","152251","152269","152277","153079","153427","153613","154059","154610","154822","155047","155861","160008","162019","162027","162043","162051","162060","162078","162086","162094","162108","162116","163210","163228","163236","163422","163431","170003","172014","172022","172031","172049","172057","172065","172073","172090","172103","172111","172120","173657","173860","174637","180009","182010","182028","182044","182052","182061","182079","182087","182095","182109","184233","184420","184811","184837","190004","192023","192040","192066","192082","192091","192112","192139","193461","193658","193844","194239","194301","200000","202011","202029","202037","202045","202053","202061","202070","202088","202096","202100","202118","202126","202134","202142","202151","202177","202185","202193","202207","203033","203076","203092","203211","203238","203505","203611","203629","203637","203823","203831","203840","203858","203866","203882","204021","204030","204137","204145","204153","204161","204234","204251","204293","204307","204323","204510","204528","204811","204820","204854","205214","205419","205435","205834","205907","206024","210005","212016","212024","212032","212041","212059","212067","212075","212083","212091","212105","212121","212130","212148","212156","212164","212172","212181","212202","212211","213021","213411","213616","213811","213829","213837","214019","214035","215015","215023","215031","215040","215058","215066","215210","216046","220001","221007","221309","222038","222054","222062","222071","222089","222097","222101","222119","222127","222135","222143","222151","222160","222208","222216","222224","222232","222241","222259","222267","223026","223042","223255","223417","223425","223441","224243","224294","224618","230006","231002","232017","232025","232033","232041","232050","232068","232076","232084","232092","232106","232114","232122","232131","232149","232157","232165","232173","232190","232203","232211","232220","232238","232246","232254","232262","232271","232289","232297","232301","232319","232327","232335","232343","232351","232360","232378","232386","233021","233617","233625","234249","234257","234419","234427","234451","234460","234478","235016","235636","240001","242012","242021","242039","242047","242055","242071","242080","242098","242101","242110","242128","242144","242152","242161","243248","243418","243434","243442","244414","244422","244431","244619","244708","244724","245623","250007","252018","252026","252034","252042","252069","252077","252085","252093","252115","252123","252131","252140","253839","253847","254258","254428","260002","261009","262013","262021","262030","262056","262064","262072","262081","262099","262102","262111","262129","262137","262145","263036","263435","263443","263664","263672","264075","264636","264652","270008","271004","271403","272027","272035","272043","272051","272060","272078","272086","272094","272108","272124","272132","272141","272167","272175","272183","272191","272205","272213","272221","272230","272248","272256","272264","272272","272281","272299","272302","272311","272329","273015","273228","273414","273619","273627","273660","273813","273821","273830","281000","282014","282022","282031","282049","282057","282065","282073","282081","282090","282103","282120","282138","282146","282154","282162","282171","282189","282197","282201","282219","282227","282235","282243","282251","282260","282278","282286","282294","283011","283657","283819","283827","284432","284467","284645","284815","285854","285862","290009","292010","292028","292036","292044","292052","292061","292079","292087","292095","292109","292117","292125","293229","293423","293431","293458","293628","293636","293865","294012","294250","294268","294276","294411","294438","294446","300004","302015","302023","302031","302040","302058","302066","302074","302082","302091","303046","303411","303437","303445","303666","303828","303836","303909","303917","303925","304018","304042","304212","304280","310000","312029","312037","312045","313645","313700","313718","313726","313840","313866","313891","313904","314013","314021","314030","320005","322016","322024","322032","322041","322059","322067","322075","322091","323438","323861","324418","324485","325015","325058","325287","330001","331007","332020","332038","332046","332054","332071","332089","332097","332101","332119","332127","332135","332143","332151","332160","333468","334235","336238","336432","336637","336661","336815","340006","341002","342025","342033","342041","342050","342076","342084","342092","342106","342114","342122","342131","342149","342157","343021","343048","343072","343099","343684","343692","344311","345458","350001","352012","352021","352039","352063","352071","352080","352101","352110","352128","352136","352152","352161","353051","353442","355020","360007","362018","362026","362034","362042","362051","362069","362077","363014","364029","370002","372013","372021","372030","372048","372056","372064","372072","372081","373249","373419","373877","374032","380008","382019","382027","382035","382043","382060","382078","382108","382132","382141","382159","383864","384011","384020","384224","384429","384844","384887","385069","390003","392014","392031","392065","392090","392103","392111","392120","393037","393070","393860","394017","394122","394289","400009","401005","401307","402028","402036","402044","402052","402061","402079","402109","402117","402125","402133","402141","402150","402168","402176","402184","402206","402214","402231","402249","402257","402265","402273","402281","402290","402303","402311","403423","403431","403440","403458","403482","403491","403814","403822","403831","403849","404012","404021","404217","404471","405035","405221","405442","406015","406023","406058","406104","406210","406473","410004","412015","412023","412031","412040","412058","412066","412074","412082","412091","412104","413275","413411","413461","414018","414247","414255","414417","420000","422011","422029","422037","422045","422053","422070","422088","422096","422100","422118","422126","422134","422142","423076","423084","423211","423220","423238","423831","423912","424111","430005","431001","432024","432032","432059","432067","432083","432105","432113","432121","432130","432148","432156","432164","433489","433641","433691","434035","434043","434230","434248","434281","434329","434337","434418","434426","434434","434442","434477","434841","435015","435104","435139","435317","440001","442011","442020","442038","442046","442054","442071","442089","442097","442101","442119","442127","442135","442143","443417","450006","452017","452025","452033","452041","452050","452068","452076","452084","452092","453820","453838","454311","460001","462012","462039","462047","462080","462101","462136","462144","462152","462161","462179","462187","462195","462209","462217","462225","462233","462241","462250","463922","464686","464902","464911","464929","465011","465054","465232","465241","465259","465291","465313","465321","465330","465348","465356","472018","472051","472077","472085","472093","472107","472115","472123","472131","472140","472158","473022","473065","473111","473146","473260","473278","473286","473294","473481","473502","473537","473553","473618","473626","473758","473821","011002","041009","010006","040002","080004","090000","070009","020001","030007","050008","092011","012041","072036","072044","032018","052019","082015","072010","022012","082201","062014","022039","012131","092088","082023","022021","012076","082210","012068","092037","082031","092029","082040","042021","042153","012173","062031","092134","092045","072028","012084","032158","082171","032093","012033","082279","062049","082325","092053","042030","022080","082261","082287","062103","092169","072125","032166","084433","082368","082341","082121","032026","092142","012301","072087","042111","082104","082074","082317","082295","022071","012254","044067","072117","043613","033219","062057","012114","032034","032077","082333","012335","052116","032085","024121","052060","012211","032131","016438","052159","062090","032140","045055","012238","016926","052141","063819","044458","074616","012190","016101","042145","082252","083411","093611","022101","032115","062138","044211","052132","062073","013374","052094","042081","033227","093017","042064","083020","012149","092118","093866","064289","012289","012122","074471","016616","015555","083101","044041","054348","015431","093645","085464","094072","092151","082236","082147","032107","014001","014087","013706","015491","016021","016047","016411","016446","016349","016632","075612","034029","064262","063622","024414","014231","016365","023621","014699","013331","013340","014818","013633","035033","013323","015121","014559","015717","063673","073679","063665","014095","014711","063240","014681","074829","034843","074845","015504","013935","016390","014303","053686","014826","013048","014656","014877","013978","015202","013986","074021","034851","014702","045811","014524","014842","014320","012092","053490","016659","016462","016497","015440","024066","015814","016641","015458","024465","024015","014290","012165","075213","012262","013030","015784","033812","024422","024457","012203","033014","043419","034614","046060","054631","035246","044016","084425","094111","074837","085421","084476","093459","083097","085642","083640","013463","075477","075019","045012","074217","024023","013455","023612","043222","014591","075221","023876","093441","063827","073687","073083","074811","074080","064025","093432","073016","064611","063649","064033","063231","063223","075035","075469","063614","073628","023078","033669","034410","093840","022047","016373","074667","093424","085219","052078","062065","082155","082309","062111","052027","012025","022055","072109","082112","042137","082228","052043","092100","072079","032051","012246","042072","082082","012050","062022","042129","082244","012319","052108","082058","032069","052035","092061","082198","082163","092096","012106","052124","042099","082350","022063","012351","012343","042056","072133"];
