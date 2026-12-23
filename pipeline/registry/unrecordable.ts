// 「調べたが収録できなかった」記録の台帳。
//
// これまで docs/data-sources.md にしか無かった判定を構造化して `/coverage` に出す。
// **読者にとって「まだ調べていない（×）」と「調べたが収録できない」は意味が全然違う** —
// 前者は ToDo、後者は一次資料そのものの事情なので、区別できないと空欄の意味が読めない。
//
// ---- 書くときのルール（守らないと台帳が嘘になる）----------------------------
//
// 1. **理由を創作しない。** docs/data-sources.md に書いてあることの転記だけにする。
//    「たぶんスキャンだから」のような推測を断定で書かない。理由が特定できていない年度は
//    **この台帳に載せない**（載せなければ `/coverage` では通常の × ＝ まだ調べていない扱いになる）。
//
// 2. **「できない」を永久の事実として書かない。** これは `checkedOn` 時点の実測記録である。
//    判定は実際にくつがえっている — 豊島区 R4・R2 と大田区 H27 は「ToUnicode 全面欠落で
//    修復不可」と書かれていたのが、共通の復号層（#159）でのちに収録できた。
//    → 文面は「この方法では取れなかった」であって「未来永劫取れない」ではない。
//
// 3. **団体コードは総務省の一次資料から引く**（`data/normalized/municipal-accounts/R6.json`）。
//    記憶や推測で書かない。実在する別自治体のコードを書いても誰も気づけない
//    （浜松市を静岡市のコードで登録して1人あたりを16.5%狂わせた前科がある）。
//    → derive が `name` と総務省台帳を突合し、食い違えば throw する。
//    都道府県エンティティは市区町村台帳に居ないので、**JIS X 0402 の検査数字**で検算する。
//
// 4. **収録できたらこの記録を消す。** derive が「その団体・その年度・そのデータ種別を
//    実際に収録していないか」を機械的に照合し、収録済みなら **throw して derive を止める**。
//    記録が静かに腐ることは無い（＝ルール2 の担保）。
//
// 5. 件数は書かない。`/coverage` の集計は derive がこの配列から算出する。

/**
 * 収録できなかった原因の分類。**原因の型が違えば打ち手も違う**ので分けている:
 * - `no-material` … そもそも該当する資料がウェブに無い（発行元が公開していない／消えている）
 * - `scanned-image` … 紙をスキャンした画像で、機械可読なテキストが無い
 * - `broken-text-layer` … テキスト層はあるが壊れている（ToUnicode 欠落・OCR レイヤの重なり等）
 * - `format-mismatch` … 資料はあるが様式が要件を満たさない（款別でない／前年度額の列が無い等）
 * - `parser-unsupported` … 原典は健全だが、こちらの抽出が対応していない（＝我々の側の事情）
 */
export type UnrecordableCategory =
  | "no-material"
  | "scanned-image"
  | "broken-text-layer"
  | "format-mismatch"
  | "parser-unsupported";

/** 画面に出す分類名。**この順で並べる**（原因が発行元側 → こちら側 の順） */
export const UNRECORDABLE_CATEGORIES: { key: UnrecordableCategory; label: string; note: string }[] = [
  { key: "no-material", label: "資料が存在しない", note: "該当する資料がウェブ上に見つからない（発行元が公開していない・掲載が消えている）" },
  { key: "scanned-image", label: "スキャン画像", note: "紙をスキャンした画像で、機械可読なテキストが入っていない" },
  { key: "broken-text-layer", label: "テキスト層の破損", note: "テキストは入っているが壊れている（文字化け・数字の脱落・二重レイヤ）" },
  { key: "format-mismatch", label: "様式が要件を満たさない", note: "資料はあるが、款別でない・前年度額の列が無いなど、収録に必要な形になっていない" },
  { key: "parser-unsupported", label: "パーサ未対応", note: "原典は健全だが、こちらの抽出処理が対応していない（＝我々の側の事情）" },
];

export interface UnrecordableRecord {
  /** 団体コード6桁。市区町村は総務省台帳から実引き、都道府県はエンティティコード（例 280003 = 兵庫県） */
  code: string;
  /** 団体名。derive が総務省台帳／都道府県名と突合する（取り違えの検出） */
  name: string;
  /** `/coverage` のデータセット列の key（budget / projects / report / evaluation …） */
  dataset: string;
  /** 対象年度。列挙できるものはすべて列挙する（derive が収録済みでないことを年度単位で照合する） */
  fiscalYears: string[];
  /** 「〜以前」で線を引くしかない場合の下限側の境界（この年度を含む）。fiscalYears と併用可 */
  fyUpTo?: string;
  /** 年度を特定できない場合の表記（原典の言い方をそのまま）。fiscalYears が空のときだけ使う */
  fyNote?: string;
  /** 分類（複数該当する場合は該当するものを全部。先頭を主分類として並べに使う） */
  categories: UnrecordableCategory[];
  /** 理由（docs からの転記。1〜3文） */
  reason: string;
  /** 根拠 URL（判定の対象になった資料そのもの、または年度一覧）。無ければ省略する */
  url?: string;
  /** 確認日（YYYY-MM-DD）。この記録は「この日の実測」であって恒久の事実ではない */
  checkedOn: string;
  /** 詳細の在り処（docs のセクション） */
  ref: string;
}

export const UNRECORDABLE: UnrecordableRecord[] = [
  {
    code: "174076", name: "中能登町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町の当初予算概要と議会だよりでは、歳入の複数款が「その他」などにまとめられている。各年度の議決資料で一般会計の可決を確認したが、款別に前年度当初額と比較できる予算書の第1表・事項別明細書は確認できなかった。",
    url: "https://www.town.nakanoto.ishikawa.jp/soshiki/soumu/5/5/1/4546.html",
    checkedOn: "2026-12-09", ref: "docs/data-sources.md §13-161",
  },
  {
    code: "392057", name: "土佐市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "3月市議会の議決と一般会計当初総額を各年度で確認。7年度とも市長の提案説明は歳入の複数款を合算し、歳出は性質別。広報・補正の議事録・県資料も確認したが、全款の当初額を特定できない。議決後の予算書第1表または事項別明細書の総括が再開点。",
    url: "https://www.city.tosa.lg.jp/gikai/",
    checkedOn: "2026-12-09", ref: "docs/data-sources.md §13-160",
  },
  {
    code: "063215", name: "河北町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算説明書・町勢要覧は複数の款をまとめた集計。議会の提案理由でも地方譲与税など複数の款を一括して説明しており、予算審査特別委員会の公開会議録と町の財政資料を含めて確認した範囲では、一般会計の当初予算額を歳入・歳出の全款で確かめられる表が見つからなかった。",
    url: "https://www.town.kahoku.yamagata.jp/soshiki/kikakuzaiseika/zaisei/184.html",
    checkedOn: "2026-12-09", ref: "docs/data-sources.md §13-156",
  },
  // ==== 中核市 第5弾（2026-08-23・loop.md 第6巡・docs §13-6）==================================
  {
    code: "272108", name: "枚方市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["scanned-image"],
    reason:
      "「令和6年度当初予算の概要」は JBIG2 スキャン＋OCR で、款別の前年度比較表（物理 p.17 / p.23）の款名が抽出できず" +
      "金額が「6 72, 492」と桁ごとに割れる。同年度の一般会計予算説明書の総括（物理 p.12〜19）も同じ OCR 破損で、" +
      "Wayback の写しは発行元とバイト単位で同一（sha256 一致）。R8・R7・R5 は同じ資料で収録済み" +
      "（R4 以前は「概要」自体がウェブに無く、議会資料室の公開が令和4年5月開会議会から）。",
    url: "https://www.city.hirakata.osaka.jp/soshiki/8-4-0-0-0_2.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-7",
  },
  {
    code: "072044", name: "いわき市", dataset: "budget", fiscalYears: ["H21"],
    categories: ["format-mismatch"],
    reason:
      "資料も抽出も健全だが、原典の「歳入合計（前年度）」が誤植している — 記載 115,691,713 に対し款の和は" +
      "115,691,813（+100）で、H20 の当年度合計 115,691,813 と突き合わせると Σ 側が正しい。収録すると derive の" +
      "年度間クロスチェーンが H20 との間で止まるため落とした（宇都宮 R3・長崎 H28 と同じ扱い）。" +
      "款別の値そのものは正しいので、原典が訂正されるか合計を持たない別資料が見つかれば収録できる。" +
      "R8〜H22 と H20 は同じ資料で収録済み。",
    url: "https://www.city.iwaki.lg.jp/www/genre/1000100000314/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-11",
  },
  {
    code: "282103", name: "加古川市", dataset: "budget",
    fiscalYears: ["H31", "H30", "H29"],
    categories: ["broken-text-layer"],
    reason:
      "「予算のポイント」が発行元から削除されており（現在は 404）、外部アーカイブの写しが" +
      "どの捕捉も 1 MiB ちょうどで打ち切られている（原本は 1.3〜1.7MB）。" +
      "平成31年度と平成30年度は PDF として開くことすらできず、平成29年度は開くものの" +
      "款別集計のあるページが空になる。原本が消えているため取り直しもできない。" +
      "同じ年度の「予算概要」もスキャン画像。令和2年度以降は同じ資料で収録済み。",
    url: "https://www.city.kakogawa.lg.jp/soshikikarasagasu/kikakubu/zaiseika/yosan/1529392713015.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-14",
  },
  {
    code: "152021", name: "長岡市", dataset: "budget",
    fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason:
      "「当初予算（案）計数資料編」のうち、款別の表があるページ（歳入款別・歳出目的別・地方債の3ページ）だけ" +
      "文字が図形に変換されており、pdftotext の抽出が節番号の1文字（5バイト）しか返らない" +
      "（同じ資料の他のページは3,000〜4,000字が正常に取れる。画像は1枚も無いのでスキャンではない）。" +
      "外部アーカイブの3つの写しと、差し替え前後の2つのファイルをすべて確認したが、どれも同じ状態だった。" +
      "代わりの「予算に関する説明書」は数字の桁区切りが「37, 459, 000」と読点の後ろに空白が入るため" +
      "桁ごとに割れて合計が桁違いにずれる。R8・R7・R5〜R2 は同じ資料で収録済み。",
    url: "https://www.city.nagaoka.niigata.jp/shisei/cate03/zaisei/r06yosan.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-14",
  },
  {
    code: "282146", name: "宝塚市", dataset: "budget",
    fiscalYears: ["R3", "H21"],
    categories: ["scanned-image"],
    reason:
      "この2年度は資料が全ページ スキャン画像で、文字として取り出せる中身が無い" +
      "（令和3年度の予算説明書は640ページに画像が640枚で0字、平成21年度の予算編成大要は63ページに63枚で0字。収録時に実測）。" +
      "令和3年度は予算の概要（16ページ・画像802枚・0字）も同じ状態で、代わりになる資料が無い。" +
      "文字を読み取る処理もかかっていないため、数値を取り出す手立てがない。",
    url: "https://www.city.takarazuka.hyogo.jp/1060687/1060727/1000137/1012635.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-17",
  },
  {
    code: "282146", name: "宝塚市", dataset: "budget",
    fiscalYears: ["R2", "H27", "H20"],
    categories: ["broken-text-layer"],
    reason:
      "この3年度は資料に文字が入っているものの壊れていて、款の名前が1つも読み取れない" +
      "（令和2年度は取り出した4万2千字のうち1万4千字が判読不能な記号、平成27年度と平成20年度は" +
      "別の壊れ方で「市税」「議会費」「民生費」がいずれも0回。収録時に実測）。" +
      "この年度の予算編成大要・予算説明書は発行元に無く、代わりになる資料が無い。",
    url: "https://www.city.takarazuka.hyogo.jp/1060687/1060727/1000137/1012635.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-17",
  },
  {
    code: "282146", name: "宝塚市", dataset: "budget",
    fiscalYears: ["H31", "H30", "H29", "H28", "H26"],
    categories: ["format-mismatch"],
    reason:
      "この5年度は予算の概要の文字は健全に取り出せるが、款ごとに金額を並べた表が入っていない" +
      "（「民生費」と金額が同じ行に並ぶ箇所が、平成31年度の億円単位に丸めたグラフの1か所だけで、" +
      "ほかの4年度は0か所。収録時に実測）。" +
      "款ごとの表を載せている予算説明書と予算編成大要は、この年度は発行元に無い。",
    url: "https://www.city.takarazuka.hyogo.jp/1060687/1060727/1000137/1012635.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-17",
  },
  {
    code: "062014", name: "山形市", dataset: "budget",
    fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason:
      "この年度は候補になる資料がすべて読み取れない。当初予算の明細書と説明附属書は、" +
      "紙に印刷すれば読めるが文字として取り出すと数字が1つも出てこない状態で作られている" +
      "（収録時に実測。スキャン画像ではない）。内示会資料は集計表の部分だけが同じ状態で、" +
      "議案の総括表には前年度と比べる列が無い。" +
      "財政課の「財政状況 資料編」はこの年度の版が発行元から削除され、魚拓にも残っていない。" +
      "令和8年度と令和7年度は同じ資料で収録済み。",
    url: "https://www.city.yamagata-yamagata.lg.jp/shiseijoho/zaisei/1013833/index.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-17",
  },
  {
    code: "112143", name: "春日部市", dataset: "budget",
    fiscalYears: ["R7", "R5", "R4", "R3"],
    categories: ["broken-text-layer"],
    reason:
      "「当初予算の概要」がこの4年度とも文字を図形に変換した状態で作られており、" +
      "本文の文字が1つも取り出せない（抽出できる文字数は全ページ合計で48字・0字・0字・0字。収録時に実測）。" +
      "スキャン画像ではないので読み取り誤りの心配は無いが、数値を取り出す手立てがない。" +
      "同じ年度の予算書・事業別概要書も同じ状態で、代わりになる資料が無い。" +
      "令和3年度のダイジェスト版は文字が取れるものの、金額が億円単位に丸められ小さい款が「その他」にまとめられている。" +
      "令和8年度と令和6年度は同じ資料で収録済み。",
    url: "https://www.city.kasukabe.lg.jp/shiseijoho/yosan_kessan_zaiseijokyo/8211.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-17",
  },
  {
    code: "272027", name: "岸和田市", dataset: "budget",
    fiscalYears: ["R4", "R3"],
    categories: ["broken-text-layer"],
    reason:
      "この2年度は予算書の文字が壊れていて数値を取り出せない。令和4年度は396ページの文字は入っているが" +
      "数字がページ番号ぶんの1,040個しか無く、金額が1つも取り出せない（漢字も別の符号で入っていて、" +
      "ほかの資料で使っている復元表とは別の系統）。令和3年度は370ページで取り出せる文字が1,315字だけ・" +
      "画像も0枚で、文字が図形に変換されている（収録時に実測）。" +
      "令和8年度〜令和5年度・令和2年度・平成30年度〜平成26年度は同じ予算書で収録済み。",
    url: "https://www.city.kishiwada.lg.jp/life/6/35/145/",
    checkedOn: "2026-09-03", ref: "docs/data-sources.md §13-21",
  },
  {
    code: "272027", name: "岸和田市", dataset: "budget",
    fiscalYears: ["H31"],
    categories: ["format-mismatch"],
    reason:
      "この年度の予算に関する説明書には歳入の総括表はあるが、歳出を款ごとにまとめた総括表のページが無く、" +
      "前年度と比べられる歳出の表が見つからない（161ページを走査して「歳出」の総括の語が0回。収録時に実測）。" +
      "別冊の「各種調書等」も全ページ文字が入っていない。前後の年度は同じ予算書で収録済み。",
    url: "https://www.city.kishiwada.lg.jp/page/13-h31-yosan.html",
    checkedOn: "2026-09-03", ref: "docs/data-sources.md §13-21",
  },
  {
    code: "132110", name: "小平市", dataset: "budget",
    fiscalYears: ["R7", "R5"],
    categories: ["broken-text-layer"],
    reason:
      "この2年度は予算書のうち、款ごとの表が載る総括表の2ページだけが文字を図形に変換した状態で作られていて、" +
      "文字として取り出せるのがページ番号だけ（令和7年度は19・20ページ、令和5年度は18・19ページで、" +
      "それぞれ7字。前後のページは3千字前後が取り出せる。収録時に実測）。" +
      "スキャン画像ではないので読み取り誤りの心配は無いが、数値を取り出す手立てがない。" +
      "同じ年度の「予算（案）の概要」は歳出の款は読めるが、歳入がいくつかの款をまとめた表になっていて款ごとにならない。" +
      "令和8年度・令和6年度・令和4年度〜令和元年度は同じ予算書で収録済み。",
    url: "https://www.city.kodaira.tokyo.jp/kurashi/index07011001.html",
    checkedOn: "2026-09-02", ref: "docs/data-sources.md §13-20",
  },
  {
    code: "342025", name: "呉市", dataset: "budget",
    fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason:
      "この年度は、款ごとの表が載る「当初予算基礎資料」も予算書も紙をスキャンした画像で、" +
      "文字として取り出せる中身が無い（基礎資料は14ページに画像が14枚で14字。収録時に実測）。" +
      "文字を読み取る処理もかかっていないため、数値を取り出す手立てがない。" +
      "同じ年度の「当初予算のポイント」は文字が取れるものの、金額が百万円単位に丸められ、" +
      "歳入の款が13にまとめられていて、款ごとの金額が合計と合わない。" +
      "令和8年度から令和4年度と令和2年度は同じ資料で収録済み。",
    url: "https://www.city.kure.lg.jp/soshiki/89/",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-19",
  },
  {
    code: "122211", name: "八千代市", dataset: "budget",
    fiscalYears: ["H29", "H19"],
    categories: ["format-mismatch"],
    reason:
      "この2年度は冊子の「予算の概要」が発行されておらず、款ごとに前年度と比べられる表が無い。" +
      "平成29年度は広報紙面をそのまま載せた1ページの資料で、会計ごとの総額と円グラフだけ" +
      "（収録時に実測）。平成19年度はページに文章が載っているだけで資料そのものが無い。" +
      "ほかの18年度は同じ「予算の概要」で収録済み。",
    url: "https://www.city.yachiyo.lg.jp/site/yachiyo-zaisei/list265-335.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-19",
  },
  {
    code: "122211", name: "八千代市", dataset: "budget",
    fiscalYears: ["H20"],
    categories: ["broken-text-layer"],
    reason:
      "この年度は資料に文字が入っているものの壊れていて、款の名前も見出しも読み取れない" +
      "（款ごとの表のページから取り出せた漢字が0字。収録時に実測）。" +
      "金額のほうは壊れていないが、どの款の金額なのかが判別できない。" +
      "ほかの資料で使っている文字化けの復元表とも別の系統で、そのままでは戻せない。" +
      "ほかの18年度は同じ「予算の概要」で収録済み。",
    url: "https://www.city.yachiyo.lg.jp/site/yachiyo-zaisei/2451.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-19",
  },
  {
    code: "272159", name: "寝屋川市", dataset: "budget",
    fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["format-mismatch", "scanned-image"],
    reason:
      "款ごとに前年度と比べられる資料が歳出の分しかなく、歳入の分が公開されていない。" +
      "当初予算書は紙をスキャンした画像で、" +
      "文字として取り出せる中身が無い（令和8年度の歳入の冊子は92ページに画像が92枚で0字、" + "令和8年度と令和7年度の議案の冊子も同じ状態。収録時に3冊を実測）。" +
      "市のホームページに載っている歳入の内訳は7つに大きくまとめた円グラフの画像で、款ごとになっていない。" +
      "オープンデータとして公開されている当初予算のデータも歳出の分だけで、" +
      "一覧を検索しても歳入のデータは無い（収録時に実測）。" +
      "款ごとの歳出と前年度当初との比較は「当初予算編成状況」の別紙4で読み取れるので、" +
      "歳入の資料が公開されれば収録できる。",
    url: "https://www.city.neyagawa.osaka.jp/organization_list/zaimu/zaiseika/yosan/toushoyosanhenseijyoukyou/index.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-18",
  },
  {
    code: "412015", name: "佐賀市", dataset: "budget",
    fiscalYears: ["R4", "R3"],
    categories: ["scanned-image"],
    reason:
      "「当初予算の概要」がこの2年度とも全ページ スキャン画像で、1ページに画像が1枚ずつ入っており、" +
      "文字として取り出せる中身が無い（令和4年度は17ページで17字、令和3年度は15ページで15字。収録時に実測）。" +
      "文字を読み取る処理もかかっていないため、数値を取り出す手立てがない。" +
      "同じ年度の別冊「当初予算資料」にも款ごとの表は入っていない。令和8年度と令和5年度は同じ資料で収録済み。",
    url: "https://www.city.saga.lg.jp/shisei/gyoseiunei/5/1/index.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-17",
  },
  {
    code: "422029", name: "佐世保市", dataset: "budget",
    fiscalYears: ["R3", "R2", "H31", "H30", "H29", "H28", "H27", "H26", "H24"],
    categories: ["scanned-image"],
    reason:
      "「当初予算説明資料」がこの9年度とも全ページ スキャン画像で、1ページに画像が1枚ずつ入っており、" +
      "文字として取り出せる中身がほとんど無い（平成29年度に67字が残るほかは、空白を除くと0字）。" +
      "文字を読み取る処理もかかっていないため、数値を取り出す手立てがない。収録時にすべての年度を取得して実測した。" +
      "令和8〜4年度と平成25年度以前は同じ資料で収録済み。",
    url: "https://www.city.sasebo.lg.jp/zaimu/zaisei/yosansetsumei.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-16",
  },
  {
    code: "422029", name: "佐世保市", dataset: "budget",
    fiscalYears: ["H22"],
    categories: ["no-material"],
    reason:
      "この年度だけ「当初予算説明資料」が発行元に掲載されておらず、記者発表資料しかない。" +
      "その記者発表資料には文字はあるが、款ごとの歳入歳出の表が含まれていない" +
      "（「市税」「地方交付税」「議会費」「民生費」がいずれも0回。収録時に実測）。" +
      "前後の年度は同じ資料の系列で収録済み。",
    url: "https://www.city.sasebo.lg.jp/zaimu/zaisei/yosansetsumei.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-16",
  },
  {
    code: "142077", name: "茅ヶ崎市", dataset: "budget",
    fiscalYears: ["H25", "H23"],
    categories: ["broken-text-layer"],
    reason:
      "歳入の総括表で、款16「財産収入」の金額の桁区切りのカンマだけが別の文字要素として下の行に落ちており、" +
      "抽出すると金額が2行に割れてその款が丸ごと読み取れない（平成25年度は当年度48,475千円・前年度50,512千円、" +
      "平成23年度は49,927千円・65,549千円が欠ける）。抽出方法を変えても合計行が見つからなくなるだけで解決しない。" +
      "歳出側は同じ年度でも正常。前後の年度は同じ資料で収録済み。",
    url: "https://www.city.chigasaki.kanagawa.jp/zaisei/1008506/index.html",
    checkedOn: "2026-08-24", ref: "docs/data-sources.md §13-15",
  },
  {
    code: "142034", name: "平塚市", dataset: "budget",
    fiscalYears: ["R8"],
    categories: ["scanned-image", "broken-text-layer"],
    reason:
      "「当初予算の概要」がこの年度だけ全47ページのスキャン画像で、pdftotext の抽出が全文47字・" +
      "PDF に埋め込みフォントが1つも無い（R7 以前は18万字前後で健全）。" +
      "代わりの「一般会計当初予算書」には文字があるが、総括ページの構成比が款の行から切り離されて" +
      "別の行に落ちるため金額の並びが崩れ、さらに文字の対応表が壊れていて歳出の款8 が「士木費」" +
      "（正しくは土木費）になる。金額そのものを信用できないため決定的に読み取れない。" +
      "R7〜R2 は同じ「当初予算の概要」で収録済み。",
    url: "https://www.city.hiratsuka.kanagawa.jp/keikaku/page-c_02405.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-14",
  },
  {
    code: "142034", name: "平塚市", dataset: "budget",
    fiscalYears: ["H31", "H30", "H29", "H28", "H27"],
    categories: ["format-mismatch"],
    reason:
      "この年度群の「当初予算の概要」には歳入を款ごとに並べた表が無く、自主財源・依存財源にまとめた" +
      "表しか載っていない（「使用料及び手数料」「交通安全対策特別交付金」「分担金及び負担金」が" +
      "5年度ともファイル全体で0回。収録時に実測）。歳出は目的別の表があるが、歳入が取れないため" +
      "歳入と歳出をそろえて収録できない。R7〜R2 は同じ資料で収録済み。",
    url: "https://www.city.hiratsuka.kanagawa.jp/keikaku/page-c_02405.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-14",
  },
  {
    code: "082015", name: "水戸市", dataset: "budget",
    fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason:
      "「当初予算の概要」の（2）一般会計歳入内訳が、この年度だけ款2〜10 を「2〜10 地方譲与税等 7,964,000」の1行に" +
      "まとめており、款ごとの額が取れない（歳出の（3）予算総括は13款そろっており正常）。" +
      "代わりの「予算に関する説明書」は、総括ページの金額が1文字も抽出できず款名も別系統で化ける" +
      "（サブセットフォント由来でオフセットが等差でないため復号もできない）。R8〜R4 は同じ資料で収録済み。",
    url: "https://www.city.mito.lg.jp/page/5714.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-13",
  },
  {
    code: "082015", name: "水戸市", dataset: "budget",
    fiscalYears: ["H31"],
    categories: ["broken-text-layer"],
    reason:
      "「当初予算の概要」の款別ページ（物理3〜6ページ）だけテキスト層が壊れており、日本語が1文字も無く" +
      "数字も「9 9 9 * *」のようなラテン文字の並びになる（PDF 全体では46万字が抽出でき、2ページ目には" +
      "日本語が439字あるので全面ではない）。画像ではなく、文字の対応表が壊れている状態。" +
      "発行元の現行サイトにこの年度は無く、外部アーカイブの写しで確認した。",
    url: "https://web.archive.org/web/20220309025719/https://www.city.mito.lg.jp/000271/000273/000282/000367/p020007.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-13",
  },
  {
    code: "402036", name: "久留米市", dataset: "budget",
    fiscalYears: ["H29"],
    categories: ["broken-text-layer"],
    reason:
      "「予算の概要」の一般会計予算（目的別）は H30〜R8 と同じ様式で款別＋前年当初比較を持つが、" +
      "H29 はテキスト層が金額のカンマ・小数点の直後に空白を入れる（市税が「39, 758, 003」・" +
      "利子割交付金が「51, 000」）ため、桁ごとに別の数値として割れて合計が桁違いにずれる。" +
      "pdftotext の -layout・-raw のどちらでも同じ空白が残る（グリフ単位の字送りなので抽出方式では回避できない）。" +
      "数字の間の「, 」を畳む処理を足せば開く見込みだが、既存の全資料への影響を確かめる必要がある。" +
      "H28 以前（発行元は平成16年度まで置いている）は年度ごとに確かめていないため、この記録には含めない。",
    url: "https://www.city.kurume.fukuoka.jp/1100keikaku/2070zaisei/3010yosan/4130yosan29/2017-0224-1528-6.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-12",
  },
  {
    code: "242012", name: "津市", dataset: "budget",
    fiscalYears: ["R5", "R4", "R3", "R2", "H31", "H30", "H29", "H28", "H27", "H26", "H25", "H24", "H23"],
    categories: ["scanned-image"],
    reason:
      "「当初予算書」が H23〜R5 の13年度とも全ページ スキャン画像で、pdftotext の抽出文字数が1ファイル全文で" +
      "300〜1,700字（ノンブル等のみ。R6 以降は約16,000字以上で健全）。同年度の「当初予算の概要」も、" +
      "H30・H31・R2・R4 は末尾3ページ（円グラフ等）にしかテキスト層が無く款別予算額調書のページは画像、" +
      "H20〜H29・R3・R5 の概要は全文0字。決定的パースができない。R8・R7・R6 は同じ資料で収録済み。",
    url: "https://www.info.city.tsu.mie.jp/shisei/zaisei/1005573/1005575.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-12",
  },
  {
    code: "272116", name: "茨木市", dataset: "budget",
    fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason:
      "款別＋前年当初比較を持つのは予算書の事項別明細書 総括だけだが、その（歳出）側は6年度とも" +
      "表全体がベクタのアウトラインで描かれておりテキストが1文字も無い（R8 は当該 XObject の BT が2個＝" +
      "ノンブルのみ・曲線 15,051 本。スキャンではないので pdfimages は0件）。R7・R6 は代わりに OCR レイヤが乗るが" +
      "数字が「107, 400, 000」とカンマ後で分かち書きされ Σ が +6,065,484 ずれて落ちる。" +
      "同じ予算書の事項別明細の款行には健全な款別＋前年度額があり Σ款＝合計が当年度・前年度とも差0 になるが、" +
      "その範囲には合計行が無く、既存パーサは「歳出合計 行が見つかりません」で throw する。" +
      "さらに R8・R5 の明細は ToUnicode 欠落の化け（荒川族）で GARBLE_CHAR_MAP に 項・明・細・書・法・人・" +
      "ゴ・ル・フ・府 の10字が足りず throw し、R3 は数字まで化けて1ページ内に3系統以上の帯がある。" +
      "⇒ マップの追加と「合計行を持たない明細から款行だけ拾う」経路の2点を足せば開く見込み。",
    url: "https://www.city.ibaraki.osaka.jp/kikou/kikaku/zaisei/menu/yosan/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-12",
  },
  {
    code: "272116", name: "茨木市", dataset: "budget",
    fiscalYears: ["R2", "R1", "H30", "H29", "H28", "H27", "H26", "H25"],
    categories: ["format-mismatch"],
    reason:
      "R2 以前は「予算書データ」ページ自体が無く（現存は R8〜R3 の6年）、年度ページにあるのは「当初予算の概要」だけ。" +
      "概要の一般会計予算総括表は（歳入）側にしか前年度額が無く、（歳出）側は款×性質別（人件費・物件費・扶助費…）で" +
      "前年度列が存在しない。R8・R4・R2 で同一構成を確認した。" +
      "なお概要の備考欄「前年度予算」は当初と一致しない（R7 の市税は 50,608,061 だが R6 の当初は 50,360,000）ので、" +
      "概要ルートを採るときは款を1つ見て「当初だ」と判断してはいけない（大津・郡山と同型の3例目）。",
    url: "https://www.city.ibaraki.osaka.jp/kikou/kikaku/zaisei/menu/yosan/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-12",
  },
  {
    code: "392014", name: "高知市", dataset: "budget", fiscalYears: ["R7", "R6"],
    categories: ["parser-unsupported"],
    reason:
      "R7・R6 の巻末［資料］の款別表は、原典の注記「※上段（ ）書きは満期一括償還及び起債借換による影響額を除いた数値」" +
      "のとおり一部の款が3行組（（ ）書きの上段／款名行／本体行）になっており、款の金額が款名行と次行にセル単位で分かれる" +
      "（該当は R7 の歳入19繰入金・22市債・歳入合計と歳出12公債費・歳出合計、R6 の歳入19繰入金・歳入合計と歳出12公債費・" +
      "歳出合計）。列は x が同じで y だけ違うため CropX でも -raw でも組み直せず、既存パーサは throw する" +
      "（静かには壊れない）。座標で行を組み直す改修を足せば開く見込み。R8・R5・R4・R3・H30 は同じ資料で収録済み。",
    url: "https://www.city.kochi.kochi.jp/soshiki/3/yosan07.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-11",
  },
  {
    code: "392014", name: "高知市", dataset: "budget", fiscalYears: ["R2", "H31"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "R2 は当初予算が議会で修正可決された年度で資料が2つに割れている。前年度当初列を持つ「概要」は値が修正前の原案" +
      "（歳入合計 147,600,000）で、しかもテキスト層が全面ガーブル（数字がサブセットフォントの制御文字で固定オフセットの" +
      "帯ではないため decodeGarble も効かない）。可決額を載せた「修正可決後」PDF（合計 147,555,800）は列が" +
      "［原案／修正可決後／差］だけで前年度当初列を持たない。H31 は金額が正しく抽出でき Σ が4系統とも差0 になるが、" +
      "款名が11件化ける（利子割交付金→匏子割交付□・民生費→□生費 など）。U+FFFD は validate の KANNAME_JUNK_RE にも" +
      "部首ゲートにも当たらないため検出されず、目視だけが網。",
    url: "https://www.city.kochi.kochi.jp/soshiki/3/yosan02.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-11",
  },
  {
    code: "242021", name: "四日市市", dataset: "budget", fiscalYears: ["H31"],
    categories: ["broken-text-layer"],
    reason:
      "「当初予算資料」の全ページが ToUnicode 欠落のサブセットフォントで抽出時に化け（平成→ᖹᡂ）、既存の復号帯" +
      "（荒川・豊島族の −0x1D、三重県 R8 の +0x3EAC）のいずれにも乗らない（等差にならずサブセットの並び順に依存する）。" +
      "同年度の「当初予算の概要」は健全だが款別が円グラフの画像だけで表が無い。R8〜R2 は同じ資料で収録済み。",
    url: "https://www.city.yokkaichi.lg.jp/www/contents/1001000000530/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-11",
  },

  {
    code: "472018", name: "那覇市", dataset: "budget",
    fiscalYears: ["R6", "R3", "R2", "H31", "H30"],
    categories: ["broken-text-layer"],
    reason:
      "R6・H31・H30 は「予算に関する説明書」の総括表の数字が ToUnicode を持たない非埋め込みフォントで描かれており、" +
      "抽出時に金額が1つも現れない（漢字も別系統で化ける）。R3・R2 は本文がアウトライン化されていてテキスト層が" +
      "柱のノンブルだけ。いずれも印刷面には表があり、200dpi 描画で R6 の歳入22款・当年度合計 174,789,000 と" +
      "R3 の市税 49,197,273 を目視確認した（公表値は年度をまたいで動いていない）。代替も無い — 「なはしのよさんのはなし」は" +
      "款別でなく、Wayback CDX にも R6 の PDF の捕捉が0件。R8・R7・R5・R4 は同じ資料で収録済み。",
    url: "https://www.city.naha.okinawa.jp/admin/nahashizaisei/1004386/1004391/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-10",
  },
  {
    code: "472018", name: "那覇市", dataset: "budget",
    fiscalYears: ["H29", "H28", "H27", "H26", "H25"],
    categories: ["format-mismatch"],
    reason:
      "掲載されているのは「一般会計予算書」（16〜18ページ・第1表 歳入歳出予算ほか）だけで、" +
      "前年度予算額の列を持つ事項別明細書の総括が含まれない。H28・H27 は加えて文字化け、H26・H25 は CCITT スキャン画像。",
    url: "https://www.city.naha.okinawa.jp/admin/nahashizaisei/1004386/1004391/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-10",
  },
  {
    code: "112089", name: "所沢市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason:
      "当初予算の款別が機械可読で読めるのは議案資料だけだが、R3 のそれは議会修正前の案（歳入歳出 107,440,000千円）。" +
      "可決額は 107,400,000千円で、市が公表する修正内容のとおり歳入款23 市債と歳出款8 土木費が各 △40,000 違う" +
      "（全款を突合して不一致がこの2款だけであることを確認）。R4 資料の前年度列は修正後の値なので、案のまま収録すると" +
      "年度間クロスチェーンが割れる。修正後の款別を載せた機械可読資料は無い（R3 の予算書 PDF はスキャンで、" +
      "読み替え表は別 PDF）。R8〜R4 は同じ議案資料で収録済み。",
    url: "https://www.city.tokorozawa.saitama.jp/shiseijoho/zaisei/yosan/kakotousyoyosan/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-9",
  },
  {
    code: "272078", name: "高槻市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason:
      "「予算の概況」ページは常に直近3年度分しか置かず、落ちた年度は PDF ごとサーバーから消える。R3・R2 の款別 PDF は" +
      "発行元が 404 で、Wayback の CDX にも捕捉が1件も無い（attachment 6本と旧サイトの年度ページを実測）。" +
      "R1 以前はそもそもウェブ掲載の痕跡が見つからない。R8〜R4 は収録済み（R5・R4 は Wayback の写しが唯一の経路）。",
    url: "https://www.city.takatsuki.osaka.jp/soshiki/7/56048.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-9",
  },
  {
    code: "102024", name: "高崎市", dataset: "budget",
    fiscalYears: ["R4", "H31", "H28", "H27", "H24", "H20"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "R4・H31・H28・H27・H24 の「当初予算の概要及び主要事業」は本文の文字がすべてアウトライン化されており" +
      "（pdftotext の抽出に CJK が0字で、取れるのは印字ノンブルだけ。全面スキャンではなく埋め込み画像は装飾のみ）、" +
      "決定的なパースができない。歳入・歳出の款別表と前年当初比較は印刷面には存在する（H31 は 200dpi 描画で" +
      "22款・合計 168,140,000 を目視確認）。H20 は歳入が11区分（交付金＝款3〜9 の合計・その他）に集約されており" +
      "款別歳入ではない。R8〜R5・R3・R2・H30・H29・H26・H25・H23〜H21 の13年度は同じ資料で収録済み。",
    url: "https://www.city.takasaki.gunma.jp/soshiki/15/",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-8",
  },
  {
    code: "232033", name: "一宮市", dataset: "budget",
    fiscalYears: ["R4", "R2", "H31", "H30", "H29", "H28", "H27"],
    categories: ["broken-text-layer"],
    reason:
      "「一般会計予算書及び予算説明書」は7年度ともテキスト層はあるが ToUnicode が欠落しており、款名は" +
      "MS-Mincho サブセットのグリフ ID がそのまま Latin-1 域の文字として出力され、数字は真の字 −0x2A の帯に落ちている。" +
      "荒川・豊島族の GARBLE_CHAR_MAP とは別系統で、サブセット順に依存するため文書ごとにマップが違い共通マップの" +
      "拡張では開かない。R2 は Wayback の捕捉も発行元と同一の化けた PDF。同年度の「予算概要説明資料」は読めるが" +
      "款名ページと金額ページが見開きで分かれる様式で、既存の見開き分岐は金額ページ側にヘッダ除外も合計行での" +
      "打ち切りも通していないため行数が合わず throw する。R8〜R5・R3・H26・H25 は同じ資料で収録済み。",
    url: "https://www.city.ichinomiya.aichi.jp/zaimu/zaisei/1044383/1000242/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-8",
  },
  {
    code: "302015", name: "和歌山市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason:
      "2021-11-30 時点の予算インデックスには令和3年度・令和2年度の年度ページへのリンクがあったが、" +
      "両ページとも現在 404 で、Wayback にも当該ページ・PDF の捕捉が1件も無い（CDX が空）。" +
      "発行元から掲載が消えており、写しも見つからない。R8・R7 は同じ資料で収録済み。",
    url: "https://www.city.wakayama.wakayama.jp/shisei/zaisei/1033880/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-8",
  },
  {
    code: "302015", name: "和歌山市", dataset: "budget", fiscalYears: ["R6", "R5", "R4"],
    categories: ["scanned-image"],
    reason:
      "「予算内示資料」が CCITT グループ4 のスキャン画像でテキスト層を持たない（pdftotext の出力が 73 / 80 / 74 バイト）。" +
      "同じ年度の議会提出議案 PDF も同じスキャンで代替にならない。R3・R2 は年度ページが現行サイトから削除され" +
      "Wayback にも捕捉が無い。R8・R7 は同じ資料で収録済み。",
    url: "https://www.city.wakayama.wakayama.jp/shisei/zaisei/1033880/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-8",
  },
  {
    code: "232017", name: "豊橋市", dataset: "budget", fiscalYears: ["R7", "R4", "R2"],
    categories: ["parser-unsupported"],
    reason:
      "原典は健全だが既存パーサが款を取りこぼす。豊橋は前年度補正の前倒し繰越を含む額を括弧で上段に置く様式で、" +
      "両年度とも括弧がある行は既存の折返し分岐が拾うのに、片側だけ括弧の行では款名行の整数が1個になり" +
      "どの分岐にも入らず行ごと落ちる（R7 は歳出款2、R4 は歳入款16・21・23＋歳出款8・10、R2 は歳出款10。" +
      "合計行が同じ形になる年度もある）。Σ が割れるのでパーサは throw し、静かには壊れない。" +
      "片側だけ括弧の行を組む opt-in を足せば開く見込みで、開けば豊橋は R8〜R2 の7年度が連続する。" +
      "R8・R6・R5・R3 は同じ資料で収録済み。",
    url: "https://www.city.toyohashi.lg.jp/8815.htm",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-8",
  },
  {
    code: "232017", name: "豊橋市", dataset: "budget", fiscalYears: ["H31", "H30", "H29", "H28"],
    categories: ["broken-text-layer", "scanned-image"],
    reason:
      "「予算概要説明資料」は H31・H30 が PDF のテキスト層の全文字 U+FFFD（ToUnicode が無く、固定オフセットの" +
      "化けでもないため decodeGarble でも復元できない）、H29・H28 はスキャン画像で pdftotext が本文0文字。" +
      "R8・R6・R5・R3 は同じ資料で収録済み。",
    url: "https://www.city.toyohashi.lg.jp/8815.htm",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-8",
  },
  {
    code: "422011", name: "長崎市", dataset: "budget", fiscalYears: ["R6", "R4", "R3", "H31", "H28"],
    categories: ["broken-text-layer", "scanned-image", "format-mismatch"],
    reason:
      "R6・R4 は ToUnicode 欠落の化け（荒川・豊島と同一族の −0x1D 帯）で、GARBLE_CHAR_MAP に漢字約72字の追加が要る" +
      "（追加すれば開く見込み。数字だけ自前復号して前年度列と一致することは偵察が確認）。R3 はさらに表題行だけ +0x3EAC の" +
      "別の帯が混在し、decodeGarbleBand が側ごとに1オフセットしか取れないためマップ追加だけでは開かない（三重 R8 型）。" +
      "H31 は CCITT スキャンでテキスト層が無い。H28 は刊行物自体は自己整合するが、H29 の前年度列と民生費・地方交付税の" +
      "2款が各 −1,380 ずれており（議会修正前の値と考えられる・宇都宮 R3 と同型）、収録すると年度間クロスチェーンが割れる。" +
      "R8・R7・R5・R2・H30・H29 は同じ資料で収録済み。",
    url: "https://www.city.nagasaki.lg.jp/life/7/52/",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-7",
  },
  {
    code: "452017", name: "宮崎市", dataset: "budget", fiscalYears: ["H31", "H30", "H29", "H28", "H27"],
    categories: ["format-mismatch"],
    reason:
      "「当初予算案の概要」の同じ表は H31 以前も存在し既存パーサで読めるが、単位が百万円で、さらに旧宮崎市域と" +
      "清武町域の2組の列が右に続く様式になっている。R2 の前年度列（千円の実額）と款単位で一致しないため、" +
      "収録すると年度間クロスチェーンが R2↔H31 で割れる（H31 の前年度列も「肉付け後」）。R8〜R2 は千円の同型で収録済み。" +
      "H26 以前も同じ様式（H27 で実測）。",
    url: "https://www.city.miyazaki.miyazaki.jp/city/finance/budget/",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-6",
  },
  {
    code: "232114", name: "豊田市", dataset: "budget", fiscalYears: ["R3", "R2", "H31"],
    categories: ["scanned-image"],
    reason:
      "当初予算関連資料・予算説明書とも CCITT スキャンで pdftotext が0〜43文字しか返さない（発行元からは削除済みで、" +
      "Wayback とオープンデータカタログの写しも同一のスキャン）。H30〜H28 は Wayback にテキスト層つきで残り同じ設定で" +
      "読めるが、R3・R2 が埋まらないので年度の鎖が切れる。R8〜R4 は同じ資料の健全な版で収録済み。",
    url: "https://www.city.toyota.aichi.jp/shisei/yosan/1073321/1004776.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-6",
  },
  {
    code: "272035", name: "豊中市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "款別歳入歳出＋前年当初比較の資料がウェブに無い。年度ページが載せる予算書・予算説明書の総括は本文が CCITT スキャン画像で" +
      "pdftotext がノンブルしか返さず、R3〜R8 と R1・H30 にある「各会計款別内訳」（議案参考資料／単体 PDF）は R2 だけ掲載が無い" +
      "（予算ページ・議会の令和2年案件ページとも）。この欠落で年度間クロスチェーンが R3〜R8 と R1・H30 の2本に割れる。",
    url: "https://www.city.toyonaka.osaka.jp/joho/zaisei/yosan/reiwa2yosan.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-6",
  },
  {
    code: "162019", name: "富山市", dataset: "budget", fiscalYears: ["H26", "H25"],
    categories: ["broken-text-layer"],
    reason:
      "議案概要の「歳入 款別構成」は、款10 地方交付税の金額が原典のテキスト層でセル内2行に分断されており" +
      "（21 400 ＋ ,400,000）、歳入Σが 21,399,979千円（H25 は 21,649,979千円）不足する。既存の joinWrappedAmounts は" +
      "末尾がカンマのトークンを前提にしているので効かない。歳出側は健全。H24 以前の議案概要には款別構成の表そのものが" +
      "無い（H24〜H18 を全部取って実測）。R8〜H27 は同じ資料で収録済み。",
    url: "https://www.city.toyama.lg.jp/shisei/yosan/1010829/1003081.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-6",
  },
  {
    code: "212016", name: "岐阜市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2", "H31", "H30"],
    categories: ["scanned-image"],
    reason:
      "予算説明書が R5 はスキャン＋OCR で、-layout は数字の並びが崩れ -raw は1文字ずつ空白区切り（6 7 , 1 3 5 , 9 6 2）に" +
      "なるため金額として読めず、款名にも OCR 誤りがある（利子割交付金 → 利 子 割 父 『 付 金）。R4 以前はテキスト層が無い" +
      "（CCITT の画像のみ）。年度ページ本文には HTML の款別表があるが金額が「634億3,349万5千円」形式で既存パーサでは読めず、" +
      "さらに R1 の前年度列は原典自身が「当初＋6月補正」と注記している（H30 が骨格予算）。R8・R7・R6 は健全な版で収録済み。",
    url: "https://www.city.gifu.lg.jp/info/zaisei/1007720/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-6",
  },
  // ==== 中核市 第4弾（2026-08-23・loop.md 第5巡・docs §13-5）==================================
  {
    code: "172014", name: "金沢市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "H30"],
    categories: ["scanned-image"],
    reason:
      "「金沢市予算概要」の一般会計款別表が R8・R7・R6 は CCITT スキャン＋OCR のテキスト層で、金額が壊れて読めない" +
      "（84,497,1801・46.フ など）。H30 は文字が図形化されていて pdftotext が款別表のページから何も返さない。" +
      "代替の「予算のあらまし」は歳入が原典の時点で12区分に集約されており（交付金＝款3〜11の合計、その他＝寄附金・" +
      "繰越金・諸収入等の合計）款別歳入ではないため採らない。R6 はあらまし自体が発行元から消え魚拓にも無い。" +
      "R5・R4 は同じ資料の健全な版で収録済み。",
    url: "https://www4.city.kanazawa.lg.jp/shiseijoho/gyozaisei/zaisei_yosan_kessan/2/13057.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-5",
  },
  {
    code: "132098", name: "町田市", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason:
      "予算書がウェブに載っているのは R8 の年度ページだけで、R7 以前は「予算概要説明書」しか無い。" +
      "その歳出（目的別）内訳表が「金額行 → 款番号＋款名行 → 構成比行」の3行組みで、款名行に整数が1つも無いため" +
      "既存パーサが款を1件も抽出できず throw する（R7・R6・R5・R4・R3・R2 の各歳出ページに try-parse を当てて実測）。" +
      "歳入側は単行なので読める。倉敷 R7 と同じ「3行組み」の型で、パーサに opt-in を足せば開く見込み。",
    url: "https://www.city.machida.tokyo.jp/shisei/gyouzaisei/siyosan/index.html",
    checkedOn: "2026-08-23", ref: "docs/data-sources.md §13-5",
  },
  // ==== 中核市 第3弾（2026-08-22・loop.md 第4巡・docs §13-4）==================================
  {
    code: "332020", name: "倉敷市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["parser-unsupported"],
    reason:
      "当初予算概要版 p.5 の歳出（目的別）だけが「前年度額の行 → 款名＋当年度額の行 → 括弧書きの補正後比較の行」の3行組みで、" +
      "款行が整数1個・前年度行が名前なし整数1個になり、既存パーサでは款行が1件も取れない（歳入 p.3 は読める）。" +
      "他の年度（R8・R6〜R3）は同じ資料の通常の1行組みで収録済み。",
    url: "https://www.city.kurashiki.okayama.jp/cityinfo/finance/1011778/1015416.html",
    checkedOn: "2026-08-22", ref: "docs/data-sources.md §13-4",
  },
  {
    code: "272272", name: "東大阪市", dataset: "budget", fiscalYears: ["R6", "R5", "R4"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算書の事項別明細書 総括（R6/R5/R4 とも p.17〜）は本文がアウトライン化された図形で、" +
      "PDF の内容ストリームがパス（m/l/c）だけ・文字は各ページのノンブル1個・画像0枚＝テキスト層が無く決定的パース不可。" +
      "R4 の予算書は現行サイトから消えており WARP（2024-08）にしか無い。R3 以前は予算書が未掲載で、" +
      "「予算の概要」は性質別・財源別の表のみ＝款別資料が存在しない。R8・R7 は同じ資料で収録済み。",
    url: "https://www.city.higashiosaka.lg.jp/0000000529.html",
    checkedOn: "2026-08-22", ref: "docs/data-sources.md §13-4",
  },
  {
    code: "272272", name: "東大阪市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason:
      "R3 以前は予算書（事項別明細書の総括）がウェブ未掲載で、掲載されている「予算の概要」は性質別・財源別の表のみ" +
      "（市税・地方交付税など款名に似た行が並ぶが款別ではない）。R3 の概要は Wayback と WARP にも同じ構成で残っており、" +
      "款別＋前年当初比較の資料が存在しない。R2 以前は未確認。",
    url: "https://www.city.higashiosaka.lg.jp/0000000529.html",
    checkedOn: "2026-08-22", ref: "docs/data-sources.md §13-4",
  },
  {
    code: "442011", name: "大分市", dataset: "budget", fiscalYears: ["H28", "H27", "H26", "H25", "H24"],
    categories: ["scanned-image", "broken-text-layer"],
    reason:
      "「当初予算（案）の概要」PDF が H28・H27・H24 は複合機スキャン（テキスト層なし）、H26・H25 は Canon の OCR で" +
      "見出し〈歳入〉や金額が壊れている（「苗日」「∠ゝ 12,770,000」）。R8〜H29 は同じ資料で収録済み。",
    url: "https://www.city.oita.oita.jp/shisejoho/kekakuzaise/shinozaise/yosan/index.html",
    checkedOn: "2026-08-22", ref: "docs/data-sources.md §13-4",
  },
  // ==== 中核市 第2弾（2026-08-22・loop.md 第2巡→第3巡・docs §13-3）=========================
  // 宇都宮・西宮の parser-unsupported は #226 の改修で収録できたため外した（第3巡）。残るのは原典側の事情だけ。
  {
    code: "092011", name: "宇都宮市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason:
      "「当初予算案の大綱」は議会修正前の「案」（一般会計 229,000,000千円）で、可決された当初予算は修正後の 229,140,000千円" +
      "（同ページの「令和３年第２回市議会定例会予算（修正案）総括表」）。R4 の大綱の前年度列と市統計書 17-3 はどちらも" +
      "修正後なので、案のまま収録すると年度間のクロスチェックが R4↔R3 で食い違う（歳入4款・歳出 教育費 +140,000）。" +
      "修正後の款別は統計書 17-3 XLSX（CC BY）にあるが別様式で未収録。R8〜R4・R2〜H28 は同じ資料で収録済み。",
    url: "https://www.city.utsunomiya.lg.jp/shisei/johokokai/zaisei/1010664.html",
    checkedOn: "2026-08-22", ref: "docs/data-sources.md §13-3",
  },
  // ==== 中核市（2026-08-22・loop.md 第1巡・docs §13）==============================
  {
    code: "112038", name: "川口市", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3"],
    categories: ["scanned-image"],
    reason:
      "年度ページの「予算概要」PDF（R7_yosanngaiyou.pdf ほか）は DocuWorks 出力の非テキスト PDF で、" +
      "pdftotext の全文が 55〜63 文字しか無い（R7 63・R6 57・R5 55・R4 59・R3 61）。" +
      "R7 の「当初予算書 一般会計」（426p）も同様で、Wayback の R7 写しも同一バイナリ。" +
      "R8 は同名の PDF にテキスト層があり収録済み。R2 以前は年度一覧に無い。",
    url: "https://www.city.kawaguchi.lg.jp/soshiki/01020/030/3/index.html",
    checkedOn: "2026-08-22", ref: "docs/data-sources.md §13",
  },
  // ==== 横浜市の款項目節（2026-08-02・#191・docs §8d-2）=============================
  {
    code: "141003", name: "横浜市", dataset: "detail", fiscalYears: ["R7"],
    categories: ["format-mismatch"],
    reason:
      "款項目節 CSV の歳入だけが歳出より 379,539千円 大きく、同じ CSV の中で歳入 Σ ≠ 歳出 Σ になっている" +
      "（一般会計 1,984,787,527 対 1,984,407,988）。予算は均衡編成なので資料内部で矛盾している。" +
      "既収録の款別・R8 の前年度列とは歳出側だけが一致するため、歳入 CSV が単独で外れていると考えられる。" +
      "原因は未確認。R8・R6 は同じ資料で差0 なので収録済み。",
    url: "https://www.city.yokohama.lg.jp/city-info/zaisei/jokyo/yosan/r7/r7.files/r7sainyu_saisyutsu.zip",
    checkedOn: "2026-08-02", ref: "docs/data-sources.md §8d-2",
  },
  // ==== 横浜市の款項目（XLSX 版・2026-08-03・#192・docs §8d-3）======================
  {
    code: "141003", name: "横浜市", dataset: "detail", fiscalYears: ["R2", "H31"],
    categories: ["format-mismatch"],
    reason:
      "予算に関する説明書 XLSX の「前年度」列が、歳入と歳出で合計が食い違っている" +
      "（R2 は歳入 1,759,429,383 対 歳出 1,761,506,383 で差 2,077,000、" +
      "H31 は歳入 1,713,697,299 対 歳出 1,726,435,299 で差 12,738,000）。" +
      "当年度の列は両側とも一致し既収録の款別とも差0 なので、前年度列だけが外れている。" +
      "前年度列こそがこの資料を CSV 版より優先して収録する理由なので、そこが検証できない年度は入れない。" +
      "原因は未確認。R5・R4・R3 は同じ資料で両列とも差0 なので収録済み。",
    url: "https://www.city.yokohama.lg.jp/city-info/zaisei/jokyo/yosan/r2/r2.files/r2ippan.zip",
    checkedOn: "2026-08-03", ref: "docs/data-sources.md §8d-3",
  },
  // ==== 山梨県内の市（2026-07-14・docs §「山梨県内 budget 市を横に拡大」）===========
  {
    code: "192074", name: "韮崎市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason: "当初予算の一般会計は円グラフのみで、款別の表が資料に無い。",
    checkedOn: "2026-07-14", ref: "docs/data-sources.md 山梨県内 budget 市を横に拡大",
  },
  {
    code: "192104", name: "甲斐市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason: "当初予算の一般会計は円グラフのみで、款別の表が資料に無い。",
    checkedOn: "2026-07-14", ref: "docs/data-sources.md 山梨県内 budget 市を横に拡大",
  },
  {
    code: "192058", name: "山梨市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["scanned-image"],
    reason: "当初予算の概要がスキャン画像 PDF でテキスト層が無い（R8 は未公開）。",
    checkedOn: "2026-07-14", ref: "docs/data-sources.md 山梨県内 budget 市を横に拡大",
  },
  {
    code: "192147", name: "中央市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason: "公開されているのは269ページの予算説明書のみで、款別の概況表が無い。",
    checkedOn: "2026-07-14", ref: "docs/data-sources.md 山梨県内 budget 市を横に拡大",
  },
  {
    code: "192121", name: "上野原市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason: "款別＋前年比較はあるが HTML のみで PDF が無く、かつ前年（R7）が骨格予算。",
    checkedOn: "2026-07-14", ref: "docs/data-sources.md 山梨県内 budget 市を横に拡大",
  },
  {
    code: "192082", name: "南アルプス市", dataset: "projects", fiscalYears: ["R8"],
    categories: ["no-material"],
    reason: "公開されているのは377ページの予算書本編（事項別明細書）のみで、主な事業の一覧が無い。",
    checkedOn: "2026-07-14", ref: "docs/data-sources.md §7",
  },

  // ==== 東京特別区（docs §10 の「収録できなかった年度と理由」）=====================
  {
    code: "131016", name: "千代田区", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported"],
    reason:
      "pdftotext -layout が款を静かに落とす（保健福祉費が丸ごと消える）。原典は壊れておらず -tsv には座標付きで存在するが、" +
      "読むには抽出モード・行の許容幅・括弧付きの第2系列の3つのオプションが要り、1年度のために足すには割に合わないと判断して見送った。" +
      "別の資料が同じ仕組みを要求したら再開する。",
    url: "https://web.archive.org/web/20210620211256if_/https://www.city.chiyoda.lg.jp/documents/27081/r3yosangaikyo_1.pdf",
    checkedOn: "2026-07-17", ref: "docs/data-sources.md §10・registry の千代田ブロック",
  },
  {
    code: "131130", name: "渋谷区", dataset: "budget", fiscalYears: [], fyUpTo: "R4",
    categories: ["format-mismatch"],
    reason:
      "予算説明書 PDF の公表が R5 開始。R4 以前の HTML は款別はあるが前年度額の列が無く（増減率のみ）、" +
      "当初予算（款別＋前年当初比）の要件を満たさない。消えたのではなく最初から無いことを Wayback で確認済み。",
    checkedOn: "2026-07-16", ref: "docs/data-sources.md §10",
  },
  {
    code: "131164", name: "豊島区", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason:
      "原本のレイヤに OCR のレイヤが重なり数字が壊れる（ー70,593,082 ＝ 170,593,082）。置換が一貫しておらず、" +
      "同じ区の R4・R2 を救った復号（決定論的な文字マップ）でも直せなかった。",
    checkedOn: "2026-07-22", ref: "docs/data-sources.md §10d・§10e",
  },
  {
    code: "131164", name: "豊島区", dataset: "budget", fiscalYears: [], fyUpTo: "H28",
    categories: ["scanned-image"],
    reason: "分冊の総括表にテキスト層が無い（画像）。",
    checkedOn: "2026-07-22", ref: "docs/data-sources.md §10d",
  },
  {
    code: "131059", name: "文京区", dataset: "budget", fiscalYears: ["H25"],
    categories: ["scanned-image"],
    reason:
      "現行サイトの H25 がスキャン＋OCR で、歳入合計の行が見つからず parse が止まる。Wayback の捕捉も0件で別版が無い。" +
      "前後の H26・H24 は収録済み。",
    checkedOn: "2026-07-17", ref: "docs/data-sources.md §10j",
  },
  {
    code: "131172", name: "北区", dataset: "budget", fiscalYears: ["H25"],
    categories: ["parser-unsupported"],
    reason:
      "-layout は款15 都支出金を2行に割り（Σ が 7,249,317 千円不足）、-raw は合計行の金額がラベルより前に出て止まる。" +
      "どちらの抽出モードでも取れなかった。前後の H24・H26 は収録済み。",
    checkedOn: "2026-07-17", ref: "docs/data-sources.md §10l",
  },
  {
    code: "131024", name: "中央区", dataset: "budget", fiscalYears: [], fyUpTo: "H28",
    categories: ["no-material"],
    reason: "現行サイトに存在しない（年度一覧の最古が H29）。Wayback／WARP は未探索。",
    checkedOn: "2026-07-17", ref: "docs/data-sources.md §10・§10f",
  },
  {
    code: "131083", name: "江東区", dataset: "budget", fiscalYears: [], fyUpTo: "H27",
    categories: ["no-material"],
    reason: "現行サイトに存在しない（年度一覧の最古が H28）。Wayback／WARP は未探索。",
    checkedOn: "2026-07-17", ref: "docs/data-sources.md §10・§10f",
  },
  {
    code: "131113", name: "大田区", dataset: "budget", fiscalYears: [], fyUpTo: "H19",
    categories: ["no-material"],
    reason: "現行サイトに存在しない（年度一覧の最古が H20）。Wayback／WARP は未探索。",
    checkedOn: "2026-07-17", ref: "docs/data-sources.md §10・§10f",
  },
  {
    code: "131229", name: "葛飾区", dataset: "budget", fiscalYears: [], fyUpTo: "H27",
    categories: ["no-material"],
    reason:
      "現行サイトに存在しない（年度インデックスの予算概要の最古が H28。2026-07-22 に全件を実際に辿って確認）。" +
      "Wayback／WARP は未探索。",
    checkedOn: "2026-07-22", ref: "docs/data-sources.md §10・§10f",
  },
  {
    code: "131091", name: "品川区", dataset: "budget", fiscalYears: ["R3", "H31", "H30"],
    categories: ["scanned-image"],
    reason: "スキャン＋OCR で崩れている。発行元が近年までスキャン入稿のため、WARP を掘っても同じスキャンしか出ない見込み。",
    checkedOn: "2026-07-23", ref: "docs/data-sources.md §10s",
  },
  {
    code: "131091", name: "品川区", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer", "scanned-image"],
    reason:
      "歳出の総括は豊島区と同型のガーブルで復号できるが、歳入の総括はスキャン＋OCR の崩れ（数字が行割れ・l／I の混入）で別の破損型。" +
      "片側だけでは収録できない。",
    checkedOn: "2026-07-23", ref: "docs/data-sources.md §10s",
  },
  {
    code: "131091", name: "品川区", dataset: "budget", fiscalYears: ["H29"],
    categories: ["scanned-image"],
    reason: "OCR の無いスキャン。",
    checkedOn: "2026-07-23", ref: "docs/data-sources.md §10s",
  },
  {
    code: "131091", name: "品川区", dataset: "budget", fiscalYears: [], fyUpTo: "H28",
    categories: ["no-material"],
    reason: "事項別明細書が未掲載。",
    checkedOn: "2026-07-23", ref: "docs/data-sources.md §10s",
  },
  {
    code: "131199", name: "板橋区", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image", "broken-text-layer"],
    reason:
      "予算の概要を含め、その年度の資料がすべてスキャン画像または ToUnicode 欠落で、テキストとして取り出せない" +
      "（Wayback の捕捉でも実測）。H31 以前は実ファイル未検査。",
    checkedOn: "2026-07-23", ref: "docs/data-sources.md §10t",
  },
  {
    code: "131032", name: "港区", dataset: "budget", fiscalYears: ["H29", "H24"],
    categories: ["parser-unsupported"],
    reason: "震災復興基金の括弧2段組で合計行が割れる（どちらの年度も抽出が止まる）。",
    checkedOn: "2026-07-18", ref: "docs/data-sources.md §10n",
  },
  {
    code: "131237", name: "江戸川区", dataset: "report", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason:
      "主要施策の成果の R6 は、R5 版が丸ごと不可視のレイヤで重なっており、pdftotext が -layout／-tsv とも2版を混ぜて返す。" +
      "可視レイヤだけを抜く一般的な方法は見つかっていない。",
    checkedOn: "2026-07-16", ref: "docs/data-sources.md §10h",
  },
  {
    code: "131237", name: "江戸川区", dataset: "report", fiscalYears: ["H30", "H29"],
    categories: ["broken-text-layer"],
    reason:
      "主要施策の成果の ToUnicode が部分破損しており、事業名・所管課は読めるが表の半角数字が丸ごと欠落する" +
      "（成果指標の実績値が取れない）。",
    checkedOn: "2026-07-16", ref: "docs/data-sources.md §10h",
  },

  // ==== 政令指定都市（docs §8）====================================================
  {
    code: "271403", name: "堺市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "歳入だけがフォントの ToUnicode を持たず数字が丸ごと脱落する（歳出のページは無傷）。",
    checkedOn: "2026-07-16", ref: "docs/data-sources.md §8m",
  },
  {
    code: "271403", name: "堺市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer"],
    reason: "全面が文字化けし（➨ࠉ㈈ᨻつᶍẚ㍑⾲）、数字も脱落する。",
    checkedOn: "2026-07-16", ref: "docs/data-sources.md §8m",
  },
  {
    code: "341002", name: "広島市", dataset: "report", fiscalYears: ["R6", "R5", "R4", "R3", "R2", "R1"],
    categories: ["scanned-image"],
    reason:
      "「主要な施策の成果」はウェブ掲載されているがスキャン OCR で、同一の数値が 489,884 と 489,384 に化ける（R6 民生関係で実測）。",
    checkedOn: "2026-07-16", ref: "docs/data-sources.md §8g",
  },
  {
    code: "121002", name: "千葉市", dataset: "report", fiscalYears: [], fyNote: "ウェブ掲載されている年度",
    categories: ["broken-text-layer"],
    reason:
      "成果説明書はウェブ掲載されているが、ToUnicode 欠落で金額セルの数字が丸ごと脱落する一方、本文の説明文中の数字は出るため" +
      "「一部だけ正しい」状態になる。",
    checkedOn: "2026-07-16", ref: "docs/data-sources.md §8k",
  },

  // ==== 都道府県エンティティ（docs §11）===========================================
  {
    code: "280003", name: "兵庫県", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material", "format-mismatch"],
    reason:
      "歳入の款別がウェブ上に存在しない。当初予算の別冊は歳出13款＋前年当初を持つが、歳入は「県税等／地方特例交付金等／" +
      "地方交付税等／国庫支出金／県債／その他の収入」の6財源区分だけで、予算書・予算に関する説明書はウェブ公開されていない" +
      "（県議会の議案ページ・予算特別委員会・会計課の決算書ページをすべて確認）。6区分を款として載せることはしない。",
    checkedOn: "2026-07-25", ref: "docs/data-sources.md §11b",
  },
  {
    // 小田原市（142069）。R5〜R8 は予算書の「一般会計予算額構成比一覧表」で収録済み。R4 以前の予算書は
    // すべてスキャン画像（自分で実測: 先頭40ページの文字数0・数字0・フォント0、各ページ1画像。H30 だけ140dpi の分割画像）。
    // 予算特別委員会の「予算説明資料」も R4 は款別表なし・R3〜H31 は画像で代替にならない。H25 以前は予算書の掲載自体が無い。
    code: "142069", name: "小田原市", dataset: "budget",
    fiscalYears: ["R4", "R3", "R2", "H31", "H30", "H29", "H28", "H27", "H26"],
    categories: ["scanned-image"],
    reason:
      "予算書 PDF（R4: 226p・R3: 612p・R2: 614p・H31: 584p・H30: 592p・H29: 584p・H28: 589p・H27: 588p・H26: 58p）が" +
      "すべて紙のスキャン画像で、pdftotext の出力が先頭40ページで0文字・埋め込みフォント0・各ページ1画像。" +
      "款別＋前年度比較の表（一般会計予算額構成比一覧表・事項別明細書の総括）は紙面にはあるが機械可読でない。" +
      "予算特別委員会の予算説明資料（H28〜R8）も R4 はテキスト層があるが款別表が無く、R3 以前は画像。",
    checkedOn: "2026-09-03", ref: "docs/data-sources.md §13-22",
  },
  {
    // 宇治市（262048）。当初予算資料は「予算概要」（H22〜R8 の17年）と「一般会計予算書および予算説明書」（H31〜R8 の8年）と
    // 豊富だが、**全27ファイルが複合機スキャン**（Producer: RICOH MP 6055 / KONICA MINOLTA bizhub 654e / SkyPDF）。
    // 自分で実測: 予算書8本は文字0・数字0・フォント0・各ページ1画像。概要17本は文字0〜275（ページ番号スタンプのみ）・数字0。
    // 唯一テキスト層がある R8 市長記者会見資料には款別表が無い。⚠ 成果説明書（H22〜R6・Word 生成・テキスト層あり）と
    // 決算概要はテキスト層があるので、事業報告の系列は将来の候補。
    code: "262048", name: "宇治市", dataset: "budget",
    fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2", "R1", "H30", "H29", "H28", "H27", "H26", "H25", "H24", "H23", "H22"],
    categories: ["scanned-image"],
    reason:
      "「予算概要」（H22〜R8 の17年分）と「一般会計予算書および予算説明書」（H31〜R8 の8年分）がいずれも複合機スキャンの" +
      "1ページ1画像 PDF（CCITT 200dpi）で、pdftotext の出力はページ番号スタンプまたは空（予算書8本は0文字・埋め込みフォント0）。" +
      "款別＋前年度比較の表自体は存在する（予算書 物理 p.13/14 の事項別明細書 総括・予算概要の第4表/第6表）が機械可読でない。" +
      "try-parse は「歳入」の見出しがありませんで throw する（R8・H31 実測）。",
    checkedOn: "2026-09-03", ref: "docs/data-sources.md §13-22",
  },
  {
    // 鳥取市（312011）。款別総括（歳入22款・歳出12款・本年度/前年度/比較）は予算書「歳入歳出予算事項別明細書 １総括」にあるが、
    // 予算書は R8〜R4 の分冊が全部スキャン画像（自分で実測: 文字0・フォント0・Producer eDocument Library 2.6）。R3 以前の予算書は未取得。
    // テキスト層のある「予算（案）の概要」（R8〜H26・13年）は歳出12款は揃うが、歳入が10区分の集約表（①市税 ２地方交付税 ３地方特例交付金
    // ４地方譲与税等 ⑤分担金･負担金 ⑥使用料･手数料 ７国･県支出金 ⑧財産収入 ９市債 ⑩その他）で款ごとの額が取れない
    // （偵察が総括の画像と突合: 地方譲与税等＝款2〜9＋12の和・その他＝款18〜21の和）。大阪府「10区分再分類表」・水戸 R3 と同型。
    // ⚠ 同じ概要 p.1 の性質別歳出・自主/依存の計が款別歳出と同じ Σ ＝ページ取り違えが差0 で通る型。
    // ⚠ 「資料2 歳入・歳出の主な増減」（テキスト層あり）に22款の額が矢印様式で散在しており、新パーサを書けば再構成できる余地はある
    //    （地方譲与税は4譲与税の和・繰入金は①＋②の和で復元）。判断が変われば記録を外す。
    // ⚠ ライセンスは PDL1.0（公共データ利用規約）＝ open。骨格予算は R8・R4（市長選）で原典明記。
    code: "312011", name: "鳥取市", dataset: "budget",
    fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2", "H31", "H30", "H29", "H28", "H27", "H26"],
    categories: ["format-mismatch", "scanned-image"],
    reason:
      "款別総括（歳入22款・歳出12款・本年度/前年度/比較）は予算書「歳入歳出予算事項別明細書 １総括」にあるが、" +
      "予算書は R8〜R4 の実測で全分冊がスキャン画像（pdftotext 0字・埋め込みフォント0・Producer は eDocument Library 2.6）。" +
      "テキスト層のある「予算（案）の概要」（R8〜H26）は歳出12款は揃うが、歳入が市税・地方交付税・地方特例交付金・地方譲与税等・" +
      "分担金負担金・使用料手数料・国県支出金・財産収入・市債・その他の10区分に集約されており款ごとの額が取れない（H26〜H31 は「地方譲与税等」が「その他交付金」の名・R3〜H26 の WARP 版も同じ10区分を実測）。",
    checkedOn: "2026-09-03", ref: "docs/data-sources.md §13-22",
  },
  {
    // 鎌倉市（142042）。R8・R7 は「予算に関する説明書」の総括で収録済み。R6 以前の同じ説明書は機械可読でない（自分で実測）。
    // ⚠ オープンデータ CSV（R6〜H16・CC BY 4.0・節レベル）は別ルートとして存在する。`査定現在額` の Σ は当初総額に一致するが
    //   `前年当初額` は R5 以外で Σ が合わない（R6 歳出は 456 行が 0）＝前年度列を印字した一次資料ではない。
    //   前年度を前年度 CSV から組む「年度チェーン」設計を採るかは判断待ち（採れば R6〜H16 が開く・§13-23）。
    code: "142042", name: "鎌倉市", dataset: "budget",
    fiscalYears: ["R6", "R5", "R4", "R3", "R2", "H31", "H30"],
    categories: ["scanned-image", "broken-text-layer"],
    reason:
      "「一般会計予算に関する説明書」の総括（p.5 歳入・p.6 歳出）は R6・H31・H30 が画像のみ（p.5-6 の pdftotext 文字数6＝ノンブルだけ・" +
      "各ページ1画像）。R5〜R2 は OCR 層があるが「歳」が「'」「.」「威」に化けて合計行のラベルが崩れ try-parse が throw し、" +
      "数字も l,8i9,223（正 1,819,223）の型で壊れる（R5 寄附金の前年度額で実測）。R8・R7 だけがネイティブテキスト。",
    checkedOn: "2026-09-09", ref: "docs/data-sources.md §13-23",
  },
  {
    // 浦安市（122271）。R8〜R3 は予算書の総括で収録済み。⚠ R2 の予算書もスキャンだが「当初予算案の概要」に款別表があり、
    // 皆減行の `－` 構成比が dashAsZero で整数列をずらす**パーサ側の都合**で読めないだけなので記録しない（§13-23 に申し送り）。
    // H30・H27〜H20・H18〜H16 も概要/一般会計予算 PDF に款別表がある（横展開優先で未収録）ので記録しない。
    code: "122271", name: "浦安市", dataset: "budget",
    fiscalYears: ["R1", "H29", "H28", "H19"],
    categories: ["scanned-image"],
    reason:
      "予算書がスキャン画像（自分で実測: R1 139p・H29 152p・H28 152p の先頭40ページで金額らしい数字が0個・各ページ1画像）で、" +
      "代替になる「当初予算案の概要」も R1（96p・先頭40p 256字）・H29（36p・228字）は全頁画像、H28 は歳入目的別の p.12 だけが画像" +
      "（7字・1画像）で歳入が取れない。H19 の概要は80p で0字（全頁画像）、他に款別資料が無い。",
    checkedOn: "2026-09-09", ref: "docs/data-sources.md §13-23",
  },
  {
    // 出雲市（322032）。R8・H30〜H26・H24・H23・H18 は「予算の概要」で収録済み。⚠ R7〜H31・H25・H22〜H20 は資料はあるが
    // 既存パーサの都合（字間スペース・皆減の内数行・空セル）で読めないだけなので記録しない（§13-23 に申し送り）。H17 は PDF が無く
    // 年度ページ HTML に総額のみ（未収録・未確認のため記録しない）。
    code: "322032", name: "出雲市", dataset: "budget", fiscalYears: ["H19"],
    categories: ["scanned-image"],
    reason: "「一般会計・特別会計予算の概要」（H19yosan.pdf・27p）がスキャン画像で、pdftotext の出力は空白と改ページのみ（可読文字0）・画像462（各ページ十数枚の帯画像）。",
    checkedOn: "2026-09-09", ref: "docs/data-sources.md §13-23",
  },
  {
    // 苫小牧市（012131）。R8〜H29・H26・H25 は「一般会計予算書」の総括で収録済み。H28・H27 の予算書は全ページ画像（自分で実測）。
    // ⚠ H28 の「主要事業の概要」等に款別の当初額があるかは未確認（予算書が読めない理由だけを書く）。
    code: "012131", name: "苫小牧市", dataset: "budget", fiscalYears: ["H28", "H27"],
    categories: ["scanned-image"],
    reason:
      "「一般会計予算書」（H28: 257p・H27: 249p）が全ページスキャン画像で、総括のページ（p.13〜14）の pdftotext 出力が0字・埋め込みフォント0・各ページ1画像。",
    checkedOn: "2026-09-09", ref: "docs/data-sources.md §13-24",
  },
  {
    // 新座市（112305）。R8〜R5・H29〜H25 は予算書の総括、R2 は予算概要で収録済み。4年度は予算書も概要もスキャン（自分で実測）。
    code: "112305", name: "新座市", dataset: "budget", fiscalYears: ["R4", "R3", "H31", "H30"],
    categories: ["scanned-image"],
    reason:
      "「一般会計予算書」も「予算概要」もスキャン画像で、pdftotext で金額が1つも出ない（先頭40ページで R4 予算書 0字・画像176／概要 16字、" +
      "R3 予算書 335字（ノンブルのみ）／概要 0字、H31（令和元年度）予算書 1,910字・金額0／概要 0字、H30 予算書 338字／概要 0字）。",
    checkedOn: "2026-09-09", ref: "docs/data-sources.md §13-24",
  },
  {
    // 都城市（452025）。R6・R4・R3・H30・H26・H25 は「当初予算説明資料」で収録済み。残る8年度は説明資料がスキャン（自分で実測: 文字0・フォント0）。
    // ⚠ R8〜R5 は議会ページに予算書があるが、歳入歳出予算事項別明細書「総括」の**歳出ページがパス描画でテキストなし**（R8 p.58-59 文字8＝ノンブルのみ・
    //   歳入 p.56-57 は 1,311字）→ 既存パーサでは読めない。R4 以前の予算書はウェブに無い。
    code: "452025", name: "都城市", dataset: "budget",
    fiscalYears: ["R8", "R7", "R5", "R2", "H31", "H29", "H28", "H27"],
    categories: ["scanned-image", "broken-text-layer"],
    reason:
      "「当初予算説明資料（No.2）」がスキャン画像（pdftotext 0字・埋め込みフォント0。R8 は 600dpi CCITT 18画像、R7 160画像、R5 327画像、" +
      "R2/H31 40画像、H29 153画像、H28 36画像、H27 30画像）。R8・R7・R5 は議会ページの予算書も歳出総括がパス描画でテキストが無い" +
      "（R8 p.58-59 の pdftotext が8字＝ノンブルのみ・画像0）ため読めない。",
    checkedOn: "2026-09-09", ref: "docs/data-sources.md §13-25",
  },
  {
    // 松阪市（242047）。R8〜R2・H30・H28〜H24 は「当初予算説明資料」の款別構成表で収録済み。H31・H29 の説明資料はスキャン画像（発行元表記は「平成31年度」なので H31。同巡のひたちなかと揃える）。
    //   H29 は同年度の予算書（テキスト層あり）に事項別明細書総括があるが罫線文字の表で款行が1件も取れない（偵察が try-parse で実測）。
    //   ⚠ H23 は自主財源の印 `*` が款番号の前に付き8款が廃止款扱いで落ちる＝パーサ都合なので記録しない（registry コメント・§13-27）。
    code: "242047", name: "松阪市", dataset: "budget", fiscalYears: ["H31", "H29"],
    categories: ["scanned-image"],
    reason:
      "「当初予算説明資料」が全ページ 600dpi の CCITT 画像で、pdftotext の抽出が資料全体で約1,100字（平成31年度・158p＝1,135字／平成29年度・166p＝1,199字。自分で実測）。" +
      "平成29年度は「一般会計当初予算」（予算書）にテキスト層があるが、事項別明細書総括が罫線文字（┃│）で組まれた表で款行が1件も抽出できない。",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-27",
  },
  {
    code: "242047", name: "松阪市", dataset: "budget", fiscalYears: ["H22"],
    categories: ["format-mismatch"],
    reason:
      "「平成22年度当初予算説明資料」の款別構成表の比較列が「平成21年度 肉付け後」で、前年度当初との比較になっていない。",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-27",
  },
  {
    // ひたちなか市（082210）。R8〜R2 は「予算の概要」で収録済み。H31 は概要のテキスト層が化け、H30・H29 は概要・予算書ともスキャン（自分で実測）。
    //   H28〜H18 の年度ページは現行 404 で Wayback（2022-07 捕捉）にのみ残る（H28・H27 の概要はスキャン・H26 はテキスト層あり）。
    //   孤立年度の H26 は横展開優先の方針で見送り＝「調べたが収録できない」ではないので記録しない。
    code: "082210", name: "ひたちなか市", dataset: "budget", fiscalYears: ["H31", "H30", "H29"],
    categories: ["broken-text-layer", "scanned-image"],
    reason:
      "平成31年度は「予算の概要」（24p・埋め込みフォント48）の款別総括ページ（p.5・p.8）のテキスト層が化けて款名が出ない（pdftotext で款番号と" +
      "金額の一部だけが残り款名は空・化け字）。平成30・29年度は「予算の概要」（22p/21p）も「一般会計」の予算書（191p/187p）も" +
      "pdftotext が約20〜190字（改ページのみ）・埋め込みフォント0のスキャン画像。",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-27",
  },
  {
    // 宇部市（352021）。R8・R6・R4・R3 は「当初予算（案）の概要」で収録済み。R7・R5 は概要 PDF が全面文字化け、R2 は歳出ページだけ化け（自分で実測）。
    //   H30 も化け・H29 は混在（平成は横展開優先で追わず記録しない）。⚠ R1 は文字層が正常で本文行が合計行の pre-scan に選ばれる＝パーサ都合なので記録しない（§13-27）。
    code: "352021", name: "宇部市", dataset: "budget", fiscalYears: ["R7", "R5", "R2"],
    categories: ["broken-text-layer"],
    reason:
      "「当初予算（案）の概要」の PDF が ToUnicode 欠落で文字化けする（埋め込みフォントの ToUnicode がすべて無く、pdftotext の出力が" +
      "「䊡䚷௧࿴䠓ᖺᗘ…」のような別の文字になる）。令和7・5年度は歳入・歳出とも化け、令和2年度は歳入ページ（p.4）は正常で歳出ページ（p.9）だけ化ける。" +
      "既存の復号表（GARBLE_CHAR_MAP）に無い字（△・皆・全角数字帯など）が多く、表の上の本文段落も復号対象になるため decodeGarble でも通らない（偵察が実測）。",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-27",
  },
  {
    // 川西市（282171）。R7・R6・R5・H31・H30〜H28 は「予算説明書」の総括で収録済み。R4〜R2 は総括ページのテキストが取れない（偵察が実測）。
    //   ⚠ R8 は歳入「環境性能割交付金」が款番号なし・当年度セル空・印も「皆減」の語も無い廃止款で行ごと落ちる＝パーサ都合なので記録しない。
    code: "282171", name: "川西市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["broken-text-layer"],
    reason:
      "「一般会計・特別会計予算説明書」の「歳入歳出予算事項別明細書 １ 総括」のページからテキストが取り出せない。" +
      "令和4年度は歳入のページ（p.11）の pdftotext が空で、令和3・2年度は歳入・歳出の両ページがページ番号以外は空（画像も無く、文字がアウトライン化されている）。" +
      "同年度の「予算の概要」の款別表は説明文の列が款名に連結する様式で、こちらも既存の抽出に乗らない。",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-28",
  },
  {
    // 山形県 060003（⚠ 山形市 062014 と別物）。**資料は要件を形式上すべて満たしているのに、
    // 発行元の PDF 化工程だけが理由で機械可読でない**という型。**手で OCR の破損を直せば
    // Σ が4系統とも差0 で閉じる**＝原典の数字自体は正しい。
    code: "060003", name: "山形県", dataset: "budget",
    fiscalYears: ["R8", "R7", "R6", "R5", "R3"],
    categories: ["scanned-image", "broken-text-layer"],
    reason:
      "当初予算の款別資料（予算に関する説明書の総括4ページ）は款別・前年度当初列・単位千円をすべて備えているが、" +
      "全年度が複合機スキャン（pdfinfo の Creator が Apeos C7580 等）で、OCR のテキスト層が壊れている。" +
      "款名が9件破損し（利子割清算金→「利子生ι?圭算金」・土木費→「士木費」・農林水産業費→「辰林水産業費」・" +
      "議会費→「会議費」など）、款が4件丸ごと落ちる（款番号 11 がローマ数字 Ⅱ に化けて款行と判定されない・" +
      "繰越金は行ごと消失・労働費は「5,斗働費」のカンマで番号検出が壊れる）。金額も破損する" +
      "（125,477,109 → 125,47フ,109 とカタカナのフになる。R5〜R7 では前年度列の款金額まで壊れる）。" +
      "誤植のピンポイント指定（amountTypos）では年度ごとに数十箇所を列挙することになり、" +
      "原典の写しではなく人手の再入力になるため採らなかった。R3 はテキスト層自体が無い（pdftotext が4バイト）。",
    checkedOn: "2026-07-27", ref: "docs/data-sources.md §11j",
  },
  {
    code: "470007", name: "沖縄県", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material", "format-mismatch"],
    reason:
      "歳入の款別＋前年当初がウェブ上に存在しない。説明資料の歳入表は9区分＋その他の再分類表で、16款のうち7款が「その他」に" +
      "丸められている（合計は一致してしまうため、合計が合うことは款別である証明にならない）。歳出は款別＋前年当初があるが" +
      "単位が億円で、前年度の合計が丸めにより1ずれる。",
    checkedOn: "2026-07-26", ref: "docs/data-sources.md §11f",
  },
  {
    code: "010006", name: "北海道", dataset: "budget", fiscalYears: ["R7"],
    categories: ["scanned-image"],
    reason: "予算の概要 PDF がスキャン画像。",
    checkedOn: "2026-07-25", ref: "docs/data-sources.md §11b",
  },
  {
    code: "460001", name: "鹿児島県", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["broken-text-layer"],
    reason:
      "予算に関する説明書は born-digital だがテキスト層が無く、pdftotext が 30〜50バイトしか返さない。R8 が初のテキスト層あり。",
    checkedOn: "2026-07-26", ref: "docs/data-sources.md §11f",
  },
  {
    code: "330001", name: "岡山県", dataset: "report", fiscalYears: [], fyNote: "全年度",
    categories: ["no-material"],
    reason: "事業単位の成果がウェブに無い（施策評価シートに事業費が1つも載らない）。情報公開請求の領域。",
    checkedOn: "2026-07-25", ref: "docs/data-sources.md §11c",
  },
  {
    // 上田市（202037）。R8〜R2 は「当初予算の概要」の款別で収録済み（§13-29）。
    // ⚠ H27 は数字だけ取れて款名が1つも取れない（＝「読めるが使えない」型）。復号では解けない。
    code: "202037", name: "上田市", dataset: "budget", fiscalYears: ["H27"],
    categories: ["broken-text-layer"],
    reason:
      "「平成27年度当初予算の概要」（89ページ）はテキスト層があり金額は取れるが、日本語が1文字も出ない" +
      "（全ページの非 ASCII は ○ ◎ △ ☆ ※ ① ⑴ ⑵ ― の9種の記号だけ）。款名の欄が空になり款が1つも取れない。" +
      "この年度は概要のほかに款別の候補が無い（年度ページの節は補正・専決の概要6本と当初予算の概要・予算編成方針だけで、予算書も予算説明書も載っていない）。",
    url: "https://www.city.ueda.nagano.jp/uploaded/attachment/1981.pdf",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-29",
  },
  {
    // 上田市（202037）。H20 だけ当初予算の概要が year ページに無い（補正・専決・編成方針はある）。
    code: "202037", name: "上田市", dataset: "budget", fiscalYears: ["H20"],
    categories: ["no-material"],
    reason:
      "予算のページの「平成20年度予算」の節に「当初予算の概要」のリンクが無い（補正予算の概要・専決予算の概要・予算編成方針だけ）。" +
      "前後の平成22・21・19・18年度には当初予算の概要がある。",
    url: "https://www.city.ueda.nagano.jp/soshiki/zaisei/1256.html",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-29",
  },
  {
    // 朝霞市（112275）。R8〜R3・H31〜H26 の12年度は予算説明書の総括表で収録済み（§13-30）。
    // ⚠ 原典は健全で、こちらの抽出が「廃止款の当年度セルが完全な空欄」に対応していないだけ。
    //    Σ が割れて error で止まるので静かには壊れない。
    code: "112275", name: "朝霞市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "歳入の廃止款「自動車取得税交付金」が行頭 △ の印つきで、当年度セルが 0 でも - でも「皆減」でもなく完全な空欄。" +
      "整数が [前年度, 増減] の2個になるため列を左に1つずらして読み、当年度 Σ が +40,000・前年度 Σ が -80,000 で割れる。" +
      "既存パーサは error で止まる（静かには壊れない）。前年度セル向けの prevBlankAsZero と対称の当年度版を足せば開く見込み。",
    url: "https://www.city.asaka.lg.jp/uploaded/attachment/60774.pdf",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-30",
  },
  {
    // 武蔵野市（132039）。R8〜H21 の18年度は予算参考資料で収録済み（§13-30）。
    // ⚠ H20 だけ歳入・歳出が同一 A3 ページに横並びで、廃止款の書き方も他年度と違う。
    code: "132039", name: "武蔵野市", dataset: "budget", fiscalYears: ["H20"],
    categories: ["parser-unsupported"],
    reason:
      "歳入・歳出が同一の A3 ページに横並びで（CropX で分離できることは実測）、末尾に款番号を持たない廃止款" +
      "「特別地方消費税交付金」（当年度0・前年度1）がある。H21 以降の同型には「皆減」の語があるがこの年度の表には" +
      "その欄が無いため拾えず、前年度 Σ が -1 で割れる。既存パーサは error で止まる（静かには壊れない）。",
    url: "https://www.city.musashino.lg.jp/shiseijoho/zaisei/zaiseijokyo/yosangaiyou/1010214.html",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-30",
  },
  {
    // 三郷市（112372）。R8〜H24（H23 を除く）は「当初予算の概要」の款別構成比較表と予算書の総括で収録済み（§13-31）。
    // ⚠ 発行元に他の候補が無いことまで確かめた（概要は文章だけで表を持たない）。
    code: "112372", name: "三郷市", dataset: "budget", fiscalYears: ["H23"],
    categories: ["scanned-image"],
    reason:
      "「予算説明書総括」（12ページ）も「一般会計予算書」（9ページ）もスキャン画像で、pdftotext の可読文字が0・埋め込みフォントも0。" +
      "同年度の「当初予算の概要」（7ページ）はテキスト層があるが本文が説明の文章だけで款別構成比較表を持たない（各ページを開いて確認）。",
    url: "https://www.city.misato.lg.jp/soshiki/zaimu/zaisei/1/1542.html",
    checkedOn: "2026-09-10", ref: "docs/data-sources.md §13-31",
  },
  {
    // 入間市（112259）。R8〜H26 の13年度は「予算の概要」と予算書の総括で収録済み（§13-31）。
    // ⚠ H25 は別の理由（GARBLE_CHAR_MAP 外の化け字）で、**新しい復号マップを作れば開く見込みがある**ので記録しない。
    code: "112259", name: "入間市", dataset: "budget", fiscalYears: ["H24"],
    categories: ["scanned-image"],
    reason:
      "「平成24年度予算の概要（主な事業）」（20ページ）も「一般会計予算書」（9ページ）も CCITT のスキャン画像で、" +
      "pdftotext の可読文字が0・埋め込みフォントも0。",
    url: "https://www.city.iruma.saitama.jp/soshiki/zaiseka/gyozaisei/yosan/h24/tosyo/index.html",
    checkedOn: "2026-09-11", ref: "docs/data-sources.md §13-31",
  },
  {
    // 深谷市（112186）。**budget 階層に1年度も入れていない**団体。
    // ⚠ 偵察は H24〜H26 の「一般会計当初予算要求・査定状況」（Wayback のみ）なら款別×前年当初が取れると
    //    実測したが、R8 との間に12年の空白ができ、**市民が開いて見えるのが2012〜2014年度だけになる**ので
    //    横展開優先の方針に照らして採らなかった（§13-33）。
    code: "112186", name: "深谷市", dataset: "budget",
    fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2", "H31", "H30"],
    categories: ["format-mismatch"],
    reason:
      "毎年出ている「予算資料」の一般会計歳入・歳出款別内訳は列が「款／予算額／構成比」だけで、前年度の額を持たない" +
      "（令和8年度の p.15 を開いて実測）。前年度額があるのは款を8区分に丸めた推移表だけで、款別の前年当初比較にならない。" +
      "同じ年度に出ている『当初予算書』はスキャン画像で文字が取り出せない、と偵察が報告している（この点だけは自分では未確認）。",
    url: "https://www.city.fukaya.saitama.jp/shisei/zaiseiyosangyozaisei/zaisei/zaisei_yosan/1389851437763.html",
    checkedOn: "2026-09-11", ref: "docs/data-sources.md §13-33",
  },
  {
    // 土浦市（082031）。R8〜H27 の12年度は「予算の概要」で収録済み（§13-33）。
    // ⚠ H25〜H20 も偵察が Σ 差0 を実測しているが、H26 で鎖が切れるので採っていない（記録しない）。
    code: "082031", name: "土浦市", dataset: "budget", fiscalYears: ["H26"],
    categories: ["parser-unsupported"],
    reason:
      "歳出に印の無い廃止款（諸支出金・款番号の欄が空で伸率が「▲ 100.0」）があり、廃止款の分岐に入らず行ごと落ちる。" +
      "前年度 Σ が 1,611,880千円 不足して error で止まる（静かには壊れない）。行頭の印に頼らず款番号欄の空きで判定できれば開く見込み。",
    url: "https://www.city.tsuchiura.lg.jp/shisei/zaseikeikaku-yosan/yosan/h26/page005656.html",
    checkedOn: "2026-09-11", ref: "docs/data-sources.md §13-33",
  },
  {
    // 藤枝市（222143）。R8・R7・R6・H30 は「歳入歳出予算事項別明細書 １ 総括」で収録済み（§13-35）。
    // ⚠ 発行元の年度一覧は H28〜R8 の11年あるが、テキスト層があるのは4年だけ。
    code: "222143", name: "藤枝市", dataset: "budget",
    fiscalYears: ["R5", "R4", "R3", "R2", "H31", "H29", "H28"],
    categories: ["scanned-image"],
    reason:
      "当初予算説明資料の総括も同年度の予算書もスキャン画像で、文字が1字も取り出せない" +
      "（埋め込みフォント0・可読文字0を実測）。同じ年度ページにある「当初予算の概要」は性質別・財源別だけで" +
      "款別の表を持たないので代わりにならない。画像を目で読めば数字は取れるが、機械での抽出はできない。",
    url: "https://www.city.fujieda.shizuoka.jp/soshiki/zaiseikeiei/zaisei/oshirase/yosan/index.html",
    checkedOn: "2026-09-11", ref: "docs/data-sources.md §13-35",
  },
  {
    // 古河市（082040）。R8・R6〜R3 は予算書の総括で収録済み（§13-35）。
    // ⚠ R7 だけ中抜けになる。⚠ R8 の前年度列が R7 の当年度列と全款一致することは画像で確認済み。
    code: "082040", name: "古河市", dataset: "budget",
    fiscalYears: ["R7", "R2", "H31"],
    categories: ["broken-text-layer"],
    reason:
      "予算書に同じ「歳入歳出予算事項別明細書 総括」があるのに、本文がアウトライン化されていて" +
      "取り出せる文字がページ番号だけしかない（画像ではないので復号でも直らない）。",
    url: "https://www.city.ibaraki-koga.lg.jp/soshiki/zaisei/2/index.html",
    checkedOn: "2026-09-11", ref: "docs/data-sources.md §13-35",
  },
  {
    // 古河市（082040）の H30 以前。⚠ 上の R7・R2・H31 とは理由が違うので分けて記録する。
    code: "082040", name: "古河市", dataset: "budget",
    fiscalYears: ["H30", "H29", "H28", "H27", "H26", "H25", "H24"],
    categories: ["scanned-image"],
    reason: "予算書がスキャン画像で、取り出せる文字が0字（実測）。",
    url: "https://www.city.ibaraki-koga.lg.jp/soshiki/zaisei/2/index.html",
    checkedOn: "2026-09-11", ref: "docs/data-sources.md §13-35",
  },
  {
    // 成田市（122114）。H20・H22〜R8 の18年度は「当初予算の概要」で収録済み（§13-36）。
    // ⚠ H21 の款別値は H22 の前年度列に入っているので、鎖の値としては欠けていない。
    code: "122114", name: "成田市", dataset: "budget",
    fiscalYears: ["H21"],
    categories: ["scanned-image"],
    reason:
      "「平成21年度当初予算の概要」がスキャン画像で、取り出せる文字が27字しかない（実測）。",
    url: "https://www.city.narita.chiba.jp/shisei/page085300.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-36",
  },
  {
    // 周南市（352152）。H25〜R8 のうち10年度は収録済み（§13-36）。
    // ⚠ この4年度が抜けるので、鎖は H25〜H27 と R2〜R8 の2本に割れる。
    code: "352152", name: "周南市", dataset: "budget",
    fiscalYears: ["H31", "H30", "H29", "H28"],
    categories: ["scanned-image"],
    reason:
      "当初予算の概要・予算説明参考資料・予算書のいずれもスキャン画像で、埋め込みフォントが0本（実測）。" +
      "H30 の予算書だけは一部にテキスト層があるが、歳出の総括ページが帯状の画像で、片側しか取り出せない。",
    url: "https://www.city.shunan.lg.jp/soshiki/11/2575.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-36",
  },
  {
    // 焼津市（222127）。R8〜R2 と H31 の8年度は収録済み（§13-36）。
    // ⚠ H30 の表の中身は H31 の前年度列と21款すべて一致することを偵察が画像で確認しており、鎖の値は欠けていない。
    code: "222127", name: "焼津市", dataset: "budget",
    fiscalYears: ["H30"],
    categories: ["broken-text-layer"],
    reason:
      "「当初予算（案）の概要」の款別表がアウトライン化されていて、取り出せる文字が0字（画像ではないので復号でも直らない）。",
    url: "https://www.city.yaizu.lg.jp/city-info/finance/tosho-yosan.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-36",
  },
  {
    // 石巻市（042021）。R8〜H24 の15年度は収録済み（§13-37）。
    // H23 の当初予算は震災の年で、3月24日の専決処分として公表されている。
    code: "042021", name: "石巻市", dataset: "budget",
    fiscalYears: ["H23"],
    categories: ["scanned-image"],
    reason:
      "予算書と一般会計歳入の説明書がどちらも紙のスキャンで、39ページと52ページのどちらからも文字が1字も取り出せない。" +
      "H24 以降にある一般会計だけの総括ファイルも無く、説明書が款ごとの分冊になっている。",
    url: "https://www.city.ishinomaki.lg.jp/cont/10103000/7137/7137.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 石巻市（042021）H22。スキャンに OCR の文字が載っているが認識が壊れている。
    code: "042021", name: "石巻市", dataset: "budget",
    fiscalYears: ["H22"],
    categories: ["broken-text-layer"],
    reason:
      "説明書はスキャン画像に文字認識の層が載っているが、認識そのものが壊れている。" +
      "目次の時点で土木費が別の2文字に、災害復旧費が途中で英字に、使用料が判読できない綴りになる。" +
      "款名をそのまま信じられないので、総括の表も裏取りなしには使えない。",
    url: "https://www.city.ishinomaki.lg.jp/cont/10103000/6281/6281.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 稲沢市（232203）。R8〜R2・H31・H30・H26・H25 の11年度は収録済み（§13-37）。
    // 資料そのものは収録済み年度と同じ「予算説明資料」の前年度比較表で、様式も同じ。
    code: "232203", name: "稲沢市", dataset: "budget",
    fiscalYears: ["H29", "H28", "H27"],
    categories: ["broken-text-layer"],
    reason:
      "前年度比較表のうち、国庫支出金と諸収入の金額だけが先頭の桁のまとまりを別の行に描かれている。" +
      "百万円台の桁が行をまたいで割れるため、款の金額が1桁の数として読み取られ、合計が数百万円ずれる。" +
      "レイアウト保持でも描画順でも同じ割れ方をするので、取り出し方を変えても直らなかった。",
    url: "https://www.city.inazawa.aichi.jp/0000005502.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 我孫子市（122220）。R8〜R3・H31・H30 の8年度は収録済み（§13-37）。
    // ⚠ これは原典ではなくこちらの事情。復号そのものは通っており、歳入合計まで読めている。
    code: "122220", name: "我孫子市", dataset: "budget",
    fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "予算書の文字が全体にずれた符号で入っているが、こちらの復号のしくみで款名も金額も元に戻り、" +
      "歳入合計まで読めるところまで来ている。止まっているのは、ページ下の印字されたページ番号に使われている" +
      "見慣れない字種が復号表に載っていないためで、原典の側の問題ではない。",
    url: "https://www.city.abiko.chiba.jp/shisei/zaisei/yosansho/R2tousyoyosannsyo.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 我孫子市（122220）H29〜H25。予算書・説明書とも紙のスキャン。
    // ⚠ H29〜H27 は同じ表の Excel 版が発行元にあるが、既存の Excel パーサとは列構成が違う。
    code: "122220", name: "我孫子市", dataset: "budget",
    fiscalYears: ["H29", "H28", "H27", "H26", "H25"],
    categories: ["scanned-image"],
    reason:
      "予算説明書が紙のスキャンで、73ページから582ページある各年度のどれからも文字がほとんど取り出せない" +
      "（H29・H28・H27・H26 は1字も出ず、H25 は582ページで134字）。" +
      "H29・H28・H27 には同じ表の表計算ファイルが併載されているが、こちらが対応している表計算の様式とは列の並びが違う。",
    url: "https://www.city.abiko.chiba.jp/shisei/zaisei/yosansho/index.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 座間市（142166）。R8・R7・R6 の3年度は収録済み（§13-37）。
    code: "142166", name: "座間市", dataset: "budget",
    fiscalYears: ["R5", "R4"],
    categories: ["broken-text-layer"],
    reason:
      "R5 は予算書176ページ全体を通して日本語の文字が1字も取り出せず、数字だけが出てくる。" +
      "R4 は184ページのうち日本語が出るのは前半の29ページだけで、総括を含む明細書の部分は記号の並びになる。" +
      "どちらも款名が取れないので、金額が読めても款に結び付けられない。",
    url: "https://www.city.zama.kanagawa.jp/shisei/zaisei/yosan/1009994.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 座間市（142166）R3・R2。発行元の予算ページに当初予算書そのものが無い。
    code: "142166", name: "座間市", dataset: "budget",
    fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason:
      "発行元の予算のページに載っているのは当初予算の総額と主な施策を述べるページだけで、" +
      "款別の表を含む当初予算書が置かれていない。予算書が並ぶのは R4 からになっている。",
    url: "https://www.city.zama.kanagawa.jp/shisei/zaisei/yosan/1009994.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 国分寺市（132144）。第35巡の候補だったが1年度も収録できていない。
    // ⚠ 実測したのは R8・R6・R3 の3年度だけ。ほかの年度は台帳に載せない（＝まだ調べていない扱い）。
    code: "132144", name: "国分寺市", dataset: "budget",
    fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason:
      "予算書は紙のスキャンに文字認識の層を載せたもので、歳出の総括は読めるが歳入の総括が読めない。" +
      "歳入では金額が桁のまとまりの途中で行に割れ、さらに数字がアルファベットとして認識されている箇所がある。" +
      "見た目には数字に見えるので、そのまま取り込むと誤りに気づけない。",
    url: "https://www.city.kokubunji.tokyo.jp/shisei/zaisei/yosan/1037132.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 国分寺市（132144）R6・R3。文字認識の層すら無い。
    code: "132144", name: "国分寺市", dataset: "budget",
    fiscalYears: ["R6", "R3"],
    categories: ["scanned-image"],
    reason:
      "予算書が紙のスキャンで、文字認識の層も入っていない。" +
      "R6 は一般会計の説明書159ページから取り出せる文字が1,708字しかなく、R3 は総括表の3ページから1字も出ない。",
    url: "https://www.city.kokubunji.tokyo.jp/shisei/zaisei/yosan/index.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-37",
  },
  {
    // 尾道市（342050）。H24〜R8 の14年度は収録済み（§13-38）。H31 でだけ鎖が切れる。
    // ⚠ H31 の款別値は H30 と R2 の間に入るので、鎖の両端は収録できているが繋がらない。
    code: "342050", name: "尾道市", dataset: "budget",
    fiscalYears: ["H31"],
    categories: ["scanned-image"],
    reason:
      "当初予算の概要が紙のスキャンで、64ページのどこからも文字が1字も取り出せない。" +
      "埋め込まれた書体も1つも入っていないため、文字を復元する手だてがない。",
    url: "https://www.city.onomichi.hiroshima.jp/soshiki/3/24012.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-38",
  },
  {
    // 瀬戸市（232041）。R8〜R2 の7年度は収録済み（§13-38）。
    // ⚠ H30〜H18 は2段組の別様式で、crop を年度ごとに実測すれば読める見込み（横展開優先で未収録）。
    code: "232041", name: "瀬戸市", dataset: "budget",
    fiscalYears: ["H29", "H28"],
    categories: ["scanned-image"],
    reason:
      "当初予算の概要が紙のスキャンで、176ページと45ページのどちらからも文字が1字も取り出せない。" +
      "同じ年度の総括表には文字が入っているが、会計ごとの総額が3行あるだけで款別の内訳がない。",
    url: "https://www.city.seto.aichi.jp/bunya/yosan/index.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-38",
  },
  {
    // 青梅市（132055）。R8〜R2 の7年度は収録済み（§13-38）。
    // ⚠ H30 以前は現行サイトから消えており、Wayback にも旧年度ページの捕捉が無い（WARP は未調査）。
    code: "132055", name: "青梅市", dataset: "budget",
    fiscalYears: ["H31"],
    categories: ["broken-text-layer"],
    reason:
      "この年度だけ当初予算の説明資料が掲載されておらず、ほかの年度と同じ形の表が見当たらない。" +
      "載っているのは予算書と予算に関する説明書だけで、そのどちらも款別の金額が並ぶページの文字が" +
      "図形として描かれていて、文字として読み取れない。" +
      "同じ予算書でも、条文のページや債務負担行為・市債の表は文字として入っていて読める。",
    url: "https://www.city.ome.tokyo.jp/site/omezaisei/119109.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-38",
  },
  {
    // うるま市（472131）。R8・R7・R6・R5・R3 の5年度は収録済み（§13-38）。
    code: "472131", name: "うるま市", dataset: "budget",
    fiscalYears: ["H24", "H23"],
    categories: ["scanned-image"],
    reason:
      "「うるま市の予算」が紙のスキャンで、10ページと9ページのどちらからも文字が1字も取り出せない。" +
      "埋め込まれた書体も1つも入っていない。",
    url: "https://www.city.uruma.lg.jp/1003001000/contents/26791.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-38",
  },
  {
    // うるま市（472131）R4・R2・H31。⚠ 原典は健全で、こちらの抽出が届いていない。
    code: "472131", name: "うるま市", dataset: "budget",
    fiscalYears: ["R4", "R2", "H31"],
    categories: ["parser-unsupported"],
    reason:
      "原典は読める状態で、こちらの取り出し方が追いついていない。" +
      "R4 は歳入のページで文字の送りが詰まっており、金額が桁の途中で行に割れてしまう。" +
      "R2 と H31 は、廃止された款の行に款番号も目印も「皆減」の語もないため、その行だけが落ちる。",
    url: "https://www.city.uruma.lg.jp/shiseijouhou/yosanzaisei/yosankessan/ippankaikei/index.html",
    checkedOn: "2026-09-12", ref: "docs/data-sources.md §13-38",
  },
  // ==== 中核市など 第35弾（2026-09-25・loop.md 第37巡・docs §13-39）==================================
  {
    // 小金井市（132101）R8。R7〜R2 の6年度は収録済み（§13-39）。
    // ⚠ 原典（発行元の概要）の転記誤り。印字に無い数値を入れることになるので amountTypos で埋めない。
    code: "132101", name: "小金井市", dataset: "budget",
    fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason:
      "当初予算の概要の歳入の表で、使用料及び手数料の行に款番号と前年度の額が無く、増減率の欄が計算エラーの表示になっている。" +
      "款番号の無いこの行を款として数えられないので当年度の款の合計が総額と合わず、前年度の合計も前年度の当初予算額と違う額で印字されている。" +
      "款別の数字が載るほかの資料は、予算書の総括が文字として取り出せず、予算説明資料は紙のスキャンで、代わりにならなかった。",
    url: "https://www.city.koganei.lg.jp/shisei/zaiseiyosan/yosan/yosanhensei/R8tousyoyosanhensei.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-39",
  },
  {
    // 霧島市（462187）R2。R8〜R3・H31 の7年度は収録済み（§13-39）。
    // ⚠ 原典は健全で、こちらの抽出が「款番号の欄に 0 を置く廃止款」に対応していないだけ。
    code: "462187", name: "霧島市", dataset: "budget",
    fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "歳入の表の最後にある廃止された款（自動車取得税交付金）の行が、款番号の欄に 0 を置き、目印も「皆減」の語も持たない。" +
      "こちらの抽出はこの書き方に対応しておらず、その行だけが落ちて前年度の歳入の合計が合わなくなる。",
    url: "https://www.city-kirishima.jp/zaisei/shise/yosan/yosan/r2/r2tosho.html",
    checkedOn: "2026-09-25", ref: "docs/data-sources.md §13-39",
  },
  // ==== 中核市など 第36弾（2026-09-25・loop.md 第38巡・docs §13-40）==================================
  {
    // 江別市（012173）R2。R8〜R3 の6年度は収録済み（§13-40）。
    // ⚠ 予算書が見つからないこと（no-material）と、代わりの概要がこちらの抽出で読めないこと（parser-unsupported）の2つ。
    code: "012173", name: "江別市", dataset: "budget",
    fiscalYears: ["R2"],
    categories: ["no-material", "parser-unsupported"],
    reason:
      "予算書は発行元のページが消えていて、ウェブの保存記録にも見つからなかった。" +
      "代わりの当初予算案概要は、歳入の款別の表と同じページに地方交付税などの別の表があり、こちらの抽出がその表の合計を款別の表の合計と取り違えるため読めない。",
    url: "https://www.city.ebetsu.hokkaido.jp/site/zaisei/86222.html",
    checkedOn: "2026-09-25", ref: "docs/data-sources.md §13-40",
  },
  {
    // 橿原市（292052）R4〜R2。R8〜R5 の4年度は収録済み（§13-40）。
    code: "292052", name: "橿原市", dataset: "budget",
    fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason:
      "発行元の予算のページは最新の年度だけを載せる方式で、この3年度の資料はすでに消えている。" +
      "当時のページは画面を後から組み立てる作りだったため、ウェブの保存記録（国立国会図書館・Internet Archive）にも資料の中身が残っていなかった。",
    url: "https://www.city.kashihara.nara.jp/soshiki/1044/gyomu/2/2291.html",
    checkedOn: "2026-09-25", ref: "docs/data-sources.md §13-40",
  },
  // ==== 中核市など 第37弾（2026-09-25・loop.md 第39巡・docs §13-41）==================================
  {
    // 松原市（272175）R3・R2。R8〜R4 の5年度は収録済み（§13-41）。
    // ⚠ R2 は紙のスキャンではなく、組版ソフトから表を画像として書き出したもの（どちらも文字が入っていない点は同じ）。
    code: "272175", name: "松原市", dataset: "budget",
    fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "令和3年度の当初予算の概要は紙をスキャンした画像で、令和2年度は表が画像として書き出されている。" +
      "どちらも文字の情報が入っておらず、表の数字を機械で読み取れない。同じ年度の款別の表を載せた別の資料も見つからなかった。",
    url: "https://www.city.matsubara.lg.jp/docs/page2958.html",
    checkedOn: "2026-09-25", ref: "docs/data-sources.md §13-41",
  },
  {
    // 鶴岡市（062031）R4。R8〜R5・R3・R2・H31 は収録済み（§13-41）。
    code: "062031", name: "鶴岡市", dataset: "budget",
    fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason:
      "当初予算資料はページを画像として貼り合わせたもので、文字の情報が入っていない。" +
      "ウェブの保存記録（国立国会図書館・Internet Archive）の写しも同じファイルで、同じ年度の参考資料は款別の表に前年度の額が無く代わりにならない。",
    url: "https://www.city.tsuruoka.lg.jp/shisei/shiyakusyo/zaisei/yosan.html",
    checkedOn: "2026-09-25", ref: "docs/data-sources.md §13-41",
  },
  // ==== 中核市など 第38弾（2026-09-26・loop.md 第40巡・docs §13-42）==================================
  {
    // 浦添市（472085）R2。R8〜R3 の6年度は収録済み（§13-42）。
    // ⚠ 原典の誤植（数字の並びの入れ替わり）。正しい値は同じ年度の予算書に印字されているが、別の資料の値で差し替える前例が無いので人の判断に回した。
    code: "472085", name: "浦添市", dataset: "budget",
    fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason:
      "款別の対前年度比較表で、歳入の市債と歳入合計の額が、翌年度の資料の前年度の列（同じ年度の当初予算額）より90千円少ない（数字の並びが入れ替わった誤植とみられる）。" +
      "この年度の予算書の総括は文字が正しく取り出せないため、比較表の数字を正しい額に置き換えてよいかを確かめてから収録する。",
    url: "https://www.city.urasoe.lg.jp/doc/609e7b803d59ae2434bfe9b8/",
    checkedOn: "2026-09-26", ref: "docs/data-sources.md §13-42",
  },
  {
    // 大東市（272183）R5。R8〜R6 は収録済み（§13-42）。
    // ⚠ 議会修正で可決した年度で、公開されている款別の表が修正前の原案だけ。修正後の款別の全表は R6 の前年度列にしか無い。
    code: "272183", name: "大東市", dataset: "budget",
    fiscalYears: ["R5"],
    categories: ["format-mismatch"],
    reason:
      "この年度の当初予算は議会で修正されて成立したが、公開されている款別の表（予算概要・予算書）は修正前の原案のもので、成立した予算の額と4つの款で合わない。" +
      "成立した額の款別の表は翌年度の資料の前年度の列にしか載っていない。",
    url: "https://www.city.daito.lg.jp/soshiki/4/43842.html",
    checkedOn: "2026-09-26", ref: "docs/data-sources.md §13-42",
  },
  {
    // 大東市（272183）R4〜R2。
    code: "272183", name: "大東市", dataset: "budget",
    fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "予算概要も予算書も全ページが画像で、ページ番号以外の文字の情報が入っていない。" +
      "国立国会図書館の保存記録にある令和2年度の写しも同じ画像のファイルだった。",
    url: "https://www.city.daito.lg.jp/life/6/30/129/",
    checkedOn: "2026-09-26", ref: "docs/data-sources.md §13-42",
  },
  // ==== 中核市など 第39弾（2026-09-27・loop.md 第41巡・docs §13-43）==================================
  {
    // ふじみ野市（112453）R2。R8〜R3 の6年度は収録済み（§13-43）。
    code: "112453", name: "ふじみ野市", dataset: "budget",
    fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "当初予算書は全ページが画像で、文字の情報が入っていない。" +
      "同じ年度の予算の概要は歳入の款をまとめて載せていて款別になっておらず、予算の内訳の明細書にも款ごとの総括が無い。",
    url: "https://www.city.fujimino.saitama.jp/soshikiichiran/zaiseika/zaiseikakari/yosan/ippankaikei/index.html",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-43",
  },
  {
    // 廿日市市（342131）R3・R2。R8〜R4 は収録済み（§13-43）。
    code: "342131", name: "廿日市市", dataset: "budget",
    fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer"],
    reason:
      "予算書は文字が図形として描かれていて、文字の情報として取り出せない。令和3年度の予算説明資料も同じで、令和2年度の予算説明資料は掲載されていない。" +
      "同じ年度の当初予算の概要は歳入を7つの区分にまとめていて、款別になっていない。",
    url: "https://www.city.hatsukaichi.hiroshima.jp/soshiki/2/63280.html",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-43",
  },
  {
    // 延岡市（452033）R4〜R2。R8〜R5 は収録済み（§13-43）。
    code: "452033", name: "延岡市", dataset: "budget",
    fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason:
      "款別に前年度と比べた当初予算の表が、発行元のサイトにもウェブの保存記録にも見つからなかった。" +
      "令和4年度は施政方針の文章だけ、令和3年度は当初予算のページが無く、令和2年度は円グラフの画像だけが載っている。",
    url: "https://www.city.nobeoka.miyazaki.jp/life/3/22/96/",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-43",
  },
  {
    // 新居浜市（382051）。R8〜R2 の全年度（§13-44）。
    code: "382051", name: "新居浜市", dataset: "budget",
    fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason:
      "当初予算の概要の比較表は市税目別・地方交付税・市債・財政調整基金・性質別・経費別の6つだけで、款別に前年度と並べた表が無い（款別構成比は円グラフと上位3款の金額だけ）。" +
      "予算書はウェブに掲載されておらず、市議会の当初予算議案はスキャン画像で、第1表も当年度の額だけ。",
    url: "https://www.city.niihama.lg.jp/soshiki/zaisei/yosan.html",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-44",
  },
  {
    // 防府市（352063）R3。R8〜R4・R2 は収録済み（§13-44）。
    code: "352063", name: "防府市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason:
      "当初予算参考資料は案・確定版とも総括表を含む前半28ページに文字の情報が入っていない。" +
      "同じ年度の当初予算の概要は歳入を区分にまとめていて款別になっていない。",
    url: "https://www.city.hofu.yamaguchi.jp/soshiki/9/yosan.html",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-44",
  },
  {
    // 白山市（172103）R2。R8〜R3 は収録済み（§13-44）。
    code: "172103", name: "白山市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "当初予算の一般会計附表（歳入・歳出の款別予算額調）が紙をスキャンした画像で、文字の情報が入っていない。予算書も同じく画像だけ。",
    url: "https://www.city.hakusan.lg.jp/shisei/zaisei/1003544/1003560.html",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-44",
  },
  {
    // 春日市（402184）R3。R8〜R4・R2 は収録済み（§13-45）。
    code: "402184", name: "春日市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason:
      "現在掲載されている予算に関する説明書は紙から取り込み直したもので、文字認識で付けた文字しか入っておらず、合計の行や款の名前が読み取れない。" +
      "当初に掲載されていた版はウェブの保存記録にあるが、2ページ目以降に文字の情報が入っていない。",
    url: "https://www.city.kasuga.fukuoka.jp/shisei/zaiseijoukyou/yosan/1004507.html",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-45",
  },
  {
    // 北見市（012084）R2。R8〜R3 は収録済み（§13-46）。
    // ⚠ 廃止款の行（行頭の全角 0）は #301 で読めるようになった（§13-47）。残るのは原典の転記誤り＝浦添 R2 と同じく人の判断待ち。
    code: "012084", name: "北見市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason:
      "総括表の前年度列の諸収入と市債が、同じ冊子の款別の明細と79,300千円ずつ食い違っている（合計は同じ）。" +
      "総括表の数字を別の箇所の数字で書き換えることになるため、収録を見送っている。",
    url: "https://www.city.kitami.lg.jp/administration/detail.php?content=7925",
    checkedOn: "2026-09-27", ref: "docs/data-sources.md §13-47",
  },
  {
    // 羽曳野市（272221）R4。R8〜R5・R3・R2 は収録済み（§13-49）。
    code: "272221", name: "羽曳野市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer"],
    reason:
      "予算書の数字が、ページやフォントごとに違う番号の文字として埋め込まれていて、文字として取り出すと数字がすべて読めない記号になる。" +
      "漢字は正しく取り出せ、同じ年度の予算の概要は1枚の図で款別の表が無い。",
    url: "https://www.city.habikino.lg.jp/soshiki/soumu/zaisei/zaiseijokyo/habikinosiyosannsyo/index.html",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-49",
  },
  {
    // 三田市（282197）R7・R6。R8・R5〜R2 は収録済み（§13-49）。
    code: "282197", name: "三田市", dataset: "budget", fiscalYears: ["R7", "R6"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "予算書と予算説明書の総括の表は文字が取り出せない形式で埋め込まれている。市議会の資料は令和7年度が会計別の総額だけで、令和6年度は議会で修正される前の原案の数字。" +
      "修正後の款別を載せた「わかりやすい予算」は歳入を財源の区分ごとにまとめていて款別になっていない。",
    url: "https://www.city.sanda.lg.jp/soshiki/9/gyomu/gyozaisei/zaisei_yosan_kessan/yosan/index.html",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-49",
  },
  {
    // 三島市（222062）R4・R3。R8〜R5・R2 は収録済み（§13-50）。
    // ⚠ 原典は健全（復号すれば読める）。こちらの抽出が「1物理ページの左右2段にまたがる表」に対応していないだけ。
    code: "222062", name: "三島市", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["parser-unsupported"],
    reason:
      "予算書が見開き2面を1ページに収めた版で、歳入の総括の表が1ページの左右2段（左に款1〜18、右に款19〜23と合計）に分かれている。" +
      "既存パーサは1ページの表を1列の帯としてしか読めず、左右の段が1行に混ざる。",
    url: "https://www.city.mishima.shizuoka.jp/life/5/27/135/",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-50",
  },
  {
    // 大野城市（402192）R8〜R2。1年度も収録できていない（§13-51）。
    code: "402192", name: "大野城市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason:
      "市が公開している当初予算の資料は「当初予算（ダイジェスト）」だけで、款別の比較は民生費・総務費など6つの款と「その他」にまとめた棒グラフ（令和5年度以降は画像、令和4年度以前はPDF）であり、金額も万円単位に丸められている。" +
      "予算書・予算説明書は現行のサイト・旧サイト（Wayback）・議会のサイトのいずれにも掲載が無い。",
    url: "https://www.city.onojo.fukuoka.jp/list00259.html",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-51",
  },
  {
    // 伊勢原市（142140）R7・R6・R2。R8・R5〜R3 は収録済み（§13-51）。
    code: "142140", name: "伊勢原市", dataset: "budget", fiscalYears: ["R7", "R6", "R2"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算書が紙をスキャンした画像のPDFで、文字として取り出せない。款別の前年度比較を載せた別の資料（予算の概要）は広報の1ページで、款別の表が無い。",
    url: "https://www.city.isehara.kanagawa.jp/categories/bunya/shisei/gyosei/yosan/",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-51",
  },
  {
    // 宜野湾市（472051）R2。R8〜R3 は収録済み（§13-51）。
    // ⚠ 原典は健全で、こちらの抽出が「番号つきの新設款で前年度と比較のセルが空白・整数が1個」の行に対応していないだけ。
    code: "472051", name: "宜野湾市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "予算書は掲載が無く、予算の概要の歳入で新しく設けられた款「法人事業税交付金」の行が前年度と比較の欄が空白で「皆増」とだけ書かれていて、既存パーサがこの行を読めず隣の款とつながる。" +
      "歳入の合計が 63,194千円合わなくなる。",
    url: "https://www.city.ginowan.lg.jp/soshiki/kikaku/2/1/2/8/2469.html",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-51",
  },
  {
    // 筑西市（082279）R6。R8・R7・R5・R4 は収録済み（§13-52）。
    code: "082279", name: "筑西市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason:
      "市が公開している一般会計予算書は議会で修正される前の原案で、修正は6ページの別の資料にしか載っていない。修正で総額と繰入金・市債・教育費の3つの款の額が変わっている。" +
      "修正後の「予算の概要」は歳出の款が一部しか載っていない。",
    url: "https://www.city.chikusei.lg.jp/gyousei/zai-kaikei-kansa/zaisei/yosan/page011294.html",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-52",
  },
  {
    // 筑西市（082279）R3・R2。
    code: "082279", name: "筑西市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer"],
    reason:
      "予算書の文字が図形に変換されていて、ページ番号以外は文字として取り出せない。「予算の概要」には款別の表の全部が無く、主な増減だけが載っている。",
    url: "https://www.city.chikusei.lg.jp/gyousei/zai-kaikei-kansa/zaisei/yosan/",
    checkedOn: "2026-09-28", ref: "docs/data-sources.md §13-52",
  },
  {
    // 鹿屋市（462039）R2。R8〜R3 は収録済み（§13-53）。
    // ⚠ 原典は健全で、こちらの抽出が「廃止の印つきで当年度が空欄」の行に対応していないだけ（第49巡の手当ては印の無い行が対象）。
    code: "462039", name: "鹿屋市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "予算書と予算に関する説明書は文字を取り出せない画像のPDFで、読める資料は「当初予算の概要」の対前年度比較表だけ。" +
      "その表の廃止された款「○【廃款】自動車取得税交付金」が当年度の欄が空欄のため既存パーサが当年度を読み違え、歳入の当年度の合計が 40,000千円合わなくなる。",
    url: "https://www.city.kanoya.lg.jp/zaimu/yosan/r2/r2_tousyo.html",
    checkedOn: "2026-10-01", ref: "docs/data-sources.md §13-53",
  },
  {
    // 佐久市（202177）R4・R3・R2。R8〜R5 は収録済み（§13-53）。
    code: "202177", name: "佐久市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "予算説明資料と当初予算の概要が紙をスキャンした画像のPDFで、文字として取り出せない。予算書は年度のページに掲載が無い。",
    url: "https://www.city.saku.nagano.jp/shisei/zaisei/yosan/index.html",
    checkedOn: "2026-10-01", ref: "docs/data-sources.md §13-53",
  },
  {
    // 酒田市（062049）R2。R8〜R3 は収録済み（§13-55）。
    code: "062049", name: "酒田市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "一般会計予算書がウェブに掲載されていない。款別の前年度比較が載っている「当初予算資料」の表は3年度分を並べた表で、新しく設けられた款や廃止された款の古い年度の欄が空欄のため列が詰まり、既存パーサが前年度の列を取り違える。",
    url: "https://www.city.sakata.lg.jp/shisei/zaisei/yosan_R2nendo.html",
    checkedOn: "2026-10-07", ref: "docs/data-sources.md §13-55",
  },
  {
    // 芦屋市（282065）R6〜R3。R8・R7・R2 は収録済み（§13-55）。
    code: "282065", name: "芦屋市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3"],
    categories: ["scanned-image"],
    reason:
      "款別の前年度比較を載せた一般会計予算説明書が紙をスキャンした画像のPDFで、文字として取り出せない。" +
      "令和3年度は議会で予算が修正されていて、文字の残る資料（予算資料・予算の概要）はどれも修正前の数字。",
    url: "https://www.city.ashiya.lg.jp/zaisei/kako_yosan.html",
    checkedOn: "2026-10-07", ref: "docs/data-sources.md §13-55",
  },
  {
    // 神栖市（082325）R3。R8〜R4・R2 は収録済み（§13-57）。
    // 説明書 r3ippankaikeisetsumeisyo.pdf（177ページ・Adobe Acrobat 8.1 Combine Files）の p.1〜2 は pdftotext が1文字、pdffonts・pdfimages とも0件。p.3 以降は文字がある。
    code: "082325", name: "神栖市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer"],
    reason:
      "一般会計予算に関する説明書のうち、款ごとの前年度比較が載る総括の2ページだけが文字を図形に変換した状態で作られていて、文字として取り出せない（画像も入っていない）。" +
      "一般会計予算書の第1表は款と項の金額だけで、前年度の額が無い。",
    url: "https://www.city.kamisu.ibaraki.jp/opendata/1003175/1003304.html",
    checkedOn: "2026-10-21", ref: "docs/data-sources.md §13-57",
  },
  {
    // 上越市（152226）H30・H29。R8〜H31・H28・H27 は収録済み（§13-22・#294）。
    code: "152226", name: "上越市", dataset: "budget", fiscalYears: ["H30", "H29"],
    categories: ["broken-text-layer"],
    reason:
      "「当初予算の概要」（国立国会図書館の WARP に保存された版）の文字が別の字に化けていて、" +
      "金額の数字は埋め込まれていないフォントで描かれているため1つも取り出せない。",
    url: "https://warp.ndl.go.jp/20191018/20191016211217/https://www.city.joetsu.niigata.jp/soshiki/zaisei/zaisei-30-yosan-index.html",
    checkedOn: "2026-10-21", ref: "docs/data-sources.md §13-22",
  },
  {
    // 和光市（112291）R6。R8・R7・R5〜R2 は収録済み（§13-63）。
    // 年度ページ（/shisei/zaisei/1006866/1010434/1010438.html）に「令和6年和光市議会3月定例会において、一般会計当初予算（案）の修正があり…」。
    // 概要は「各資料は原案に基づき作成しています」。【修正】版 r6ippanshusei.pdf の総括は原案のスキャン画像に赤字の修正値だけを重ねたもの。
    code: "112291", name: "和光市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason:
      "市議会3月定例会で一般会計当初予算（案）が修正されて可決されたが、文字として読める款別の表（予算の概要）は修正前の原案（一般会計 31,850,000千円）のもので、" +
      "可決された当初予算は修正後の 31,248,000千円（令和7年度の資料の前年度の列）。修正後の予算書は総括のページが画像に修正値を書き加えたもので、款別の金額を文字として取り出せない。",
    url: "https://www.city.wako.lg.jp/shisei/zaisei/1006866/1010434/1010438.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-63",
  },
  {
    // 東大和市（132209）R2。R8〜R3 は収録済み（§13-63）。
    // 予算概要 20200217-135155.pdf は 67 ページで pdftotext の全文が 67 バイト・pdffonts 0件（2026-10-22 に自分で確認）。
    code: "132209", name: "東大和市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "予算概要は紙をスキャンした画像の PDF で、文字として取り出せない。予算書の総括の PDF も数字の字形に文字の対応が無く、金額を取り出せない。",
    url: "https://www.city.higashiyamato.lg.jp/shisei/zaisei/1004304/1004317/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-63",
  },
  {
    // 高砂市（282162）R4。R8〜R5・R3・R2 は収録済み（§13-62）。
    // 概要 20220216-5.pdf の当年度 36,496,125 は原案訂正の前。議決額 36,468,186 は R5 の前年度列・財政事情 R4 予算（20220530-3.pdf）と款単位一致（繰入金・総務費が 27,939 ずつ違う）。
    // 財政事情の版には前年度の額が無い。R4 の予算書は年度ページに掲載が無い。原案訂正は議会だより第217号（/material/files/group/85/25.pdf）。
    code: "282162", name: "高砂市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason:
      "市が公開している「予算の概要」は、市長が議会の審議中に予算案を訂正する前の数字のままで、繰入金と総務費の額が成立した予算と違う。" +
      "成立した予算の款ごとの額は財政事情の公表資料に載っているが、そちらには前年度の額が無い。",
    url: "https://www.city.takasago.lg.jp/gyoseisite/shiseijoho/gyozaisei/4/6/6251.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-62",
  },
  {
    // 花巻市（032051）R2。R8〜R3 は収録済み（§13-61）。
    // 予算書 02yosan.pdf（45ページ）・事項別明細書 02yosan_ippan.pdf（228ページ）とも先頭20ページで pdftotext 0字・pdffonts 0件・画像あり（2026-10-22 に自分で取得して実測）。
    code: "032051", name: "花巻市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算書と予算事項別明細書がどちらも文字の層が無い画像で作られている。" +
      "文字が取れる参考資料は歳入の款別だけで歳出の款別が無く、広報のあらましは万円単位で前年度の額が無い。",
    url: "https://www.city.hanamaki.iwate.jp/shisei/shisei/yosan_kessan/1008155/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-61",
  },
  {
    // 北上市（032069）R6〜R2。R8・R7 は収録済み（§13-60）。
    // 予算書（R6 2024-01-01.pdf・R5 2023-01-01.pdf・R4 2022-0202.pdf・R3 r3ippann1.pdf・R2 r2ippan1.pdf）の総括 物理 p.15〜18 は pdftotext がノンブルだけ・pdfimages 0件（文字をアウトライン化）。
    // 概要（予算（案）の概要）は歳入を「地方譲与税等※」の1行に集約（注記の内訳は地方譲与税・利子割交付金…と年度で並びが違う。R2 は自動車取得税交付金を含む）。
    code: "032069", name: "北上市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "一般会計予算書のうち、款ごとの前年度比較が載る総括のページが文字を図形に変換した状態で作られていて、ページ番号のほかは文字として取り出せない（画像も入っていない）。" +
      "予算（案）の概要にも款別の表はあるが、歳入の地方譲与税や各種の交付金を「地方譲与税等」の1行にまとめていて、款ごとの額が載っていない。",
    url: "https://www.city.kitakami.iwate.jp/life/shisei/zaisei/yosan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-60",
  },
  {
    // 東松山市（112127）R4〜R2。R8〜R5 は収録済み（§13-60）。
    // 総括 R4 /uploaded/attachment/1049.pdf（フォント0・画像5）・R3 1031.pdf（文字はノンブルだけ・画像5）・R2 は WARP の 002_soukatsu.pdf（フォント0・画像5）。
    code: "112127", name: "東松山市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算説明書の総括（款ごとの前年度比較）が紙をスキャンした画像だけの PDF で、文字として取り出せない。" +
      "令和2年度は市のサイトから消えていて、国立国会図書館の WARP に残る写しもスキャン画像。",
    url: "https://www.city.higashimatsuyama.lg.jp/soshiki/4/1056.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-60",
  },
  {
    // 名取市（042072）R3・R2。R8〜R4 は収録済み（§13-66）。
    // R3 の説明書 11384.pdf は p.4（歳入の総括）が CCITT のスキャン画像でテキスト6字（p.5 の歳出の総括は文字がある）。R2 の説明書(1) 11291.pdf は p.5 以降のテキストが計12字。
    code: "042072", name: "名取市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "予算に関する説明書のうち、款ごとの前年度比較が載る総括のページが紙をスキャンした画像で、文字として取り出せない" +
      "（令和3年度は歳入側だけ、令和2年度は本文全体）。予算書・予算資料もほぼ画像で、概要には款別の表が無い。",
    url: "https://www.city.natori.miyagi.jp/page/5131.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-66",
  },
  {
    // 木津川市（262145）R2。R8〜R3 は収録済み（§13-66）。
    // 予算書 /cmsfiles/contents/0000000/41/ の総括 p.12・p.13 は ToUnicode 欠落の化け。decodeGarble は柱のダッシュ U+0336 で throw し、p.13 は重なった二重のテキスト層で復号表に無い字が多数出る。
    code: "262145", name: "木津川市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer"],
    reason:
      "一般会計予算書の総括のページの文字が別の字に化けていて、歳出のページは文字の層が二重に重なっている。" +
      "この化け方はこちらの復号の対応表に無い字を含み、款ごとの金額を正しく取り出せない。",
    url: "https://www.city.kizugawa.lg.jp/0000000041.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-66",
  },
  {
    // 香芝市（292109）R7・R5・R4。R6・R3・R2 は収録済み（§13-66）。
    // 本体の説明書（24988・14947・10215.pdf）の総括は「一部訂正」前の数字。訂正後は別ファイル（24989・15204・10640.pdf）に変わった行だけ。翌年度の前年度列は訂正後と一致。
    code: "292109", name: "香芝市", dataset: "budget", fiscalYears: ["R7", "R5", "R4"],
    categories: ["format-mismatch"],
    reason:
      "予算に関する説明書の総括は、後から一部訂正される前の数字のままで（令和7年度 34,760,000千円に対し訂正後 34,548,000千円など）、" +
      "訂正後の額は変わった行だけを並べた別の資料にしか載っていない。款ごとの前年度比較を訂正後の額でそろえた表が無い。",
    url: "https://www.city.kashiba.lg.jp/soshiki/8/6311.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-66",
  },
  {
    // 香芝市（292109）R8。説明書 31777.pdf の総括 p.5・p.6 は ToUnicode 欠落。数字は既知の帯（ASCII−0x1D）だが、款名の化け方が GARBLE_CHAR_MAP に無い変種で、
    // 本物のかな（「あ」＝諸・「わ」＝議など）に化ける字を含み isSuspectGarble が素通りさせる。decodeGarble は U+0480 ほかで throw。
    code: "292109", name: "香芝市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["parser-unsupported"],
    reason:
      "予算に関する説明書の総括のページの文字が別の字に化けていて、款の名前の化け方がこちらの復号の対応表に無い（本物のひらがなに化けている字もある）。" +
      "金額の数字は読めるが、款の名前を確かめずに収録はしない。",
    url: "https://www.city.kashiba.lg.jp/soshiki/8/6311.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-66",
  },
  {
    // 近江八幡市（252042）R3。R8〜R4・R2 は収録済み（§13-64）。
    // 予算書 R3_ippan_yosan.pdf の歳出総括 p.20 は pdftotext 4字（ノンブル）・非埋め込みの MSPGothic 1つ・画像0（2026-10-22 に実測）。歳入 p.18〜19 は読める。
    code: "252042", name: "近江八幡市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer"],
    reason:
      "一般会計予算書の歳出の総括（款ごとの前年度比較）のページだけ、ページ番号のほかに文字として取り出せない（画像も入っていない）。" +
      "代わりになる資料も無く、第1表は当年度の款項だけ、予算の概要は構成のグラフだけで前年度の額が無い。",
    url: "https://www.city.omihachiman.lg.jp/gyosei/gyozaisei/yosan/17908.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-64",
  },
  {
    // 舞鶴市（262021）R3。R8〜R4 は収録済み（§13-75）。
    // 事項別明細書（総括）/shisei/cmsfiles/contents/0000007/7730/3jikoubetsumeisai(soukatsu).pdf（5ページ）・一般会計予算書・資料1・資料3 とも 600dpi CCITT の画像（pdftotext はページ番号だけ）。Wayback の CDX は0件。
    code: "262021", name: "舞鶴市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算書・事項別明細書（総括）・当初予算概要の資料が、どれも紙をスキャンした画像の PDF で、文字として取り出せない。",
    url: "https://www.city.maizuru.kyoto.jp/shisei/0000007730.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-75",
  },
  {
    // 舞鶴市（262021）R2。事項別明細書（総括）/shisei/cmsfiles/contents/0000006/6027/2jikoubetsumeisai(soukatsu).pdf は文字が取れるが、
    // 廃止款の行「（自動車取得税交付金）」が当年度空欄・比較が半角の `-61,800` で、当年度空欄の廃止款の判定（`△`/`▲` 前提）に当たらず前年度 Σ が −61,800 ずれる。
    // `amountTypos` は款と項の2行に同じ字面があり1回一致の制約で使えない。資料1・資料3 はスキャン。
    code: "262021", name: "舞鶴市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "款ごとの前年度比較が載る事項別明細書（総括）は文字が取れるが、廃止された款の行が当年度の欄が空白で減少額を半角のハイフンで書く形になっていて、既存のパーサがこの行を読めず前年度の合計が合わない。",
    url: "https://www.city.maizuru.kyoto.jp/shisei/0000006027.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-75",
  },
  {
    // 清瀬市（132217）R2。R8〜R3 は収録済み（§13-68）。
    // 説明資料 r2tousyoyosansetsumei.pdf（78p）は p.1〜2 だけテキスト・p.3 以降はスキャン JPEG。予算書 r2ippankaikeitousyo.pdf には総括が無い（款名も途中で切れる）。
    code: "132217", name: "清瀬市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason:
      "款ごとの前年度比較が載る当初予算説明資料は、表紙の後ろが紙をスキャンした画像で文字として取り出せない。" +
      "一般会計予算書には款ごとの総括の表が無い。",
    url: "https://www.city.kiyose.lg.jp/siseijouhou/zaisei/yosan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-68",
  },
  {
    // 龍ケ崎市（082082）R2。R8〜R3 は収録済み（§13-68）。
    // R2_Ryugasaki_Initial_Budget.pdf は全文が ToUnicode 欠落の化け。decodeGarble は廃止款の印「×」が U+0099 に化けて GARBLE_CHAR_MAP に無く throw（印を足せば Σ 差0・偵察がスクラッチで実測）。
    code: "082082", name: "龍ケ崎市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "一般会計予算書の文字が別の字に化けていて、廃止された款の行の印がこちらの復号の対応表に無いため、款ごとの表を読み切れない。",
    url: "https://www.city.ryugasaki.ibaraki.jp/shisei/zaisei/yosankessan/yosan/y-yosansyo/R2_Ryugasaki_Budget.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-68",
  },
  {
    // 室蘭市（012050）R8。R7・R6・R5・R3 は収録済み（§13-68）。
    // 予算書 content_20260318_112055.pdf（152p・29.6MB）は InDesign の電子原本だが文字が全部アウトライン化（p.13 で Tj/TJ 0・曲線 c 12,319）。
    // 予算の概要の款別表（物理 p.15/16）は百万円の四捨五入で Σ が −1 百万円割れる（validate の厳密一致で error）。
    code: "012050", name: "室蘭市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "一般会計予算書は文字を図形に変換した状態で作られていて、文字として取り出せない。" +
      "予算の概要にも款別の表はあるが百万円単位に丸めてあり、款の合計が総額と一致しない。",
    url: "https://www.city.muroran.lg.jp/administration/?content=1921",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-68",
  },
  {
    // 室蘭市（012050）R4・R2。WARP の旧サイトの予算書。R4（01_r4_ippankaikei.pdf）は ToUnicode の一部欠落で款名の漢字が消える（数字は健全）。
    // R2（01_r2_ippankaikei.pdf・総括 p.7/8）は化け字で、decodeGarble で19款は復号できるが港湾費・広域連合負担金・職員費とノンブルの「〜」が復号表に無い。
    code: "012050", name: "室蘭市", dataset: "budget", fiscalYears: ["R4", "R2"],
    categories: ["broken-text-layer"],
    reason:
      "一般会計予算書の総括のページの文字が別の字に化けている（令和4年度は款の名前の漢字が抜け落ち、令和2年度はこちらの復号の対応表に無い字を含む）。款の名前を確かめられないので収録しない。",
    url: "https://www.city.muroran.lg.jp/administration/?content=1921",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-68",
  },
  {
    // 米沢市（062022）R2。R8〜R3 は収録済み（§13-68）。
    // 年度ページ（旧サイト /2084.html・WARP）に予算書は一度も載っていない。予算の概要 r02yosannogaiyou2.pdf（13p）は全ページがスキャン（DocuCentre-V 4070・pdftotext 13バイト）。
    code: "062022", name: "米沢市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "この年度は予算書がウェブに掲載されておらず、予算の概要は紙をスキャンした画像の PDF で文字として取り出せない。",
    url: "https://warp.ndl.go.jp/20210410/20210410094039/https://www.city.yonezawa.yamagata.jp/2083.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-68",
  },
  {
    // 福知山市（262013）R2。R8〜R3 は収録済み（§13-68）。
    // 予算説明書 16865.pdf はスキャン画像に OCR の文字を重ねたもので誤認識がある（「市 仟」「士木費」「37フ,000」）。予算の要領 17343.pdf はフォント0の画像。
    code: "262013", name: "福知山市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "予算説明書は紙をスキャンした画像に機械で読み取った文字を重ねたもので、款の名前や数字に読み取りの誤りがある。議決された予算の要領は文字の無い画像。",
    url: "https://www.city.fukuchiyama.lg.jp/site/yosan/20303.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-68",
  },
  {
    // 牛久市（082198）R3。R8〜R4・R2 は収録済み（§13-67）。
    // 議案第18号に対する修正案「第１条中「２８，４６３，０００千円」を「２８，０１０，９５３千円」に改める。」（/data/doc/1616734624_doc_21_0.pdf）。
    // 概要（1614146964_doc_21_0.pdf）は原案で、款6 法人事業税交付金の行は整数が1つしかなく落ちる。予算書（1616734582_doc_21_0.pdf）の総括 p.11/12 は原案の額に取り消し線を引いて
    // 修正後の額を書き足した版面で、decodeGarble で読むと原案の額が Σ 差0 で通る（静かに誤る）。
    code: "082198", name: "牛久市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason:
      "議会で一般会計予算が修正されたが、市が公開している当初予算案の概要は修正前の原案のまま。" +
      "予算書の総括は原案の額に取り消し線を引いて修正後の額を書き足した版面で、修正後の款ごとの額を文字として正しく取り出せない。",
    url: "https://www.city.ushiku.lg.jp/shisei/shinotorikumi/keikaku-zeisei-shisaku-kaikaku/yosan-kessan/yosan/page009643.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-67",
  },
  {
    // 綾瀬市（142182）R5。R8・R7・R6・R4 は収録済み（§13-67）。
    // 予算書 r5yosansyo.pdf の歳入総括 p.19 は poppler で文字が二重に出る（`歳歳入入`・`1133,,447788,,026`）。見出しも取れず throw。概要 r5gaiyo.pdf の〔歳入〕は款を合算した12区分。
    code: "142182", name: "綾瀬市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "予算書のうち歳入の款ごとの前年度比較が載る総括のページが、同じ文字が二重に重なった状態で作られていて、文字として正しく取り出せない。" +
      "予算の概要の歳入の表は款をまとめた区分で、款ごとの額が載っていない。",
    url: "https://www.city.ayase.kanagawa.jp/soshiki/zaiseika/zaisei/14542.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-67",
  },
  {
    // 綾瀬市（142182）R3・R2。現行サイトの財政ページに年度が無く、r3yosansyo.pdf 等を推測で叩いて 404。Wayback の CDX（material/files/group/6/・旧サイト /hp/）に予算 PDF 0件。WARP は館内限定（403）。
    code: "142182", name: "綾瀬市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason:
      "市のサイトに当初予算の資料が残っておらず、インターネットアーカイブにも見当たらない。" +
      "国立国会図書館の WARP では、この市のサイトは館内でしか閲覧できない。",
    url: "https://www.city.ayase.kanagawa.jp/soshiki/zaiseika/zaisei/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-67",
  },
  {
    // 碧南市（232092）R4。R8〜R5・R3・R2 は収録済み（§13-70）。
    // 係数編 R4_yosankeisu.pdf（52p・4,650,593B）は Canon iR-ADV 6565 のスキャンで pdftotext 52バイト。
    code: "232092", name: "碧南市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason:
      "款ごとの前年度比較が載る予算の概要（係数編）が紙をスキャンした画像の PDF で、文字として取り出せない。",
    url: "https://www.city.hekinan.lg.jp/soshiki/kikaku_zaisei/zaiseika/finance/15078.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-70",
  },
  {
    // 天草市（432156）R8。R7〜R2 は収録済み（§13-70）。
    // 予算書 3_14086_75309_up_scyceax3.pdf（207p・25.9MB・PDFium）は pp.3–7 と 11–192 にテキストが無い（総括は描画された図形）。概要はスキャン＋OCR で前年度列が「令和7年度（6月補正後）」。
    code: "432156", name: "天草市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "一般会計予算書の総括のページが図形として描かれていて、文字として取り出せない。" +
      "当初予算の概要は紙をスキャンした画像に読み取った文字を重ねたもので、前年度の列も当初ではなく6月補正後の額になっている。",
    url: "https://www.city.amakusa.kumamoto.jp/kiji00314086/index.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-70",
  },
  {
    // 渋川市（102083）R8〜R2。1年度も収録できていない（§13-70）。
    // 予算書の「歳入歳出予算事項別明細書 1 総括」は全年度でフォント0・画像0（pdftotext 1バイト＝文字を図形化）。予算内示説明会資料の「歳入歳出予算総括表」はスキャン（R7 だけ OCR が崩れている）。
    // R5 だけ「予算書及び予算に関する資料（修正後）」の予算概要 p.5・p.6 に文字の款別表があるが、歳出の前年度が「末尾から2番目の整数」で既存の指定で読めず、財源内訳が修正前のまま（偵察の実測）。
    code: "102083", name: "渋川市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer", "scanned-image", "parser-unsupported"],
    reason:
      "款ごとに前年度と比べる表は、予算書の総括と予算内示説明会資料の総括表にあるが、予算書の総括は全年度とも文字を図形に変換した状態で作られていて、" +
      "内示説明会資料は紙をスキャンした画像になっている。令和5年度だけ修正後の予算概要に文字の表があるが、歳出の前年度の列がこちらの抽出処理で読める形になっていない。",
    url: "https://www.city.shibukawa.lg.jp/shisei/000276/000277/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-70",
  },
  {
    // 阿南市（362042）R5・R4。R8〜R6 は収録済み（§13-73）。
    // 当初予算（案）の概要 R5（/docs/2022030100060/ の tousyo_gaiyou_R5-anCler.pdf・51ページ）は表紙のほか文字0字・RICOH のスキャン、
    // R4（tousyo_gaiyo_r4.pdf・46ページ）は全文0字・pdffonts 0件（2026-10-22 に実測）。予算書は R5 以前がウェブに無い。
    code: "362042", name: "阿南市", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image"],
    reason:
      "当初予算（案）の概要が紙をスキャンした画像だけの PDF で、款ごとの表を文字として取り出せない。同じ年度の予算書はウェブに掲載されていない。",
    url: "https://www.city.anan.tokushima.jp/docs/2010090900065/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-73",
  },
  {
    // 阿南市（362042）R3・R2。WARP（2020-03〜2022-03）の「予算・決算」一覧と財政情報ページに概要へのリンクが無い。
    // 広報の「あらまし」は万円単位で前年度額が無い（R3・R2）。
    code: "362042", name: "阿南市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason:
      "千円単位の款ごとの当初予算と前年度の額を載せた資料が、市のサイトにも国立国会図書館の WARP に保存された版にも見当たらない。" +
      "広報のあらましは万円単位で、前年度の額が無い。",
    url: "https://www.city.anan.tokushima.jp/docs/2010090900065/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-73",
  },
  {
    // 豊明市（232297）R5・R4。R8〜R6・R3・R2 は収録済み（§13-73）。
    // 当初予算の概要 R5（202302_tousyoyosannogaiyou.pdf・58ページ）は文字0字・pdffonts 0件、R4（R4gaiyou.pdf・29.7MB）も 600dpi CCITT の画像。予算書・説明資料もスキャン。
    code: "232297", name: "豊明市", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image"],
    reason:
      "当初予算の概要・予算書・予算説明資料がどれも紙をスキャンした画像だけの PDF で、款ごとの表を文字として取り出せない。",
    url: "https://www.city.toyoake.lg.jp/4460.htm",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-73",
  },
  {
    // 栗東市（252085）R2。R8〜R3 は収録済み（§13-74）。
    // 「予算のすがた」R2yosannosugata.pdf p.13 の廃止款の行「 自動車取得税交付金      30,000  0.1%  30,000  0.1%」は款番号・印・「皆減」なし、当年度空欄で整数2つ（前年度当初＝前年度現計）。
    // 既存の廃止款の分岐（zeroCurAbolished・blankCurAbolished）に当たらず行ごと落ち、前年度 Σ が −30,000（warning 止まり）。印字に無い字を書き足す回避（amountTypos）は採らない。
    code: "252085", name: "栗東市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "款別の比較表のうち、廃止された款（自動車取得税交付金）の行が当年度の欄を空けた形で、こちらの抽出処理では前年度の額を正しく読めない（前年度の合計が3,000万円合わなくなる）。",
    url: "https://www.city.ritto.lg.jp/shisei/zaisei/yosan_kesan/7307.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-74",
  },
  {
    // 石岡市（082058）R2。R8〜R3 は収録済み（§13-74）。
    // 年度ページ（page006744）に「令和2年第1回定例会にて令和2年度石岡市一般会計予算が修正可決いたしました。」。予算書 1611556506_doc_32_1.pdf は原案のまま。
    // 訂正 PDF 1611556506_doc_32_0.pdf（3p）に総務費・民生費・衛生費・予備費の修正後の額だけがある（Σ は 34,460,000 で不変）。
    code: "082058", name: "石岡市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason:
      "一般会計予算は議会で修正して可決されたが、掲載されている予算書は修正前の原案のままで、修正後の額は変わった款だけを並べた別の資料にしか載っていない（総務費・民生費・衛生費・予備費の4款）。",
    url: "https://www.city.ishioka.lg.jp/shiseijoho/zaisei/yosan/page006744.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-74",
  },
  {
    // 鶴ヶ島市（112411）R3。R8〜R4・R2 は収録済み（§13-74）。
    // 予算書 1614166267_doc_430_0.pdf（176p）と予算概要の分割ファイルがすべてスキャン（pdftotext が1ページ1文字・p.16 は 1240×1754 の JPEG のみ＝偵察）。
    code: "112411", name: "鶴ケ島市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算書と予算の概要が、どちらも紙をスキャンした画像の PDF で、文字として取り出せない。",
    url: "https://www.city.tsurugashima.lg.jp/gyousei/zaiei/yosan/page007850.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-74",
  },
  {
    // 清須市（232335）R3・R2。R8〜R4 は収録済み（§13-76）。
    // 現行サイトの /yosan/3nendo/・/2nendo/ は 404。Wayback の CDX は年度索引（20220709）だけで予算書のページも PDF も無い。WARP は「Available only within the facilities of the National Diet Library」（館内限定）＝偵察。
    code: "232335", name: "清須市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason:
      "発行元のサイトから令和3年度・令和2年度の予算資料が削除されていて、ウェブ上の写し（Wayback Machine）にも残っていない。国立国会図書館の保存分は館内でしか閲覧できない。",
    url: "https://www.city.kiyosu.aichi.jp/shisei_joho/zaisei_jokyo/yosan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-76",
  },
  {
    // 鯖江市（182079）R2。R8〜R3 は収録済み（§13-76）。
    // WARP 20220809 の 2020tousyo.files/ippann.pdf p.5 で、廃止款「自動車取得税交付金」の行が金額の行「0 40,000 △40,000」と款名の行に分かれ、前年度 Σ が −40,000（try-parse で再現）。
    code: "182079", name: "鯖江市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "款別の総括のうち、廃止された款（自動車取得税交付金）の行が金額と款名で別々の行に割れていて、こちらの抽出処理では前年度の額を読めない（前年度の合計が4,000万円合わなくなる）。",
    url: "https://warp.ndl.go.jp/20220809/20220808141731/https://www.city.sabae.fukui.jp/about_city/yosan_kessan_kansa/yosan/2020tousyo.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-76",
  },
  {
    // 姶良市（462250）R3・R2。R8〜R4 は収録済み（§13-77）。
    // R3: 原案 32,047,000（予算書 2021-02-16 提出）を議案第37号（2021-03-29 提出・32,519,148）で出し直して成立。成立額の款別は修正箇所の
    //   syuseisetumei.pdf・syuseiyosan.pdf・syuseigaiyou.pdf（いずれもスキャン画像に取り消し線と修正値）だけ。r3_tosyo_yosangaiyou.pdf は原案。R3 の年度ページの setumei.pdf は R4 に上書き。
    // R2: 説明書 r2yosannsetumeisyo.pdf は議会修正前の原案 32,069,000、成立額 32,058,481。修正分 r2seumeisyosyuusei.pdf・r2yosannsyosyuusei.pdf はスキャン画像。
    code: "462250", name: "姶良市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason:
      "当初予算が議会で修正（令和2年度）または出し直し（令和3年度）されて成立したが、文字として読める款別の表は修正前の原案のもの。" +
      "成立した額の款別は、原案の額に修正値を書き加えたスキャン画像にしか載っておらず、文字として取り出せない。",
    url: "https://www.city.aira.lg.jp/zaisei/gyosei/yosan/kohyo/jokyo.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-77",
  },
  {
    // 飯能市（112097）R6〜R2。R8・R7 は収録済み（§13-77）。
    // 説明書 r6b01_j_ippan.pdf・r5b01_j_ippan.pdf・273440f074c4b.pdf（R4）・22949b2aadfdb.pdf（R3）・187793c28e22c.pdf（R2）は pdftotext 186〜193 文字・フォント0（R6 は CCITT 400dpi の画像）。
    // R6 の予算参考資料 r6c00_sankou2.pdf の款別表は金額順で「その他」に括り、使用料と手数料も合算。
    code: "112097", name: "飯能市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算に関する説明書（款ごとの前年度比較が載る総括を含む）が紙をスキャンした画像だけの PDF で、文字として取り出せない。",
    url: "https://www.city.hanno.lg.jp/shiseijoho/zaisei/yosan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-77",
  },
  {
    // 柏原市（272213）R6。R8・R7・R5〜R2 は収録済み（§13-78）。
    // 当初予算参考資料（/docs/2024052700037/）は60ページすべて CCITT 300dpi の画像（テキスト60字）。予算書（/_files/00512862/r6yosan-ippan-tokubetu.pdf）の総括 p.36 は
    // 歳出の消防費の数字がテキスト層で `962 ,18 1` と割れる（画像では 962,181）。`amountTypos` で直せば Σ 差0 だが、誤植用の指定をテキスト層の割れに流用するかは人の判断。
    code: "272213", name: "柏原市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason:
      "款別の歳出が載る当初予算参考資料が紙をスキャンした画像だけの PDF で、予算書の総括は一部の款の数字が文字の層の上で途中で割れていて、そのままでは正しく取り出せない。",
    url: "https://www.city.kashiwara.lg.jp/docs/2024032700019/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-78",
  },
  {
    // 名張市（242080）R7〜R3。R8・R2 は収録済み（§13-79）。
    // R7・R6 は予算書その1 の総括 p.11/12 の款名がアウトライン化（款番号と金額だけが文字）。R7 の「当初予算（案）のポイント」の対前年度比較は歳入の款を「譲与税・交付金」に合算。
    // R5・R4・R3 は予算書がスキャン画像（テキスト層0）。R5 の概要は円グラフだけ。推測のファイル名11通り・Wayback・WARP にも総括表は無い。
    code: "242080", name: "名張市", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3"],
    categories: ["broken-text-layer", "scanned-image", "format-mismatch"],
    reason:
      "款ごとの前年度比較が載る予算書の総括は、令和7・6年度は款名が文字として取り出せない形（図形）で作られ、令和5・4・3年度は紙をスキャンした画像になっている。" +
      "令和7年度の予算のポイントの比較表は、歳入の款をまとめた区分で款ごとの額が載っていない。",
    url: "https://www.city.nabari.lg.jp/130/045/100/020/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-79",
  },
  {
    // 北本市（112330）R4・R3。R8〜R5・R2 は収録済み（§13-81）。
    // 年度ページ（あらまし）に「当初案に対し、修正案により修正可決されました」。予算参考資料・予算書はどちらも原案（R4 は原案 22,343,000・修正後 22,326,410、R3 は原案 21,492,000・修正後 21,478,178）。R3 のあらましは …/g2/3/3/12102.html。
    // 年度ページの HTML に修正後の款別の表（前年度は比率だけ）があり、修正案 PDF（R4 R4toushoyosan_shuuseian.pdf・R3 R3tousyoyosannitaisurusyuuseian.pdf）は変わった款だけ（R4 は繰入金・土木費。前年度列つき）。
    code: "112330", name: "北本市", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["format-mismatch"],
    reason:
      "一般会計予算は議会で修正して可決された。前年度との比較が載っている予算参考資料と予算書は修正前の原案のままで、修正案には額が変わった款だけが載っている。年度ページの款別の表は修正後の額だが前年度の額が無い。",
    url: "https://www.city.kitamoto.lg.jp/soshiki/seisakusuisinbu/zaisei/gyomu/g2/3/3/13620.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-81",
  },
  {
    // 合志市（432164）R3。R8〜R4・R2 は収録済み（§13-81）。
    // 概要説明資料 p.4 の廃止款の行「（自動車取得税交付金） 0 0.0 1 ▲ 1 ▲ 100.0 0」は款番号・印・「皆減」なしの括弧書きで、末尾に市民一人当り額が付く。
    // 既存の廃止款の分岐に当たらず行ごと落ち、前年度 Σ が −1（warning 止まり）。栗東 R2・大館 R2 と同じ扱いで見送る。
    code: "432164", name: "合志市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported"],
    reason:
      "款別の構成表のうち、廃止された款（自動車取得税交付金）の行が括弧書きで款番号の無い形になっていて、こちらの抽出処理ではその行を読めない（前年度の合計が1千円合わなくなる）。原典の表は健全。",
    url: "https://www.city.koshi.lg.jp/kiji00320384/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-81",
  },
  {
    // 常滑市（232165）R8・R7・R6。R5・R4 は収録済み（§13-87）。概要の歳入の款別表（R8 R8_tosyo_gaiyo.pdf p.6 ほか）がラスタ画像で、予算書の総括・第1表もテキストはノンブルだけ。
    code: "232165", name: "常滑市", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["scanned-image"],
    reason:
      "当初予算の概要の歳入の款別表が画像で作られていて、文字として取り出せない。一般会計予算書の総括と第1表も、文字として取り出せるのはページ番号だけ。",
    url: "https://www.city.tokoname.aichi.jp/shisei/zaisei/1001458/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-87",
  },
  {
    // 常滑市（232165）R3。概要 R3gaiyou.pdf p.8 の歳入で、款21 諸収入が「(競艇事業収入)」の行と合わせて2行に分かれ、既存パーサが片方しか読まず歳入 Σ が割れる。
    code: "232165", name: "常滑市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported"],
    reason:
      "当初予算の概要の歳入の款別表で、諸収入の額が2行に分かれて書かれていて、既存のパーサが片方の行しか読めず合計が合わない。",
    url: "https://www.city.tokoname.aichi.jp/shisei/zaisei/1001458/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-87",
  },
  {
    // 常滑市（232165）R2。概要 R2_yosanngaiyo.pdf は現行サイトで 404・WARP（20201113）だけ。文字が化けていて、復号表に無い字で止まる。
    code: "232165", name: "常滑市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer"],
    reason:
      "当初予算の概要（国立国会図書館の WARP に保存された版）の文字が別の字に化けていて、既存の復号の対応表に無い字があるため読み取れない。",
    url: "https://warp.ndl.go.jp/20201114/20201113082546/https://www.city.tokoname.aichi.jp/_res/projects/default_project/_page_/001/001/459/R2_yosanngaiyo.pdf",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-87",
  },
  {
    // 佐伯市（442054）R2。R8〜R3 は収録済み（§13-82）。
    // 予算書 3_1997_4470_up_4n0mxoso.pdf（36MB・337p・Producer「Microsoft: Print To PDF」）はテキスト層もフォントも無い。概要の分冊「歳入」は「地方譲与税･各種交付金」をまとめた集約表で款別でない（偵察）。
    code: "442054", name: "佐伯市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason:
      "一般会計予算書が文字を持たない画像の PDF で、款ごとの表を文字として取り出せない。予算の概要の歳入の表は、いくつかの款をまとめた集計で款別になっていない。",
    url: "https://www.city.saiki.oita.jp/kiji0031997/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-82",
  },
  {
    // 玉名市（432067）R3・R2。R8〜R4 は収録済み（§13-82）。
    // 予算書は現行サイトに無い（議会の「市長提出議案」一覧は令和4年第2回から・R3 年度ページの Wayback 2022-01 版にも予算書なし）。
    // 「予算説明書（全体版）」（R3 dl?q=90540_…・R2 dl?q=73556_…）の歳入 p.5 は財源区分別（普通交付税・特別交付税の分割・小計行）で款別でない（偵察・try-parse で throw）。
    code: "432067", name: "玉名市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch"],
    reason:
      "この年度の予算書はウェブに掲載されておらず、掲載されている予算説明書の歳入の表は財源の区分ごと（市税の内訳・交付税の種類別など）で、款別の表になっていない。",
    url: "https://www.city.tamana.lg.jp/q/list/123.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-82",
  },
  {
    // 美濃加茂市（212113）R8〜R2。1年度も収録できていない（§13-83）。
    // R8: 概要 /uploaded/attachment/20115.pdf の款別表（p.12・p.15）は表のセルが JPEG 画像、予算書 20182.pdf の総括（物理 p.8・p.9）は文字がノンブルだけ（アウトライン化）。
    // R7〜R5: 概要（16397・12807・6815）は歳入を「譲与税・交付金」に合算し万円の億表記。予算書（16386・12814・Wayback の 6812）は文字がノンブルか表題だけ。
    // R4: 概要（6816）は千円だが歳入を合算。予算書は現行サイトで 404・Wayback は 1 MiB で途中切れ。
    // R3・R2: 概要（6817・6818）は歳入を合算。p.5 に「譲与税・交付金」の内訳表があり合成すれば22款に戻せるが、既存のパーサでは読めない（新しい読み方の判断が要る）。
    code: "212113", name: "美濃加茂市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "款ごとの前年度比較が載る予算書の総括は、数字や款名が文字として取り出せない形（図形や画像）で作られている。" +
      "文字として読める予算の概要は、歳入の地方譲与税や各種の交付金を「譲与税・交付金」の1行にまとめていて、款ごとの額が載っていない。",
    url: "https://www.city.minokamo.lg.jp/soshiki/28/2568.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-83",
  },
  {
    // 常総市（082112）R4・R3。R8〜R5・R2 は収録済み（§13-84）。
    // 予算書（R4 1675057585_doc_8_0.pdf・R3 1675062386_doc_8_0.pdf）は CCITT のスキャン画像でテキスト層が無い（偵察）。R4 は議会ページの別版（402頁）も画像。
    code: "082112", name: "常総市", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["scanned-image"],
    reason:
      "一般会計の予算書が紙をスキャンした画像だけの PDF で、款ごとの表を文字として取り出せない。",
    url: "https://www.city.joso.lg.jp/kurashi_gyousei/shisei/zaisei/budget/budget_doc/r4.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-84",
  },
  {
    // 栗原市（042137）R6〜R2。R8・R7 は収録済み（§13-84）。
    // 全会計の予算書を1本にまとめた zip（R6 20240311.zip・R5 20230310.zip・R4 20220307.zip・R3 20210308.zip（72.5MB）・R2 20200309.zip）。
    // 中の一般会計 PDF は総括のテキスト層があり try-parse で Σ 差0（偵察）だが、kofu-yosansho は zip の中のエントリを選べない。
    code: "042137", name: "栗原市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason:
      "予算書が全会計をまとめた圧縮ファイル（zip）で配られていて、こちらの抽出処理はその中の一般会計のファイルを取り出して読む手順を持っていない。中の資料は健全。",
    url: "https://www.kuriharacity.jp/li/030/040/001/020/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-84",
  },
  {
    // 糸満市（472107）R6〜R2。R8・R7 は収録済み（§13-86）。
    // 財政情報ページ（/soshiki/3/11747.html）の予算の欄は、R6〜H29 が「予算概要」の PDF 1本だけ（R6 14877・R5 14482・R4 14483・R3 14484・R2 14485）。中身は歳入の款別と歳出の性質別で、目的別の款が無い。WARP の年度一覧（2024-06・2025-03）も同じ（偵察）。
    code: "472107", name: "糸満市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason:
      "この年度の予算書はウェブに掲載されておらず、掲載されている予算の概要の歳出は性質別（人件費・扶助費など）の表で、目的別（款別）の表が無い。",
    url: "https://www.city.itoman.lg.jp/soshiki/3/11747.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-86",
  },
  {
    // 大和高田市（292028）R8。R7〜R2 は収録済み（§13-86）。
    // 「令和8年度 予算の概要」（R8-yosan-gaiyou.pdf・32p）は26ページが画像（CCITT）で抽出できるのはノンブルだけ。予算書一般会計・予算に関する説明書も全ページがスキャン（偵察）。
    code: "292028", name: "大和高田市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["scanned-image"],
    reason:
      "予算の概要・予算書・予算に関する説明書のどれもが紙をスキャンした画像の PDF で、款ごとの表を文字として取り出せない。",
    url: "https://www.city.yamatotakada.nara.jp/shisei/zaisei_yosan_kessan/3298.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-86",
  },
  {
    // 白河市（072052）R8〜R2。1年度も収録できていない（§13-88）。
    // 「当初予算の概要」（/data/doc/1773647214_doc_32_0.pdf ほか）は款別を円グラフと主要6科目でしか示さず、款別×前年度当初の表が無い（R8 p.4 が参照する「別紙 対前年度比較表」は PDF に無い）。
    // R6〜R2 の概要はスキャン画像。議案要旨は款別の当年度額を文章で述べるだけ。予算書の本体はウェブで見つからない。
    code: "072052", name: "白河市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason:
      "市が公表している当初予算の概要は、款ごとの歳入・歳出を円グラフや主な科目だけで示していて、款ごとに前年度の当初予算と比べた表が載っていない。" +
      "令和6年度以前の概要は紙をスキャンした画像で、文字として取り出せない。",
    url: "https://www.city.shirakawa.fukushima.jp/page/dir001196.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-88",
  },
  {
    // 下松市（352071）R2。R8〜R3 は収録済み（§13-88）。
    // 予算説明資料 r2yosansetumeisiryou.pdf の歳入（見開き p.7/8）で、新設の法人事業税交付金の前年度セルが「-」。見開き組み（revenueSpread）では前処理（dashAsZero）が効かず前年度 Σ が +75,500 ずれる。
    // 予算書 r2yosansho1.pdf はスキャン画像（テキスト層0）。
    code: "352071", name: "下松市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported", "scanned-image"],
    reason:
      "予算説明資料の款別の表は見開きの組みで、新しくできた款の前年度欄が「-」になっているため、いまの読み取りでは前年度の額を正しく取り出せない。予算書は紙をスキャンした画像で、文字として取り出せない。",
    url: "https://www.city.kudamatsu.lg.jp/kikaku/kikaku/zaisei/yosansho.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-88",
  },
  {
    // 柳川市（402079）R4〜R2。R8〜R5 は収録済み（§13-89）。
    // 予算書 R4-tousyoyosannsyo.pdf（170p・18.9MB）・R3（41.9MB）・R2（16.0MB）は pdftotext でノンブルだけ（R4 は170字）。同じ年度の記者会見説明資料もスキャン（偵察）。
    code: "402079", name: "柳川市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算書と記者会見説明資料が、どちらも紙をスキャンした画像の PDF で、款ごとの表を文字として取り出せない。",
    url: "https://www.city.yanagawa.fukuoka.jp/shisei/zaisei/yosan.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-89",
  },
  {
    // 日田市（442046）R3。R8〜R4・R2 は収録済み（§13-90）。
    // 議会が一般会計予算を修正可決（R3-03-22・総額 38,121,169 から 38,111,857 に・繰入金・市債・民生費の3款）。当初予算の概要（5413.pdf）はスキャン画像。
    // 予算に関する説明書（4431.pdf）は総括 p.12 が化け（復号表に無い字が2字）、p.13・p.14 は修正後と原案の額が上下に重ねて印字されている（偵察）。
    code: "442046", name: "日田市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason:
      "一般会計予算は議会で修正して可決された。当初予算の概要は紙をスキャンした画像だけの PDF で、予算に関する説明書は文字の一部が化けていて修正後と修正前の額が重ねて印字されているため、款ごとの額を正しく取り出せない。",
    url: "https://www.city.hita.oita.jp/soshiki/4/2349.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-90",
  },
  {
    // 天童市（062103）R4。R8〜R5 は収録済み（§13-90）。
    // 予算概要説明資料（現行サーバに残る）は ToUnicode 欠落で、表題「３ 一般会計予算内訳表」と「伸び率」「備考」の13字が復号表に無く throw する（偵察）。
    code: "062103", name: "天童市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["parser-unsupported"],
    reason:
      "予算概要説明資料の文字が PDF の中で別の字に置き換わっていて、こちらの対応表に無い字が13字あるため読めない。",
    url: "https://www.city.tendo.yamagata.jp/municipal/shisaku/zaisei_zaisei.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-90",
  },
  {
    // 天童市（062103）R3・R2。R8〜R5 は収録済み（§13-90）。
    // 発行元は年度ページをローリングで差し替え、WARP の2020〜2023年の各版を見ても R3・R2 は「当初予算のあらまし」（8ページ・円グラフと万円単位の本文）しか掲載されていない（偵察）。
    code: "062103", name: "天童市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason:
      "ウェブに掲載されていたのは円グラフと文章の「当初予算のあらまし」だけで、款ごとに前年度と比べた表や予算書は掲載されていない。",
    url: "https://www.city.tendo.yamagata.jp/municipal/shisaku/zaisei_zaisei.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-90",
  },
  {
    // 玉野市（332046）R8。R7〜R2 は収録済み（§13-91）。
    // 「令和8年度 玉野市一般会計・特別会計予算書」（/uploaded/attachment/33556.pdf・42.6MB・353p・JUST PDF 6）は全ページの文字がアウトライン化され、pdftotext は改ページ記号だけ。総括ページはフォントも画像も0。当初概要は百万円で款をまとめた区分しか無い（偵察）。
    code: "332046", name: "玉野市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "一般会計予算書の文字がすべて図形として描かれていて、文字として取り出せない。当初予算の概要は百万円単位で、いくつかの款をまとめた区分しか載っていない。",
    url: "https://www.city.tamano.lg.jp/site/zaisei/54011.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-91",
  },
  {
    // 福生市（132187）R5・R4。R8〜R6・R3・R2 は収録済み（§13-92）。予算書の総括は R4 が歳入ページ（物理 p.19）だけ文字が図形に変換されていて（pdfimages 0件）、R5 は文字が二重に描かれて「88,,092,」のように崩れる。
    //   代わりの予算説明書（実施計画）の「４ 一般会計予算」は款別表の下に市税の内訳表が続き、「５ 都市計画税」の行（整数4個）が合計行「計」（整数3個）より多くの整数を持つため、既存パーサの合計行の選定が外れる（Σ が +34,148,659 ずれて止まる）。
    //   合計行のラベルに金額を書く回避策はパーサのコメントで禁じている。表の下端で打ち切る指定が無い。
    code: "132187", name: "福生市", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason:
      "予算書の総括のページは、R4 は歳入の表の文字が図形として描かれ、R5 は文字が二重に描かれていて、どちらも数字を正しく取り出せない。代わりの予算説明書の款別表は、すぐ下に続く市税の内訳表を合計の行と取り違えてしまい、今の読み取り方では読めない。",
    url: "https://www.city.fussa.tokyo.jp/municipal/aboutfussa/finances/yosan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-92",
  },
  {
    // 白岡市（112461）R4。R8〜R5・R3・R2 は収録済み（§13-93）。
    // 年度ページ（7509.html）「※一般会計予算は、議会において修正案が提出され、可決されました。」。修正内容 PDF（R4_ippan_syusei.pdf）は財産収入 48,348 を 47,331 に（△1,017）・繰入金 588,736 を 589,753 に（+1,017）。
    // 予算案の概要・予算書（R4yosansyo.pdf）とも原案のまま。R5 の前年度列は修正後と一致。
    code: "112461", name: "白岡市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason:
      "一般会計予算は議会で修正して可決されたが、掲載されている予算案の概要と予算書は修正前の原案のままで、修正後の額は変わった款だけを並べた別の資料にしか載っていない（財産収入・繰入金の2款）。",
    url: "https://www.city.shiraoka.lg.jp/shiseijoho/gyozaisei/2/7509.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-93",
  },
  {
    // 富谷市（042161）R8〜R5・R3・R2。R4 は概要にテキスト層があり収録できるが、ライセンスが割れるので人の判断待ち（§13-93）。
    // 記者発表【資料②】「当初予算の概要」と「各種会計予算及び予算に関する説明書」が、R4 の概要を除いて CCITT のスキャン画像（ページごとの文字数を偵察が実測）。
    code: "042161", name: "富谷市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "当初予算の概要と予算書が、どちらも紙をスキャンした画像だけの PDF で、款ごとの表を文字として取り出せない。",
    url: "https://www.tomiya-city.miyagi.jp/shisei/zaisei/giansyo/koukai-yosansyo.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-93",
  },
  {
    // 瑞穂市（212164）R5。R8〜R6・R4〜R2 は収録済み（§13-94）。R5 は市長選挙を控えた骨格予算で、年度ページの「予算概要」（11ページ）は当初予算のポイントと会計別の総額だけで款別表が無い。予算書はウェブに無い。
    code: "212164", name: "瑞穂市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["format-mismatch"],
    reason:
      "この年度の予算概要は骨格予算の簡略版で、款ごとの額と前年度の額を並べた表が載っていない。予算書はウェブに掲載されていない。",
    url: "https://www.city.mizuho.lg.jp/12568.htm",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-94",
  },
  {
    // 気仙沼市（042056）R3・R2。R8〜R4 は収録済み（§13-94）。説明書（03_02_ichi_01.pdf・R2.tousyo_setumei1.pdf）の総括（物理 p.10-11）に文字層が無い（表がベクタ描画・pdfimages 0件）。p.6-7 の歳入歳出予算総括表は文字で取れるが当年度の列だけ。
    code: "042056", name: "気仙沼市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer"],
    reason:
      "一般会計予算説明書の総括（前年度の額と並べた表）のページが、文字ではなく図形として描かれていて、文字として取り出せない。文字で取れる総括表には当年度の額しか無い。",
    url: "https://www.kesennuma.miyagi.jp/li/shisei/040/010/010/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-94",
  },
  {
    // 伊達市（072133）R7。R8・R6〜R4 は収録済み（§13-94）。「当初予算の概要」（69489.pdf）は DocuWorks 出力で、テキスト層もフォントも画像も持たないアウトライン図形（pdftotext は3字）。Wayback 20250624 の捕捉も同じファイル。
    code: "072133", name: "伊達市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason:
      "当初予算の概要の款別の表が、文字ではなく図形として描かれていて、文字として取り出せない。予算書はウェブに掲載されていない。",
    url: "https://www.city.fukushima-date.lg.jp/soshiki/6/77519.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-94",
  },
  {
    // 伊達市（072133）R3・R2。概要（64639.pdf・44731.pdf）は記者会見のスライドで、款別は円グラフの万円表記だけ。事業説明書・R2 ポイントにも款別×前年度の表が無い。予算書は未掲載。
    code: "072133", name: "伊達市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch"],
    reason:
      "ウェブに掲載されている当初予算の資料は、款別の額を円グラフで示しているだけで、前年度の額と並べた表が無い。予算書は掲載されていない。",
    url: "https://www.city.fukushima-date.lg.jp/soshiki/6/50720.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-94",
  },
  {
    // 四條畷市（272299）R6・R5・R4・R2。R8・R7・R3 は収録済み（§13-95）。
    // R6（26641.pdf）は歳入の総括 p.8 が50字だけで画像も0件＝字が図形。R5（22071.pdf）は総括の両ページが50〜62字。R4（18010.pdf）は歳出 p.9 の字が約36pt ずれて二重に描かれ、layout は合計行が割れ、raw は款番号が金額の間に入る。R2（9448.pdf）はスキャン（偵察）。
    code: "272299", name: "四條畷市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R2"],
    categories: ["broken-text-layer", "scanned-image", "parser-unsupported"],
    reason:
      "令和6・5年度の予算書の総括は文字が図形として描かれていて文字として取り出せない。令和4年度は歳出の表の文字が二重に重ねて描かれていて、こちらの抽出処理では読めない。令和2年度は紙をスキャンした画像の PDF。",
    url: "https://www.city.shijonawate.lg.jp/life/8/53/251/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-95",
  },
  {
    // 羽生市（112160）R8。R7〜R2 は収録済み（§13-95）。
    // 現行の「当初予算の概要」（/docs/2025022500022/file_contents/file_20262183144022_1.pdf・CubePDF/Ghostscript）は ToUnicode 欠落で、数字は ASCII−0x1E、漢字は既存の復号表に無い化け方（decodeGarble でも throw）。
    // テキスト層が健全な（案）版（file_20262124171224_1.pdf）は発行元で 404・Wayback にだけある。予算説明書はテキスト層が無い（偵察）。
    code: "112160", name: "羽生市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason:
      "掲載されている当初予算の概要は文字の対応表が欠けていて、数字と漢字が化けて取り出せない。予算説明書は文字を持たない画像の PDF。",
    url: "https://www.city.hanyu.lg.jp/docs/2025022500022/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-95",
  },
  {
    // つくばみらい市（082350）R3・R2。R8〜R4 は収録済み（§13-95）。
    // 予算書（表紙から歳入）は Canon スキャナの画像でフォント0。予算資料の款別前年度比較表は歳入と歳出が1ページに横並びの回転ページ（R3 p.10・R2 p.14）で、CropX は縦に切れて左右に分けられない（pdftotext -y/-H なら分かれる＝y 方向の切り出しが要る・偵察）。
    code: "082350", name: "つくばみらい市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image", "parser-unsupported"],
    reason:
      "予算書は紙をスキャンした画像の PDF。予算資料の款別の比較表は歳入と歳出が1ページに横に並んだ回転したページで、こちらの抽出処理では左右を分けられない。",
    url: "https://www.city.tsukubamirai.lg.jp/gyousei/zaisei/yosan/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-95",
  },
  {
    // 宮古島市（472140）R4・R3。R8〜R5・R2 は収録済み（§13-96）。
    // どちらも議会で修正可決（R4-03-25 議案第10号・R3-03-25 議案第12号）。予算書は見え消しで、テキスト層に原案と修正後が両方入る（偵察）。
    code: "472140", name: "宮古島市", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["parser-unsupported"],
    reason:
      "議会で修正して可決された予算で、予算書は原案の数字に取消線を引いて修正後の数字を重ねて印字しており、文字の情報には修正前と修正後の両方の数字が入っているため、修正後の額だけを取り出せない。",
    url: "https://www.city.miyakojima.lg.jp/soshiki/shityo/soumubu/zaisei/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-96",
  },
  {
    // 直方市（402044）R2。R8〜R3 は収録済み（§13-96）。
    // 年度ページ /shisei/_1236/_12739/_12744.html は現行で 404・Wayback 2023-08 に参考資料・概要だけ。予算書は Wayback の CDX にも無い（偵察）。
    code: "402044", name: "直方市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason:
      "予算書がウェブに無い。年度ページは参考資料・概要だけで、参考資料の歳出は性質別と款×性質の表で、款ごとの前年度額が無い。",
    url: "https://www.city.nogata.fukuoka.jp/shisei/_1236/_12739.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-96",
  },
  {
    // 滝沢市（032166）R3・R2。R8〜R4 は収録済み（§13-96）。
    // 「当初予算の内容」（WARP 20220710 …/var/rev0/0116/6193/01_r3yosan-naiyou.pdf・…/0116/6197/01_r2yosan-naiyou.pdf）は会計別総額表が先に来る（偵察）。
    code: "032166", name: "滝沢市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["parser-unsupported"],
    reason:
      "予算に関する説明書が掲載されていない。代わりの「当初予算の内容」は、款ごとの表の前に会計ごとの総額の表があり、合計の行の名前が同じなので、会計ごとの総額を歳入の款として読んでしまう。",
    url: "https://www.city.takizawa.iwate.jp/about-takizawa/soshiki-gaiyo/zaisei-gaiyo/contents-2269",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-96",
  },
  {
    // 宇佐市（442119）R8〜R2。1年度も収録できていない（§13-97）。
    // 「当初予算（一般会計）の概要」p.4 歳入・p.5 歳出（目的別）は7年度とも同じ様式・テキスト層あり。歳出は CropX と kanNoless で Σ 差0（偵察）。
    // 歳入の「ゴルフ場利用税交付金」は款名が2行に折り返し、金額が名前欄の空いた別行に来る（`200   134   66   49.3`）。当年度額にカンマが無いので
    // kanNoless でも行頭の数字が款番号に読まれて1列ずれ、全年度で歳入の Σ が割れる。amountTypos での回避は採らない（原典の誤植ではない）。
    code: "442119", name: "宇佐市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason:
      "款別の歳入の表のうち、ゴルフ場利用税交付金の行は款名が2行に折り返して金額が別の行に来るため、こちらの抽出処理では金額の先頭の数字を款の番号と取り違え、歳入の合計が合わなくなる。原典の表は健全。",
    url: "https://www.city.usa.oita.jp/sougo/soshiki/10/gyozaiseikeiei/2/1_2/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-97",
  },
  {
    // 茅野市（202142）R7。R8 は収録済み（§13-98）。予算書 37082.pdf・概要 37081.pdf は現行 404、Wayback 2025-04-01 に完全版（偵察）。
    code: "202142", name: "茅野市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason:
      "予算書の総括のページは文字が図形で描かれていて文字の情報が無い。代わりの予算概要は、款の番号が金額と別の行にある款があり、歳入の款ごとの額を正しく取り出せない。",
    url: "https://www.city.chino.lg.jp/soshiki/kanri/yosan.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 茅野市（202142）R6・R5。R6 は 32414/32418.pdf（Wayback 0件）、R5 は 27913/27912.pdf（Wayback は 1,048,576 B で切れた1件だけ）。WARP は館内限定で 403（偵察）。
    code: "202142", name: "茅野市", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["no-material"],
    reason:
      "予算書と予算概要は発行元のサイトから消えていて、国立国会図書館の保存は館内でしか見られず、インターネットアーカイブにも完全な写しが無い。",
    url: "https://www.city.chino.lg.jp/soshiki/kanri/yosan.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 茅野市（202142）R4・R3。説明書は Wayback 20220705 の 23233.pdf・23255.pdf。歳出は切り抜きで Σ 差0、歳入は Σ が割れる（偵察）。
    code: "202142", name: "茅野市", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["parser-unsupported"],
    reason:
      "予算書は掲載されていない。代わりの「わかりやすい予算説明書」は、款の番号が金額と別の行にある款があり、歳入の款ごとの額を正しく取り出せない。",
    url: "https://web.archive.org/web/20221208040523/https://www.city.chino.lg.jp/soshiki/kanri/wakariyasuiyosan.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 茅野市（202142）R2。説明書は Wayback 20220706 の 12524.pdf（偵察）。
    code: "202142", name: "茅野市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason:
      "予算書は掲載されていない。代わりの「わかりやすい予算説明書」は金額が億円・万円に丸めてあり、千円単位の款ごとの額が無い。",
    url: "https://web.archive.org/web/20221208040523/https://www.city.chino.lg.jp/soshiki/kanri/wakariyasuiyosan.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 湖南市（252115）R7。R8・R6〜R2 は収録済み（§13-98）。R7toushoyosangaiyou_2.pdf の物理 p.13 が JPEG 2枚（歳入 p.9 はテキストあり）。差し替え前の版は未確認（偵察）。
    code: "252115", name: "湖南市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["scanned-image"],
    reason:
      "当初予算の概要の歳出の款別の表が画像で、文字の情報が無い。予算書はウェブに掲載されていない。",
    url: "https://www.city.shiga-konan.lg.jp/shisei/zaisei_gyoseikaikaku/2_1/yosan/36904.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 岩出市（302091）R6〜R2。R8・R7 は収録済み（§13-98）。WARP の旧サイトの年度一覧でも予算書と予算説明書の2点だけ（偵察）。
    code: "302091", name: "岩出市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason:
      "予算書・予算説明書は紙をスキャンした画像だけの PDF で、款ごとの額を載せた文字の資料（予算の概要）は当時から掲載されていない。",
    url: "https://www.city.iwade.lg.jp/life/6/21/93/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 安中市（102113）R6・R5。R8・R7・R3・R2 は収録済み（§13-98）。10171.pdf・6801.pdf とも WARP 版と同一ハッシュ（偵察）。
    code: "102113", name: "安中市", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["broken-text-layer"],
    reason:
      "当初予算の概要の表が図形で描かれていて文字の情報が無い。予算書はウェブに掲載されていない。",
    url: "https://www.city.annaka.lg.jp/page/2461.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 安中市（102113）R4。概要 6805.pdf は案の 25,280,000、議決は 25,264,266（R5 の前年度列・広報あんなか 2022年5月号）（偵察）。
    code: "102113", name: "安中市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason:
      "一般会計予算は議会で修正して可決されたが、掲載されている当初予算の概要は修正前の案の額のままで、議決された額と教育費・繰入金・諸収入が合わない。",
    url: "https://www.city.annaka.lg.jp/page/2461.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-98",
  },
  {
    // 伊賀市（242161）R6。R7・R5〜R2 は収録済み（§13-100）。発議第2号（令和6年3月22日）で 46,499,286→46,466,743（総務費・繰入金を各 32,543 減額）。
    // 予算書（0000011/11845/R6_ippankaikei.pdf）・予算概要書は原案のまま。修正後の款別は R7 予算書の前年度列にしかない（偵察・R7 の前年度列で裏が取れる）。
    code: "242161", name: "伊賀市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason:
      "一般会計当初予算は議会で修正されて可決されたが、掲載されている予算書・予算概要書は修正前の原案のもので、総務費・繰入金と合計が議決された額と合わない。" +
      "議決された額の款別の表は翌年度の予算書の前年度の列にしか載っていない。",
    url: "https://www.city.iga.lg.jp/0000011845.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-100",
  },
  {
    // 伊賀市（242161）R8。発議第1号（令和8年3月26日）で 48,716,783→48,710,177（教育費・繰入金を各 6,606 減額）。
    // 予算書（0000013/13789/9toushoyosannsho.pdf）は原案のまま。修正後の総括は発議の議案資料に修正前と並べた見え消しで、パーサは「歳入合計 行が見つかりません」で throw（偵察）。
    code: "242161", name: "伊賀市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason:
      "一般会計当初予算は議会で修正されて可決されたが、掲載されている予算書・予算概要書は修正前の原案のもので、教育費・繰入金と合計が議決された額と合わない。" +
      "修正後の総括は修正案の資料に修正前の数字と並べて載っているだけで、そのままでは款別の金額を読み取れない。",
    url: "https://www.city.iga.lg.jp/0000013789.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-100",
  },
  {
    // 野洲市（252107）R8〜R4。財政課「予算資料」（/material/files/group/5/r8yosansiryou.pdf ほか）の【歳入】比較表 p.6–7・【歳出】目的別比較表 p.10–11（§13-102）。
    // 歳出は款別（12款・前年度当初つき・R8〜R4 で鎖が全款一致）だが、歳入は「県税交付金等」「その他」にまとめた財源区分（R8・R7 は11区分・R6〜R4 は寄附金も「その他」に入れた10区分）。
    // ⚠ try-parse は Σ 差0 で通り、validate の語彙ゲートにも当たらない（沖縄県 §11c と同じ静かに通る型）。予算書（事項別明細書）はウェブに無い（偵察）。
    code: "252107", name: "野洲市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason:
      "予算資料の歳出は款別の比較表だが、歳入の比較表は県税交付金等や「その他」にまとめた財源の区分で款別になっていない（年度によって区分の切り方も変わる）。" +
      "予算書（事項別明細書）はウェブに掲載されていない。",
    url: "https://www.city.yasu.lg.jp/gyoseijoho/gyozaisei/zaisei-yosan-kessan/yosan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-102",
  },
  {
    // 野洲市（252107）R3・R2。予算資料（R3gaiyou.pdf・yosanshiryo00.pdf）は RICOH MP C6004 のスキャン（pdftotext 43〜49 バイト・フォント0）。歳入は R4 以降と同じ財源区分（偵察が画像で確認）。
    code: "252107", name: "野洲市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason:
      "予算資料は紙をスキャンした画像で文字の情報が無く、歳入の比較表も令和4年度以降と同じく財源の区分で款別になっていない。",
    url: "https://www.city.yasu.lg.jp/gyoseijoho/gyozaisei/zaisei-yosan-kessan/yosan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-102",
  },
  {
    // 二本松市（072109）R6〜R2。R8・R7 は予算書で収録済み（§13-102）。予算書の掲載は R7 から。R6〜R3 の「予算概要」「重点事業等の概要」は歳入が自主財源・依存財源の区分、
    // 歳出も小さい款を「その他」に合算。R2 は「重点事項」パンフレットだけ。R6 の当初予算のページの空のリンク（1710253810）は WARP の 2024-04 の捕捉で既に 404（偵察）。
    code: "072109", name: "二本松市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason:
      "ウェブに掲載されている当初予算の資料は、令和6〜3年度が予算概要・重点事業等の概要（歳入を款ではなく自主財源・依存財源の区分で示し、歳出も一部の款を「その他」にまとめている）、" +
      "令和2年度が重点事項のパンフレットだけで、款別の前年度比較の表が無い。予算書は令和7年度からしか掲載されていない。",
    url: "https://www.city.nihonmatsu.lg.jp/shisei/zaisei/yosan/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-102",
  },
  {
    // 阪南市（272329）R2。R8〜R5 は予算書・R3 は当初予算案の概要で収録（§13-103）。R2 の概要（R2tousyogaiyou3.pdf・10p）は pdftotext が10字のスキャン画像。予算書は現行サイトにも WARP の初回収集（2022-05）の一覧にも無い（偵察）。
    code: "272329", name: "阪南市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason:
      "当初予算案の概要は紙をスキャンした画像で文字の情報が無く、予算書はウェブに掲載されていない。",
    url: "https://www.city.hannan.lg.jp/kakuka/somu/gyoukaku/zaisei/yosan_kessan/index.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-103",
  },
  {
    // 高浜市（232271）R4。予算書 /uploaded/attachment/20269.pdf（423p・DocuWorks）の総括 p.51 は pdftotext が化け字だけで数字が1つも無い（2026-10-22 に自分で取得して確認）。
    // SimSun・Malgun 等15種の CID で ToUnicode が別字に当たる型。記者発表資料・概要は歳入が7区分にまとめた表だけ（偵察・§13-104）。
    code: "232271", name: "高浜市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "予算書は文字の情報が壊れていて、金額の数字も読み取れない。記者発表資料と概要は歳入を款別ではなく7つの区分にまとめた表だけ。",
    url: "https://www.city.takahama.lg.jp/soshiki/zaimu/2414.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-104",
  },
  {
    // みどり市（102121）R6〜R2。予算書（各会計予算及び同説明書）の掲載は R7 から（WARP 2024-04・2024-07・2025-01 の年度ページは概要だけ・2025-07-08 版に R7 予算書が初出＝偵察）。
    // R6〜R2 の「当初予算概要」は広報みどり4月号の1ページで、款別は円グラフの億円丸め・前年度の款別額なし。R3 はスキャン画像（§13-105）。
    code: "102121", name: "みどり市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason:
      "予算書は令和7年度からしか掲載されていない。それ以前の当初予算概要は広報紙の1ページで、款別の金額は円グラフの億円単位だけで前年度の款別の金額も無い（令和3年度はスキャン画像）。",
    url: "https://www.city.midori.gunma.jp/shisei/1001657/1001832/1003151.html",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-105",
  },
  {
    // 佐渡市（152242）R2。一般会計当初予算は議会修正（44,540,000→44,502,926・教育費・国庫支出金・繰入金）。予算書（10569.pdf）は原案で、歳入の総括ページはアウトライン化（テキスト層なし）。
    // 「当初予算の概要（修正可決後）」（21928.pdf）は見え消し（上段＝修正後・下段＝修正前の取消線）で、既存パーサは throw（§13-105）。
    code: "152242", name: "佐渡市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch", "broken-text-layer"],
    reason:
      "一般会計当初予算は議会で修正されて可決されたが、予算書は修正前の原案で、歳入の総括ページは文字の情報が無い。修正後の予算の概要は修正前の数字を取消線で並べた見え消しで、款別の金額をそのまま読み取れない。",
    url: "https://www.city.sado.niigata.jp/life/4/34/161/",
    checkedOn: "2026-10-22", ref: "docs/data-sources.md §13-105",
  },
  {
    // 函館市（012025）R6。「函館市各会計予算（案）資料」の総括表のページ（物理 p.8〜10）は文字がアウトライン化され、テキスト層はページ番号だけ。
    // Wayback の別の捕捉（20240613）は 1,046,856 バイトで途中切れ（§13-106）。R7 の前年度列（R6 当初 143,270,000）には数字が残る。
    code: "012025", name: "函館市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["scanned-image"],
    reason:
      "予算資料の総括表のページは文字が図形に変換されていて、文字の情報がページ番号しか無く、款別の金額を読み取れない。",
    url: "https://www.city.hakodate.hokkaido.jp/docs/2014022600122/",
    checkedOn: "2026-10-25", ref: "docs/data-sources.md §13-106",
  },
  {
    // 函館市（012025）H21。単独の「一般会計歳入歳出予算内訳」PDF の漢字フォントに ToUnicode が無く、款名がテキスト層に出ない（§13-106）。
    code: "012025", name: "函館市", dataset: "budget", fiscalYears: ["H21"],
    categories: ["broken-text-layer"],
    reason:
      "予算の内訳の資料は、漢字の文字の対応表が埋め込まれておらず、款の名前を文字として読み取れない。",
    url: "https://www.city.hakodate.hokkaido.jp/docs/2021111200026/",
    checkedOn: "2026-10-25", ref: "docs/data-sources.md §13-106",
  },
  {
    // 東根市（062111）R3・R2。予算書のウェブ掲載は R4 から（landing 原文「令和4年度より一般会計及び特別会計予算書を当ページで公開しています。」）。
    // 概要（R3 は A3 で1ページ・R2 は A4 で2ページ）は市報の見開きで、款をまとめた円グラフと文章だけ（§13-107）。Wayback・WARP は未確認。
    code: "062111", name: "東根市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch"],
    reason:
      "予算書のウェブへの掲載は令和4年度からで、それより前の年度の予算の概要は、いくつかの款をまとめた円グラフと文章だけで、款別の金額と前年度の額の表が無い。",
    url: "https://www.city.higashine.yamagata.jp/section_list/section004/gyoseishiryo/1395",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-107",
  },
  {
    // 光市（352101）R6〜R2。予算書のウェブ掲載は R8・R7 だけ（現行の年度ページ・WARP 2024-09・Wayback CDX のどれにも R6 以前の予算書は無い）。
    // 「予算の概要」は款別歳入内訳（前年度つき）はあるが、歳出は性質別だけで、款別歳出は円グラフの構成比（%）しか無い（§13-107）。
    code: "352101", name: "光市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason:
      "予算書のウェブへの掲載は令和7年度からで、それより前の年度の予算の概要は、歳出が性質別の表と、款別の構成比の円グラフだけで、款別の歳出の金額が無い。",
    url: "https://www.city.hikari.lg.jp/soshiki/1/zaisei/shisei/2/3262.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-107",
  },
  {
    // 菊川市（222241）R3。予算書（/zaisei/documents/r3yosansyo.pdf）はスキャン画像でテキスト層なし（Wayback の2捕捉も同じ digest）。
    // 「予算の概要」の款別は Σ は通るが、使用料・手数料と諸収入が予算書（R3 補正予算書の補正前の額）と 34千円ずつ違う（§13-107）。
    code: "222241", name: "菊川市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image", "format-mismatch"],
    reason:
      "予算書は紙をスキャンした画像で文字の情報が無い。予算の概要の款別の表は、2つの款の金額が予算書（補正予算書に載っている補正前の額）と違う。",
    url: "https://www.city.kikugawa.shizuoka.jp/zaisei/r3yosanshiryo.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-107",
  },
  {
    // 岩倉市（232289）R8。「当初予算の概要」（R8gaiyou.pdf）も一般会計予算書（R8yosan.pdf）も全ページ画像（pdffonts 0件）。
    // 「わかりやすい予算書」はテキスト層があるが前年度は比率（%）だけ。Wayback の別の捕捉（20260609）は 5 MiB で途切れている（§13-107）。
    code: "232289", name: "岩倉市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["scanned-image"],
    reason:
      "予算の概要も予算書も画像だけで文字の情報が無い。文字の情報がある「わかりやすい予算書」は、前年度を比率でしか載せていない。",
    url: "https://www.city.iwakura.aichi.jp/0000007773.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-107",
  },
  {
    // 岩倉市（232289）R2。「当初予算の概要」p.2 の歳入で、皆減の「6 自動車取得税交付金 - 30,700」と皆増の「6 法人事業税交付金 10,000 -」に同じ款番号6が振られている。
    // validate の款番号重複で error になる。款番号つきの皆減行を廃止款として読む指定は kofu-yosansho に無い（§13-107）。
    code: "232289", name: "岩倉市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "歳入の表で、廃止された款と新しく設けられた款に同じ款番号が振られており、今の読み取りの仕組みでは款を区別できない。",
    url: "https://web.archive.org/web/20210921150404/https://www.city.iwakura.aichi.jp/0000004141.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-107",
  },
  {
    // 菊池市（432105）R3。予算書は現行サイトから消え、WARP（20211207141956・/dl?q=86851_filelib_e931ceea779925988acf1c205cd899a1.pdf・284p）の写しはスキャン画像（フォント0）。
    code: "432105", name: "菊池市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason: "予算書は紙をスキャンした画像で文字の情報が無い（発行元のサイトからも消えている）。",
    url: "https://warp.ndl.go.jp/20211209/20211207141956/https://www.city.kikuchi.lg.jp/q/aview/281/25061.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-108",
  },
  {
    // 菊池市（432105）R2。当時の財政一覧（WARP /q/list/281.html の 2020-03〜2021-03）に予算書のページが無く、予算書ページが初めて出るのは R3（2021-03-22）。
    // 「今年の仕事」R2 は歳入が財源区分別で款別でない（§13-108）。
    code: "432105", name: "菊池市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに掲載されていない。市民向けの予算説明書は歳入を款別でなく財源の区分別にまとめている。",
    url: "https://www.city.kikuchi.lg.jp/article/list/1271.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-108",
  },
  {
    // 海南市（302023）R2。予算ページは WARP 2020-09-07 収集の財政ページには無く、2021-06-09 収集で初めて現れる（その時点で令和3年度だけ）（§13-108）。
    code: "302023", name: "海南市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "令和2年度の当初予算の資料は、発行元のサイトにも、国立国会図書館が2020年に収集した写しにも見当たらない（予算のページは令和3年度の分から）。",
    url: "https://www.city.kainan.lg.jp/shiseijoho/gyozaisei/yosan.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-108",
  },
  {
    // 砺波市（162086）R2。年度ページ（WARP 20200510084235 の info/1581991265.html）に予算に関する説明書が無く（①骨子・②概要・③施策別ダイジェスト・④重点施策のみ）、
    // その4本の PDF も WARP・Wayback に捕捉が無い（§13-108）。
    code: "162086", name: "砺波市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "令和2年度は予算に関する説明書が掲載されておらず、掲載されていた概要などの資料も発行元から消えて、魚拓にも残っていない。",
    url: "https://warp.ndl.go.jp/20200512/20200510084235/https://www.city.tonami.toyama.jp/info/1581991265.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-108",
  },
  {
    // 志免町（403431）R2。議員修正案で可決（15,560,000→15,497,591）。予算書の総括（/uploaded/attachment/14476.pdf）は原案の数字に取消線を引いて修正後の数字を加筆した見え消しで、
    // テキスト層に両方が入る。既存パーサは歳入で Σ が割れ、歳出は原案の額のまま Σ 差0 で通る（§13-109）。
    code: "403431", name: "志免町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason:
      "議会で修正して可決された予算で、予算書は修正前の数字に取消線を引いて修正後の数字を重ねて印字しており、文字の情報には両方の数字が入っているため、修正後の額だけを取り出せない。",
    url: "https://www.town.shime.lg.jp/soshiki/2/zyosan2020tousho.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-109",
  },
  {
    // 南国市（392049）。財政課の担当ページ・「市政情報：財政」カテゴリに予算書・予算の概要が無く、サイト内検索「予算書」「予算の概要」も0件。
    // 当初予算として出ているのは広報なんこく5月号の見開き「南国市の予算」（総額・財源別と性質別の円グラフ・重点施策）だけで、款別の表が無い（R8・R7・R6・R5・R3 を確認）。WARP は未確認（§13-109）。
    code: "392049", name: "南国市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R3"],
    categories: ["no-material", "format-mismatch"],
    reason:
      "款別の当初予算の資料（予算書・予算の概要）が市のウェブサイトに見当たらない。公開されているのは広報の見開き1枚で、総額と、歳入の財源別・歳出の性質別の円グラフだけで、款別の表が無い。",
    url: "https://www.city.nankoku.lg.jp/dl/dtl.php?k=3&i=306",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-109",
  },
  {
    // 伊豆の国市（222259）R2。年度ページ（/zaimu/shisei/zaisei/r2yosan.html）は現行 404 で、Wayback（20230328063203 ほか）に残るページに載るのは
    // 「令和2年度当初予算資料」（2020tousyoyosanngaiyou.pdf・33頁）だけ。全ページが 1bit の画像でテキスト層が無い。予算書は Wayback の CDX にも無い（§13-109）。
    code: "222259", name: "伊豆の国市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image", "no-material"],
    reason: "令和2年度の当初予算の資料は紙をスキャンした画像だけで文字の情報が無く、予算書は見当たらない（発行元のページも消えている）。",
    url: "https://web.archive.org/web/20230328063203/https://www.city.izunokuni.shizuoka.jp/zaimu/shisei/zaisei/r2yosan.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-109",
  },
  {
    // 高島市（252123）R2。年度ページ（/5/2/6/6742.html）の予算概要書（/material/files/group/9/02shiryo1.pdf・Title scan.xdw）はスキャン画像でテキスト層が無い。
    // 同じページの「当初予算の概要」も画像で、記者提供資料はテキストだが款別の表を含まない（§13-109）。
    code: "252123", name: "高島市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算概要書は紙をスキャンした画像で文字の情報が無く、文字の情報がある記者向けの資料には款別の表が無い。",
    url: "https://www.city.takashima.lg.jp/material/files/group/9/02shiryo1.pdf",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-109",
  },
  {
    // 五泉市（152188）R5。予算書（R5 の当初予算書）は歳入の総括にテキスト層が無く、歳出の総括は本年度額がセル内で折り返して読めない。
    // 「予算案（参考資料）」（/material/files/group/20/R5_tousyoyosan_sankoushiryou.pdf）p.40 の衛生費 2,808,750・公債費 4,156,702 は表の中で整合するが、
    // R6 の予算書・参考資料の前年度列（2,808,913・4,156,539）と ±163 違う（合計は一致）＝議決された予算と版が違う（§13-109）。
    code: "152188", name: "五泉市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "予算書の総括の表は文字の情報が欠けたり数字が折り返したりして読み取れず、代わりに使える予算案の参考資料は、翌年度の予算書が示す前年度の額と2つの款で金額が違う。",
    url: "https://www.city.gosen.lg.jp/organization/4/1/2/3/R5/9458.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-109",
  },
  {
    // 東郷町（233021）R3。年度ページ（/3/6060.html）「令和3年3月23日付けで本会議において、一般会計予算案について修正案を添えた修正動議が提出され、同日修正可決されました。」
    // 予算書（ippan_r3_1.pdf）・当初予算の概要とも修正前の案（13,159,000）のまま。修正案（r3tousyo_syusei.pdf）は繰入金・民生費を減額して 13,149,662。R4 の前年度列は修正後（§13-111）。
    code: "233021", name: "東郷町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason: "当初予算は議会で修正されて可決されたが、公開されている予算書と予算の概要は修正前の案のままで、款別の議決額の表が無い。",
    url: "https://www.town.aichi-togo.lg.jp/gyoseijoho/gyozaisei/zaisei_yosan_kessan/3/6060.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-111",
  },
  {
    // 伊奈町（113018）R6・R4・R3。予算書（R6 ippankaikei.pdf・R4 ippan.pdf・R3 R3ippan.pdf）はテキスト層が全ページ0字（Wayback の写しも同じダイジェスト）。
    // 同じ年度の「当初予算の概況」は Word（.doc）の文章と主な事業の箇条書きで、款別の前年度比較表が無い（§13-111）。
    code: "113018", name: "伊奈町", dataset: "budget", fiscalYears: ["R6", "R4", "R3"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "一般会計予算書が紙をスキャンした画像で文字が取れず、同じ年度の「当初予算の概況」は文章だけで款別の表が無い。",
    url: "https://www.town.saitama-ina.lg.jp/category/2-6-2-0-0-0-0-0-0-0.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-111",
  },
  {
    // 小城市（412082）R7・R3・R2。「当初予算資料」p.3 の歳入で、款名の2行折返しが同じ表の中で「上段2行」と「上段・金額行・下段の3行」に混在する。
    // 既定では Σ が割れ、kanNolessUpperOnly では Σ 差0 のまま `交付金地方消費税` 等に壊れる。raw では R7 が逆順・R3/R2 は順序が崩れて throw。R2 は皆増・皆減の1整数行もある（§13-111）。
    code: "412082", name: "小城市", dataset: "budget", fiscalYears: ["R7", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason:
      "歳入の表で、2行に折り返した款名の組み方が款ごとに違い、今の読み取りの仕組みでは款名と金額を正しく対応させられない。",
    url: "https://www.city.ogi.lg.jp/main/1187.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-111",
  },
  {
    // 富岡市（102105）R6・R5・R4・R3。予算書はスキャン画像、代わりの「予算内示資料」は万円単位（表の右上に `(万円)`・千円未満を丸めた額）。
    // kofu-yosansho の unit は thousandYen / millionYen だけで、指定しないと Σ 差0 のまま 1/10 の額が入る。R3 は WARP にだけ残る（§13-111）。
    code: "102105", name: "富岡市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3"],
    categories: ["parser-unsupported"],
    reason:
      "予算書は紙をスキャンした画像で、文字の取れる予算内示資料は金額が万円単位のため、今の読み取りの仕組みでは千円単位にそろえられない。",
    url: "https://www.city.tomioka.lg.jp/www/genre/1456117988098/index.html",
    checkedOn: "2026-10-26", ref: "docs/data-sources.md §13-111",
  },
  {
    // さくら市（092142）R6〜R2。一般会計予算書（R6 660dfd9120e03・R5 641aad364e34d・R4 623981c59b3cd・R3 61bb467517a8e・R2 61bb46440a467.pdf）の総括ページは、
    // 表は見えるが文字がアウトライン化されていてテキスト層が無い。財政状況の公表に款別表が載るのは令和7年5月公表から（R6〜R2 は文章だけ）（§13-112）。
    code: "092142", name: "さくら市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "予算書の款別の総括表は文字が図形に変換されていて読み取れず、同じ年度の財政状況の公表は文章だけで款別の表が無い。",
    url: "https://www.city.tochigi-sakura.lg.jp/government/000056/000326/p001679.html",
    checkedOn: "2026-10-27", ref: "docs/data-sources.md §13-112",
  },
  {
    // 弥富市（232351）R2。「予算概要説明資料」（001/004/074/R2_tousyoyosan_gaiyou.pdf）p.3 の歳入で、寄附金の伸率が「125,013」（％）と桁区切りつきで印字され、
    // 整数として前年度の列に読まれる（前年度 Σ +125,005）。原典は誤植ではないので amountTypos では直さない。R2 の説明書は年度ページに無い（§13-112）。
    code: "232351", name: "弥富市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "歳入の表で、増減の率が桁区切りのついた大きな数で印字されている行があり、今の読み取りの仕組みでは金額と区別できない。",
    url: "https://www.city.yatomi.lg.jp/shisei/1000738/1004072/1004074.html",
    checkedOn: "2026-10-27", ref: "docs/data-sources.md §13-112",
  },
  {
    // 杉戸町（114642）R5〜R2。年度ページは削除済み（/page/5470・5528・5529・5530.html は 404）で、予算書は WARP（20240413 収集・attachment 9583・9570・9555・9540.pdf）にだけある。
    // テキスト層が ToUnicode 欠落（IPAMincho Identity-H・数字は +0xA6 シフト）で、款名の化けが既存の GARBLE_CHAR_MAP と同じ符号位置で別の字を指す（`๭` が杉戸では「利」・既存マップでは「割」など）。
    // 共通マップに足すと `割子割交付金` が Σ差0 で通るので、資料ごとのマップが要る（§13-112）。
    code: "114642", name: "杉戸町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算書の文字の情報が独自の符号で記録されていて、今の読み取りの仕組みの変換表では別の字に読み違えてしまう。",
    url: "https://warp.ndl.go.jp/20240413/20240412215120/https://www.town.sugito.lg.jp/page/5529.html",
    checkedOn: "2026-10-27", ref: "docs/data-sources.md §13-112",
  },
  {
    // 北斗市（012360）R8〜R2。年度ページ（/docs/2065.html）に載るのは「各会計予算」（2ページ）と「予算概要」（主な事業の一覧）だけ。
    // 「各会計予算」p.2 の一般会計の内訳は前年度列（当初）を持つが、歳入は自主財源・依存財源の9区分（その他2行に丸め）、
    // 歳出は職員給与費を款から抜き出し議会費・労働費・災害復旧費・予備費を「その他(※3)」にまとめた再分類表で款別ではない。
    // 予算書・説明書は財政ページ・議会だより・広報・Wayback のどこにも無い（§13-113）。
    code: "012360", name: "北斗市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公開されている予算の表が款ごとの区分ではなく、職員給与費を別に立てたり複数の款を「その他」にまとめたりした独自の区分で、款ごとの額が分からない。",
    url: "https://www.city.hokuto.hokkaido.jp/docs/2065.html",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 音更町（016314）R8〜R2。年度ページ（/machi/zaisei_keikaku/zaisei/kako/yosan_gaiyou_R*.html）に載るのは議案（予算本文＋第1表）だけで、
    // 第1表は款・項・金額の1列（前年度列なし）。事項別明細書・説明書は現行サイトにも Wayback にも無い。
    // 広報おとふけ4月号の款別比較は万円の切り捨て（原典「合計額は一致しません」）で、骨格の翌年度（R8・R4）は前年度列が政策予算後（§13-113）。
    code: "016314", name: "音更町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公開されている予算の表に前年度の額の列が無い。広報の款別の比較は1万円未満を切り捨てた額で、合計が一致しない。",
    url: "https://www.town.otofuke.hokkaido.jp/machi/zaisei_keikaku/zaisei/kako/",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 岩沼市（042111）R4。予算説明書（R4ippan.pdf）は WARP（20220406 収集）にだけあり、600dpi の画像（テキスト層はページ番号だけ）。現行は 404・Wayback 0件（§13-113）。
    code: "042111", name: "岩沼市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "予算説明書が紙をスキャンした画像で、文字の情報が無い。",
    url: "https://warp.ndl.go.jp/20220407/20220406201512/https://www.city.iwanuma.miyagi.jp/shisei/shisaku/zaisei/documents/R4ippan.pdf",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 岩沼市（042111）R3・R2。年度ページ（WARP 2021-04 版）に載っていたのは広報4月号の予算概要だけで、予算説明書はウェブに出ていない。
    // 広報は万円丸めのグラフで款別の前年度列が無い（§13-113）。
    code: "042111", name: "岩沼市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "款ごとの額と前年度の額を並べた予算の資料がウェブに公開されていない。",
    url: "https://www.city.iwanuma.miyagi.jp/shisei/shisaku/zaisei/yosan.html",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 読谷村（473243）R8〜R2。財政ページ（/gyosei_joho/gyozaisei/zaisei_yosan_kessan/）は財政状況・財務諸表・インボイスだけで、予算書・予算の概要は無い。
    // Wayback のドメイン全体の CDX（25,014 URL）にも当初予算の議案・予算書は無い（補正予算の議案3本だけ）。WARP は未確認。
    // 広報よみたん4月号の「当初予算」欄は万円の丸め・款を「その他」にまとめ・前年度列なし（§13-113）。
    code: "473243", name: "読谷村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "款ごとの額と前年度の額を並べた予算の資料がウェブに公開されていない。広報の予算の記事は万円に丸めた額で、前年度の額が無い。",
    url: "https://www.vill.yomitan.okinawa.jp/gyosei_joho/gyozaisei/zaisei_yosan_kessan/index.html",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 赤磐市（332135）R6。議会で修正可決（民生費 7,071,628→6,984,085・予備費 50,000→137,543・総額 21,812,395 は不変）され、予算書（R6-tousyo-yosansho.pdf p.14）も
    // 概要（修正後・ToUnicode 化け）も原案の数字に取消線を引いて修正後の数字を重ねた見え消し。パーサは原案の値を拾い Σ 差0 で通る（§13-113）。
    code: "332135", name: "赤磐市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "議会での修正が、元の数字に線を引いて新しい数字を重ねる形で印字されていて、修正後の額を正しく読み取れない。",
    url: "https://www.city.akaiwa.lg.jp/shisei/gyousei/yosan/12008.html",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 赤磐市（332135）R3・R2。当時のサイト（WARP 2020-06・2021-06）の「行政・財政」に予算のページが無い。広報あかいわ R3年5月号 p.8 は万円の円グラフで前年度比較なし（§13-113）。
    code: "332135", name: "赤磐市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "款ごとの額と前年度の額を並べた予算の資料がウェブに公開されていなかった。",
    url: "https://www.city.akaiwa.lg.jp/shisei/gyousei/yosan/index.html",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 氷見市（162051）R2。「令和２年度当初予算（案）の概要」（2020_yosan.pdf）はスキャン画像（フォントなし・Producer「Adobe PSL 1.3e for Canon」）。
    // R2 の年度ページに予算書は無く、「分かりやすい予算書」は款を「その他」に括った百万円の比較表（§13-113）。
    code: "162051", name: "氷見市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算の概要が紙をスキャンした画像で、文字の情報が無い。",
    url: "https://www.city.himi.toyama.jp/gyosei/soshiki/zaimuka/2_2/6/index.html",
    checkedOn: "2026-10-28", ref: "docs/data-sources.md §13-113",
  },
  {
    // 幸田町（235016）R4。当初予算書（10860.pdf）・当初予算概要（10861.pdf）ともスキャン画像（フォント0・pdftotext 0文字）。
    //   Wayback の収録（2025-03-15）も同じ版（§13-114）。
    code: "235016", name: "幸田町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "予算書と予算の概要が紙をスキャンした画像で、文字の情報が無い。",
    url: "https://www.town.kota.lg.jp/soshiki/4/1166.html",
    checkedOn: "2026-10-29", ref: "docs/data-sources.md §13-114",
  },

  {
    // 南風原町（473502）R3・R2。一般会計予算書（5642.pdf・5514.pdf）のテキスト層が OCR で、款番号・金額・款名が誤認
    //   （`フ`＝7、`Ⅱ`＝11、`H` が款11・款14 の番号に、`士木費`、`歳入畳十`）。Σ 差は R3 歳入 -4,154,958 千円・R2 歳出 -3,643,373 千円など（§13-114）。
    code: "473502", name: "南風原町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "予算書の文字の情報が画像からの自動読み取りで、数字や款の名前が読み違えられている。",
    url: "https://www.town.haebaru.lg.jp/life/5/29/154/",
    checkedOn: "2026-10-29", ref: "docs/data-sources.md §13-114",
  },

  {
    // 島原市（422037）R3・R2。「当初予算概要」p.16・p.18 は R4 以降と同じ款別の表だが、金額が `43億 978万5`（＝4,309,785千円）・
    //   `236億   200万0` の億・万表記で、既存パーサは読めない（Σ が合わず落ちる）。偵察の換算では Σ 差0（§13-114）。
    code: "422037", name: "島原市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "金額が「43億 978万5」のような億・万の書き方で、いまの読み取り処理が対応していない。",
    url: "https://www.city.shimabara.lg.jp/page464.html",
    checkedOn: "2026-10-29", ref: "docs/data-sources.md §13-114",
  },

  {
    // 大泉町（105244）R3・R2。ウェブの予算書（20210410_yosansyo.pdf・20200410_yosansyo.pdf）は30ページの抜粋版で、
    //   会計別の総括表・予算の本文・第1表（款・項の当年度額だけ）しか無い。WARP の 2021年4月時点も同じファイルだけ（§13-114）。
    code: "105244", name: "大泉町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch"],
    reason: "ウェブにある予算書が抜粋版で、款ごとの前年度の額が載っていない。",
    url: "https://www.town.oizumi.gunma.jp/s039/020/20200729181240.html",
    checkedOn: "2026-10-29", ref: "docs/data-sources.md §13-114",
  },

  {
    // 萩市（352047）R8〜R5。款別＋前年度額の表は予算説明書巻頭の「歳入歳出予算事項別明細書 1．総括」（物理 p.4・p.5）だけだが、
    //   ファイルが「Microsoft: Print To PDF」で文字がアウトライン化されている（pdffonts 0・pdfimages 0・p.4 は Tj/TJ 0本・曲線 13,266本）。
    //   予算書・予算説明資料も同じ型。テキスト層のある「当初予算の概要」の表は歳入が約10区分・歳出が性質別で、款別でない（§13-114）。
    code: "352047", name: "萩市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["broken-text-layer"],
    reason: "款ごとの表が載っている予算説明書の文字が図形に変換されていて、文字の情報が無い。",
    url: "https://www.city.hagi.lg.jp/site/gikai/list179-730.html",
    checkedOn: "2026-10-29", ref: "docs/data-sources.md §13-114",
  },
  {
    // 萩市（352047）R4〜R2。予算書・予算説明書がウェブに無い（議会サイトの議案掲載は令和4年5月臨時会から）。
    //   財政課の「当初予算の概要」は款別でない（§13-114）。
    code: "352047", name: "萩市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "款ごとの前年度の額が載った資料がウェブに無く、公開されている予算の概要は款ごとの表になっていない。",
    url: "https://www.city.hagi.lg.jp/soshiki/3/h63852.html",
    checkedOn: "2026-10-29", ref: "docs/data-sources.md §13-114",
  },


  {
    // 雲仙市（422134）R7〜R2。「当初予算（案）資料」が複合機（Canon iR-ADV）のスキャン画像で、テキスト層は R6 の表紙・目次（p.1・約580字）のほかは0字。
    //   予算説明書「知っておきたい雲仙市のしごと」は円グラフと万円単位の説明で款別の全件と前年度列が無い（§13-115）。
    code: "422134", name: "雲仙市", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "款ごとの表が載っている当初予算の資料がスキャン画像で、文字の情報が無い。",
    url: "https://www.city.unzen.nagasaki.jp/list00324.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-115",
  },

  {
    // 南足柄市（142174）R2。年度ページ（p05581）に「当初予算の概要」しか無く、予算書が載っていない（Wayback の年度ページ最古 2022-07 も同じ）。
    //   概要の款別表は小さい款を「その他」に束ねていて、款ごとの額が揃わない（§13-115）。
    code: "142174", name: "南足柄市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無く、公開されている予算の概要は一部の款を「その他」にまとめている。",
    url: "https://www.city.minamiashigara.kanagawa.jp/machi/zaisei/yosan/p05581.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-115",
  },

  {
    // 奄美市（462225）R5。一般会計当初予算書（r5tousyoippankaikei.pdf）の総括（p.14-15）と第1表（p.6-10）がフォントも画像も無い
    //   ベクタ描画（pdffonts 0・pdfimages 0・抽出1文字）。p.18 以降の事項別明細には文字がある。Wayback に別版なし（§13-115）。
    code: "462225", name: "奄美市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "款ごとの表が載っている予算書のページで、文字が図形として描かれていて文字の情報が無い。",
    url: "https://www.city.amami.lg.jp/zaisei/shise/zaise/documents/tousyoyosanstumeisiryou.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-115",
  },
  {
    // 奄美市（462225）R2。年度の掲載は「当初予算説明資料」だけで予算書が無い（Wayback の 2020-05・2021-01 のページも同じ）。
    //   説明資料の歳出は性質別だけで目的別の款が無い（§13-115）。
    code: "462225", name: "奄美市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無く、公開されている予算説明資料の歳出は性質別で、款ごとの表になっていない。",
    url: "https://www.city.amami.lg.jp/zaisei/shise/zaise/documents/tousyoyosanstumeisiryou.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-115",
  },

  {
    // 菰野町（243418）R4・R3・R2。予算書（旧 CMS の r4ippan0gou.pdf・R3_komonocho_ippan.pdf・R2_komonocho_ippan.pdf。いずれも Wayback のみ）が
    //   複合機（DocuCentre-V）のスキャン画像でフォント0（§13-115）。
    code: "243418", name: "菰野町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "款ごとの表が載っている予算書がスキャン画像で、文字の情報が無い。",
    url: "https://web.archive.org/web/20220705132318/http://www2.town.komono.mie.jp/www/contents/1647929767418/simple/r4ippan0gou.pdf",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-115",
  },

  {
    // 中間市（402150）R2。「令和２年度中間市当初予算関係資料」（6340.pdf）が複合機のスキャン画像（pdffonts 0）。年度ページに予算書は無い（§13-116）。
    code: "402150", name: "中間市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "款ごとの表が載っている当初予算関係資料がスキャン画像で、文字の情報が無い。",
    url: "https://www.city.nakama.lg.jp/soshiki/5/4284.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-116",
  },
  {
    // 寒河江市（062065）R2。年度ページ（R2yosann.html・Wayback 2021-01）に予算書が無く、概要と内示資料の2本だけ。
    //   内示資料（R2yosannaiji.pdf）の歳入は款名の折返しの下段が項の行に同居し、款名4件が Σ差0 のまま壊れる（CropX で切れない配置・§13-116）。
    code: "062065", name: "寒河江市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "parser-unsupported"],
    reason: "予算書がウェブに無く、公開されている内示資料の款別の表は、款名の続きが項の行と同じ行に並んでいて、款名を正しく取り出せない。",
    url: "https://web.archive.org/web/20210128023017/https://www.city.sagae.yamagata.jp/shisei/zaisei/R2yosann.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-116",
  },
  {
    // 丹波篠山市（282219）R4。R8〜R5・R3・R2 は収録済み（§13-116）。議決一覧（122-3giketuitirann.pdf）で「議案第18号 令和４年度丹波篠山市一般会計予算」は
    //   「修正可決」（R4.3.24）。発行元の「当初予算の概要」（R4honpen.pdf）は提案時の額（22,740,000）で、修正後（22,732,591＝R5 の前年度列）と
    //   繰入金・農林水産業費が各 7,409 千円違う。予算書は掲載なし。
    code: "282219", name: "丹波篠山市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason:
      "一般会計予算は議会で修正して可決された。公開されている当初予算の概要は修正前の提案時の額（227億4,000万円）のままで、修正後の款別の額は翌年度の資料の前年度の列にしか無い。",
    url: "https://www.city.tambasasayama.lg.jp/gyoseijoho/shiseinonei/finance/6972.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-116",
  },
  {
    // 加東市（282286）R3・R2。R8〜R4 は収録済み（§13-116）。「予算の概要」の予算比較表で、R3（R3yosan.pdf p.24）は歳出の款3 民生費の
    //   款番号と款名がテキスト層に無い（ToUnicode の無いフォント・Σ が割れて落ちる）。R2（R2yosan.pdf p.21）は歳入の款名3件で字が抜ける
    //   （「場利用税交付金」「分担金及負担金」「使用料及手数料」・Σ差0 のまま通る）。議会版の概要も同じ。予算書は R5 以前は掲載なし。
    code: "282286", name: "加東市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "款ごとの表で、一部の款名の文字が文字の情報として埋め込まれておらず、正しく取り出せない。",
    url: "https://www.city.kato.lg.jp/kakukanogoannai/soumuzaiseibu/soumuzaiseika/zaiseikakari/yosann/index.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-116",
  },

  {
    // 郡上市（212199）R8〜R2。「当初予算の概要」（/admin/detail/6893.html）は広報郡上の予算特集の転載で、款別は当年度の万円の円グラフだけ・
    //   前年度額は会計別だけ（R7・R4 はテキスト層なし・R5・R3 は ToUnicode 欠落）。予算書（事項別明細書）は現行サイト・議案ページ・Wayback の
    //   admin/docs の CDX のどれにも無い。「財政事情に関する公表」12月版は款別の当初予算額（千円）があるが前年度列が無く、
    //   2年分を突き合わせる新しいパーサが要る（補正額の列を前年度と誤読して Σ が通る危険あり・§13-117）。
    code: "212199", name: "郡上市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無く、公開されている当初予算の概要は款別が円グラフ（万円）だけで、前年度との比較が款ごとに無い。",
    url: "https://www.city.gujo.gifu.jp/admin/detail/6893.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-117",
  },
  {
    // 葛城市（292117）R5・R4。R8〜R6・R3・R2 は収録済み（§13-117）。年度ページ（8001.html・6925.html）に「一般会計当初予算については原案を修正する議案が
    //   議会で提出され、本会議審議の結果、原案が修正可決されました。」。概要と分冊の款別は修正前の案（R5 17,655,000・R4 16,484,000）で、修正後の款別は
    //   翌年度の前年度列にしか無い（R5 17,409,141・R4 16,483,820）。修正案 PDF は複合機のスキャン。R4 は概要の p.3〜10 も文字が図形化（0字）。
    code: "292117", name: "葛城市", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["format-mismatch"],
    reason:
      "一般会計当初予算は議会で修正して可決された。公開されている予算案の概要は修正前の案のままで、修正後の款別の額は翌年度の資料の前年度の列にしか無い。",
    url: "https://www.city.katsuragi.nara.jp/shisei/zaisei_gyoseikaikaku/2/2/index.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-117",
  },
  {
    // 糸魚川市（152161）R5。R8〜R6・R4〜R2 は収録済み（§13-117）。「予算に関する説明書」（8077.pdf）p.2 の歳出総括の本年度列が字詰めで重なり、
    //   -layout で桁が3行に割れる（raw・visibleTextOnly でも取れない）。R4〜R2 で使った「当初予算参考資料」の歳出款別予算は、R5 だけ複合機のスキャン（76頁すべてテキスト0）。
    code: "152161", name: "糸魚川市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["parser-unsupported", "scanned-image"],
    reason: "予算に関する説明書の歳出の款別の表は、数字の文字が重なって配置されていて正しく取り出せず、代わりに使える予算参考資料はスキャン画像で文字の情報が無い。",
    url: "https://www.city.itoigawa.lg.jp/page/2623.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-117",
  },
  {
    // 東海村（083411）R4・R2。R8〜R5・R3 は収録済み（§13-117）。R4 の予算書（group/2/ippankaikei.pdf）は CID TrueType で ToUnicode が無く、
    //   数字は既存の復号で読めるが歳出の款名の字形（約35字）と「Ⅰ」が復号表に無い（decodeGarble で throw）。
    //   R2 の予算書（r2_ippan.pdf）は複合機（bizhub C458）のスキャン画像。予算概要の款項別表（p.9–10）は款と項のコード行が交互に並ぶ様式で、既存パーサでは Σ が割れる。
    code: "083411", name: "東海村", dataset: "budget", fiscalYears: ["R4", "R2"],
    categories: ["broken-text-layer", "scanned-image", "parser-unsupported"],
    reason: "R4 は予算書の文字が正しく文字として埋め込まれておらず款名を取り出せない。R2 は予算書がスキャン画像で、予算の概要の款別の表は款と項が交互に並ぶ様式で読み取りに対応していない。",
    url: "https://www.vill.tokai.ibaraki.jp/soshikikarasagasu/soumubu/zaiseikeiei/1/3/3/index.html",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-117",
  },
  {
    // 壬生町（093611）R8。R4・R3 は収録済み（§13-117）。予算書（/docs/2026031300016/file_contents/R8tousyo.pdf）の総括表（p.16〜19）と第1表（p.8〜12）が
    //   文字の図形化でテキスト層なし（pdffonts は非埋め込みの MSMincho だけ・pdfimages 0）。事項別明細の款の行には文字があるが款名が欄の幅で切れる。
    code: "093611", name: "壬生町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "款ごとの表が載っている予算書のページで、文字が図形として描かれていて文字の情報が無い。",
    url: "https://www.town.mibu.tochigi.jp/docs/2026031300016/",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-117",
  },
  {
    // 壬生町（093611）R7・R6・R5。予算書の総括（p.16〜18）は MS-Mincho-90ms-RKSJ-H が Identity-H で ToUnicode 無し。数字は既存の規則で戻るが、
    //   款名の化け方が共通の復号表と衝突し（୚ が分。復号表では 与）、かなや「・」に化ける字もある ⇒ decodeGarble で throw（§13-117）。
    code: "093611", name: "壬生町", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "予算書の文字が正しく文字として埋め込まれておらず、款名を正しく取り出せない。",
    url: "https://www.town.mibu.tochigi.jp/category/bunya/gyoseimachizukuri/zaisei/",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-117",
  },
  {
    // 壬生町（093611）R2。予算・財政状況の一覧にも Wayback の旧カテゴリ（2019-08・2021-09）にも R2 の予算書が無い（2021-09 時点は「予算書（R3）」と H17〜H31 の「予算報告」だけ）。
    code: "093611", name: "壬生町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "当初予算書がウェブに掲載されていない。",
    url: "https://www.town.mibu.tochigi.jp/category/bunya/gyoseimachizukuri/zaisei/",
    checkedOn: "2026-10-31", ref: "docs/data-sources.md §13-117",
  },
  // ==== 第109巡（2026-11-12・docs §13-125）====
  {
    // 五島市（422118）R3・R2。発行元から消えていて WARP（2023-03-08）にだけあり、一般会計予算書は全ページが JPEG/CCITT の画像（文字0）。
    //   R4 の前年度列は R3 スキャンの総括 p.13 の本年度欄と目視で一致（§13-125）。
    code: "422118", name: "五島市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason: "当初予算書は国立国会図書館のウェブアーカイブにだけ残っており、紙をスキャンした画像で文字の情報が無い。予算の概要などの別の資料も見つからない。",
    url: "https://warp.ndl.go.jp/20230309/20230308172829/https://www.city.goto.nagasaki.jp/li/shisei/070/010/index.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-125",
  },
  {
    // 八重瀬町（473626）R5。発行元の R05_4_tosyo.pdf は全面が 1bit の CCITT 画像（Creator CIP1.5）。「わかりやすい予算書 R5」は万円・前年度列なしで代わりにならない（§13-125）。
    code: "473626", name: "八重瀬町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["scanned-image"],
    reason: "当初予算書は紙をスキャンした画像で文字の情報が無い。同じ年度の「わかりやすい予算書」は金額を万円で丸めて前年度の列も無いので代わりにならない。",
    url: "https://www.town.yaese.lg.jp/docs/2014030300014/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-125",
  },
  {
    // 結城市（082074）R7。R8・R6〜R2 は収録済み（§13-119）。年度ページ（page009476.html）に「（※修正部分以外可決）」。掲載の予算書（1742261098_doc_18_0.pdf）は原案（22,162,000）で、
    //   修正（1742261103_doc_18_0.pdf・8p・議案第12号の修正案・結城南中学校区新設校建設事業 1,324,000 を削除・20,838,000）の総括は見え消しで全款が無い。
    //   R7 の概要 p.3 は修正後だが歳出の目的別だけで歳入の款が無い。修正後の款別の全表は R8 予算書の前年度列にだけある。
    code: "082074", name: "結城市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["format-mismatch"],
    reason:
      "一般会計当初予算は議会で修正して可決された。公開されている予算書は修正前の原案で、修正後の款別の額は翌年度の予算書の前年度の列にしか無い。",
    url: "https://www.city.yuki.lg.jp/shisei/zaisei-gyouseihyouka/yosansho/page009476.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-119",
  },
  {
    // 桜川市（082317）R6。R8・R7・R5〜R2 は収録済み（§13-119）。年度ページ（page008983.html）に「※一般会計予算は、市議会において修正案が提出され可決されました。」。
    //   掲載の予算書（1710828952_doc_25_0.pdf）は原案（20,920,000）。修正案（1711069815_doc_25_0.pdf・7p）の総括は繰越金・総務費・合計の行だけ（各 9,933 減額・20,910,067）。
    code: "082317", name: "桜川市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason:
      "一般会計当初予算は議会で修正して可決された。公開されている予算書は修正前の原案で、修正案の資料には修正した款の行しか無く、修正後の款別の全体は翌年度の予算書の前年度の列にしか無い。",
    url: "https://www.city.sakuragawa.lg.jp/shisei/yosan_kessan/yosansho/page008983.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-119",
  },
  {
    // 三沢市（022071）R2。R8〜R3 は収録済み（§13-119）。「当初予算の概要」（02_00_tousyo.pdf・一覧に無いがサーバに現存）p.2 は同型だが、
    //   2行に折り返した款8「国有提供施設等所在市町村助成交付金」が pdftotext -layout で2行交互に混ざり `国市有町提村供助施成設交等付所在金` のまま Σ差0 で通る。
    //   textSource:"raw" では款名は正しいが合計ラベルが表から離れて throw（totalNoLabel でも throw）。
    code: "022071", name: "三沢市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "款別の表は健全だが、2行に折り返した款名を正しく読み取る処理に対応していない。",
    url: "https://www.city.misawa.lg.jp/index.cfm/12,1506,58,256,html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-119",
  },
  {
    // 柴田町（043231）R8〜R5。予算書の総括（歳入 p.13・歳出 p.14）は R7〜R5 がスキャン画像（CCITT・テキスト層なし）、R8 は Adobe Paper Capture の OCR 層だけで
    //   款名が化け（町偵・議会毀・地方談与税）数字の桁が縦に割れる。R7・R6 は現行サイト、R5 は Wayback。R4・R3 は現行・Wayback とも取れず（様式未確認なので載せない）。
    code: "043231", name: "柴田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["scanned-image"],
    reason: "予算書の款別の表が紙をスキャンした画像で、機械可読な文字が入っていない（令和8年度は文字認識の結果が付いているが誤認識が多い）。",
    url: "https://www.town.shibata.miyagi.jp/index.cfm/82,27247,221,html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-119",
  },
  {
    // 玉村町（104647）R8〜R2。財政のページ（全件一覧）に予算書が無く、広報たまむら 2026年5月号 p.2 に「『令和８年度玉村町予算書及び予算に関する説明書』は
    //   総務課財政係（役場３階）、町立図書館、…にて閲覧できます。」。ウェブの款別は広報5月号の円グラフ（万円・前年度列なし・「議会費・その他」に統合）と
    //   R5 の概要（PowerPoint・円グラフ）だけ。R4 は町長説明の動画だけ。議会サイトにも議案の本文は無い。
    code: "104647", name: "玉村町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書がウェブに掲載されておらず（役場などでの閲覧のみ）、ウェブにある款別は万円単位の円グラフで前年度の額が無い。",
    url: "https://www.town.tamamura.lg.jp/category/bunya/chosei/zaisei/more@docs-all.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-119",
  },
  {
    // 利府町（044067）R5〜R2。R8〜R6 は収録済み（§13-119）。予算書・説明書のページ（1307.html）に R5 以前は「各種会計予算書」（r5kakusyukaikeiyosannsyo.pdf・r4tousyoyosan.pdf・
    //   r3tousyoyosansyo.pdf・group/4/r2rifutousyoyosan.pdf・50〜54p）だけで、第1表（款項）は当年度だけ。「事項別」「前年度」の語が0件。Wayback（group/41・group/4）にも説明書の捕捉は無い。
    code: "044067", name: "利府町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "ウェブにあるのは予算書（款と項の当年度の額だけ）で、前年度の額を並べた款別の表（予算に関する説明書の総括）が掲載されていない。",
    url: "https://www.town.rifu.miyagi.jp/gyosei/chosei/yosan_zaisei/1307.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-119",
  },
  // ==== 第103巡（2026-11-12・loop.md・docs §13-120）==================================================
  {
    // 津幡町（173614）。予算書（事項別明細書）は町サイト・WARP・Wayback のどこにも無い。公表は「当初予算の概要」だけで、款を束ねた区分（各種交付金・使用料及び手数料等・労働費等）の万円単位の表に前年度額の列が無い（R2 の概要に try-parse ⇒ 款行0件で throw）。
    code: "173614", name: "津幡町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "款別の予算書がウェブに無く、公表されている「当初予算の概要」は款をまとめた区分の万円単位の表で、前年度の額の列が無い。",
    url: "https://www.town.tsubata.lg.jp/life/6/22/124/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-120",
  },
  {
    // 諏訪市（202061）R7。予算説明書（70542_139301_misc.pdf・WARP 2025-05-11・403ページ）は総括のページ（p.5）の文字が図形として描かれている（ファイル全体でフォント1つ・画像0・pdftotext が空・2026-11-12 に実測）。
    //   R4・R3 は §13-107 の偵察で「収録できない見込み」とされたが、この巡では原典を確かめていないので載せない。
    code: "202061", name: "諏訪市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "予算説明書の款別の総括のページで、文字が図形として描かれていて文字の情報が無い。",
    url: "https://warp.ndl.go.jp/20250511/20250511073305/https://www.city.suwa.lg.jp/uploaded/life/70542_139301_misc.pdf",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-120",
  },
  {
    // 米原市（252140）R5。伊吹高校生通学支援金 1,800千円を削る議員提案の修正案が令和5年3月23日に可決。概要は原案で、修正後の款別表（syuusei_r5.pdf）には前年度列が無い。予算書は R7 以降しか載っていない。
    code: "252140", name: "米原市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["format-mismatch"],
    reason: "議会で修正可決された年度で、公表されている款別の表は修正前の原案か、前年度の額の列が無い修正後の表だけ。",
    url: "https://www.city.maibara.lg.jp/shisei/zaisei/yosan/r5_2/r5yosan_2/19286.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-120",
  },
  {
    // かほく市（172090）R2。予算説明書・予算書・内示会資料の3点ともスキャン画像（説明書は CCITT 600dpi の画像で、文字はノンブルだけ）。
    code: "172090", name: "かほく市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算説明書・予算書・予算の概要のどれもが紙をスキャンした画像で、文字の情報が無い。",
    url: "https://www.city.kahoku.lg.jp/006/614/615/d010027.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-120",
  },
  {
    // 広陵町（294268）R4。予算書（議会の「令和4年第1回定例会 議案資料」0000005250.html の R4teirei1_ippan-yosansho.pdf）は総括の p.17・p.18 が線画で、フォント0・画像0（try-parse は見出しが見つからず throw）。
    code: "294268", name: "広陵町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer"],
    reason: "予算書の款別の総括のページで、文字が図形として描かれていて文字の情報が無い。",
    url: "https://www.town.koryo.nara.jp/0000005250.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-120",
  },
  {
    // 広陵町（294268）R3・R2。予算書が現行サイトに無く、Wayback に残るのは「一般会計当初予算要求（三役査定後）の状況」（款と合わない区分・「市町村債」など）だけ。WARP には 2025-06 以前の捕捉が無い。
    code: "294268", name: "広陵町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書がウェブに掲載されていない（残っているのは予算要求の査定状況の表だけ）。",
    url: "https://www.town.koryo.nara.jp/soshiki/21-3-0-0-0_2.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-120",
  },
  // ==== 第104巡（2026-11-12・docs §13-121）==================================
  {
    // 藍住町（364037）。町のサイトの財政・予算カテゴリに予算の記事が0件。当初予算の款別は広報あいずみ4月号の見開きだけ
    //   （一般会計の表に前年度の列なし・万円の丸め・「予備費・その他」の統合・R7/R8 号に前年号の数値が不可視テキストで残る）。
    code: "364037", name: "藍住町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。款別が載っているのは広報紙の記事だけで、前年度の列が無く、金額は万円単位に丸められ、款が「予備費・その他」にまとめられている。",
    url: "https://www.town.aizumi.lg.jp/category/bunya/administration/finance/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-121",
  },
  {
    // 瀬戸内市（332127）R2。R8〜R3 は収録済み。第1条を 19,648,348 千円から 19,546,385 千円に改める修正可決。予算書（100816.pdf）・概要は原案、修正（100817.pdf）はスキャン。
    code: "332127", name: "瀬戸内市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "当初予算が議会で修正されて成立したが、文字として読める予算書と概要は修正前の原案のもので、修正後の款別はスキャン画像にしか載っていない。",
    url: "https://www.city.setouchi.lg.jp/soshiki/4/1635.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-121",
  },
  {
    // 井原市（332071）R2。R8〜R3 は収録済み。第1条を 22,905,000 千円から 22,703,000 千円に改める修正可決。予算書（R2ippannyosannsho.pdf）は原案、
    //   概要（R2heiiseigaiyou.pdf）と修正内容（R2shuusei.pdf）はスキャン。
    code: "332071", name: "井原市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "当初予算が議会で修正されて成立したが、文字として読める予算書は修正前の原案のもので、修正後の額が分かる概要と修正内容はスキャン画像しか無い。",
    url: "https://warp.ndl.go.jp/20210910/20210909120000/https://www.city.ibara.okayama.jp/docs/2019091800015/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-121",
  },
  {
    // 阿波市（362069）R6・R5・R4。R8・R7・R2 は収録済み。予算書（99R6.pdf・R5ippannkaikei.pdf・ippannkaikei.pdf）の説明書部分は字形が図形化（pdfimages 0）で、
    //   p.10 以降はページ番号しか取れない。概要の歳入表は使用料と手数料が別行・小計・交付税の内訳・縦書きの区分ラベルで款別でない。
    code: "362069", name: "阿波市", dataset: "budget", fiscalYears: ["R6", "R5", "R4"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "款ごとの表が載っている予算書のページで、文字が図形として描かれていて文字の情報が無い。予算の概要の歳入の表は款ごとの並びになっていない。",
    url: "https://www.city.awa.lg.jp/docs/2012032100038/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-121",
  },
  {
    // 阿波市（362069）R3。予算書（reiwa3ippann.pdf）は CIDFont の私用領域（U+F022〜）の化けで decodeGarble が throw する。概要の歳入表は R6〜R4 と同じく款別でない。
    code: "362069", name: "阿波市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "予算書の文字が正しく文字として埋め込まれておらず、款ごとの金額を取り出せない。予算の概要の歳入の表は款ごとの並びになっていない。",
    url: "https://www.city.awa.lg.jp/docs/2012032100038/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-121",
  },
  {
    // 伊予市（382108）R2。R8〜R3 は収録済み。「ポイント」（20200319-01-01yosannnopoinnto.pdf）は ToUnicode 欠落。数字は帯 +0x3EAC で戻るが、
    //   復号表に無い字が6つ（元・普・調・基・併・＋）。復号表に足せば Σ 差0 になることは偵察で実測（docs §13-121）。
    code: "382108", name: "伊予市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "資料の文字が正しく文字として埋め込まれておらず、こちらの文字の復元の表に無い字がある。",
    url: "https://www.city.iyo.lg.jp/zaimu/yosan_tor6.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-121",
  },
  // ---- 第105巡（2026-11-12・docs/data-sources.md §13-122） ----
  {
    // 宇美町（403415）。一般会計予算書（/soshiki/61/9330.html）の事項別明細書の本体（R8 p.14〜341）が CCITT のスキャン画像。
    //   歳入の総括（R8〜R6 p.12・R4〜R2 p.15）は文字があり Σ差0 だが、歳出の総括（R8 p.14・R4 p.16）は画像。第1表は文字があるが前年度の額が無い。
    //   財政状況の公表8月版の款別当初予算額は単年度（前年度列なし）。R5 の予算書（15180.pdf）は発行元で 404・Wayback の CDX に0件 ⇒ 別の行。
    code: "403415", name: "宇美町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書の歳出の款別の表（前年度額つき）がスキャン画像で、文字の情報が無い。",
    url: "https://www.town.umi.lg.jp/soshiki/61/9330.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    code: "403415", name: "宇美町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["no-material"],
    reason: "当初予算書が発行元から削除されていて、魚拓も見つからない。",
    url: "https://www.town.umi.lg.jp/soshiki/61/9330.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 荒尾市（432041）。予算書・説明書はウェブに無い。財政事情の公表「令和N年春」の歳出内訳（目的別）は款別で前年度当初つきだが、
    //   歳入内訳は「歳 入（財源別）」（地方交付税が普通・特別の2行・自主/依存財源の小計）。款別の当初予算額は秋の「執行状況（歳入）」にあるが、
    //   横組み・単年度で前年度列が無い（財源別の表を合算した値とは7年度とも全款一致）。
    code: "432041", name: "荒尾市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "歳入を款別に前年度額と並べた表が無く、財源別の表だけが公開されている。",
    url: "https://www.city.arao.lg.jp/shisei/zaisei/zaisei/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 那珂川市（402311）R4。WARP の説明書（20832.pdf・46MB）は OCR のスキャンで、透明テキストの数字が崩れて歳入の Σ が合わない。
    code: "402311", name: "那珂川市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "予算に関する説明書がスキャン画像で、文字認識の結果の数字が崩れている。",
    url: "https://www.city.nakagawa.lg.jp/life/8/44/227/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 那珂川市（402311）R3。WARP の説明書（17839.pdf）の歳出の総括 p.6 は表がパスで描かれ、文字層はページ番号だけ。
    code: "402311", name: "那珂川市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer"],
    reason: "予算に関する説明書の歳出の款別の表が図形として描かれていて、文字の情報が無い。",
    url: "https://www.city.nakagawa.lg.jp/life/8/44/227/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 大津町（434035）R5（attachment/1255）・R3（4863）。予算書がスキャン画像でテキスト層が無い。概要は歳入が財源のグループ別。
    code: "434035", name: "大津町", dataset: "budget", fiscalYears: ["R5", "R3"],
    categories: ["scanned-image"],
    reason: "当初予算書がスキャン画像で、文字の情報が無い。",
    url: "https://www.town.ozu.kumamoto.jp/life/5/23/104/",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 指宿市（462101）R4。予算書（DocuCentre のスキャン）・概要ともテキスト層が無い。
    code: "462101", name: "指宿市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "当初予算書がスキャン画像で、文字の情報が無い。",
    url: "https://www.city.ibusuki.lg.jp/main/shisei/zaisei/zaisei/page029349.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 指宿市（462101）R3・R2。旧ページ（page003001.html）ごと発行元で 404。Wayback は 404、WARP は「ページが見つかりません」。
    code: "462101", name: "指宿市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書が発行元から削除されていて、魚拓も見つからない。",
    url: "https://www.city.ibusuki.lg.jp/main/shisei/zaisei/zaisei/page029349.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 宇土市（432113）R7〜R2。予算書は R8 だけ（年度ページ 15564 は 2026 年の新設）。概要は広報の見開き（前年度列なし）、
    //   財政状況報告書6月版の款別表は単年度・金額の降順・款番号なし。
    code: "432113", name: "宇土市", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書がウェブに無く、ほかの資料は款別に前年度額と並べた表になっていない。",
    url: "https://www.city.uto.lg.jp/article/list/1141.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 苅田町（406210）R2。年度ページ（/page/1111.html）は HTML の表だけで予算書 PDF が無い。表は款別の「令和2年度／平成31年度／比較」が
    //   歳入・歳出とも揃っている（R3 の前年度列とは全款一致）が、HTML の款別表を読むパーサが無い。
    code: "406210", name: "苅田町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "款別と前年度額の表はウェブページ（HTML）にあるが、いまの抽出処理が HTML の表に対応していない。",
    url: "https://www.town.kanda.lg.jp/page/1111.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-122",
  },
  {
    // 熱海市（222054）R7〜R2。R8 は収録済み（§13-126）。予算書（附説明書）は R7 が241頁中24頁だけ文字があり、総括の p.36〜38 は画像の帯。
    //   R6〜R2 は全頁が画像（R6 242頁・R5 262頁・R4/R3/R2 255頁でテキストは0〜数字）。「予算・施策概要」は文字があるが款別は円グラフの構成比と主な増減だけ。
    code: "222054", name: "熱海市", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "予算書の款別の表はスキャン画像で文字の情報が無く、予算・施策概要は款別の額が円グラフだけで前年度との比較が款ごとに無い。",
    url: "https://www.city.atami.lg.jp/shisei/gyozaisei/1001659/1004131/index.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-126",
  },
  {
    // 本巣市（212181）R5〜R2。R8〜R6 は収録済み（§13-126）。予算のカテゴリは 2024 年半ばに新設（WARP 2023-08-10・2024-05-11 の財政カテゴリに「予算」が無い）。
    //   Wayback の CDX も `*tosho*` は R6・R7 だけ。「財政事情の公表」（上半期）に款別の当初予算額はあるが前年度の列が無く、款番号なしの金額順。
    code: "212181", name: "本巣市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書と当初予算説明資料がウェブに掲載されていない。財政事情の公表には款別の当初予算額があるが、前年度の額が載っていない。",
    url: "https://www.city.motosu.lg.jp/category/5-15-5-0-0-0-0-0-0-0.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-126",
  },
  {
    // 魚沼市（152251）R2。R8〜R3 は収録済み（§13-126）。予算書（2276.pdf）はテキスト層が化けている（Identity-H・ToUnicode なし）。
    //   予算概要（2275.pdf）の款別一覧表の歳入は `prevAfterBreakdown` が皆減（自動車取得税交付金 … △25,000 皆減）・皆増の行を扱えず throw、外すと前年度 Σ が割れる。
    code: "152251", name: "魚沼市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported", "broken-text-layer"],
    reason: "予算の概要の款別の表は原典としては健全だが、新しくできた款・なくなった款の行を、こちらの読み取りの仕組みがまだ扱えない。予算書は文字が正しく文字として埋め込まれていない。",
    url: "https://www.city.uonuma.lg.jp/page/1446.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-126",
  },
  {
    // 大治町（234249）R2。R8〜R3 は収録済み（§13-126）。当初予算案概要書（WARP 2026-08-08・secure/1168/r2gaiyo.pdf）p.32 の歳出の合計行の前年度額 8,906,000 が
    //   pdftotext（-layout・-raw とも）で合計行の1行上に浮き、既定の推測が現計の 9,591,668 を合計として掴む（前年度 Σ 差 -685,668）。予算書本体はテキスト層がほぼ空。
    code: "234249", name: "大治町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "当初予算案概要書の款別の表は原典としては健全だが、文字の情報の上で歳出の合計の前年度の額が1行ずれて入っていて、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://warp.ndl.go.jp/20260810/20260808184534/https://www.town.oharu.aichi.jp/1181.htm",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-126",
  },
  {
    // 大治町（234249）R5。当初予算案概要書（WARP 2026-08-08・secure/4549/gaiyou.pdf.pdf）p.39 の歳入で、款8 自動車取得税交付金の対前年度比率が「10,000」（%）と
    //   桁区切りつきで印字され、前年度の列に読まれる（前年度 Σ +9,999）。原典は誤植ではないので amountTypos では直さない（弥富 R2 と同じ・§13-126）。
    code: "234249", name: "大治町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["parser-unsupported"],
    reason: "歳入の表で、前年度との比率が桁区切りのついた大きな数で印字されている行があり、今の読み取りの仕組みでは金額と区別できない。",
    url: "https://warp.ndl.go.jp/20260810/20260808174145/https://www.town.oharu.aichi.jp/4662.htm",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-126",
  },
  {
    // 小千谷市（152081）R8。R7〜R2 は収録済み（§13-126）。「予算案の概要【計数資料編】」（40899.pdf）p.4-5 の款別の表は使用料及び手数料 290,818・諸収入 620,572 で、
    //   項まで足し上がる。同じ冊子の p.8・資料№1 の概要・予算書の第1表と総括・補正第6号の補正前の額は 290,518・620,872。予算書（42056.pdf）は文字化け。
    code: "152081", name: "小千谷市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch", "broken-text-layer"],
    reason: "款別の前年度比較の表で2つの款の額が、同じ冊子の別のページや予算書と300千円ずつ食い違う（合計は同じ）。予算書のほうは文字が正しく文字として埋め込まれていない。",
    url: "https://www.city.ojiya.niigata.jp/soshiki/kikakuseisaku/yosan.html",
    checkedOn: "2026-11-12", ref: "docs/data-sources.md §13-126",
  },
  {
    // 長門市（352110）R6〜R2。R8・R7 は収録済み（§13-133）。財政課「当初予算の概要」の歳入は R6〜R4 が財源別の要約（自主財源・依存財源の各「その他」・百万円）、
    //   R3・R2 は円グラフだけ。歳出の目的別は14款あるが百万円の丸め（原典に「合計等と一致しない場合があります」）。予算書・事項別明細書は市のサイトに無い。
    code: "352110", name: "長門市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "各年度の当初予算の概要では、歳入が款ごとでなく財源の種類ごとにまとめた百万円単位の表（または円グラフ）で、その資料からは款ごとの額が取れない。予算書はウェブに掲載されていない。",
    url: "https://www.city.nagato.yamaguchi.jp/soshiki/5/52329.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-133",
  },
  {
    // 斑鳩町（293440）R8〜R2。「予算の概要」（0000000270.html）の歳入は12区分の集約で、最終行「その他の歳入」が利子割交付金・繰越金・諸収入など11款の和
    //   （R8 603,470・補正第1号の補正前の額で検算）。try-parse は Σ差0 で通る（沖縄県・野洲と同じ型）。予算書・事項別明細書はウェブに無い。
    //   款別の歳入は補正予算（第1号）の総括表の補正前の額にあるが前年度の列が無い（2つのファイルを突き合わせる機能が要る）。
    code: "293440", name: "斑鳩町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算の概要の歳入が12の区分にまとめた表で、11の款が「その他の歳入」の1行に合算されている。予算書はウェブに掲載されていない。",
    url: "https://www.town.ikaruga.nara.jp/0000000270.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-133",
  },
  {
    // 阿久比町（234419）R8〜R4。R3・R2 は収録済み（§13-133・WARP の写し）。款別＋前年度額を持つのは一般会計予算書の事項別明細書 総括だけだが、
    //   5年度とも本文の文字がすべてベクタのアウトライン（pdftotext はノンブルだけ・pdfimages 0件＝スキャンでもない）。R8 p.16 を画像で見て表があることは確認。
    //   年度ページの HTML は上位7〜8款と「その他」だけ、広報の予算特集は画像。
    code: "234419", name: "阿久比町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["broken-text-layer"],
    reason: "款別の前年度比較を載せているのは一般会計予算書の総括だけだが、文字がすべて図形として描かれていてテキストとして取り出せない。年度ページは主な款と「その他」しか載せていない。",
    url: "https://warp.ndl.go.jp/20260810/20260808204729/https://www.town.agui.lg.jp/soshiki/1-5-1-0-0_3.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-133",
  },
  // ==== 第120巡（2026-12-03・docs §13-138）==================================================
  {
    // 相生市（282081）R5〜R2。R8〜R6 は当初予算編成概要で収録済み。R5 19585・R4 19586・R3 16146・R2 14595（attachment）はフォント0の画像だけ。
    code: "282081", name: "相生市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書は市のサイトに無く、当初予算編成概要は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.aioi.lg.jp/soshiki/zaisei/yosan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-138",
  },
  {
    // 五條市（292079）R3・R2。R8〜R4 は予算に関する説明書で収録済み。r03_yosan.pdf・reiwa2nenndoyosan.pdf は8ページの「予算の概要」。
    code: "292079", name: "五條市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公開されているのは「予算の概要」だけで、歳入が「諸収入等」「交付金等」のように複数の款をまとめた10の区分になっていて、款ごとの額になっていない。予算に関する説明書は国立国会図書館の保存（2022年3月）の年度ページにも無い。",
    url: "https://www.city.gojo.lg.jp/shisei_soshiki/zaisei/7/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-138",
  },
  {
    // 東かがわ市（372072）R7〜R2。R8 は予算書で収録済み。概要（R8yosanngaiyou.pdf ほか・R3・R2 は WARP）の款別表に kofu-yosansho を当てると
    //   「歳入 計 行が見つかりません」で throw（R7〜R2 の6年度とも同じ構造で実測）。
    code: "372072", name: "東かがわ市", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算書はこの年度には公表されていない。代わりの「当初予算 主要施策概要説明資料」の款別の表は、合計の行が表の先頭にあり、自主財源・依存財源の小計や縦書きの見出し・構成比が款名の頭に混ざるため、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://www.higashikagawa.jp/shiseijoho/gyozaisei/zaisei_yosan_kessan/1/2589.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-138",
  },
  {
    // 宇陀市（292125）R7。予算書 7995.pdf は原案（22,650,000）。修正前後表 8056.pdf は変わった4款だけ（修正後 22,598,950）。
    code: "292125", name: "宇陀市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["format-mismatch"],
    reason: "一般会計当初予算は議会で修正して可決された。公開されている予算書は修正前の原案で、修正前後の表には修正した款の行しか無く、修正後の款別の全体は翌年度の予算書の前年度の列にしか無い。",
    url: "https://www.city.uda.lg.jp/soshiki/8/3589.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-138",
  },
  {
    // 高梁市（332097）R5〜R2。R8〜R6 は予算書で収録済み。R5 56027_184925・R4 50640_166044・R3 45358_145066・R2 39729_124600（/uploaded/life/…_misc.pdf）。
    code: "332097", name: "高梁市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "予算書の総括表の款名が図形として描かれていて、テキストとして取り出せない（令和3年度は予算書全体に文字の情報が無い）。令和3年度の予算概要は歳出だけ読めるが、歳入の表は会計別の表と同じページで小計を挟み、款別の額を取り出せない。",
    url: "https://www.city.takahashi.lg.jp/site/zaisei/yosan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-138",
  },
  {
    // 新宮市（和歌山・302074）R5〜R2。R8〜R6 は予算書で収録済み。/info/2280 の初回捕捉（WARP）は 2024-03。Wayback の CDX は接続拒否で見ていない。
    code: "302074", name: "新宮市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書を載せるページは令和6年度から始まっていて、それより前の予算書は市のウェブサイトに無い。財政状況の公表は円グラフで前年度との比較が無く、広報の予算特集も款がそろわない。",
    url: "https://www.city.shingu.lg.jp/info/2280",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-138",
  },
  // ==== 第110巡（2026-11-26・docs §13-127）==================================================
  {
    // 紫波町（033219）R7・R6。R8・R5〜R2 は同じ予算書の総括で収録済み。R7 は歳入の款名22件が ToUnicode の無い MS-Mincho のグリフ番号のまま（金額は読めて Σ差0 で通る）、
    //   R6 は数字が制御文字の帯（真の字 − 0x1D）・款名がグリフ番号・見出しが別系統の化けの3系統が混ざり、既存の復号表では読めない。スキャンではない（pdfimages 0件）。
    code: "033219", name: "紫波町", dataset: "budget", fiscalYears: ["R7", "R6"],
    categories: ["broken-text-layer"],
    reason: "予算書の歳入歳出の総括のページで、文字が正しく文字として埋め込まれていない（令和7年度は歳入の款の名前、令和6年度はページ全体）。ほかの年度は同じ予算書で収録している。",
    url: "https://www.town.shiwa.iwate.jp/soshiki/4_4/3_2/2673.html/",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-127",
  },
  {
    // 相馬市（072095）R8・R7。市議会の本会議配布資料「予算の概要」（提出議案 資料）p.9 の歳入内訳は9区分（交付金・その他が複数の款の合算）で款別でない。
    //   歳出（p.10）は13款で Σ差0 だが、片側だけでは入れない（沖縄県・水戸 R3 と同じ扱い）。予算書本体はウェブに無い。
    code: "072095", name: "相馬市", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["format-mismatch"],
    reason: "議会に配られた予算の概要に前年度との比較の表はあるが、歳入は「交付金」「その他」のように複数の款をまとめた9つの区分で、款ごとの額になっていない。歳入歳出の予算書そのものはウェブに掲載されていない。",
    url: "https://www.city.soma.fukushima.jp/kanrenn_soshiki/somashigikai/kaigi_jouhou/r8/r8_2/19531.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-127",
  },
  {
    // 相馬市（072095）R6〜R2。年度ページ（shiseijoho/zaisei/yosan/）は7年度とも HTML の万円単位の集約だけで前年度額が無く、
    //   本会議配布資料の掲載は令和6年9月定例会から。WARP は相馬市のサイト全体が館内限定公開。
    code: "072095", name: "相馬市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "款別で前年度と比べた当初予算の資料がウェブに見つからない。市の予算のページは歳入と歳出を数区分にまとめた要約だけで、前年度の額も載っていない。",
    url: "https://www.city.soma.fukushima.jp/shiseijoho/zaisei/yosan/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-127",
  },
  {
    // 宮代町（114421）R8・R7・R6。当初予算書（0000003745.html・各50MB 前後）の一般会計の説明書が総括を含めて文字ごとベクターのアウトライン
    //   （R8 p.19 の内容ストリームは曲線 11,143・テキストはノンブルだけ）。「わたしたちの予算書」の歳入は8区分にまとめた表で款別でない。
    code: "114421", name: "宮代町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "当初予算書の歳入歳出の総括のページが、文字ではなく図形として描かれていて文字を取り出せない。町民向けの予算書の歳入の表は、いくつかの款をまとめた区分になっている。",
    url: "https://www.town.miyashiro.lg.jp/0000003745.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-127",
  },
  {
    // 宮代町（114421）R5・R4。予算書の歳入の総括は ToUnicode 欠落で decodeGarble で読めるが、歳出の総括は二重描画（ページ全体を白で塗った下に隠れた層）で
    //   合計行が見つからず止まる。歳出を「わたしたちの予算書」で読むと decodeGarble が健全なページにも掛かって止まる（側ごとの切替が要る）。
    code: "114421", name: "宮代町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["parser-unsupported", "broken-text-layer"],
    reason: "当初予算書の歳入の総括は文字の埋め込みが壊れていて復元して読む必要があり、歳出の総括は見えない層に同じ表が重ねて描かれている。歳入と歳出を別の資料から別々の読み方で読む仕組みが、こちらにまだ無い。",
    url: "https://www.town.miyashiro.lg.jp/0000003745.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-127",
  },
  // ---- 第111巡（2026-11-26・§13-128） ----
  {
    // 瑞穂町（東京都・133035）R7・R3。R8・R6・R5・R4・R2 は収録済み（§13-128）。当初予算説明資料（7siryou.pdf）は歳入 p.7 だけ文字があり、
    //   歳出 p.8 はフォントがノンブル分しか無く表はパス。3siryou.pdf（Wayback 2022-03-29）は全ページがアウトライン化。予算書・議案（7yosan.pdf・7-1-29-1.pdf・3-1-21.pdf）もフォント無し。
    //   R7 の「予算（案）の概要」は p.22〜24 がアウトライン化、R3 の概要は歳入の款別表しか無い。
    code: "133035", name: "瑞穂町", dataset: "budget", fiscalYears: ["R7", "R3"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "当初予算説明資料の歳出の款別の表が、文字を図形に変換した状態で作られていて、ページ番号のほかは文字として取り出せない（画像も入っていない）。" +
      "予算書・議案も同じ作りで、予算（案）の概要は款別の表が同じく図形か、歳入の表しか無い。",
    url: "https://www.town.mizuho.tokyo.jp/tyosei/003/012/001/p001153.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-128",
  },
  {
    // 伊達市（北海道・012335）R5。R8〜R6・R4〜R2 は収録済み（§13-128）。「予算の概要」（20230317174011.pdf・31p）は全ページの文字がアウトライン化で、文字層は印字ページ番号だけ（埋め込み画像も無い）。
    //   代替の予算書（20230317173011.pdf・一般会計歳入分）は 600dpi スキャン＋OCR で「l市税」「ム46」・数字の分断が起き、合計行が見つからず throw。
    code: "012335", name: "伊達市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer", "scanned-image"],
    reason:
      "予算の概要は文字を図形に変換した状態で作られていて、ページ番号のほかは文字として取り出せない。予算書は紙をスキャンした画像に文字認識の結果を重ねたもので、数字や款名が崩れている。",
    url: "https://www.city.date.hokkaido.jp/hotnews/detail/00000820.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-128",
  },
  {
    // 潟上市（052116）R3。R8〜R4・R2 は収録済み（§13-128）。当初予算概要（R3yosangaiyo_honpen.pdf）は p.2〜11 の文字がアウトライン化。
    //   予算書は全会計を1本にまとめた zip（R3yosan.zip）で、中の一般会計 PDF（00_一般会計予算.pdf）の総括 p.15/16 は try-parse で Σ 差0（偵察）だが、
    //   kofu-yosansho は zip の中のエントリを選べない（栗原と同じ）。R4 の前年度列（参考・当初）が R3 当初の全款を持つ。
    code: "052116", name: "潟上市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported", "broken-text-layer"],
    reason:
      "予算書が全会計をまとめた圧縮ファイル（zip）で配られていて、こちらの抽出処理はその中の一般会計のファイルを取り出して読む手順を持っていない（中の資料は健全）。" +
      "当初予算概要は款別の表の文字が図形に変換されていて取り出せない。",
    url: "https://www.city.katagami.lg.jp/gyosei/gyoseijoho/zaiseijokyo/3635.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-128",
  },
  {
    // 葉山町（143014）R8〜R6。R5〜R2 は収録済み（§13-128）。議会サイトの議案「一般会計予算」（gian8-06.pdf・gian7-05.pdf・gian6-06.pdf）は全文アウトライン化。
    //   財政課の「当初予算案の概要」は歳出は款別だが、歳入は「各種交付金」（10款の束）・「その他」（5款の束）を含む10区分。
    //   R6 だけはオープンデータに一般会計の歳入・歳出予算 XLSX（款〜節・円・議決後）があるが、前年度列も合計行も無く新しいパーサが要る。
    code: "143014", name: "葉山町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason:
      "議案として公開されている予算書は、文字を図形に変換した状態で作られていて、ページ番号のほかは文字として取り出せない。" +
      "当初予算案の概要は、歳入の各種の交付金や使用料・手数料などをまとめた区分で載せていて、款ごとの額が無い。",
    url: "https://www.town.hayama.lg.jp/soshiki/zaisei/6/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-128",
  },
  // ---- 第117巡（2026-11-26・docs/data-sources.md §13-134） ----
  {
    // 善通寺市（372048）R4。「令和4年度予算の概要」は文字がアウトライン化（pdftotext 0字・曲線命令約12.9万個）。2022-04 の Wayback 版も同じ sha1。R4 は骨格予算（skeleton-budgets.ts）。
    code: "372048", name: "善通寺市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer"],
    reason: "予算の概要の文字がすべて図形（アウトライン）に変換されていて、文字の情報が無い。款別の表は印刷面には存在する。",
    url: "https://www.city.zentsuji.kagawa.jp/soshiki/3/yosan.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-134",
  },
  {
    // 北谷町（473260）R3。原案（R3ippanntousyoyosansyo.pdf）も修正動議反映版（R3tousyoyosanhanneigo.pdf）も pdftotext 0字。R3 は議会修正（R4 に prevNote）。
    code: "473260", name: "北谷町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason: "当初予算書は、修正前の原案も議会修正を反映した版も紙をスキャンした画像で、文字の情報が無い。",
    url: "https://www.chatan.jp/choseijoho/zaisei/chatan_town_finance/ippannkaikeiyosan.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-134",
  },
  {
    // 北谷町（473260）R2。年度一覧（Wayback 2022-06-30）は R4・R3・R2 決算書だけ。WARP は未確認。
    code: "473260", name: "北谷町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "当初予算書が町のサイトに掲載されていない（予算の一覧ページには令和3年度以降だけが並ぶ）。",
    url: "https://www.chatan.jp/choseijoho/zaisei/chatan_town_finance/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-134",
  },
  {
    // 時津町（423084）R7〜R5。予算書は町議会「提出議案等」（7083.html・会期ごとに差し替え）にだけ載り、WARP の捕捉は全ページスキャン（Creator DocuCentre-VI C7771・pdffonts 0件）。
    code: "423084", name: "時津町", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["scanned-image"],
    reason: "当初予算書は国立国会図書館のウェブアーカイブにだけ残っており、紙をスキャンした画像で文字の情報が無い。広報の抜き刷りは万円単位で前年度の款別額が無く、財政状況の公表は1年度分だけで、代わりにならない。",
    url: "https://www.town.togitsu.nagasaki.jp/gyoseijoho/chogikai/7083.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-134",
  },
  {
    // 時津町（423084）R4〜R2。議案ページの WARP の最古の捕捉は令和4年第3回（2022-09）。
    code: "423084", name: "時津町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書がウェブに掲載されていない（議会の提出議案のページは令和4年の第3回定例会から始まる）。広報の抜き刷りと財政状況の公表は前年度の款別額が無く、代わりにならない。",
    url: "https://www.town.togitsu.nagasaki.jp/gyoseijoho/zaiseijoho/yosan/2348.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-134",
  },
  {
    // 神埼市（412104）R7。予算書（JUST PDF 4・p1inaug2l9115j4db4l717i2177h4.pdf）は款の行の金額がカンマの後で切れる（`3, 553, 439`）。totalRowJoinSpacedDigits は合計行だけに効く。
    code: "412104", name: "神埼市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["parser-unsupported"],
    reason: "予算書は健全だが、金額の桁区切りのあとに空白が入って書き出されており、こちらの抽出処理が金額を1つの数として読めない。",
    url: "https://www.city.kanzaki.saga.jp/main/18490.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-134",
  },
  {
    // 神埼市（412104）R6〜R2。財政ページ（/main/7052.html）の Wayback 2022-03・2023-03・2023-10・2024-03 に「予算の状況」が無い（初出は 2025-08）。WARP は未確認。
    code: "412104", name: "神埼市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算の資料が市のサイトに掲載されていない（予算の状況のページは令和7年度から）。",
    url: "https://www.city.kanzaki.saga.jp/main/7052.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-134",
  },
  // ==== 第114巡（北日本）（2026-11-26・docs §13-135）==================================
  {
    // 本宮市（072141）。財政課の年度ページ（/soshiki/43/r8yosan.html〜r3yosan.html・R2 は 20190805fgdfs.html）に載るのは4ページの「当初予算」の概要（千円・前年度当初の列あり）だけ。
    //   歳入の表１は自主財源／依存財源の小計の下に14区分で、利子割〜交通安全対策特別交付金の法定の款が「各種交付金」1行に束ねてある（歳出の表２は14款そろう）。
    //   ⚠ kofu-yosansho（kanNoless）に当てると Σ差0 で通ってしまう（R8〜R2 で実測）。予算書（事項別明細書）は市サイト・議会サイト・Wayback に見当たらない。
    code: "072141", name: "本宮市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "款別の予算書が市のサイト・議会のサイト・Wayback に見当たらず、公表されている「当初予算」の概要の歳入は、複数の交付金の款を「各種交付金」1行にまとめた区分の表で、款別になっていない。",
    url: "https://www.city.motomiya.lg.jp/life/6/26/107/",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-135",
  },
  {
    // つがる市（022098）。財政課のページは健全化判断比率・財政状況（予算現計と執行の額・前年度の列なし）・財政状況資料集・財務書類・財務状況把握だけで、予算のページが無い
    //   （WARP 2018-04・2021-07 の捕捉も同じ）。広報つがる4月号の当初予算の特集は財源別・性質別で万円・億円に丸めた額、款は市民1人当たりの額だけ。
    code: "022098", name: "つがる市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算の款別の額を前年度と並べた資料（予算書・予算の概要）が市のウェブサイトに無い。広報の当初予算の特集は財源別・性質別の丸めた額で、財政状況の公表は補正後の予算額と執行の額だけ。",
    url: "https://www.city.tsugaru.aomori.jp/soshiki/zaisei/zaisei/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-135",
  },
  {
    // 南陽市（062138）R6〜R3。R8・R7 は予算書で収録済み（§13-135）。予算書の掲載は R7 から（Wayback の CDX・議会のページにも無い）。
    //   代わりの「当初予算概要」の歳入の表（見開き p.8〜9）は [当年度総額, 当年度一般財源, 前年度総額, …] の列が交互で、一般財源のセルが空の行では添字が詰まり、
    //   前年度に一般財源を読む（R6 で前年度 Σ +4,806,870。前年度 Σ は warning 止まりで静かに通る）。歳出の表（p.10）は通る。
    code: "062138", name: "南陽市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3"],
    categories: ["parser-unsupported"],
    reason: "予算書がウェブに無く、代わりの当初予算概要の歳入の表は原典としては健全だが、総額と一般財源の列が交互に並び空欄の行があるため、こちらの読み取りの仕組みが前年度の額を正しく読めない。",
    url: "http://www.city.nanyo.yamagata.jp/yosan/1259",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-135",
  },
  {
    // 南陽市（062138）R2。予算書の掲載なし。当初予算概要は複合機で読み取った画像（フォント0・テキスト層なし）。
    code: "062138", name: "南陽市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算書がウェブに無く、当初予算概要は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "http://www.city.nanyo.yamagata.jp/yosan/1259",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-135",
  },
  {
    // 茨城町（083020）R6〜R2。一般会計予算書がスキャン画像（R6 は 600dpi CCITT・66MB、R5〜R2 も文字層はページ番号だけ・2026-11-26 に pdftotext で実測）。
    //   年度ページに概要・Excel など他の形式は無い。
    code: "083020", name: "茨城町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "当初予算書がスキャン画像で、文字の情報が無い。",
    url: "https://www.town.ibaraki.lg.jp/gyousei/gyousei/seisakuzaisei/yosansyo/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-131",
  },
  {
    // 上三川町（093017）R5。概要の款別表（p.4・p.5）が画像。予算書（640681580cb36.pdf）p.16〜18 の総括はテキスト層があるが、
    //   歳入が見開き（p.16 款名・p.17 金額）で、交通安全対策特別交付金の行（前年度 4,000・比較が空欄）が整数1個になり、
    //   kofu-yosansho の見開きの行数チェックで throw する（款名22行・金額21行）。壬生町 R4・R3 と同じ見開き型の亜種。
    code: "093017", name: "上三川町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["parser-unsupported"],
    reason: "予算の概要の表は画像で、予算書の総括は読めるが、こちらの抽出処理が見開きの表の一部の行に対応していない。",
    url: "https://www.town.kaminokawa.lg.jp/0172/info-0000002952-0.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-131",
  },
  // ==== 第113巡（2026-11-26・docs §13-130）==================================
  {
    // 臼杵市（442062）。款別＋前年度の表は「一般会計当初予算書」の事項別明細書「1 総括」（R8 物理 p.21〜23）にしか無い。
    //   R8（JUST PDF 5）・R7（DocuWorks）・R6（InDesign 18.1）は総括と第1表の文字が図形（テキスト層はノンブルだけ・画像0）。
    //   R5・R4・R3 は1ページ1枚の CCITT 画像（スキャン）。R8 の記者会見資料の款別は歳入6款・歳出8款で前年度額なし、広報は総額と主な事業だけ。
    code: "442062", name: "臼杵市", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["broken-text-layer"],
    reason: "款別の前年度比較の表は予算書の総括にしか無く、この3年度は文字が図形に変換されていて取り出せない（ページ番号だけが文字として残る）。ほかの資料の款別は一部の款だけで前年度額が無い。",
    url: "https://www.city.usuki.oita.jp/categories/shimin/about/zaisei/yosan/",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    code: "442062", name: "臼杵市", dataset: "budget", fiscalYears: ["R5", "R4", "R3"],
    categories: ["scanned-image"],
    reason: "款別の前年度比較の表は予算書の総括にしか無く、この3年度の予算書は紙をスキャンした画像で、文字が入っていない。",
    url: "https://www.city.usuki.oita.jp/categories/shimin/about/zaisei/yosan/",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    // 予算のカテゴリの年度ページは R3〜R8 だけ。Wayback の財政カテゴリ（2021-03-04 捕捉）に予算の項目が無く、2021-05-15 捕捉で初めて R3 の予算書が出る。WARP は未確認。
    code: "442062", name: "臼杵市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "予算書の公開は令和3年度からで、令和2年度の款別の表はウェブに見当たらない。",
    url: "https://www.city.usuki.oita.jp/categories/shimin/about/zaisei/yosan/",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    // 大川市（402125）R5・R4。R8〜R6・R3 は収録済み。予算書（R5 /s004/010/010/030/ippan.pdf・R4 01.R4ippan.pdf）は Canon 複合機のスキャンでフォント0・文字0。
    //   WARP の最古の捕捉（R5 2023-03-08）も同じバイト数のスキャン。代わりの款別＋前年度の資料は無い（財政公表は財務書類だけ）。
    code: "402125", name: "大川市", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image"],
    reason: "款別の前年度比較の表は予算書の総括にしか無く、この2年度の予算書は紙をスキャンした画像で、文字が入っていない。",
    url: "https://www.city.okawa.lg.jp/100/060/010/20230220151538.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    // 予算の一覧は R8〜R3 だけ。推測した URL は 404、WARP の timemap は空、Wayback の CDX にも当初予算書は無い（補正2件だけ）。
    code: "402125", name: "大川市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "令和2年度の予算書はウェブに掲載された形跡が無い（発行元・国立国会図書館の保存・Internet Archive のどれにも無い）。",
    url: "https://www.city.okawa.lg.jp/100/060/010/20230220151538.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    // 南九州市（462233）R5・R4。R8〜R6 は収録済み。予算書（r5-tousho-yosan.pdf・r4yosan.pdf）の総括は ToUnicode 欠落で、数字は既存の復号と同じ −0x1D だが
    //   漢字が既存の復号表と別系統（Ѓ U+403・⠎ U+280E など）で decodeGarble が throw する。
    //   ⚠ R4 は掲載の予算書が議会修正前の原案（24,947,000）。修正後（24,322,509）の款別は修正案（r4yosanshuusei.pdf・4款だけ）にしか無い。
    code: "462233", name: "南九州市", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "予算書の総括は文字が正しく文字として埋め込まれておらず、こちらの復元の仕組みが知らない系統の化け方をしている。令和4年度は掲載の予算書が議会で修正される前の案のままでもある。",
    url: "https://www.city.minamikyushu.lg.jp/gyoseijoho/gyozaisei/1/1/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    // 予算書の掲載は R4 から（旧サイトの Wayback でも R3・R2 は概要だけ）。R3 は「施政方針（抜粋）」、R2 の概要は全ページ画像。
    //   財政事情の公表 5月版の「当初予算の概要」は歳出の款別＋前年度があるが、歳入が自主財源・依存財源の区分で「その他」が2行あり款別でない（荒尾と同じ型）。
    code: "462233", name: "南九州市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算書が掲載されておらず、ほかの資料の歳入は款別でなく財源の区分ごとにまとめた表しか無い。",
    url: "https://www.city.minamikyushu.lg.jp/gyoseijoho/gyozaisei/1/1/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    // 備前市（332119）R8。R7〜R4・R2 は収録済み。概要（28769.pdf）・予算書（28772.pdf）・参考資料（28773.pdf）のどれも字形が図形でテキストはノンブルだけ（画像0）。
    code: "332119", name: "備前市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "予算書・概要・参考資料のどれも文字が図形に変換されていて取り出せない（ページ番号だけが文字として残る）。",
    url: "https://www.city.bizen.okayama.jp/soshiki/6/619.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  {
    // 備前市 R3。予算書（15966.pdf）はフォント0・画像0（図形化）。参考資料（15239.pdf）の「２.一般会計内訳」は款行は復号できるが、項の行と注記に
    //   復号表に無い字（U+115B・U+3228・U+334D など17種）があり decodeGarble が throw する。概要（14560.pdf）は歳入が一般財源・特定財源の区分で款別でない。
    code: "332119", name: "備前市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "予算書は文字が図形に変換されていて取り出せない。参考資料の款別の表は文字が正しく埋め込まれておらず、こちらの復元の仕組みが知らない字が含まれる。概要の歳入は款別でない。",
    url: "https://www.city.bizen.okayama.jp/soshiki/6/619.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-130",
  },
  // ==== 第115巡（2026-11-26・docs §13-132）==================================
  {
    // 矢板市（092118）R3・R2。R8〜R4 は収録済み。「当初予算（案）の概要」は同じ様式だが、皆増の行（R3 款6 法人事業税交付金・R2 款8 環境性能割交付金）で
    //   前年度の欄が空になり、列の添字を指定する方式（amountIntIndex/prevIntIndex）が行の整数の数で throw する。R2 は番号のない廃止款の行もある。
    code: "092118", name: "矢板市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別の表は文字として読めるが、前年度の欄が空の行（新しくできた款）があり、いまの抽出の設定では列の位置を決められない。",
    url: "https://www.city.yaita.tochigi.jp/soshiki/zaisei/tousyoyosanpast.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-132",
  },
  {
    // 吉田町（静岡県・224243）R2。R8〜R3 は収録済み。R2 の予算書・説明書・当初予算概要・参考資料はすべてページ画像（テキスト層なし）。
    //   R4 の参考資料「款別最近５か年間の当初予算額の推移」に R2・R1 の列があるが、後年度の資料からの収録は人の判断待ち（§13-132）。
    code: "224243", name: "吉田町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "その年度の予算書・説明書・概要がすべてスキャン画像で、文字として読めない。",
    url: "https://www.town.yoshida.shizuoka.jp/7571.htm",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-132",
  },
  {
    // 大野市（福井県・182052）R2。R8〜R3 は収録済み。R2 の当初予算説明資料（Wayback の R2all.pdf）は歳入の頁（p.4）だけが文字で、歳出（目的別）の頁（p.7）は画像。
    code: "182052", name: "大野市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "当初予算説明資料のうち、歳出の款別の表がスキャン画像で、文字として読めない（歳入の表だけは読める）。",
    url: "https://www.city.ono.fukui.jp/shisei/zaisei/yosan/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-132",
  },
  {
    // 妙高市（152170）R4〜R2。R8〜R5 は収録済み。発行元では 404、WARP の写し（1_itikai.pdf）は 600dpi のスキャン画像でテキスト層なし。Wayback に捕捉なし。
    code: "152170", name: "妙高市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material", "scanned-image"],
    reason: "発行元のサイトから予算書が消えており、国立国会図書館の保存（WARP）に残る写しはスキャン画像で文字として読めない。",
    url: "https://www.city.myoko.niigata.jp/city-info/finance/finance/",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-132",
  },
  {
    // 御前崎市（222232）R2。R8〜R3 は収録済み（R4 は Wayback の議案版）。R2 の一般会計予算書（R2_ippan.pdf）は現行 404・Wayback の CDX 0件・WARP は館内限定。
    //   Wayback にある R2 の当初予算骨子概要は様式が違う（款番号なし・略称・財源別の小計）。
    code: "222232", name: "御前崎市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "その年度の予算書が発行元のサイトから消えており、ウェブ上の保存でも館外から取得できるものが無い。",
    url: "https://www.city.omaezaki.shizuoka.jp/kurashi/shisei/yosan_zaisei/yosan/index.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-132",
  },
  // ==== 第112巡（2026-11-26・docs/data-sources.md §13-129）====
  {
    // 田原本町（293636）R4〜R2。R8〜R5 は予算書の総括で収録済み。予算ページ（gyosei/zaisei/3046.html）の Wayback 2019-10-15・2022-03-08・2023-09-23 を読み、
    //   予算書のリンクは 2023-09 の R5 が初出。R4 以前は「予算の概要」（広報たわらもと4月号の抜粋）だけで、円グラフのラベルに款の額があるだけ（前年度の款別も合計行も無い）。
    code: "293636", name: "田原本町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書は町のウェブサイトに掲載されたことが無く、残っている「予算の概要」は円グラフだけで、款ごとの前年度の額が無い。",
    url: "https://www.town.tawaramoto.nara.jp/gyosei/zaisei/3046.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-129",
  },
  {
    // 清水町（静岡県・223417）R7〜R2。R8 は「予算（案）概要」で収録済み。「清水町の予算」（somu/somu00417.html）は 2026-02-18 の新設で、
    //   財政・会計のカテゴリ（category00000059.html）の Wayback 9版（2020-04〜2026-02）にも款別の資料は無い。議会だより・広報は円グラフと万円単位で前年度の款別列が無い。
    code: "223417", name: "清水町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "款別に前年度と比べた予算の資料が、町のウェブサイトに掲載されたことが無い（予算のページは令和8年2月に新しく作られ、令和8年度の分だけが載っている）。",
    url: "https://www.town.shimizu.shizuoka.jp/somu/somu00417.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-129",
  },
  {
    // 駒ケ根市（202100）R4。R8〜R5・R3・R2 は「予算のあらまし」で収録済み。R4 のあらまし（2022aramashi.pdf・48頁）は全頁で 219 字しか出ないスキャン、
    //   予算書（2022yosan1.pdf）もスキャン（DocuCentre-V 6080）。主要事業概要書はテキストがあるが款別の総括表が無い。
    code: "202100", name: "駒ケ根市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "予算のあらましも予算書も紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.komagane.nagano.jp/gyosei/shiseijoho/zaisei_zaisan/zaisei/yosan/8826.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-129",
  },
  {
    // 四万十市（392103）R5〜R2。R8〜R6 は当初予算（案）の概要で収録済み。現行の予算ページ（soshiki/3/14871.html）は R6 から、
    //   WARP の予算・財政ページ（2022-06・2023-06・2023-12・2024-03）は H14〜H30 の当初予算概要まで、旧サイト /gyosei/yosan/ の Wayback も yosan-h30.pdf が最後。
    code: "392103", name: "四万十市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が、市のウェブサイトにも国立国会図書館の保存にも見当たらない。",
    url: "https://www.city.shimanto.lg.jp/soshiki/3/14871.html",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-129",
  },
  {
    // 大田市（島根・322059）R3。R8〜R5 は予算書の総括で収録済み。R3 の予算書（20220311114627562fc05108b.pdf）はテキスト層があるが、
    //   歳入の総括が見開き（款名＋本年度 p.16・前年度 p.17）で前年度の数字が全角。kofu-yosansho の見開き（revenueSpread）の金額ページの絞り込みが
    //   全角数字を拾わず「見開きの行数が合いません（款名 22 行 / 金額 0 行）」で throw する（偵察が1行の修正で通ることを scratchpad のコピーで実測）。
    code: "322059", name: "大田市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported"],
    reason: "予算書の総括は原典としては健全だが、見開きのもう一方のページの数字が全角で書かれていて、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://www.city.oda.lg.jp/ohda_city/city_organization/25/32/303/1731/5030401/5854",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-129",
  },
  {
    // 大田市（島根・322059）R4・R2。予算書・当初予算の概要ともスキャン画像（ScanSnap）。R2 は WARP 2020-06 時点の別ページ（/303/3010）の版も SHA1 が同一。
    code: "322059", name: "大田市", dataset: "budget", fiscalYears: ["R4", "R2"],
    categories: ["scanned-image"],
    reason: "予算書も予算の概要も紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.oda.lg.jp/ohda_city/city_organization/25/32/303/1731/",
    checkedOn: "2026-11-26", ref: "docs/data-sources.md §13-129",
  },
  // ==== 第122巡（2026-12-03・docs §13-140）====
  {
    // 大河原町（043214）R8〜R2。年度ごとの一般会計予算書のページ（/2583.htm から R8 /8088.htm … R2 /3318.htm）に分冊で載る総括（歳入・歳出の各1ページ）が、
    //   どの年度もフォント0・画像0（Producer は DocuWorks／Microsoft Print To PDF）で pdftotext が0字。画像で見ると表は健全（R8 歳入合計 12,923,206 千円・前年度列は当初）。
    //   事項別明細・第1表も同じく文字なし。広報の予算特集も輪郭化・画像化。予算執行状況は補正後の額で前年度列が無い。
    code: "043214", name: "大河原町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "当初予算書の款別の表（歳入歳出予算事項別明細書の総括）は掲載されているが、どの年度も文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.town.ogawara.miyagi.jp/2583.htm",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-140",
  },
  {
    // 幕別町（016438）R5・R2。款別予算額の資料（2ページの PDF）は現行サイトにも Wayback（/chosei/zaisei/* の CDX 134件）にも無い。
    //   代わりの予算書（議会の議案資料 R5i-yosann.pdf・20200227-R02ippan.pdf）は総括の歳入1枚目（物理 p.18）の文字がアウトライン化されていてテキスト層が無い（p.19 以降はある）。
    code: "016438", name: "幕別町", dataset: "budget", fiscalYears: ["R5", "R2"],
    categories: ["broken-text-layer"],
    reason: "款別の予算額の資料がウェブに残っておらず、予算書の款別の表（総括）の歳入のページは文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.town.makubetsu.lg.jp/chosei/choseiunei/yosan/3902.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-140",
  },
  {
    // 仙北市（052159）R7。予算書（議案 250225_gian_02.pdf・差し替え版 _02_2.pdf）は225ページ中96ページ（第1表 p.6〜11・総括と歳入明細 p.14〜36）の文字が輪郭化
    //   （pdffonts は CID TrueType 1つ・pdfimages 0件・スキャンではない）。画像で見ると表は健全。「当初予算案の概要」は歳出が性質別で款別ではない。
    code: "052159", name: "仙北市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "当初予算書の款別の表（総括）のページは、文字が図形として書き出されていて、文字の情報が入っていない。当初予算案の概要は歳出が性質別の表だけで、款別の表が無い。",
    url: "https://www.city.semboku.akita.jp/government/assembly/gian.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-140",
  },
  {
    // 仙北市（052159）R2。予算書（2002_gian_*）は現行サイトで 404・WARP に捕捉なし（Wayback は偵察中に IA が停止して未確認）。
    //   概要（/government/information/documents/1_R2yosannogaiyo.pdf）は歳出が性質別。
    code: "052159", name: "仙北市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "当初予算書が市のサイトから消えていて、国立国会図書館の保存（WARP）にも無い（Internet Archive は未確認）。当初予算の概要は歳出が性質別の表だけで、款別の表が無い。",
    url: "https://www.city.semboku.akita.jp/government/assembly/gian.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-140",
  },
  {
    // 長井市（062090）R4・R3。予算の一覧（現行 /event_shisei/gyoseiunei/2/3/index.html・WARP 2018〜2026 の旧サイト /administration_information/gyosei/3/3/ を含む）に一度も載らず、
    //   ファイル名を約50通り当てても 404 か WARP に無し。同じフォルダの R4・R3 の地方消費税交付金の充当事業の PDF は生きている。広報ながい R4.4.1号・R3.4.1号の予算特集は万円の円グラフで前年度も無い。
    code: "062090", name: "長井市", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["no-material"],
    reason: "当初予算の款別の資料が、市の予算のページにも国立国会図書館の保存（WARP）にも見つからない。広報の予算特集は円グラフで、款別の前年度の額が無い。",
    url: "https://www.city.nagai.yamagata.jp/event_shisei/gyoseiunei/2/3/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-140",
  },
  {
    // 八幡平市（032140）R3。年度ページ /soshiki/kizai/11066.html・PDF attachment/10710.pdf（原本 1.87MB）は現行サイトで 404。Wayback の CDX は 2022-12-03 の1回だけが 200 で、
    //   取得した中身は 1,048,576 バイトちょうどで切れていて開けない（pdfinfo・qpdf とも失敗）。WARP は館内限定公開で館外から取れない。
    code: "032140", name: "八幡平市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["no-material"],
    reason: "当初予算書は市のサイトから消えていて、インターネット上に残る写しは途中で切れていて開けない。国立国会図書館の保存（WARP）は館内でしか見られない。",
    url: "https://www.city.hachimantai.lg.jp/soshiki/kizai/11066.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-140",
  },
  // ==== 第131巡（2026-12-03・docs §13-149）====
  {
    // 豊後高田市（442097）R3・R2。年度ページ（/soshiki/3/2923.html・2570.html）の添付は広報の抜粋だけ。R3（5533.pdf）は画像だけの PDF、
    //   R2（5092.pdf）は主要施策と円グラフで款別の前年度額が無い。旧サイト（2022年10月以前）は WARP が 403（混雑）・Wayback が一時停止で未確認。
    code: "442097", name: "豊後高田市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "発行元の予算のページに、この年度の予算書・予算に関する説明書が掲載されていない（年度のページにあるのは広報の抜粋だけで、令和3年度は画像だけ、令和2年度は款別の前年度の額が無い）。2022年10月以前の旧サイトは確かめられていない。",
    url: "https://www.city.bungotakada.oita.jp/life/4/36/115/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-149",
  },
  {
    // 高鍋町（454010）。町政情報「財政」（/choseijoho/keikaku_seisaku/2053.html）と財政経営課の配下は財務書類・財政状況資料集・健全化判断比率などだけで、
    //   予算書・予算の概要が無い（偵察がサイトを 315 ページ辿って確認）。WARP（waid/11716）の 2018-06・2020-03 の写しにも予算のページが無い。
    //   Wayback の CDX（/material/files/ 3,065件・2026-12-03）にも予算書の URL は無い（当たるのは消費税の使途 2023yosan_shouhizei.pdf だけ）。
    //   広報たかなべ5月号の予算の記事は款別が円グラフの画像（0.1億円単位）で前年度の額が無い。議会だよりは総額と主な新規事業だけ。
    code: "454010", name: "高鍋町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・予算の概要がウェブに掲載されていない。広報の予算の記事は款別の額がグラフの画像だけで、前年度の額が無い。",
    url: "https://www.town.takanabe.lg.jp/choseijoho/keikaku_seisaku/2053.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-149",
  },
  {
    // 竹田市（442089）R5〜R2。予算書がウェブに無く（財政課の年度ページは概要だけ・議会の議案ページは令和6年から）、
    //   当初予算説明資料（概要。R5 R5_toushoyosangaiyousho.pdf・R4 R4tousyoyosan.pdf・R3/R2 は WARP）の歳入表は地方譲与税・地方交付税の内訳行の間に
    //   「2款」「11款」の印が浮く。R6 の概要（同じ様式）に kofu-yosansho を当てると、-layout は Σ −1,002,340、raw は款2・款11 が抜け、kanNoless は Σ +7,968,596（偵察が実測）。
    //   Wayback は一時停止で旧サイトの予算書の有無は未確認。
    code: "442089", name: "竹田市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "parser-unsupported"],
    reason: "発行元の予算のページと議会の議案のページに、この年度の予算書が掲載されていない。代わりの当初予算の概要の歳入の表は、款の番号が内訳の行のあいだに置かれていて、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://www.city.taketa.oita.jp/shisei_machizukuri/zaisei/1/7/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-149",
  },
  {
    // 白石町（佐賀県・414255）R8・R7。一般会計予算書（R8 /var/rev0/0036/7434/12610213100.pdf・R7 /var/rev0/0035/9942/12531317307.pdf）の
    //   第1表と事項別明細書の総括が Type3 フォント（Custom エンコード・ToUnicode なし・pdffonts で確認）。WARP の写しも sha256 が同じで別の版は無い。
    //   主要事項内容説明書に款別の表は無く、広報白石4月号の款別表は歳入を9区分にまとめている。
    code: "414255", name: "白石町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["broken-text-layer"],
    reason: "一般会計予算書の款別の総括のページは、文字の形だけが埋め込まれた書体で作られていて、文字を取り出せない。広報の款別の表は歳入をまとめた区分で載せていて、款別になっていない。",
    url: "https://www.town.shiroishi.lg.jp/chousei_machi/zaisei/yosan_shiryou/_8444.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-149",
  },
  {
    // 水俣市（432059）R3・R2。予算一覧（list00415）は R8〜R5 だけで、R4 は WARP から取れた。WARP の list00415 の 2020-06・2021-03・2021-06・2022-03 の写しに
    //   載っているのは「予算編成方針」だけで、予算書が初めて載ったのは R4（2022年）。議会の議案ページ・広報・Wayback（一時停止）は未確認。
    code: "432059", name: "水俣市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "発行元の予算の一覧に、この年度の予算書・予算の概要が載っていない（国立国会図書館の当時の写しでも、予算のページに載っていたのは予算編成方針だけ）。議会の議案のページ・広報は確かめられていない。",
    url: "https://www.city.minamata.lg.jp/list00415.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-149",
  },
  // ==== 第132巡（2026-12-03・docs §13-150）====
  {
    // 富良野市（012297）。「予算の概要」（/life/docs/2015012600153.html・H21〜R8）に並ぶのは「事務事業別予算概要説明書」と「主な事業費」だけ。
    //   説明書は歳出の事業ごとの一覧で、款はコード（01〜12）だけ・款名と歳入が無い。予算書は紙（国立国会図書館に書誌あり）。
    //   広報ふらのの予算の記事は歳入を財源の区分、歳出を性質別で示し（万円）、前年度は％だけ。Wayback の CDX にも予算書の URL は無い。
    code: "012297", name: "富良野市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・款別の予算の概要がウェブに掲載されていない。掲載されている事務事業別予算概要説明書は歳出の事業ごとの一覧で、款名と歳入が無い。",
    url: "https://www.city.furano.hokkaido.jp/life/docs/2015012600153.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  {
    // 美唄市（012157）R8〜R6。予算の概要は経営会議の資料（R8 は /uploaded/attachment/20934.pdf）だけで、「一般会計予算総括表」は歳出15款＋前年度当初を持つが、
    //   歳入は「予算一般財源調」で款ごとの一般財源の額だけ（総額にならない）。予算書（議案第13号）は議会の会議資料の議案 PDF に入っていない。
    //   広報の予算特集は歳入8区分・億円で前年度の額が無い。R5 以前の予算の概要は見つかっていない（理由が特定できていないので載せない）。
    code: "012157", name: "美唄市", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書がウェブに掲載されていない。予算の概要（経営会議の資料）は歳出の款別はあるが、歳入は款ごとの一般財源の額だけで款別の総額が無い。",
    url: "https://www.city.bibai.hokkaido.jp/soshiki/3/25498.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  {
    // 庄内町（064289）R7・R6。予算書の総括の歳入は見開き（款名のページ＋金額のページ）で、R7・R6 は金額のページが全角数字（「１，８７６，５６５」）。
    //   kofu-yosansho の見開きの金額ページの絞り込みが全角数字を拾わず「款名 23 行 / 金額 0 行」で throw する（大田（島根）R3 と同じ穴）。原典は健全。
    code: "064289", name: "庄内町", dataset: "budget", fiscalYears: ["R7", "R6"],
    categories: ["parser-unsupported"],
    reason: "予算書の歳入の見開きの金額が全角数字で書かれており、こちらの抽出処理が対応していない。",
    url: "https://www.town.shonai.lg.jp/gyousei/zaisei/zaiseizyoukyou/yosan_kessan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  {
    // 庄内町（064289）R5〜R2。「予算資料について」は R6〜R8 の3年度だけで、Wayback の最古の捕捉（2025-04-27）も同じ構成。WARP は未確認。
    code: "064289", name: "庄内町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書が町のウェブサイトに掲載されていない（予算資料のページは令和6年度から）。",
    url: "https://www.town.shonai.lg.jp/gyousei/zaisei/zaiseizyoukyou/yosan_kessan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  {
    // 下諏訪町（203611）R6・R2。「一般会計予算」p.1 の歳入の款15「県支出金」の行に、別の文字列「特別会計予算／一覧表」が同じ高さで重なり、
    //   款番号 15 がテキスト層に無い ⇒ 款が1つ落ちて Σ が割れる（R6 当年度 −414,402）。CropX でも切り分けられない（x が重なる）。原典の金額は健全。
    code: "203611", name: "下諏訪町", dataset: "budget", fiscalYears: ["R6", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別の表の県支出金の行に別の見出しの文字が重なっていて款番号が読めず、こちらの抽出処理が対応していない。",
    url: "https://www.town.shimosuwa.lg.jp/www/contents/1001000000478/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  {
    // 会津美里町（074471）R5〜R2。予算書の年度ページ（/gyosei/gyoseijoho/6/5504.html）は 2024-04 に R6 で新設され毎年上書きされる。
    //   2023-04 の WARP の行財政の索引に予算書のページが無い。
    code: "074471", name: "会津美里町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書が町のウェブサイトに掲載されていない（予算書のページは令和6年度から）。",
    url: "https://www.town.aizumisato.fukushima.jp/gyosei/gyoseijoho/6/5504.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  {
    // 会津美里町（074471）R5。予算書はウェブに無く、「予算の概要」はグラフ主体でテキスト層が崩れている（款別の表として読めない）。
    code: "074471", name: "会津美里町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["no-material", "broken-text-layer"],
    reason: "当初予算書が町のウェブサイトに掲載されていない。予算の概要はあるが、文字の情報が崩れていて款別の表として読めない。",
    url: "https://www.town.aizumisato.fukushima.jp/gyosei/gyoseijoho/6/5504.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  {
    // 釧路町（016616）R6・R5。財政課の記事一覧（/information/90004.html）の Wayback 2024-04-22・2025-03-18 の捕捉で、R2・R3・R4 の次が R7 の予算の概要。
    //   2023〜2024 年の Wayback の /data/ の PDF 308本の1ページ目にも予算の資料は無い。WARP は未確認。
    code: "016616", name: "釧路町", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["no-material"],
    reason: "当初予算の概要・予算書が町のウェブサイトに掲載されていない（国立国会図書館の保存は未確認）。",
    url: "http://www.town.kushiro.lg.jp/information/90004.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-150",
  },
  // ==== 第127巡（2026-12-03・docs §13-145）====
  {
    // 村山市（062081）R8・R6。予算書（議案の「別冊」）はウェブに無く、載っているのは「予算の概要」だけ（年度ページは毎年上書き。R6 は Wayback の写しで確認）。
    //   概要の歳入表は自主財源・依存財源の9区分（「地方譲与税・交付金等」「その他」に複数の款）で、歳入・歳出とも列は当年度・増減額・対前年比・構成比だけ。
    //   R7・R5〜R2 は中身を見られていない（R7 はファイル名不明・R5〜R2 は WARP が 403）ので載せない。
    code: "062081", name: "村山市", dataset: "budget", fiscalYears: ["R8", "R6"],
    categories: ["format-mismatch"],
    reason: "当初予算書はウェブに掲載されていない。掲載されている予算の概要は、歳入が款別でなく財源の区分にまとめてあり、歳入・歳出とも前年度の額の列が無い（増減額だけ）。",
    url: "https://www.city.murayama.lg.jp/shisei/zaisei/yosankessan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 中標津町（016926）R6〜R2。予算書・予算概要はウェブに無く、議会概要の款別表（R8・R7 は収録）は 2024〜2019 年版が複合機（Canon iR-ADV）の読み取り画像でテキスト層が無い。
    code: "016926", name: "中標津町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "当初予算書・予算の概要はウェブに掲載されていない。款別の予算が載る議会概要は、この年度の版が紙を読み取った画像で、文字の情報が入っていない。",
    url: "https://www.nakashibetsu.jp/gikai/gikaigaiyou/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 西郷村（074616）R8・R2。予算書（R8 は議案書・説明書・概要の3分冊、R2 は合本）が DocuWorks の出力で字がすべて図形になり、フォントもテキスト層も無い（画像で見ると表は健全）。
    code: "074616", name: "西郷村", dataset: "budget", fiscalYears: ["R8", "R2"],
    categories: ["broken-text-layer"],
    reason: "当初予算書の款別の表（歳入歳出予算事項別明細書の総括）は掲載されているが、文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.vill.nishigo.fukushima.jp/soshiki/kikakuzaiseika/zaisei/634.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 加美町（044458）R5〜R2。町の「財政・予算・決算」に予算のページが初めて現れるのは WARP の 2024-06 の捕捉（R6）。2021-08・2022-07・2023-06 の捕捉には無い。
    //   ファイル名を推して当てた R5・R4 の URL も 404。Wayback は偵察時に接続できず未確認。
    code: "044458", name: "加美町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算の資料は、町のサイトにも国立国会図書館の保存（WARP）にも見つからない（町のサイトに予算のページができたのは令和6年度から）。",
    url: "https://www.town.kami.miyagi.jp/choseijoho/gyozaisei/zaisei_yosan_kessan/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // にかほ市（052141）R5〜R2。年度ページ（R5 /4863・R4 以前 /soshikikarasagasu/zaiseika/gyomuannai/2/4/）に予算書が無く、「予算編成の概要」の歳入表は
    //   自主財源・依存財源の区分（諸収入等・交付金など11区分）で款別ではない。WARP の旧ページ本体は自動取得で 403（未確認）。
    code: "052141", name: "にかほ市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "当初予算書はウェブに掲載されていない。掲載されている予算編成の概要は、歳入が款別でなく財源の区分にまとめてある。",
    url: "https://www.city.nikaho.akita.jp/gyosei/gyoseijoho/gyozaisei/zaisei_yosan_kessan/6/2728.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 紋別市（012190）R7。各会計予算説明書（content_20250318_172749.pdf）の総括表・款別予算比較表（p.5〜14）の字がアウトライン化され、テキスト層は印字ノンブルだけ。
    //   事項別明細書（p.28〜）には字があるが総括のページが無い。R7 の当初額は R8 説明書の前年度列として画面に出る。
    code: "012190", name: "紋別市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "予算説明書の款別予算比較表は掲載されているが、文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://mombetsu.jp/administration/?content=3868",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 紋別市（012190）R6〜R2。年度ページ（?content=2726・1300・210・216・221）に予算説明書が無く「当初予算の概要」だけ。概要の款別は円グラフ・棒グラフの画像で、
    //   表は会計別の合計だけ。Wayback の旧サイト（/sisei/zaisei/files/）にも概要しか残っていない。
    code: "012190", name: "紋別市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算説明書はこの年度の分がウェブに掲載されていない。掲載されている当初予算の概要は、款別の額がグラフの画像だけで、表が無い。",
    url: "https://mombetsu.jp/administration/?category=109",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 高畠町（063819）R5。予算書は現行サイトに R8・R7 だけ。「予算案の概要」（attachment/3249.pdf）は ToUnicode が無く、数字は +0x3EAC 帯だが漢字が復号表（GARBLE_CHAR_MAP）の外で throw。
    code: "063819", name: "高畠町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "当初予算書はウェブに掲載されていない。予算案の概要は掲載されているが、文字の情報が壊れていて正しい字が取り出せない。",
    url: "https://www.town.takahata.yamagata.jp/soshiki/3/1688.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 高畠町（063819）R2。「予算案の概要」（attachment/3252.pdf）の「歳入集計表／歳出集計表」は款と項を同じ字下げ・同じ番号の付け方で並べ、読むと Σ がちょうど2倍になる（大声で落ちる）。
    code: "063819", name: "高畠町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "当初予算書はウェブに掲載されていない。予算案の概要の集計表は款と項を同じ形で並べていて、こちらの抽出処理が款だけを取り分けられない。",
    url: "https://www.town.takahata.yamagata.jp/soshiki/3/1688.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 美里町（宮城・045055）R2。「予算編成（その２）」は R2yosan_sono2.pdf・R02yosan_sono2.pdf ほか数通りで 404、Wayback に捕捉なし、WARP は館内限定。
    //   「その１」（広報・R02yosan_sono1.pdf）は残っているが款別の前年度比較の表が無い。R2 の当初額は R3 の前年度列として画面に出る。
    code: "045055", name: "美里町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "款別の前年度比較の表が載る資料（予算編成（その２））が町のサイトから消えていて、インターネット上の写しも無い。国立国会図書館の保存（WARP）は館内でしか見られない。",
    url: "https://www.town.misato.miyagi.jp/13jyoho/zaisei/2016-1007-1713-32.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  {
    // 新ひだか町（016101）R2。「予算の公表について」の記事（/hotnews/detail/00003876.html）は R3 から作られたもので、WARP の最古の写し（2021-04-08）も R3 版。
    //   2020-07 の写しでは「行政情報」に予算の項目が無い。R2 の当初額は R3 の前年度列として画面に出る。
    code: "016101", name: "新ひだか町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算の資料は、町のサイトにも国立国会図書館の保存（WARP）にも見つからない（予算の公表の記事は令和3年度から）。",
    url: "https://www.shinhidaka-hokkaido.jp/hotnews/detail/00003876.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-145",
  },
  // ---- 第127巡ここまで ----
  // ==== 第135巡（2026-12-03・docs §13-153）====
  {
    // 平群町（293423）R6・R5。「当初予算案の概要」R6（attachment/9089.pdf）・R5（7278.pdf）は 200dpi の白黒スキャン（CCITT）で、pdftotext の出力は 47・40 バイト。
    //   Wayback は4つの URL とも捕捉0件。同じ一覧の R8・R7・R4〜R2 はテキスト層があり収録済み。
    code: "293423", name: "平群町", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["scanned-image"],
    reason: "当初予算案の概要が紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.town.heguri.nara.jp/soshiki/5/1834.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  {
    // 北中城村（473278）R7。公開されている予算書（R7toushoyosan.pdf）は第1条の総額が 9,483,000 千円なのに、第1表・事項別明細書の合計が 9,482,856
    //   （繰入金・予備費が 144 千円ずつ少ない）。R7 補正第1号の既定額・R7 の説明概要の款別予算一覧表・R8 の予算書の前年度列はどれも 9,483,000。
    //   説明概要の款別予算一覧表は歳入・歳出が左右に並び前年度（R6）の列が先に来る様式で、既存の読み方に乗るかは試していない。
    code: "473278", name: "北中城村", dataset: "budget", fiscalYears: ["R7"],
    categories: ["format-mismatch"],
    reason: "公開されている当初予算書の事項別明細書の合計が、同じ予算書の第1条の総額（議決額）と144千円食い違う。",
    url: "https://www.vill.kitanakagusuku.lg.jp/sonsei/zaisei/456.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  {
    // 北中城村（473278）R3。予算書（r3tousho.pdf・10.9MB）は複合機（Canon iR-ADV C5560）のスキャンで、OCR の文字層が化ける
    //   （「歳入合計」が「本 計」、3,400 が 8,400 など）。try-parse は「歳入合計 行が見つかりません」で throw。
    code: "473278", name: "北中城村", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image", "broken-text-layer"],
    reason: "当初予算書が紙をスキャンした画像で、読み取りの文字が化けていて金額と合計行が読めない。",
    url: "https://www.vill.kitanakagusuku.lg.jp/sonsei/zaisei/456.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  {
    // 豊能町（273210）。予算の年度ページ（R8〜H24）の一般会計予算書「諸表・歳入」は7年度とも複合機のスキャン（Apeos・Canon）で、pdftotext で0字。
    //   事項別明細書の総括（前年度列あり）は画像としてはある。当初予算説明資料もスキャンで0字。財政事情の公表は予算現額（繰越を含む）だけで前年度比較が無い。
    //   広報とよの5月号の円グラフは款をまとめて「その他」にしている。R6・R4・R2 は議会修正があり、R6 の予算書は原案に手書きの見え消し訂正が入った版、R4・R2 の予算書は原案で修正は別紙（スキャン）。
    code: "273210", name: "豊能町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "当初予算書が全年度、紙をスキャンした画像で、文字の情報が入っていない。財政事情の公表と広報は款別の当初額と前年度額がそろわない。",
    url: "https://www.town.toyono.osaka.jp/gyousei/zaiseijoukyou/yosan/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  {
    // 阿久根市（462063）R8・R7・R6・R3・R2。予算書は議会の各回ページ（第1回定例会の議案書）にあるが、総括表のページは文字を図形に変換した状態
    //   （画像0枚・取り出せるのはページ番号だけ）。「当初予算の概要」（R4〜R8）は百万円・小数1桁で、歳入は「その他交付金」に款をまとめている。
    //   財政事情（11月版）R4〜R8 は款別の当初予算額があるが前年度列が無い（郡上と同じ型）。
    code: "462063", name: "阿久根市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R3", "R2"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "当初予算書の総括表のページは文字を図形に変換して作られていて、文字として取り出せない。当初予算の概要は百万円単位で、歳入の款をまとめた表になっている。",
    url: "https://www.city.akune.lg.jp/shiseijoho/zaisei/1517.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  {
    // 阿久根市（462063）R5・R4。予算書（0501t_giansho06.pdf・0401t_giansho11.pdf）は全ページ CCITT のスキャンで、文字のあるページが0。
    code: "462063", name: "阿久根市", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "当初予算書が紙をスキャンした画像で、文字の情報が入っていない。当初予算の概要は百万円単位で、歳入の款をまとめた表になっている。",
    url: "https://www.city.akune.lg.jp/shiseijoho/gikai/shigikaiteireikai_rinjikai/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  {
    // みやこ町（406252）。財政情報のページは健全化判断比率・地方消費税交付金の使途・財務書類・財政状況資料集だけで、予算の項目が無い。
    //   Wayback の CDX（town.miyako.lg.jp）にも予算書の URL は現れない。広報みやこ5月号の当初予算の概要は、歳出が款ごとの町民1人あたりの円、
    //   歳入が万円に丸めた額と構成比だけで、款ごとの前年度額が無い。
    code: "406252", name: "みやこ町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・款別の予算表がウェブに掲載されていない。広報の当初予算の概要は歳出が町民1人あたりの額だけで、款ごとの前年度額が無い。",
    url: "https://www.town.miyako.lg.jp/genre/0010/0051/0011.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  {
    // 永平寺町（183229）。サイトマップ・財政課の所属ページ（財政状況資料集・執行状況・財務書類など）・町議会のサイトに予算書・予算説明書が無い。
    //   広報永平寺4月号の予算の記事は「歳入（財源別）」「歳出（性質別）」の万円単位の図だけで、目的別の款別表と前年度列が無い（R8〜R5 を確認）。
    //   Wayback の CDX は調査時点で応答せず、WARP は未確認。
    code: "183229", name: "永平寺町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・款別の予算表が町の公式サイトと町議会のサイトに掲載されていない。広報の予算の記事は財源別と性質別の図だけで、款別の表と前年度の額が無い。",
    url: "https://www.town.eiheiji.lg.jp/dept/1000/000053/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-153",
  },
  // ==== 第126巡（2026-12-03・docs §13-144）====
  {
    // 三股町（453412）。財政のカテゴリ（/categories/index/zaisei）は財政状況の公表・財務書類などだけで、予算書・予算の概要が無い。
    //   Wayback の CDX（upload/file/* 4,878件・旧サイト uploads/kfm/ を含む）にも予算書の URL は一度も現れない。
    //   財政状況の公表は年度途中・最終の補正後で前年度列が無く款もまとめてある。広報みまた4月号は財源別と性質別だけ（目的別＝款別が無い）。
    code: "453412", name: "三股町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・予算の概要がウェブに掲載されていない。広報の予算の記事は財源別と性質別だけで、款別の表と前年度の額が無い。",
    url: "https://www.town.mimata.lg.jp/categories/index/zaisei",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-144",
  },
  {
    // 西海市（422126）R2。「令和２年度 当初予算の概要」R2tousho.pdf は全ページ CCITT の画像（ApeosPort で作成）で、pdftotext の出力は 23 バイト。
    code: "422126", name: "西海市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "当初予算の概要が紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.saikai.nagasaki.jp/shisei/shinoseisaku/3/8/2469.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-144",
  },
  {
    // 国東市（442143）R4・R3・R2。財政課の年度ページは R5（zaiseiyosan.html）からで、zaiseiyosan04/03/02.html は 404。
    //   WARP の財政課の一覧（2020-06〜2023-06 の捕捉）にも予算のページが無い。Wayback・広報くにさき・議会の議案は未確認。
    code: "442143", name: "国東市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書がウェブに掲載されていない（財政課の予算のページは令和5年度から）。",
    url: "https://www.city.kunisaki.oita.jp/soshiki/zaisei/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-144",
  },
  {
    // 上天草市（432121）R4。予算書（/dl?q=…・6.4MB）は CCITT の 300dpi スキャンで文字層が無い。財政事情の歳入表は財源区分別で款別でない（荒尾と同じ型）。
    code: "432121", name: "上天草市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "当初予算書が紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.kamiamakusa.kumamoto.jp/q/aview/33/13970.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-144",
  },
  {
    // 上天草市（432121）R2。「予算について」の年度一覧は R3 から。WARP の 2021-06 の捕捉も R3 だけ、2020-06 の一覧に予算書のページ自体が無い。
    code: "432121", name: "上天草市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書がウェブに掲載されていない。財政事情の公表の歳入は財源の区分別で、款別になっていない。",
    url: "https://www.city.kamiamakusa.kumamoto.jp/q/aview/33/13970.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-144",
  },
  {
    // 嬉野市（412091）R8。予算書（/var/rev0/0052/0796/12649104111.pdf・38.9MB・398頁）はフォント0のスキャン。
    //   財政状況の公表（R8.11）の「令和８年度 嬉野市予算の状況」に款別の当初予算額はあるが前年度の列が無い。
    code: "412091", name: "嬉野市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["scanned-image"],
    reason: "当初予算書が紙をスキャンした画像で、文字の情報が入っていない。財政状況の公表の款別の表には前年度の額が無い。",
    url: "https://www.city.ureshino.lg.jp/shisei/zaisei/_21076.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-144",
  },
  // ==== 第136巡（2026-12-03・docs §13-154）====
  {
    // 吉見町（113476）R7・R4・R3・R2。R7 の予算書は全214ページが JPEG 画像、R4（KONICA MINOLTA）・R3（Canon iR-ADV）・R2 は複合機のスキャン。
    code: "113476", name: "吉見町", dataset: "budget", fiscalYears: ["R7", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "当初予算書は掲載されているが、ページ全体が画像（令和4年度以前は紙を読み取った画像）で、文字の情報が入っていない。",
    url: "https://www.town.yoshimi.saitama.jp/soshiki/jichi_zaisei/15/yosan/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 吉見町（113476）R6。予算書（R6ippann.pdf）の総括の表は文字が図形として描かれ（画像は0枚）、取れるのはノンブルだけ。ほかのページは ToUnicode が無く化ける。
    code: "113476", name: "吉見町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason: "当初予算書の款別の表（歳入歳出予算事項別明細書の総括）は掲載されているが、文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.town.yoshimi.saitama.jp/soshiki/jichi_zaisei/15/yosan/3941.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 多久市（412040）R3。予算書（16997.pdf・2021年の旧版 11265.pdf も）は全380ページの文字が図形で、画像も0枚。予算構成比（11266）の歳出は性質別だけ。
    code: "412040", name: "多久市", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer"],
    reason: "当初予算書は掲載されているが、文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.city.taku.lg.jp/soshiki/18/26816.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 基山町（413411）R4。予算説明書（3_3861_14768）・予算書（3_3861_14767）はスキャン画像。しかも当初予算は議会で修正可決されており（議案第１３号の修正案）、説明書は修正前の原案。
    //   修正後の款別の額は年度記事 kiji0033887 の HTML 表にある（R5 の前年度列と一致）が、HTML 表を読むパーサが無い。
    code: "413411", name: "基山町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "当初予算書・予算説明書は紙を読み取った画像で、文字の情報が入っていない。また、当初予算は議会で修正可決されたが、掲載されている説明書は修正前の原案。",
    url: "https://www.town.kiyama.lg.jp/kiji0033861/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 七ヶ浜町（044041）R5・R4。R5 は予算書・予算提案理由ともスキャン（CCITT 300dpi）、R4 は「2.各種会計予算参考資料.pdf」（Apeos でスキャン）しか見つからない。
    code: "044041", name: "七ケ浜町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image"],
    reason: "当初予算書（R4 は予算参考資料）は掲載されているが、紙を読み取った画像で、文字の情報が入っていない。",
    url: "https://www.shichigahama.com/benricho/joho/admin4-040-11820.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 七ヶ浜町（044041）R3・R2。予算書の掲載ページは R5 からで、Web 検索でも見つからない。WARP の最初の捕捉は 2025-10。
    code: "044041", name: "七ケ浜町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書・予算の概要がウェブに見つからない（予算書の掲載は令和5年度から）。",
    url: "https://www.shichigahama.com/benricho/joho/admin4-040-11820.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 大井町（143626）R8。一般会計予算は町議会で修正可決（総務費 1,244,584→1,224,584・予備費 28,984→48,984 千円・総額不変）。
    //   概要・予算書とも修正前の原案のまま。修正案 PDF（/uploaded/attachment/18729.pdf）は2款の差し替えを書いた文書で款別の表ではない。
    code: "143626", name: "大井町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason: "当初予算は町議会で修正可決されたが、掲載されている予算の概要・予算書は修正前の原案で、修正後の款別の表が無い。",
    url: "https://www.town.oi.kanagawa.jp/soshiki/4/yosan-gaiyou.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 志賀町（石川・173843）R8〜R2。町サイトの「予算・決算」は「現在、掲載されている情報はありません。」。予算書・予算の概要は旧サイト（Wayback の CDX 44,032 URL）にも無い。
    //   広報しか（毎年4月号）の予算特集は款別の当年度額と構成比の円グラフで、小さい款は「その他」にまとめ、前年度の款別額が無い。
    code: "173843", name: "志賀町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・予算の概要はウェブに掲載されていない。広報の予算特集は款別の円グラフで、一部の款を「その他」にまとめており、前年度の款別の額が無い。",
    url: "https://www.town.shika.lg.jp/life/7/24/94/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 美幌町（015431）R7。予算書（7944.pdf）の第1表・総括のページは文字が図形で、画像も0枚（p.21 を画像にして総括表であることは確認）。単独の「予算説明資料」（7731.pdf）はスキャン。
    code: "015431", name: "美幌町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "当初予算書の款別の表（歳入歳出予算事項別明細書の総括）は掲載されているが、文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.town.bihoro.hokkaido.jp/page/1458.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 美幌町（015431）R6・R5。予算書（2426.pdf・2433.pdf）の明細書の部分は画像。R6 の予算説明資料（2428.pdf）は性質別・節別・事業別で款別の前年度比較が無く、R5 の説明資料は掲載されていない（WARP の 2023-04・2023-07 にも無い）。
    code: "015431", name: "美幌町", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "当初予算書の款別の表は画像で、文字の情報が入っていない。予算説明資料は、款別の前年度との比較表が無い（令和5年度は掲載されていない）。",
    url: "https://www.town.bihoro.hokkaido.jp/page/1458.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // 美幌町（015431）R2。旧サイトの予算説明資料（R2bihorotownshiryou2.pdf・Wayback）は、款「国有提供施設等所在／市町村助成交付金」の名前2行のあとに金額だけの行があり、
    //   パーサがその 326 を款番号として読んで歳入の Σ が割れる（ゲートで止まる）。既存オプション（textSource raw・kanNameContinues・amountsAboveName）では読めない。予算書の明細書は画像。
    code: "015431", name: "美幌町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "予算説明資料の款別の表は健全だが、一部の款の名前と金額が別の行に分かれて印字されていて、こちらの抽出処理がこの並びに対応していない。",
    url: "https://web.archive.org/web/20210921075859/http://www.town.bihoro.hokkaido.jp/docs/2012113000011/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  // 御嵩町（215210）。発行元の PDF は自動取得を 403 で拒むので、2026-12-03 のユーザー判断で Wayback の写しを取得元にした（回避はしない）。
  {
    // R7: 「当初予算の公表」に予算書のリンクが無い（「※予算成立後に公表」のまま）。発表資料（07680a0b….pdf）の Wayback の写し（20260207130325）は 5MiB で切れていて開けない。
    code: "215210", name: "御嵩町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["no-material"],
    reason: "当初予算書が掲載されていない。当初予算案の発表資料は、発行元が自動取得を断っていて、ウェブ魚拓の写しは途中で切れている。",
    url: "https://web.archive.org/web/20260718024034/https://www.town.mitake.lg.jp/portal/town/finance/post0009547/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  {
    // R6: 予算書（4997ab12….pdf・20260207130517）と発表資料（4191e1fd….pdf・20260207140439）の Wayback の写しは、どちらも 5MiB で切れていて開けない。
    code: "215210", name: "御嵩町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["no-material"],
    reason: "当初予算書は発行元に掲載されているが、発行元が自動取得を断っていて、ウェブ魚拓の写しは予算書・発表資料とも途中で切れている。",
    url: "https://web.archive.org/web/20260718024034/https://www.town.mitake.lg.jp/portal/town/finance/post0009547/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-154",
  },
  // ---- 第136巡ここまで ----
  // ==== 第123巡（2026-12-03・docs §13-141）====
  {
    // 邑楽町（105252）R4〜R2。現行の予算ページは「予算カード」（R4yosancard.pdf・R3yosancard.pdf・R02yosanca-do.pdf）だけで、款別の予算額・伸率・構成比はあるが前年度額の列が無い。
    //   Wayback の CDX（/s004/*・PDF）にも R4 以前の当初予算書は無い（予算カードと財務書類だけ）。
    code: "105252", name: "邑楽町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "当初予算の資料が「予算カード」だけで、款別の前年度の予算額の列が無い（伸び率だけ）。予算書は町のウェブサイトにも Internet Archive（Wayback Machine）の保存にも見当たらない（国立国会図書館の保存は未確認）。",
    url: "https://www.town.ora.gunma.jp/s004/060/070/030/2017-0306-yosan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  {
    // 野木町（093645）R5〜R3。当初予算書・予算書附属資料とも DocuWorks／eDocument の出力で、フォントも画像も無く字がベクタ図形（R5 予算書は 440ページすべて0字）。
    //   R3 の附属資料は歳入の p.6 だけ文字があり、歳出の p.7 には無い。
    code: "093645", name: "野木町", dataset: "budget", fiscalYears: ["R5", "R4", "R3"],
    categories: ["broken-text-layer"],
    reason: "予算書も予算書附属資料も、文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.town.nogi.lg.jp/cyousei/zaisei/page001351.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  {
    // 境町（茨城県・085464）R8・R6。一般会計予算書（1775644724_doc_20_0.pdf・1711593703_doc_20_0.pdf）は全ページが ABBYY 等のスキャン画像でテキスト層が無い。予算概要などほかの資料は無い。
    code: "085464", name: "境町", dataset: "budget", fiscalYears: ["R8", "R6"],
    categories: ["scanned-image"],
    reason: "予算書が紙をスキャンした画像で、文字の情報が入っていない。予算の概要などほかの資料はウェブに無い。",
    url: "https://www.town.ibaraki-sakai.lg.jp/page/page000673.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  {
    // 境町（茨城県・085464）R2。現行の URL（1585623565_doc_18_0.pdf）は 404、WARP（2021-04-05）の写しはスキャン画像（ilovepdf・テキスト層なし）。
    code: "085464", name: "境町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算書は町のサイトから消えていて、国立国会図書館の保存に残る写しは紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://warp.ndl.go.jp/20210406/20210405142501/https://www.town.ibaraki-sakai.lg.jp/page/page000673.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  {
    // 加茂市（152099）R4・R3。全会計を1冊にした当初予算書（R4当初予算書.pdf など・約430ページ）は Illustrator に貼ったグレースケールの画像で、テキスト層は仕切りとノンブルだけ。
    //   当初予算の概要も R4 は文字なし、R3 は DocuCentre のスキャン。
    code: "152099", name: "加茂市", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["scanned-image"],
    reason: "予算書も予算の概要も紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.kamo.niigata.jp/docs/33560.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  {
    // 加茂市（152099）R2。予算書は R4・R3 と同じくスキャン画像。概要は文字があるが、歳入が「譲与税」「各種交付金」にまとめた自主財源／依存財源の並びで款単位でない。
    code: "152099", name: "加茂市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "予算書は紙をスキャンした画像で、文字の情報が入っていない。予算の概要は文字が読めるが、歳入がいくつかの款をまとめた区分で載っていて、款別の表にならない。",
    url: "https://www.city.kamo.niigata.jp/docs/33560.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  {
    // 湯河原町（143847）R6。当初予算書（21767_28474_misc.pdf）しか無く、ToUnicode が欠けて数字・漢字が化ける。decodeGarble の文字マップに無い「ⓒ」（構成百分比の「百」の位置）で throw し、
    //   さらに見開き（revenueSpread）の経路が復号を通らない。記者発表資料は R7 以降しか見つからない。歳出は復号で12款が取れ、歳入も手元の復号では R5 当初・R7 の前年度列と全款一致する。
    code: "143847", name: "湯河原町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "予算書の文字の情報が化けていて（文字の対応表が欠けている）、こちらの抽出処理の復号がこの資料の化け方と表の形にまだ対応していない。",
    url: "https://www.town.yugawara.kanagawa.jp/soshiki/11/21767.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  {
    // 湯河原町（143847）R3・R2。万円の HTML（R3 /soshiki/11/1463.html 歳入・1460.html 歳出、R2 は WARP の旧サイト zaimu40.html・zaimu12.html）だけ。
    //   新 CMS（2022年〜）より前は予算書の PDF を載せていなかったとみられる。R3 の歳入は自主財源・依存財源の順に並べ替えてある。
    code: "143847", name: "湯河原町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch"],
    reason: "当初予算はウェブページに万円単位で丸めた表があるだけで、千円単位の款別の表（予算書）がウェブにも保存サービスにも見当たらない。",
    url: "https://www.town.yugawara.kanagawa.jp/soshiki/11/1463.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-141",
  },
  // ---- 第123巡ここまで ----
  // ==== 第121巡（2026-12-03・docs §13-139）====
  {
    // いちき串木野市（462195）R3・R2。「当初予算の概要」r3tousyo.pdf・2020tousyoyosan.pdf はキヤノン複合機（Canon iR-ADV 6560）のスキャンでフォント0。予算書はウェブに無い。
    code: "462195", name: "いちき串木野市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason: "当初予算の概要が紙をスキャンした画像で、文字の情報が入っていない。予算書はウェブに掲載されていない。",
    url: "https://www.city.ichikikushikino.lg.jp/zaisei1/shise/yosan/yosan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-139",
  },
  {
    // 日出町（443417）R6。予算書 R6-4ippan.pdf（Producer「Microsoft: Print To PDF」）はフォント0・画像0で文字が図形。概要 R6-4gaiyou.pdf も款別の比較表（p.12〜13）は文字なし。
    code: "443417", name: "日出町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason: "予算書も当初予算の概要も、款別の表のページの文字が図形として書き出されていて、文字の情報が入っていない。",
    url: "https://www.town.hiji.lg.jp/gyoseijoho/zaisei/yosan/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-139",
  },
  {
    // 対馬市（422096）R7。議会の議案ページの予算書 R7-1T-G14.pdf（15.6MB）はフォント0でテキスト層が無い。Wayback に同じ URL のテキスト版は無い。
    code: "422096", name: "対馬市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["scanned-image"],
    reason: "予算書が画像だけの PDF で、文字の情報が入っていない。財政課の当初予算の資料は円グラフで、前年度の額が無い。",
    url: "https://www.city.tsushima.nagasaki.jp/gyousei/soshiki/gikaijimukyoku/gikai/gian-shingikekka/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-139",
  },
  {
    // 対馬市（422096）R3・R2。議会の「議案及び審議結果」の令和2・3年は審議結果の PDF だけで予算書が無い。財政課の「対馬市のしごと」は画像だけで款別の前年度比較も無い。Wayback の CDX（group/2）にも無い。議会の一覧ページの WARP の捕捉は 2026-06 以降だけ（現行と同じ）で、旧サイトの URL での捕捉は未確認（次に対馬を触る巡で当てる）。
    code: "422096", name: "対馬市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書がウェブに掲載されていない（議会のページは審議結果だけ）。",
    url: "https://www.city.tsushima.nagasaki.jp/gyousei/soshiki/gikaijimukyoku/gikai/gian-shingikekka/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-139",
  },
  {
    // 水巻町（403822）R5・R4。予算ページは最新年度だけを載せ、WARP の捕捉（R5＝2023-06 の R4ippannkaikei.pdf・R4＝2022-06 の同名）しか無い。
    //   R5 は ToUnicode が Latin-1 帯へ写り、別々の字が同じ字に潰れる（decodeGarble でも throw）。R4 は ToUnicode CMap に 0〜9 のエントリが無く、金額・款番号が全部消える。
    code: "403822", name: "水巻町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["broken-text-layer"],
    reason: "当初予算の資料（A4 1枚）は残っているが、文字の情報が壊れている（令和5年度は款名の漢字が別の字に化け、令和4年度は数字が抜け落ちている）。予算書はウェブに無い。",
    url: "https://www.town.mizumaki.lg.jp/s021/gyosei/070/020/20210526152510.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-139",
  },
  {
    // 水巻町（403822）R2。旧 CMS の HTML の表（WARP 2020-09 の /gyosei/kaikei/kik_01a.html）だけで PDF は無い。款別の当年度・前年度は揃っていて、R3 の前年度列と全款一致する。
    code: "403822", name: "水巻町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "当初予算の款別の表はウェブページ（HTML）の表として載っていて原典は健全だが、こちらの抽出処理が HTML の表に対応していない。",
    url: "https://warp.ndl.go.jp/20200912/20200911195954/https://www.town.mizumaki.lg.jp/gyosei/kaikei/kik_01a.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-139",
  },
  // ==== 第118巡（2026-12-03・docs §13-136）====
  {
    // 大和町（宮城・044211）R8〜R4。財務係・行財政のページに予算書・予算の概要が無く、広報たいわ4月号の図解だけ。R3 は議会要覧で収録済み。
    code: "044211", name: "大和町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason: "町のウェブサイトに予算書や予算の概要が無く、広報誌の図解だけが載っている。図解は歳入を10区分に束ね、歳出に前年度の額が無く、金額を万円に丸めているので、款別の前年度比較にならない。",
    url: "https://www.town.taiwa.miyagi.jp/soshiki/zeisei/zaimu/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 北秋田市（052132）R5。事項別明細書（296ページ）も予算書も文字が輪郭化され、テキストは目次の1ページだけ。
    code: "052132", name: "北秋田市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "予算書と事項別明細書の文字が図形に変換されていて、目次の1ページ以外は文字の情報が入っていない。",
    url: "https://www.city.kitaakita.akita.jp/archive/p15910",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 北秋田市（052132）R2。予算書・事項別明細書のページ（p15910）は R3 から。Wayback の同じディレクトリにも R2 は無い。
    code: "052132", name: "北秋田市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・事項別明細書が、市のウェブサイトにも Internet Archive の保存記録にも見当たらない（国立国会図書館の WARP は未確認）。",
    url: "https://www.city.kitaakita.akita.jp/archive/p15910",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 上山市（062073）R6・R5・R3・R2。予算書の掲載が無く、1枚ものの款別集計表の歳入で款1 市税の前年度・増減が次の行に落ち、市税の行が丸ごと抜ける（Σ は市税の額だけ割れる）。R4 は同じ様式で1行に収まっていて収録済み。
    code: "062073", name: "上山市", dataset: "budget", fiscalYears: ["R6", "R5", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別集計表は原典としては健全だが、市税の行だけ金額が2行に分かれて印字されていて、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://www.city.kaminoyama.yamagata.jp/soshiki/4/km201300445.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 七飯町（013374）R8。予算書（R8_100_ippan.pdf）は議会修正前の原案（12,940,000）。修正可決後（12,862,307）の款別は補正第1号の補正前の額（前年度列なし）と、スキャン画像の概要にしか無い。
    code: "013374", name: "七飯町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "当初予算は議会で修正して可決されたが、ウェブにある予算書は修正前の原案で、修正後の款別は前年度の額の無い補正予算の資料と、紙をスキャンした概要にしか無い。",
    url: "https://www.town.nanae.hokkaido.jp/hotnews/detail/00017563.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 七飯町（013374）R4。骨格予算の年度。予算の概要は「政策予算」（肉付け後）の数字だけで、骨格の当初の款別をテキストで持つ資料が無い。
    code: "013374", name: "七飯町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason: "この年度の当初予算は骨格予算で、ウェブにある予算の概要は政策的な予算を加えた後の数字だけを載せている。当初予算そのものの款別の額が文字の情報として見当たらない。",
    url: "https://www.town.nanae.hokkaido.jp/hotnews/detail/00000617.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 矢巾町（033227）R5。予算書・当初予算に関する説明書・広報の概要とも文字が輪郭化（フォント0・テキスト0字）。Wayback の予算書は途中で切れている。
    code: "033227", name: "矢巾町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "予算書・当初予算に関する説明書・広報の概要のどれも、文字が図形に変換されていて文字の情報が入っていない。",
    url: "https://www.town.yahaba.iwate.jp/soshiki/kikaku/chousei/2016020800498/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 松伏町（114651）R8・R7・R6・R4・R3・R2。予算書の本体はスキャン画像（R5 だけテキストあり＝収録済み）。当初予算概要はテキストがあるが、款と項が同じ表で項名の折り返しが次の款名に付き、歳入の款名が6〜7款ずつ壊れたまま Σ差0 で通る。
    code: "114651", name: "松伏町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["scanned-image", "parser-unsupported"],
    reason: "予算書は紙をスキャンした画像で、文字の情報が入っていない。当初予算概要には文字があるが、款と項を同じ表に並べる様式で、項名の折り返しが次の款名にくっつき、こちらの読み取りの仕組みでは歳入の款名を正しく取れない。",
    url: "https://www.town.matsubushi.lg.jp/category/6-4-1-1-0-0-0-0-0-0.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 二宮町（143421）R7。予算書の総括の数字のフォントに ToUnicode が無く、ASCII が +0x1F ずれて化ける（P=1・O=0・K=,）。代わりの「予算の概要」は見開き型で revenueSpread が行数不一致で止まる。
    code: "143421", name: "二宮町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "予算書は数字の文字情報が化けていて読めない。予算の概要は原典としては健全だが、款名と金額が見開きの別ページに分かれた表で、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://www.town.ninomiya.kanagawa.jp/0000000367.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  {
    // 二宮町（143421）R6〜R2。予算書の掲載が無く（「令和7年度以前分」は R7 だけ）、「予算の概要」の見開き型は revenueSpread が行数不一致で止まる。
    code: "143421", name: "二宮町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算書の掲載が無く、予算の概要は原典としては健全だが、款名と金額が見開きの別ページに分かれた表で、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://www.town.ninomiya.kanagawa.jp/0000000367.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-136",
  },
  // ---- 第119巡（2026-12-03） ----
  {
    // 潮来市（082236）R6。R8・R7・R5・R3 は予算書の総括で収録済み。R6 は予算書が分割 PDF で、1-2 のファイル（1711004325_doc_200_0.pdf）は
    //   債務負担行為の重複・説明書の扉・歳出総括（印字12）だけ。歳入総括（印字11）はどのファイルにも無い（WARP 2024-04-12 の写しも同じ sha256）。
    code: "082236", name: "潮来市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["no-material"],
    reason: "市のウェブサイトに掲載された予算書のファイルから、歳入の総括のページが抜けている（国立国会図書館の保存も同じファイル）。",
    url: "https://www.city.itako.lg.jp/shisei/gyousei-zaisei/yosan/page007523.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 潮来市（082236）R4。総括の PDF（1647501255_doc_200_0.pdf）は pdftotext でページ番号しか出ない（文字がアウトライン化。画像に描くと表は見える）。
    code: "082236", name: "潮来市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer"],
    reason: "予算書の総括の文字が図形として描かれていて、文字の情報が入っていない。",
    url: "https://www.city.itako.lg.jp/shisei/gyousei-zaisei/yosan/page006346.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 潮来市（082236）R2。総括の PDF（1584332162_doc_200_0.pdf）は MS-Mincho Identity-H で ToUnicode が無い。decodeGarble で p.1 は戻るが、
    //   歳入 p.2 は数字が行をまたいで割れていて「文字マップ外の化け字（U+99）」で throw する。
    code: "082236", name: "潮来市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer"],
    reason: "予算書の総括の文字が化けていて（文字の対応表が入っていない）、歳入のページは数字を正しく戻せない。",
    url: "https://www.city.itako.lg.jp/shisei/gyousei-zaisei/yosan/page004984.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 高萩市（082147）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書・概要・一覧表・補足資料はすべて複合機のスキャン（DocuCentre-VI C6671）で、
    //   予算書（1583990884_doc_9_1.pdf）は 177 ページで pdftotext が 177 文字。
    code: "082147", name: "高萩市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算書も予算の概要も紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.takahagi.ibaraki.jp/gyousei/zaisei/page001564.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 胎内市（152277）R6・R5・R3・R2。R8・R7・R4 は当初予算資料で収録済み。同じ「目的別分類表」の様式だが、pdftotext -layout で歳出の款名の字順が入れ替わる
    //   （`支諸出金`・`害災復旧費`）まま Σ差0 で通る。-raw では正しく読めるが samePage の分割で合計行が拾えず throw する。予算書はスキャン画像で代わりにならない。
    code: "152277", name: "胎内市", dataset: "budget", fiscalYears: ["R6", "R5", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "当初予算資料は原典としては健全だが、こちらの読み取りでは歳出の款の名前の文字の順番が入れ替わってしまい、正しく読める方法ではまだ表を切り分けられない。",
    url: "https://www.city.tainai.niigata.jp/gyose/zaise/yosankessan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 小矢部市（162094）R7。R8・R6〜R2 は「予算の概要」で収録済み。R7（年度ページ 1006975）の概要・予算書・予算概要説明書・記者発表資料は
    //   すべて Microsoft Print To PDF で作られた画像（テキスト層なし。予算概要説明書の款別は図だけ）。
    code: "162094", name: "小矢部市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["scanned-image"],
    reason: "市のウェブサイトに載っている予算の概要・予算書・説明資料のどれもが画像として作られた PDF で、文字の情報が入っていない（国立国会図書館の保存に別の版があるかは確かめていない）。",
    url: "https://www.city.oyabe.toyama.jp/shiseijyouhou/1001787/1001798/1006975.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 伊豆市（222224）R2。R8〜R3 は当初予算資料で収録済み。R2（01020201_pdf_202032_rad3B00D.pdf）は同じ様式だが、廃止款「自動車取得税交付金」の行が
    //   款番号欄 `-`・款名が金額行の上下に割れる形で、既存パーサが拾えず前年度 Σ が −35,000 ずれる（dashAsZero・abolishedKanNames でも届かない）。
    code: "222224", name: "伊豆市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "当初予算資料は原典としては健全だが、廃止された款の行の書き方（款の名前が金額の行の上下に分かれる）を、こちらの読み取りの仕組みがまだ扱えない。",
    url: "https://www.city.izu.shizuoka.jp/soshiki/1005/6/1/3/186.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 養老町（213411）R7・R6・R5。R8・R4・R3 は予算書の総括で収録済み。R7（7.pdf）・R6（r6ippan-tousyo.pdf）・R5（r5ippan.pdf）は 1bit CCITT のスキャン（pdftotext はページ数ぶんのバイトだけ）。
    //   R5 は旧サイトの WARP の写し（R5ippan.pdf）もスキャン。
    code: "213411", name: "養老町", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["scanned-image"],
    reason: "予算書が紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.town.yoro.gifu.jp/government/administration/1002453/1002455.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // 養老町（213411）R2。旧サイトの予算書ページ（/docs/2021050700021/）は 2021-05 に作られ、WARP の最初の写し（2021-05-13）から R3 しか無い。
    code: "213411", name: "養老町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が、町のウェブサイトにも国立国会図書館の保存にも見当たらない。",
    url: "https://www.town.yoro.gifu.jp/government/administration/1002453/1002455.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  {
    // あわら市（182087）R6〜R2。R8・R7 は予算書の総括で収録済み。予算書を載せる「当初予算について」（p014611）は 2025-03 に作られ、WARP の初出は 2025-05-10。
    //   それより前の財政ページの WARP の一覧にも予算書は無い。「当初予算の概要」（R6 043.pdf〜R2 033.pdf）は万円単位の広報で、款をまとめた区分がある（千円で Σ が立たない）。
    code: "182087", name: "あわら市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が、市のウェブサイトにも国立国会図書館の保存にも見当たらない。広報用の「当初予算の概要」は万円単位で款がまとめてあり、款別の表にならない。",
    url: "https://www.city.awara.lg.jp/mokuteki/cityinfo/cityinfo0201/p000069.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-137",
  },
  // ---- 第119巡ここまで ----
  // ---- 第124巡（2026-12-03・docs/data-sources.md §13-142） ----
  {
    // 垂井町（213616）R3・R2。R8〜R4 は予算書の総括で収録済み。現行サイトの予算の一覧は R4 まで。旧サイト（/docs/2021031900013/・/docs/2020033100049/）の
    //   WARP の写し（ippannkaikei.pdf）は R3 が Canon iR-ADV の出力、R2 も画像だけで、pdftotext の出力が空。
    code: "213616", name: "垂井町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書が紙をスキャンした画像で、文字の情報が入っていない（町のウェブサイトからは消えており、国立国会図書館の保存にある写し）。",
    url: "https://www.town.tarui.lg.jp/life/6/25/106/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-142",
  },
  {
    // 王寺町（294250）R4〜R2。R8〜R6 は「予算編成概要」で収録済み。R5〜R2 の現行サイトの掲載物は広報誌「OSHIN」の特集（yosan05.pdf ほか）で、
    //   一般会計は総額と増減率、款別は万円単位の円グラフ（款の一部は「その他」）だけ。当初予算書はスキャン（R8・R7 で確認）。
    //   ⚠ R5 は載せない — Wayback の 2023-12-07 の 120.html に R5 の編成概要がリンクされているかを確かめられていない（理由が特定できていない）。
    code: "294250", name: "王寺町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町のウェブサイトにあるのは広報誌の特集だけで、款ごとの前年度との比較が無い（款の一部は「その他」にまとめてある）。",
    url: "https://www.town.oji.nara.jp/kakuka/somu/seisakusuishin/zaisei_jyouhou/120.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-142",
  },
  {
    // 明和町（三重県・244422）R5。R8〜R6 は予算書の総括で収録済み。R5 は旧ページ（3974.html）の WARP の写しに「令和5年度当初予算の概要」（yosanngaiyou05.pdf・4ページ）だけがあり、
    //   歳入の科目別の表（R5/R4）はあるが、歳出の款別の表が無い。
    code: "244422", name: "明和町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["format-mismatch"],
    reason: "残っている資料（当初予算の概要）に歳出の款別の表が無い。",
    url: "https://www.town.meiwa.mie.jp/gyosei_joho/gyozaisei/4196.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-142",
  },
  {
    // 明和町（三重県・244422）R4〜R2。現行の予算のページ（4196.html）は R6 から。旧ページ（3974.html）の WARP の写し（2024-11）にも R6 と R5 の概要しか無い。
    code: "244422", name: "明和町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が、町のウェブサイトにも、国立国会図書館が保存した旧ページにも見当たらない。",
    url: "https://www.town.meiwa.mie.jp/gyosei_joho/gyozaisei/4196.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-142",
  },
  // ---- 第124巡ここまで ----
  // ==== 第125巡（2026-12-03・docs §13-143）====
  {
    // 石井町（363413）。町のサイトの記事一覧（924件・2011年〜）に題名に「予算」を含む記事が0件。議会の「会議結果」も議案名の一覧だけ。
    //   当初予算の款別に近いのは「広報いしい」5月号の「石井町一般会計当初予算概要」の円グラフだけ（前年度の列なし・歳出は「議会費等」に統合・歳入は財源7区分）。
    code: "363413", name: "石井町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。款別に近いものは広報紙の円グラフの記事だけで、前年度の列が無く、歳出は議会費などがまとめられ、歳入は款ではなく財源の区分で示されている。",
    url: "https://www.town.ishii.lg.jp/docs/koho-ishii/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-143",
  },
  {
    // 三好市（徳島県・362085）。財政のページ（/shisei/zaisei/）に予算の項目が無い（Wayback の 2019-12・2022-04 の写しにも無い）。
    //   予算の資料は「市報みよし」4月号の当初予算特集（2ページ）だけで、歳出は性質別・歳入は8区分・万円単位・前年度は増減率だけ（R2〜R8 の4月号で確認）。
    code: "362085", name: "三好市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "市のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の特集は、歳出が款別でなく性質別で、歳入も8つの区分にまとめられ、金額は万円単位で前年度の額の列が無い。",
    url: "https://www.miyoshi.i-tokushima.jp/shisei/zaisei/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-143",
  },
  {
    // 香美市（392120）R6〜R2。R8・R7 は予算書の総括で収録済み。年度ページ /soshiki/6/<西暦>yosan-tosho.html は 2025・2026 だけで、2024 以前は 404。
    //   WARP の財政係のページ（2020〜2024 の各9月）にも当初予算へのリンクが無い。「当初予算」の説明資料（R6 43409 ほか）は画像だけで万円単位・前年度額なし。
    code: "392120", name: "香美市", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が、市のウェブサイトにも国立国会図書館の保存にも見当たらない（市のサイトの予算書のページは令和7年度と令和8年度の2つだけ）。",
    url: "https://www.city.kami.lg.jp/soshiki/6/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-143",
  },
  {
    // 綾川町（373877）R7〜R2。R8 は予算書の総括で収録済み（予算書の公表は R8 から）。「綾川町の財政」の R7 以前の節は「当初予算の概要」（2ページ）だけで、
    //   歳入は交付金9款を「各種交付金」に合算・歳出は性質別と款別の1人あたり額・前年度は総額の増減率だけ。
    code: "373877", name: "綾川町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "この年度の予算書が町のウェブサイトに見当たらない。代わりの「当初予算の概要」は、歳入の交付金がまとめられ、歳出は款ごとの額ではなく町民1人あたりの額で、前年度の額の列も無い。",
    url: "https://www.town.ayagawa.lg.jp/docs/2011070500015/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-143",
  },
  {
    // 美作市（332151）R5〜R2。R8〜R6 は予算書の総括で収録済み。予算書の年度ページ（6137.html）は WARP の初回収集（2024-03-05）で R6 だけ。
    //   予算概要（3732.html・R3 以前は WARP）は歳入を6区分（市税・譲与税交付金・地方交付税・国県支出金・市債・その他）に集約し、款別の表は本年度額だけ。
    code: "332151", name: "美作市", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が、市のウェブサイトにも国立国会図書館の保存にも見当たらない。代わりの「予算概要」は、歳入が6つの区分にまとめられ、款ごとの表には前年度の額の列が無い。",
    url: "https://www.city.mimasaka.lg.jp/shisei/keikaku/zaisei/3732.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-143",
  },
  {
    // 大竹市（342114）R5・R3・R2。R8〜R6 は予算書・R4 は当初予算の概要で収録済み。予算書（R5yosansyo・R3yosansyo・R2yosan）の総括表は
    //   グリフの箱が横に重なり、pdftotext が金額を桁の途中で割る（-bbox で「5,1」「3」「2,0」「35」の4語）⇒ throw。概要（R5・R3・R2 yosangaiyou）は全ページがスキャン。
    code: "342114", name: "大竹市", dataset: "budget", fiscalYears: ["R5", "R3", "R2"],
    categories: ["broken-text-layer", "scanned-image"],
    reason: "予算書の文字の情報が壊れていて、金額が桁の途中で切れて読み取れない。代わりの「当初予算の概要」は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.city.otake.hiroshima.jp/soshiki/somu/kikakuzaisei/gyomu/14/1455884602187.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-143",
  },
  // ---- 第125巡ここまで ----
  // ==== 第134巡（2026-12-03・docs §13-152）====
  {
    // 宿毛市（392081）。市の「財政」（/06/04/）は財政状況資料集・健全化判断比率・財務書類・交付金の活用事業だけで、予算書・予算の概要が無い。
    //   議会の提出議案 PDF は件名の一覧だけ。Wayback の CDX（33,172 URL）にも予算の資料は0件。広報すくも5月号の予算特集は R6〜R8 が構成比（％）だけ、
    //   R2・R3 は款をまとめた当年度額だけで前年度額は総額のみ。高知県の市町村当初予算の概要も総額と増減率だけ。
    code: "392081", name: "宿毛市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・予算の概要が市のウェブサイトに掲載されていない。広報紙の予算の記事は款ごとの構成比（または款をまとめた額）だけで、款ごとの前年度の額が無い。",
    url: "https://www.city.sukumo.kochi.jp/06/04/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  {
    // 宇多津町（373869）。「予算・財政」（/life/4/12/54/）は「財政関係資料の公表」（財務書類・財政状況資料集・地方消費税の使途）だけで、予算書・予算の概要が無い。
    //   旧サイト（Wayback 20240114）の「予算・財政」も子ページは「財政」1つだけ。WARP は館内限定公開（403）。
    //   当初予算は広報うたづ4月号の特集（R2〜R8）だけで、円グラフ（百万円・歳入は区分をまとめたもの・歳出は性質別）。款別の表も前年度の列も無い。
    code: "373869", name: "宇多津町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに当初予算の資料（予算書・予算の概要）が無い。予算が載っているのは広報紙の記事だけで、円グラフで百万円単位、歳出は性質別で款別の表が無く、前年度の額も無い。",
    url: "https://www.town.utazu.lg.jp/life/4/12/54/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  {
    // 須崎市（392065）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書（fid=17287）は全ページ画像でテキスト層が無い（pdftotext の出力0字）。
    //   当初予算概要（fid=17288）の款別表は、歳入の末尾の当年度空欄の廃止款「自動車取得税交付金 / 11,000 / 皆減」で prevAfterBreakdown が throw する。
    code: "392065", name: "須崎市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image", "parser-unsupported"],
    reason: "予算書が紙をスキャンした画像で文字の情報が無い。代わりの当初予算概要は、廃止された款の行の並びを今の読み取りの仕組みが扱えない。",
    url: "https://www.city.susaki.lg.jp/life/detail.php?hdnKey=3962",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  {
    // 広川町（福岡・405442）R8・R5。R8 は 2026-12-03 時点で予算の一覧（/chosei/zaisei/4/index.html）に年度ページが無く、R8-ippanyosan.pdf は 404。
    //   R5 の予算書（group/2/R5-1-0.pdf）は CCITT の画像だけでテキスト層が無い（作成ツールも空）。
    code: "405442", name: "広川町", dataset: "budget", fiscalYears: ["R8", "R5"],
    categories: ["no-material", "scanned-image"],
    reason: "令和8年度の予算書は町のウェブサイトにまだ掲載されていない。令和5年度の予算書は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.town.hirokawa.fukuoka.jp/chosei/zaisei/4/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  {
    // さつま町（463922）R4〜R2。R8〜R5 は予算書の総括で収録済み。
    //   R4 の予算書（r04-0tousyo.pdf）の総括ページは ToUnicode が欠けた化けで、decodeGarble の文字マップに無い漢字が多く throw する。
    //   R4 の当初予算（案）の概要（r04-0tousyogaiyou.pdf）は歳出の費目別（p.8）には前年度列があるが、歳入は自主・依存財源の区分だけで款別の前年度列が無く、代わりにならない。
    //   R3（r03-0tousyo.pdf）の総括ページは文字が図形化されていてフォントもテキストも無い。R2 の予算書（旧サイト documents/r02-0tousyo.pdf）は現行サイトで 404、Wayback に写しが無い。
    code: "463922", name: "さつま町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["broken-text-layer", "no-material"],
    reason: "令和4年度・令和3年度の予算書は款別の表の文字の情報が壊れている（文字化け・文字が図形になっている）。令和2年度の予算書は町のウェブサイトから消えている。",
    url: "https://www.satsuma-net.jp/machinosugata/zaisei/1/4380.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  {
    // 愛南町（385069）R2。R8〜R3 は予算書の総括で収録済み。R2 の年度ページ（tousyoyosan.html）・Wayback 2020-08 の版とも概要（files/2020-03.pdf）だけで、
    //   概要の歳入は自主財源・依存財源の区分で款別でない。
    code: "385069", name: "愛南町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が町のウェブサイトに掲載されていない。代わりの当初予算の概要は、歳入が財源の区分ごとで款別になっていない。",
    url: "https://www.town.ainan.ehime.jp/kurashi/chosei/yosanzaisei/yosan/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  {
    // 有田町（佐賀・414018）R2。歳入款別予算の末尾の皆減行「８自動車取得税交付金 0 / 9,000」に款番号8が振られ、「8 環境性能割交付金」と重なる。
    //   validate の款番号重複で error（岩倉 R2 と同じ型）。款番号つきの皆減行を廃止款として読む指定は kofu-yosansho に無い。
    code: "414018", name: "有田町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "歳入の表で、廃止された款と新しく設けられた款に同じ款番号が振られており、今の読み取りの仕組みでは款を区別できない。",
    url: "https://www.town.arita.lg.jp/list00896.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  {
    // 国富町（453820）R6〜R2。R8・R7 は予算書の総括で収録済み（予算書の公表は R7 から。2025-05 の財政情報の索引に予算書のページが無い）。
    //   R6 以前は「財政状況 予算と決算」（page000740）の1枚ものの「一般会計予算」だけで、款別の当年度額と構成比だけ（前年度の列が無い）。
    code: "453820", name: "国富町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が町のウェブサイトに掲載されていない。代わりの1枚ものの「一般会計予算」は款ごとの当年度の額と構成比だけで、前年度の額が無い。",
    url: "https://www.town.kunitomi.miyazaki.jp/main/administration/finance_info/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-152",
  },
  // ---- 第134巡ここまで ----
  // ==== 第129巡（2026-12-03・docs §13-147）====
  {
    // 池田町（岐阜県揖斐郡・214043）。R8・R7 は TOSHIBA の複合機、R6〜R2 は ScanSnap でスキャン。概要（R3〜R6）は性質別と主な科目だけ。
    code: "214043", name: "池田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image", "broken-text-layer"],
    reason: "一般会計予算書（事項別明細書の総括に款別の本年度・前年度がある）は複合機・ScanSnap のスキャン画像で、R8・R7・R5・R3 はテキスト層が無く、R6・R4・R2 は OCR の層が款名・合計行とも崩れている。テキスト層のある「当初予算の概要」（R3〜R6）は性質別と主な科目だけで款別の表が無い。",
    url: "https://www.town.gifu-ikeda.lg.jp/category/5-6-3-0-0-0-0-0-0-0.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-147",
  },
  {
    // 笠松町（岐阜県羽島郡・213039）。年度ページは HTML の集約8区分だけ（R8 /docs/2026030600018/ ほか）。
    code: "213039", name: "笠松町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "町の年度別の予算ページ（HTML）は一般会計の歳入・歳出をそれぞれ8つの区分にまとめていて（末尾は「その他」）、前年度の額は会計別の総額にしか無い。予算書・当初予算の議案はウェブに無く（議案の PDF は補正と条例だけ）、広報の「予算のあらまし」にも款別の表が無い。",
    url: "https://www.town.kasamatsu.gifu.jp/category/bunya/chouno_jouhou/gyousei_jouhou/yosan/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-147",
  },
  {
    // 輪島市（172049）R5。当初予算案資料（2304s.pdf）p.5・p.6 の前年度列が「当初／（6月補正後）」の3行組で throw する。
    code: "172049", name: "輪島市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["parser-unsupported"],
    reason: "当初予算案資料の款別の表が、前年度の当初の額と6月補正後の額を上下の行に分けて載せる3行組の様式で、今のパーサでは合計行を読めない（パーサの拡張待ち）。",
    url: "https://www.city.wajima.ishikawa.jp/docs/2015032500037/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-147",
  },
  {
    // 越前町（福井県丹生郡・184233）R6〜R2。予算書の掲載は R7 から（2024-09-22 の Wayback の索引にも予算書のページが無い）。
    code: "184233", name: "越前町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書がウェブに無い（年度ページは広報の見開きの円グラフだけで、前年度の額は会計別の総額だけ）。予算書の掲載は R7 から。",
    url: "https://www.town.echizen.fukui.jp/chousei/16/01/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-147",
  },
  {
    // 大野町（岐阜県揖斐郡・214035）R8。R8tousyo.pdf は DocuWorks の出力で文字がアウトライン化（Wayback 2026-05-19 の写しも同一バイト）。
    code: "214035", name: "大野町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "当初予算概要（R8tousyo.pdf）が DocuWorks の出力で文字がアウトライン化した図形になっていて、テキストが取り出せない（フォント0・pdftotext は全ページ空・Wayback の写しも同じ）。R8 の予算書はサイトに無い。",
    url: "https://www.town-ono.jp/0000000300.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-147",
  },
  {
    // 勝山市（182061）R2。旧ページ /soshiki/3/721.html（WARP 2020-08-14）は概要と主要な施策だけ。R2 の概要（16086.pdf）は文章とグラフ。
    code: "182061", name: "勝山市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算書がウェブに無い（旧ページの年度の欄は「予算の概要」と「主要な施策」だけで、概要に款別の表が無い）。",
    url: "https://www.city.katsuyama.fukui.jp/soshiki/3/16325.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-147",
  },
  {
    // 美浜町（愛知県知多郡・234460）R7〜R2。どれも WARP の写しで確認（発行元はボット判定で取れない）。
    code: "234460", name: "美浜町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image", "broken-text-layer", "parser-unsupported"],
    reason: "R7・R5・R4・R3 の予算書はテキスト層が無く（R7 は文字がアウトライン化）、R6 は歳出の総括にテキストが無い。R2 は歳入の総括が見開き2組（款1〜20 と款21〜23＋合計）で、今のパーサでは読めない。",
    url: "https://www.town.aichi-mihama.lg.jp/gyoseijoho/gyozaisei/zaisei-yosan-kessan/2/1569.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-147",
  },
  // ---- 第129巡ここまで ----
  // ==== 第128巡（2026-12-03・docs §13-146）====
  {
    // 益子町（093424）R4。R8〜R5 は予算書の総括で収録済み。R4 の予算書（page003350）は Producer pdfpdfpdf.com のスキャン画像（CCITT 600dpi）で pdftotext の出力が0文字。
    code: "093424", name: "益子町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.town.mashiko.lg.jp/page/dir003535.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 益子町（093424）R3・R2。当初予算書の一覧（dir003535）は R4〜R8 の5年度だけ。Wayback の CDX（dir003535・page000897・dir000040）は0件。WARP は未確認。
    code: "093424", name: "益子町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が町のウェブサイトに見当たらない（予算書の一覧は令和4年度から）。",
    url: "https://www.town.mashiko.lg.jp/page/dir003535.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 八千代町（茨城・085219）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書（1583137517_doc_140_0.pdf）は MS-Mincho 系の CID フォントに ToUnicode が無く、
    //   pdftotext -layout が全面文字化けで数字0件（pdffonts の uni=no）。年度ページ（page004587）のリンク先はこの1本だけ。
    code: "085219", name: "八千代町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は文字の情報が壊れていて、金額を1つも読み取れない。",
    url: "https://www.town.ibaraki-yachiyo.lg.jp/page/page004587.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 昭和町（山梨・193844）R2。R8〜R3 は予算書の総括で収録済み。R2 の年度ページ（/soshiki/4/1516.html）は総括表・事業概要・性質別分析表だけで、
    //   予算書も款別の表も無い（R2 の款別は R3 予算書の前年度列にしか無い）。Wayback・WARP は未確認。
    code: "193844", name: "昭和町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度のページに予算書も款別の資料も載っていない（総額の表と事業の概要、性質別の表だけ）。",
    url: "https://www.town.showa.yamanashi.jp/soshiki/4/1516.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 飯山市（202134）R4〜R2。R8〜R5 は予算書の総括で収録済み。R4 以前の予算書（R4_toushoyosansho.pdf など）は 404。
    //   「当初予算の概要」p.5 の歳出は議決の款と違う目的別13区分（労働費を商工費・教育費から切り出す。R8 は 7,673＋12,668＝20,341 で一致）で、
    //   予算書の12款と混ぜると年度の境で労働費が出たり消えたりする。
    code: "202134", name: "飯山市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が市のウェブサイトに見当たらない。代わりの「当初予算の概要」は、歳出を議決された款とは違う区分（労働費を商工費・教育費から切り出したもの）で示している。",
    url: "https://www.city.iiyama.nagano.jp/soshiki/kikakuzaisei/zaisei/zaiseijyoukyou/yosan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 滑川町（埼玉・113417）R4。R8〜R5・R3 は「一般会計予算の概要」で収録済み。R4 の予算概要（r4yosanngaiyou.pdf）・予算書・補正（第1号）はどれもスキャン（テキスト層0文字）。
    code: "113417", name: "滑川町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算の概要・予算書は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.town.namegawa.saitama.jp/choseijoho/gyozaisei/zaisei_yosan_kessan/1409.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 滑川町（埼玉・113417）R2。財政等の状況のページ（1409.html）の予算概要・予算書は R3〜R8 だけ（2021-03 ごろの CMS 移行より前の資料が無い）。
    //   Wayback の 1409.html の最古は 2024-06。WARP は 403 で未確認。
    code: "113417", name: "滑川町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算の資料が町のウェブサイトに見当たらない（掲載は令和3年度から）。",
    url: "https://www.town.namegawa.saitama.jp/choseijoho/gyozaisei/zaisei_yosan_kessan/1409.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 軽井沢町（203211）R6。R8・R7 は予算書の総括で収録済み。R6 の予算書（/uploaded/attachment/3730.pdf・311ページ）は OmniPage で作った CCITT のスキャン画像で、
    //   テキストは押印の「３１９議決」だけ。
    code: "203211", name: "軽井沢町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.town.karuizawa.lg.jp/page/2199.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  {
    // 軽井沢町（203211）R5〜R2。R5 は骨格予算で、公表は「当初予算について」の会計別の総額1枚（一般会計 155億円）だけ。R4 以前は旧サイト（Wayback 2023-05）でも
    //   「予算のあらまし」だけで予算書の掲載が無い。あらましは款別の表が無い（R5 は6月の肉付け後の額）。
    code: "203211", name: "軽井沢町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が町のウェブサイトに見当たらない。代わりの「予算のあらまし」には款ごとの表が無い。令和5年度の当初予算は会計ごとの総額だけが公表されている（あらましの令和5年度の額は6月の肉付け後のもの）。",
    url: "https://www.town.karuizawa.lg.jp/page/1961.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-146",
  },
  // ---- 第128巡ここまで ----
  // ==== 第130巡（2026-12-03・docs §13-148）====
  {
    // 多度津町（374041）。「予算・決算」のページ（/choseijoho/gyozaisei/yosan_kessan/）は財政健全化判断比率だけ。Wayback の約1.87万 URL にも当初予算の資料の形跡が無い。
    //   予算の資料は「広報たどつ」5月号の当初予算のあらまし（R2〜R8 で同じ型）だけで、万円単位・目的別は8款＋「その他」・款ごとの前年度額なし。
    code: "374041", name: "多度津町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算のあらましは万円単位で、款の一部が「その他」にまとめられ、款ごとの前年度の額が無い。",
    url: "https://www.town.tadotsu.kagawa.jp/choseijoho/gyozaisei/yosan_kessan/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-148",
  },
  {
    // 上牧町（294241）R8〜R3。「当初予算案の概要」の歳入の比較表（p.4）は財源区分の順の13行で、交付金など9款を「譲与税・交付金」の1行にまとめている
    //   （Σ差0 のまま款別でないものが通る型）。9款の内訳は同じ PDF の p.6 に別表としてあり合計は一致するが、2つの表を合わせて読む機能がパーサに無い。
    //   歳出（p.9・12款）は既存のパーサで読める。R2 は現行の一覧に無く旧 URL は 404（Wayback・WARP は未確認なので R2 は載せない）。
    code: "294241", name: "上牧町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["parser-unsupported"],
    reason: "歳入の比較表が、交付金など9つの款を「譲与税・交付金」の1行にまとめている。9つの款の内訳は同じ資料の別の表にあるが、2つの表を合わせて款ごとに読む処理がまだ無い。",
    url: "https://www.town.kanmaki.nara.jp/choseijoho/gyozaisei/2354.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-148",
  },
  {
    // 愛荘町（254258）R4・R3。R8〜R5 は当初予算概要で収録済み。R4（r4tousyoyosanngaiyou.pdf）・R3（reiwa3nendoyosangaiyo.pdf）は 400dpi の画像だけでテキスト層が無い。
    code: "254258", name: "愛荘町", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算概要は紙をスキャンした画像で、文字のデータが入っていない。",
    url: "https://www.town.aisho.shiga.jp/soshiki/keiei/4/11/yosan/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-148",
  },
  {
    // 愛荘町（254258）R2。R8〜R5 と同じ様式だが、歳入の法人事業税交付金の前年度欄が「-」（新設款）で、款行と合計行の添字を分ける指定（amountIntIndex など）と
    //   ダッシュを0と読む指定を両立できない（dashAsZero を足すと構成比の「-」も0になって当年度の添字がずれる）。
    code: "254258", name: "愛荘町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "資料は他の年度と同じ形だが、新しくできた款の前年度の欄が「-」で、こちらの抽出処理がこの欄を正しく読めない。",
    url: "https://www.town.aisho.shiga.jp/soshiki/keiei/4/11/yosan/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-148",
  },
  {
    // いの町（393860）R4〜R2。R8〜R5 は予算書の総括で収録済み。予算書の索引（/chosei/choseikeikaku/10716/）の掲載は R5 から（WARP 2023-06 の版も R5 だけ）。
    //   R4 の年度ページ（11885）は決算書だけ。財政事情の公表は R6.6 版から。広報いの 2022-04・05 号にも予算の記事は無い。
    code: "393860", name: "いの町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が、町のウェブサイトにも国立国会図書館の保存にも見当たらない（町のサイトの予算書の掲載は令和5年度から）。",
    url: "https://www.town.ino.kochi.jp/chosei/choseikeikaku/10716/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-148",
  },
  {
    // 三郷町（奈良・293431）R8・R7。R6〜R3 は予算案の概要で収録済み。R8（attachment/10646）・R7（9051・発行元から消えて Wayback 20250318 にだけある）の概要は
    //   iLovePDF の画像だけでテキスト層が無い。予算書（10645・9050）の総括は文字が二重に描かれ、歳入が見開き（款名と本年度が p.16・前年度と比較が p.17）で
    //   全角数字のため、revenueSpread でも throw する（歳出は visibleTextOnly で読める）。
    code: "293431", name: "三郷町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["scanned-image", "parser-unsupported"],
    reason: "この年度の「予算案の概要」は紙をスキャンした画像で、文字のデータが入っていない。予算書のほうは、歳入の表が左右2ページに分かれ全角の数字で書かれていて、こちらの抽出処理が読めない。",
    url: "https://www.town.sango.nara.jp/life/5/37/145/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-148",
  },
  // ---- 第130巡ここまで ----
  // ---- 第133巡（2026-12-03・docs/data-sources.md §13-151） ----
  {
    // 北方町（岐阜県・214213）R8〜R2。予算のページ（/soshiki/seisakuzaisei/1/7/3/2/）は毎年の「わかりやすい予算説明書」だけで、
    //   款の額は p.5 の積み上げ棒グラフのラベル（当年度・万円・議会費や農林水産業費などは「その他」）、前年度は構成比％だけ。議会だより5月号・広報も同じグラフ。
    //   R4〜R2 の年度ページの款別グラフは PNG 画像。岐阜県の「市町村当初予算の概要」は普通会計で一般会計と一致しない。
    code: "214213", name: "北方町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町が公開している予算の資料は住民向けの「わかりやすい予算説明書」だけで、款ごとの額はグラフの目盛りに万円単位で書かれているだけ（小さな款は「その他」にまとめられている）。款ごとの前年度の額も、款を足し合わせて確かめられる合計の行も無い。",
    url: "https://www.town.kitagata.gifu.jp/soshiki/seisakuzaisei/1/7/3/2/index.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-151",
  },
  {
    // 下田市（静岡県・222194）R8・R7。予算関係資料（/category/080601yosan/147783.html）の予算書・予算説明資料は全ページが JBIG2 スキャン＋ABBYY FineReader の OCR
    //   （「2, 797, 598」と桁が割れ、△ が A・土木費 が ±木費・款1 が ! に化ける）。市統計書は歳出こそ款別だが、歳入は性質別（款を組み替えて「その他」に集約）。
    //   R6 以前は現行サイトに無く、Wayback の写しは未確認なので載せていない。
    code: "222194", name: "下田市", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["scanned-image"],
    reason: "予算書と予算説明資料が紙をスキャンして文字を読み取らせたもので、金額が桁の途中で切れたり記号が別の字に化けたりしている。文字のきれいな市の統計書は、歳出は款ごとだが、歳入が款ごとになっていない。",
    url: "https://www.city.shimoda.shizuoka.jp/category/080601yosan/147783.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-151",
  },
  {
    // 福崎町（兵庫県・284432）R8。R7〜R2 は広報ふくさき4月号の款別比較表で収録済み。R8 の4月号（202604-2.pdf・分割版 0611.pdf）は文字が図形に変換されていて
    //   pdffonts 0・全文で79字。同じ号のテキスト版（6250/11.txt）は配当割交付金と株式等譲渡所得割交付金の前年度の額が入れ替わり、前年度の合計が 3,800 千円ずれる。
    code: "284432", name: "福崎町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "この年度の広報の予算の表は文字を図形に変換した状態で作られていて、数字を取り出せない。同じ号のテキスト版には書き写しの誤りがあり（前年度の額が2つの款で入れ替わっている）、代わりに使えない。町は予算書をウェブに載せていない。",
    url: "https://www.town.fukusaki.hyogo.jp/0000001828.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-151",
  },
  {
    // 与謝野町（京都府・264652）R7〜R3。R8 は当初予算資料・R2 は予算書の総括で収録済み。R7（154MB）・R6・R5 の予算書は款別のページの文字が図形で描かれていて
    //   テキストも画像も取れない。R4・R3 の予算書はスキャン。記者発表資料は R7・R6 が万円の円グラフ、R5・R4 がスキャン。R8 と同型の「当初予算資料」は R8 と H31 だけ。
    code: "264652", name: "与謝野町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3"],
    categories: ["broken-text-layer", "scanned-image"],
    reason: "この年度の予算書は、款ごとの表のページの文字が図形として描かれているか、紙をスキャンした画像で、数字を取り出せない。代わりの記者発表資料は万円単位の円グラフか、スキャンした画像。",
    url: "https://www.town.yosano.lg.jp/administration/financial-management/budget/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-151",
  },
  {
    // 白浜町（和歌山県・304018）R7〜R5。R8 は予算書の総括で収録済み。現行の年度ページは R8 だけで、R6 予算書（group/1/01R06ippanyosansho.pdf）・
    //   R5 予算書（ikkrwebBrowse/…/group/10/R05ippannkaikei.pdf）・R7 概要（group/7/R07tousyogaiyou.pdf）は現行サイトで 404。WARP の timemap に捕捉はあるが
    //   白浜町の写しは館内限定公開で、館外からは 403。Wayback に捕捉は無い。R7 は予算書のファイル名が分からず、WARP で捕捉を確かめられたのは概要だけ。
    code: "304018", name: "白浜町", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["no-material"],
    reason: "この年度の予算の資料は町のウェブサイトから消えている。国立国会図書館の保存で見つかった写し（令和6年度・令和5年度は予算書、令和7年度は予算の概要）は館内でしか見られない（インターネットからは開けない）。",
    url: "https://www.town.shirahama.wakayama.jp/soshiki/somu/zaisei/gyomu/zausei_joukyo/1450338309144.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-151",
  },
  {
    // 白浜町（和歌山県・304018）R4〜R2。当時の年度ページ（旧系統 /gyousei/zaisei/1452760032627.html の Wayback 2022-05・2022-11・2023-04）には
    //   「一般会計等当初予算」（R04tousyo.pdf ほか・11ページ）しか無く、文章と主な事業（万円）だけで款別の表が無い。
    code: "304018", name: "白浜町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "この年度は予算書がウェブに載っておらず、載っていた「一般会計等当初予算」は文章と主な事業の紹介だけで、款ごとの額の表が無い。",
    url: "https://www.town.shirahama.wakayama.jp/soshiki/somu/zaisei/gyomu/zausei_joukyo/1450338309144.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-151",
  },
  // ---- 第133巡ここまで ----
  // ==== 第137巡（2026-12-03・docs §13-155）====
  {
    // 門川町（454214）。財政のページ（/administration/finance/）に予算の項目が1件も無く、サイト内検索でも予算書・説明書・概要は出ない。
    //   款別に近いのは「広報かどがわ」5月号の「財政事情の公表」（R2〜R8 で同じ型）だけで、前年度との比較は主な目的別経費8款・万円単位、全款は当年度の円グラフだけ。
    code: "454214", name: "門川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の「財政事情の公表」は前年度との比較が主な8つの款だけで万円単位に丸められ、款がすべて載るのは当年度の円グラフだけ。",
    url: "https://www.town.kadogawa.lg.jp/administration/finance/",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // まんのう町（374067）。町のサイト（2024年ごろ CMS を入れ替え）に予算書・当初予算の概要が無い。旧サイトの「当初予算の概要」は H30・H27 だけ（Wayback）。
    //   款別は「広報まんのう」5月号だけで、歳出の目的別は当年度のみの円グラフ、歳入は性質別の並び（利子割・配当割を1行に統合）・億/万の表記。R6 号は文字層なし。
    code: "374067", name: "まんのう町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。款別が載っているのは広報紙の記事だけで、歳出の款別に前年度の列が無く、金額は億・万の表記に丸められている。",
    url: "https://www.town.manno.lg.jp/site/kouhonoheya/list65-78.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // みなかみ町（104493）R8。R7〜R3 は予算書の総括で収録済み。R8 は議会で修正可決（原案 15,440,000 ⇒ 15,379,500）。
    //   年度ページに載るのは原案（01_1_…ippan.pdf・Σ差0 で静かに通る）と見え消しの「修正可決反映版」（01_3_…shuuseihaneiban.pdf・前年度列が割れる）と修正案（スキャン）だけ。
    code: "104493", name: "みなかみ町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["parser-unsupported"],
    reason: "議会で修正して可決された予算で、掲載されているのは原案の予算書と、原案の数字に取消線を引いて修正後の数字を重ねた参考の予算書だけのため、修正後の額だけを取り出せない。",
    url: "https://www.town.minakami.gunma.jp/politics/07zaisei/kessan/2026-0318-0953-27.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },

  {
    // 森町（静岡・224618）R6・R5。R8・R7 は当初予算（案）概要で収録済み。R6・R5 の概要と説明書は、字がベクタの線に変換されていて文字層が無い（画像も無い）。
    code: "224618", name: "森町", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["broken-text-layer"],
    reason: "この年度の当初予算概要と予算説明書は、文字が図形の線に変換されていて、文字のデータが入っていない。",
    url: "https://www.town.morimachi.shizuoka.jp/gyosei/choseijoho/zaisei/1587.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // 森町（静岡・224618）R4〜R2。概要は複合機のスキャン画像、説明書の総括は字がベクタの線に変換されていて文字層が無い。
    code: "224618", name: "森町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image", "broken-text-layer"],
    reason: "この年度の当初予算概要は紙をスキャンした画像で、予算説明書は文字が図形の線に変換されていて、どちらにも文字のデータが入っていない。",
    url: "https://www.town.morimachi.shizuoka.jp/gyosei/choseijoho/zaisei/1587.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // 余市町（014087）R8。R7 は予算書の総括で収録済み。R8 の予算書（R8ippanntousyo.pdf）は全頁スキャン。参考資料（R8sankosiryo.pdf）p.7 の款別表は
    //   文字が90°回転して置かれ、歳入・歳出がページの上下（y 方向）に並ぶ。パーサの切り出しは x 方向だけなので分けられない。
    code: "014087", name: "余市町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["parser-unsupported", "scanned-image"],
    reason: "予算書は紙をスキャンした画像。予算参考資料の款別表は文字があるが、横向きに組まれた表で歳入と歳出が上下に並び、こちらの抽出処理が両者を分けられない。",
    url: "https://www.town.yoichi.hokkaido.jp/chousei/jouhou/zaisei/kakukaikeiyosan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // 余市町（014087）R6。予算書（R6_ippankaikei_tousyo.pdf）は全頁スキャン。当初予算概要（R6tousyoyosangaiyou.pdf）は「17億3,528」のような億・万の表記。
    code: "014087", name: "余市町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "予算書は紙をスキャンした画像。当初予算概要は文字があるが、金額が億・万の表記に丸められていて千円単位の款別の表が無い。",
    url: "https://www.town.yoichi.hokkaido.jp/chousei/jouhou/zaisei/kakukaikeiyosan.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // 余市町（014087）R5〜R2。予算書・参考資料はウェブに出ていない（WARP の各会計予算のページは 2024-07 が最初）。予算説明書・当初予算概要は億・万の表記。
    code: "014087", name: "余市町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書はウェブに掲載されていない。予算説明書は金額が億・万の表記に丸められていて千円単位の款別の表が無い。",
    url: "https://www.town.yoichi.hokkaido.jp/chousei/jouhou/zaisei/yosannituite.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // えびの市（452092）R4。R8〜R5 は予算書の総括で収録済み。R4 の予算書はウェブに出ていない（2022〜2023 年の新サイトに予算書のページ自体が無い・WARP の索引で確認）。
    //   「令和4年度わかりやすい予算書」は億・万円の図解で、款別の表も前年度の比較も無い。
    code: "452092", name: "えびの市", dataset: "budget", fiscalYears: ["R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書はウェブに掲載されていない。「わかりやすい予算書」は億・万円の図解で、款別の表と前年度との比較が無い。",
    url: "https://www.city.ebino.lg.jp/gyosei_shisei/zaisei/1784.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // えびの市（452092）R3・R2。旧サイトの「一般会計予算の状況」（1ページの PDF・WARP）だけ。歳入と歳出（目的別・性質別）が左右に並び、構成比の列が交互に入る。
    //   款名が略称（地方税・地方債など）で、目的別の側に合計行が無い。kofu-yosansho は throw する（R3 で実測）。
    code: "452092", name: "えびの市", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "この年度の資料は1ページに歳入と歳出を左右に並べた表で、款の名前が略され、歳出の目的別に合計の行が無く、こちらの抽出処理が対応していない。",
    url: "https://www.city.ebino.lg.jp/gyosei_shisei/zaisei/1784.html",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  {
    // 御船町（434418）R2。R8〜R3 は予算書の総括で収録済み（R7〜R3 は Wayback・WARP）。発行元は年度ページを最新の1年度分しか残さず、
    //   現行サイト・Wayback・WARP の財政係の一覧（2020-06・2020-09・2021-03・2022-03）のどれにも R2 の当初予算書が無い。
    code: "434418", name: "御船町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書は、町のウェブサイトにも、インターネットアーカイブ・国立国会図書館の保存にも見当たらない（町は最新の1年度分だけを掲載している）。",
    url: "https://www.town.mifune.kumamoto.jp/hpkiji/pub/List.aspx?c_id=3&class_set_id=2&class_id=2013",
    checkedOn: "2026-12-03", ref: "docs/data-sources.md §13-155",
  },
  // ---- 第137巡ここまで ----
  // ==== 第144巡（2026-12-10・docs §13-162）====
  {
    // 東北町（024082）。財政のページ（/chousei/zaisei/zaisei.html）は財政状況資料集・健全化判断比率・財務書類・社会保障財源化分だけで予算の項目が無い。
    //   Wayback の CDX（town.tohoku.lg.jp/* の 18,659 URL）にも予算書・予算の概要は無い。広報とうほく5月号・議会だよりの当初予算は
    //   款を「ほか」にまとめた円グラフで、前年度は会計別の総額だけ。
    code: "024082", name: "東北町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・予算の概要がウェブに掲載されていない。広報と議会だよりの当初予算の記事は、款をまとめた円グラフで、前年度の額は会計ごとの総額だけ。",
    url: "https://www.town.tohoku.lg.jp/chousei/zaisei/zaisei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-162",
  },
  {
    // 南部町（青森・024457）R7〜R2。予算書のウェブ掲載は R8（2026-03-16）から。「令和7年度予算」（page/10810）は3月補正だけ。
    //   WARP の財政カテゴリ（旧サイト 2023-07-05・新サイト 2024-04〜2026-01）にも予算のページが無い。広報4月号は円グラフ・万円・「その他」にまとめた款。
    code: "024457", name: "南部町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書のウェブ掲載は令和8年度からで、それより前の年度の予算書・款別の資料は見つからない（国立国会図書館の保存した町のサイトにも無い）。",
    url: "https://www.town.aomori-nanbu.lg.jp/life/5/27/129/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-162",
  },
  {
    // 金ケ崎町（033812）R6〜R2。「当初予算について」（/docs/2026022000031/）は R8・R7 だけ。WARP の財政カテゴリ（2020-07〜2024-07）・Wayback にも予算書の記事が無い。
    //   広報の予算特集は円グラフ・万円・款のまとめ。財政事情（/docs/2017112800037/）は決算見込みと執行状況で当初の前年度比較が無い。
    code: "033812", name: "金ケ崎町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書のウェブ掲載は令和7年度からで、それより前の年度の予算書・款別の資料は見つからない（国立国会図書館の保存した町のサイトにも無い）。",
    url: "https://www.town.kanegasaki.iwate.jp/docs/2026022000031/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-162",
  },
  {
    // 五戸町（024422）R6〜R2。「予算」のページは 2025-03 の新設で R7 当初から。議会の年度ページは会期日程・議案一覧・審議結果・会議録だけ。
    //   WARP の財政のページ（2025-01-09）にも予算の項目が無い。広報ごのへ4月号は万円・款のまとめで、前年度は総額だけ。
    code: "024422", name: "五戸町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算書のウェブ掲載は令和7年度からで、それより前の年度の予算書・款別の資料は見つからない。広報の当初予算の記事は万円単位で、前年度の額は総額だけ。",
    url: "https://www.town.gonohe.aomori.jp/chosei/2025-0317-1354-99.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-162",
  },
  {
    // 白老町（015784）R5。骨格予算の年度で、ウェブにある予算の概要は「骨格予算+肉付け予算版」だけ（当年度の列が5月・6月補正後）。
    //   WARP の最古の写し（20230707）も同じ版。七飯町 R4 と同じ型。肉付けの時期は R5 の概要 p.3「定例会5月会議においては…補正予算を先行して計上しています。
    //   その他の事業については、定例会6月会議における補正予算として計上し」（docs §13-162）。
    code: "015784", name: "白老町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["format-mismatch"],
    reason: "この年度の当初予算は骨格予算で、ウェブにある予算の概要は5月・6月の補正（肉付け予算）を加えた後の額だけを載せている。当初予算そのものの款別の額が見当たらない。",
    url: "https://www.town.shiraoi.hokkaido.jp/docs/page2013012100048.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-162",
  },
  {
    // 雫石町（033014）R2。財政状況5月号の第７表（0205ippann.pdf p.24）の廃止款の行「（9）自動車取得税交付金 0 - 33,000 … 皆減」で、
    //   款番号「（9）」が金額として読まれ、歳入の前年度 Σ が −32,991 ずれる（warning 止まり）。原典は健全。
    code: "033014", name: "雫石町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "財政状況の款別予算の表で、廃止された款の行の括弧書きの款番号を、こちらの抽出処理が金額として読んでしまう。",
    url: "https://www.town.shizukuishi.iwate.jp/docs/2014121000083/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-162",
  },
  // ---- 第144巡ここまで ----
  // ---- 第151巡（2026-12-10・docs/data-sources.md §13-169）ここから ----
  {
    // 那珂川町（栃木県・094111）R6〜R2。R8・R7 は「各会計予算の概要」で収録済み。R6 以前は年度ごとの分割ファイル
    //   （あらまし・総括表・歳入内訳・性質別内訳・節別内訳）だけで、歳出は款を列・節を行にした「節別内訳」にしか款別の値が無い。
    //   kofu-yosansho を当てると R6 は Σ 不一致でゲートに捕まり、R3・R2 は文字層が化けて（ToUnicode 無し）見出しが見つからない。
    code: "094111", name: "那珂川町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "broken-text-layer"],
    reason: "この年度は款を行に並べた歳出の表が公表されておらず、歳出の款別の値は款を列に並べた節別の内訳表にしか無い。令和3・2年度はその表の文字も化けている。",
    url: "https://www.town.tochigi-nakagawa.lg.jp/0121/info-0000000654-0.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-169",
  },
  {
    // 板倉町（群馬県・105210）R4。R8〜R5・R3・R2 は「当初予算の概要」で収録済み。R4 の概要（R04yosan.pdf）は p.1〜6 が
    //   DocuWorks の画像でテキスト層が無い。R4 の予算書はウェブに無い（現行サイト・WARP 2022〜2025）。
    code: "105210", name: "板倉町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算の概要は款別の表のページが画像で、機械で読める文字が入っていない。予算書はウェブに掲載されていない。",
    url: "https://www.town.itakura.gunma.jp/cont/s005000/d005010/20121210104235.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-169",
  },
  {
    // 中之条町（群馬県・104213）R8〜R2。「当初予算の概要」p.5 に歳入22款・歳出13款と前年度当初額があり、7年度とも Σ 差0・
    //   前年度列は当初（R3・R2 は WARP）。合計行「予算総額」が表の先頭に1行だけあって歳入・歳出で共用し、歳入合計・歳出合計の行が無い。
    //   kofu-yosansho は合計行より後ろを読まないので 7年度とも throw する（samePage でも throw）。先頭の合計を両側で共用する分岐が要る。
    code: "104213", name: "中之条町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別の表は公表されているが、歳入と歳出の合計が表の先頭の「予算総額」1行にまとめてあり、こちらの抽出処理が対応していない。",
    url: "https://www.town.nakanojo.gunma.jp/soshiki/2/1286.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-169",
  },
  {
    // 富士川町（山梨県・193682）R8〜R2。町が公表する当初予算の資料は広報ふじかわ5月号の特集と議会だよりだけ。
    //   広報の歳入は款別でない（国・県支出金を合算・「その他」に一括）、議会だよりは万円四捨五入。どちらも款ごとの前年度額が無い。
    code: "193682", name: "富士川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町が公表している当初予算の資料は広報と議会だよりの記事だけで、款ごとの前年度額が無く、広報の歳入は款別になっていない。予算書・予算の概要は掲載されていない。",
    url: "https://www.town.fujikawa.yamanashi.jp/category/bunya/chousei/information/efforts/finance/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-169",
  },
  // ---- 第151巡ここまで ----
  // ---- 第152巡（2026-12-10・docs/data-sources.md §13-170） ----
  {
    // 若狭町（185019）。R6・R7 の広報の抜粋は文字が輪郭化されていてテキスト層も無い。
    code: "185019", name: "若狭町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町が公開している当初予算の資料は広報わかさの予算特集（2ページ）だけで、歳出の款別の表は万円単位の金額と伸び率のみ（前年度額の列が無い）、歳入は円グラフで款別の表が無い。予算書・予算説明書は予算・決算・議会のページのいずれにも掲載が無い。",
    url: "https://www.town.fukui-wakasa.lg.jp/gyoseijoho/gyozaisei/1483.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 紀北町（245437）。サイトは WordPress で、REST API の全文検索と添付ファイル全件の題名で予算書が0件。2025年初めより前の旧サイトは未確認。
    code: "245437", name: "紀北町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町のウェブサイトに予算書・予算の概要が無い。当初予算の数字が載るのは広報きほく5月号の円グラフ（歳出は目的別の当年度額だけ、歳入は7区分）と会計別の総額の表で、款ごとの前年度額が無い。",
    url: "https://www.town.mie-kihoku.lg.jp/category/chosei-joho/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 田布施町（353434）R8〜R6。歳出の款別の値そのものは偵察のスクリプトで Σ差0・年度間で一致を確認済み（パーサでは読めない）。
    code: "353434", name: "田布施町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["format-mismatch", "parser-unsupported"],
    reason: "「当初予算の概要」の歳入の表は「財産収入・寄附金」の2款を1行に合算している。歳出（目的別）の表は同じページの財源別の歳入の表の真下にあり、合計の行も同じ字面・同じ金額のため、こちらの抽出処理が先の表を読んでしまう。",
    url: "https://www.town.tabuse.lg.jp/life/5/20/82/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 田布施町（353434）R5〜R2。旧サイトの年度ページは WARP だけ。
    code: "353434", name: "田布施町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "この年度の「当初予算の概要」（国立国会図書館の保存にだけ残る）は、歳出が性質別の表だけで、目的別（款別）の表が無い。",
    url: "https://www.town.tabuse.lg.jp/life/5/20/82/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 多気町（244414）R3・R2。R8〜R4 は同じ予算書で収録済み。見開き2面付けの版面。
    code: "244414", name: "多気町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "予算書の PDF は文字の対応表（ToUnicode）が欠けていて数字が別の文字に化けており、共通の復号表に無い字があるため読めない。",
    url: "https://www.town.taki.mie.jp/life/soshiki/zaimuseisaku/gyozaisei/3/3/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 串本町（304280）R2。R8〜R3 は予算書で収録済み。
    code: "304280", name: "串本町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書は町の予算書のページに掲載されていない（同じ命名のファイルの中身は財務書類の貸借対照表）。",
    url: "https://www.town.kushimoto.wakayama.jp/gyosei/chousei/zaisei/yosansyo.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 周防大島町（353051）R2。R8〜R3 は「当初予算の概要」で収録済み。
    code: "353051", name: "周防大島町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算の資料はウェブで公開されていない（国立国会図書館が保存した旧サイトの予算のページは令和3年度から）。",
    url: "https://www.town.suo-oshima.lg.jp/soshiki/6/6103.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 那智勝浦町（304212）R4〜R2。予算のページの WARP 初回保存（2023-03-07）が「令和５年度当初予算書については…令和５年３月中旬以降に公開」。
    code: "304212", name: "那智勝浦町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町の当初予算書のページは令和5年度から開設されており、それより前の予算書は町のウェブサイトに掲載されていない。広報の予算特集には款別の表が無い。",
    url: "https://www.town.nachikatsuura.wakayama.jp/info/1350",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 上郡町（284815）R4。R5 の前年度列は修正後の額。
    code: "284815", name: "上郡町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason: "掲載されている「当初予算（案）の概要」は議会で修正される前の原案（総額80億3,600万円）で、修正後（80億1,600万円・農林水産業費と町債をそれぞれ2,000万円削減）の款別の表は掲載されていない。",
    url: "https://www.town.kamigori.hyogo.jp/tyoseizyoho/gyozaisei/zaisei_yosan_kessan/2/6432.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  {
    // 北栄町（313726）R3・R2。R8〜R4 は予算書で収録済み（R5・R4 は Wayback の写し）。
    code: "313726", name: "北栄町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書はウェブに掲載されていない（旧サイトの年度ページは編成方針と「今年のしごと」だけで、後者の歳入は8区分にまとめた表）。",
    url: "https://www.e-hokuei.net/life/6/28/117/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-170",
  },
  // ---- 第152巡ここまで ----
  // ---- 第147巡（2026-12-10・docs/data-sources.md §13-165）----
  {
    // 湯梨浜町（313700）R4〜R2。R8〜R5 は予算書の総括で収録済み。
    code: "313700", name: "湯梨浜町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "同じ予算書の同じ総括表だが、R4 は款名がテキスト層に無く（数字だけが出る）、R3 は款名と表題が既存の復号表に無い形で化け、R2 はテキスト層がほぼ空で、款名を機械的に読み取れない。",
    url: "https://www.yurihama.jp/life/4/18/98/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-165",
  },
  {
    // 熊野市（242128）R7。R8・R6〜R2 は予算書の総括で収録済み。
    code: "242128", name: "熊野市", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書（44MB）は、一般会計の部分の文字が図形として描かれていて、文字のデータが無い（特別会計・水道事業会計の部分だけ文字データがある）。",
    url: "https://www.city.kumano.lg.jp/administration/?content=2016",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-165",
  },
  {
    // 安芸市（392031）R5。R8〜R6 は予算書の総括で収録済み。
    code: "392031", name: "安芸市", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "予算書の歳入の総括表で、金額のフォントの数字「1」が空白に対応づけられていて、歳入の款の金額と合計を正しく読み取れない（歳出側は正常）。",
    url: "https://www.city.aki.kochi.jp/life/dtl.php?hdnKey=6836",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-165",
  },
  {
    code: "392031", name: "安芸市", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "市の予算書のページは令和5年度の予算書から掲載が始まっており、国立国会図書館の保存（2020〜2022年）の市政情報の一覧にも予算書のページが無い。",
    url: "https://www.city.aki.kochi.jp/life/dtl.php?hdnKey=6836",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-165",
  },
  {
    // 玉城町（244619）R6〜R2。R8・R7 は予算書の総括で収録済み。
    code: "244619", name: "玉城町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町の予算・決算のページは2025年に新設され、掲載は令和7年度の予算書から。2024年10月のインターネットアーカイブの財政ページに予算のリンクは無く、国立国会図書館の保存は館内限定公開で確かめられない。",
    url: "https://kizuna.town.tamaki.mie.jp/chosei/gyokaku/zaisei/yosankessan/yosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-165",
  },
  {
    // 八頭町（313297）。町の公表資料は「一般会計予算概要」3頁だけ。
    code: "313297", name: "八頭町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町が公表する一般会計予算概要の歳入表は、資料自身の注記で「地方財政状況調査（決算統計）の原則に基づく一般会計分の数値であり、予算上の区分（款）の数値とは一致しない」とされている。款別の予算額を載せた予算書・事項別明細書はウェブで確認できなかった。",
    url: "https://www.town.yazu.tottori.jp/soshiki/3/1114.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-165",
  },
  {
    // 佐用町（285013）。R6・R5・R4・R2 は資料が見つからなかったが、無いとまでは確かめられていないので載せない。
    code: "285013", name: "佐用町", dataset: "budget", fiscalYears: ["R8", "R7", "R3"],
    categories: ["format-mismatch"],
    reason: "町が公表する当初予算（案）資料（報道資料）の歳入歳出の内訳は、歳出は款ごとに前年度額が付くが、歳入が町税・地方交付税・地方譲与税等・国庫支出金・県支出金・地方債・繰入金・その他の8区分にまとめられていて、款ごとの額が取れない。予算書（第1表・事項別明細書）はウェブで確認できなかった。",
    url: "https://www.town.sayo.lg.jp/cms-sypher/www/gov/result.jsp?life_genre=048",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-165",
  },
  // ---- 第147巡ここまで ----
  // ---- 第145巡（2026-12-10・docs/data-sources.md §13-163） ----
  {
    // 南箕輪村（203858）R7〜R4。R8・R3・R2 は PDF の款別表で収録済み。この4年度は同じ表を XLSX だけで掲載（2025-08 の Wayback の写しでも PDF 版は無い）。
    //   kofu-yosansho は PDF しか読めず、既存の Excel パーサ（nerima-kanbetsu-xlsx など）は列構成が違って throw する（R6 で実測）。
    //   ⚠ R4 の XLSX は前年度が「当初予算額(B)」と「肉付予算額(B')」の2列で、肉付けの列を読んでも Σ が立つ（作るなら見出しで列を引く）。
    code: "203858", name: "南箕輪村", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4"],
    categories: ["parser-unsupported"],
    reason: "この年度の款別の当初予算は Excel ファイルだけで掲載されていて、こちらの抽出処理（PDF の表を読む）が対応していない。",
    url: "https://www.vill.minamiminowa.lg.jp/soshiki/zaimu/yosankankei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-163",
  },
  {
    // 大洗町（083097）R3・R2。R8〜R4 は「当初予算の概要」で収録済み。概要は R4 から。R3・R2 の予算書と当初予算資料はスキャン画像
    //   （R3 予算書は141ページ中3文字、R2 予算書は ToUnicode の壊れた文字層）。
    code: "083097", name: "大洗町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image", "broken-text-layer"],
    reason: "この年度の「当初予算の概要」はウェブに掲載されておらず、予算書と当初予算資料は紙をスキャンした画像（令和2年度の予算書は一部の文字が化けている）。",
    url: "https://www.town.oarai.lg.jp/chouseijouhou/machinozaisei/yosann/2756/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-163",
  },
  {
    // 榛東村（103446）。財政のページに予算書・予算の概要が無く、2020 年の旧サイト（Wayback）にも無い。全款の当初予算額が並ぶのは
    //   「財政状況等の公表」（R5上・R5下・R6上の3本）だけで、前年度の列が無く、当初予算額が前年度からの繰越分を含む。広報4月号は上位の款の円グラフ。
    code: "103446", name: "榛東村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。全部の款の当初予算額が並ぶ「財政状況等の公表」は前年度の列が無く、額に前年度からの繰越分を含み、2年度分しかない。",
    url: "https://www.vill.shinto.gunma.jp/administration/000350/000353/p000087.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-163",
  },
  {
    // 洋野町（035076）。財政のカテゴリ（全104件）に令和の予算書・予算の概要が無く、「当初予算の公表」の連載は平成18〜26年度で止まっている。
    //   広報4月号の「町の予算」（R8〜R6 で確認）は上位8款と「その他」の万円単位のグラフで前年度額が無い。本会議録の提案理由は総額と前年度比だけ。
    code: "035076", name: "洋野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに令和の年度の予算書・予算の概要が掲載されていない。確かめた年度（令和6〜8年度）の広報の「町の予算」は上位の款と「その他」を万円単位で示したグラフで、前年度の額が無い。",
    url: "https://www.town.hirono.iwate.jp/category/bunya/gyosei/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-163",
  },
  {
    // 利根町（085642）R5。R8〜R6 は予算書で収録済み。R5 の予算書は議会の議案ページ（令和5年第1回定例会 page006768）の PDF だけで、
    //   複合機のスキャン（pdftotext の出力0バイト・フォント無し）。R4〜R2 は発行元に無く、Wayback・WARP は偵察時に引けず未確認のため記録しない。
    code: "085642", name: "利根町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は議会の議案のページに掲載された紙のスキャン画像で、機械で読める文字が入っていない。",
    url: "https://www.town.tone.ibaraki.jp/data/doc/1759104857_doc_150_0.pdf",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-163",
  },
  {
    // 豊山町（233421）。発行元は Incapsula のボット判定で取れないので WARP（2021-08・2023-08・2026-05・2026-08 の収集）で確認。
    //   「行財政の状況」に予算の項目が一度も無く、議会のページは議案一覧と議決結果だけ。当初予算は広報の特集（R8 2026年5月号・R7 2025年4月号）の
    //   円グラフだけで、万円単位・小さい款は「その他」・款ごとの前年度額なし。
    code: "233421", name: "豊山町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。確かめた年度（令和7・8年度）の広報の当初予算の特集は万円単位の円グラフで、小さい款を「その他」にまとめ、款ごとの前年度の額が無い。",
    url: "https://www.town.toyoyama.lg.jp/chosei/zaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-163",
  },
  // ---- 第145巡ここまで ----
  // 第149巡（2026-12-10・docs/data-sources.md §13-167）
  {
    // 世羅町（344621）。広報4月号の円グラフだけ。WARP は未確認。
    code: "344621", name: "世羅町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町の当初予算の公表は毎年4月号の広報せらの円グラフだけで、歳入は「地方譲与税ほか」「繰入金ほか」、歳出は「議会費、労働費、災害復旧費…」を合算している。款別の前年度額も無い。財政課・行財政・議会のページに予算書や款別の前年度比較表は無い。",
    url: "https://www.town.sera.hiroshima.jp/site/kouhou/list17.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 松茂町（364011）。予算の状況は広報の見開き記事の画像（全年度テキスト層なし）。
    code: "364011", name: "松茂町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "財政状況等の公表の「予算の状況」は広報まつしげ4月号の見開き「松茂町の家計簿【予算】」で、款別の金額は円グラフに万円単位で書かれているだけ。前年度の額が無く、歳入は複数の款が「その他」にまとめられている。全年度でテキスト層が無い。予算書・予算の概要はサイトに無い。",
    url: "https://www.town.matsushige.tokushima.jp/docs/2015111700952/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 川南町（454052）R8〜R6。財政状況の公表6月版の第6節に前年度列が無い。第1節の当初列と款番号でつなぐオプションがあれば取れる。
    code: "454052", name: "川南町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["format-mismatch", "parser-unsupported"],
    reason: "予算書・事項別明細書をウェブに出していない。款別の当初予算が載る財政状況の公表（6月版）の来年度予算の表は当年度額と構成比だけで前年度列が無い。同じ資料の前年度予算の表の「当初予算額」列とつなげば前年度当初が取れるが、こちらの抽出処理が対応していない。",
    url: "https://www.town.kawaminami.miyazaki.jp/soshiki/14/16329.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 川南町（454052）R5〜R2。財政状況の公表の6月版がサイトに無い（Wayback・WARP は未確認）。
    code: "454052", name: "川南町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書・事項別明細書をウェブに出していない。款別の当初予算が載る財政状況の公表（6月版）は令和6年版より前がサイトに無く、令和5年度の当初額は令和6年版の前年度予算の表にあるが、その前年度（令和4年度）の当初額と比べられる資料が無い。",
    url: "https://www.town.kawaminami.miyazaki.jp/soshiki/14/16329.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 大子町（083640）R4。総括・第1表がスキャン画像。R8〜R5・R3・R2 は収録済み。
    code: "083640", name: "大子町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は総括・第1表のページがスキャン画像で文字層が無い（明細のページだけ文字層がある）。",
    url: "https://www.town.daigo.ibaraki.jp/page/page002539.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 八雲町（013463）R7。地方譲与税の欄に画面に出ない微小な字が重なる。R8・R6〜R2 は収録済み。
    code: "013463", name: "八雲町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算編成の概要は、地方譲与税の欄に画面に出ない微小な字「予算規模（町長査定後）」が重なっていて、款名が「予地算方規模譲与（町長査定後）税」に壊れる（金額は正しく、合計の検算は通ってしまう）。",
    url: "https://www.town.yakumo.lg.jp/soshiki/zaimu/content0142.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 安八町（213837）R3。旧ファイルが複合機のスキャン。R8〜R4 は収録済み。
    code: "213837", name: "安八町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は複合機のスキャン（フォント0）でテキスト層が無い。現行サイトでは404で、Wayback の写しだけがある。",
    url: "https://www.town.anpachi.lg.jp/0000000675.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 安八町（213837）R2。現行・Wayback・WARP の年度ページに無い。
    code: "213837", name: "安八町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は、町のウェブサイトにも、Wayback・WARP（最古 2022-05-13）の年度ページにも見当たらない。",
    url: "https://www.town.anpachi.lg.jp/0000000675.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 能登町（174637）R6。公開版の予算書が議決額と合わない。R8・R7・R5・R4 は収録済み。
    code: "174637", name: "能登町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "町が公開している予算書は総額 21,370,000千円の「令和６年３月１９日提出」の版で、議決された当初予算 21,820,000千円（会議録・議会だより・県の調査・補正1号の補正前の額・翌年度予算書の前年度列が一致）と合わない（民生費・繰入金が各 450,000千円少ない）。議決額の版はウェブ上に見つからない。",
    url: "https://www.town.noto.lg.jp/chosei/gyozaisei/4/1/2821.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  {
    // 能登町（174637）R3・R2。旧サイトの予算・決算の一覧に当初予算のページが無い（WARP）。
    code: "174637", name: "能登町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は掲載されていない（国立国会図書館が保存した旧サイトの予算・決算の一覧（2020年2月・2021年2月）に当初予算のページが無く、当初予算のページの最古の保存（2022年5月）は令和4年度だけを載せている）。",
    url: "https://www.town.noto.lg.jp/chosei/gyozaisei/4/1/2821.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-167",
  },
  // ---- 第149巡ここまで ----
  // ---- 第148巡（2026-12-10・docs/data-sources.md §13-166）----
  {
    // 新富町（454028）。当初予算の公表資料は広報向けのチラシ「当初予算についてお知らせします」（R8〜R2）だけ。
    code: "454028", name: "新富町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに予算書・予算説明書が無い。公表されているチラシ「当初予算についてお知らせします」は、款の金額が百万円単位の円グラフ（R3 以降の歳出は目的別のまとまり）で、前年度との比較は会計別の総額だけ。",
    url: "https://www.town.shintomi.lg.jp/chosei/gyoseiunei/2/4/2/2165.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-166",
  },
  {
    // 芦北町（434825）。財政カテゴリ・企画財政課の記事一覧（全19ページ）に予算書・予算の概要が無い。
    //   2023年より前の旧サイトは確かめられていないので、R4〜R2 は載せない。
    code: "434825", name: "芦北町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["no-material"],
    reason: "町のサイトに当初予算の予算書・予算の概要が無い。財政事情の公表は会計別の当初額か補正後の予算現額、広報の当初予算特集は万円単位の円グラフで款がまとめられている。",
    url: "https://www.town.ashikita.lg.jp/chosei/zaisei",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-166",
  },
  {
    // 長洲町（433683）。「令和元年度～令和5年度一般会計及び特別会計の予算書の公表について」の一般会計の表は当年度だけ。
    code: "433683", name: "長洲町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "町が公開する一般会計予算（R5〜R1）は款別の当年度の当初額（年度により補正の各号と予算現額の列が付く）だけで、前年度の当初額の列が無い。R6 以降は款別の予算資料がウェブに無く、広報の当初予算特集は歳入をまとめ、歳出は性質別。",
    url: "https://www.town.nagasu.lg.jp/soshiki/soumu/zaimu/kiji0031311/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-166",
  },
  {
    // 川崎町（福岡県・406058）R4〜R2。R8〜R5 は予算書の総括で収録済み。
    code: "406058", name: "川崎町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書の総括のページがスキャン画像で、テキスト層が無い（R4 は第1表・第2表の11ページだけ文字があり、R3・R2 は全ページ画像）。",
    url: "https://www.town-kawasaki.com/zeizaisei/zaisei/4927",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-166",
  },
  {
    // 串間市（452076）R2。R8〜R3 は「当初予算の概要」で収録済み。
    code: "452076", name: "串間市", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の「当初予算の概要」はスキャン画像で、テキスト層が無い。",
    url: "https://www.city.kushima.lg.jp/main/info/zaisei/budget/initial/post-437.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-166",
  },
  // ---- 第148巡ここまで ----
  // ---- 第146巡（2026-12-10・docs/data-sources.md §13-164）----
  {
    // 久御山町（263222）R8〜R2。款別＋前年度の比較は「一般会計予算書及び予算説明書」の事項別明細書の総括にしか無く、
    //   7年度とも複合機のスキャン画像（pdftotext は改ページ記号だけ）。文字のある「当初予算概要・主要事業」「財政概要」は款別の前年度比較を持たない。
    code: "263222", name: "久御山町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "款別の前年度との比較が載っている予算書は、紙をスキャンした画像で文字が入っていない。文字のある予算の概要には款別の前年度比較が無い。",
    url: "https://www.town.kumiyama.lg.jp/0000002190.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-164",
  },
  {
    // 大淀町（294420）R8・R7・R5〜R2。款別＋前年度当初は毎年6月の「財政事情の公表」にだけある（予算概要は広報の円グラフで文字層が無い）。
    //   歳出は kofu-yosansho の expenditureAmountColumns で読めるが、歳入は款名が2段で金額が上段と下段の中間の高さに印字され、
    //   地方交付税の内訳2行が款と同じ列に並び、R8・R7 は単位が円（パーサに円の単位が無い）。パーサ改修が要る（§13-164）。
    code: "294420", name: "大淀町", dataset: "budget", fiscalYears: ["R8", "R7", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別の前年度比較は財政事情の公表にある。歳入の表は款の名前が2段に分かれ、金額の単位が円の年度もあり、こちらの抽出処理が対応していない。",
    url: "https://www.town.oyodo.lg.jp/category/4-5-1-0-0-0-0-0-0-0.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-164",
  },
  {
    // 大淀町（294420）R6。財政事情の公表（R6 版 06zaisei.pdf・WARP）の款別表 p.6・p.7 は、当初予算額2列が R5・R4 の数字のまま
    //   （議会費 85,099,000・合計 9,280,000,000 円）。同じ PDF の p.5 と本文の総額 8,426,000,000 円とも、R7 版の前年度列とも合わない。表の中では Σ が合う。
    code: "294420", name: "大淀町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "この年度の財政事情の公表の款別表は、前年度の表の数字がそのまま載っていて、同じ資料の総額と合わない。",
    url: "https://www.town.oyodo.lg.jp/category/4-5-1-0-0-0-0-0-0-0.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-164",
  },
  {
    // 忠岡町（273414）R4・R3。R8〜R5 は予算書の総括で収録済み。現行サイトの予算書は R8〜R5 だけ。R4・R3 は Wayback に旧サイトの「当初予算の概要」
    //   （?attachment_id=47515・40612）があり款別＋前年度もあるが、款別表が会計別・性質別の表と同じページの下にあり、kofu-yosansho は見出しより前の表を読む（Σ で止まる）。
    code: "273414", name: "忠岡町", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["parser-unsupported"],
    reason: "この年度の款別の表は、町の旧サイトの予算の概要に別の表と同じページで載っていて、こちらの抽出処理が対応していない。",
    url: "https://www.town.tadaoka.osaka.jp/soshiki/keiei_senryaku/1/yosann/yosannsyo/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-164",
  },
  {
    // 忠岡町（273414）R2。予算書は現行サイトに無く（推測したファイル名は 404）、旧サイトの財政課ページの捕捉に2020年のものが無い。WARP は館内限定。
    //   R2 当初の款別は R3 概要の前年度列にだけ残る。
    code: "273414", name: "忠岡町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算の資料は、町のウェブサイトにもインターネットアーカイブにも見当たらない。",
    url: "https://www.town.tadaoka.osaka.jp/soshiki/keiei_senryaku/1/yosann/yosannsyo/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-164",
  },
  // ---- 第150巡（2026-12-10・docs/data-sources.md §13-168）----
  {
    // 山田町（岩手・034827）。当初予算の資料は「一般会計当初予算のあらまし」だけ。歳入は自主財源／依存財源の区分で款をまとめ、歳出（目的別）は議会費・消防費などを「その他」にまとめる。
    //   歳出側は kofu-yosansho が Σ差0 で素通りする（沖縄と同じ型）。予算書はウェブに見当たらない。
    code: "034827", name: "山田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公表されている「一般会計当初予算のあらまし」は、歳入が自主財源・依存財源ごとに款をまとめた表で、歳出も議会費・消防費などを「その他」にまとめているため、款別になっていない。予算書は町の財政・町政情報のページに見当たらない。",
    url: "https://www.town.yamada.iwate.jp/docs/9768.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-168",
  },
  {
    // 別海町（016918）。財政状況の公表「当初予算の概要」だけ。金額は「291億8,000万円」の億・万円の表記で、歳入は依存財源・自主財源の順に小計つきで並ぶ。予算書・説明書はウェブに見当たらない。
    code: "016918", name: "別海町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公表されている「当初予算の概要」は金額が億・万円の表記に丸められていて、千円単位の款別の表が無い。予算書はウェブに掲載されていない。",
    url: "https://betsukai.jp/gyosei/seisaku/zaisei/jokyo/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-168",
  },
  {
    // 三種町（053481）R7〜R2。予算書のページは 2026-02-04 に作られ「令和8年以降」だけ。Wayback の財政ページ一覧・添付ファイルにも無い。広報・議会だよりは会計別の総額だけ。
    //   R8 は町のペーパーレス会議システムの公開ビューアの中にだけあり、中身を確かめていない ⇒ 載せない（人の判断待ち・§13-168）。
    code: "053481", name: "三種町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町のウェブサイトに予算書が掲載されているのは令和8年度からで、それより前の予算書・款別の予算資料は見当たらない（広報・議会だよりは会計別の総額だけ）。",
    url: "https://www.town.mitane.akita.jp/gyoseijoho/zaisei/4003.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-168",
  },
  {
    // 尾花沢市（062120）R8〜R3。「当初予算の概要」の歳出は性質別だけ（目的別の款別表が無い）。予算書（R8〜R6）は表の文字が図形になっていてテキスト層が無い（ノンブルだけ）。R5 以前は予算書の掲載なし。
    //   ⚠ 概要の歳出を budget-book として読むと、R6 は性質別12区分が Σ差0 で素通りする。R2 は未確認なので載せない。
    code: "062120", name: "尾花沢市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["format-mismatch", "broken-text-layer"],
    reason: "「当初予算の概要」の歳出は人件費・扶助費などの性質別だけで、款別（目的別）の表が無い。予算書は総括表の文字が図形になっていてテキストとして読めず、令和5年度以前は掲載されていない。",
    url: "https://www.city.obanazawa.yamagata.jp/shisei/zaisei/yosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-168",
  },
  {
    // 涌谷町（045012）R4・R3。R8〜R5 は予算書の総括で収録済み。R4・R3 の予算書は同じ掲載ページにあるがスキャン画像（テキスト層なし）。R2 は掲載が無いが魚拓は未確認なので載せない。
    code: "045012", name: "涌谷町", dataset: "budget", fiscalYears: ["R4", "R3"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、テキストとして読めない。",
    url: "https://www.town.wakuya.miyagi.jp/gyose/zaise/jokyo.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-168",
  },
  {
    // 会津坂下町（074217）R6〜R2。R8・R7 は予算書の総括で収録済み。WARP の財政一覧（2020-04〜2024-04）に予算書のページが無く、掲載は R7（2025-04 の保存）から。広報5月号は億円表記の款別と構成比だけ。
    code: "074217", name: "会津坂下町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書はウェブに掲載されていない（町が予算書を載せ始めたのは令和7年度から）。広報の予算記事は億円単位の概数だけ。",
    url: "https://www.town.aizubange.fukushima.jp/life/6/32/86/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-168",
  },
  {
    // 藤崎町（023612）R6〜R2。R8・R7 は予算書の総括で収録済み。町は最新2年度の予算書だけを載せ、古い年度は消す（WARP の 2024-07・2025-01 の捕捉に予算書は無い）。
    //   財政説明書（3月末現在版）に款ごとの当初予算額（円）があるが、前年度の列が無い。
    code: "023612", name: "藤崎町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書はウェブに掲載されていない（町は最新2年度だけを掲載している）。財政説明書には款ごとの当初予算額があるが、1冊に前年度との比較の列が無く、前年度の版と組み合わせる読み方はまだ用意していない。",
    url: "https://www.town.fujisaki.lg.jp/index.cfm/9,20672,35,209,html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-168",
  },
  // ---- 第150巡ここまで ----
  // ==== 第153巡（2026-12-10・docs §13-171）====
  {
    // 玖珠町（444626）。財政のページ（/choseijoho/machinoseisaku/3/index.html）は財政状況資料集・健全化判断比率・行財政改革・財務書類・決算等の公表だけ。
    //   款別に近いのは「広報くす」4月号の当初予算特集（R8〜R4）だが、歳入は6区分、歳出は14費目の額（万円）と伸び率％だけ。R2・R3 の広報は年別一覧に無く未確認。
    code: "444626", name: "玖珠町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は予算書・予算の概要をウェブに掲載していない。広報紙の当初予算特集は、歳入を町税・地方交付税・国県支出金・繰入金・町債・その他の6区分にまとめ、歳出も前年度の額でなく伸び率だけを載せており、款別に前年度当初額と比較できる表が無い。",
    url: "https://www.town.kusu.oita.jp/choseijoho/machinoseisaku/3/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-171",
  },
  {
    // あさぎり町（435147）。予算の分類（list00253）は財政状況資料集へ自動転送され、サイト内検索（当初予算・予算書・予算の概要）でも予算書・款別表は0件。
    //   予算書・当初予算性質分類別比較表は議会に配っただけ（R7年度第8回会議の会議録 p.106〜107）。広報5月号はグラフと会計別の合計だけ。
    //   R3・R2 は広報の特集を確かめていないので記録に入れない（玖珠町と同じ扱い）。
    //   過去の掲載: Wayback の CDX（PDF 2,000件で打ち切り・ファイル名は無意味な文字列）に予算の語を含む名前は無い。WARP は未確認（2026-12-10）。
    code: "435147", name: "あさぎり町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material"],
    reason: "町は当初予算書と款別の前年度比較の資料をウェブに掲載していない。広報紙の当初予算特集は款別がグラフだけで、前年度との比較は会計ごとの合計しか無い。",
    url: "https://www.town.asagiri.lg.jp/list00253.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-171",
  },
  {
    // 山辺町（063011）。「予算・決算」の分類（/life/5/35/125/）は掲載0件。財政状況のページは健全化判断比率・財政状況資料集・財務書類だけ。
    //   款別は「広報やまのべ」4月15日号（R8〜R3）の歳出14款の額（万円）と前年度比％だけで、歳入は円グラフと本文にまとめられている。R2 号は性質別だけ。
    //   過去の掲載: Wayback の「予算・決算」分類の 2022-03-02 の捕捉は取得がタイムアウト、CDX もタイムアウト。WARP は未確認（2026-12-10）。
    code: "063011", name: "山辺町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の記事は、歳出の款別に前年度の金額が無く（前年度比の割合だけ）、歳入は複数の款がまとめられ、金額は万円単位に丸められている。",
    url: "https://www.town.yamanobe.yamagata.jp/life/5/35/125/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-171",
  },
  {
    // 佐々町（423912）R7。R8・R6〜R2 は予算書の総括で収録済み。R7（kiji0035711）は Microsoft Print To PDF 製で本文がすべてアウトライン（Tj/TJ 0・pdffonts 0件）。
    //   Wayback の写し（20251217125820）は 5,242,880 バイトで途中で切れている。
    code: "423912", name: "佐々町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.sazacho-nagasaki.jp/list01328.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-171",
  },
  // ---- 第153巡ここまで ----
  // ---- 第160巡（2026-12-10・docs/data-sources.md §13-178） ----
  {
    // 湯浅町（303615）。町政情報 > 財政は「決算」「財政状況」だけ。財政事情（半期）は予算現額・収入済額、広報の当初予算報告は会計別総額の前年比と円グラフ（万円）。
    //   ⚠ Wayback の全件検索はタイムアウトし、WARP は見ていない（過去に予算書を出していた時期が無いかは未確認。覆すならそこから）。
    code: "303615", name: "湯浅町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・款別の予算資料がウェブに無い。広報の当初予算報告は前年度との比較が会計ごとの総額だけで、款別は当年度の金額（万円）と構成比だけ、歳入は区分をまとめてある。",
    url: "https://www.town.yuasa.wakayama.jp/life/7/26/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-178",
  },
  {
    // 市川町（兵庫県・284424）R8〜R6。予算書（01R8ippann.pdf ほか）は文字がアウトライン化（テキストも画像も0）。
    //   概要説明書の款別比較表は普通会計（一般会計＋学校給食特別会計の純計）で、try-parse は Σ差0 で通ってしまう ⇒ 使わない。
    code: "284424", name: "市川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "一般会計予算書の文字が図形として描かれていて、文字として読み取れない。文字の読める予算の概要説明書の款別の表は、一般会計ではなく普通会計（一般会計と学校給食特別会計の純計）のもの。",
    url: "https://www.town.ichikawa.lg.jp/info/1434",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-178",
  },
  {
    // 市川町（兵庫県・284424）R5・R4。予算書・概要説明書ともスキャン画像（Fuji Xerox DocuCentre）。
    code: "284424", name: "市川町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image"],
    reason: "一般会計予算書と予算の概要説明書が紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.ichikawa.lg.jp/info/1434",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-178",
  },
  {
    // 岩美町（313025）R5〜R2。「一般会計歳入歳出予算構成表」（1枚もの）は予算額と構成比だけ。
    code: "313025", name: "岩美町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "款別の予算資料は予算額と構成比だけの構成表で、前年度当初の列が無い。予算書・事項別明細書はウェブに無い。",
    url: "https://www.iwami.gr.jp/1223.htm",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-178",
  },
  {
    // 岩美町（313025）R8〜R6。年度ページの構成表（/secure/12649/）が発行元で 404。Wayback は0件、WARP は館内限定。
    code: "313025", name: "岩美町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material"],
    reason: "年度ページの予算資料が発行元で消えていて（404）、インターネットで見られる写しも無い（国立国会図書館の保存は館内限定）。",
    url: "https://www.iwami.gr.jp/4403.htm",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-178",
  },
  {
    // 新温泉町（285862）R5〜R3。R8・R7・R6・R2 は予算書の総括で収録済み。議会の修正可決で予算書は見え消し、概要の款別表は原案のまま。
    code: "285862", name: "新温泉町", dataset: "budget", fiscalYears: ["R5", "R4", "R3"],
    categories: ["parser-unsupported", "format-mismatch"],
    reason: "当初予算が議会で修正可決された年度で、予算書は原案の数字に取消線を引いて修正後を重ねた見え消しになっている。同じ年度の予算概要の款別表は修正前の原案のまま。",
    url: "https://www.town.shinonsen.hyogo.jp/p/list/C2605/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-178",
  },
  // ---- 第160巡ここまで ----
  // ---- 第170巡（2026-12-10・docs/data-sources.md §13-188） ----
  {
    // 大玉村（073229）。財政のページは財政状況資料集・健全化判断比率だけ。Wayback の CDX（ドメイン全体）にも予算書・議案の URL は無い。
    code: "073229", name: "大玉村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報おおたま5月号の予算の表は歳出の目的別だけで、前年度の列も歳入の款別の表も無い。",
    url: "https://www.vill.otama.fukushima.jp/gyousei_jouhou/zaisei/zaiseijyokyo/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 国見町（073032）R8〜R4。歳入は巻末の第７表が款の区分で読めるが、パーサは歳入・歳出の両方を要る。八頭町（313297）と同じ扱い。
    code: "073032", name: "国見町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason: "予算書はウェブに無い。一般会計当初予算の概要の歳出の目的別の表は、資料自身が「目的別の合計は決算統計に準じた集計としたため予算書の款と異なる場合があります」と注記していて、予算書の款ではない。",
    url: "https://www.town.kunimi.fukushima.jp/life/5/22/75/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 国見町（073032）R3・R2。概要は複合機のスキャン画像（テキスト層0字）。予算のあらましは款別に前年度列が無い。
    code: "073032", name: "国見町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason: "一般会計当初予算の概要が紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.kunimi.fukushima.jp/life/5/22/75/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 塙町（074837）R3・R2。R8〜R4 は予算説明書で収録済み。
    code: "074837", name: "塙町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算書・予算説明書が掲載されていない。当初予算の概要の款別の表は10年分を横に並べた推移表で、今の読み取りの仕組みが対応していない。",
    url: "https://www.town.hanawa.fukushima.jp/page/page000080.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 川崎町（宮城県・043249。福岡県川崎町 406058・川崎市 141305 とは別団体）R8〜R4。予算説明資料の XLSX（/uploaded/attachment/9182.xlsx ほか）は Σ差0・年度間で全款一致を偵察が実測。新パーサ（款行だけを読む XLSX）は人の判断待ち。R3・R2 は Wayback が停止中で未確認なので載せない。
    code: "043249", name: "川崎町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "予算書の総括の表は文字が図形として描かれていて、文字として読み取れない。款別の当年度・前年度の額は予算説明資料（Excel）にあるが、款・項・目・節の階層の行が繰り返される様式で、今の読み取りの仕組みが対応していない。",
    url: "https://www.town.kawasaki.miyagi.jp/life/6/33/133/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 軽米町（035017）。財政のページに予算は無く、sitemap.xml（4,318 URL）に予算のページは0件。Wayback（article/docs/ 以下 2,496 URL）にも予算書は無い。
    code: "035017", name: "軽米町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書・予算の概要がウェブに無い。広報かるまい4月号の当初予算は万円単位の円グラフで、款ごとの前年度額が無く、小さい款は「その他」にまとめてある。",
    url: "https://www.town.karumai.iwate.jp/article/gyosei/somuzaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 岩泉町（034835）。予算の概要は R8〜H31 の HTML ページ（/docs/2026032600047/ ほか）。表は Σ差0・年度間で全款一致を偵察が実測。HTML・万円の表を読むパーサは人の判断待ち（千円への換算が等価かは予算書が無く確かめられない）。
    code: "034835", name: "岩泉町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算書はウェブに無い。款別の当年度・前年度の比較は予算の概要のページの表だけで、金額が万円単位のため、今の読み取りの仕組みでは千円単位にそろえられない。",
    url: "https://www.town.iwaizumi.lg.jp/category/attribute/town/seisaku-zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 五城目町（053619）。当初予算の概要は H29〜R8 にあるが、議会費・民生費などの款名は全ファイルで0件。
    code: "053619", name: "五城目町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書がウェブに無い。当初予算の概要は歳入が財源別、歳出が性質別（百万円）だけで、款別の表が無い。",
    url: "https://www.town.gojome.akita.jp/town/toukei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  {
    // 河内町（茨城県・084476）R2。R8〜R3 は予算書で収録済み。
    code: "084476", name: "河内町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算書・予算概要が紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.ibaraki-kawachi.lg.jp/page/page000047.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-188",
  },
  // ---- 第170巡ここまで ----
  // ---- 第172巡（2026-12-10・docs/data-sources.md §13-190） ----
  {
    // 御浜町（三重県・245615）。財政ページ（/gyoseijoho/gyozaisei/562.html）の予算資料は「当初予算の概要」R8〜R3 の6本だけで、歳入は財源の区分、歳出は性質別。
    //   予算書・事項別明細書は財政ページにも議会ページにも無い。広報の「一般会計歳出予算（目的別）」は億円・小数1桁の円グラフで前年度額が無い。R2 は概要も無い。
    //   R8 は原案が否決され、再提出案が可決（議会だより第132号）。
    code: "245615", name: "御浜町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書と款別の予算資料がウェブに無い。当初予算の概要（令和3〜8年度）は、歳入が財源の区分、歳出が性質別（人件費・扶助費など）の表で、款別になっていない。広報の目的別の円グラフは億円単位で、前年度の額が無い。",
    url: "https://www.town.mihama.mie.jp/gyoseijoho/gyozaisei/562.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-190",
  },
  {
    // 海陽町（徳島県・363880）。財政・予算カテゴリ（/category/bunya/gyosei/zaisei/）を全件見て、当初予算の記事は0件。
    //   予算の数字は議会だよりの見開きだけ（款別歳出が万円の丸め・歳入は性質別の構成比％・前年度は総額だけ）。R8 は骨格予算（skeleton-budgets.ts）。
    //   ⚠ Wayback・WARP は見ていない（旧サイトに予算資料があったかは未確認。覆すならそこから）。議会だよりで確かめたのは R8（Vol.80）・R5（Vol.68）。
    //   理由文は「現在のホームページに」と確認した範囲に限って書いた。
    code: "363880", name: "海陽町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "現在のホームページに予算書と予算の概要が無い。議会だよりの当初予算の記事は、款別の歳出を万円単位に丸めた額だけで、款別の歳入と款ごとの前年度の額が無い。",
    url: "https://www.town.kaiyo.lg.jp/category/bunya/gyosei/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-190",
  },
  {
    // 川西町（奈良県・293610）。予算書・予算概要はウェブに無い。12月の「川西町財政公表」第1表（R0N-yosan.pdf・歳入 p.1／歳出 p.2・千円）に款別の当初予算額があるが、
    //   1冊に1年度分で前年度の列が無い（郡上・本巣と同じ型）。当年度は H31〜R8 の8冊とも kofu-yosansho で Σ差0（opts は data-sources.md）。
    //   ⚠ 前年度の列の代わりに補正額・現計の列を指すと Σ が通る危険がある（補正の回数で列の位置が年度ごとに変わる）。
    //   広報「川西」5月号の予算特集は円グラフで、歳入の複数の款を「その他」にまとめている。
    code: "293610", name: "川西町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書と予算の概要がウェブに無い。財政公表には款別の当初予算額があるが、1冊に1年度分だけで、前年度の額の列が無い。広報の予算特集は円グラフで、歳入の複数の款をまとめている。",
    url: "https://www.town.nara-kawanishi.lg.jp/category/19-6-3-0-0-0-0-0-0-0.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-190",
  },
  {
    // 宇治田原町（京都府・263443）R8〜R6。当初予算概要（02R8yosangaiyou.pdf・1021.pdf・52548.pdf）の歳出の議会費が、款名の行と金額だけの行（字下げ32）に割れ、
    //   kanIndentMax が金額の行を捨てて Σ が議会費の額だけ足りない（R8 −85,117）。visibleTextOnly・textSource raw では直らない（raw は字下げが消えて項と款を区別できない）。
    //   一般会計予算書は総括の数字が文字化けで取れない。R5〜R2 は同じ様式で収録済み。
    code: "263443", name: "宇治田原町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["parser-unsupported", "broken-text-layer"],
    reason: "当初予算概要の歳出の表で、議会費の款名と金額が別々の行として取り出され、こちらの抽出処理が議会費の額を読めない。一般会計予算書は文字化けしていて数字を読み取れない。",
    url: "https://www.town.ujitawara.kyoto.jp/soshiki/kikakuzaiseika/zaisei/3/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-190",
  },
  {
    // 田尻町（大阪府・273627）R6。原案 5,434,000 が R6.3.27 に否決され、町が 22,084千円を削った修正案を出し直して可決（5,411,916）。
    //   年度ページ（/gyoseijoho/zaisei_yosan_kessan/yosan/4993.html）は「経過及び対応」の文書（総額だけ）と主要事業の PDF だけ。WARP の年度ページにも款別の資料は無い。
    //   予算書（R8・R7 だけ掲載）はスキャン画像。
    code: "273627", name: "田尻町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["no-material"],
    reason: "当初予算案が否決され、修正した予算案が可決された年度で、款別の予算資料がウェブに無い。掲載されているのは経過の説明（一般会計の総額だけ）と主要事業の一覧だけ。",
    url: "https://www.town.tajiri.osaka.jp/gyoseijoho/zaisei_yosan_kessan/yosan/4993.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-190",
  },
  {
    // 田尻町（大阪府・273627）R2。旧サイトの HTML の表（WARP http://www.town.tajiri.osaka.jp/chosei/zaisei/yosan.html・捕捉 20200818103642）だけで PDF が無い。
    //   表は総括・歳入・歳出（目的別）・性質別で前年度列つき（R3 の前年度列と一致）。HTML の款別表を読むパーサが無い。
    code: "273627", name: "田尻町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "款別の予算は旧ホームページのウェブページの表としてだけ残っていて（国立国会図書館の保存）、こちらの抽出処理がウェブページの表に対応していない。",
    url: "https://warp.ndl.go.jp/20200818/20200818103642/http://www.town.tajiri.osaka.jp/chosei/zaisei/yosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-190",
  },
  {
    // 日高町（和歌山県・303828）R2。行財政の予算書の掲載は R3 の記事（2021-04-02）が最初。WARP の行財政一覧（20200607・20201207）にも予算書の記事が無い。
    //   ⚠ Wayback は CDX だけ通り、本体は接続を拒まれた（2026-12-10）。
    code: "303828", name: "日高町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "予算書の掲載は令和3年度からで、令和2年度の予算書は現在のホームページにも国立国会図書館の保存にも無い。",
    url: "http://www.town.wakayama-hidaka.lg.jp/bunya/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-190",
  },
  // ---- 第172巡ここまで ----
  // ---- 第182巡（2026-12-10・docs/data-sources.md §13-200） ----
  {
    // 広川町（和歌山県・303623。福岡県広川町 405442 とは別団体）。情報公開ページの財政の項目は財政状況資料集・主要施策成果報告・健全化判断比率・財務書類などで、予算書・予算の概要が無い。
    //   広報ひろがわ4月号の予算特集は款別が当年度の金額（万円）と構成比の円グラフだけで、前年度との比較は会計ごとの総額だけ（R8・R7・R2 を目視）。Wayback の CDX にも予算書の URL は無い。WARP は見ていない。
    code: "303623", name: "広川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書と款別の予算資料がウェブに無い。広報の当初予算特集は、款別が当年度の金額（万円）と構成比の円グラフだけで、前年度との比較は会計ごとの総額だけ。",
    url: "https://www.town.hirogawa.wakayama.jp/hirogawa/jouhoukoukai/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 美浜町（和歌山県・303810）。一般会計予算書 files/R{n}_ippan.pdf は R8〜R2 とも複合機のスキャン画像（pdffonts 0行・pdftotext 0文字）。総括（R8 は物理 p.10/p.11）は前年度予算額の列を持つ様式。
    //   財政事情書は決算と予算現額（補正後）だけ、広報みはま5月号は歳入がまとめた区分で前年度の款別が無い。R5 は骨格予算（skeleton-budgets.ts）。
    code: "303810", name: "美浜町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書は前年度の額の列がある様式だが、全年度がスキャンした画像で文字のデータが無い。",
    url: "https://www.town.wakayama-mihama.lg.jp/tyousei/05/03/2014032700119.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 吉富町（福岡県・406422）。予算・決算のページは財政事情の公表と財務書類だけ。財政事情の公表は「現計予算額」の列で当初額が無い。
    //   広報よしとみ4月号「まちの予算」は万円で、歳入はまとめた区分、歳出は R4 以降が性質別だけ（款別は R3 の歳出だけで前年度の列が無い）。Wayback の CDX にも予算書は無い。R5 は骨格予算（skeleton-budgets.ts）。
    code: "406422", name: "吉富町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書と款別の当初予算の資料がウェブに無い。財政事情の公表は補正後の予算額だけで当初の額が無く、広報の予算の記事は万円単位で、歳入がまとめた区分、歳出が性質別になっている。",
    url: "https://www.town.yoshitomi.lg.jp/gyosei/chosei/e111/w711/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 上島町（愛媛県・383562。広島県大崎上島町とは別団体）。予算説明資料 No.1-2「予算編成基本方針とその概要」の「当初予算比較表」（款別・前年度当初の列あり）と予算書（R8・R7）は
    //   Canon 複合機のスキャンに OCR の文字層を付けた PDF。比較表は1年度1か所の OCR の誤り（R8 公債費の前年度 1,133,341＝正 1,133,841、R7 款名「地方特例交付企」、R6「2.000」）を
    //   amountTypos で直せば Σ差0 になるが、OCR の数字は Σ が合っても信用しない先例（茅ヶ崎・山形・下田）に従って見送った。直して収録するかは人の判断待ち（opts は data-sources.md §13-200）。
    code: "383562", name: "上島町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["broken-text-layer"],
    reason: "款別の当初予算の比較表は、紙をスキャンして文字を自動で読み取った版だけで、読み取った数字と款名に誤りがある。",
    url: "https://www.town.kamijima.lg.jp/soshiki/2/12027.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 上島町（383562）R5〜R2。予算書・予算の概要が現行サイトに無く（主要事業概要だけ）、Wayback の 2019〜2022 の捕捉でも同じ。WARP は見ていない。
    code: "383562", name: "上島町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書と款別の予算資料がウェブに無い。掲載されているのは主要事業の概要だけ。",
    url: "https://www.town.kamijima.lg.jp/soshiki/2/12027.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 高取町（奈良県・294012）R8。予算書（0000002/2576/R8ippan.pdf・173頁）はスキャンに OCR の文字層を付けた版で、総括（p.13/p.14）の数字が化ける（「2,3⏎18」「C⏎l,402」）。
    //   予算の概要は円グラフだけ。R9 の予算書が出れば前年度列として R8 当初が入る。
    code: "294012", name: "高取町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "予算書は紙をスキャンして文字を自動で読み取った版で、数字が崩れている。予算の概要は円グラフで前年度の額が無い。",
    url: "https://www.town.takatori.nara.jp/category_list.php?frmCd=3-15-1-0-0",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 甲良町（滋賀県・254428）R3・R2。概要の当年度の款別が翌年度の概要の前年度列と食い違う（R3 4,005,770 と R4 の前年度列 4,004,550・R2 4,081,000 と R3 の前年度列 4,060,579）。
    //   R4・R5 と同じ議会修正の型に見えるが、R3・R2 の修正議決書は掲載されておらず、成立した額の款別表が無い（修正の原典も未確認）。
    code: "254428", name: "甲良町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "掲載されている予算の概要の款別の額が、翌年度の資料にある前年度の額と食い違い、成立した予算の款別の表がウェブに無い。",
    url: "https://www.kouratown.jp/gyosei/zaisei/1387848320502.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 智頭町（鳥取県・313289）。「当初予算概要」（4頁）の歳出（目的別13款）は前年度列つきで Σ差0 だが、歳入は集約表（「地方特例交付金等」に地方消費税交付金ほか複数の款、
    //   R6〜R2 は「財産収入等」に財産収入と寄附金）。予算書はウェブに無い。水戸 R3・鳥取市・斑鳩町と同じ扱い。歳出だけ・集約表で収録するかは人の判断待ち（opts は data-sources.md §13-200）。
    code: "313289", name: "智頭町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書がウェブに無い。予算の概要の歳入の表は、複数の款を1行にまとめた区分になっていて、款別になっていない。",
    url: "https://www1.town.chizu.tottori.jp/chizu/soumu/zaimu/yosan_kessan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 大町町（佐賀県・414239。長野県大町市とは別団体）。「当初予算概要」p.3 は当年度の額と対前年比（％）だけで前年度の額の列が無く、歳入は「交付金等」「その他」にまとめた13区分。
    //   予算書は財政・議会・広報のどこにも無い。R3・R2 は旧サイト（2023-02 まで）にあったか未確認のため載せない。R5 は骨格予算（skeleton-budgets.ts）。
    code: "414239", name: "大町町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason: "予算書がウェブに無い。予算の概要の表は、当年度の額と前年度に対する増減率だけで前年度の額が無く、歳入は複数の款をまとめた区分になっている。",
    url: "https://www.town.omachi.lg.jp/list00749.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 三宅町（奈良県・293628）R7。議案第1号（4,530,000）が撤回され、再提出の議案第34号が修正可決（4,507,750）。掲載の予算書・プレスリリースは撤回された原案で、可決された予算の款別資料が無い。
    code: "293628", name: "三宅町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["no-material"],
    reason: "当初予算案が撤回され、出し直した予算案が修正のうえ可決された年度で、掲載されている予算書は撤回された案のもの。可決された予算の款別の資料がウェブに無い。",
    url: "https://www.town.miyake.lg.jp/site/gikai/list8-26.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 三宅町（293628）R4。予算書（uploaded/attachment/2327.pdf・138頁）は 200dpi の白黒スキャンで文字のデータが無い。
    code: "293628", name: "三宅町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "予算書がスキャンした画像で、文字のデータが無い。",
    url: "https://www.town.miyake.lg.jp/life/4/20/97/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  {
    // 三宅町（293628）R3。令和3年3月定例会の議案ページは (3)(4) しか残らず、一般会計予算の議案が無い。WARP の最古は 2024-06、Wayback にも無い。
    code: "293628", name: "三宅町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["no-material"],
    reason: "予算書がウェブに無い（議会の議案のページに一般会計予算の議案が残っていない）。",
    url: "https://www.town.miyake.lg.jp/site/gikai/list8-26.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-200",
  },
  // ---- 第182巡ここまで ----
  // ==== 第162巡（2026-12-10・docs §13-180）====
  {
    // 上板町（364053）。総務課の記事一覧（p1〜p4）・カテゴリに当初予算の記事が無い（財政事情の公表・健全化判断比率・財政状況資料集・財務書類だけ）。
    //   款別は「広報かみいた」4月号の「当初予算の概要」の円グラフ（R2〜R8・千円）だけで、前年度との比較は総額の1行だけ。
    //   財政事情の公表の款別表は「予算現額」（現年分＋繰越）で当初予算ではない。
    code: "364053", name: "上板町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の記事は円グラフだけで、款別の前年度額が無く（前年度との比較は総額だけ）、歳入は複数の款をまとめた区分、歳出には款でない「繰出金」「その他」の区分がある。",
    url: "https://www.townkamiita.jp/docs/2011020900018/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 小豆島町（373249）R4。R8・R7・R6・R5・R3・R2 は予算データで収録済み。R4（group/6/R04yosanshiryo.pdf）は資料３（歳出予算目的別総括表）の
    //   前年度列が R2 当初の値（合計 9,658,000）のまま。同じ PDF の資料１・目別明細の前年度は R3 当初（9,497,000）。validate の「前年度の歳入 ≠ 歳出」で止まる。
    code: "373249", name: "小豆島町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason: "この年度の予算データは、歳出の款別表の前年度の列が前々年度（令和2年度）の当初額のまま印字されていて、同じ資料の歳入の前年度額（令和3年度の当初額）と合わない。歳出の款別に正しい前年度額を載せた表が無い。",
    url: "https://www.town.shodoshima.lg.jp/gyousei/choseijoho/zaisei/3153.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 土庄町（373222）。「予算・決算」（/gyosei/chosei/zaisei/624.html）に載っているのは広報の「予算のあらまし」（R2〜R8）だけ。
    //   款別は円グラフのラベル（万円）で、歳入・歳出とも小さな款が「その他」にまとめられ、前年度との比較は総額だけ。R7・R8 は文字の無い画像 PDF。
    code: "373222", name: "土庄町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町が公開している当初予算は広報紙の「予算のあらまし」だけで、款別の額は円グラフの万円単位のラベルしか無い。歳入・歳出とも小さな款が「その他」にまとめられ、款別の前年度額が無い（前年度との比較は総額だけ）。令和7・8年度は文字の入っていない画像。",
    url: "https://www.town.tonosho.kagawa.jp/gyosei/chosei/zaisei/624.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 佐川町（394025）。財政のページ（/life/dtl.php?hdnKey=829）は財務諸表・健全化判断比率・繰上償還だけ。
    //   当初予算の公表は「広報さかわ」4月号の特集（R2〜R8）で、性質別歳出・財源別歳入の円グラフ（億円）と会計別予算額表だけ。款名は全年度で0件。
    code: "394025", name: "佐川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに予算書・予算の概要が無い。広報紙の当初予算の特集は、歳出を性質別（人件費・扶助費など）、歳入を財源別に示した円グラフと会計ごとの総額だけで、款別の表が無い。",
    url: "https://www.town.sakawa.lg.jp/life/dtl.php?hdnKey=829",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 土佐清水市（392090）R8。R7〜R5 は予算書の総括で収録済み。R8 の一般会計予算は3月会議で修正可決され、公開の予算書は原案の版面に
    //   PDF 注釈（取り消し線＋タイプライタ注釈・164個）で修正を書き込んだもの。テキスト層は原案と修正後の両方を拾い、Σ が割れる。
    code: "392090", name: "土佐清水市", dataset: "budget", fiscalYears: ["R8"],
    categories: ["parser-unsupported"],
    reason: "この年度の予算は議会で修正可決され、公開されている予算書は原案の上に修正を注釈で書き込んだもの。原案と修正後の数字が重なっていて、修正後の額だけを読み取る処理に対応していない。",
    url: "https://www.city.tosashimizu.kochi.jp/kurashi/section/kikaku/18025.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 室戸市（392022）。財政のページ（/navi/t0024.php）は健全化判断比率・財務書類・財政状況資料集・施政方針だけ。サイト内検索で予算書・予算の概要は0件。
    //   当初予算は「広報むろと」6月号の特集（R2〜R8）だけで、歳入は7区分の円グラフ、目的別歳出は当年度の額（億・万円）と構成比だけ。
    code: "392022", name: "室戸市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "市のサイトに予算書・予算の概要が無い。広報紙の財政状況の特集は、歳入が款別でなく（市税・地方交付税など7区分）、目的別の歳出には款ごとの前年度額が無い。金額は万円単位に丸められている。",
    url: "https://www.city.muroto.kochi.jp/navi/t0024.php",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 桂川町（404217）R2。R8〜R3 は予算書の総括で収録済み。R2（pdf/zaisei/tousyoR02.pdf・318p）は Type 3 フォントで ToUnicode が無く、pdftotext は全ページ空。
    code: "404217", name: "桂川町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は文字の読み取り情報が入っておらず、文字として読み取れない。",
    url: "https://www.town.keisen.fukuoka.jp/tyousei/zaisei/zaisei_yosan.php",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 川棚町（423220）R5。R8・R7・R6・R4・R3 は予算概要で収録済み。R5（item/29952632ce52b703c8f595683edde8af_1.pdf）は複合機のスキャン（CCITT・テキスト層なし）。
    code: "423220", name: "川棚町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["scanned-image"],
    reason: "この年度の予算概要は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.kawatana.jp/cat05/c5-02/5_1/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 川棚町（423220）R2。旧サイトの財政管財係のページ（WARP 20201212 のみ）に歳入・歳出が別々の1枚 PDF（4_2_r02.pdf・4_2_r03.pdf）。
    //   合計行「歳入総額」が表の先頭にあり、項の行が混在する。kofu-yosansho は「款行が1件も抽出できませんでした」で throw。
    code: "423220", name: "川棚町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "この年度の資料は歳入と歳出が別々の1枚の表で、合計の行が表の先頭にあり、款と項の行が混ざっている。この様式の読み取りに対応していない。",
    url: "https://warp.ndl.go.jp/20201212/20201212032101/https://www.kawatana.jp/yakuba/section/4_2.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  {
    // 芦屋町（福岡県・403814）R8。R7〜R3 は「一般会計及び特別会計予算」で収録済み。R8 はこの表が「町の予算を公表します」（38524.html）に未掲載で、
    //   款別表は予算書（attachment/20763.pdf・177p）の総括 p.11・p.12 にしか無い。その総括は図形化されていて、pdftotext は印字ノンブルしか出ない。
    code: "403814", name: "芦屋町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "この年度は款別の前年度比較の表が公開されておらず、款別の表がある予算書は文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.town.ashiya.lg.jp/soshiki/4/39452.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-180",
  },
  // ---- 第162巡ここまで ----
  // ==== 第167巡（2026-12-10・docs §13-185）====
  {
    // 邑南町（324493）。財務課「町の予算書」（H20〜R8・/uploaded/attachment/5545.pdf ほか）。款の見出し行は章の中に散らばり、間に項・目の説明文が入る。
    //   偵察の使い捨て抽出では7年度とも Σ＝「各会計の予算額」の一般会計、年度間照合は204款で全一致（新パーサを作るなら年度間照合を必ず掛ける）。
    code: "324493", name: "邑南町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "parser-unsupported"],
    reason: "町が公開している当初予算は住民向けの冊子「町の予算書」で、款別の額と前年度からの増減が表ではなく本文の見出しの文章（「1款 町税（10億7,620万4千円 対前年度+480万1千円）」の形）でだけ書かれている。予算書の本体（事項別明細書）は財務課・議会・広報のページに無い。文章から款別の額を読む処理が無い。",
    url: "https://www.town.ohnan.lg.jp/soshiki/6/1204.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 伯耆町（313904）R6。dang-chu-yu-suan-shuo-ming-zi-liao-2.pdf（41p・DocuWorks PDF Build 7.0.12）で pdftotext は全ページでノンブルのみ。
    //   R6 の款別の額は R7 の前年度列で読めるが、R6 の原典としては収録しない。
    code: "313904", name: "伯耆町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason: "この年度の当初予算説明資料概要は文字が図形として描かれていて、文字として読み取れない（ほかの年度は読める）。",
    url: "https://www.houki-town.jp/new1/10/3/3/m532/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 黒潮町（394289）R5〜R2。予算書の掲載は R6 から（Wayback 2023-12-05 の財政ページに予算書の欄なし）。概要の列は [前年度, 前年度一般財源, 構成比, 本年度, …]。
    //   ⚠ 既存パーサを概要の歳出に当てると前年度の一般財源列を当年度として拾い、13款・Σ差0 のまま静かに通る（偵察の実測）。
    code: "394289", name: "黒潮町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書はウェブに掲載されていない。「当初予算編成及び概要」はあるが、歳入が款ではなく特定財源・一般財源の区分で並び、款番号が無く款名も略されている。",
    url: "https://www.town.kuroshio.lg.jp/pb/cont/soumu-zaisei/36",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 日高川町（303925）R2。WARP: 旧サイトの予算書ページ /town/sec_soumu/soumu/yosansho.html は最初の捕捉（20210609）でも R3 だけ。
    //   2020-12-07 の総務課ページに予算書へのリンクが無く、yosansho2020.html・files/R2_ippan_yosan00.pdf の捕捉は0件。
    code: "303925", name: "日高川町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "令和2年度以前の予算書はウェブに掲載されていない（国立国会図書館の保存でも、令和3年度より前の予算書のページ・ファイルは見つからない）。",
    url: "https://www.town.hidakagawa.lg.jp/tyousei/zaisei/yosansho/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 能勢町（273228）R5（r5_1/8549.html・3R5toushoyosannsetumeisiryou.pdf）・R4（r4/7872.html・R4_toshoyosansetsumeishiryo.pdf）・R2（r2/5394.html・r2yosansetumei.pdf）。
    //   いずれも pdffonts 0（Apeos C7070 / DocuWorks）。円グラフ PDF は主な款と「その他」の万円だけで前年度の比較が無い。Wayback・WARP の旧版は未確認。
    code: "273228", name: "能勢町", dataset: "budget", fiscalYears: ["R5", "R4", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はウェブに掲載されていない。款別に前年度と比べた表は当初予算説明資料にあるが、紙をスキャンした画像で文字が入っていない。",
    url: "https://www.town.nose.osaka.jp/chosei/zaisei/yosan_kessan/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 南部町（鳥取県・313891。青森 024457・山梨 193666 とは別）。WARP の予算ページの timemap（2018-03〜2026-03）で子ページを全部見た。
    code: "313891", name: "南部町", dataset: "budget", fiscalYears: ["R8", "R7", "R5", "R4", "R3"],
    categories: ["no-material"],
    reason: "町の予算のページに置かれている予算資料は令和6年度だけで、この年度の款別に前年度と比べられる資料はウェブに無い（国立国会図書館が保存した予算のページにも、この年度の予算資料のページは無い）。令和8年度は議会の議案概要が主な款だけで前年度の列が無く、令和7年度は広報が会計別の総額と円グラフの画像だけ。",
    url: "https://www.town.nanbu.tottori.jp/admin/soumuka/30/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 南部町（鳥取県）R2。7頁・DocuCentre-VI C5571 のスキャンで pdffonts 0。p.4 に R2・R元当初の款別表がある（画像）。
    code: "313891", name: "南部町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算案説明資料は国立国会図書館の保存にだけ残っていて（発行元では消えている）、紙をスキャンした画像で文字が入っていない。",
    url: "https://warp.ndl.go.jp/20210309/20210307113443/https://www.town.nanbu.tottori.jp/user/filer_public/70/63/706386ac-272b-405d-8de7-acd326ad0256/ling-he-2nian-du-yu-suan-shuo-ming-zi-liao.pdf",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 鬼北町（384887）。WARP の総務財政課一覧 /soshiki/soumu/（20201210・20211206・20221206・20231205）と財政 /life/10/32/111/（20231205）で確認。
    code: "384887", name: "鬼北町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算の資料はウェブに無い（町のサイトの予算のページは令和6年度から。国立国会図書館の保存でも、それより前の予算のページは平成27年度だけ）。",
    url: "https://www.town.kihoku.ehime.jp/site/yosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 久山町（403482）R5（yosansho/3266.html・group/3/R5ippan.zip）・R4（yosansho/2702.html・group/3/r4tousyo-ippann.zip。BODIK 403482_tousyo4 は CSV だけ）。
    //   zip の「一般02.pdf」が総括（歳入 p.1-3・歳出 p.4-5）で、偵察の実測では R5・R4 とも Σ差0。
    code: "403482", name: "久山町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["parser-unsupported"],
    reason: "この年度の予算書は町のサイトでは zip（4分冊の PDF をまとめたもの）でしか配られておらず、zip の中のファイルを取り出して読む処理が無い（中の総括表は健全）。",
    url: "https://www.town.hisayama.fukuoka.jp/gyosei/gyosei_joho/gyozaisei/yosan/yosansho/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  {
    // 久山町 R3（group/3/yosanR301.zip・BODIK 403482_03yosan の r302.pdf と同一）。歳出の前年度列の教育費 603,608、R2 予算書の当年度 605,954（R2 の当初予算概要「6億595万円」とも整合）。
    code: "403482", name: "久山町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch", "parser-unsupported"],
    reason: "この年度の予算書は zip でしか配られていないうえ、総括表の前年度の列で歳出の合計（49億3,565万4千円）が歳入の合計（49億3,800万円）と一致しない（教育費の前年度額が前年度の予算書の当初額と234万6千円違う）。",
    url: "https://www.town.hisayama.fukuoka.jp/gyosei/gyosei_joho/gyozaisei/yosan/yosansho/2097.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-185",
  },
  // ---- 第167巡ここまで ----
  // ---- 第161巡（2026-12-10・docs/data-sources.md §13-179） ----
  {
    // 矢掛町（334618）。財政・人事状況（/gyosei/zaisei/zaisei.html）は財政状況資料集・公営企業経営比較分析表・財務書類・財政運営適正化計画・給与だけ。
    //   当初予算は「広報やかげ」4月号の特集（R8〜R2）だけで、款別は円グラフ（万円）、前年度比較は会計別の増減率だけ。Wayback の CDX（10,393行）にも予算書・概要の名前は無い。WARP は未確認。
    code: "334618", name: "矢掛町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の特集は、款別が円グラフ（万円単位）だけで、歳入は複数の款を「〜など」にまとめている。前年度との比較は会計ごとの合計の増減率しか無い。",
    url: "https://www.town.yakage.okayama.jp/gyosei/zaisei/zaisei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 和気町（333468）R7〜R2。予算書ページ（2896.html）は令和7年9月議会の補正予算書から掲載し、当初予算書は R8 だけ（R8 は収録済み）。
    //   推測したファイル名（yosansyoR7.pdf など11通り）は 404。Wayback の旧財政ページ（2022-05-10）・CDX（9,422 URL）にも予算書は無い。WARP は館内限定公開で中身を見られない。
    code: "333468", name: "和気町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町の予算書のページは令和7年9月議会の補正予算書から載せており、当初予算書は令和8年度だけ。令和7年度以前の当初予算書は、現行サイト・旧サイトの財政ページのどちらにも無い。",
    url: "https://www.town.wake.lg.jp/gyoseijoho/gyozaisei/2896.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 早島町（334235）R8。R7〜R2 は当初予算概要で収録済み。R8 の概要（material/files/group/5/R8tousyo_gaiyou.pdf）は Microsoft Print To PDF 製で
    //   文字がアウトライン（pdftotext 18 バイト）。印刷面には款別と前年度の表がある。WARP の捕捉は 403、Wayback に捕捉なし、広報もテキスト層なし。
    code: "334235", name: "早島町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "この年度の当初予算概要は文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.town.hayashima.lg.jp/soshiki/machizukuri_kikaku/gyomu/gyozaisei/zaisei_yosan_kessan/yosan/r8_1/5635.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 美咲町（336661）R5・R4。R8〜R6 は予算書の総括で収録済み。R5（旧サイト attachment/13098.pdf）・R4（13099.pdf・DocuCentre のスキャン）は WARP で取れるが、
    //   総括のページは画像だけ（R5 は pdftotext でノンブルのみ、R4 はフォント0件）。
    code: "336661", name: "美咲町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算書の総括はスキャン画像で、文字として読み取れない。",
    url: "https://www.town.okayama-misaki.lg.jp/gyoseijoho/gyosei-unei/2/3/1/1814.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 美咲町（336661）R3・R2。旧サイトの財政の一覧（soshiki/rizai/ の WARP 捕捉 2020-06・2021-06・2022-06）に予算書へのリンクが無く、
    //   予算書ページの掲載は R4 当初から（R3 は「３月補正」だけ）。現行サイトにも無い。サイト内検索・議会ページ・Wayback は未確認。
    code: "336661", name: "美咲町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "町の予算書の掲載は令和4年度当初予算からで、令和3年度以前の当初予算書は現行サイト・旧サイトの財政のページのどちらにも無い。",
    url: "https://www.town.okayama-misaki.lg.jp/gyoseijoho/gyosei-unei/2/3/1/1814.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 鏡野町（336068）R8・R7・R6・R4・R3・R2。一般会計予算書（予算説明書）の総括（R8 p.11/12・R7 p.10/11・R6 p.11/12・R4〜R2 p.10/11）は
    //   pdftotext でノンブル「-N-」しか出ず、pdfimages も0件（本文がアウトライン）。R8・R7・R6・R4・R3 は Acrobat Distiller 9.0.0、R2 は Microsoft: Print To PDF。
    //   「当初予算について」は文章だけ、広報・議会だよりは款別がグラフで前年度額が無い。
    code: "336068", name: "鏡野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "予算書の文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.town.kagamino.lg.jp/soshiki/3/5783.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 鏡野町（336068）R5。総括 p.10/11 は 200dpi の JPEG の短冊を並べた画像で、議会の修正可決（議会だより第16号）を手書きの赤字で反映している。
    code: "336068", name: "鏡野町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["scanned-image"],
    reason: "この年度の予算書の総括は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.kagamino.lg.jp/soshiki/3/1666.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 里庄町（334456）。予算書は議会の「町議会提出議案」ページ（年ごと: R8 13659・R7 11127・R6 11012・R5 9680・R4 8239・R3 6554・R2 5022）にある。
    //   R8（10537.pdf）は Microsoft: Print To PDF 製で総括（p.10/11）の文字がアウトライン（pdffonts 0）、R7（9497.pdf）は総括が 200ppi の画像の帯、
    //   R6〜R2 は複合機のスキャン（ApeosPort・DocuCentre）。印刷面には款別＋前年度の表がある。R2 は「修正動議反映済み」。
    code: "334456", name: "里庄町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image", "broken-text-layer"],
    reason: "当初予算書の総括のページに文字として読み取れるテキストが無い。令和8年度は文字が図形として描かれ、令和7年度の総括と令和6年度以前は画像。",
    url: "https://www.town.satosho.okayama.jp/site/gikai/list66-179.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 勝央町（336220）。財政のページ（/life/6/18/78/）と「財政情報等の公開」（/soshiki/1/1064.html）は財政状況資料集・健全化判断比率・財務書類・経営比較分析表・固定資産台帳だけ。
    //   旧サイト（WARP 2020・2022・2024）にも予算書のページは無い。広報しょうおう4月号（R8〜R2）の特集は性質別の歳出と款をまとめた歳入だけ。議会だよりは議案の総額だけ。Wayback は未確認。
    code: "336220", name: "勝央町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の特集は、歳出が性質別だけで款別の表が無く、歳入は複数の款をまとめ、金額は万円単位に丸められている。一般会計には前年度の金額が無い。",
    url: "https://www.town.shoo.lg.jp/life/6/18/78/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 東みよし町（364894）。財政・行政改革（/chosei/zaisei/）は財政状況資料集・健全化判断比率・財務書類・決算状況（H17〜H21）だけ。Wayback の CDX（19,948行）にも予算書の名前は無い。WARP は未確認。
    //   款別に近いのは「広報東みよし」4月号の当初予算特集（R8〜R2）だけで、歳入は「譲与税等」にまとめられ、金額は万円。
    //   R7〜R2 の号はフォント0件で文字がすべて画像、R8（2026年4・5月号）はフォント2件とも ToUnicode が無く、どの号も pdftotext は20〜37バイト（2026-12-10 実測）。
    code: "364894", name: "東みよし町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "scanned-image", "broken-text-layer"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の記事は、文字として読み取れず（令和7年度以前の号は文字が画像、令和8年度の号は文字の対応表が無い）、歳入は複数の款がまとめられ、金額は万円単位に丸められている。",
    url: "https://www.town.higashimiyoshi.lg.jp/chosei/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 板野町（364045）。「当初予算について」（/docs/2017032600052/・R08〜H25）は総額と款別の円グラフ、「わかりやすい予算説明書」（/docs/2017070300020/）は款別歳出が当年度の万円だけで歳入はまとめた区分。
    //   財政事情（上半期・/docs/2017070300044/）には款別の当初予算額（千円）があるが、1冊に1年度分で前年度列が無い（郡上と同じ型）。予算書はウェブに無い。WARP は未確認。
    code: "364045", name: "板野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は予算書をウェブに掲載していない。当初予算の資料と予算説明書は総額と当年度の款別の万円だけで、歳入は複数の款をまとめている。財政事情には款別の当初予算額があるが、1冊に1年度分で前年度の列が無い。",
    url: "http://www.town.itano.tokushima.jp/docs/2017032600052/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  {
    // 吉備中央町（336815）R7〜R2。款別＋前年度当初の表があるのは「令和8年度当初予算のあらまし」（2026-04-03 掲載・収録済み）だけ。予算書・議案はウェブに無い。
    //   総務課の一覧・トップページの Wayback 捕捉（2021〜2025）と CDX（uploaded/life 701件）に同型の資料は無く、議会だよりでも「あらまし」の初出は81号（R8）。WARP は未確認。
    //   広報きびちゅうおう5月号の特集（R7・R6 を確認）は万円の円グラフと表で、前年度の款別額が無く、歳入は「その他交付金」にまとめている。
    code: "336815", name: "吉備中央町", dataset: "budget", fiscalYears: ["R7", "R6"],
    categories: ["no-material", "format-mismatch"],
    reason: "款別に前年度当初額と並べた資料（当初予算のあらまし）のウェブ掲載は令和8年度が初めてで、予算書はウェブに無い。広報紙の当初予算の特集は万円単位で、前年度の款別の額が無く、歳入の一部の款をまとめている。",
    url: "https://www.town.kibichuo.lg.jp/soshiki/2/19937.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-179",
  },
  // ---- 第161巡ここまで ----
  // ==== 第166巡（2026-12-10・docs §13-184）====
  {
    // 南越前町（184047）。財政のページ（/tyousei/702/）は健全化判断比率・財務書類・財政状況資料集などで予算の項目が無い。
    //   当初予算は「広報南えちぜん」4月号の見開き（R2〜R8）だけで、款別は円グラフのラベル（当年度）だけ。前年度の額は本文で一部の款の増減に触れるだけ。
    //   R2 の記事は当初と第1次補正を合わせた額。
    code: "184047", name: "南越前町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の記事は円グラフで款別の当年度の額を示すだけで、款別の前年度額が無い（前年度との比較は本文で一部の款に触れるだけ）。",
    url: "https://www.town.minamiechizen.lg.jp/kouhou/r7/p011385.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-184",
  },
  {
    // 木曽町（204323）R6〜R2。R8・R7 は議案の予算書で収録済み。議会の「議案」ページは R6 年10月会議（102140）から始まり、WARP 2024-11 の写しでも同じ。
    //   町政の「当初予算概要」（/chousei/chousei/100177/）は広報の抜粋で、円グラフ（万円）・款の一部をまとめた表示・前年度額なし。
    code: "204323", name: "木曽町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書（議案）の掲載が令和6年10月の議会からで、この年度の予算書がウェブに無い。町が公開している当初予算の概要は広報紙の抜粋で、円グラフの万円単位の額だけで款別の前年度額が無い。",
    url: "https://www.town-kiso.com/gikai/kekka/100238/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-184",
  },
  {
    // 松川村（204820）R7〜R2。R8 は予算書で収録済み。予算のページ（content=1259）は2026年2〜3月の新設で、WARP 2025-08〜2026-02 の「情報公開」一覧・
    //   旧サイト（2024-08 の WARP）に予算のページが無い。Wayback の assets 一覧にも予算書は無い。
    code: "204820", name: "松川村", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が村のウェブに無い。国立国会図書館の過去の写し（2024年8月〜2026年2月）と Internet Archive の写しにも予算書の掲載は無い。",
    url: "https://www.vill.matsukawa.nagano.jp/administration/?content=1259",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-184",
  },
  {
    // 川辺町（215031）R6〜R4。R8・R7・R3・R2 は予算書で収録済み。R6（2024/03/ippankaikei.pdf）・R5（2023/03/ippankaikei.pdf）・R4（2022/06/ippannkaikei.pdf）は
    //   全ページが画像（pdffonts 0件）。広報かわべの当初予算特集は円グラフ・万円単位で「その他」に寄せており、款別の前年度額が無い。
    code: "215031", name: "川辺町", dataset: "budget", fiscalYears: ["R6", "R5", "R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字が入っていない。広報紙の当初予算の記事は円グラフの万円単位の額だけで、款別の前年度額が無い。",
    url: "https://www.kawabe-gifu.jp/?page_id=3823",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-184",
  },
  {
    // 高浜町（福井県・184811）R6〜R2。R8・R7 は「歳入内訳」「歳出内訳」で収録済み。R6〜R2 の同じ資料（06sainyu.pdf ほか）は Microsoft Print To PDF で
    //   作られた画像だけの PDF で、pdftotext の出力が 2〜3 バイト。
    code: "184811", name: "高浜町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算の歳入内訳・歳出内訳は画像だけの PDF で、文字が入っていない。",
    url: "https://www.town.takahama.fukui.jp/page/soumuka/yosankessan2.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-184",
  },
  {
    // 紀宝町（245623）R5〜R2。R8〜R6 は予算書で収録済み。WARP の財政ページ（/government/finance/）2018-08〜2024-02 の写しに予算書のリンクが無く、
    //   予算書ページの初出は 2024-05。財政のページにあるのは財政状況資料集だけ。
    code: "245623", name: "紀宝町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が町のウェブに無い。国立国会図書館の過去の写し（財政のページ 2018年8月〜2024年2月）にも予算書の掲載は無い。",
    url: "https://www.town.kiho.lg.jp/government/finance/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-184",
  },
  {
    // 輪之内町（213829）R4〜R2。R8〜R5 は予算書で収録済み。R4yosansyo.pdf〜R2yosansyo.pdf は 404（R4yosan.pdf 等は地方消費税交付金の使途の1枚もの）。
    //   予算書ページ（post0045689）は Wayback 2023-09-23 の版で R5 だけを掲げ、CDX（ドメイン全体）にも R4 以前の予算書は無い。WARP は館内限定公開。
    //   広報わのうち4月号の円グラフは主な款だけで、全款の表ではない。
    code: "213829", name: "輪之内町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が町のウェブに無い。Internet Archive の過去の写し（2023年9月の予算書のページは令和5年度だけを掲載）にも無い。広報紙の当初予算の記事は主な款の円グラフだけで、全款の表が無い。",
    url: "https://town.wanouchi.gifu.jp/portal/town/finance/post0045689/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-184",
  },
  // ---- 第166巡ここまで ----
  // ==== 第157巡（2026-12-10・docs §13-175）====
  {
    // 東吾妻町（104299）。財政情報のページ（/www/genre/1243571230174/）は健全化判断比率・財政状況資料集・財務書類など4件だけで、予算書・予算の概要が無い。
    //   Wayback の CDX（/www/contents/* 4,771 URL）にも yosan を含む URL は0件。広報5月号の当初予算の記事（R8・R6・R5 で確認）は上位の款と「その他」を
    //   万円単位で示した円グラフで、款ごとの前年度額が無い。議会だよりは会計別の総額だけ。R7 の広報はテキスト層が無く、R4・R2 は未確認（記録に入れない）。
    code: "104299", name: "東吾妻町", dataset: "budget", fiscalYears: ["R8", "R6", "R5"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。確かめた年度（令和5・6・8年度）の広報の当初予算の記事は、上位の款と「その他」を万円単位で示したグラフで、款ごとの前年度の額が無い。",
    url: "https://www.town.higashiagatsuma.gunma.jp/www/genre/1243571230174/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-175",
  },
  {
    // 千代田町（群馬県・105236）R8〜R2。「当初予算の概要」（2ページ・7年度とも同型・テキスト層あり）は歳入21款・歳出14款に前年度当初の列があり Σ差0 だが、
    //   表の右上が「(単位：万円、％)」。kofu-yosansho の unit は thousandYen / millionYen だけで、指定しないと Σ差0 のまま 1/10 の額が入る（富岡市と同じ型）。
    //   千円単位の予算書はウェブに無い。財政事情の公表も万円単位で、予算現額は補正後。
    code: "105236", name: "千代田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別に前年度と比べた当初予算の概要は公開されているが、金額が万円単位のため、今の読み取りの仕組みでは千円単位にそろえられない。千円単位の予算書はウェブに掲載されていない。",
    url: "https://www.town.chiyoda.gunma.jp/soumu/zaisei/zaisei002.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-175",
  },
  {
    // 甘楽町（103845）R8〜R6。R3・R2 は予算書の総括で収録済み。R8〜R6 の一般会計予算書は Microsoft Print To PDF で文字がアウトライン化（テキスト層は印字ノンブルだけ）。
    //   当初予算概要は歳入を「譲与税・交付金」「その他」にまとめ、歳出の款別表が無い。
    code: "103845", name: "甘楽町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "予算書の款別の表は文字が図形として描かれていて、文字として読み取れない。当初予算の概要は歳入の複数款をまとめていて、歳出の款別の表が無い。",
    url: "https://www.town.kanra.lg.jp/gyosei/zaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-175",
  },
  {
    // 甘楽町（103845）R5・R4。予算書（503ippanyosan2.pdf・4ippanyosansho.pdf）は OCR なしのスキャン（CCITT 600dpi・テキスト0バイト）。概要は R8〜R6 と同じく款別でない。
    code: "103845", name: "甘楽町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "予算書は紙をスキャンした画像で、文字の情報が入っていない。当初予算の概要は歳入の複数款をまとめていて、歳出の款別の表が無い。",
    url: "https://www.town.kanra.lg.jp/gyosei/zaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-175",
  },
  {
    // 明和町（群馬県・105228）R6。R8・R7 は予算の概要で収録済み。旧サイトの「財政関係」を WARP で 2023-04〜2025-04 まで辿ったが、予算の概要は R7 が最初。
    //   予算書は「役場総務課政策室でご覧いただけます」でウェブに無い。広報めいわ R6 4月号は性質別の円グラフ（万円）だけ。
    //   R5〜R2 は旧々サイト（kikakuzaisei 配下）を一部しか辿っていないので記録に入れない。
    code: "105228", name: "明和町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["no-material"],
    reason: "町のサイトに、この年度の予算書・予算の概要が掲載されていない（予算書は役場での閲覧）。広報の当初予算の記事は性質別のグラフだけで、款別の表が無い。",
    url: "https://www.town.meiwa.gunma.jp/life/gyoseijoho/12/1/4124.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-175",
  },
  {
    // 箱根町（143821）R8〜R6。R5〜R2 は予算概要で収録済み。款別の総括は予算書にあるが、予算書は全会計の zip（.../simple/R8.zip 等）でしか配られない
    //   （中の一般会計 PDF は try-parse で Σ差0）。同じ年度の予算概要（記者会見資料）は歳入を「その他（Ａ）」「その他（Ｂ）」にまとめている。
    code: "143821", name: "箱根町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["parser-unsupported", "format-mismatch"],
    reason: "予算書が全会計をまとめた圧縮ファイル（zip）で配られていて、こちらの抽出処理はその中の一般会計のファイルを取り出して読む手順を持っていない（中の資料は健全）。同じ年度の予算概要は、歳入の款の一部をまとめていて款別になっていない。",
    url: "https://www.town.hakone.kanagawa.jp/www/contents/1100000001055/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-175",
  },
  {
    // 一宮町（千葉県・124214）R7・R6・R5・R3・R2。R8 は予算書の総括で収録済み。過年度の予算書は発行元に残っている（WARP の捕捉から URL を引いて 200）が、
    //   どれも画像だけ（R7_yosansho.pdf・令和６年度一宮町予算書CD.pdf・令和5年度一宮町予算書.pdf・R3_Yosansho-圧縮.pdf・R2 Yosansho.pdf）。R4 は所在を確認できず記録に入れない。
    code: "124214", name: "一宮町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字の情報が入っていない。",
    url: "https://www.town.ichinomiya.chiba.jp/machizukuri/zaisei/1.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-175",
  },
  // ---- 第157巡ここまで ----
  // ---- 第158巡（2026-12-10・docs/data-sources.md §13-176）ここから ----
  {
    // 東伊豆町（223018）。「一般会計及び特別会計 当初予算書」（/gyoseijyoho/zaiseijokyo/yosansyo/）は R8〜R2 とも全ページが
    //   CCITT 圧縮の白黒スキャン（200dpi）で、テキスト層はノンブルだけ。款別の前年度比較は「歳入歳出予算事項別明細書 1 総括」
    //   （R8 物理 p.19・p.20）にあるが画像のみ。R8 は議会修正（3月6日・6,356,000千円から6,347,180千円）の手書き訂正が印字に重なる。
    //   広報ひがしいず 2026年4月号の当初予算の記事は款別が円グラフで、款別の前年度額が無い。
    code: "223018", name: "東伊豆町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "町が掲載している当初予算書は全ページがスキャン画像で、機械で読める文字が入っていない。広報紙の当初予算の記事は款別がグラフだけで、前年度の金額が無い。",
    url: "https://www.town.higashiizu.lg.jp/gyoseijyoho/zaiseijokyo/yosansyo/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-176",
  },
  {
    // 越生町（113271）R8・R7。「予算について」（/chousei/unei/zaisei/1453290412121.html）の一般会計予算書は、款別の表
    //   （第1表・事項別明細書の総括 p.14）の文字がアウトライン化されていてテキスト層が無い（pdftotext はノンブルだけ・pdfimages 0件）。
    //   テキスト層のある「予算書附属説明資料」の歳入状況・歳出状況（R8 p.4〜57）は款・項・目・節と積算根拠が混ざった数十ページの表で、
    //   合計行が無く、単一項の款は所属課つきの1行にまとまる ⇒ kofu-yosansho は「歳入合計 行が見つかりません」で throw。
    //   附属説明資料の構成割合表（R8 p.3）は合計があるが前年度列が無い。広報おごせ R8.5月号は円グラフで当年度だけ。
    code: "113271", name: "越生町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "予算書の款別の表は文字が図形として描かれていて読み取れない。文字を読める附属説明資料は款・項・目・節が数十ページに混ざった明細で、款別の合計の表になっていない。",
    url: "https://www.town.ogose.saitama.jp/chousei/unei/zaisei/1453290412121.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-176",
  },
  {
    // 越生町（113271）R6〜R2。予算書・附属説明資料とも複合機のスキャン（Canon iR-ADV C7565）で、全ページのテキスト層が空。
    code: "113271", name: "越生町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書と附属説明資料は全ページがスキャン画像で、機械で読める文字が入っていない。",
    url: "https://www.town.ogose.saitama.jp/chousei/unei/zaisei/1453290412121.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-176",
  },
  {
    // 松田町（143634）R6〜R2。R8・R7 は予算書の総括で収録済み。R6〜R2 の予算書（全会計1冊・/soshiki/1/r6yosan.html 等）は文字が
    //   アウトライン化されていて総括のページは pdftotext で「-」だけ（R6 p.17 は Tj 23・画像0）。
    //   「当初予算案の概要」の計数資料はテキスト層があるが万円の四捨五入で、項の行が款に混ざる（R6 で Σ 差 +150,148 万円）。
    code: "143634", name: "松田町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "この年度の予算書は文字が図形として描かれていて読み取れない。予算の概要の表は万円単位に丸められていて、款と項が同じ表に混ざっている。",
    url: "https://town.matsuda.kanagawa.jp/soshiki/1/yosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-176",
  },
  {
    // 鳩山町（113484）R4〜R2。R8〜R5 は予算書の総括で収録済み。R4・R3 の予算書（r04_yosan/・r03_yosan/）、R2 の分割 PDF（総括 P11〜13 ほか）、
    //   参考資料・議員全員協議会資料（R2 の歳入・歳出款別概要を含む）はすべて複合機（Canon iR-ADV 4545）のスキャンでテキスト層が無い。
    code: "113484", name: "鳩山町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書と参考資料は全ページがスキャン画像で、機械で読める文字が入っていない。",
    url: "https://www.town.hatoyama.saitama.jp/gyousei/yosan_kessan/yosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-176",
  },
  {
    // 美里町（埼玉・113816）R4〜R2。R8〜R5 は予算書の総括で収録済み。予算のページ（/0000001650.html）は R5 から掲載で、
    //   Wayback の最古の捕捉（2023-10-01）も R5 だけ。旧サイト（/admini/finance/）とドメイン全体の PDF の CDX（5,356件）にも予算書は無い。
    //   広報みさと4月号（2020〜2022）の予算概要は款別の当年度額だけで前年度の款別額が無い。WARP は未確認（2026-12-10）。
    code: "113816", name: "美里町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町の予算のページは令和5年度から始まっていて、それより前の予算書は掲載されていない。広報紙の予算の記事は款別に前年度の金額が無い。",
    url: "https://www.town.saitama-misato.lg.jp/0000001650.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-176",
  },
  {
    // ときがわ町（113492）R6・R3。R8・R7・R5・R4・R2 は収録済み。R6 の予算書（R6_ippankaikei_P1_29.pdf）は総括 p.18・p.19 の文字が
    //   図形化されていて pdftotext はページ番号だけ（pdfimages 0件）。R3 の予算書（歳入分冊 1_ippan_yosan_R3.1.pdf）は全37ページが
    //   CCITT 300dpi のスキャン。どちらも Wayback の CDX は0件、WARP は未確認（2026-12-10）。
    code: "113492", name: "ときがわ町", dataset: "budget", fiscalYears: ["R6", "R3"],
    categories: ["broken-text-layer", "scanned-image"],
    reason: "令和6年度の予算書は款別の表の文字が図形として描かれていて読み取れない。令和3年度の予算書はスキャン画像で、機械で読める文字が入っていない。",
    url: "https://www.town.tokigawa.lg.jp/info/2337",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-176",
  },
  // ---- 第158巡ここまで ----
  // ==== 第163巡（2026-12-10・docs §13-181）====
  {
    // 嘉手納町（473251）R8〜R5。企画財政課（departments/kak10.html）の「予算書」は R8・R7 を掲載（R6・R5 はリンクが外れたがファイルは 200）。
    //   4年度とも複合機のスキャン（pdffonts 0件・pdftotext は改ページだけ）。総括（本年度・前年度・比較）は画像にはある（R8 p.20〜21）。
    //   R4 以前は 2022-05-29 の魚拓に予算書の欄が無い（掲載を確認できないので記録しない）。広報かでな5月号は上位10款＋「その他」で款別の前年度額が無い。
    code: "473251", name: "嘉手納町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["scanned-image"],
    reason: "町が公開している当初予算書は紙をスキャンした画像で、文字として読み取れない。広報紙の予算の記事は主な款と「その他」の額だけで、款別の前年度額が無い。",
    url: "https://www.town.kadena.okinawa.jp/departments/kak10.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 本部町（473081）R8〜R2。「本部町の当初予算」（doc/2023110900198/）は議決予算の第1表（款・項・金額の1列）だけ。R4〜R2 は画像。
    //   事項別明細書・予算の概要は現行サイトにも Wayback にも無い。議会広報「ハイサイ」にも款別の表は無い（音更町と同じ型）。
    code: "473081", name: "本部町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "公開されている当初予算は第1表（款・項ごとの本年度の額）だけで、前年度の額が載った資料が無い。令和4年度以前の第1表は画像で、文字として読み取れない。",
    url: "https://www.town.motobu.okinawa.jp/doc/2023110900198/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 高千穂町（454419）R8〜R4。財政課のページは財務書類・財政状況資料集・財政事情の公表など6ページで、予算のページが無い。
    //   財政事情の公表（5月号）は款別の当初額を円グラフの数値でだけ載せ、前年度比較は会計別。広報4月号の予算特集は会計別・性質別・財源別。
    //   R3・R2 は電子ブックの広報を確かめていないので記録に入れない。
    code: "454419", name: "高千穂町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "町の財政のページに予算書・予算の概要の掲載が無い。財政事情の公表は款別の当初額を円グラフで示すだけで前年度の款別の額が無く、広報紙の予算特集は会計別と性質別の内訳だけ。",
    url: "https://www.town-takachiho.jp/top/soshiki/zaisei/3/zaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 氷川町（434680）R8〜R2。財政のページ（list00207）は財政状況資料集と地方消費税の使途だけ。
    //   広報ひかわ5月号「まちの予算」（R8〜R2）は円グラフ・万円・款をまとめた表示（商工費ほか・地方譲与税ほか・その他）で、前年度比較は総額だけ。
    //   議会だよりの款別表は前年度列が無く、テキスト層も無い。
    code: "434680", name: "氷川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町の財政のページに予算書・予算の概要の掲載が無い。広報紙の予算の記事は款をまとめた額と構成比だけで、前年度との比較は総額しか無い。",
    url: "https://www.town.hikawa.kumamoto.jp/list00207.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 金武町（473146）R3。R8・R7・R6・R5・R4・R2 は予算書の総括で収録済み。R3（R3kincho_toushoyosan.pdf）は総括を含む p.9〜16 がスキャン画像で、
    //   議会修正（町債・歳入合計）が赤字の手書きで書き込まれている。
    code: "473146", name: "金武町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は総括のページが紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.kin.okinawa.jp/gyoseijoho/gyozaisei/1158.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 屋久島町（465054）R7。R8・R6〜R4 は事業計画書、R3・R2 は予算書で収録済み。
    //   R7 の予算書（01_r07_ippann_tosho.pdf）は Type3 フォントで ToUnicode が無く数字も置換されている。事業計画書（00_r7_jigyokeiaku.pdf）の款別表 p.12〜19 は画像。
    code: "465054", name: "屋久島町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer", "scanned-image", "parser-unsupported"],
    reason: "この年度の予算書は文字の対応表が無く、数字も別の記号に置き換わっていて、現時点では復号できていない。事業計画書の款別の表は画像で、文字として読み取れない。",
    url: "https://www.town.yakushima.kagoshima.jp/gyosei/zaiseijokyo/2/3/2021.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 大崎町（464686）R5〜R2。R8〜R6 は予算書の総括で収録済み。旧ページ（johokokai.html）の WARP・Wayback の写しにある当初予算は
    //   各年度とも広報の概要（円グラフ・小さい款は「その他」）だけで、予算書へのリンクは無い。
    code: "464686", name: "大崎町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書はウェブに掲載されていなかった。掲載されていた予算の概要は円グラフで、小さい款を「その他」にまとめ、款別の前年度額が無い。",
    url: "https://www.town.kagoshima-osaki.lg.jp/so_zaisei/zaisei_yosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 恩納村（473111）R7。R8・R6〜R2 は予算書の総括で収録済み。R7（userfiles/files/zeimu/r7tousyoyosansyo.pdf・20.9MB）は
    //   Microsoft Print To PDF 製で、文字が輪郭（パス）として描かれている（TJ は空白グリフだけ・pdftotext 0字）。Wayback の捕捉は無い。
    code: "473111", name: "恩納村", dataset: "budget", fiscalYears: ["R7"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.vill.onna.okinawa.jp/politics/finance/1484740191/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 嘉島町（434426）R8・R7。R6・R5・R4・R2 は予算書の総括で収録済み。R8・R7 は総括のページだけ MS明朝が ToUnicode なしで埋め込まれている。
    //   decodeGarble（共通の表）は未知の字が約90字で throw、矢吹の GID 表（decodeGlyphIds）は款名と数字を戻すが表題・ノンブルの4グリフが表に無い。
    //   その4グリフの真の字を MS明朝の cmap で確定できなかった（0x5211 は MS明朝のグリフ数の外）。表を足せば収録できる見込み（パーサ側の事情）。
    code: "434426", name: "嘉島町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["parser-unsupported", "broken-text-layer"],
    reason: "この年度の予算書は総括のページに文字の対応表が無い。款名と金額は手元の復号表で読めるが、表題の字の一部を復号できないため、こちらの抽出処理が対応していない。",
    url: "https://www.town.kumamoto-kashima.lg.jp/q/aview/149/192.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  {
    // 嘉島町（434426）R3。予算書（12055_filelib_….pdf・15MB）にテキスト層が無い（スキャン）。総括の画像で R4・R2 との連鎖は確認できた。
    code: "434426", name: "嘉島町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.kumamoto-kashima.lg.jp/q/aview/149/192.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-181",
  },
  // ---- 第163巡ここまで ----
  // ==== 第168巡（2026-12-10・docs/data-sources.md §13-186）====
  {
    // 長島町（464040）。財政情報一覧（/administration/ad0007/）は決算カード・財務書類・財政事情の公表・財政状況資料集だけで、予算書・説明書が無い。
    //   当初予算の款別は毎年5月の「財政事情の公表」だけ。歳入（第２表）は分担金及び負担金〜諸収入の6款を「その他」1行にまとめ、前年度の列が無い。
    //   歳出（第４表）は款別＋前年度当初の列があり年度間で全款一致するが、歳入側が款別でない。PDF の本文に町名が1回も出ない。
    code: "464040", name: "長島町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "当初予算の款別の表は「財政事情の公表」だけで、歳入は6つの款を「その他」1行にまとめ、前年度の額の列が無い。予算書・予算説明書はウェブに無い。",
    url: "https://www.town.nagashima.lg.jp/administration/ad0007/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 徳之島町（465305）。「予算について」の「当初予算」（2ページ・R8〜H26）は歳入の款に前年度額が無く伸び率（%）だけで、利子割・配当割・株式譲渡割の3款を1行に合算。
    //   歳出は節×款のマトリクスで前年度は構成比だけ。「わかりやすい予算書」（R8〜R3）は歳入の依存財源を3区分にまとめ、前年度は増減額だけ
    //   （try-parse で歳出は増減額を前年度として Σ差0 で静かに通る）。
    code: "465305", name: "徳之島町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "当初予算の資料（「当初予算」と「わかりやすい予算書」）のどちらにも、歳入の款ごとの前年度の額が無い（伸び率か増減額だけで、一部の款は合算されている）。",
    url: "https://www.tokunoshima-town.org/soumuka/chose/yosan/kessan/yosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 都農町（454061）。町政情報（article?articleId=603c38bb25a47a36c969e4b5）の財政情報は財政比較分析表・歳出比較分析表・財政状況等一覧表・
    //   健全化判断比率・財務書類だけ。サイト内検索で「当初予算」は0件、「予算」は国の補正予算を活用する事業の記事だけ（2026-12-10 に Chrome で確認）。
    //   款別は議会だより（R8＝第28号・R7＝第24号）の円グラフ（万円・歳入は款をまとめた区分・前年度の款別なし）と、定例会会議録の提案理由の地の文だけ。
    code: "454061", name: "都農町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町のサイトの財政情報に予算書・予算の概要が無い。款別の数字は議会だよりの円グラフ（万円で、前年度の款別の額が無い）と、会議録の中の説明文だけ。",
    url: "https://www.town.tsuno.lg.jp/article?articleId=603c38bb25a47a36c969e4b5",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 上峰町（413453）。「財政事情の公表」（kiji00362）の年2回の「上峰町の財政事情」だけ。款別は「主な歳入」6款と「主な歳出」5款（万円）で、
    //   議会費・土木費などの残りの款が無い（Σ款＝合計が立たない）。R8 は款別の表が無く性質別・財源別の図だけ。R7 の PDF は現行サイト・Wayback とも 404。
    code: "413453", name: "上峰町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "当初予算の資料は「上峰町の財政事情」だけで、款別の数字は主な款（歳入6款・歳出5款、万円）に限られ、すべての款の一覧が無い。予算書はウェブに無い。",
    url: "https://www.town.kamimine.lg.jp/kiji00362/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 錦町（435015）R5〜R2。R8・R7・R6 は予算書の総括で収録済み。予算のページ（/list00229.html）に載っているのは R8〜R6 だけで、
    //   2023-05-25 の Wayback の捕捉では同じページの記事が0件。2023年のサイト更新より前の旧サイトは特定できていない。
    code: "435015", name: "錦町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は町のサイトに載っていない（予算のページは令和6年度から）。",
    url: "https://www.town.kumamoto-nishiki.lg.jp/list00229.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 和水町（433691）R3・R2。R8〜R4 は予算書の総括で収録済み。R3・R2 の年度ページは「当初予算概要説明資料」だけで予算書が無い。
    //   説明資料の款別表は列が [前年度, 当年度] の逆順で、try-parse では歳出が列を取り違えたまま Σ差0 で通る（歳出だけなら prevColumnFirst で読める）。
    //   収録できない理由は歳入のほうで、自主・依存財源の組み替えで Σ が合わない。
    code: "433691", name: "和水町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度は予算書が載っておらず、当初予算概要説明資料だけがある。その歳入の表は款ごとでなく自主財源・依存財源の区分に組み替えてあり、款別の額と合計が合わない。",
    url: "https://www.town.nagomi.lg.jp/chousei/machizaisei/yosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 江北町（414247）R8〜R4。R3・R2 は予算書と事項別明細書の合本で収録済み。R4 からは「一般会計予算書」が議案と第1表（款項の当年度額だけ）の7〜8ページで、
    //   事項別明細書（前年度予算額の列）が載っていない。R7 は第1表の金額の字に ToUnicode が無く文字層からも読めない。
    code: "414247", name: "江北町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason: "この年度の予算書は第1表（款・項の本年度の額）までしか載っておらず、前年度の額が載っている事項別明細書が無い。",
    url: "https://www.town.kouhoku.saga.jp/list00165.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 今帰仁村（473065）R6〜R2。R8・R7 は定例会の議案書で収録済み。議案書の掲載は R7 から。R6第2回・R4〜H31 の第1回は「議案一覧」（議案名だけ）で、
    //   R6第1回と R5年分は定例会の一覧からページ自体が欠けている。予算書単体は企画財政課・財政状況の公表のページにも無い。
    code: "473065", name: "今帰仁村", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算の資料（予算書・議案書）は村のサイトに載っていない（議案書の掲載は令和7年度の予算から）。",
    url: "https://www.nakijin.jp/pagtop/gyosei/songikai/1260.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  {
    // 南阿蘇村（434337）R6・R3。R8・R7・R4 は予算書の総括、R5・R2 は当初予算の概要で収録済み。R6 の予算書（kiji0032855）はページ全面が JPEG で文字が0、
    //   R6 の概要に款別の表は無い。R3 の予算書（kiji0031144・RICOH の複合機で作成）も文字が0で、R3 の概要は文章だけ。
    code: "434337", name: "南阿蘇村", dataset: "budget", fiscalYears: ["R6", "R3"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で文字として読み取れず、同じ年度の当初予算の概要には款別の表が無い。",
    url: "https://www.vill.minamiaso.lg.jp/list00230.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-186",
  },
  // ---- 第168巡ここまで ----
  // ---- 第156巡（2026-12-10・docs/data-sources.md §13-174） ----
  {
    // 鏡石町（073423）。財政のページ（/kurashi/chousei/zaisei/013561.html）は財政公表・財政状況資料集・健全化判断比率・財務書類だけ。
    //   当初予算の款別は「広報かがみいし」4月号（R8〜R2）の1ページだけで、「歳出（目的別）」13款の額（万円）と前年度・比較、「各会計当初予算総括表」。
    //   歳入は円グラフで「町税・地方交付税・国庫支出金・県支出金・町債・繰入金・地方消費税交付金など・分担金及び負担金など」にまとめた区分だけ。
    //   過去の掲載: Wayback の CDX（yosan|budget|予算）は応答が空。WARP は未確認（2026-12-10）。
    code: "073423", name: "鏡石町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は当初予算書や予算の概要をウェブに掲載していない。広報紙の当初予算の記事は、歳出は款別に前年度と比べた表があるが万円単位に丸められ、歳入は円グラフで複数の款をまとめた区分だけで、前年度の額も無い。",
    url: "https://www.town.kagamiishi.fukushima.jp/kurashi/chousei/zaisei/013561.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 棚倉町（074811）R8・R7・R6・R4・R3・R2。R5 は当初予算説明書の総括で収録済み。
    //   年度ページ（/chosei/zaisei/machinoyosan/reiwaN/）の当初予算書・当初予算説明書はどちらもスキャン画像（Producer KONICA MINOLTA bizhub・pdffonts 0・pdftotext 0文字）。
    //   印刷面には R5 と同じ総括表（物理 p.4・p.5）がある。
    code: "074811", name: "棚倉町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算書と当初予算説明書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.tanagura.fukushima.jp/chosei/zaisei/machinoyosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 白鷹町（064025）R6・R4・R3・R2。R8・R7・R5 は予算書の総括で収録済み。
    //   R6（/secure/6516/R6toshoyosansho.pdf）は総括表（物理 p.14・p.15）の文字が図形として描かれ、pdftotext で取れるのはページ番号だけ（埋め込み画像も無い）。
    //   R4〜R2 は財政状況のページ（/1406.htm）に予算書が無く、「当初予算（案）内示資料」（財源別・性質別の表）だけ。WARP 2022-01・2022-07・2023-01 の写しでも同じ。
    code: "064025", name: "白鷹町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は総括表の文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.town.shirataka.lg.jp/1406.htm",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    code: "064025", name: "白鷹町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書は町のサイトに掲載されていない。掲載されている当初予算の内示資料は財源別・性質別の表で、款別の前年度比較が無い。",
    url: "https://www.town.shirataka.lg.jp/1406.htm",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 猪苗代町（074080）R6・R5・R4。R7・R3 は予算書の総括で収録済み。ToUnicode 欠落の化け PDF で、総括の字は既存の復号表で全部読めるが、
    //   印字ノンブル「— 11 —」の U+2014 を garble-decode.ts の isSuspectGarble が素通しせず「文字マップ外の化け字があります」で throw する。
    code: "074080", name: "猪苗代町", dataset: "budget", fiscalYears: ["R6", "R5", "R4"],
    categories: ["parser-unsupported"],
    reason: "この年度の予算書は文字の対応表が欠けたPDFで、ページ番号の記号を現在のパーサが復号できない。",
    url: "https://www.town.inawashiro.fukushima.jp/soshiki/2/1792.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 猪苗代町（074080）R8。歳入総括 p.15 にはテキスト層があるが、歳出総括 p.16 以降はアウトライン化（テキスト層もラスタ画像も無く、取れるのはノンブルだけ）。
    //   予算書 p.9〜10 の第1表は当年度だけで前年度列が無い。広報 2026年4月号は款別の当年度額（万円）だけ。
    code: "074080", name: "猪苗代町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は歳出の総括表から先の文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.town.inawashiro.fukushima.jp/soshiki/2/1792.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 猪苗代町（074080）R2（/uploaded/attachment/6259.pdf・208ページ）は全ページがスキャンの JPEG でフォント0。
    code: "074080", name: "猪苗代町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.inawashiro.fukushima.jp/soshiki/2/1792.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 富岡町（福島県双葉郡・075434。群馬の富岡市 102105 とは別）。現行サイトの「財政」（/life/4/21/79/）は財政状況資料集・消費税交付金の使途・低入札の3件だけ。
    //   旧々サイト（/living/…）・旧サイト（/chosei/…）の Wayback の CDX にも予算のページは無い（yosan・kessan・zaisei で絞って財政状況資料集の xlsx だけ）。
    //   当初予算は「広報とみおか」4月号（R8〜R2・/soshiki/kikaku/1346.html）の円グラフだけで、万円単位、歳入は「分担金・負担金・財産収入」などにまとめ、款ごとの前年度額が無い
    //   （前年度は一般会計の総額だけ）。広報の PDF には見えない古い年度の値もテキスト層に残っている。震災復興の特別会計は無く、復興財源は一般会計の基金繰入金。
    code: "075434", name: "富岡町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は当初予算書や予算の概要をウェブに掲載していない。広報紙の当初予算の記事は円グラフで、金額は万円単位に丸められ、歳入は複数の款をまとめた区分で、款ごとの前年度の額が無い。",
    url: "https://www.tomioka-town.jp/life/4/21/79/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 中山町（山形・063029）。財政状況のページ（gyozaisei/897.html）は財政状況資料集・入湯税等の充当経費・財務書類だけで、予算書・概要が無い。
    //   Wayback の CDX（18,422 URL）にも予算書らしい URL は無い。WARP は未確認（2026-12-10）。
    //   広報なかやま4月号（R8〜R2）の当初予算の記事は、歳入が科目をまとめた万円単位の円グラフ、歳出が性質別だけで、目的別（款別）の表が無い。
    //   議会だより（5月号）の款別歳出は万円に丸めた円グラフで、款ごとの前年度額が無い。
    code: "063029", name: "中山町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は当初予算書や款別の予算表をウェブに掲載していない。広報紙の当初予算の記事は、歳入が複数の科目をまとめた万円単位の区分で、歳出は性質別だけ。議会だよりの款別の歳出は万円に丸められ、款ごとの前年度の額が無い。",
    url: "https://www.town.nakayama.yamagata.jp/gyoseijoho/gyozaisei/897.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 桑折町（073016）R2。R8〜R3 は予算書の総括で収録済み。R2（WARP 20240412121538・material/files/group/2/R2_tousyo_yosan.pdf）は ToUnicode 欠落の化け PDF。
    //   decodeGarbleText を総括のページ（p.13〜15）に直接当てると全字が復号でき、Σ も合うが、kofu-yosansho の revenueSpread の経路は
    //   復号の前に生テキストで行を数えるため「見開きの行数が合いません（款名 0 行 / 金額 0 行）」で throw する。
    code: "073016", name: "桑折町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "この年度の予算書は文字の対応表が欠けたPDFで、見開きの表と組み合わさると現在のパーサが読めない。",
    url: "https://warp.ndl.go.jp/20240413/20240412105435/https://www.town.koori.fukushima.jp/soshiki/soumu/4/4/yosan_1/R02_1/10217.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  {
    // 遊佐町（064611）R5〜R2。R8〜R6 は当初予算の概要で収録済み。R5〜R2 の概要は旧サイト（/ou/somu/zaisei/files/3146/）から消えて WARP（2024-01-12 収集）にだけ残り、
    //   4年度ともコピー機でスキャンした画像（Creator KM_C550i・KMBT_502）で pdftotext の出力が空。Wayback には0件。
    code: "064611", name: "遊佐町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算の概要は紙をスキャンした画像で、文字として読み取れない（町のサイトからは消えており、国立国会図書館の保存分だけが残る）。",
    url: "https://www.town.yuza.yamagata.jp/archive/contents-1154",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-174",
  },
  // ---- 第156巡ここまで ----
  // ---- 第165巡（2026-12-10・docs/data-sources.md §13-183） ----
  {
    // 皆野町（113620）R6〜R2。年度ページ（/section/mirai/33929/ ほか）の一般会計予算書は Canon iR-ADV でスキャンした PDF で、pdftotext の出力が0文字・フォント0。
    code: "113620", name: "皆野町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の一般会計予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.minano.saitama.jp/section/mirai/33929/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 山北町（143642）R8〜R5。予算書（R08_01.pdf・R07_01(1).pdf・R6_01.pdf・R5_01.pdf）は総括のページを含めてスキャン画像で、テキストは表紙・議案など数ページだけ。
    code: "143642", name: "山北町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["scanned-image"],
    reason: "この年度の一般会計予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.yamakita.kanagawa.jp/0000004206.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 山北町（143642）R4。R4_01.pdf はスキャンに HiddenHorzOCR の OCR 層を重ねたもので、総括 p.16 が「岡J 税」「ム1,000」のように壊れる（try-parse は throw）。
    code: "143642", name: "山北町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer"],
    reason: "一般会計予算書は紙をスキャンした画像に文字認識の結果を重ねたもので、款名や金額の文字が正しく読み取れない。",
    url: "https://www.town.yamakita.kanagawa.jp/0000004206.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 忍野村（194247）。「予算について」（/page/1765.html）の「当初予算のあらまし」（2ページ）は区分と予算額の2列だけ。予算書はウェブに無い。
    code: "194247", name: "忍野村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "村が公表する「当初予算のあらまし」は款別の予算額だけで、前年度当初の列が無い。歳入は7区分の表と「その他の内訳」の表に分かれている。予算書はウェブで見つからない。",
    url: "https://www.vill.oshino.lg.jp/page/1765.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 嬬恋村（104256）。財政資料・行政資料・議会のページに予算書・予算の概要は無い。広報つまごい4月号は歳出の目的別（万円・今年度だけ）と歳入の円グラフ。
    code: "104256", name: "嬬恋村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・款別の予算資料がウェブに無い。広報の当初予算の記事は、歳出の目的別が今年度の金額（万円）だけで前年度との款別の比較が無く、歳入は円グラフで款の表になっていない。",
    url: "https://www.vill.tsumagoi.gunma.jp/www/contents/1000000000266/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 阿賀町（153851）。一般会計当初予算書は全年度スキャン（pdffonts 0）。概要 R8〜R6 p.12「歳入歳出予算額前年度対比表（一般会計）」は歳入が10区分で、try-parse は Σ差0 で通ってしまう ⇒ 使わない。
    //   R5〜R2 の概要は「普通会計の性質別内訳」（一般会計と特別会計の一部の合計）だけ。
    code: "153851", name: "阿賀町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "一般会計当初予算書は紙をスキャンした画像で、文字として読み取れない。当初予算の概要は、令和6〜8年度の歳入が「各種交付金」「その他」のように複数の款をまとめた10の区分で、令和2〜5年度には一般会計の款別の表が無い。",
    url: "https://www.town.aga.niigata.jp/machi_shokai/zaisei/821.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 佐久穂町（203092）。「歳入歳出当初予算」（p.2 一般会計歳入・p.3 歳出（目的別）・千円）は前年度当初の列があり Σ差0 だが、ラベルつきの合計行「合 計」が款1 の上にある。
    //   kofu-yosansho は合計行より後ろを読まない（if (li >= totalIdx) break;）ので7年度とも「款行が1件も抽出できませんでした」で throw。
    //   パーサの opt-in 案と同じ型の団体は issue #539。
    code: "203092", name: "佐久穂町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別の表は前年度当初の列もあり健全だが、合計の行が表の先頭（最初の款の上）にある。この様式の読み取りに対応していない。",
    url: "https://www.town.sakuho.nagano.jp/choseijoho/gyoseijoho/zaisei/sogoseisaku_7398.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 塩谷町（093840）R6。年度ページの /Link/Pdf/3065 が指す /div/kikaku/pdf/yosan/r6ippan.pdf は発行元 404・WARP 404・Wayback に PDF の捕捉なし。
    code: "093840", name: "塩谷町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["no-material"],
    reason: "この年度の一般会計予算書が発行元から消えていて、インターネットで見られる写しも無い。",
    url: "https://www.town.shioya.tochigi.jp/info/1610",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 塩谷町（093840）R5・R4。WARP の r5_ippan.pdf・r4ippannkaikei.pdf は p.3 以降の文字がすべてアウトライン化（テキストは印字ノンブルだけ）。
    code: "093840", name: "塩谷町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["broken-text-layer"],
    reason: "この年度の一般会計予算書は文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.town.shioya.tochigi.jp/info/1610",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  {
    // 塩谷町（093840）R2。/info/1610 は 2021-04 から。旧「町の予算」（/info/179・現在 404）は WARP 2021-07 の捕捉で R1・平成分だけ。
    code: "093840", name: "塩谷町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の一般会計予算書が公開されていたことを、町のサイトとその保存分で確認できない。",
    url: "https://www.town.shioya.tochigi.jp/menu/47",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-183",
  },
  // ---- 第165巡ここまで ----
  // ---- 第164巡（2026-12-10・docs/data-sources.md §13-182） ----
  {
    // 長沼町（014281）。財政のページは財政状況公表（上期・下期）・財政状況資料集・財務書類だけで、予算書・予算の概要は無い。
    //   広報ながぬま4月号の予算特集（R8〜R3 を確認）は会計別の総額（前年度当初と比較）と性質別の「家計簿」だけ。財政状況公表は補正後の予算現額で前年度の列が無い。
    //   R2 は広報一覧に予算の見出しが見当たらず中身を見ていないので載せない。Wayback・WARP は未確認。
    code: "014281", name: "長沼町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算書・予算の概要が無い。広報紙の当初予算の特集は会計ごとの総額と性質別の内訳だけで、款別の表が無い。財政状況の公表に載る款別の表は補正後の予算額で、前年度との比較が無い。",
    url: "https://www.maoi-net.jp/gyosei/kohyo_data/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 東神楽町（014532）。財政のページ（/docs/655.html）の「令和N年度予算」は広報の別冊の予算特集（InDesign の図解）だけ。予算書は町サイト・議会のページ・Wayback（/fs/ の CDX）に無い。
    //   歳入は14区分で、利子割〜交通安全対策特別交付金の法定の款が「各種交付金」1行に束ねてある（本宮市と同じ型）。金額は万円単位で、前年度は増減額だけ。kofu-yosansho は throw。
    code: "014532", name: "東神楽町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "款別の予算書が町のサイトに無い。公表されている広報の予算特集の歳入は、複数の交付金の款を「各種交付金」1行にまとめた区分で、款別になっていない（金額も万円単位に丸めてあり、前年度は増減額だけ）。",
    url: "https://www.town.higashikagura.lg.jp/docs/655.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 上富良野町（014605）R8〜R6。「各会計予算説明資料」の【歳入款別集計表】は、利子割〜交通安全対策特別交付金の9款を「各交付金」1行にまとめている。
    //   kofu-yosansho では Σ 差0 のまま静かに通る（上牧町・野洲と同じ型）ので入れていない。同じ PDF の「地方譲与税・各交付金」内訳表（R8 p.9・R7 p.10・R6 p.8、
    //   款単位・前年度列つき）と合成すれば款別に戻せる（R8 は内訳の和 435,700／前年度 399,300 が各交付金と一致）＝パーサ待ち。予算書（事項別明細書）はウェブに無い。
    code: "014605", name: "上富良野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["parser-unsupported"],
    reason: "予算書がウェブに無い。予算説明資料の歳入の表は複数の交付金の款を「各交付金」1行にまとめているが、同じ資料の交付金の内訳表と組み合わせれば款別に戻せる。その組み合わせる処理にまだ対応していない。",
    url: "https://www.town.kamifurano.hokkaido.jp/index.php?id=81",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 上富良野町（014605）R5〜R2。上と同じ資料で、さらに財産収入＋寄附金を「その他」1行にまとめており、この「その他」には内訳表が無い。
    //   R2・R5・R7 は議会修正（R5 の公開資料は原案のまま＝R6 の前年度列と 1,000千円ずれる）。
    code: "014605", name: "上富良野町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書がウェブに無い。予算説明資料の歳入の表は複数の交付金の款を「各交付金」に、財産収入と寄附金を「その他」にまとめていて、「その他」には内訳が無いため款別に戻せない。",
    url: "https://www.town.kamifurano.hokkaido.jp/index.php?id=81",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 美瑛町（014591）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書（/files/00000000/00000062/20201016171011.pdf・193p・CubePDF Page）は pdftotext の出力が0文字・フォント0件。
    //   R2 の予算説明書（WARP の r2yosansetsumeisyo.pdf）も文字0。概要 r2yosan.pdf は広報で款別なし。
    code: "014591", name: "美瑛町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は画像だけで、文字として読み取れない。",
    url: "https://town.biei.hokkaido.jp/administration/finance/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 平内町（023019）R8〜R4。「歳入歳出当初予算の編成について」（2p・円グラフと文章）だけで、款別の前年度比較の表も予算書も現行サイト・Wayback CDX に無い。
    //   区分も町の独自（歳入「交付金」「その他」・歳出「その他（特別会計繰出金・基金費・予備費ほか）」）。R3 以前は旧サイトの同じシリーズで中身を見ていないので載せない。
    code: "023019", name: "平内町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason: "ウェブに掲載されているのは円グラフと文章の当初予算の説明だけで、款ごとに前年度と比べた表や予算書は掲載されていない。",
    url: "https://www.town.hiranai.aomori.jp/chosei/zaisei/1001.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 六ケ所村（024112）。予算書・予算の概要はウェブに無い。款別の当初予算額は「財政状況の公表」11月版だけにあり、p.2（前年度決算の表の「当初予算額」＝前年度当初）と
    //   p.6（当年度上半期の執行状況の表の「当初予算額」＝当年度当初）の別々の表にある。R1〜R8 で款単位につながる（偵察の実測）が、同じ行に前年度の列が無いので
    //   kofu-yosansho では読めない（2表を款名で合成するパーサが要る・郡上と同じ型）。R8〜R2 の11月版は同型・テキスト層あり。
    code: "024112", name: "六ケ所村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算書・予算の概要はウェブに無い。財政状況の公表に当年度と前年度の当初予算額が別々の表で載っているが、2つの表を組み合わせる処理にまだ対応していない。",
    url: "https://www.rokkasho.jp/index.cfm/11,5897,31,122,html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 大熊町（075451）。当初予算は広報おおくま4月1日号の特集（円グラフの図解）だけ。款別の当年度額はあるが、款ごとの前年度額は無く、前年度は一般会計の総額だけ。合計行も無い。
    //   財政のページは財務書類・財政状況資料集・健全化判断比率だけで、Wayback CDX（32,884 URL）に yosan を含む URL は0件。議会の議決結果ページは議案本文を載せていない。
    code: "075451", name: "大熊町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算書・予算の概要が無い。広報紙の当初予算の特集は円グラフで款ごとの当年度の額を示すだけで、款ごとの前年度の額が無い（前年度は一般会計の総額だけ）。",
    url: "https://www.town.okuma.fukushima.jp/life/5/42/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 小野町（075221）R3・R2。R8〜R4 は予算書の総括で収録済み。予算書ページ（/soshiki/2/yosansyo.html）は R4 から載せており、Wayback 最古 2022-03-20・WARP 最古 2022-04-08 とも R4 だけ。
    //   議会だより166号・162号はスキャン画像。広報おの（町広報紙）の予算特集は見ていない。
    code: "075221", name: "小野町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "町の予算書のページは令和4年度から掲載しており、令和3年度以前の当初予算書は掲載されていない。",
    url: "https://www.town.ono.fukushima.jp/soshiki/2/yosansyo.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  {
    // 中泊町（023876）R7〜R2。R8 は予算書の総括で収録済み。財政課の「予算」ページ（5443.html）は 2026 年の新設で R8 だけ。
    //   WARP 2025-07-06 の「行財政」一覧に予算ページが無く、旧 CMS（WARP 2022-01）の財政ページにも予算書は無い。推測したファイル名は200にならない。
    //   広報なかどまり4月号の予算記事は円グラフと大分類（万円）だけ。
    code: "023876", name: "中泊町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町の予算のページは令和8年度の分から作られており、令和7年度以前の当初予算書は現行サイト・旧サイトのどちらにも掲載されていない。",
    url: "https://www.town.nakadomari.lg.jp/gyoseijoho/gyozaisei/5443.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-182",
  },
  // ---- 第164巡ここまで ----
  // ---- 第154巡（§13-172）----
  {
    // 階上町（024465）R7〜R2。R8 は議案ページの「予算に関する説明書」の総括で収録済み。議案ページは R7 第3回定例会（2025年夏）からの新設で、
    //   それ以前の予算書・説明書はウェブに無い。毎年度ある「当初予算主要施策説明書」は歳入を8区分に束ねた表（款2〜12 を1行）。広報4月号は万円の円グラフ。
    code: "024465", name: "階上町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書・予算に関する説明書はウェブに掲載されていない。毎年度の当初予算主要施策説明書は、歳入を複数の款をまとめた区分で示していて、款別になっていない。",
    url: "https://www.town.hashikami.lg.jp/index.cfm/9,269,117,347,html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  {
    // 板柳町（023817）。現行サイト・Wayback の CDX・お知らせ一覧・青い森オープンデータカタログのどこにも予算書・予算の概要が無い。
    //   広報いたやなぎ4月号の当初予算の記事は款別が円グラフ・万円で、前年度は総額だけ。R4〜R8 はテキスト層も無い。
    code: "023817", name: "板柳町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "一般会計の予算書・予算の概要がウェブに掲載されていない。広報の当初予算の記事は、款別の額を万円単位の円グラフで示すだけで、前年度は総額しか無い。",
    url: "https://www.town.itayanagi.aomori.jp/administration/salary/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  {
    // 鶴田町（023841）。現行サイトに予算のページが無く、Wayback の CDX にも予算書・予算の概要は無い。
    //   広報つるた4月号の当初予算は円グラフで、歳入は自主/依存財源の9区分、歳出は「その他」にまとめた区分。款ごとの前年度額は無い。
    code: "023841", name: "鶴田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・予算の概要がウェブに掲載されていない。広報の当初予算の記事は、款をまとめた円グラフで、前年度の額は一般会計の総額だけ。",
    url: "https://www.town.tsuruta.lg.jp/syoukai/syoukai-gyousei/zaisei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  {
    // 日高町（北海道・016012）R8〜R4。現行サイトと WARP（2019〜2024年の収集）に予算書・予算の概要が無い。
    //   広報ひだか5月号の予算特集は、歳入は複数の款をまとめ、歳出は「職員給与費」と「その他」を別立てにした図で、款別の前年度額も無い。
    //   R3・R2 の広報はテキスト層が壊れていて特集の有無を確かめられていない ⇒ 載せない。
    code: "016012", name: "日高町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "一般会計の予算書・予算の概要がウェブに掲載されていない。広報の予算特集は、款をまとめた図で、款ごとの前年度の額も無い。",
    url: "https://www.town.hidaka.hokkaido.jp/administration/?content=3718",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  {
    // 岩内町（014028）。財政のページ（町政情報/行政・制作）に予算の項目が無く、Wayback の URL 台帳にも予算書は無い。
    //   広報いわない5月号の予算特集は億円の円グラフ、町政執行方針の参考資料は会計別の総額と主な事業だけ、統計/財政の HTML は万円で前年度は決算。
    code: "014028", name: "岩内町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町のウェブサイトに予算書・款別の当初予算の資料が掲載されていない（広報の予算特集は億円の円グラフ、町政執行方針は会計別の総額と主な事業だけ）。",
    url: "https://www.town.iwanai.hokkaido.jp/町政情報/行政・制作/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  {
    // 芦別市（012165）R6。R8・R7・R5〜R2 は予算書の総括で収録済み。R6 は予算書・予算概要・歳入歳出・推移・各会計の全ファイルが
    //   スキャン画像（CCITT 300dpi・pdftotext は全ページ空）。Wayback の 2024-07-25 の捕捉も同じ URL。
    code: "012165", name: "芦別市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.city.ashibetsu.hokkaido.jp/fs/2/2/1/9/5/1/_/06_R06_ippannyosansyo.pdf",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  {
    // 野辺地町（024015）R2。R8〜R3 は当初予算（案）の概要で収録済み。R2 は概要が掲載されておらず（Wayback 2020-09-29 の掲載ページも予算書だけ）、
    //   予算書はスキャン画像（テキスト層はノンブルだけ）。
    code: "024015", name: "野辺地町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "scanned-image"],
    reason: "この年度は当初予算の概要が掲載されておらず、予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.noheji.aomori.jp/life/chosei/zaisei/yosan",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  {
    // 浦河町（016071）R7〜R2。毎年度の「各会計予算総括」（記者発表資料）は R7 以前は会計別の1ページだけで款別の表が無い
    //   （R7 は 2025-03-31 の当初版・7月の差し替え版とも）。広報うらかわ4月号の当初予算特集は万円の円グラフで、
    //   議会費・労働費・災害復旧費・予備費を「その他」にまとめ、款別の前年度額が無い。R2 は年度ページが無く広報だけで、予算総括の有無を確かめていない ⇒ 載せない。
    //   R8 は予算総括に款別の表があるが、町の robots.txt が資料の置き場所（/assets/images/・*.pdf）への巡回を拒んでいて、取得は人の判断待ち（§13-172）。
    code: "016071", name: "浦河町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3"],
    categories: ["format-mismatch"],
    reason: "この年度の予算総括は会計別の総額だけで、款別の表が無い。広報の当初予算特集は、いくつかの款を「その他」にまとめた円グラフで、款ごとの前年度の額も無い。",
    url: "https://www.town.urakawa.hokkaido.jp/gyosei/administration/?category=140",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-172",
  },
  // ---- 第154巡ここまで ----
  // ---- 第171巡（2026-12-10・docs/data-sources.md §13-189）----
  {
    // 山形村（長野県・204501）。現行サイトの「村政情報 > 財政」は財政状況資料集・固定資産台帳・財務書類4表・普通会計決算の状況の4件だけで、
    //   Wayback の URL 台帳（11,052 件）にも予算書・予算の概要は無い。広報やまがた・議会だよりの当初予算の記事は総額と主な事業だけ。
    code: "204501", name: "山形村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・款別の当初予算の資料が掲載されていない（広報・議会だよりの当初予算の記事は総額と主な事業だけ）。",
    url: "https://www.vill.yamagata.nagano.jp/government/finance/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-189",
  },
  {
    // 坂祝町（岐阜県・215015）R7。「坂祝町財政状況」の予算の章の歳出表の前年度列が、前年の版の前年度列（＝R5 当初・計 3,668,000）の写しで、
    //   R6 当初（3,809,000）になっていない。同じ表の歳入の前年度は 3,809,000 で正しく、Σ は両列とも差0 で通る。予算書の p.1 は当年度の列だけ。
    code: "215015", name: "坂祝町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["format-mismatch"],
    reason: "この年度の款別の予算表は、歳出の前年度の列が前年度（令和6年度）ではなく前々年度の当初予算額になっていて、前年度との比較に使えない。予算書は当年度の額だけ。",
    url: "https://www.town.sakahogi.gifu.jp/administration/pdf/kakeibo/r7/yk01.pdf",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-189",
  },
  {
    // 坂祝町（215015）R8。R8 版の「坂祝町財政状況」（令和7年度下半期・8ページ）には予算の章が無い。予算書 y02 の p.1 は当年度の列だけ、
    //   予算の概要 y01 は万円の丸めで歳入が自主財源・依存財源の区分。
    code: "215015", name: "坂祝町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason: "この年度は款別に前年度の当初予算額を並べた表が公表されていない（予算書は当年度の額だけ、予算の概要は万円単位で歳入が款別でない）。",
    url: "https://www.town.sakahogi.gifu.jp/administration/administration11_r8.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-189",
  },
  {
    // 琴平町（香川県・374032）R6・R5。「当初予算関係資料」は R8・R7・R4〜R2 と同じ様式だが、この2年度だけ 200dpi のスキャン画像（pdftotext は空）。
    code: "374032", name: "琴平町", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算関係資料は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.kotohira.kagawa.jp/soshiki/4/1695.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-189",
  },
  {
    // 神石高原町（広島県・345458）R2。過年度予算のページにあるのは「会計別予算総括表」1枚（一般会計の総額だけ）と主要施策の概要で、
    //   R3 以降の「当初予算の概況」（款別の比較表）にあたる資料が無い。Wayback の URL 台帳にも無い。
    code: "345458", name: "神石高原町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度は款別の当初予算の資料が掲載されていない（会計別の総額の表と主要施策の概要だけ）。",
    url: "https://www.jinsekigun.jp/town/formation/soumu/04/gaiyou/kakoyosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-189",
  },
  {
    // 原村（長野県・203637）R8・R4。「当初予算の概要」は R7・R6・R5・R3・R2 と同じ様式だが、この2年度は全ページスキャン画像
    //   （R8 は 300dpi の JPEG・2026-04-09 に差し替えられ、4/1 版は 404 で Wayback にも無い。R4 は 1bit）。「財政事情の公表」第1表は当年度の列だけ。
    code: "203637", name: "原村", dataset: "budget", fiscalYears: ["R8", "R4"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算の概要は紙をスキャンした画像で、文字として読み取れない（財政事情の公表の款別の表は前年度の額が無い）。",
    url: "https://www.vill.hara.lg.jp/sonsei/zaisei/yosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-189",
  },
  {
    // 宮田村（長野県・203882）R7・R6・R5。現行サイト（znote）の「村の予算」は年度ごとにページを作り直していて今は R8 だけ。
    //   議会ページの「令和5〜7年度宮田村一般会計予算を定めることについて」の議案 PDF は3本とも 404 で、Wayback・WARP にも写しが無い。
    code: "203882", name: "宮田村", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の資料はウェブから削除されていて（議会ページの議案のリンクも切れている）、ウェブアーカイブにも写しが無い。",
    url: "https://www.vill.miyada.nagano.jp/government-pages/c-10480-021-002",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-189",
  },
  // ---- 第171巡ここまで ----
  // ---- 第173巡（§13-191）----
  {
    // 南関町（433675）。財政のページ（/tyosei/zaisei/zaisei/）は財政状況資料集・財務書類・健全化判断比率・予算編成方針だけで、予算書・予算の概要は無い。
    //   議会のページも会期日程と一般質問だけ。当初予算は広報なんかん5月号「まちの予算」の円グラフ（万円・前年比％が一部の款だけ・前年度額なし）。
    //   オープンデータ利用規約（CC BY）は施設・人口など5件のデータに限られ、予算には及ばない。広報 R8 に「町長選のため骨格予算」（R8・R4・H30）。
    code: "433675", name: "南関町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・当初予算の概要が掲載されていない。広報紙の当初予算の記事は万円単位の円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.town.nankan.lg.jp/tyosei/zaisei/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 高原町（453617）。町政情報＞財政＞「予算・決算」（/life/4/16/67/）は記事0件の空ページ。財政情報（/life/4/16/68/）は決算系の資料だけ。
    //   広報たかはる4月号の当初予算の概要は、歳出が性質別（人件費・扶助費など）、歳入は区分をまとめたもので、款ごとの前年度額も無い。
    code: "453617", name: "高原町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・当初予算の概要が掲載されていない（「予算・決算」のページは記事が無い）。広報紙の当初予算の記事は歳出を性質別で示していて、款別になっていない。",
    url: "https://www.town.takaharu.lg.jp/life/4/16/67/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 多良木町（435058）。財政のページ（zaisei/oshirase）は財務諸表・財政事情の公表（補正後の予算額と収入済額・前年度列なし）・決算・健全化判断比率だけ。
    //   広報たらぎ4月号（R8〜R2）は歳出13款を載せるが歳入を6区分にまとめ、議会だよりも歳入の複数の款をまとめている。どちらにも前年度の額・率が無い。
    code: "435058", name: "多良木町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は当初予算書と予算の概要をウェブに掲載していない。広報紙と議会だよりの当初予算の記事は、歳入の複数の款をまとめて載せ、前年度の額も前年度比も載せていない。",
    url: "https://www.town.taragi.lg.jp/gyousei/chosei_gikai/zaisei/oshirase/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 添田町（406023）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書は現行サイトに無い。
    //   「予算・決算の概要」の R2 版（/uploaded/attachment/1106.pdf）は款別と前年度（R1）の列があるが、構成比が % の無い小数・皆増皆減の行が空欄の別様式で、
    //   既存の読み取り処理では款行を1件も拾えない（try-parse で throw）。年度延伸のためのパーサ改修はしない方針。
    code: "406023", name: "添田町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "parser-unsupported"],
    reason: "この年度の予算書はウェブに掲載されていない。予算・決算の概要には款別の表があるが、ほかの年度と違う様式で、いまの読み取り処理では読めない。",
    url: "https://www.town.soeda.fukuoka.jp/page/1009.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 九重町（444618）。財政のページ（/categories/chousei/gyousei/zaisei/）は決算系の資料だけで、予算書・予算の概要は無い（サイトマップに「予算」0件）。
    //   広報ここのえ4月号の当初予算特集は、歳入を9区分の円グラフにまとめ、歳出は「諸支出金・その他」に複数の款をまとめ、前年度の額が無い
    //   （R8 は前年度比の％だけ、R7・R6・R4 は町民1人あたりの円）。R3 は特集の PDF を開いていない ⇒ 載せない。
    //   R8 は当初の議案を撤回して出し直し、組み替え動議の可決を経て第40号で可決（議会だより No.153）。
    code: "444618", name: "九重町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算特集は、款をまとめた区分の図で、款ごとの前年度の額が無い。",
    url: "https://www.town.kokonoe.oita.jp/categories/chousei/gyousei/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 湧水町（464520）。予算のページ（/soshiki/28/2622.html）にあるのは「当初予算の概要」（H31〜R8）だけで、予算書は無い。
    //   概要 p.2 は当年度だけの円グラフで前年度の列が無く、歳入は「その他依存財源（地方消費税交付金・地方譲与税ほか）」とまとめていて款に分けられない（8年度とも同じ）。
    //   概要に R7・R3 は骨格予算と明記（町長・町議の任期満了）。
    code: "464520", name: "湧水町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "公開されている当初予算の概要は当年度だけの円グラフで、款ごとの前年度の額が無い。歳入はいくつかの款を「その他依存財源」にまとめている。予算書はウェブに掲載されていない。",
    url: "https://www.town.yusui.kagoshima.jp/soshiki/28/2622.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 糸田町（406040）。町政情報「町の財政」は財政状況資料集・財務書類・健全化判断比率・社会保障4経費だけで、予算書・予算の概要は無い。
    //   当初予算は広報いとだ5月号（R5〜R2・テキスト層の無い画像 PDF）と議会だより（R8 No.49・R7 No.45）の円グラフだけ。
    //   款をまとめた「その他」の区分があり、前年度との比較は総額だけ。R5 の広報に「骨格予算」と明記。
    code: "406040", name: "糸田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙と議会だよりの当初予算の記事は円グラフだけで、款をまとめた区分があり、款ごとの前年度の額が無い。",
    url: "https://www.town.itoda.lg.jp/administration",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 瀬戸内町（鹿児島 465259）R8。R7〜R3 は財政状況の公表（下半期版）の第６表・第７表で収録済み。
    // ⚠ R8 は議会で修正可決（議会だより 201 号・ドローン運航体制構築支援事業の減額）。予算書は文字がアウトライン化で読めず、
    //   財政状況の公表（R7 下半期・R8 上半期）の R8 当初は原案の額（消防費が予算書の原案と一致）。修正後の款別・修正額はウェブに無い。
    code: "465259", name: "瀬戸内町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["format-mismatch"],
    reason: "この年度の当初予算は議会で修正されて成立したが、公開されている款別の表は修正前の原案のもので、修正後の款別の額がウェブに無い。",
    url: "https://www.town.setouchi.lg.jp/zaisei/cho/chosei/yosan/zaisei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 瀬戸内町（465259）R2。予算書はウェブに無い（R8・R7 のみ掲載）。前年度と並ぶ款別が載る R1 下半期版の財政状況の公表
    //   （r1nendosimohankizaisejokyokohyo.pdf）は全ページがスキャン画像。R2 上半期版の款別は当初額だけで前年度の列が無い。
    code: "465259", name: "瀬戸内町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "前年度と並べた款別の表が載る資料は紙をスキャンした画像で、文字として読み取れない。ほかの資料の款別の表には前年度の額が無い。",
    url: "https://www.town.setouchi.lg.jp/zaisei/cho/chosei/yosan/zaisei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 美里町（熊本 433489）R8・R7・R3。R6・R5 は予算書の総括で収録済み。予算のページ（/gyosei/gyozaise/2/1/）の年度ページは R6・R5・R4 の3つだけ。
    //   R7・R8 は現行サイトにも WARP の 2024-03〜2026-08 の捕捉にも無い。R3 は旧サイトの予算ページ（WARP）が 2022-03 まで R2、2022-06 から R4 の内容で、一度も載っていない。
    //   広報みさと・議会の議決 PDF にも款別の表は無い。
    code: "433489", name: "美里町", dataset: "budget", fiscalYears: ["R8", "R7", "R3"],
    categories: ["no-material"],
    reason: "この年度の予算書は、町のウェブサイトにも国立国会図書館の保存した旧サイトにも掲載されていない。",
    url: "https://www.town.kumamoto-misato.lg.jp/gyosei/gyozaise/2/1/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  {
    // 美里町（熊本 433489）R4・R2。R4 は現行サイトの 580-2.pdf（歳入）・580-3.pdf（歳出）、R2 は WARP にだけ残る予算書（142ページ）で、どちらもテキスト層の無いスキャン。
    code: "433489", name: "美里町", dataset: "budget", fiscalYears: ["R4", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.kumamoto-misato.lg.jp/gyosei/gyozaise/2/1/1781.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-191",
  },
  // ---- 第173巡ここまで ----
  // ==== 第178巡（2026-12-10・docs §13-196）====
  {
    // つるぎ町（364681）。町サイトに予算のページが無く、当初予算は広報つるぎ4月号「まちの予算決まる!!」の見開きだけ（R8〜R4。フォントの ToUnicode が無く pdftotext は記号の列）。
    code: "364681", name: "つるぎ町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason: "当初予算は広報つるぎ4月号の見開きだけで、歳出は性質別、歳入はいくつかの款をまとめた区分の円グラフ、前年度比は総額だけ。款別に前年度当初額と並べた表はウェブに無い。",
    url: "https://www.town.tokushima-tsurugi.lg.jp/docs/3553.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // つるぎ町 R3・R2。広報の R3 年度ページは 2021年8月号から始まり4月号が無い。R2 は年度ページ自体が無い。財政状況等のページは H17〜H27 で止まっている。
    code: "364681", name: "つるぎ町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算を載せた広報の号も、予算書・予算の概要も町のウェブサイトに無い。",
    url: "https://www.town.tokushima-tsurugi.lg.jp/chosei/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 那賀町（363685）。財政状況「予算」のページ（H17〜R8）は広報なかの記事「那賀町当初予算のお知らせ」だけ。既存パーサは「歳入合計」行が無く throw。
    code: "363685", name: "那賀町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "当初予算の資料は広報なかの記事「那賀町当初予算のお知らせ」だけで、款別の表は予算額と構成比だけで前年度の額が無い（前年度比は総額だけ）。予算書・予算の概要はサイトに無い。",
    url: "https://www.town.tokushima-naka.lg.jp/gyosei/chosei/gyozaisei/1/2170.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 上毛町（406465）。財政情報のページは財務書類・財政状況資料集・その他だけで、Wayback の 2021-10 版も同じ。広報こうげは R8・R7 の2年度ぶんだけ（R7 4月号はテキスト層なし）。
    code: "406465", name: "上毛町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要などの当初予算の款別資料が町のウェブサイトに無い。広報こうげ4月号の図解は款別の金額を万円に丸め、前年度は増減額だけで、合計行も無い。",
    url: "https://www.town.koge.lg.jp/chosei/zaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 久万高原町（383864）R6。歳入の款20 繰越金の次が款22 町債で、款21 諸収入の行が無い（構成率の合計 99.8%・グラフに #REF!）。validate の歳入合計≠歳出合計で error。
    code: "383864", name: "久万高原町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "当初予算の概要の歳入の表から款21「諸収入」の行が抜けていて、印字された歳入合計（8,762,019千円）が歳出合計（8,901,216千円）と一致しない。",
    url: "https://www.kumakogen.jp/uploaded/attachment/12065.pdf",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 久万高原町 R3。歳入「法人事業税交付金」の前年度が空欄で、列順 [前年度, 本年度] の表では比較列の 2,000 を前年度に読む（前年度 Σ +2,000・warning 止まり）。
    code: "383864", name: "久万高原町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported"],
    reason: "前年度の列が先に来る表で、新設の款（法人事業税交付金）の前年度が空欄のため、こちらの抽出が前年度の額を正しく読めない。",
    url: "https://www.kumakogen.jp/uploaded/attachment/8678.pdf",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 小竹町（404012）R4・R3・R2。年度ページ（class_id 863・853・803）には財政事情・健全化判断比率などだけで予算書の記事が無い。Wayback の 2022〜2024 年の年度記事にも無い。WARP は未確認。
    code: "404012", name: "小竹町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は町のウェブサイトの財政状況のページに掲載されていない。財政事情の公表の予算額は補正後の額で、前年度の列も無い。",
    url: "https://town.kotake.lg.jp/hpkiji/pub/List.aspx?c_id=3&class_set_id=1&class_id=634",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 久米島町（473618）R3・R2。R3_0.pdf・R2_0.pdf は 404。Wayback の CDX（/docs/ 配下）にも無い。WARP は未確認。
    code: "473618", name: "久米島町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "予算書のページは令和4年度以降だけで、この年度の予算書は町のウェブサイトにも Wayback Machine にも無い。",
    url: "https://www.town.kumejima.okinawa.jp/docs/2025032600026/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 東彼杵町（423211）R2。年度ページ（WARP）は概要だけ。歳入の新設款の前年度が「－」、歳出は表の上の円グラフのラベルが款として拾われる（どちらも Σ で止まる）。
    code: "423211", name: "東彼杵町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "予算書は掲載されておらず、予算概要の表は新設の款の前年度が「－」で、表の上の円グラフのラベルも同じページにあるため、こちらの抽出が款別の額を正しく読めない。",
    url: "https://warp.ndl.go.jp/collections/timemap/https://www.town.higashisonogi.lg.jp/gyoseijoho/zaisei/yosan/1431.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 中種子町（465011）R6〜R2。年度ページは古い年度を消していく方式で、R6 は R7 と同じ ippankaikei.pdf に上書きされた。R4〜R2 の r0Ntousyo.pdf は 404。
    //   Wayback は予算書 PDF を捕捉していない。WARP は捕捉があるが館内限定公開（館外から 403）。R5 はファイル名も分からない。
    code: "465011", name: "中種子町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は町のウェブサイトから消えていて、国立国会図書館の保存（WARP）は館内限定公開、Wayback Machine にも無い。広報なかたねの予算特集は万円単位で歳入の款をまとめている。",
    url: "https://town.nakatane.kagoshima.jp/zaisei/machinojoho/yosan-zaise/yosan-kessan/yosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  {
    // 綾町（453838）R8・R6・R5・R4・R2。財政課のページの予算資料は R7（9578.html・2025-09-04 公開）だけ。WARP の財政課ページの写し（2023-06〜2026-06）にも R7 以外は無い。
    code: "453838", name: "綾町", dataset: "budget", fiscalYears: ["R8", "R6", "R5", "R4", "R2"],
    categories: ["no-material"],
    reason: "財政課のページで款別に前年度当初と比べた予算資料は令和7年度の「一般会計予算資料」と令和3年度の「町政だより」第50号だけで、この年度のものは財政課のページにも、国立国会図書館が保存した財政課のページの写しにも無い。",
    url: "https://www.town.aya.miyazaki.jp/soshiki/zaiseika/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-196",
  },
  // ---- 第178巡ここまで ----
  // ---- 第175巡（§13-193）----
  {
    // 大郷町（044229）。「町の予算・決算」の当初予算は R8〜R1 とも広報おおさと5月号の見開き「大郷町の予算」だけ（款別は横棒グラフの当年度額・万円・
    //   小さい款は「その他」・前年度の款別額なし）。R6〜R1 はスキャン。予算書・概要は現行サイトにも Wayback にも無い。
    code: "044229", name: "大郷町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・当初予算の概要が掲載されていない。広報紙の当初予算の記事は、款ごとの当年度額を万円に丸めた棒グラフで、小さい款を「その他」にまとめ、款ごとの前年度の額が無い。",
    url: "https://www.town.miyagi-osato.lg.jp/soshiki/zaisei/yosan-kessan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 大江町（山形 063240）。予算の概要（R8〜R2・H31）の歳入で、款5 株式等譲渡所得割交付金が「番号＋上段／金額だけの行／下段」の3行組で、
    //   kanIndentMax に金額行が捨てられ Σ差 −1。kanFragmentsIndented でも直らない（#553）。歳出は読める。
    code: "063240", name: "大江町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算の概要は前年度と並べた款別の表を載せていて健全だが、歳入の一部の款が3行に折り返して金額だけの行が深く字下げされる組み方で、いまの読み取り処理では1つの款が落ちて合計が合わない。",
    url: "https://www.town.oe.yamagata.jp/government/information-statistics/zaisei/223",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 新地町（075612）R2。R8〜R3 は広報しんち4月5日号の見開きで収録済み。R2 号（koho2020.04.05.pdf）の表は前年度の列が無く、
    //   町税・地方交付税が内訳行に分かれ、通常予算／復興予算の別建て。
    code: "075612", name: "新地町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason: "この年度の広報紙の当初予算の表には前年度の列が無く、町税と地方交付税を内訳の行に分け、通常予算と復興予算を別に立てている。",
    url: "https://www.shinchi-town.jp/site/koho/koho-r020405.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 鋸南町（124630）R4・R3・R2。R8〜R5 は予算書の総括で収録済み。R4 3950.pdf・R3 5433_7064_misc.pdf・R2 2113.pdf は複合機のスキャン（テキスト層なし）。
    code: "124630", name: "鋸南町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は複合機でスキャンした画像だけで、文字として読み取れない。",
    url: "https://www.town.kyonan.chiba.jp/soshiki/6/7263.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 平泉町（034029）R7・R6。R4〜R2 は当初予算分析書で収録済み。R7・R6 は分析書・予算書ともテキスト層の無いスキャン。
    code: "034029", name: "平泉町", dataset: "budget", fiscalYears: ["R7", "R6"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算分析書と予算書は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.town.hiraizumi.iwate.jp/%e4%ba%88%e7%ae%97%e3%83%bb%e6%b1%ba%e7%ae%97-21555/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 平泉町（034029）R8・R5。分析書・予算書はスキャンに OCR の層が乗るが壊れている（R5 歳入 Σ −2,171,582・款名「款ヽ議｀云費」、R8 は合計行が見つからず throw）。
    code: "034029", name: "平泉町", dataset: "budget", fiscalYears: ["R8", "R5"],
    categories: ["broken-text-layer"],
    reason: "この年度の当初予算分析書と予算書は紙のスキャンで、上に乗った文字の層が壊れていて正しく読み取れない。",
    url: "https://www.town.hiraizumi.iwate.jp/%e4%ba%88%e7%ae%97%e3%83%bb%e6%b1%ba%e7%ae%97-21555/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 弥彦村（153427）R7・R6・R5。予算書の第1表・事項別明細書は文字がアウトライン化された図形（テキスト層・画像・フォントとも0）。説明書には前年度と並べた款別の表が無い（R7 p.63 の款別性質別財源内訳は当年度だけ）。
    code: "153427", name: "弥彦村", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "この年度の予算書は、文字が図形として描かれていて読み取れない。予算の説明書には、前年度と並べた款別の表が無い。",
    url: "https://www.vill.yahiko.niigata.jp/administration/?category=119",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 弥彦村（153427）R2。予算書・説明書・概要がすべて JBIG2 のスキャン。
    code: "153427", name: "弥彦村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書・説明書・概要は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://www.vill.yahiko.niigata.jp/administration/?content=268",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 三川町（064262）R8。概況 R8gaikyo_11.pdf の款8 自動車取得税交付金（当年度空欄・前年度 1・増減率だけ）が落ちて前年度 Σ −1（#554）。
    code: "064262", name: "三川町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["parser-unsupported"],
    reason: "町の概況の当初予算の表は健全だが、当年度が空欄で前年度の額だけがある款の行を、いまの読み取り処理では拾えず、款が1つ欠ける。",
    url: "https://www.town.mikawa.yamagata.jp/town/matisiryou/gaikyou.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 三川町（064262）R7。概況の令和7年版が見当たらない（WARP: R6 版の掲載が 2026-04 まで、2026-07 から R8 版）。わかりやすい予算書・町政資料は円グラフと説明文だけ。
    code: "064262", name: "三川町", dataset: "budget", fiscalYears: ["R7"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の版の町の概況は、町のウェブサイトにも国立国会図書館の保存した写しにも見当たらない。同じ年度のわかりやすい予算書と町政資料は円グラフと説明文だけで、前年度と並べた款別の表が無い。",
    url: "https://www.town.mikawa.yamagata.jp/town/matisiryou/gaikyou.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 最上町（063622）R3。予算の概要（2023-02-13_13-49-42_2.pdf）は DocuCentre-V C4476 のスキャンでテキスト0文字。
    code: "063622", name: "最上町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason: "この年度の予算の概要は紙をスキャンした画像で、文字として読み取れない。",
    url: "https://town.mogami.lg.jp/admin/03koukai-shiryou/01soumu-data.php",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  {
    // 最上町（063622）R7〜R4。公開資料のページにも予算の概要のページにも掲載が無く、Wayback の 2023-02-11〜2026-01-18 の取得分でも一度も載っていない。
    code: "063622", name: "最上町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4"],
    categories: ["no-material"],
    reason: "この年度の予算の概要は、確認日の時点で町のウェブサイトに掲載が無く、2023年2月以降のインターネットアーカイブの取得分にも載っていない。",
    url: "https://town.mogami.lg.jp/admin/03koukai-shiryou/01soumu-data.php",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-193",
  },
  // ---- 第175巡ここまで ----
  // ---- 第177巡（§13-195）----
  {
    // 大紀町（244716）R8〜R3。予算のページ（/gyoseijoho/gyozaisei/1493.html）の「一般会計予算書【当初】」は6年度とも複合機（ApeosPort-VI・DocuCentre-VI C7771）のスキャンで、
    //   pdffonts 0件・pdftotext の出力が空。広報たいき5月号の「予算のあらまし」は円グラフで前年度の額が無い。R2 は予算のページに無い（載せない）。
    code: "244716", name: "大紀町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["scanned-image"],
    reason: "予算書が紙をスキャンした画像で、文字の情報が入っていない。広報紙の予算の記事は円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.town.taiki.mie.jp/gyoseijoho/gyozaisei/1493.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-195",
  },
  {
    // 多賀町（254436）R8〜R2。予算書はウェブに無い。「まちの予算」第１表の歳入は款3「県税交付金」に法定の交付金の款（地方消費税・利子割・配当割・株式等譲渡所得割・法人事業税・環境性能割）を束ねた16区分。
    //   ⚠ try-parse は kanIndentMax:2 で Σ差0・款名クリーンのまま素通りする（野洲 §13-102 と同じ静かに通る型）。歳出は款別で鎖も一致。R5 は表のページがスキャン画像。
    code: "254436", name: "多賀町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書はウェブに掲載されていない。予算の資料の歳出は款別の比較表だが、歳入は複数の交付金の款を「県税交付金」の1行にまとめた区分で、款別になっていない。",
    url: "https://www.town.taga.lg.jp/choseijoho/gyozaisei/4/1292.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-195",
  },
  {
    // 豊郷町（254410）R8〜R2。予算書・概要はウェブに無い。財政事情（5月版）の付表は、歳入が自主財源・依存財源の財源区分（6つの交付金を「県税交付金」に合算）、歳出が款別で、どちらも万円。
    //   ⚠ revenueHeaderExtra で小計行を落とすと財源区分のまま・万円を千円として Σ差0 で通る（偵察の実測）。11月版の補正状況の表は千円・款別だが前年度列が無い。
    code: "254410", name: "豊郷町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・当初予算の概要がウェブに掲載されていない。財政事情の公表の当初予算の表は、歳入を財源の区分にまとめていて款別でなく、金額も万円単位。",
    url: "https://www.town.toyosato.shiga.jp/0000000182.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-195",
  },
  {
    // 穴水町（174611）R8〜R2。予算・決算のページに予算書・概要が無い。旧サイト（Wayback）の R2〜R5yosan.pdf は広報4月号1ページの転載（会計別の総額・主な事業）。
    //   財政事情（旧サイト・R2〜R4）は当初・補正・繰越・現計の表で前年度当初の列が無い。広報あなみず4月号（R6〜R8）も総額と主な事業だけ。R6・R4・R3 は骨格予算（skeleton-budgets.ts）。
    code: "174611", name: "穴水町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・当初予算の概要が掲載されていない。広報紙の当初予算の記事は会計ごとの総額と主な事業だけで、款別の表が無い。",
    url: "https://www.town.anamizu.lg.jp/life/4/26/99/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-195",
  },
  {
    // 井手町（263435）R4〜R2。R8〜R5 は予算書参考諸表で収録済み。予算書・参考諸表の掲載は R5 から（R4〜R2 のファイル名は 404、Wayback の CDX にも無い）。
    code: "263435", name: "井手町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算参考諸表はウェブに掲載されていない（掲載は令和5年度から）。",
    url: "https://www.town.ide.kyoto.jp/soshiki/kikakuzaiseika/zaisei/yosansho/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-195",
  },
  {
    // 白川町（岐阜・215066）R6〜R2。R8・R7 は予算書の総括で収録済み。予算のページの初出は2025年（r6〜r4_yosansho.pdf は 404、WARP 20240508 の財務・会計一覧に予算のページが無い）。
    code: "215066", name: "白川町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書はウェブに掲載されていない（予算のページは令和7年度と令和8年度の予算書だけ）。",
    url: "https://www.town.shirakawa.lg.jp/chousei/zaimu/1002876.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-195",
  },
  {
    // 印南町（和歌山・303909）R8〜R4。R3・R2 は予算書の総括で収録済み。R8・R7・R5・R4 は総括の歳出ページ（物理 p.8）の文字がアウトライン化（フォント0・画像0。R4 は p.8 だけ）、
    //   R6 は p.1〜99 がすべてアウトライン化。try-parse は「p.8: 「歳出」の見出しがありません」で throw（静かには通らない）。当初予算の概要に款別の前年度比較表は無い。
    code: "303909", name: "印南町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["broken-text-layer"],
    reason: "予算書の歳出の総括のページ（令和6年度は予算書の大部分）が文字を図形にした形で作られていて、文字の情報が無い。当初予算の概要には款別の前年度との比較表が無い。",
    url: "https://www.town.wakayama-inami.lg.jp/0000001086.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-195",
  },
  // ---- 第177巡ここまで ----
  // ==== 第179巡（2026-12-10・docs/data-sources.md §13-197）====
  {
    // 大空町（015644）。財政課「当初予算状況」の年度ページ（H18〜R8）の添付は「今年のまちの予算」1件だけで、予算書は無い。
    //   p.3 の一般会計予算の内訳は当年度の万円だけで、歳入は複数の款を「各交付金等」にまとめる。p.7「前年度予算との比較」は千万円の棒グラフ。
    //   「財政状況公表（上）」（p.4 歳入状況調・p.5 歳出状況調・千円）に款別の当初予算額があるが1冊1年度分で前年度の列が無い（2列目は補正額）。
    code: "015644", name: "大空町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。毎年度の予算の概要は款別が当年度の万円だけで、歳入の複数の款をまとめており、前年度との比較はグラフだけ。財政状況の公表には款別の当初予算額があるが、1冊に1年度分だけで、前年度の額の列が無い。",
    url: "https://www.town.ozora.hokkaido.jp/machinoshirase/gyozaisei/1/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-197",
  },
  {
    // 当麻町（014541）。財政カテゴリ（/all-about/01/06）の7件に予算の資料が無く、サイト内検索で「当初予算」「予算書」は0件。
    //   予算は広報とうま5月号の特集だけ（R8〜R5 を確認）。歳入は「諸収入等」「その他」にまとめた円グラフ、歳出は当年度の万円と増減率だけで合計の行も無い。
    code: "014541", name: "当麻町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。予算は広報の特集だけで、歳入は款をまとめた円グラフ、歳出は当年度の額と増減率だけで、前年度の額が無い。",
    url: "https://www.town.tohma.hokkaido.jp/all-about/01/06",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-197",
  },
  {
    // 足寄町（016471）。財政情報（/kurashi/about-town/gyosei/zaisei/）は健全化判断比率・財務書類・交付金の使途などで、予算・財政事情の公表が無い。
    //   広報あしょろ5月号「まちの予算 主要事業」（R8・R7・R6・R4・R3・R2 を確認）は円グラフで当年度の額と構成比だけ、歳出は小さい款を「その他」にまとめる。
    //   前年度との比較は会計ごとの総額の増減だけ。R5 の特集の号は特定できていない。
    code: "016471", name: "足寄町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。款別の額は広報の円グラフだけで、当年度の額と構成比のみ（歳出は小さい款を「その他」にまとめている）。前年度との比較は会計ごとの総額だけ。",
    url: "https://www.town.ashoro.hokkaido.jp/kurashi/about-town/gyosei/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-197",
  },
  {
    // 八峰町（053490）R6〜R4。年度ページ（R6 /archive/p20240318140836・R5 /archive/p20230405143947・R4 /archive/contents-622）には予算書と補正だけで説明資料が無い。
    //   予算書は Producer「Microsoft: Print To PDF」の画像だけの PDF（テキストは全体で255〜1,231文字）。広報はっぽうの予算特集は前年度を「％増」だけで示す。
    code: "053490", name: "八峰町", dataset: "budget", fiscalYears: ["R6", "R5", "R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は画像だけの PDF で文字が入っておらず、款別の前年度の額がわかる説明資料もウェブに無い。",
    url: "https://www.town.happo.lg.jp/genre/kurashi/ghosei/zaisei",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-197",
  },
  {
    // 本別町（016462）R7〜R2。予算書をウェブに載せたのは R8（議会のページの第1回定例会の配布資料）が初めて。議会のページの Wayback（2021-03〜2025-05）と
    //   /web/ 配下の CDX（7,218 URL）に予算書・予算概要の PDF は無い。広報ほんべつは電子ブックの JPEG だけで、4月号の予算特集は歳出の当年度の円グラフだけ。
    code: "016462", name: "本別町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書がウェブに載ったのは令和8年度が初めてで、それより前の年度の予算書・予算の概要は見つからない。広報の予算特集は画像で、前年度の款別の額が無い。",
    url: "https://www.town.honbetsu.hokkaido.jp/web/parliament/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-197",
  },
  // ---- 第179巡ここまで ----
  // ==== 第187巡（2026-12-11・docs/data-sources.md §13-205）====
  {
    // 小清水町（015474）。財政のページ（/hotnews/category/125.html）は財政比較分析表・財務書類・「小清水町の家計簿」（決算）などで予算書・予算の概要が無い。
    //   款別の比較は広報こしみず4月号の見開き「其の2 一般会計歳入・歳出の内訳と当初予算の比較」（千円）だけで、歳入は「地方譲与税ほか」
    //   「諸収入」（財産収入・寄附金・繰越金・諸収入）に款をまとめた10区分。R8・R7・R6・R3 の号は文字がアウトライン化（フォント0・抽出1バイト）。
    code: "015474", name: "小清水町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "broken-text-layer"],
    reason: "予算書・予算の概要がウェブに無い。前年度当初と比べた款別の表は広報の見開きだけで、歳入は複数の款をまとめた10区分になっている。令和8・7・6・3年度の号は文字がアウトライン化されていて抽出できない。",
    url: "https://www.town.koshimizu.hokkaido.jp/hotnews/category/125.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  {
    // 羅臼町（016942）。「羅臼町の財政状況」（/pages/view/115）の「羅臼の台所事情」予算（R8〜R2）は町政だより掲載の1枚もの。
    //   一般会計の歳入・歳出は当年度の額（億・万円）だけで、前年度との比較は会計別の総額だけ。歳出は人件費を「職員費」として各款から分けた独自の区分。
    //   予算書・議会の予算議案は財政ページ・議会ページ・サイトマップに無い。
    code: "016942", name: "羅臼町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "町が公表する当初予算の資料は広報の1枚もので、款別の額は当年度だけで前年度当初の額が無い。歳出は人件費を「職員費」として各款から分けた独自の区分になっている。予算書はウェブに無い。",
    url: "https://www.rausu-town.jp/pages/view/115",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  {
    // 上ノ国町（013625）。サイトマップに予算のページが無く、「上ノ国町の財政」（/hotnews/category/165.html）は決算系だけ。
    //   広報かみのくに5月号の予算特集（R8 No.777・R7 No.765・R6・R5）は款別が円グラフの万円で前年度の額が無い。R4 は広報 2022年3〜7月号に予算特集が無い。
    //   議会だより217号 p.14「令和７年度各会計予算額」は会計別の当初比較だけ。R3・R2 の広報は確かめていない。
    code: "013625", name: "上ノ国町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算書・予算の概要がウェブに無い。款別の額は広報の円グラフだけで、万円に丸めた当年度の額しか無く前年度の額も無い。議会だよりの当初予算の比較は会計別で、款別が無い。",
    url: "https://www.town.kaminokuni.lg.jp/kouhou/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  {
    // えりも町（016098）。財政状況（/section/soumu/u9c3nn000000043t.html）の「えりも町の当初予算」（R8〜R2・R3 は骨格と6月補正後の2版）は
    //   一般会計の歳入が款別の円グラフ（当年度だけ）、歳出が性質別の円グラフだけで、前年度の比較は会計別の総額だけ。本文に「議会費」「民生費」は0件。
    //   議会だより第57号・広報えりも 2026年3〜5月号にも款別の歳出は無い。予算書はウェブに無い。
    code: "016098", name: "えりも町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "当初予算の概要は、歳出が性質別（人件費・物件費など）の円グラフだけで款別の歳出が無く、歳入も当年度の額だけで前年度の額が無い。予算書はウェブに無い。",
    url: "https://www.town.erimo.lg.jp/section/soumu/u9c3nn000000043t.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  {
    // 雄武町（015636）。「わかりやすい予算書・決算書」（/gyoseijoho/zaiseijoho/4164.html）の予算書（R8〜R3）は、歳入が町税・地方譲与税等・
    //   地方交付税・国・道支出金・町債・その他の6区分、歳出は労働費・諸支出金・予備費を「その他」にまとめた11行で、億・万円に丸める。
    //   R2 は単独の資料が無い。財政状況の公表は予算現額（補正後）で当初額も前年度額も無い。
    code: "015636", name: "雄武町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "ウェブにある当初予算の資料は住民向けの「わかりやすい予算書」だけで、歳入を6区分にまとめ、歳出も3つの款を「その他」にまとめているため款別になっていない。予算書はウェブに無い。",
    url: "https://www.town.oumu.hokkaido.jp/gyoseijoho/zaiseijoho/4164.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  {
    // 大間町（024236）。全公開情報の一覧（2017年分から）と企画経営課のお知らせに当初予算の資料が無い。財政状況の公表（前期・後期）は
    //   款別の予算現計額（9/30・3/31 時点の補正後）と収入済額で、当初額も前年度の列も無い。議会だより5月号は当初予算を文章で書くだけ。
    //   旧サイト /docs/ の Wayback の CDX にも予算書・予算の概要の URL は無い。
    code: "024236", name: "大間町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算を款別に前年度と並べた資料をウェブに出していない。財政状況の公表は補正後の予算現計額で当初額も前年度の額も無く、議会だよりは文章だけ。",
    url: "https://www.town.ooma.lg.jp/allpub_index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  {
    // 横浜町（青森県・024066）R2。予算書は R8〜R5 だけ掲載。R2 の財政説明書（/index.cfm/9,1157,c,html/1157/20200528-094159.pdf）p.3 の款別表は
    //   予備費が 1,000（p.5 の財源内訳と R3 の前年度列は 500）で、歳出合計 3,855,500 が歳入合計 3,855,000 と合わない（原典の誤植）。
    //   R2 の予算書は Wayback・WARP を確かめていない。
    code: "024066", name: "横浜町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason: "この年度の予算書はウェブに無く、財政説明書の款別の表は予備費の額と歳出合計が同じ資料の別の表・翌年度の前年度の額と合わない（歳入合計とも500千円ずれる）。",
    url: "https://www.town.yokohama.lg.jp/index.cfm/9,1157,27,150,html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  {
    // 厚真町（015814）R2。予算書は 2026-03-12 のサイト改修で消え、WARP の旧サイト（/office/content/uploads/…/9d08fc69a5cd9d36e190748aa7796af0.pdf）にだけある。
    //   歳入の総括（物理 p.15）は読めるが、歳出の総括（物理 p.16）と財源内訳（p.17）は文字コードの対応が壊れていて、款名が別の字に化け、金額が1つも抽出できない。
    //   第1表の歳出（p.8〜9）は読めるが前年度の列が無い。
    code: "015814", name: "厚真町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は、歳出の総括のページの文字が化けていて、款名も金額も抽出できない。予算書の第1表は読めるが、前年度の額の列が無い。",
    url: "https://warp.ndl.go.jp/web/20260108163722/https://www.town.atsuma.lg.jp/office/politics/finance/financial/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-205",
  },
  // ---- 第187巡ここまで ----
  // ---- 第181巡（§13-199）----
  {
    // 川北町（石川県）。予算書・予算説明書・予算概要はウェブに無い（財政ページ /gyosei1/soumu/entry-172.html とサイトマップで確認）。
    //   款別の当初予算額は「財政事情の公表（上半期）」（R8〜R2・千円・Σ差0）にあるが、列は当初・補正・現計・構成比で前年度の列が無い（郡上・本巣と同じ型）。
    //   広報かわきた4月号の当初予算特集は款別歳出が万円の円グラフで、款別の前年度額が無い。⚠ Wayback・WARP は見ていない。
    code: "173240", name: "川北町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は当初予算書・予算の概要をウェブに掲載していない。財政事情の公表（上半期）には款別の当初予算額があるが、前年度の額の列が無い。広報紙の当初予算の記事は款別の歳出を万円単位の円グラフで示すだけで、前年度の額が無い。",
    url: "https://www.town.kawakita.ishikawa.jp/gyosei1/soumu/entry-172.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 関ケ原町（岐阜県）。予算書・予算の概要はウェブに無い（財務のページ /4403.htm に予算の項目が無い）。
    //   款別の当初予算額は「財政事情の公表」下半期版 p.12/13「予算の補正状況」にある（R8〜R5・R3・R2 は Σ差0）が、前年度の列が無い（右隣は補正の列）。R4 はアウトライン化で文字が無い。
    //   議会だより「議会せきがはら」は前年度の額の列が R6 だけで、R8・R7・R5 は増減額だけ。歳入は交付金9款を1行にまとめる。
    //   ⚠ R8 の歳入2款（分担金及び負担金 2,772／使用料及び手数料 64,459）が財政事情と議会だより・広報（3,572／63,659）で食い違う（和は同じ）。⚠ WARP は見ていない。
    code: "213624", name: "関ケ原町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は当初予算書・予算の概要をウェブに掲載していない。財政事情の公表（下半期）には款別の当初予算額があるが、前年度の額の列が無い。議会だよりの当初予算の記事は、前年度の額の代わりに増減額だけを載せる年度が多く、歳入の交付金をまとめて1行にしている。",
    url: "https://www.town.sekigahara.gifu.jp/4411.htm",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 阿智村（長野県）。款別の当初予算は広報あち4月号の別冊「村の予算概要と村補助制度の概要」（R8〜R3・テキスト層あり）だけ。予算書はウェブに無い。
    //   列は［本年度予算額・増減額・増減率］で前年度額が無い（前年度＝本年度−増減額で手計算すると Σ・年度間とも一致）。歳入は自主財源・依存財源の小計「計」つきで、
    //   交付金類を「交付金」1行にまとめる。kofu-yosansho は増減額を前年度として読む（△ も落ちる）⇒ パーサ改修待ち。
    //   R4 は A3 見開き、R3 は1文字ずつ空白の入るテキスト層。R2 は資料が見つからない（年度ページは WARP で特定）。
    code: "204072", name: "阿智村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "parser-unsupported", "no-material"],
    reason: "村が公開している款別の当初予算の資料（広報の別冊「村の予算概要」・令和3〜8年度）は、前年度の額の代わりに増減額を載せ、歳入の交付金をまとめて1行にしている。前年度の額を本年度と増減額から計算して読む処理が無いため収録していない。令和2年度は資料が見つからない。",
    url: "https://www.vill.achi.lg.jp/soshiki/2/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 河津町（静岡県）R4・R3・R2。R8〜R5 は当初予算概要書で収録済み。
    //   R4・R3 は「2.1 歳出の状況（性質別）」と「2.2 歳出の状況（目的別）」が同じページにあり、2.1 の行も款に拾われて歳出 Σ が割れる（見出しの行から読み始めるオプションが無い）。
    //   R2（/2020/04/R2tosyoyosangaiyosyo.pdf）は歳入の前年度列「自動車取得税交付金 128,600」が町債行の写しとみられ前年度 Σ +120,800。H31 の資料がサイトに無く正しい値を原典で確かめられない。
    code: "223026", name: "河津町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["parser-unsupported", "format-mismatch"],
    reason: "令和3・4年度は当初予算概要書の性質別と目的別の歳出の表が同じページにあり、目的別の表だけを読む処理が無い。令和2年度は歳入の前年度の列に、町債の行の値を写したとみられる誤りが1か所あり、正しい値を原典で確かめられない。",
    url: "https://www.town.kawazu.shizuoka.jp/gyousei/zaisei-kyuyo/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 睦沢町（千葉県）R6・R5・R3・R2。R8・R7・R4 は予算書の総括で収録済み。
    //   R6（/2024/03/69d45ae3….pdf）・R5（/2020/03/a6abe4ca….pdf）・R3（令和３年度睦沢町一般会計P1-32.pdf）・R2（令和２年度一般会計予算書.pdf）はスキャン画像でテキスト層が無い。
    //   R3・R2 は現行の予算書ページからリンクされていないがファイルは現行サーバーにある（WARP 2021-05 の捕捉でリンク先を確認）。
    code: "124222", name: "睦沢町", dataset: "budget", fiscalYears: ["R6", "R5", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書がスキャン画像で、テキストが入っていない。",
    url: "https://www.town.mutsuzawa.chiba.jp/chousei/soshiki/zaisei/%e4%ba%88%e7%ae%97%e6%9b%b8.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 真鶴町（神奈川県）R5・R4・R3・R2。R8・R7・R6 は予算書の総括で収録済み。
    //   R5（Manazuru_yosansho_R5.pdf）は ToUnicode が欠け、見開きの経路が復号を通らない。手元で復号すると「観」が「ほ」に化けたまま通る（「商工ほ光費」）。
    //   R4（Manazuru_yosansho_R4.pdf）は Σ差0 で読めるが、R5 の前年度列と歳出3款（総務費・土木費・予備費）が食い違う（合計 3,548,000 は一致）。
    //     掲載版が議決前の原案かどうかを確かめられない（令和4年3月の審議結果がサイトに無い）ので載せない。
    //   R3・R2 は予算書の掲載が無い（掲載ページは 2024 年から）。NDL に冊子「真鶴町予算書 令和3年度」の書誌がある。WARP は見ていない。
    code: "143839", name: "真鶴町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer", "format-mismatch", "no-material"],
    reason: "令和5年度の予算書は文字の情報が壊れていて、款名を正しく読めない。令和4年度の予算書は、翌年度の予算書に載る前年度の額と歳出の3つの款で食い違い、議決後の額か確かめられない。令和2・3年度は予算書が掲載されていない。",
    url: "https://www.town.manazuru.kanagawa.jp/soshiki/zaimu/zaisei/2998.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 豊丘村（長野県）R8・R7・R6。R5〜R2 は当初予算説明資料で収録済み。
    //   歳入の表で構成比が整数で印字される行（R8 の村税 14・繰越金 9・環境性能割 0・村債 8、R7 の村債 8、R6 の地方交付税 37）があり、
    //   行ごとに整数の位置がずれて前年度の列を増減額で読む（当年度は Σ差0、前年度だけ割れる＝validate では warning 止まり）。
    //   前年度を行の最後の整数で取るオプションが要る（パーサ改修待ち）。歳出は3年度とも読める。予算書は全年度スキャン画像。
    code: "204161", name: "豊丘村", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["parser-unsupported"],
    reason: "当初予算説明資料の歳入の表で、構成比が整数で印字される行があり、前年度の額の位置が行ごとにずれる。こちらの抽出処理がこの並びに対応していない。",
    url: "https://www.vill.nagano-toyooka.lg.jp/19gyousei/02zaisei/01yosan/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 高山村（長野県）R8・R5〜R2。R7・R6 は区長会資料の「当初予算概要」で収録済み（R6 は WARP）。予算のページ・予算書はウェブに無い。
    //   R8 は区長会第1回の資料（31頁）に次第の「令和8年度当初予算概要について」の頁が入っていない。議会報153号 p.3 の款別は円グラフで前年度の列が無い。
    //   広報4月号（R2〜R8）の歳出は性質別だけ。区長会資料のページは WARP の初回捕捉が 2024-08 で R6 以降しか無い（前身ページの捕捉4回は様式類だけ）。
    code: "205435", name: "高山村", dataset: "budget", fiscalYears: ["R8", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村は予算書をウェブに掲載していない。款別に前年度と比べた表は区長会の配布資料に令和6・7年度分だけある。広報紙の当初予算の記事は歳出を性質別で示していて、議会報の款別の図には前年度の額が無い。",
    url: "https://www.vill.takayama.nagano.jp/docs/7089746.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  {
    // 長柄町（千葉県）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書（2112.pdf・Wayback 20211229013843・53.8MB）は表紙以外が 600dpi の画像でテキスト層が無い。
    code: "124265", name: "長柄町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "予算書がスキャン画像で、テキストが入っていない。",
    url: "https://www.town.nagara.chiba.jp/soshiki/2/51.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-199",
  },
  // ---- 第181巡ここまで ----
  // ---- 第174巡（§13-192）----
  {
    // 標茶町（016641）R6。R8・R7・R5〜R2 は収録済み。p.4 衛生費 1,911,520・土木費 965,287 ／ p.10 と R7 の前年度列は 1,590,095・1,286,712（±321,425）。
    code: "016641", name: "標茶町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "この年度の予算説明資料は、款別の表の衛生費・土木費が、同じ資料の款項目別の表と翌年度の資料の前年度の額と食い違い（合計は同じ）、どちらが正しいか資料の中で決まらない。",
    url: "https://town.shibecha.hokkaido.jp/gyousei/sesaku_keikaku_kouhyoushiryou/zaisei/yosansetsumei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // 三笠市（012220）。財政状況のページに予算の項目が無い。広報みかさ4月号「予算の概要」（H24〜R8）は会計別総額表と主な事業の一覧だけ。
    code: "012220", name: "三笠市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "市のウェブサイトに予算書・款別の予算資料が掲載されていない。広報紙の「予算の概要」は会計別の総額と主な事業だけで、款別の表が無い。",
    url: "https://www.city.mikasa.hokkaido.jp/hotnews/category/138.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // むかわ町（015865）。町長施政方針に付いた「予算の概要」（R1〜R8）だけ。R4 は6月の肉付け後の額（「骨格」の語は無い）。
    code: "015865", name: "むかわ町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。「予算の概要」は図解で、歳入を区分にまとめ、歳出を億円単位でまとめて載せ、前年度は差額だけで前年度の額が無い。",
    url: "https://www.town.mukawa.lg.jp/item/9531.htm",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // 安平町（015857）。資料編の前年度比較は会計別の総額だけ。R8 版は資料編が無い。Wayback の webopen 配下にも予算書は無い。
    code: "015857", name: "安平町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。「予算概要（主要事業）」の資料編は、歳入を財源の区分にまとめ、歳出の一部の款を「その他」にまとめ、どちらも前年度の額が無い。",
    url: "https://www.town.abira.lg.jp/gyosei/chomin-sankaku/18",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // 枝幸町（宗谷・015148。檜山の江差町 013617 とは別団体）。R8・R4 は骨格予算（skeleton-budgets.ts）。
    code: "015148", name: "枝幸町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。「当初予算の概要」の款別は円グラフの画像（万円単位）で、前年度とは増減率しか比べていない。令和3年度以前は予算資料の掲載が無い。",
    url: "https://www.esashi.jp/town/financial/yosan_kessan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // 白糠町（016683）。広報しらぬか4月号「まちの予算」R8〜R4（テキスト層なし）。R3・R2 は広報の一覧が無く未確認なので載せない。
    code: "016683", name: "白糠町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。広報紙の「まちの予算」は款をまとめた円グラフで、款ごとの前年度の額が無く、文字がテキストとして読み取れない。",
    url: "https://www.town.shiranuka.lg.jp/gyosei/category/nfml630000000dgl.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // せたな町（013714）。Wayback の町ドメイン 20,600 URL に予算書・予算概要は0件。R7 は暫定予算の後に5月の臨時会で本予算を可決。
    code: "013714", name: "せたな町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・款別の予算資料が掲載されていない（過去の掲載の痕跡も無い）。広報紙の予算の記事は歳出を性質別で示していて、款別になっていない。",
    url: "https://www.town.setana.lg.jp/government/zaisei/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // 江差町（檜山・013617。宗谷の枝幸町 015148 とは別団体）。R8 は骨格予算（skeleton-budgets.ts）。議会だより5月号の款別歳出は万円の円グラフで前年度なし。
    code: "013617", name: "江差町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。各会計予算のページは会計別の総額だけで、広報紙の予算の記事は歳出を性質別で示している。",
    url: "https://www.hokkaido-esashi.jp/modules/chousei/category0011.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // 田舎館村（023671）。広報いなかだて4月号 p.2〜3 の円グラフだけ。try-parse は合計行が見つからず throw。
    code: "023671", name: "田舎館村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は円グラフで、歳入をまとめた項目があり、款ごとの前年度の額が無い。",
    url: "http://www.vill.inakadate.lg.jp/docs/2012032100014/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  {
    // 深浦町（023230）。「当初予算の概要」H19〜R8。前年度と並ぶのは会計別の総括表だけ。R6・R4・R2 はテキスト層が無い。
    code: "023230", name: "深浦町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。「当初予算の概要」は歳入を独自の区分にまとめ、歳出を性質別で示した円グラフで、款別の表が無い。",
    url: "https://www.town.fukaura.lg.jp/doc/2019071800011/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-192",
  },
  // ---- 第174巡ここまで ----
  // ==== 第159巡（2026-12-10・docs §13-177）====
  {
    // 山ノ内町（205613）。財政状況のページ（/gyosei_joho/gyozaisei/1374.html）は決算・健全化判断比率・財務書類・予算の執行状況だけで、当初予算の資料が無い。
    //   予算の執行状況は予算現額（補正後）で前年度の列が無い。広報やまのうち4月号の予算特集は款を合算した円グラフ（万円）。
    //   過去の掲載: Wayback の CDX（ドメイン全体）で予算 PDF は旧サイトの H16〜H24 分だけ。WARP は未確認（2026-12-10）。R5 は骨格予算（長野県の一覧）。
    code: "205613", name: "山ノ内町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町は予算書・予算の概要をウェブに掲載していない。款別の数字がある財政事情の公表（予算の執行状況）は補正後の予算現額で前年度の列が無く、広報紙の予算特集は複数の款を合算した円グラフだけである。",
    url: "https://www.town.yamanouchi.nagano.jp/gyosei_joho/gyozaisei/1374.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-177",
  },
  {
    // 高森町（長野県・204030）R3。R8・R7 は予算書、R6〜R4・R2 は予算（案）の概要で収録済み。R3 は予算書がウェブに無く、概要（/docs/18303.html）の款別表に誤植がある。
    code: "204030", name: "高森町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason: "この年度は予算書がウェブに無く、予算（案）の概要の款別表は款番号が重複しており（歳入の7と17、歳出の7）、前年度の列も前年度の概要の当初額と8款で食い違って合計と合わない。",
    url: "https://www.town.nagano-takamori.lg.jp/docs/18303.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-177",
  },
  {
    // 珠洲市（172057）R6。R8・R7・R5〜R2 は収録済み。R6 は骨格予算（skeleton-budgets.ts）。
    //   市の R6 ページの「一般会計の状況」「全体資料」（/uploaded/attachment/8437.pdf・8441.pdf）は 27,537,000千円で Σ差0 のまま通るが、
    //   同じページの「当初予算の概要」（8844.pdf）の「令和６年度当初予算額（案）一覧」・石川県の R6 調査・R7 説明書の前年度列はどれも 29,805,000千円。
    code: "172057", name: "珠洲市", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "市が公開している款別の表は一般会計 27,537,000千円で、当初予算 29,805,000千円（市の当初予算（案）の一覧・県の調査・翌年度の予算説明書の前年度列が一致）と合わない。29,805,000千円の款別表はウェブ上に見つからない。",
    url: "https://www.city.suzu.lg.jp/soshiki/2/21144.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-177",
  },
  {
    // 朝日町（三重県・243434）R4〜R2。R8〜R5 は予算書の総括で収録済み。予算書のページ（genre 1680065805338）は WARP の最古の捕捉が 2023-05-25 で R5 から。
    //   R4〜R2 の款別は財政ページの「一般会計歳入／歳出当初予算の状況」（5年分の当初額の表・WARP）だけ。款番号が無く款名が2行に割れて金額行を挟み、既存パーサは throw する。
    code: "243434", name: "朝日町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material", "parser-unsupported"],
    reason: "この年度の予算書はウェブに掲載されていない。款別の当初額は5年分を並べた表にしかなく、款名が2行に割れる形をこちらの抽出処理が読めない。",
    url: "https://www2.town.asahi.mie.jp/www/genre/1680065805338/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-177",
  },
  {
    // 竜王町（253847）R7・R3。R8・R6・R5 は財政事情、R4 は予算の概要で収録済み。
    //   R7 の財政事情（zaisei_jijyou/r07_06ippan_tokubetsu.pdf）は第3表（歳入）が画像だけ（歳出の第6表は文字で読める）。
    //   R3 は財政事情（r03_06.pdf）・予算の概要（2021gaiyou.pdf）ともスキャン画像。広報の予算特集は万円の本文と円グラフだけ。
    code: "253847", name: "竜王町", dataset: "budget", fiscalYears: ["R7", "R3"],
    categories: ["scanned-image"],
    reason: "この年度の款別の表は画像だけで、文字として読み取れない（令和7年度は歳入の表、令和3年度は財政事情・予算の概要とも全体）。",
    url: "https://www.town.ryuoh.shiga.jp/machi/machi_data/machidata_zaimu.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-177",
  },
  {
    // 竜王町（253847）R2。予算の概要（yosan_gaiyou/2020gaiyou.pdf）は ToUnicode の化け（+0x3EAC の帯）。decodeGarble の文字マップに
    //   欄見出しの「元」（U+0D96）が無く throw する。款名・金額は偵察の自作の復号で全件読めた（推定）。パーサ改修の巡で扱う。
    code: "253847", name: "竜王町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "この年度の予算の概要は文字の対応表が壊れていて、こちらの復号処理が対応していない字（欄見出しの1字）がある。",
    url: "https://www.town.ryuoh.shiga.jp/machi/machi_data/yosan_gaiyou/2020gaiyou.pdf",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-177",
  },
  // ---- 第159巡ここまで ----
  // ==== 第155巡（2026-12-10・docs §13-173）====
  {
    // 六戸町（024058）。予算・財政の分類（/category/bunya/chousei/yosan/）の予算の資料は「予算主要事業概要」R8・R7 だけで、中身は総額と主な事業。
    //   広報ろくのへ4月号の円グラフは歳出の款別の当年度額だけで前年度が無く、歳入は款をまとめている。財政説明書は予算現額（補正後）だけ。
    code: "024058", name: "六戸町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "町が出している予算の資料（予算主要事業概要・広報の円グラフ・財政説明書）のどれにも、款別の当初予算額を前年度の当初額と並べた表が無い。予算書はウェブに掲載されていない。",
    url: "https://www.town.rokunohe.aomori.jp/category/bunya/chousei/yosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  {
    // 岩手町（033031）。予算書・説明書・議案はサイトに無い。款別の当初予算額は年度ごとの「予算－令和N年度」ページの「歳入歳出予算執行状況」の
    //   「当初予算額(A)」列だけで、前年度列が無い（R8 の執行状況は 2026-12-10 時点で未掲載）。広報4月号の予算特集は万円・円グラフで、議会費などを「その他」にまとめる。
    code: "033031", name: "岩手町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算書が掲載されておらず、款別の当初予算額は年度ごとの予算執行状況の表にしか無く、前年度額と並べた表が無い。",
    url: "https://town.iwate.iwate.jp/town/gyosei/yosan-r7/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  {
    // 蔵王町（043010）。財政のページの「予算と決算」は広報ざおう4月号へのリンクだけで、記事の本体は JPG 画像（PDF 版も円グラフのラベル）。
    //   万円単位で、歳入は6区分にまとめ、前年度は総額の増減だけ。議会だよりの R8/R7 の棒グラフも歳入9区分・歳出に「その他」がある。
    //   Wayback の yosan/ 配下（51 URL）にも予算書・予算の概要は無い。
    code: "043010", name: "蔵王町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・予算の概要がウェブに掲載されていない。広報と議会だよりの当初予算の記事は、款をまとめた円グラフ・棒グラフの画像で、金額は万円単位。前年度の額は総額か、款をまとめた区分ごとにしか無い。",
    url: "https://www.town.zao.miyagi.jp/kurashi_guide/shisaku_machi/shisaku_machi/yosan/zaisei_index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  {
    // 山元町（043621）。財政のページ（/soshiki/3/27790.html）の「当初予算の概要」は広報やまもと5月号の記事の抜き刷りで、R3〜R8 は画像だけ（テキスト層なし）。
    //   歳出は7款＋「その他」（議会費・労働費・商工費・消防費・災害復旧費など）、金額は万円、前年度は総額だけ。予算書は町のサイト・議会・報道発表のどこにも無い。
    //   R8・R4 は骨格予算（skeleton-budgets.ts）。
    code: "043621", name: "山元町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "当初予算書・款別の予算表がウェブに掲載されていない。広報の当初予算の記事は、款を「その他」にまとめた円グラフで、前年度の額は総額だけ。",
    url: "https://www.town.yamamoto.miyagi.jp/soshiki/3/27790.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  {
    // 南三陸町（046060）R7〜R2。R8 は予算書の総括で収録済み。R7〜R2 の一般会計予算書（20250317-132656.pdf ほか）は複合機（RICOH）でスキャンした画像 PDF で、
    //   テキスト層が無い（pdftotext が1バイト）。年度ページは R8〜H25 まで揃っている。
    code: "046060", name: "南三陸町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の一般会計予算書は紙をスキャンした画像の PDF で、文字として読み取れない。",
    url: "https://www.town.minamisanriku.miyagi.jp/chosei/shisaku-keikaku/2/1/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  {
    // 松島町（044016）R7・R3・R2。R8・R5・R4 は各種会計予算説明書の総括で収録済み。R7（/uploaded/attachment/4904.pdf）は Illustrator で書き出した
    //   ページ画像だけ（フォント0件）、R2（旧サイト 29636 の PDF・Wayback）は複合機のスキャン（CCITT）。
    code: "044016", name: "松島町", dataset: "budget", fiscalYears: ["R7", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算説明書はページ全体が画像の PDF で、文字として読み取れない。",
    url: "https://www.town.miyagi-matsushima.lg.jp/page/1719.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  {
    // 松島町（044016）R3。旧サイト 31564 の PDF（Wayback 20220419130942・約14.8MB）は Microsoft Print To PDF 製で、フォント0件・画像0件・曲線の描画命令が約108万
    //   ＝文字がアウトライン化されている（20251116 の捕捉は約5MB で途中で切れている）。
    code: "044016", name: "松島町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算説明書は文字が図形として描かれていて、文字として読み取れない。",
    url: "https://web.archive.org/web/2022/https://www.town.miyagi-matsushima.lg.jp/index.cfm/7,31564,77,236,html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  {
    // 松島町（044016）R6。旧サイトの年度ページ（38772）の Wayback の写しはあるが、PDF 3本（20240319-103009 説明書・-103030 予算書・-102945 予算ナビ）は
    //   CDX が0件。WARP には捕捉があるが館内限定公開。現行サイトの予算の一覧は R8・R7 だけ。
    code: "044016", name: "松島町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["no-material"],
    reason: "この年度の予算説明書は発行元のサイトから消えていて、ウェブで読める写しも見つからない。",
    url: "https://www.town.miyagi-matsushima.lg.jp/life/6/28/105/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-173",
  },
  // ---- 第155巡ここまで ----
  // ---- 第176巡（§13-194）----
  {
    // 西伊豆町（223069）。財政の索引（/kakuka/soumu/gyouzai/zaisei.html）は財政事情・財政状況資料集・健全化判断比率だけで、予算書・予算の概要は無い（Wayback の CDX でも過去に0件）。
    //   財政事情報告書（6月報告）は款別の当初予算額があるが前年度列が無い（R7 下半期〜R1 下半期の11本で「前年」0件）。広報にしいず4月号は歳出が当年度だけ・歳入は円グラフ。
    code: "223069", name: "西伊豆町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・当初予算の概要が掲載されていない。款別の当初予算額が載る財政事情報告書と広報紙には、前年度の額が無い。",
    url: "https://www.town.nishiizu.shizuoka.jp/kakuka/soumu/gyouzai/zaisei_jijou.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-194",
  },
  {
    // 南部町（山梨県・193666）。財政課「町の予算詳解」（R8〜R2）・議会だより・広報なんぶの当初予算の記事は円グラフ（万円・「その他」にまとめた款あり・款ごとの前年度額なし）。
    //   予算詳解・議会だよりの PDF は日本語フォントに ToUnicode が無くテキスト層が化けている（「南部町」「議会費」0件）。予算書はウェブに無い。
    code: "193666", name: "南部町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "broken-text-layer"],
    reason: "町のウェブサイトに予算書が掲載されていない。予算の解説資料と広報紙の当初予算の記事は円グラフで、款ごとの前年度の額が無く、PDF の文字も化けている。",
    url: "https://www.town.nanbu.yamanashi.jp/kakuka/zaisei/yosansyokai.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-194",
  },
  {
    // 立科町（203246）。財政のページ（/gyoseijoho/gyozaisei/）は財政状況と「予算」（地方消費税の使途の1件だけ）で、予算書・予算の概要は無い。
    //   当初予算の款別は広報たてしなの予算特集だけ: 億・万円の丸め（「端数調整」）・款番号なし・前年度額なし（増減額だけ）・歳入の交付金類はまとめた行。R8 は文字の層が無い。
    code: "203246", name: "立科町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・当初予算の概要が掲載されていない。広報紙の当初予算の記事は万円単位に丸めた額で、前年度の額が無く、歳入の交付金はまとめて載せている。",
    url: "https://www.town.tateshina.nagano.jp/gyoseijoho/gyozaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-194",
  },
  {
    // 大島町（東京都・133612）。「東京都大島町予算資料」p.2 一般会計歳入・p.3 目的別歳出（千円・テキスト層あり）。当年度総額と前年度総額のあいだに
    //   一般財源（歳出は財源内訳も）の列が挟まり、空欄のセルで整数が詰まって前年度の添字が行ごとに動く。既定の推測は前年度に一般財源を読む（R8 歳入は Σ差0 で通る）。
    //   文字が回転して描かれ、座標で列を選ぶ指定も合わない ⇒ issue #551。
    code: "133612", name: "大島町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算資料には款別の当初予算と前年度の額があるが、表の列の並びがこちらの読み取り処理に合わず、前年度の額を正しく読み分けられない。",
    url: "https://www.town.oshima.tokyo.jp/soshiki/seisaku/yosan12.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-194",
  },
  {
    // 昭和村（群馬県・104485）R6〜R2。予算書のページ（/kurashi/gyousei/yosansho/）は R7 から開設で、R8・R7 だけ（収録済み）。同じ規則の R06〜R02 の URL は 404。
    //   広報しょうわ4月号の当初予算特集は円グラフで、款ごとの前年度額が揃っていない。
    code: "104485", name: "昭和村", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書はウェブに掲載されていない（予算書のページは令和7年度から）。広報紙の当初予算の記事は円グラフで、款ごとの前年度の額が揃っていない。",
    url: "https://www.vill.showa.gunma.jp/kurashi/gyousei/yosansho/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-194",
  },
  {
    // 南伊豆町（223042）R5。一般会計予算（R5ippan0.pdf）は ToUnicode の無い化けた PDF で、歳入の総括が見開き2ページ（款名と本年度額／前年度額と比較）。
    //   decodeGarble は通常の経路にしか掛からず、見開きの経路では復号されないため throw する（歳出は decodeGarble で読める）⇒ issue #552。
    code: "223042", name: "南伊豆町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["parser-unsupported", "broken-text-layer"],
    reason: "この年度の予算書は文字が化けた PDF で、歳入の表が2ページに分かれている。この組み合わせはいまの読み取り処理では読めない。",
    url: "https://www.town.minamiizu.shizuoka.jp/docs/2023032700012/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-194",
  },
  {
    // 南伊豆町（223042）R4〜R2。一般会計と特別会計を1冊にまとめた予算書（R4ippann.pdf・tousyoyosann.pdf・R2tousyoyosann.pdf）はスキャン画像（R4 は 300dpi CCITT）。説明資料もスキャン。
    code: "223042", name: "南伊豆町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書と説明資料はページ全体が画像の PDF で、文字として読み取れない。",
    url: "https://www.town.minamiizu.shizuoka.jp/docs/2022031600019/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-194",
  },
  // ---- 第176巡ここまで ----
  // ==== 第186巡（2026-12-11・docs/data-sources.md §13-204）====
  {
    // 上士幌町（016331）。財政状況（/page/00000065）は財政状況資料集と半期ごとの財政事情説明書（予算現額・収入済額で前年度の列なし）だけで、予算書・予算の概要は無い。
    //   広報かみしほろ4月号「まちの予算」（R8〜R2）はスキャン画像の PDF（テキスト層なし）で、款別はドーナツグラフ（万円・少額の款は「その他」）、款ごとの前年度額は無い。
    code: "016331", name: "上士幌町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "scanned-image", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事はスキャン画像で、款別はグラフだけで前年度の額が無い。財政事情説明書は補正後の予算現額で前年度の額が無い。",
    url: "https://www.kamishihoro.jp/page/00000065",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 奈井江町（014249）。財政状況（/town/zaisei/）は決算概要・財政状況資料集・財務書類・健全化計画だけで、予算の資料は無い（サイトマップ250リンクにも無い）。
    //   広報ないえ4月号（R8〜R2）の予算の頁は円グラフ（万円・歳出は「職員費」を別立てにし少額の款を「その他」にまとめる・款ごとの前年度額なし）。
    code: "014249", name: "奈井江町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフで、款をまとめており、款ごとの前年度の額が無い。",
    url: "https://www.town.naie.hokkaido.jp/town/zaisei/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 長万部町（013471）。「予算・決算」（/life/7/28/105/）は財務書類だけ。WARP の旧サイトの財政ページ（2016・2020）にも予算は無い。
    //   広報おしゃまんべ4月号の予算特集は当年度だけ（歳入は9区分にまとめる）、議会だより5月号は会計別の総額だけ。6月号の予算執行状況は補正後の現計。
    code: "013471", name: "長万部町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。確認できた年度（令和8年度・7年度）の広報紙の予算特集は当年度の額だけで歳入を区分にまとめており、議会だよりは会計ごとの総額だけ。",
    url: "https://www.town.oshamambe.lg.jp/life/7/28/105/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 佐呂間町（015521）。財政のページの「予算の状況」は「まちのしごと」（R8〜H25）だけで、歳入は独自のまとまり・歳出は性質別、前年度は総額だけ（R5〜R2 はテキスト層なし）。
    //   広報5月号の款別歳出は円グラフ（万円・前年度なし）、財政事情は補正後の予算額で前年度の列なし。
    code: "015521", name: "佐呂間町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。予算の資料は歳入を独自の区分、歳出を性質別にまとめた要約で、款別ではなく、前年度は総額だけ。",
    url: "https://town.saroma.hokkaido.jp/shoukai/zaisei/zaiseizizyou.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 由仁町（014273）。サイト（WordPress のメディア4,263件・投稿356件）に予算書・予算の概要は無い。旧サイトの財政ページ（Wayback 2021-12）にも無い。
    //   広報ゆに4月号「予算の概要」は万円・歳入は区分にまとめ・前年度は差額だけ（R8・R7 は画像）、R5 は骨格予算で会計別の総額だけ。R3・R2 の広報は未確認なので載せない。
    code: "014273", name: "由仁町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は万円で、歳入を区分にまとめており、前年度は差額だけ。",
    url: "https://www.town.yuni.lg.jp/chosei/kohoyuni-index",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 蘭越町（013943）。サイトに予算・財政の欄が無く、「まちからの公開資料」（約120件）にも予算書は無い。
    //   議会だよりの「会計別予算集計表」（R8〜R3）は会計ごとの総額だけ。広報6月号の予算執行状況は予算現額で款をまとめ、前年度の列が無い。
    code: "013943", name: "蘭越町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。議会だよりの予算の表は会計ごとの総額だけで、款別の内訳が無い。",
    url: "https://www.town.rankoshi.hokkaido.jp/administration/town/detail.html?content=287",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 中富良野町（014613）。サイトの全492ページに予算書・予算の概要は無い（財政カテゴリは健全化判断比率・財政状況資料集・財務書類など）。
    //   広報なかふらの4月号「令和N年度の予算」は会計別の総額の比較と一般会計の円グラフ（歳出は「給与費」を別立て）で、款ごとの前年度額は無い（R8・R6 を確認）。
    code: "014613", name: "中富良野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。確認できた年度（令和8年度・6年度）の広報紙の当初予算の記事は、前年度との比較が会計ごとの総額だけで、一般会計の内訳は円グラフだけ。",
    url: "https://www.town.nakafurano.lg.jp/hotnews/category/134.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 訓子府町（015491）。「訓子府町の予算」は最新年度だけの上書き式で、R8 だけ収録した（kunneppu-yosansho-r8）。
    //   R7〜R2 は現行サイト・Wayback（/fs/ 配下5,422 URL）・WARP（2020-04〜2021-01 の写しはファイルなし、その後は 2026-07 まで写しなし）のどこにも無い。
    code: "015491", name: "訓子府町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算のページは最新年度だけの上書き式で、令和7年度以前の予算書はウェブにも国立国会図書館・Internet Archive の保存にも無い。",
    url: "https://www.town.kunneppu.hokkaido.jp/life/kikaku/yosan.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 今金町（013706）。「各年度当初予算の概要」の年度一覧に R8 が無い（R7〜R2 は imakane-yosan-gaiyou-* で収録）。
    //   財政状況の公表・広報いまかね4〜6月号・まちづくり情報誌 No.46 にも予算の表は無い。
    code: "013706", name: "今金町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material"],
    reason: "令和8年度の予算の概要が、町のウェブサイトにまだ掲載されていない。",
    url: "https://www.town.imakane.lg.jp/gyousei/gyouseiinfo/zaisei/post_123.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 平取町（016021）。まちづくり課「予算概要書」は最新年度だけの上書き式で、R8 だけ収録した（biratori-yosan-gaiyousho-r8）。
    //   R7（WARP の写し・R7yosangaiyousyo.pdf）と R5（Wayback・WARP の写し・R5_yosangaiyou.pdf）の予算概要書は、歳入の款別表はあるが歳出は性質別だけで、目的別（款別）の表が無い。
    code: "016021", name: "平取町", dataset: "budget", fiscalYears: ["R7", "R5"],
    categories: ["format-mismatch"],
    reason: "予算概要書の歳出が性質別の表だけで、款別（目的別）の表が無い。",
    url: "https://www.town.biratori.hokkaido.jp/soshikikarasagasu/machizukurika/chiikisenryakukakari/1/10/1/2/2729.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  {
    // 平取町（016021）。R6・R4〜R2 の予算概要書は現行サイト・Wayback（ドメイン全体の CDX）・WARP のどこにも見つからない。広報びらとり4月号（2024年）は円グラフと特別会計の表だけ。
    code: "016021", name: "平取町", dataset: "budget", fiscalYears: ["R6", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算概要書の掲載ページは最新年度だけの上書き式で、この年度の予算概要書はウェブにも Internet Archive・国立国会図書館の保存にも見つからない。",
    url: "https://www.town.biratori.hokkaido.jp/soshikikarasagasu/machizukurika/chiikisenryakukakari/1/10/1/2/2729.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-204",
  },
  // ---- 第186巡ここまで ----
  // ==== 第185巡（2026-12-17・docs/data-sources.md §13-203）====
  {
    // 士幌町（016322）。財政状況（/town/detail.php?content=200）は財政状況資料集・健全化判断比率・財務書類だけで、予算書・予算の概要は無い。
    //   町民総合情報紙（予算説明書・content=1141）は2026年版だけで、歳入・歳出の内訳表は億・万円、款をまとめ（「総務費・議会費その他」「民生・衛生費」）、前年度は増減額だけ。
    //   広報しほろの「まちの主要な事業」は事業ごとの予算額だけ。R7・R5 の広報はスキャン画像。
    code: "016322", name: "士幌町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。町の予算説明書の款別の表は款をまとめて万円で載せ、前年度は増減額だけで、款ごとの前年度の額が無い。",
    url: "https://www.shihoro.jp/town/detail.php?content=200",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  {
    // 共和町（014010）。財政のカテゴリ（/administration/?category=49）に予算の項目は無く、「広報きょうわ予算特集号」（content=461・H26〜R8）だけ。
    //   款別の表は予算額（万円）と前年度対比（％）だけで、前年度の額が無い。歳入は「地方譲与税・法人事業税交付金・環境性能割交付金」などをまとめた行がある。
    //   R2〜R7 の特集号は ToUnicode の無いフォントで文字を読み出せない。
    code: "014010", name: "共和町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "broken-text-layer"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の予算特集号の款別の表は万円の額と前年度対比の率だけで、前年度の額が無い（令和2〜7年度は文字も読み出せない）。",
    url: "https://www.town.kyowa.hokkaido.jp/administration/?content=461",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  {
    // 新得町（016357）。財政のページ（/gyousei/koukai_kouhyou/soumu/zaisei/）は健全化判断指標・財務書類・財政状況資料集だけ。
    //   議会議案のページも一般会計予算の議案だけが載っていない（R8・R7・R6 で番号が抜ける）。広報しんとく4月号の予算特集は円グラフと億・万円の丸めた額で、
    //   歳入を「国・道支出金」「そのほか」にまとめ、前年度は増減額だけ。
    code: "016357", name: "新得町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフと丸めた額で、款をまとめており、款ごとの前年度の額が無い。",
    url: "https://www.shintoku-town.jp/gyousei/koukai_kouhyou/soumu/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  {
    // 標津町（016934）。財政状況（/administration/?category=55）は健全化判断比率・財政状況資料集・財務書類など6項目で予算は無い。
    //   広報しべつ4月号の予算特集（R8〜R2）は歳入を財源別、歳出を性質別で万円・前年度は増減額だけ。議会だよりの科目別は円グラフ（前年度なし）。
    code: "016934", name: "標津町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は歳出が性質別で、款別の表が無い。議会だよりの款別は円グラフで前年度の額が無い。",
    url: "https://www.shibetsutown.jp/administration/?category=55",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  {
    // 新冠町（016047）。R8〜R3 は niikappu-yosan-kanbetsu-* で収録。R2 の款別内訳（r2nendoyosan.pdf）はスキャン画像（pdffonts 0・CCITT 画像1枚）。
    code: "016047", name: "新冠町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "令和2年度の款別内訳はスキャン画像で、機械可読なテキストが無い。",
    url: "https://www.niikappu.jp/gyose/zaise/yosan.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  {
    // 大樹町（016411）。R8〜R3 は taiki-yosan-taiko-* で収録。R2 の予算大綱（R2taikou.pdf・WARP）は同型だが、ページの中身が回転描画で x の crop が効かず、
    //   ノンブル「‑ 4 ‑」「‑ 5 ‑」が歳入の款9・歳出の款8 の行頭に付いて行ごと欠ける（Σ で止まる）。
    code: "016411", name: "大樹町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "令和2年度の予算大綱はページ番号が款の行に重なって描かれており、いまの抽出では款が欠ける。",
    url: "https://warp.ndl.go.jp/web/20240410012906/https://www.town.taiki.hokkaido.jp/soshiki/soumu/zaisei/yosan.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  {
    // 鹿追町（016349）。R8・R7・R6・R4 は shikaoi-yosansho-* で収録。R5（2023yosansho.pdf）は総括の2ページ（物理 16・17）、
    //   R3（R3yosansyo.pdf）は歳入の総括（物理 15）にテキスト層が無い。R2 は議会の議事日程のページが 2020年6月以降の会議からで、予算書がウェブに無い。
    code: "016349", name: "鹿追町", dataset: "budget", fiscalYears: ["R5", "R3"],
    categories: ["scanned-image"],
    reason: "予算書の総括のページが画像で、機械可読なテキストが無い。",
    url: "https://www.town.shikaoi.lg.jp/gikai/nittei/R5/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  {
    code: "016349", name: "鹿追町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "令和2年度の予算書がウェブに無い（議会の議事日程のページは令和2年6月以降の会議から）。",
    url: "https://www.town.shikaoi.lg.jp/gikai/nittei/R3/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-203",
  },
  // ---- 第185巡ここまで ----
  // ---- 第180巡（2026-12-10・docs/data-sources.md §13-198） ----
  {
    // 色麻町（宮城・044440）。財政のページは健全化判断比率・財政状況資料集・財務書類・財政計画などだけで、予算書・予算の概要が無い。
    //   議会の定例会のページは議決結果と一般質問の通告書だけ。広報しかま4月号・議会だよりの当初予算の記事は万円の円グラフ・棒グラフで、款別の前年度額が無い。
    code: "044440", name: "色麻町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに当初予算の予算書・予算の概要が掲載されていない。広報紙と議会だよりの当初予算の記事は金額を万円に丸めたグラフで、款別の前年度の金額が無い。",
    url: "https://www.town.shikama.miyagi.jp/chosei/zaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 玉川村（福島・075027）。財政状況のページは健全化判断比率・財政状況資料集・地方消費税交付金の充当状況・財務書類だけ。Wayback の CDX にも予算書が無い。
    //   広報たまかわ4月号「当初予算のあらまし」は歳入が12区分（各種交付金・その他にまとめる）、歳出は諸支出金・予備費を「その他」にまとめた表。
    code: "075027", name: "玉川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報誌の当初予算の表は、歳入を款でない区分にまとめ、歳出の一部の款を「その他」にまとめているため、款別になっていない。",
    url: "https://www.vill.tamakawa.fukushima.jp/outline/finance.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 泉崎村（福島・074641）。財政情報のページに予算の資料が無い（サイト内検索「予算書」0件）。
    //   広報いずみざき4月号の当初予算の記事は円グラフで、歳出は当年度だけ（前年度は総額のみ）、歳入は自主財源・依存財源の区分で、合計行も無い。
    code: "074641", name: "泉崎村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報誌の当初予算の記事は円グラフで、款別の前年度の金額が無く、歳入は款別になっていない。",
    url: "https://www.vill.izumizaki.fukushima.jp/gyosei/zaiseijoho/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 草津町（群馬・104264。滋賀県草津市 252069 とは別）。財政状況のページは財務書類と財政状況資料集だけ。
    //   広報いでゆ4月号の当初予算の表は歳出・歳入とも上位5款と「その他」の6行（R8 は民生費と教育費も1行に合算）。
    code: "104264", name: "草津町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報誌の当初予算の表は、歳出・歳入とも金額の大きい5つの款と「その他」にまとめてあり、全部の款の額が取れない。",
    url: "https://www.town.kusatsu.gunma.jp/s001/100/030/1485405716712/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 大石田町（山形・063410）R8。予算書の公表は R8 から（ページ新設 2026年）。259ページすべての文字がアウトライン化されていて、pdftotext は改ページ記号だけ（フォント0・画像0）。
    //   R7 以前は WARP のサイトマップ・町政情報の一覧に予算のリンクが無いが、Wayback を確かめていないので載せない。
    code: "063410", name: "大石田町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["broken-text-layer"],
    reason: "予算書は文字が図形として描かれていて、文字として読み取れない。",
    url: "https://www.town.oishida.yamagata.jp/chousei/somu20260406.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 小国町（山形・064017。熊本県小国町 434248 とは別）。財政のページは財政状況等一覧表・財務書類・消費税の使途・公告だけ。
    //   予算書は役場で閲覧（旧サイトの H29 予算ページの記述）、「予算のあらまし」は駐在員文書で紙配布（広報おぐに 2026年4月号 p.7）。広報の予算記事は円グラフのラベルだけ。
    code: "064017", name: "小国町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない（令和8年度の予算のあらましは紙で配布すると広報誌に書かれている）。広報誌の当初予算の記事には款別の表が無い。",
    url: "https://www.town.oguni.yamagata.jp/life/5/25/91/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 楢葉町（福島・075426）。「予算・決算」のページは決算・財政状況資料集・財務書類だけ。WARP の収集 2019-07〜2026-10 のどの回にも予算の項目が無い。
    //   広報ならは4月号の「当初予算規模」は会計別の総額（一般会計は1行）だけ。
    code: "075426", name: "楢葉町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない（国立国会図書館の保存記録で2019年以降を確認）。令和3〜8年度の広報誌の当初予算の記事は会計別の総額だけで、款別の表が無い。",
    url: "https://www.town.naraha.lg.jp/admin/cat327/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 下仁田町（群馬・103829）R5。予算書（/soumu/content/R05_01_ippan.pdf）は Type3 フォントで ToUnicode が無く文字化けする（decodeGarble でも見出しが出ない）。
    //   代わりの「一般会計予算の概要」（R05_yosangaiyou.pdf）は前年度列の国庫支出金・県支出金が R4 当初と ±150 千円ずれる（合計は同じ）ので使わない。
    code: "103829", name: "下仁田町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は文字が化けていて、文字として読み取れない。予算の概要は前年度の欄の一部が前年度の当初予算と合わない。",
    url: "https://www.town.shimonita.lg.jp/soumu/m03/m11/m01/20211025151503.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  {
    // 下仁田町（群馬・103829）R2。予算書の総額・総括に、執行側の原案一部修正（5,178,000→5,176,000 千円・R2.3.18 可決）が赤字と取消線で重ね書きされ、
    //   テキスト層に修正前と修正後の両方の数字が入る（取消線の 436,971・188,840 などが前年度額として読まれて Σ が割れる）。
    code: "103829", name: "下仁田町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は、修正前の数字に取消線を引いて修正後の数字を重ね書きしてあり、テキストに両方の数字が入っていて正しく読み取れない。",
    url: "https://www.town.shimonita.lg.jp/soumu/m03/m11/m01/20211025151503.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-198",
  },
  // ---- 第180巡ここまで ----
  // ---- 第169巡（§13-187）----
  {
    // 赤平市（012181）。財政のページの「予算の概要」（8頁・テキスト層あり・R8〜H31 同型）だけ。金額は「１２０億８，５０７万円」の億・万円の表記で、
    //   kofu-yosansho は「億」で数字を2つに割って Σ が合わない（偵察の try-parse で実測）。予算書（事項別明細書）は市のサイトに無い。別海町（§13-168）と同じ型。
    code: "012181", name: "赤平市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公表されている「予算の概要」は金額が億・万円の表記に丸められていて、千円単位の款別の表が無い。予算書はウェブに掲載されていない。",
    url: "https://www.city.akabira.hokkaido.jp/docs/2013012300141.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  {
    // 東川町（014583）。款別の内訳は「予算の概要」（R4〜R2）と広報ひがしかわ4月号の予算特集（R5〜R8）にあるが、列は当年度の額と伸び率（％）だけ。
    //   予算書はウェブに無い。邑楽町 R4〜R2・若狭町・深谷市と同じ型。
    code: "014583", name: "東川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "款別の内訳は当年度の額と伸び率（％）だけで、前年度の額の列が無い。予算書はウェブに掲載されていない。",
    url: "https://higashikawa-town.jp/portal/machi/panel/70",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  {
    // 洞爺湖町（015849）R8〜R3。予算書はウェブに無い。「予算からみる洞爺湖町のしごと」は款を7つほどのグループにまとめたグラフと文章（R8 は6月の肉付け後の額）。
    //   広報とうやこ4月号は円グラフのラベルだけで款ごとの前年度額が無く、財政状況の公表は予算現額（補正後）で前年度の列が無い。
    //   R2 は Wayback に「予算からみる」があるが開いていない ⇒ 載せない。
    code: "015849", name: "洞爺湖町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・款別の予算の表がウェブに掲載されていない。町の予算の解説は款をまとめたグラフで、広報の当初予算の記事にも款ごとの前年度の額が無い。",
    url: "http://www.town.toyako.hokkaido.jp/town_administration/finance/zaisei001/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  {
    // 湧別町（015598）R8〜R6。財政のカテゴリに予算のページが無く、予算書・予算説明書・予算の概要のどれも無い。広報（2024〜2026年の予算・財政の号）と
    //   議会だよりは会計別の総額と主な事業だけ。R5 以前は Wayback が停止・WARP が 403（アクセス集中）で旧サイトを確かめていない ⇒ 載せない。
    code: "015598", name: "湧別町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material"],
    reason: "当初予算の款別の資料がウェブに掲載されていない。広報と議会だよりの予算の記事は、会計別の総額と主な事業だけ。",
    url: "https://www.town.yubetsu.lg.jp/administration/town/category/?category=16",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  {
    // 鰺ケ沢町（023213）。財政のページは決算・財政状況資料集・健全化判断比率・財務諸表だけで、予算書・予算の概要が無い（Wayback 2021-05-08 の財政ページにも無い）。
    //   広報あじがさわ4月号（R8〜R5 は p.6）の当初予算は万円の円グラフで、歳入は「地方譲与税など」に複数の款をまとめ、款ごとの前年度額は無い。
    code: "023213", name: "鰺ケ沢町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "一般会計の予算書・予算の概要がウェブに掲載されていない。広報の当初予算の記事は、万円単位の円グラフで歳入の款をまとめていて、款ごとの前年度の額が無い。",
    url: "https://www.town.ajigasawa.lg.jp/gyosei_jyoho/zaisei.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  {
    // 三戸町（024414）R5。「当初予算の概要」が全10頁スキャン画像（Wayback 2026-01-14 の写しも同じハッシュ）。予算書（テキスト層あり）は第1表（款・項）だけで前年度の列が無い。
    code: "024414", name: "三戸町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "この年度の当初予算の概要は全ページが画像で、テキストが入っていない。予算書は款・項の表だけで、前年度の列が無い。",
    url: "https://www.town.sannohe.aomori.jp/choseijoho/3_1/724.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  {
    // 大鰐町（023621）R3・R2。参考資料（R4 以降の款別比較表）の代わりに「一般会計財政状況」の円グラフ（％だけ・CCITT のスキャン画像）があるだけ。
    //   同じ年度ページの「当初予算の概要」にも款別の表は無い（概要文・主要事項・事業費）。予算書は WARP の旧予算ページにも無い。
    code: "023621", name: "大鰐町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image", "format-mismatch"],
    reason: "この年度は款別の比較表が無く、構成比（％）だけの円グラフのスキャン画像しか無い。当初予算の概要にも款別の表は無い。",
    url: "https://warp.ndl.go.jp/collections/timemap/http://www.town.owani.lg.jp/index.cfm/9,7237,49,html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  {
    // 厚岸町（016624）R6・R5。予算資料のページは最新年度の1冊を差し替える運用で、WARP の 2022-07〜2025-07 の捕捉は令和4年度のまま、
    //   r5／r6yosansiryou.pdf は WARP で 404・Wayback CDX にも無い。「予算状況」は第1表（款・項）だけで前年度の列が無い（R6 はテキスト層も崩れている）。
    //   R8・R7・R4〜R2 の予算資料は款別＋前年度当初で既存パーサに乗るが、発行元が自動取得に 403（Imperva）を返すため取得は人の判断待ち（§13-187）。
    code: "016624", name: "厚岸町", dataset: "budget", fiscalYears: ["R6", "R5"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の一般会計予算資料はウェブに掲載された記録が無い。予算状況は款・項の表だけで、前年度の列が無い。",
    url: "https://www.akkeshi-town.jp/gyosei/zaisei/yosanshiryou/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-187",
  },
  // ---- 第169巡ここまで ----
  // ---- 第183巡（§13-201）----
  {
    // 宜野座村（473138）。総務課「予算・財政」（/soshiki/1001/yosanzaisei/）は財務諸表・決算の概要・財政状況資料集・財務書類・健全化判断比率だけで、
    //   当初予算・予算書・予算の概要は無い。旧サイト（Wayback 2024-01 の総務課ページ）も地方消費税交付金の充当先・健全化判断比率だけ。
    //   議会だより（3月定例会の号）はテキスト層が無く、款別の予算表も無い。
    code: "473138", name: "宜野座村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイトに当初予算の資料（予算書・予算の概要）が掲載されていない。「予算・財政」のページにあるのは決算と財政状況の資料だけ。",
    url: "https://www.vill.ginoza.okinawa.jp/soshiki/1001/yosanzaisei/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 東串良町（464821）。「一般会計予算及び特別会計予算について」（/docs/2020052200010/）は R8〜H31 とも議決書＋第1表（款・項・本年度金額のみ）で前年度の列が無い。
    //   R8・R7・R4・R3・R2 はスキャン画像。事項別明細書の総括は公開されていない。財政事情の公表（R8〜H30 の17版）にも当初と前年度当初を並べた款別表は無い。
    code: "464821", name: "東串良町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "公開されている当初予算は議決書と第1表（款・項ごとの本年度の金額）だけで、前年度の額の列が無い。多くの年度はスキャン画像でもある。",
    url: "https://www.higashikushira.com/docs/2020052200010/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 龍郷町（465275）。「財政」ページの「一般会計・特別会計当初予算」（H25〜R8 の14年度）は、一般会計が款・予算額・構成比の単年度表で前年度列が無い
    //   （前年度比較は特別会計・公営企業会計の表だけ）。予算書・事項別明細書・予算の概要は掲載されていない。
    code: "465275", name: "龍郷町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "一般会計の款別の当初予算は単年度の表だけで、前年度の予算額と並べた表が公開されていない。",
    url: "https://www.town.tatsugo.lg.jp/somu/chose/yosan-zaise/zaise.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 南大隅町（464911）R3・R2。R8〜R4 は予算書の総括で収録済み。R3（ippanr3_1.pdf）は総括のページにテキスト層が無く、R2（ippanr2.pdf）は全ページがスキャン画像。
    code: "464911", name: "南大隅町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.minamiosumi.lg.jp/soumu/20190719.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 喜界町（465291）R5・R2。R5 の予算書（r5yosannsyo.pdf）は 1bit 画像でテキスト層が無い。R2 は予算書の掲載が無く、
    //   概要資料（r2sainyuusaisyutukessan.pdf）の歳入は自主財源・依存財源の区分にまとめられていて款別でない。
    code: "465291", name: "喜界町", dataset: "budget", fiscalYears: ["R5", "R2"],
    categories: ["scanned-image", "no-material", "format-mismatch"],
    reason: "令和5年度の予算書はスキャン画像で、文字のデータが入っていない。令和2年度は予算書が掲載されておらず、概要資料の歳入は款別になっていない。",
    url: "https://www.town.kikai.lg.jp/zaisei/machi/yosan-zaise/toshoyosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 苓北町（435317）R5〜R2。予算書・予算編成に関する説明書・財政事情の公表がすべて CCITT 白黒画像でテキスト層が無い（R4 の説明書だけテキストだが款別の表が無い散文）。
    code: "435317", name: "苓北町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はスキャン画像で、文字のデータが入っていない。財政事情の公表もスキャン画像で、文字のデータがある説明書（令和4年度）には款別の表が無い。",
    url: "https://reihoku-kumamoto.jp/kiji003829/index.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 和泊町（465330）R8・R6・R4。R8 は当初予算説明資料の別表1が画像・本文はアウトライン化、予算書もアウトライン化（フォント0）。
    //   R6 は説明資料の歳入（p.15）が画像で、予算書はアウトライン化。R4 は説明資料・予算書とも全ページスキャン。
    code: "465330", name: "和泊町", dataset: "budget", fiscalYears: ["R8", "R6", "R4"],
    categories: ["broken-text-layer", "scanned-image"],
    reason: "この年度の当初予算説明資料と予算書は、表が画像になっているか文字が図形に変換されていて、文字のデータとして読めない。",
    url: "https://www.town.wadomari.lg.jp/soumu/wadomaricho/yosan/yosan/yosan.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 伊仙町（465321）R2。予算書はウェブに無く、広報いせん 2020年6月号の款別表は廃款行「自動車取得税交付金（廃款）」の当年度が空欄で、
    //   既存の読み取り処理が前年度の 12,705 を当年度として拾う（error で止まる）。年度延伸のためのパーサ改修はしない方針。
    //   なお R2 の一般会計予算は3月定例会で成立せず、専決処分（5月の臨時会で不承認）で定まった。
    code: "465321", name: "伊仙町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "この年度の予算書はウェブに無い。広報紙の款別の表はあるが、廃止された款の行の書き方がほかの年度と違い、いまの読み取り処理では正しく読めない。",
    url: "https://www.town.isen.kagoshima.jp/mirai/kouhoushi/r_2.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  {
    // 小国町（熊本・434248）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書は総括のページ（p.11〜12）がスキャン画像でテキスト層が無い（H31〜H29 は全ページ画像）。
    code: "434248", name: "小国町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は、款別の総括のページがスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.kumamoto-oguni.lg.jp/gyoseijyoho/gyosei_kakukanojyoho/gyosei_somuka/gyosei_somuka_zaisei/352758",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-201",
  },
  // ---- 第183巡ここまで ----
  // ---- 第193巡（§13-211）----
  {
    // 久米南町（336637）R2。R8〜R3 は当初予算資料の総括表で収録済み。R2 の当初予算資料（r2yosanshiryo.pdf）は複合機のスキャン画像でテキスト層が無い。
    code: "336637", name: "久米南町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算資料はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.kumenan.lg.jp/administration/gyouzaisei/gyouzaisei/yosan.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  {
    // 奈義町（336238）R6。掲載ページ「予算書の公表」の「令和6年度当初予算書」のリンクが r07ippan.pdf（R7 と同じファイル）を指す。
    //   2024年の掲載ページにあった r06ippan.pdf は現行サイトで 404・Wayback に保存が無い。R6 として R7 のファイルを登録すると R7 の数字が静かに入る。
    code: "336238", name: "奈義町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["no-material"],
    reason: "この年度の予算書のリンクが別の年度（令和7年度）のファイルを指していて、この年度の予算書はウェブ上で見つからない。",
    url: "https://www.town.nagi.okayama.jp/gyousei/chousei/gyouzaisei/yosansyo.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  {
    // 勝浦町（徳島・363014）R2。R8〜R3 は予算書の総括で収録済み（R4・R3 は Wayback の写し）。財政カテゴリの一覧（Wayback 2021-12・WARP 2020-09）に
    //   R2 の当初予算の記事が無く、「令和２年度一般会計補正予算について」だけ。CDX にも当初予算書の PDF が無い。
    code: "363014", name: "勝浦町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書が町のウェブサイトに掲載されていない（過去の写しにも補正予算の記事しか無い）。",
    url: "https://www.town.katsuura.lg.jp/category/bunya/gyoseimachizukuri/zaisei/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  {
    // 神山町（363421）。財務状況（/docs/2025071500011/）の当初予算は広報用の1枚図「令和○年度の予算が決まりました」だけ（R8〜R2・R4 はスキャン）。
    //   歳入は9区分・歳出は8款と「その他」（議会費・商工費・災害復旧費・諸支出金・予備費を合算）で、前年度の列が無い。予算書・予算説明書はウェブに無い。
    code: "363421", name: "神山町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公開されている当初予算は広報用の1枚の図だけで、いくつかの款が「その他」にまとめられ、前年度の額の列が無い。予算書は掲載されていない。",
    url: "https://www.town.kamiyama.lg.jp/docs/2025071500011/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  {
    // 美波町（363871）。「美波町のわかりやすい予算書」（R8〜H29。中身を開いたのは R8〜H31）は歳出が款別の当年度額だけ、歳入は8区分の集約で、前年度の列が無い。予算書本体（約218ページ）はウェブに無い。
    code: "363871", name: "美波町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "公開されているのは「わかりやすい予算書」だけで、前年度の額の列が無く、歳入も款別でない。予算書は掲載されていない。",
    url: "https://www.town.minami.lg.jp/chosei/zaisei/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  {
    // 越知町（394033）。予算書・予算の概要の掲載が無い。広報おち4月号は歳入が財源別・歳出が性質別の円グラフ、議会だより5月号は款別の円グラフ（万円・当年度だけ・災害復旧費を合算。R7・R8 は会計の総額だけ）。
    code: "394033", name: "越知町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報と議会だよりの予算記事には、款ごとの前年度の額が無い。",
    url: "https://www.town.ochi.kochi.jp/soumu/564",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  {
    // 日高村（394106）。「村の財政」は財政状況資料集（決算）と財務書類だけ（WARP 2017・2020・2023 も同じ）。広報ひだか5月号の予算記事は歳出が当年度だけ（万円）・歳入は財源別。
    code: "394106", name: "日高村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報の予算記事は款ごとの前年度の額が無く、歳入も款別でない。",
    url: "https://www.vill.hidaka.kochi.jp/kurashi/category_page.cgi?CATEGORY_ID=6",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  {
    // 津野町（394114）。予算書・予算の概要がサイト（WordPress の全メディア・固定ページ・投稿）に無い。当初予算は議会だより5月号の円グラフ（万円・款別の前年度額なし）だけ。R4〜R2 の号はスキャン。R7 は骨格予算（skeleton-budgets.ts）。
    code: "394114", name: "津野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。議会だよりの予算特集は円グラフで、款ごとの前年度の額が無い。",
    url: "https://town.kochi-tsuno.lg.jp/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-211",
  },
  // ---- 第193巡ここまで ----
  // ---- 第195巡（§13-213）----
  {
    // 中札内村（016381）。予算のページ（/sonsei/gyousei/zaisei/yosan/）は冊子「予算の概要」（R8〜R2・H31）だけで、歳入は款をまとめた9区分の円グラフ、
    //   歳出は款別だが万円の円グラフで前年度の額が無く「前年度比＋2.0％」の増減率だけ。R7 はスキャン画像。予算書は3月定例会の議案に「別冊のとおり調製」とあるだけで掲載が無い。
    code: "016381", name: "中札内村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書が掲載されていない。冊子「予算の概要」は円グラフで、歳入は一部の款をまとめた区分、款別の前年度の額が無く増減率だけ。",
    url: "https://www.vill.nakasatsunai.hokkaido.jp/sonsei/gyousei/zaisei/yosan/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 様似町（016080）。行財政資料（/sesaku/index1.html）に予算が無い。款別を前年度と並べた資料は「令和6年度まちづくり予算」（お知らせの記事だけ）の1本で、
    //   その歳出表は目的別×性質別のマトリクスで款ごとの前年度の額が無い。R7・R8・R2〜R5 は町のサイトにも Wayback にも無い（残るのは H24・H20 の予算概要）。
    code: "016080", name: "様似町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。款別の予算資料は令和6年度の1年度分だけで、その歳出の表に款別の前年度の額が無い。",
    url: "http://www.samani.jp/sesaku/index1.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 美深町（014699）R2。R8〜R3 は「一般会計歳入歳出予算」で収録済み。R2 の同じ資料（と総括表）は複合機のスキャン画像（フォント0）。
    code: "014699", name: "美深町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算資料はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.bifuka.hokkaido.jp/cms/section/soumu/qlmcaj0000006e96.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 木古内町（013340）R5。R8・R7・R6・R4・R3・R2 は予算書の総括で収録済み。R5 の予算書（/files/00004800/00004803/一般.pdf）は全13ページがスキャン画像（フォント0）。
    code: "013340", name: "木古内町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.kikonai.hokkaido.jp/gikai/teireirinji/R5/dai1teirei.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 豊富町（015164）。財政のページ（/section/a7cug60000001gaz.html）に当初予算の款別資料が無い。広報とよとみ5月号 p.3 の当初予算は円グラフで、
    //   歳入・歳出とも一部の款を「その他」「労働費その他」にまとめ、前年度の額は会計別の総額だけ。町勢要覧（資料編）の当初予算の表は当年度だけ（R6 版なし）。
    code: "015164", name: "豊富町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算は一部の款を「その他」にまとめた円グラフで、款別の前年度の額が無い。",
    url: "https://www.town.toyotomi.hokkaido.jp/section/soumuka/lepd6s0000006kk4.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 鹿部町（013439）。行財政（/choseijoho/gyozaisei/index.html）に予算のページが無い。広報しかべ4月号の当初予算は円グラフ（万円・小さい款は「その他」）で前年度の列が無い。
    //   R8・R7 はテキスト層の文字コードが壊れ、R2 は画像だけ。議会だよりは会計別の総額だけ。
    code: "013439", name: "鹿部町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算は一部の款を「その他」にまとめた万円単位の円グラフで、前年度の額が無い。",
    url: "https://www.town.shikabe.lg.jp/choseijoho/gyozaisei/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 興部町（015610）。財政のページ（/cms/section/zeimu/nbm3tm00000003s6.html）に予算書・予算の概要が無い。広報おこっぺ4月号「予算決定」の表は
    //   「予算科目・予算額・増減率」で前年度の額の列が無く、歳入は利子割交付金〜地方特例交付金を「その他の交付金」にまとめた14行。
    code: "015610", name: "興部町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の表は前年度の額の列が無く、歳入の一部の款を「その他の交付金」にまとめている。",
    url: "https://www.town.okoppe.lg.jp/cms/section/zeimu/nbm3tm00000003s6.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 清里町（015466）R4。ほかの年度（R8・R7・R6・R5・R3・R2）は「予算の概要」の款別の表で収録できる見込みだが、robots.txt が PDF の置き場所を
    //   Disallow しているので取得の判断待ち（docs §13-213）。R4 の「令和4年度予算概要」（content_20241211_111155.pdf）は3ページ（表紙・編成方針・白紙）しかなく、
    //   目次が指す款別の表（P.8・P.9）が無い。旧サイト（Wayback 2022-05）の一覧にも R4 の概要は無く、広報きよさと 2022年4・5月号は会計別の総額だけ。
    code: "015466", name: "清里町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["no-material"],
    reason: "この年度の予算の概要は、款別の表のページが欠けていて、款別の金額が載っていない。",
    url: "https://www.town.kiyosato.hokkaido.jp/administration/?content=744",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  {
    // 増毛町（014818）R2。R8〜R3 は予算書の総括で収録済み。予算書を載せる「増毛町の予算について」のページは R3 のときに作られた（ページ id 1615966382＝2021-03）。
    //   WARP の企画財政課のページ（2020-07・2021-01）には「予算説明概要書」のリンクだけで、その款別は千万円単位のグラフ。
    code: "014818", name: "増毛町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書はウェブに掲載されていない。予算説明概要書の款別は千万円単位のグラフだけ。",
    url: "https://www.town.mashike.hokkaido.jp/division/kikakuka/1615966382.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-213",
  },
  // ---- 第195巡ここまで ----
  // ---- 第198巡（§13-216）----
  {
    // 九度山町（303437）R6〜R2。R8・R7 は予算書の総括で収録済み。予算書の公表ページ（/soumu/joho/yosan.html）に載っているのは R8・R7 だけで、
    //   R6〜R2 の推測名は 404。Wayback の捕捉は 2026-03 の1件だけ、WARP の旧財政ページ（2021〜2024）は財政状況・健全化判断比率だけで予算書なし。
    code: "303437", name: "九度山町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書が町のウェブサイトに掲載されていない（過去の写しにも無い）。",
    url: "https://www.town.kudoyama.lg.jp/soumu/joho/yosan.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // 芸西村（393070）R5〜R2。R8〜R6 は予算書の総括で収録済み。「予算」の区分（a02b10.php）は R6 当初から。サイト内検索の「当初予算」は R6〜R8 の3件だけ、
    //   WARP の 2021-06・2023-06 の村政・行政情報ページにも予算書へのリンクが無い。
    code: "393070", name: "芸西村", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書が村のウェブサイトに掲載されていない（予算の掲載は令和6年度から）。",
    url: "https://www.vill.geisei.kochi.jp/a02b10.php",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // 松野町（384844）R3。R8〜R4・R2 は予算書の総括で収録済み。R3 の予算書（attachment/3498.pdf）は総括の歳入に構成比が全角の「（５．７）」で並び、
    //   パーサが全角の「．」を小数点として読まず整数の金額に読んで歳入の Σ が割れる（throw 側。歳出は parenAltRows で通る）。
    code: "384844", name: "松野町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported"],
    reason: "この年度の予算書は構成比が全角の数字で書かれていて、いまの読み取り処理では歳入の款の金額を正しく取り出せない。",
    url: "https://www.town.matsuno.ehime.jp/site/zaisei/7783.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // 日吉津村（313840）R8・R2。R7〜R3 は収録済み。R8 は年度ページ（/予算-令和８年度/）が無く（404）、財政事情書は前年度列の無い表。
    //   R2 は年度ページが一度も作られていない（旧サイトの一覧は H27〜H31 の次が R3。WARP 2020-06・2021-03 の捕捉で確認）。
    code: "313840", name: "日吉津村", dataset: "budget", fiscalYears: ["R8", "R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算の資料が村のウェブサイトに掲載されていない。",
    url: "https://www.hiezu.jp/category/各課一覧/総務課（総務室）/財政/予算状況等/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // 大月町（高知・394246）。町のサイトに予算のページが無い（町政情報134件・行政情報85件の記事一覧に「予算」0件）。当初予算は広報おおつき4月号の円グラフ
    //   （当年度・万円・アウトライン化でテキスト層なし）と議会だよりの比較表（万円に丸め・歳入10区分・歳出11区分に款をまとめる。R7 の号はテキスト層なし）だけ。
    //   広報・議会だよりの中身を見たのは R8・R7 の号だけなので、R6 以前は載せない（Wayback の過去の一覧は 2023〜2025 にあるが中身は見ていない）。
    code: "394246", name: "大月町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙・議会だよりの当初予算の記事は、款をまとめた万円単位の図表で、款別の前年度の額が無い。",
    url: "https://www.town.otsuki.kochi.jp/index2.php",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // 仁淀川町（393878）。町のサイトの「財政」一覧（9件。Wayback 2024-01・2025-12 の版も同じ）は決算書・財務書類・財政状況資料集だけで予算の掲載が無い。
    //   広報によど川（2020〜2026 の84号）・議会だより第83号にも款別の表は無い。決算書の「当初予算額」の列は前年度当初との比較が無い（いの町 R4 と同じ扱い）。
    code: "393878", name: "仁淀川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "当初予算の款別の資料（予算書・予算の概要）が町のウェブサイトに掲載されておらず、広報誌・議会だよりにも款別の表が無い。",
    url: "https://www.town.niyodogawa.lg.jp/life/list.php?hdnSKBN=B&hdnKeyword=%E8%B2%A1%E6%94%BF&hdnJPN=%C6%FC%CB%DC%B8%EC",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // 土佐町（393631）R8〜R3。財政のページ（hdnKey=459）は財政状況資料集と社会保障財源化分の表（民生費1行）だけ。旧サイトの総務課ページ（WARP 2025-06）も同じ。
    //   当初予算は広報とさちょう4月号 p.2 の目的別歳出の円グラフ（千円・当年度のみ）で、前年度との比較は総額の増減だけ。R2 の4月号は中身を見ていないので載せない。
    code: "393631", name: "土佐町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の特集は、款別が円グラフ（当年度の千円と構成比）だけで、前年度との比較は一般会計の総額の増減しか無い。",
    url: "https://www.town.tosa.kochi.jp/life/detail.php?hdnKey=459",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // すさみ町（304069）R8〜R4。行財政のページ（/tyousei/08/）にも旧サイト（Wayback 2020-08 の /bunya/zaisei/）にも予算のページが無い。
    //   款別は広報すさみ4月号（R7 は5月号）の円グラフだけで、当年度の千円のみ・「地方譲与税等」「その他」に款をまとめ、前年度は本文の総額だけ。R3・R2 の広報は確かめられていない。
    code: "304069", name: "すさみ町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の円グラフは当年度の額だけで、款の一部をまとめていて、款別の前年度の額が無い。",
    url: "https://www.town.susami.lg.jp/tyousei/08/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  {
    // 牟岐町（363839）。財政のカテゴリ（現行・2025-02 改修後）は財務書類1件だけ、旧サイトの「予算」カテゴリの CDX も社会保障財源化分の表だけ。
    //   当初予算は広報むぎ5月号の円グラフ（当年度の千円・歳出「諸支出金・予備費」・歳入「諸収入他」にまとめる・前年度の款別なし。R8・R7・R5 を確認）。
    //   R6・R4 の号は見ておらず、R3 の号はテキスト層なし・旧サイトの本体は読めていないので、確かめた R8・R7・R5 だけを載せる。
    code: "363839", name: "牟岐町", dataset: "budget", fiscalYears: ["R8", "R7", "R5"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のサイトに当初予算の資料（予算書・予算の概要）が無い。広報紙の当初予算の記事は当年度の円グラフで、款の一部をまとめていて、款別の前年度の額が無い。",
    url: "https://www.town.tokushima-mugi.lg.jp/category/bunya/gyosei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-216",
  },
  // ---- 第198巡ここまで ----
  // ---- 第192巡（2026-12-11・docs/data-sources.md §13-210） ----
  {
    // 明日香村（294021）。款別の歳入歳出と前年度当初の比較は年度ページ（/gyosei_ippan_zaisei_ichiran_NNyosan.html）本文の HTML の表だけで、
    //   PDF の「当初予算の概要」は当年度の円グラフ（前年度列なし）。表は R8〜R4 は健全（Σ・年度間とも全款一致）。R3 の歳入は当年度列の11款以降が1行ずつずれ、
    //   R2 の歳入は両列とも Σ が合わない（原典の誤り）。HTML の款別表を読む処理が無い。ライセンスは「無断転載、使用はご遠慮ください」で要許可、リンクはトップ以外は事前協議。
    code: "294021", name: "明日香村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別の歳入歳出と前年度の額は、年度ページの本文の表（HTML）だけで公表されていて、PDF の当初予算の概要は当年度の円グラフだけ。いまの読み取り処理は HTML の表に対応していない。",
    url: "https://www.asukamura.jp/gyosei_ippan_zaisei_ichiran.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 和木町（353213）。行財政の一覧・企画総務課・サイトマップに予算書・予算の概要が無い。広報わき4月号の予算特集（R7・R6）は目的別が町民1人あたりの円と構成比だけで、
    //   歳入は集約した区分、前年度との比較は会計別の総額だけ。R8 は広報に予算特集が無く、議会だよりは構成比の円グラフだけ。
    code: "353213", name: "和木町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書と款別の予算資料がウェブに無い。広報の予算特集は、目的別が町民1人あたりの額と構成比だけで、前年度との比較は会計ごとの総額だけ。",
    url: "https://www.town.waki.lg.jp/life/5/5/44/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 吉賀町（325058）R5。予算書（yosan05.data/050301.pdf）は 126ページ中 28ページのテキスト層が空で、第１表と総括（p.9〜）がそれにあたる。pdfimages は0件＝アウトライン化。
    //   当初予算の概要（050001.pdf）の第1表・第4表は R3〜R5 の3年度並びで、既存の読み取り処理では本文の行を款として拾って止まる。
    code: "325058", name: "吉賀町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は、款別の総括のページの文字が図形に変換されていて、文字のデータとして読めない。",
    url: "https://www.town.yoshika.lg.jp/about/zaiseijohou/yosan05.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 筑北村（204528）R3・R2。一般会計予算書（R3 208p・R2 202p）はスキャン画像（フォント0）。R4 のような「当初予算資料」は掲載されていない。
    code: "204528", name: "筑北村", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はスキャンした画像で文字のデータが無く、款別の予算資料の掲載も無い。",
    url: "https://www.vill.chikuhoku.lg.jp/docs/3360.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 美郷町（島根・324485）R2。当初予算の概要は WARP（2021-07-20 の捕捉）だけにあり、歳入の科目別内訳一覧表の行が2行に割れ（増減額が下の行に落ちる）、
    //   空欄セルが2か所（法人事業税交付金の前年度・自動車取得税交付金の当年度）ある。当年度 Σ が 10,000 千円ずれて止まる。年度延伸のためのパーサ改修はしない方針。
    code: "324485", name: "美郷町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "この年度の当初予算の概要は、歳入の表の行が2行に割れていて空欄もあり、いまの読み取り処理では正しく読めない。",
    url: "https://warp.ndl.go.jp/20210721/20210720054536/https://gov.town.shimane-misato.lg.jp/about/zaisei/272",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 飯南町（323861）R3・R2。予算書のページ（総務課の「予算書の公表」）は R4 から。WARP の 2022-03 の旧サイトはサイトマップに「予算」「財政」が0件。
    code: "323861", name: "飯南町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書と款別の予算資料は、町のサイトにも国立国会図書館の保存した旧サイトにも見つからない。",
    url: "https://www.iinan.jp/soshiki/4/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 千早赤阪村（273830）R3・R2。予算のページの初出は R4（WARP の 2021-05・2022-05 の財政資料に予算の項目が無い）。
    code: "273830", name: "千早赤阪村", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書と款別の予算資料は、村のサイトにも国立国会図書館の保存した過去のサイトにも見つからない。",
    url: "https://www.vill.chihayaakasaka.osaka.jp/kakuka/soumu/hishozaisei/zaisei/nendobetu/yosan/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 由良町（303836）R7〜R2。予算書の掲載は R8 が初めて。WARP の旧ドメインの財政一覧（2022-03・2023-03・2025-03・2026-03-04）は財務書類・財政状況資料集・給与だけ、
    //   Wayback の CDX にも予算書は R8 しか無い。
    code: "303836", name: "由良町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書と款別の予算資料は、町のサイトにも国立国会図書館の保存した過去のサイトにも見つからない。",
    url: "https://www.town.yura.lg.jp/tyousei/06/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    // 下市町（294438）R8・R6〜R2。予算書のページは R8（0000001856）と R7（0000001709）だけで、R7 から掲載が始まった（WARP の予算書一覧の初回捕捉 2025-06-06 でも R7 だけ）。
    //   R8 の一般会計予算書（ippan.pdf・192p）は全ページ CCITT のスキャン画像でテキスト層が無い。
    code: "294438", name: "下市町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はスキャンした画像で、文字のデータが入っていない。",
    url: "https://www.town.shimoichi.lg.jp/0000001856.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  {
    code: "294438", name: "下市町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書と款別の予算資料は、町のサイトにも国立国会図書館の保存した過去のサイトにも見つからない（予算書の掲載は令和7年度から）。",
    url: "https://www.town.shimoichi.lg.jp/soshiki/1-9-0-0-0_8.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-210",
  },
  // ---- 第192巡ここまで ----
  // ---- 第194巡（§13-212）----
  {
    // 南種子町（465020）。財政のページ（/publicize/2.html）は財政状況資料集・地方消費税交付金の使途・随意契約・財務書類・固定資産台帳だけで、予算の項目が無い。
    //   Wayback の CDX（PDF 2,134件）にも予算書・予算の概要は無い。広報みなみたね4月号（R8〜H31）の当初予算の記事は、歳入を4区分＋その他、
    //   歳出を目的別9款＋その他＋予備費にまとめた表で、前年度の列が無い（総額の前年度比だけ）。
    code: "465020", name: "南種子町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の表は一部の款を「その他」にまとめており、前年度の額の列も無い。",
    url: "http://www.town.minamitane.kagoshima.jp/publicize/2.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 玄海町（413879）。財政のページ（/life/3/14/79/）に予算のページが無い。広報玄海の当初予算の記事は、R8・R7 が会計別の総額表、
    //   R6・R2 が自主財源／依存財源にまとめた円グラフと性質別の歳出、R5・R4 が総額と「当初予算の主なもの」だけで、款別の前年度の額が無い。
    //   款別と前年度当初を並べた資料は「平成30年5月度 玄海町財政状況」（WARP にだけ残る）の1本だけで、収録の範囲（R8〜R2）の外。
    code: "413879", name: "玄海町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は会計ごとの総額や円グラフで、款別の前年度の額が無い。",
    url: "https://www.town.genkai.lg.jp/life/3/14/79/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 大任町（406082）。財政状況のページ（/list00196.html）は財務書類4表と健全化判断比率だけで、旧サイト（Wayback 2009〜2023 の「町の財政」）にも予算の資料は無い。
    //   広報おおとう5月号（R5〜R8）の当初予算の円グラフは万円単位で一部の款を「その他」にまとめ、前年度との比較は総額の増減だけ。
    code: "406082", name: "大任町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の円グラフは一部の款を「その他」にまとめた万円単位の図で、款別の前年度の額が無い。",
    url: "https://www.town.oto.fukuoka.jp/list00196.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 木城町（454044）。行財政のページに予算のページが無く、財政事情は決算報告だけ。当初予算の款別は議会だより「きじょう」の「一般会計予算 歳入内訳／歳出内訳」だけで、
    //   歳入は10区分にまとめ（諸収入外・国・県支出金など）、金額は万円、歳出に合計行が無く、前年度は増減額だけ。R7（No.148）・R2（No.128）はスキャン画像。
    //   広報きじょう5月号の「当初予算の状況」は性質別の円グラフ。
    code: "454044", name: "木城町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "scanned-image"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。議会だよりの予算の表は、歳入が款別でなく、金額が万円単位で、前年度は増減の額しか無い。",
    url: "https://www.town.kijo.lg.jp/gyouseizyouhou/gyouzaisei/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 知名町（465348）R8〜R4。R3・R2 は予算書の総括で収録済み。R7〜R4 の予算書は全ページがフォント0（スキャン画像）、
    //   R8 は第1表（当年度の額だけ）と巻末にだけ文字があり、事項別明細書の総括（p.17・18）は画像。
    code: "465348", name: "知名町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は、款別の総括のページがスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.china.lg.jp/chosei/gyosei-unei/2/2255.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 与論町（465356）R2。R8〜R3 は予算書の総括で収録済み。R2 の予算書・歳入・予算の概要説明はページ全体が画像（フォント0）。
    code: "465356", name: "与論町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.yoron.jp/kiji00362/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 玉東町（433641）R8・R7。R6 は WARP の予算書で収録済み。R8・R7 の予算書は第1表と事項別明細書のページの文字が図形として描かれている（Tj 0・曲線約2万・フォント0）。
    code: "433641", name: "玉東町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は、款別の総括のページの文字が図形として描かれていて、文字のデータとして読み取れない。",
    url: "https://www.town.gyokuto.kumamoto.jp/list00206.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 玉東町（433641）R5〜R2。現行サイトの予算の記事は R8・R7 だけ（R6 の記事 kiji0031424 は 2024-07-18 作成で、のちに R8 の内容で上書き）。
    //   偵察が WARP で中身を確かめられた財政状況の一覧（2024年の写し）にも予算書の記事は無い（2021〜2023年の写しは WARP の「ページが見つかりません」で確かめられていない）。
    //   R2（2020年）は WARP の写しの範囲の外。広報ぎょくとうの当初予算の記事は総額だけ。
    code: "433641", name: "玉東町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要は、確認できた範囲（現在の町のウェブサイトと国立国会図書館の保存記録）では見つからない。広報紙の当初予算の記事は総額だけ。",
    url: "https://www.town.gyokuto.kumamoto.jp/list00206.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 美郷町（宮崎県・454311）R6。R8・R7・R5 は予算書の総括で収録済み。R6 の一般会計予算は「令和6年第1回定例会 議案等」（Ghostscript 製・544ページ）にしか無く、
    //   フォントが CID TrueType・Identity-H で ToUnicode が無いため、総括（p.187・188）の款名は化け、金額の数字はまったく抽出されない。
    code: "454311", name: "美郷町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算は議案集の PDF にしか無く、その PDF は文字のデータが壊れていて、款名と金額を読み取れない。",
    url: "https://www.town.miyazaki-misato.lg.jp/gikai/list00474.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  {
    // 美郷町（宮崎県・454311）R4〜R2。予算のページは R7 から、議案書のページは R5 からしか無い。広報みさと5月号の施政方針には総額と一部の款が文章で出るだけ。
    code: "454311", name: "美郷町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・議案書は町のウェブサイトに掲載されていない。広報紙には総額と一部の款の額が文章で書かれているだけ。",
    url: "https://www.town.miyazaki-misato.lg.jp/list00495.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-212",
  },
  // ---- 第194巡ここまで ----
  // ---- 第196巡（§13-214）----
  {
    // 豊浦町（015717）R6。R8・R7・R5・R3 は予算の概要で収録済み。R6 の当初予算案は3月の議会で否決され、3月26日に修正予算案（2事業は2か月分）が可決された。
    //   R6 の「予算の概要」の当年度の列は「６年度 5月補正反映後」で、当初予算の款別の額が載った資料がウェブに無い。
    code: "015717", name: "豊浦町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "この年度の予算の概要は、当年度の額が5月の補正予算を反映した後の額で、当初予算の款別の額が載っていない。",
    url: "https://www.town.toyoura.hokkaido.jp/hotnews/detail/00006041.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 豊浦町（015717）R4。骨格予算の年度（skeleton-budgets.ts）。予算の概要の当年度の列は表頭が「当初予算」のままだが、p.3 に「令和4年度一般会計予算総額（5月補正予算を含む）」とあり、5月の肉付け補正を含む額。
    code: "015717", name: "豊浦町", dataset: "budget", fiscalYears: ["R4"],
    categories: ["format-mismatch"],
    reason: "この年度は骨格予算で、予算の概要の当年度の額は5月の補正予算（肉付け）を含んだ額になっており、当初予算の款別の額が載っていない。",
    url: "https://www.town.toyoura.hokkaido.jp/hotnews/detail/00005843.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 豊浦町（015717）R2。予算の概要は百万円単位で、歳出の款の和が合計より 1（百万円）多い（丸め）。検証ゲートが error で止める。
    code: "015717", name: "豊浦町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason: "この年度の予算の概要は百万円単位に丸めた表で、歳出の款の額の合計が総額と一致しない。",
    url: "https://www.town.toyoura.hokkaido.jp/hotnews/detail/00005199.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 比布町（014559）R5・R4・R2。R8〜R6 は広報ぴっぷ4月号で収録済み。予算書はウェブに無い。
    //   R5・R4・R2 の広報は同じ表を載せているが、テキスト層の数字が ASCII の1字ずれ・漢字が固定の化け字（decodeGarble は「文字マップ外の化け字」で止まる）。
    code: "014559", name: "比布町", dataset: "budget", fiscalYears: ["R5", "R4", "R2"],
    categories: ["broken-text-layer"],
    reason: "予算書はウェブに無く、款別の表が載った広報紙は、この年度の PDF の文字のデータが化けていて、款名と金額を読み取れない。",
    url: "https://www.town.pippu.hokkaido.jp/cms/life/p1rhin0000002iwo.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 比布町（014559）R3。広報の款別の表は画像上にあるが、テキスト層に数字が無い。
    code: "014559", name: "比布町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["broken-text-layer"],
    reason: "予算書はウェブに無く、款別の表が載った広報紙は、この年度の PDF に表の数字の文字のデータが入っていない。",
    url: "https://www.town.pippu.hokkaido.jp/cms/life/p1rhin0000002iwo.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 浜頓別町（015121）R8。R7〜R2 は報道資料「当初予算（案）の概要」で収録済み。「予算」のページは R7〜H29 で、R8 の概要は掲載されていない（2026-12-17 時点）。
    //   広報はまとんべつ 2026年4月号は構成比（％）の帯グラフと文章だけ。R8 は骨格予算（skeleton-budgets.ts）。
    code: "015121", name: "浜頓別町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material"],
    reason: "この年度の当初予算の概要は町のウェブサイトに掲載されていない。広報紙の記事は構成比のグラフと文章だけで、款別の額が無い。",
    url: "http://www.town.hamatonbetsu.hokkaido.jp/town/detail.php?content=242",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 戸沢村（063673）R6〜R2。R8・R7 は当初予算概要書で収録済み。財政のページの当初予算書は R8・R7 の2年度だけで、
    //   旧サイト（Wayback 2021〜2026）・WARP（2023-04・2025-10 の版）にも予算の掲載は無い。広報とざわは円グラフ（万円・款をまとめたもの）。
    code: "063673", name: "戸沢村", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要は、確認できた範囲（現在と以前の村のウェブサイト、国立国会図書館の保存記録）では見つからない。",
    url: "https://www.vill.tozawa.yamagata.jp/gyoseijoho/gyozaisei_tokei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 只見町（073679）R2。R8〜R3 は広報ただみ4月号で収録済み。R2 の広報（A4 横1ページ）は版面が崩れて款名が化け（「分担金及び負担金法人事業税交付金」）、歳出は11款しか取れない。
    //   R2 の「当初予算の概要」（/File/2020/03/17/只見町当初予算の概要R2.pdf）は合計行「会計計」が表の先頭にある様式で、kofu-yosansho が読めない（issue #539 と同型）。
    code: "073679", name: "只見町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported", "broken-text-layer"],
    reason: "この年度の当初予算の概要は合計の行が表の先頭にある様式で、抽出処理が対応していない。広報紙の表は PDF の文字の並びが崩れていて、款名を正しく読み取れない。",
    url: "https://www.town.tadami.lg.jp/referenceroom/2019/10/003050.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  {
    // 鮭川村（063665）R2。R8〜R3 は広報さけがわ4月号で収録済み。予算書・予算の概要はサイトに無い。
    //   R2（2020年4月号 No.560）の歳入の表は款6 が「地方消費税交付金 1,800／0 皆増」、款7 が「自動車取得税交付金 53,000／52,000」と印字され、
    //   末尾に別の行「自動車取得税交付金 0／2,400 皆減」もある。R3 の前年度列（法人事業税交付金 1,800・地方消費税交付金 53,000）と H31 の当年度から見ると、
    //   款6・款7 に前年度（H31）の表の款名が残ったまま印字された誤植（款8 は正しく「環境性能割交付金 2,600」。法人事業税交付金の名前が表に無く、自動車取得税交付金が2行に出る）。金額と Σ は正しい。翌月号に訂正なし。
    code: "063665", name: "鮭川村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["format-mismatch"],
    reason: "予算書はウェブに無く、款別の表が載った広報紙は、この年度の歳入の表で2つの款に前年度の表の款名が残ったまま印字され、法人事業税交付金の名前が無い（前後の年度の表から誤植とみられる）。正しい款名で載せてよいかを確かめてから収録する。",
    url: "https://www.vill.sakegawa.yamagata.jp/press/2020/752",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-214",
  },
  // ---- 第196巡ここまで ----
  // ---- 第204巡（§13-222）----
  {
    // 阿武町（355020）R8〜R5。「当初予算の概要」の款別表（歳入・歳出（目的別））が画像で貼り込まれ、表のページの文字はページ番号だけ。予算書はウェブに無く、広報あぶ4月号は構成比の円グラフだけ。
    code: "355020", name: "阿武町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["scanned-image"],
    reason: "当初予算の概要の款別の表が画像で、機械可読な文字が入っていない。予算書はウェブに掲載されていない。",
    url: "https://www.town.abu.lg.jp/guide/zaiseinituite/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 直島町（373648）。予算書・予算の概要がウェブに無い（現行サイトのサイトマップ・WARP の旧サイトの「財政」）。財政事情書は［当初予算額・予算現額・収入済額］で前年度の列が無く（予算現額を前年度と読むと Σ差0 で通るので使わない）、R7・R8 の版は未掲載。広報の歳出は性質別、議会だよりの款別は構成比だけ。
    code: "373648", name: "直島町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。款別の当初予算額が載る財政事情書には前年度の額の列が無く、広報紙・議会だよりにも款別の前年度の額が無い。",
    url: "https://www.town.naoshima.lg.jp/torikumi/torikumi/zaiseijijyou.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 本山町（393410）。財政のページは健全化判断比率・財政状況資料集・財務書類・発注見通しだけ。広報もとやま第276号 p.2「※各会計予算書については、役場にて閲覧できます。」。広報の予算特集は歳入が独自の区分、歳出は性質別、款別は1人あたりの円だけで、前年度の列が無い。
    code: "393410", name: "本山町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない（予算書は役場で閲覧）。広報紙の予算特集は款別の金額と前年度の額の列が無い。",
    url: "https://www.town.motoyama.kochi.jp/gyoseijoho/gyozaisei/zaisei_yosan_kessan/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 梼原町（394050）。予算・財政のページは財政状況資料集だけで、旧ドメインの Wayback にも予算の資料が無い。広報ゆすはら4月号 p.2 の円グラフ（千円・全款）は当年度だけで前年度の列が無く、R5〜R2 の号はテキスト層が無い。
    code: "394050", name: "梼原町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の円グラフは当年度の額だけで、前年度の額が無い。",
    url: "https://www.town.yusuhara.lg.jp/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 大豊町（393444）。現行サイトの記事 hdnKey 1〜1500 に予算の記事が0件。議会だより「秀峰」の当初予算の表は会計別の総額だけで、2023年以降の号はテキスト層が無い。
    code: "393444", name: "大豊町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。議会だよりの予算記事は会計ごとの総額だけで、款ごとの額が無い。",
    url: "https://www.town.otoyo.kochi.jp/koho/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 奈半利町（393029）。町政情報・財政のページ（hdnKey=1088）と詳細ページ 761件に予算の資料が無い。広報「なはり」の議会だよりの当初予算記事は、歳出の一部の款を「その他」にまとめ、款別の前年度の額が無く、歳入は構成比だけ。
    code: "393029", name: "奈半利町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。議会だよりの当初予算の記事は一部の款を「その他」にまとめており、款別の前年度の額も無い。",
    url: "https://www.town.nahari.kochi.jp/life/dtl.php?hdnKey=1088",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 赤村（406091）。財政のページ（/government/finance.html）は決算の財務書類と財政状況資料集だけ。Wayback（4,166件）にも予算の資料は無い。広報あか4月号の予算特集は画像だけのページめくり版で、款別の前年度の額が無い。議会だよりは総額と前年度比だけ。
    code: "406091", name: "赤村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の予算特集は画像だけで款別の前年度の額が無く、議会だよりは総額だけ。",
    url: "https://www.akamura.net/government/finance.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 山江村（435121）。予算・決算のカテゴリ（list00224）は記事0件（Wayback 2024-06 でも0件）。広報やまえ5月号の予算特集は当年度だけの万円の円グラフで、歳入は8群にまとめ、前年度は会計別の総額だけ。R2・R3 の歳出款の千円表も当年度だけで「災害復旧費・予備費」を1行にまとめている。
    code: "435121", name: "山江村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の予算特集は当年度だけの万円単位の円グラフで、款別の前年度の額が無い。",
    url: "https://www.vill.yamae.lg.jp/list00224.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  {
    // 球磨村（435139）R6〜R2。予算・決算のページ（list00235）の予算書は R8・R7 だけで、旧サイトの財政カテゴリ（Wayback 2025-02）にも予算書が無い。
    code: "435139", name: "球磨村", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は村のウェブサイトに掲載されていない。",
    url: "https://www.kumamura.com/list00235.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-222",
  },
  // ---- 第204巡ここまで ----
  // ---- 第211巡（§13-229）----
  {
    // 小値賀町 R4〜R2。「小値賀町の予算書」の年度一覧は R5〜R8 の4件だけ。Wayback・WARP はこの環境から応答が無く未確認。
    code: "423831", name: "小値賀町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は町のウェブサイトに掲載されていない（「小値賀町の予算書」は令和5年度から）。",
    url: "https://www.town.ojika.lg.jp/gyosei_joho/7/1/461.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 与那国町 R8〜R4。予算書のページの R4〜R7 は議案・第1表・地方債（・債務負担行為）だけで事項別明細書が無い。R8（/docs/2026040200031/）は Microsoft Print To PDF の画像でテキスト0字。
    code: "473821", name: "与那国町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "当初予算書は議案と第1表（款・項の当年度の額）だけで、前年度の額の列が無い。令和8年度の予算書は画像で、機械可読な文字が入っていない。",
    url: "https://www.town.yonaguni.okinawa.jp/docs/2021042800012/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 与那国町 R2。予算書のページ（2021-04 作成）は R3 から。Wayback 2020-10-08 の財政カテゴリにも予算書は無い。
    code: "473821", name: "与那国町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算書は町のウェブサイトに掲載されていない（予算書のページは令和3年度から）。",
    url: "https://www.town.yonaguni.okinawa.jp/docs/2021042800012/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 宇検村 R8・R7。予算のページ（更新日 2024-07-18）は R6 まで。広報うけん 2026年5月号・2025年5月号は万円の円グラフ（歳入は「その他」にまとめ）、議会だより No.180・176 は歳出の当年度額だけ。
    code: "465241", name: "宇検村", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["no-material"],
    reason: "この年度の当初予算は村のウェブサイトに掲載されていない。広報紙・議会だよりには款別の前年度の額が無い。",
    url: "https://www.uken.net/zaisei/muranogaiyo/yosan/yosan-kessan/yosan.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 宇検村 R6（r6yosan.pdf）。⚠ 原典の誤植。歳出の表の前年度の歳出合計が 3,252,758（R4 当初の総額）で、款の和・歳入の表の前年度合計・性質別の表・R5 の当年度は 3,342,487。
    //   合計を別の値に差し替える前例が無い（浦添 R2 と同じ）ので人の判断に回した。差し替えれば全款 Σ差0・款名クリーン。
    code: "465241", name: "宇検村", dataset: "budget", fiscalYears: ["R6"],
    categories: ["format-mismatch"],
    reason: "歳出の表の前年度の歳出合計が、款ごとの額の合計・歳入の表の前年度の合計・前年度の当初予算の総額（3,342,487千円）より89,729千円少ない3,252,758千円と印字されている（前々年度の総額と同じ数字）。合計を正しい額に置き換えてよいかを確かめてから収録する。",
    url: "https://www.uken.net/zaisei/muranogaiyo/yosan/yosan-kessan/yosan.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 宇検村 R2（r2yosan.pdf）。款6 の行が全列空欄で、kofu-yosansho は款名「法人事業税交付金地方消費税交付金」のまま Σ差0 で通す。歳入合計の印字 3,078,613 は歳出合計 3,078,614 と1千円合わない。
    code: "465241", name: "宇検村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "款別の表で款「法人事業税交付金」の行の金額が空欄になっており、次の款と名前がつながって読まれる。合計の検算は通ってしまうため収録していない。",
    url: "https://www.uken.net/zaisei/muranogaiyo/yosan/yosan-kessan/yosan.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 姫島村。予算・財政事情のページが無く、財政は決算系だけ。広報ひめしまのウェブ掲載は 2026年4月号から。4月号 p.8「令和８年度 一般会計当初予算」は歳入7科目＋その他・歳出9款＋その他で金額と構成比だけ。
    code: "443221", name: "姫島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の表は款を「その他」にまとめ、前年度の額の列が無い。",
    url: "https://www.himeshima.jp/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 東峰村。「ことしの予算」は R8・R6・R5 を確認（R7・R4 以前は見つからない）。歳出は「農林水産商工費」「総務費（予備費含む）」など。財政事情の公表の上半期執行状況は補正後の予算額で当初ではない。
    code: "404489", name: "東峰村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報用の冊子「ことしの予算」は万円単位で、歳入を6つの区分にまとめ、歳出も款を合算した区分になっている。",
    url: "https://vill.toho-info.com/40000/40800/cat2/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 椎葉村 R3・R2。財政状況のページの「当初予算の概要」は1ページ目だけの掲載で、列は金額・構成比・増減率。歳入と歳出が左右に並ぶ。
    code: "454303", name: "椎葉村", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["format-mismatch"],
    reason: "当初予算の概要の款別の表に前年度の額の列が無い（増減率だけ）。",
    url: "https://www.vill.shiiba.miyazaki.jp/affair/statistics/index.php",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 椎葉村 R8〜R4。財政状況のページの当初予算関係は「社会保障施策に要する経費」だけ。議会だより第122号 p.4 は一般会計と特別会計の総額だけで、ほかの号の多くはテキスト層が無い。
    code: "454303", name: "椎葉村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material"],
    reason: "この年度の当初予算の概要・予算書は村のウェブサイトに掲載されていない。議会だよりの当初予算の記事は会計ごとの総額だけ。",
    url: "https://www.vill.shiiba.miyazaki.jp/affair/statistics/index.php",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 水上村 R8・R7・R6・R2（広報5月号を確かめた年度）。財政状況のページは決算と財務書類だけ。広報みずかみ5月号の3月定例会の棒グラフ（R8・R7・R6・R2 を確認）は億円の小数2桁で、災害復旧費・諸支出金・労働費などを1本に寄せる。「村の家計簿」は予算現額。発行元サイトは確認日に 502 で、WARP の写しで確認。
    code: "435074", name: "水上村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算のグラフは億円単位に丸めて款をまとめ、款ごとの前年度の額が無い。",
    url: "https://www.vill.mizukami.lg.jp/kiji003324/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 水上村 R5〜R3。財政状況のページ（WARP の写し）に予算の資料が無い。この年度の広報5月号は見ていないので、様式の判定は書かない。
    code: "435074", name: "水上村", dataset: "budget", fiscalYears: ["R5", "R4", "R3"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。",
    url: "https://www.vill.mizukami.lg.jp/kiji003324/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 東村（沖縄）R8〜R4。行財政のページに予算の項目が無い。広報ひがし 144・138・132・128・124号の「東村予算の概要（当初）」。R3・R2 の号はスキャンで記事の有無が確かめられないので載せない。
    code: "473031", name: "東村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は款別の当年度の円グラフと総額の前年度比だけで、歳入は款別でない。",
    url: "https://www.vill.higashi.okinawa.jp/gyoseijoho/gyozaisei/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  {
    // 安田町。広報やすだ5月号（R2〜R8）の「一般会計の目的別予算額」は当年度の額と構成比だけ。財政事情の公表（hdnKey=1827）は12月末・6月現在の予算額で当初ではない。
    code: "393045", name: "安田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の特集は歳出の款別の当年度の額だけで、款ごとの前年度の額が無く、歳入は款別でない。",
    url: "https://www.town.yasuda.kochi.jp/life/dtl.php?hdnKey=1426",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-229",
  },
  // ---- 第211巡ここまで ----
  // ---- 第221巡（§13-239）----
  {
    // 北大東村 R8〜R2。記事一覧（/docs/index.html〜p6・130件）・総務課の資料のページ（/docs/2022030200029/）・サイトマップに予算書・概要が無い。
    //   広報誌・議会だよりもウェブに無い。Wayback の CDX（約1,260 URL）にも R2 以降の予算の資料は無い。財政状況資料集の XLSX は決算。
    code: "473588", name: "北大東村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報誌・議会だよりもウェブに載っていない。",
    url: "https://vill.kitadaito.okinawa.jp/docs/2022030200029/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 渡名喜村 R8〜R2。財政のメニュー（menuIndex.jsp?id=101520）は財務書類・健全化判断比率・財政状況資料集・経営比較分析表だけ。
    //   トピックス全335件に当初予算の資料は無い。広報となきのバックナンバーは 2017年5月号〜2020年8月号で、款別の予算表は無い。Wayback の捕捉（UserFiles 738 URL）にも無い。
    code: "473561", name: "渡名喜村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙（令和2年8月号まで）にも款別の予算の表が無い。",
    url: "http://www.vill.tonaki.okinawa.jp/menuIndex.jsp?id=101520&menuid=16712&funcid=28",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 南大東村 R8〜R2。現行サイトの「予算」カテゴリ（/life/5/21/98/）は「現在、掲載されている情報はありません。」。旧サイト（WARP 2025-09-07）の行政情報にも予算のページが無い。
    //   施政方針（R2〜R7・WARP）の予算は「会計別予算」の表（会計名・予算額・前年比）だけ。議会だよりは No.84 の1号だけで款別の表は無い。
    code: "473570", name: "南大東村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。施政方針（令和2〜7年度）の予算は、会計ごとの総額と前年比だけで、款ごとの額が無い。",
    url: "https://www.vill.minamidaito.okinawa.jp/life/5/21/98/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 伊平屋村 R8・R7。予算のページ（/life/5/25/107/）に予算書・概要が無い。広報いへや4月号 p.10 の表は歳出13款に前年度列があるが、
    //   歳入は「繰越金・繰入金」「交付金等」「国・県支出金」にまとめ、自主財源・依存財源の小計を挟む（款別でない）。
    code: "473596", name: "伊平屋村", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["format-mismatch"],
    reason: "予算書・予算の概要はウェブに無く、広報紙の予算の表は、歳出は款別だが、歳入が款別でなく「繰越金・繰入金」「交付金等」「国・県支出金」などにまとめられている。",
    url: "https://www.vill.iheya.okinawa.jp/life/5/25/107/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 伊平屋村 R6〜R2。広報いへや4月号 p.8 の表は、歳入が本年度と構成比だけ（前年度列なし）、歳出は性質別だけ。
    code: "473596", name: "伊平屋村", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書・予算の概要はウェブに無く、広報紙の予算の表は、歳入に前年度の額の列が無く、歳出は性質別だけで款別の表が無い。",
    url: "https://www.vill.iheya.okinawa.jp/life/5/25/107/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 伊是名村 R8。広報いぜな 2026年4月号（No.660）p.9「令和８年度 伊是名村の予算」は画像だけ（テキスト0字）。議会だより No.190 は総額だけ。
    code: "473600", name: "伊是名村", dataset: "budget", fiscalYears: ["R8"],
    categories: ["scanned-image"],
    reason: "予算書・予算の概要はウェブに無い。広報紙の予算の記事は画像で、機械可読な文字が入っていない。",
    url: "https://vill.izena.okinawa.jp/kouhou/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 伊是名村 R7〜R5。広報いぜな4月号 p.9 は会計別の当初予算額、歳入6区分（村税・繰入金等・地方交付税・国県支出金・村債・譲与税等）、歳出は性質別だけ。前年比は総額だけ。
    code: "473600", name: "伊是名村", dataset: "budget", fiscalYears: ["R7", "R6", "R5"],
    categories: ["format-mismatch"],
    reason: "予算書・予算の概要はウェブに無い。広報紙の予算の記事は、歳入を6つの区分にまとめ、歳出は性質別だけで、款別の額と前年度の額が無い。",
    url: "https://vill.izena.okinawa.jp/kouhou/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 伊是名村 R4〜R2。広報いぜな4月号の「一般会計予算内訳（歳入）（歳出）」は款別・千円だが「当初予算額」の1列だけ。議会だより6月号は会計別の前年度比較（R4）か万円の円グラフ。
    code: "473600", name: "伊是名村", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書・予算の概要はウェブに無い。広報紙の款別の予算の表は当年度の額だけで、前年度の額の列が無い。",
    url: "https://vill.izena.okinawa.jp/kouhou/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 座間味村 R8〜R2。財政情報（/sonsei/zaisei/）の子ページに予算が無く、サイトマップ550リンクに「予算」0件。Wayback の旧サイトの捕捉にも予算の資料は無い。
    //   3月定例会の会議録（R8〜R2）に載る議案の「第１表 歳入歳出予算」は款・項の当年度の額だけ。議会だより第14号は総額と前年比だけ。
    code: "473545", name: "座間味村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。会議録に載る予算の議案の第1表は当年度の額だけで、前年度の額の列が無い。",
    url: "https://www.vill.zamami.okinawa.jp/sonsei/zaisei/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 渡嘉敷村 R7（reiwa7nendoippannkaikeitousyoyosann.pdf）。Canon iR-ADV で取り込んだスキャン＋OCR で、総括の数字が化ける
    //   （教育費の前年度 200,935 が 200,985、合計が「と,724,196」）。kofu-yosansho は歳入合計の行が見つからず throw する。
    code: "473537", name: "渡嘉敷村", dataset: "budget", fiscalYears: ["R7"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は紙をスキャンした画像で、付いている文字の読み取り結果は数字が崩れているため使えない。",
    url: "https://www.vill.tokashiki.okinawa.jp/gyoseijoho/gyozaisei/1/2153.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 多良間村 R8〜R6。議会だよりの一覧（/gyousei/gikai/gikaidayori/）は 2018〜2023年度までで、2024年3月以降の号が無い。
    //   広報たらま 3〜6月号（R6〜R8）に款名は0件で、4月号の施政方針は総額と主な事業だけ。予算書・概要はサイトに無い。
    code: "473758", name: "多良間村", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。款別の当初予算を載せていた議会だよりは、この年度の号がウェブに無い。",
    url: "https://www.vill.tarama.okinawa.jp/gyousei/gikai/gikaidayori/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 多良間村 R5。議会だより No.61（2023年3月定例会）に款別の表が無く、審議結果は総額だけ。
    code: "473758", name: "多良間村", dataset: "budget", fiscalYears: ["R5"],
    categories: ["format-mismatch"],
    reason: "予算書・予算の概要はウェブに無く、この年度の議会だよりには当初予算の総額だけで款別の表が無い。",
    url: "https://www.vill.tarama.okinawa.jp/gyousei/gikai/gikaidayori/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 多良間村 R2。議会だより（taramagikai-202003.pdf）は Canon iR-ADV で取り込んだ画像で文字層が無い（p.2 に R3・R4 と同じ様式の表が画像で載る）。
    //   広報たらま 2020年4月号 p.12 の予算概要は歳入に前年度列が無く、歳出は性質別。
    code: "473758", name: "多良間村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "款別の当初予算が載る議会だよりは紙をスキャンした画像で、機械可読な文字が入っていない。",
    url: "https://www.vill.tarama.okinawa.jp/gyousei/gikai/gikaidayori/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 粟国村 R8・R2。財政のページ（/sonsei/214.html）は財務書類・健全化判断比率・財政状況資料集・中期財政見通しだけ。
    //   広報あぐに（R2 4月号〜R8・84号）の4月号は施政方針で、会計別の総額と主な事業だけ。款別の表は R3 5月号 p.10 にしか無い。
    code: "473553", name: "粟国村", dataset: "budget", fiscalYears: ["R8", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の施政方針は会計ごとの総額だけで、款別の予算の表が無い。",
    url: "https://www.vill.aguni.okinawa.jp/sonsei/214.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 粟国村 R7・R5。議会だより第66号（R7）p.2 は円グラフで当年度だけ・万円表記。第58号（R5）p.2 は帯グラフの数値ラベルで、
    //   歳入は「その他①（寄付金、分担金・負担金、使用料・手数料、財産収入）」「その他②」に合算されている。
    code: "473553", name: "粟国村", dataset: "budget", fiscalYears: ["R7", "R5"],
    categories: ["format-mismatch"],
    reason: "予算書・予算の概要はウェブに無い。議会だよりの予算の記事はグラフで、歳入の款を「その他」にまとめており、款別の表になっていない（令和7年度は前年度の額も無い）。",
    url: "https://www.vill.aguni.okinawa.jp/sonsei/214.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  {
    // 粟国村 R6・R4。議会だより第62号（R6）・第54号（R4）の p.2 は R5 と同じ2年度比較の帯グラフで、歳入は「その他①／②」に合算。
    //   どちらもテキスト0字の画像（レビューで描画して目視。第54号の令和3年の帯は収録した R3 と一致）。
    code: "473553", name: "粟国村", dataset: "budget", fiscalYears: ["R6", "R4"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "予算書・予算の概要はウェブに無い。議会だよりの予算の記事は画像のグラフで、歳入の款を「その他」にまとめており、款別の表になっていない。",
    url: "https://www.vill.aguni.okinawa.jp/sonsei/214.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-239",
  },
  // ---- 第221巡ここまで ----
  // ---- 第189巡（2026-12-11・docs/data-sources.md §13-207） ----
  {
    // 舟形町（山形・063631）。財政のページは健全化判断比率・財政状況説明書・財政状況資料集・財務4表・地方消費税交付金の充当事業だけで、予算のページが無い。
    //   財政状況説明書（地方自治法243条の3・R5.10〜R8.10）は款別の当初予算額を載せるが、前年度の当初予算の列が無い（try-parse は「款行が1件も抽出できません」で throw）。
    //   広報ふながたの予算特集（R2〜R8）は円グラフ（万円・構成比）と目的別の1人あたり額だけ。
    code: "063631", name: "舟形町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。財政状況説明書は款別の当初予算額を載せているが、前年度の当初予算の額の列が無い。広報紙の当初予算の記事は円グラフで、款別の前年度の金額が無い。",
    url: "https://www.town.funagata.yamagata.jp/li/sugata/100/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-207",
  },
  {
    // 井川町（秋田・053660）。予算・決算のページは財政状況資料集と健全化判断比率の2件だけ。広報いかわ4月号（R8・R7 は実物で確認）の当初予算の記事は当年度の円グラフで、
    //   歳入は「繰入金・繰越金」「その他交付金」のように款をまとめた区分、前年度との比較は総額だけ。旧サイトの「当初予算資料」は H20〜H25 だけ。
    code: "053660", name: "井川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに令和の年度の予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は当年度だけの円グラフで、歳入は複数の款をまとめた区分になっており、款別の前年度の金額も無い。",
    url: "https://www.town.ikawa.akita.jp/life/6/30/111/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-207",
  },
  {
    // 浅川町（福島・075043）。財政状況等のページは健全化判断比率・財政状況資料集・財務書類だけ。議会のページにも予算書は無い。
    //   広報あさかわ4月号の財政公表（R8・R7 は紙面を確認）はスキャン画像で、歳出は当年度の円グラフ（災害復旧費・諸支出金・予備費は「その他」）、前年度は会計別の総額だけ。
    code: "075043", name: "浅川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事はスキャン画像の円グラフで、一部の款を「その他」にまとめており、前年度は会計ごとの総額しか無い。",
    url: "https://www.town.asakawa.fukushima.jp/data/000021.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-207",
  },
  {
    // 西会津町（福島・074055）。財政の一覧は決算の状況・財務書類・財政状況資料集などだけで、予算のページが無い。
    //   広報にしあいづ5月号の当初予算の特集（R8〜R5 を確認）は歳入が科目別・歳出が性質別の円グラフ（万円・構成比）で、款名が無い。議会だよりは家計簿に換算した図解。
    code: "074055", name: "西会津町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は、歳出を性質別（人件費・扶助費など）に分けた円グラフで、款別の金額が無い。",
    url: "https://www.town.nishiaizu.fukushima.jp/life/5/33/88/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-207",
  },
  {
    // 平田村（福島・075035）R8・R6〜R3。R7 は当初予算概要で収録済み。ほかの年度は概要・予算書とも複合機のスキャン画像（pdftotext は0字・フォント0件）。
    code: "075035", name: "平田村", dataset: "budget", fiscalYears: ["R8", "R6", "R5", "R4", "R3"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算の概要と予算書は、紙をスキャンした画像で、文字のデータが入っていない。",
    url: "https://www.vill.hirata.fukushima.jp/soshiki/2/174.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-207",
  },
  {
    // 天栄村（福島・073440）。財政情報のページは財政状況資料集・健全化判断比率・社会保障施策の経費（「当初予算」と名の付く表は社会保障財源化分の充当の表）・財務書類だけ。
    //   広報てんえい4月号の「当初予算公表」は画像だけのウェブブックで、歳出は当年度の円グラフ（一部の款を「その他」）。議会だよりは総額と会計別の表だけ。
    code: "073440", name: "天栄村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は画像の円グラフで、一部の款を「その他」にまとめており、款別の前年度の金額が無い。",
    url: "https://www.vill.tenei.fukushima.jp/soshiki/2/zaiseijouhou.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-207",
  },
  // ---- 第189巡ここまで ----
  // ---- 第190巡（2026-12-11・docs/data-sources.md §13-208） ----
  {
    // 中島村（福島・074659）。財政状況の年度ページ（R8〜H19）にあるのは2ページの「当初予算の公表」だけ。款別は円グラフのラベル（当年度のみ）で、
    //   表は歳入が自主財源・依存財源の8区分、歳出が性質別（人件費・扶助費など）。サイト内検索「予算書」0件。広報・議会だよりも同じ表と円グラフの転載。白河市（§13-88）と同型。
    code: "074659", name: "中島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書が掲載されていない。掲載されている「当初予算の公表」は、款別の金額が円グラフに当年度分だけ載り、前年度と比べた表は財源の区分と性質別になっていて、款別ではない。",
    url: "https://www.vill-nakajima.jp/page/dir000275.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 広野町（福島・075418）。「予算・決算」のページは決算状況と健全化判断比率だけ。議案一覧（R4〜R8）の一般会計予算は件名だけで添付が無い。
    //   広報ひろの4月号「予算のあらまし」と議会だよりは円グラフで、款の一部を「その他議会費等」「労働費・予備費等」にまとめ、款別の前年度額が無い。
    code: "075418", name: "広野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙と議会だよりの当初予算の記事は円グラフで、一部の款をまとめており、款別の前年度の金額が無い。",
    url: "https://www.town.hirono.fukushima.jp/chousei/zaisei/1001663/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 古殿町（福島・075051）。広報ふるどの4月号「古殿町の設計図」は万円の円グラフ（前年度は総額のみ）。議会だよりは歳出の款別が千円だが前年度額が無く、歳入は款をまとめた区分。
    //   町政情報の「予算編成状況について」（HTML 表・千円・前年度比較つき）は平成31年度のまま更新されず（Wayback で 2023-11 まで確認）、現在は削除されている。
    code: "075051", name: "古殿町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は万円に丸めたグラフで、議会だよりの表も款別の前年度の金額が無い。",
    url: "https://www.town.furudono.fukushima.jp/kouhou/222",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 飯舘村（福島・075647）。「予算・財政」のページは財政状況資料集・公共施設等総合管理計画・地方消費税交付金の使途・臨時交付金だけ。
    //   広報いいたて4月号「当初予算と主な事業」は万円の円グラフで、款の一部を「その他」にまとめ、款別の前年度額が無い（R8〜R2 同じ作り）。
    code: "075647", name: "飯舘村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は万円に丸めた円グラフで、一部の款を「その他」にまとめており、款別の前年度の金額が無い。",
    url: "https://www.vill.iitate.fukushima.jp/life/5/20/80/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 関川村（新潟・155811）。予算書（R8〜R2）と当初予算の概要（同）の14本すべてがスキャナー（CIP1.2）出力の CCITT 二値画像で、フォント0・テキスト層なし。
    //   予算書の総括（R8 物理 p.10・11）に本年度・前年度・比較の列はある。
    code: "155811", name: "関川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書と当初予算の概要は、どの年度もスキャン画像で、文字のデータが入っていない。",
    url: "https://www.vill.sekikawa.niigata.jp/politics/272/575/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 刈羽村（新潟・155047）。予算書の総括（R8〜R2）は揃っていて Σ・前年度当初の鎖も成り立つが、総括のページが非埋め込みの MS-Mincho で、
    //   -layout では金額の桁が縦に割れ、visibleTextOnly で描き直すと「2, 919, 394」とカンマの後に空白が入って金額が割れる（Σ で止まる）。
    //   連結する opt-in オプションが要る ⇒ issue #565。年度をそろえて入れられるようになったらこの記録を消す（derive が止める）。
    code: "155047", name: "刈羽村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "予算書の款別の総括表は掲載されているが、文字の配置の情報が崩れていて、いまの読み取り処理では金額を正しく読めない。",
    url: "https://www.vill.kariwa.niigata.jp/www/gov/result.jsp?life_genre=074",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 矢祭町（福島・074829）R8・R7。一般会計予算書が全ページスキャン画像（R8 は72ページに画像72枚・R7 は145ページに画像145枚。pdftotext は改ページだけ）。
    //   広報やまつり4月号の予算記事は歳入が主要科目、歳出が性質別の構成比で、款別の表と前年度比較が無い（R2〜R8 同じ型）。
    code: "074829", name: "矢祭町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["scanned-image"],
    reason: "この年度の予算書は、全ページがスキャン画像で、文字のデータが入っていない。広報紙の当初予算の記事は、款別の表と前年度との比較が無い。",
    url: "https://www.town.yamatsuri.fukushima.jp/page/dir000056.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 矢祭町 R6。予算書（発行元は 404・Wayback の写し 20240516082449 の1つだけ）は文字を持つが、総括表（物理 p.11〜14）に款番号と金額しか無く、
    //   款名の文字が無い（本文全体でも「町税」「地方交付税」が0件）。原因（図形化かフォントか）は特定していない。
    code: "074829", name: "矢祭町", dataset: "budget", fiscalYears: ["R6"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算書は、款別の総括表に款の名前が文字のデータとして入っていない。発行元のウェブサイトからは削除されていて、外部のアーカイブの写しで確認した。",
    url: "https://www.town.yamatsuri.fukushima.jp/page/dir000056.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 矢祭町 R5。予算書（発行元は 404・Wayback 20230526053705）はテキスト層が健全で款名もきれいだが、款行の金額が「967, 444」とカンマの後で割れる ⇒ 刈羽村と同じ issue #565。
    code: "074829", name: "矢祭町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["parser-unsupported"],
    reason: "この年度の予算書の款別の総括表は、金額の数字の間に空白が入っていて、いまの読み取り処理では金額を正しく読めない。発行元のウェブサイトからは削除されていて、外部のアーカイブの写しで確認した。",
    url: "https://www.town.yamatsuri.fukushima.jp/page/dir000056.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  {
    // 矢祭町 R4〜R2。町の財政のページの Wayback 3時点（2021-04-16・2022-07-07・2024-05-27）に当初予算の公表ページは R5（page000857）より前のものが無い。
    //   広報4月号（R2〜R4）にも款別の表は無い（「議会費」0件・性質別の構成比だけ）。CDX の一覧と WARP は時間切れで見ていない。
    code: "074829", name: "矢祭町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要は、町のウェブサイトの財政のページに掲載された記録が無い（外部のアーカイブで3時点を確認）。広報紙の当初予算の記事は、款別の表が無い。",
    url: "https://www.town.yamatsuri.fukushima.jp/page/dir000056.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-208",
  },
  // ---- 第190巡ここまで ----
  // ---- 第191巡（§13-209）----
  {
    // 松崎町（223051）。財政情報の開示（/docs/2016011900282/）の「一般会計財政事情報告書」（下期・6月公表）p.7「５ その他」に款別の当初予算額（千円）があるが、
    //   1冊に1年度分で前年度の列が無い（郡上・板野と同じ型）。歳入・目的別歳出・性質別歳出の3表が横に並ぶ。予算書・事項別明細書はウェブに無い。
    //   広報まつざき4月号の当初予算の記事は円グラフ（当年度の千円だけ）。
    code: "223051", name: "松崎町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。款別の当初予算額が載る財政事情報告書は1冊に1年度分だけで、前年度の額の列が無い。広報紙の当初予算の記事は当年度だけの円グラフである。",
    url: "https://www.town.matsuzaki.shizuoka.jp/docs/2016011900282/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 青木村（203491）。当初予算の資料は広報あおき4月号の「当初予算の概要／ポイント」だけ（予算書・事項別明細書はウェブに無い）。
    //   歳入は地方交付税・村税など8区分と、複数の款を合算した「その他」の9行。金額は「33 億 5,600 万 円」の億万表記。
    code: "203491", name: "青木村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書が掲載されていない。当初予算の資料は広報紙の記事だけで、歳入の複数の款が「その他」にまとめられており、款別になっていない。",
    url: "https://www.vill.aoki.nagano.jp/kouhou.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 木島平村（205621）。公開データ集（/categories/kubun/gyousei/koukai/data/）にあるのは財政状況の公表（予算現額＝補正後・前年度列なし）・財務書類・行政評価だけで、
    //   予算書・予算の概要は無い。当初予算の款別は広報きじま平4月号の円グラフ（万円・構成比）だけで、款ごとの前年度額が無い。
    code: "205621", name: "木島平村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・当初予算の概要が掲載されていない。広報紙の当初予算の記事は万円単位に丸めた額の円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.vill.kijimadaira.lg.jp/categories/kubun/gyousei/koukai/data/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 中川村（203866）R2。R8〜R3 は予算書の総括で収録済み。R2 は予算書の掲載が無く、予算の概要（4007.pdf）は万円単位で、歳出は款と項が混ざる。
    code: "203866", name: "中川村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "令和2年度は予算書が掲載されていない。予算の概要の款別表は万円単位で、千円単位の款別の額が無い。",
    url: "https://www.vill.nakagawa.nagano.jp/soshiki/soumu/1895.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 川根本町（224294）R4・R3・R2。R8〜R5 は収録済み。R4 以前の予算書・事項別明細書・説明資料はスキャン画像（CCITT 600dpi・テキスト層なし）。
    code: "224294", name: "川根本町", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書・説明資料はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.kawanehon.shizuoka.jp/chosei/tyousei_1/16191.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 朝日村（204510）R6・R5・R4。年度ページの5ファイル（編成方針・概要・普通会計ベース円グラフ・主な事業一覧・社会保障関係経費）のどれにも款別の表が無い。
    //   概要は性質別の「主な項目」だけ。
    code: "204510", name: "朝日村", dataset: "budget", fiscalYears: ["R6", "R5", "R4"],
    categories: ["format-mismatch"],
    reason: "この年度に公開されている当初予算の資料には款別の表が無く、性質別の主な項目と円グラフだけである。",
    url: "https://www.vill.asahi.nagano.jp/official/sonseijoho/zaisei/yosan/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 朝日村（204510）R3。「一般会計予算概要（歳入・歳出）」の歳入ページの合計行が R2 版の値（3,342,000 / 2,600,600）のまま残っていて、列見出しも「令和２年度／令和元年度」のまま。
    //   款ごとの値は R3 のもの（歳入 Σ 2,577,000 は歳出合計・長野県の集計と一致）で、合計行と合わないので検証ゲートで止まる。合計を上書きするオプションは作らない。
    code: "204510", name: "朝日村", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason: "令和3年度の予算概要は、歳入の合計の行と列の見出しが前年度の版のまま残っていて、款の額の合計と合計の行が一致しない。",
    url: "https://www.vill.asahi.nagano.jp/official/sonseijoho/zaisei/yosan/2821.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 小海町（203033）R7・R6・R5・R4・R2。R3 は予算概要で収録済み。ほかの年度の予算概要はスキャン画像（pdftotext の出力が2〜3文字）。
    code: "203033", name: "小海町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算概要はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.koumi-town.jp/office2/archives/political-info/zaisei/post-73.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  {
    // 小海町（203033）R8。予算・決算の状況のページに R8 の予算概要が無い（R7 決算概要まで載っている）。広報こうみ第567号の予算の記事はグラフだけで、
    //   歳入は「その他」「交付金等」に束ねてあり款別の前年度額が無い。
    code: "203033", name: "小海町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material", "format-mismatch"],
    reason: "令和8年度の予算概要が掲載されていない。広報紙の予算の記事はグラフだけで、款別の前年度の額が無い。",
    url: "https://www.koumi-town.jp/office2/archives/political-info/zaisei/post-73.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-209",
  },
  // ---- 第191巡ここまで ----
  // ---- 第197巡（§13-215）----
  {
    // 出雲崎町（154059）R8。予算のページ（最終更新 2025-03-19）に R8 の予算書が無い。広報いずもざき 2026年4月号の予算の記事は円グラフで、款別の前年度額が無く一部の款を「その他」にまとめている。
    code: "154059", name: "出雲崎町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material", "format-mismatch"],
    reason: "令和8年度の予算書が掲載されていない（2026-12-17 時点）。広報紙の当初予算の記事は円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.town.izumozaki.niigata.jp/chosei/gyosei/izumozaki-yosann.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 出雲崎町（154059）R5〜R2。予算のページは R7・R6 だけで、Wayback の _files の一覧にも令和の予算書は無い。WARP は館内限定公開。
    code: "154059", name: "出雲崎町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が町のウェブサイトに無い（国立国会図書館の保存は館内限定公開）。",
    url: "https://www.town.izumozaki.niigata.jp/chosei/gyosei/izumozaki-yosann.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 南木曽町（204234）R7〜R2。予算のページは「当初予算の概要」（広報なぎそ の転載）だけで、円グラフ・款別の前年度額なし。R8・R7 は画像だけ、R6 は OCR が化け、R5〜R2 は旧サイト（WARP）の同じ様式。
    code: "204234", name: "南木曽町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が掲載されていない。当初予算の概要（広報紙の転載）は円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.town.nagiso.nagano.jp/0000000115.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 阿南町（長野・204048）。予算書・予算の概要がサイトに無い。広報あなん4月号は款別の予算額（万円）と増減率だけで前年度額の列が無く、歳入の一部を「その他（地方譲与税等）」にまとめる。
    code: "204048", name: "阿南町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は款ごとの額を万円に丸めて増減率だけを示し、前年度の額が無く、歳入の一部の款をまとめている。",
    url: "http://www.town.anan.nagano.jp/category/living-adm/town-information/koho-anan/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 上松町（204226）。財政のページに予算の項目が無い（Wayback の全 URL にも予算書・概要なし）。広報あげまつは画像だけの PDF で円グラフ・「その他」統合、議会だよりは歳出の款別を万円で載せるだけで歳入と前年度が無い。
    code: "204226", name: "上松町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は画像の円グラフで、議会だよりは歳出だけを万円で示し、どちらも款ごとの前年度の額が無い。",
    url: "https://www.town.agematsu.nagano.jp/aboutus/gyosei/zaisei/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 川上村（長野・203041）。予算書・予算の概要がサイトに無い。季刊かわかみ（R8・R7）と広報かわかみ（R6）の予算の記事は款別の当年度を万円で示す円グラフで、前年度との比較は会計ごとの合計だけ。
    code: "203041", name: "川上村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は款ごとの額を万円に丸めた円グラフで、前年度と比べているのは会計ごとの合計だけ。",
    url: "https://www.vill.kawakami.nagano.jp/www/contents/1001000000013/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 下條村（204111）。村の財政状況のページは財政諸表・財務諸表だけ。広報志もじょう4月号（R8〜R2）は円グラフ（万円）で、前年度は総額と1人当たりだけ。
    code: "204111", name: "下條村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は款ごとの額を万円に丸めた円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.vill-shimojo.jp/gyousei/gyousei-info/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 野沢温泉村（205630）。財政・財務のページは財務書類・バランスシート・財政状況資料集（県へのリンク）だけで、予算書・予算の概要は現行サイトにも旧サイト（Wayback 2019〜2021）にも無い。広報はマチイロでだけ配信。
    code: "205630", name: "野沢温泉村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイト（現行・旧サイトとも）に予算書・予算の概要が掲載されていない。",
    url: "https://www.vill.nozawaonsen.nagano.jp/www/genre/1000000000014/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  {
    // 舟橋村（163210）R7〜R2。財政のページの「予算」の欄は R8 で初めて現れた（WARP の財政ページ 2022-08・2023-08・2024-08・2025-08・2026-02 の写しに予算の欄が無い）。
    code: "163210", name: "舟橋村", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が村のウェブサイトに掲載されていない（予算書の掲載は令和8年度から）。",
    url: "https://www.vill.funahashi.toyama.jp/gyosei_new/zaisei.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-215",
  },
  // ---- 第197巡ここまで ----
  // ---- 第184巡（§13-202）----
  {
    // 木曽岬町（243035）。町サイトに予算書・予算説明書・当初予算の概要のページが無い（財政の所管ページ /soshiki/8-13-0-0-0_3.html・サイトマップ・Wayback の全 URL 17,993件を確認）。
    //   広報きそさき5月号の当初予算特集は R8〜R5 が会計別の総額と主要事業だけ、R4 は歳出の款別を万円で示すだけで歳入と前年度額が無く、R3・R2 は歳入の款をまとめた円グラフと性質別の歳出。
    code: "243035", name: "木曽岬町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・当初予算の概要が掲載されていない。広報紙の当初予算の記事は、款別の前年度の額を載せていない。",
    url: "https://www.town.kisosaki.lg.jp/soshiki/8-13-0-0-0_3.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-202",
  },
  {
    // 広尾町（016420）。予算（/gyousei/zaisei/yosan/）にあるのは2ページの「予算の概要」（R8・R7・R6）だけで、歳出は款別の当年度額だけ、歳入は自主財源・依存財源の区分で、前年度は総額の1行だけ。
    //   Wayback に残る R2・R3 の「予算書」という名前のファイルも中身は概要（R2 はスキャン画像）。予算書（事項別明細書）はどの年度にも無い。
    code: "016420", name: "広尾町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。予算の概要は款ごとの前年度の額を載せていない。",
    url: "https://www.town.hiroo.lg.jp/gyousei/zaisei/yosan/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-202",
  },
  {
    // 松前町（北海道・013315）。予算書は町議会「議案・議決結果」ページの ZIP（全会計まとめ・10〜20MB）の中にしか無い（R8 20260303170833.zip・R7 07_1tei_4-9.zip・
    //   R6 06_1tei_3-18.zip・R5 05_1tei_1-6.zip・R4 04_1tei_2-7.zip・R3 03_1tei2-7.zip・R2 02_1tei_1-6.zip）。中の一般会計予算書の総括は try-parse で Σ差0（偵察）だが、
    //   kofu-yosansho は zip の中のエントリを選べない（栗原・箱根と同じ）。財政状況ページの単体 PDF「まちの予算書」は広報用の要約で款別の前年度額が無い。
    code: "013315", name: "松前町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["parser-unsupported"],
    reason:
      "予算書が全会計をまとめた圧縮ファイル（zip）で配られていて、こちらの抽出処理はその中の一般会計のファイルを取り出して読む手順を持っていない。中の資料は健全。",
    url: "https://www.town.matsumae.hokkaido.jp/hotnews/category/369.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-202",
  },
  {
    // 山中湖村（194255）。当初予算のページ（/info/1525）にある予算書は R7（R7yosan_tousyo.pdf）だけで、総括（p.9〜11）と歳入の明細の文字はアウトライン化された図形（テキスト層はノンブルだけ）。
    //   R8 と R6 以前の予算書はウェブに無い（広報やまなかこの予算概要は画像で款別の前年度額が無い）。
    code: "194255", name: "山中湖村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "broken-text-layer"],
    reason: "ウェブにある予算書は令和7年度だけで、その款別の総括は文字が図形に変換されていて文字のデータとして読めない。ほかの年度の予算書は掲載されていない。",
    url: "https://www.vill.yamanakako.lg.jp/info/1525",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-202",
  },
  {
    // 喬木村（204153）R3・R2。予算書（R3 /doc/2022070700022/・R2 /doc/2022072100028/）は IPAMincho（Identity-H・ToUnicode なし）で化けていて、
    //   decodeGlyphIds の表（IPAMincho-003.03）に無い字があり throw する。数字は復号でき、隣の年度と全款一致する（偵察）。年度延伸のためのパーサ改修はしない方針。
    code: "204153", name: "喬木村", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "この年度の予算書は文字の対応表が欠けていて文字化けし、いまの読み取り処理の復号表に無い字が含まれている。",
    url: "https://www.vill.takagi.lg.jp/doc/2022070700022/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-202",
  },
  {
    // 女川町（045811）R5〜R2。R5・R4・R3 の予算書（05_19_02_r0Nyosansyo.pdf）はスキャン画像（DocuCentre-V 5080・テキスト0文字）。R2 以前は年度ページが無く予算書の掲載も無い。
    code: "045811", name: "女川町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["scanned-image", "no-material"],
    reason: "令和5〜3年度の予算書はスキャン画像で、文字のデータが入っていない。令和2年度の予算書は掲載されていない。",
    url: "https://www.town.onagawa.miyagi.jp/05_19_02.html",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-202",
  },
  {
    // 三朝町（313645）R3・R2。予算説明資料の一般会計予算総括表は、皆増・皆減の空欄セルと2行に割れた款名（交通安全対策／特別交付金）で readBudgetColumns が throw する。
    //   年度延伸のためのパーサ改修はしない方針。
    code: "313645", name: "三朝町", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["parser-unsupported"],
    reason: "款別の総括表はあるが、空欄のセルと2行に分かれた款名があり、いまの読み取り処理では読めない。",
    url: "https://www.town.misasa.tottori.jp/315/319/323/340/",
    checkedOn: "2026-12-10", ref: "docs/data-sources.md §13-202",
  },
  // ---- 第184巡ここまで ----
  // ---- 第188巡（2026-12-11・docs/data-sources.md §13-206） ----
  {
    // 東通村（青森・024244）。計画・財政のページは計画・健全化判断比率・財政状況資料集・財務書類・基金などだけで、予算のページが無い（Wayback の財政課配下 225 URL にも無い）。
    //   議会だより No.95 は予算総額だけで文字がアウトライン化。広報ひがしどおりに当初予算の記事は無い。統計資料の款別は決算（H27〜R6）。
    code: "024244", name: "東通村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイトに当初予算の予算書・予算の概要が掲載されていない。議会だよりは予算総額だけで、統計資料にある款別の表は決算のもの。",
    url: "http://www.vill.higashidoori.lg.jp/sub05/cat500005.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 田子町（青森・024431）。財政状況のページは健全化判断比率・普通会計決算の概要・財務書類・財政状況資料集・地方消費税交付金だけで、予算のページが無い（Wayback 2019・2021・2023 の版にも無い）。
    //   議会だより（第123号・第127号）の当初予算は万円の円グラフで一部の款を「その他」にまとめ、前年度は総額の比率だけ。広報たっこに町の当初予算の記事は無い。
    code: "024431", name: "田子町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに当初予算の予算書・予算の概要が掲載されていない。議会だよりの当初予算の記事は金額を万円に丸めた円グラフで、一部の款をまとめ、款別の前年度の金額が無い。",
    url: "https://www.town.takko.lg.jp/index.cfm/13,0,75,html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 葛巻町（岩手・033022）。予算関係のページは「当初予算の概要」（広報の見開き）と「まちの行財政 予算説明書」だけで、予算書（事項別明細書）が無い。
    //   どちらも万円単位で、歳出は議会費・諸支出金・予備費（年度により労働費も）を「その他の経費」にまとめ、歳入は自主財源・依存財源の区分（R2〜R8 で確認）。
    code: "033022", name: "葛巻町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "町のウェブサイトの当初予算の資料は万円単位の要約で、歳出は議会費などを「その他の経費」にまとめ、歳入は財源の区分で並べているため款別になっていない。予算書は掲載されていない。",
    url: "https://www.town.kuzumaki.lg.jp/docs/2015110500072/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 九戸村（岩手・035068）。総務課の行財政情報のページは給与・財務書類・財政状況資料集・健全化判断比率などだけで、予算書・予算の概要が無い。
    //   広報くのへ4月号の予算特集は円グラフで款別の前年度額が無く、議会だより（233号・237号）は歳出だけ前年度当初からの増減があり歳入は円グラフ。どちらも万円。R6・R2 は骨格予算。
    code: "035068", name: "九戸村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに当初予算の予算書・予算の概要が掲載されていない。広報紙と議会だよりの当初予算の記事は金額を万円に丸めた円グラフなどで、歳入の款別の前年度の金額が無い。",
    url: "https://www.vill.kunohe.iwate.jp/docs/19.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 八郎潟町（秋田・053635）。町の財政のページは財務状況（健全化判断比率・財政状況資料集・財務書類）と地方消費税の使途だけで、予算書・予算説明書が無い。
    //   広報八郎潟4月号の予算概要（R8〜R2・H31）は当年度だけで、歳入は財源の区分。議会だより167号は前年度の列があるが、歳出の一部の款を「その他」にまとめ、歳入は財源の区分。
    code: "053635", name: "八郎潟町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに当初予算の予算書・予算説明書が掲載されていない。広報紙と議会だよりの当初予算の記事は、歳入を財源の区分で並べ、款別の前年度の金額がそろっていない。",
    url: "https://www.town.hachirogata.akita.jp/chosei/1001540/1001541/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 小坂町（秋田・053031）。財政のページは財政状況等一覧表・財政比較分析表・財務書類・財政状況資料集・健全化判断比率などだけで、予算のページが無い。
    //   広報こさか4月号の予算特集は一般会計が当年度の円グラフ（万円）だけで、歳入は款をまとめた区分。議会だよりの予算記事は会計ごとの合計だけ。
    code: "053031", name: "小坂町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに当初予算の予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は当年度の円グラフだけで款別の前年度の金額が無く、議会だよりは会計ごとの合計だけ。",
    url: "https://www.town.kosaka.akita.jp/machinososhiki/somuka/kikakuzaiseihan/2_2/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 外ヶ浜町（023078）R8。R7〜R2 は「当初予算の概要」で収録済み。R8 の概要は予算・決算のページに未掲載（2026-12-11 時点）。
    //   広報そとがはま 2026年4月号の当初予算の特集は財源のグラフ（万円）と性質別だけで、款別の表が無い。
    code: "023078", name: "外ヶ浜町", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の当初予算の概要はまだ町のウェブサイトに掲載されていない。広報紙の当初予算の特集は財源のグラフと性質別だけで、款別の表が無い。",
    url: "https://www.town.sotogahama.lg.jp/gyosei/gyouzaisei/yosan_kessan.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 西和賀町（033669）R5。予算書が Aspose 製の化けた PDF で、decodeGarble の文字マップに無い字（㈡＝賀）があり読み取りが止まる。年度延伸のためのパーサ改修はしない方針。
    code: "033669", name: "西和賀町", dataset: "budget", fiscalYears: ["R5"],
    categories: ["broken-text-layer", "parser-unsupported"],
    reason: "この年度の予算書は文字のデータが化けていて、いまの読み取り処理の対応表に無い字が含まれるため読めない。",
    url: "https://www.town.nishiwaga.lg.jp/soshikikarasagasu/kikakuzaisei/2/4/2/2/1_1/1_3/3376.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 住田町（034410）R7〜R4。予算書の歳入総括が画像（R7・R6 は歳入合計の行、R5・R4 はページ全体）。
    //   「予算の概要と主な事業」p.3 の歳入は、款名と金額の縦位置が 2.5pt ずれ、列の位置で読む処理（同じ行とみなす幅 1pt）では読めない。
    code: "034410", name: "住田町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4"],
    categories: ["scanned-image", "parser-unsupported"],
    reason: "この年度の予算書は歳入の総括表の一部またはページ全体が画像で、文字のデータが無い。予算の概要の歳入の表は、いまの読み取り処理では正しく読めない。",
    url: "https://www.town.sumita.iwate.jp/docs/2015021300020/",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  {
    // 大衡村（宮城・044245）。2026-03-02 にサイトを全面更新。財政のページ（/6/6/）と財政経営課のページ（/9/3/）は財務書類・財政状況資料集・健全化判断比率などだけで、
    //   予算書・当初予算の概要が無い（Wayback の旧サイト /04shokai/04zaimu/・/soshiki/5/ にも無い）。広報おおひら4月号の特集は款別の当年度を万円で図示し、
    //   歳入の款を「地方譲与税など」「使用料や手数料など」にまとめ、款ごとの前年度額が無い（R3・R2 は画像）。議会だよりも同じ型。
    code: "044245", name: "大衡村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・当初予算の概要が掲載されていない。広報紙の当初予算の記事は、款ごとの当年度額を万円に丸めて図で示し、歳入の一部の款をまとめていて、款ごとの前年度の額が無い。",
    url: "https://www.village.ohira.miyagi.jp/6/6/index.html",
    checkedOn: "2026-12-11", ref: "docs/data-sources.md §13-206",
  },
  // ---- 第188巡ここまで ----
  // ---- 第203巡（2026-12-17・docs/data-sources.md §13-221） ----
  {
    // 若桜町（313254）。総務課財政係「当初予算の概要」の年度ページ（R8〜R2）は、どれも広報わかさ4月号の抜き刷り（款別の構成比のドーナツグラフ・万円）だけ。
    //   歳入は町税・繰入金・その他・地方譲与税・交付金など集約、前年度との比較は総額だけ。R5・R4 はスキャン画像。予算書・事項別明細書は町のサイト・議会のページに無い。
    code: "313254", name: "若桜町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material", "scanned-image"],
    reason: "当初予算の資料は広報紙の円グラフ（万円）だけで、歳入の款をまとめており、款ごとの前年度の額が無い。予算書はウェブに掲載されていない。令和5・4年度はスキャン画像。",
    url: "https://www.town.wakasa.tottori.jp/soshikikarasagasu/somuka/1/zaisei/toushoyosan/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 太地町（304221）。財政のページ（/tyousei/zaisei/）は使途の公表・財政状況資料集・健全化判断比率・財務書類だけで、予算書・概要が無い。
    //   広報たいじの「当初予算の概要」（R8 は6月号・R7〜H31 は5月号、物理 p.3〜4）は款別が当年度の円グラフのラベルだけで、前年度は会計ごとの総額だけ。
    code: "304221", name: "太地町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は款別が当年度の円グラフだけで、前年度は会計ごとの総額しか無い。",
    url: "https://www.town.taiji.wakayama.jp/tyousei/zaisei/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 十津川村（294497）。行政ガイドに予算書・予算の概要が無い（「令和N年度当初予算（PDF文書）」の名のリンクは消費税引き上げ分の使途の1頁）。
    //   村報とつかわ4月号の「村の家計簿」（円グラフ）は歳入の小さい款を「その他」にまとめ、前年度との比較は総額だけ。R5・R4 は款の金額の数字がテキスト層に無い。
    code: "294497", name: "十津川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。村報の当初予算の円グラフは歳入の一部の款を「その他」にまとめており、款ごとの前年度の額が無い。",
    url: "https://www.vill.totsukawa.lg.jp/administration/gyousei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 山添村（293229）R7〜R2。予算書のウェブ掲載は R8 が初めて（新着 2026-03-24）。R7 の「当初予算の概要」は会計別の総額・重点事業だけで款別の表が無い。
    //   R6〜R2 は財政のページに予算の資料が無い（Wayback の版でも確認）。広報やまぞえ5月号の予算特集は円グラフで、歳入は款をまとめ、前年度列も無い。
    code: "293229", name: "山添村", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書はウェブに掲載されていない。令和7年度の当初予算の概要と広報紙の予算特集は、款別の前年度の額が無い。",
    url: "https://www.vill.yamazoe.nara.jp/life/gyousei/info/zaisei",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 高野町（303445）R6〜R2。予算の年度ページは reiwa8nen・reiwa7nen だけ（2026-03 のサイト改修で新設）。R6・R5 は「資料提供」（報道向け）だけで、
    //   総額と主要事業だけで款別の表が無い。R4〜R2 は資料が見つからない。WARP は高野町が館内限定。
    code: "303445", name: "高野町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書・予算の概要はウェブに掲載されていない。令和6・5年度の報道向け資料は総額と主要事業だけで、款別の表が無い。",
    url: "https://www.town.koya.wakayama.jp/town/yosan",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 日野町（鳥取・314021）R5・R2。議会「付議議案」の予算書が、R5（/secure/41239/gian33.pdf）は全ページ画像、R2（/secure/37922/22ipan.pdf）は複合機のスキャンで、テキスト層が無い。
    //   広報ひの R5 4月号の当初予算は万円表示で款別の前年度額が無い。
    code: "314021", name: "日野町", dataset: "budget", fiscalYears: ["R5", "R2"],
    categories: ["scanned-image"],
    reason: "この年度の予算書はスキャン画像で、文字のデータが無い。",
    url: "https://www.town.hino.tottori.jp/1659.htm",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 川本町（324418）R2。予算の年度一覧は R3 が最古で、WARP の旧サイトの財政係カテゴリ（2019-09〜2021-12）にも予算資料が無い。R2 の款別は R3 資料の前年度列にだけある。
    code: "324418", name: "川本町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算説明資料はウェブに掲載されていない。",
    url: "https://www.town.shimane-kawamoto.lg.jp/gyosei/town_administration/public_documents/soumuzaiseikasiryou/matino_yosan/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 小谷村（204862）。財政状況のページ（/gyoseijoho/gyozaisei/2/1359.html）は財務四表・財政状況資料集・固定資産台帳・地方消費税交付金の充当表だけで、予算書・予算概要が無い（サイトマップの全ページのタイトルで確認）。
    //   議会だより4月号（118〜142号）の款別は円グラフ（万円）か、R7 の歳出だけの表（増減は％だけ・歳入と合計行が無い）で、款別の前年度の額が無い。
    code: "204862", name: "小谷村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。議会だよりの当初予算の記事は円グラフや歳出だけの表で、款ごとの前年度の額が無い。",
    url: "https://www.vill.otari.nagano.jp/gyoseijoho/gyozaisei/2/1359.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  {
    // 東栄町（235628）。款別＋前年度の表は「当初予算の概要」の歳入内訳・目的別歳出だけで、どの年度も「（注）上記の内訳は、決算統計に基づく区分であり、予算書の数値とは異なるところがあります。」。
    //   R6・R7 は総務費と農林水産業費が予算書の款の額と 724 千円ずつ逆向きにずれ、Σ は差0 のまま通る（八頭町と同じ型）。予算書・予算説明書は全年度スキャン画像。R5・R4 は概要もスキャン。
    //   ⚠ 発行元のサイト（Imperva Incapsula）は自動取得を拒む（偵察は Wayback・WARP の写しで確認。回避はしていない）。
    code: "235628", name: "東栄町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "scanned-image"],
    reason: "町が公表する当初予算の概要の款別の表は、資料自身の注記で「決算統計に基づく区分であり、予算書の数値とは異なるところがあります」とされ、実際に一部の款の額が予算書と異なる。予算書はスキャン画像で文字のデータが無い。",
    url: "https://www.town.toei.aichi.jp/1524.htm",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-221",
  },
  // ---- 第203巡ここまで ----
  // ---- 第202巡（2026-12-17・docs/data-sources.md §13-220）----
  {
    // 磐梯町（074071）。財政のページは財務書類・財政状況等一覧表・社会保障充当・公共施設計画の4件だけで、旧サイト（WARP 2023-07-07）にも予算書は無い。
    //   磐梯弘報4月号の予算特集（R8〜R6 を確認）は款をまとめた円グラフ。「財政公表」の表は前年度の列が無く、kofu-yosansho を当てると「９月末現在」の列を
    //   前年度として読み Σ差0 で通る（郡上と同じ型）。R5 以前の広報は年度ごとには開いていない。
    code: "074071", name: "磐梯町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報の当初予算の記事は款をまとめた円グラフで、款別の前年度の額が無い。広報の「財政公表」の表にも前年度の列が無い。",
    url: "https://www.town.bandai.fukushima.jp/site/machizukuri/list68-254.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  {
    // 湯川村（074225）。財政情報は決算関係だけ。広報ゆがわ5月号の円グラフ（R8〜R2・H31 を確認）は万円丸め・歳入を「…等」にまとめ・款別の前年度なし。
    code: "074225", name: "湯川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の円グラフは万円単位で、歳入の一部の款をまとめており、款ごとの前年度の額が無い。",
    url: "https://www.vill.yugawa.fukushima.jp/site/gyousei-top/zaisei.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  {
    // 柳津町（074233）。財政のページは財政状況資料集と健全化判断比率だけ。全カテゴリの記事278件の題名に当初予算の記事は0件。
    //   款別は広報やないづ・議会だより（186号）の円グラフだけで、万円単位・前年度の比較は会計単位だけ。
    code: "074233", name: "柳津町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙・議会だよりの当初予算は万円単位の円グラフで、款別の前年度の額が無い。",
    url: "https://www.town.yanaizu.fukushima.jp/docs/2015021600090/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  {
    // 大蔵村（063657）。広報おおくら4月号の見開き「施政方針と当初予算」（R8〜R2 で同じ様式を確認）は、款別が構成比（％）の円グラフで、金額は総額と会計ごとの総額だけ。
    code: "063657", name: "大蔵村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は款別が構成比の円グラフだけで、款別の金額も前年度の額も無い。",
    url: "https://www.vill.ohkura.yamagata.jp/gyoseijoho/okuramuranogaiyo/tokei_opendata/1025.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  {
    // 川場村（104442）。公開データは財政状況資料集・財務書類・統計だけ。広報かわば4月号の円グラフは歳出の4款を「その他」にまとめ、款別の前年度なし。
    //   R8・R7・R5・R2 の4月号を開いて確認し、R6・R4・R3 は一覧で4月号があることだけを確認した（予算書が無いことはどの年度も同じ）。
    code: "104442", name: "川場村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。広報紙の当初予算の円グラフは一部の款を「その他」にまとめており、款ごとの前年度の額が無い。",
    url: "https://www.vill.kawaba.gunma.jp/kurashi/sonsei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  {
    // 鳴沢村（194298）。予算関係のページの R8〜R2 の7本は広報の当初予算特集の抜き刷りで、文字が輪郭化（pdffonts 0件）。款別の表は当年度の額だけ。
    code: "194298", name: "鳴沢村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["broken-text-layer", "format-mismatch"],
    reason: "当初予算の資料は広報紙の特集の抜き刷りで、文字のデータが入っていない。款別の表も当年度の額だけで、款ごとの前年度の額が無い。",
    url: "https://www.vill.narusawa.yamanashi.jp/gyosei/muragyosei/zaiseijokyo/1022.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  {
    // 南牧村（長野・203050。群馬の南牧村 103837 とは別団体）。財政係のページは財務書類・財政状況資料集・臨時交付金の効果検証だけ。
    //   議会だよりは画像だけのフリップブックで PDF の配布も無効。
    code: "203050", name: "南牧村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書・予算の概要・広報紙の予算の記事が、村のウェブサイトに掲載されていない。",
    url: "https://www.minamimakimura.jp/main/gov/soumu/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  {
    // 鮫川村（074845）R2。R2 で新設の款「環境性能割交付金」の前年度欄が空欄で、パーサが増減の列 2,000 を前年度として読む（前年度の歳入 Σ +2,000 で warning 止まり）。
    //   prevBlankAsZero は款番号で指定する方式で、款番号の無いこの様式では効かない。
    code: "074845", name: "鮫川村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "原典は健全だが、新設の款の前年度の欄が空欄で、款番号の無いこの様式では空欄を0と読ませる指定が効かず、前年度の額を誤って読む。",
    url: "https://www.vill.samegawa.fukushima.jp/sonseijoho/zaisei/zaisankanri/page000572.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-220",
  },
  // ---- 第202巡ここまで ----
  // ==== 第205巡（2026-12-17・docs/data-sources.md §13-223）====
  {
    // 歌志内市（012271）。財政のページは財政比較分析表・財政公表・健全化判断比率などだけで、予算書・予算の概要のページが無い。
    //   広報うたしない4月号の特集は歳出の「職員費」を各款から抜き出した独自の区分で、小さい款を「その他」にまとめ、前年度は「前年度と比べ○万円減少」の文章だけ。
    //   財政公表の款別の表は9月末の補正後の予算額で、前年度の列が無い。
    code: "012271", name: "歌志内市", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の特集は職員費を別に立てた独自の区分で、一部の款を「その他」にまとめており、款ごとの前年度の額が無い。",
    url: "https://www.city.utashinai.hokkaido.jp/hotnews/category/150.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  {
    // 壮瞥町（015750）。「予算の概要」（広報そうべつ4月号の抜き刷り）は会計別の総額表と円グラフだけ（歳入は款をまとめた区分・億円、歳出は性質別）。
    //   全款の当初額と前年度との増減は、R8 第1回定例会の会議録の提案説明の地の文にしか無い（都農町と同型）。R4 の概要はスキャン。
    code: "015750", name: "壮瞥町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。予算の概要は会計別の総額と円グラフだけで、歳入は款をまとめた区分、歳出は性質別で、款ごとの前年度の額が無い。",
    url: "https://www.town.sobetsu.lg.jp/chosei/gyosei/zaiseiunei.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  {
    // 愛別町（014567）。予算のページの「各会計予算総括表」（1ページ）は前年度との比較が会計ごとの合計だけ。款別は当年度のドーナツグラフだけで、R8 はそのグラフも無い。
    code: "014567", name: "愛別町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。予算の総括表は会計ごとの合計だけを前年度と比べており、款別は当年度のグラフだけで、款ごとの前年度の額が無い。",
    url: "https://www.town.aibetsu.hokkaido.jp/08/03/611",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  {
    // 鶴居村（016675）。村の財政のページに予算の項目が無い（旧サイトの WARP にも H30 のスキャン1件だけ）。
    //   広報つるい5月号の予算特集は万円単位で、歳入は財源の区分、歳出は性質別。款別は構成比（％）だけ。議会だよりの款別の棒グラフにも前年度が無い。
    code: "016675", name: "鶴居村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙・議会だよりの当初予算の記事は万円単位で、款別は構成比か当年度の額だけで、款ごとの前年度の額が無い。",
    url: "https://www.vill.tsurui.lg.jp/muranoshokai_sonsei/muranozaisei/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  {
    // 上砂川町（014257）。「予算の概要」（2ページ）は会計別の総額の前年度比較と、款別の当年度の円グラフだけ（職員費を別に立て、労働・農林水産業・商工費をまとめる）。
    //   R2 は独自の分類（住民サービス費・人件費など）。R4 は文字が取れない。R8 の概要の額は4〜6月の補正を含む。奈井江町（§13-204）と同型。
    code: "014257", name: "上砂川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。予算の概要は会計ごとの総額だけを前年度と比べており、款別は当年度の円グラフだけで、款ごとの前年度の額が無い。",
    url: "https://town.kamisunagawa.hokkaido.jp/chosei/zaisei/752.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  {
    // 遠別町（014869）。「予算概要」（6ページ）の一般会計の表は性質別の6区分だけ。広報えんべつ4月号の予算記事は款の構成比（％）の円グラフだけ。
    code: "014869", name: "遠別町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。予算の概要は性質別の区分だけで、広報紙の当初予算の記事は款の構成比だけで、款別の金額も前年度の額も無い。",
    url: "https://www.town.embetsu.hokkaido.jp/docs/page2021031800016.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  {
    // 南富良野町（014621）。財政のページに予算の項目が無い（サイト内検索でも0件）。広報みなみふらの4月号「予算のあらまし」は円グラフで、
    //   億・万円表記・当年度だけ・歳出に「職員費」、歳入に「その他」。R6 の号は文字が取れない。R5・R4・R2 は見た号に予算記事が無く、R3 は取得できていない。
    code: "014621", name: "南富良野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフで、当年度の額だけで款ごとの前年度の額が無く、職員費・その他の区分が混じる。",
    url: "https://www.town.minamifurano.hokkaido.jp/kurashi-info/%e8%b2%a1%e6%94%bf/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  {
    // 妹背牛町（014338）。各種計画書等関係のページの財政の資料は健全化判断比率・財政状況資料集・財務書類だけで、予算の項目が無い。
    //   広報もせうし4月号の予算特集は円グラフに万円の額を添えたもので、歳入は一部の款を「その他の収入」にまとめ、前年度との比率は会計別の総額だけ。町政執行方針・議会だよりも会計別だけ。
    code: "014338", name: "妹背牛町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の円グラフは万円単位で、歳入の一部の款をまとめており、款ごとの前年度の額が無い。",
    url: "https://www.town.moseushi.hokkaido.jp/gyousei/documents/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-223",
  },
  // ---- 第205巡ここまで ----
  // ---- 第200巡（§13-218）----
  {
    // 上川町（014575）。予算説明書（「ことしの上川町の予算」・H22〜R8）だけで、款別は本年度額の円グラフ（民生・衛生費、その他などにまとめた区分）。予算書・議案はウェブに無い。
    code: "014575", name: "上川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。予算説明書の款別は本年度額だけの円グラフで、一部の款をまとめた区分になっており、款別の前年度の額が無い。",
    url: "https://www.town.hokkaido-kamikawa.lg.jp/section/kikakusoumu/chs81200000006jx.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 沼田町（北海道・014389）。総務財政課のページに予算の項目が無い。広報ぬまた7月号「町の財政状況公表」は款別の当初予算額（万円）と補正額で、前年度の列が無い。広報4月号は主要事業だけ。
    code: "014389", name: "沼田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報の財政状況の公表は款別の当初予算額（万円）と補正額だけで、款別の前年度の額が無い。",
    url: "https://www.town.numata.hokkaido.jp/section/soumu/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 乙部町（013641）。財政課のページは財政状況資料集と社会保障財源化分の充当表だけ。広報おとべ5月号「予算概要」は歳出10款・歳入8区分に「その他」を加えた表で、前年度は差額（前年度対比）だけ。
    code: "013641", name: "乙部町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報の予算概要は一部の款を「その他」にまとめた表で、前年度は額ではなく差額だけ。",
    url: "https://www.town.otobe.lg.jp/section/zaisei/e0taal0000000c5z.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 豊頃町（016454）。予算・決算のページは財政状況資料集など。広報とよころ4月号「予算の概要」（H31〜R8）は円グラフで、歳入は款をまとめた区分、歳出の前年度比較は増減額だけ。
    code: "016454", name: "豊頃町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。広報の予算の概要は円グラフで、歳入は一部の款をまとめた区分で前年度の額が無く、歳出は前年度との増減額だけ。",
    url: "https://www.toyokoro.jp/life/6/27/97/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 和寒町（014648）。財政公表のページは社会保障財源の充当計画・予算執行状況（9月30日現在）・財務書類だけ。広報4月号は性質別の円グラフで前年比は総額だけ。
    code: "014648", name: "和寒町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報の予算の記事は性質別の円グラフで、款別の予算額と前年度の額が無い。",
    url: "https://www.town.wassamu.hokkaido.jp/affairs/finance/published-financial/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 仁木町（014079）。財政課のページに予算の記事が無い。広報仁木4月号は款をまとめた円グラフで前年度は総額だけ（R8 は確認、R7・R6 は画像。R5〜R2 の4月号は中身を開いていない）。
    //   R5〜R2 は広報の号を開いていないので載せない（理由を特定できていない年度）。
    code: "014079", name: "仁木町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報の当初予算の記事は一部の款を「その他」などにまとめた円グラフで、款別の前年度の額が無い。",
    url: "https://www.town.niki.hokkaido.jp/section/zaiseika/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 月形町（014303）R5〜R2。R8〜R6 は同じ「予算の概要」の抜粋で収録済み。R5〜R2 の抜粋は文字層の無いスキャン画像（旧サイト /secure/<id>/R?yosan.pdf と同一ファイル）。
    code: "014303", name: "月形町", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書の抜粋がスキャン画像で、文字のデータが入っていない。",
    url: "https://www.town.tsukigata.hokkaido.jp/page/3872.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 京極町（013994）。財政状況のページ（/page/4284.html）は財政状況資料集・財務書類・「令和7年度作成 財政状況」（総額の推移・会計別総括・R7 の円グラフ）だけ。
    //   広報きょうごく・議会だよりは会計別の総額だけ。2026-02 のリニューアル前の旧サイト（Wayback）の財政のページにも予算の資料は無い。WARP は館内限定公開。
    code: "013994", name: "京極町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。財政状況の資料・広報・議会だよりは会計別の総額と円グラフだけで、款別の前年度の額が無い。",
    url: "https://www.town-kyogoku.jp/page/4284.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  {
    // 下川町（014681）R6〜R2。R8・R7 は「一般会計歳入歳出事項別明細書」が公開されているが、歳出の2桁の款番号が -layout で割れてパーサ待ち（issue #591）。
    //   「予算状況」のページは 2025-03（R7）が最初で、財政のインデックスの Wayback（2022-05・2024-06）にも無い。予算説明書「知ってなっとく」は款別の予算額だけで前年度の額が無い。
    code: "014681", name: "下川町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書（事項別明細書）は町のウェブサイトに掲載されていない。予算説明書は款別の予算額だけで、款別の前年度の額が無い。",
    url: "https://www.town.shimokawa.hokkaido.jp/gyousei/zaisei/test01/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-218",
  },
  // ---- 第200巡ここまで ----
  // ---- 第199巡（2026-12-17・docs/data-sources.md §13-217）----
  {
    // 国頭村（473014）。財政（/zaisei/）・行政情報（/gyousei/）のページと WordPress のメディア検索に予算書・予算の概要が無い。広報くにがみの円グラフ（R3・R2）は当年度だけ、財政事情書（R1〜R5）は補正後の予算現額と執行率、議会だよりは総額と主な事業だけ。
    code: "473014", name: "国頭村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。中身を確かめた広報紙の円グラフ（令和3年度・令和2年度）は当年度の額だけで、財政事情書は補正後の予算現額で、どちらも款別の前年度当初の額が無い。",
    url: "http://www.vill.kunigami.okinawa.jp/gyousei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 伊江村（473154）。財政状況のページ（WARP の 2015〜2026 の写しも）に予算が無い。村広報「イーハッチャー」の施政方針と議会広報「いえそん」6月号の予算は「会計別予算額調書」（会計ごとの総額）だけ。
    code: "473154", name: "伊江村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。中身を確かめた広報紙と議会広報の予算の記事は、会計ごとの総額だけで款ごとの額が無い。",
    url: "https://www.iejima.org/category/bunya/gyosei/gyousei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 竹富町（473812）。財政課のページとサイトマップ・Wayback の URL 一覧に予算の資料が無い。広報たけとみちょう（R4・R5 の4月号）は歳入を「地方譲与税等」「その他」にまとめた円グラフで前年度は総額だけ、議会だより（R8 は第54号）は会計ごとの総額だけ。
    code: "473812", name: "竹富町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。中身を確かめた広報紙の予算の記事（令和4年度・令和5年度）は款をまとめた円グラフで前年度は総額だけ、議会だより（令和8年度）は会計ごとの総額だけ。",
    url: "https://www.town.taketomi.lg.jp/soshiki/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 相良村（435104）R3〜R8。款別の前年度比較は議会だよりさがら（47・51・55・59・63・67号）の3月定例会の記事だけで、金額が「3億8,851万8千円」のような億・万・千円の表記。既存パーサはこの表記を読めない（R8 で try-parse が落ちることを確認）。R2 は訂正版の千円表で収録した。
    code: "435104", name: "相良村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["parser-unsupported"],
    reason: "議会だよりの款別の表が億・万・千円の表記で、こちらのパーサがこの金額の書き方を読めない。",
    url: "https://www.vill.sagara.lg.jp/q/aview/57/470.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 南小国町（434230）R7〜R2。予算書（/gyousei/zaisei/yosan-sho/）の各年度の「一般会計（当初）」PDF は全ページがスキャン画像でフォントが0件。R8 は文字があり収録した。
    code: "434230", name: "南小国町", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書が紙をスキャンした画像の PDF で、文字のデータが無い。",
    url: "https://www.town.minamioguni.lg.jp/gyousei/zaisei/yosan-sho/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 日之影町（454427）。財政のページ（/categories/chousei/zaisei/）に予算が無く、Wayback の URL 一覧にも予算の資料が無い。広報ひのかげ4月号は画像だけの性質別の円グラフ、議会だよりはスキャンで総額だけ、会議録の提案理由は款ごとの当年度額と前年度比の％だけ。
    code: "454427", name: "日之影町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。中身を確かめた広報紙（令和8年度）は性質別の円グラフ、議会だより（令和8年度）は総額だけで、款別の前年度の額が無い。",
    url: "https://www.town.hinokage.lg.jp/categories/chousei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 五ケ瀬町（454435）。予算の資料は「予算の概要」ページ（/kakuka/soumu/zaimu/1808.html）の概要版1枚だけで、政策テーマ4区分の億円の金額と総額だけ（款別も前年度比較も無い）。ページは年度ごとに差し替え式で R7 以前は残っていない。予算書・議案は議会・財政のページに無い。
    code: "454435", name: "五ケ瀬町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算書がウェブに無い。予算の概要は令和8年度の1年分だけがあり、政策テーマ別の金額だけで、款別の額も前年度との比較も無い。令和7年度以前の概要は、公開で見られる写しが見つからなかった。",
    url: "https://www.town.gokase.miyazaki.jp/kakuka/soumu/zaimu/1808.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 和束町（263656）。予算書・予算の概要がサイトに無い。款別の金額は相楽東部広域連合の広報紙「れんけい」5月号の和束町の当初予算報告（R2〜R8）の円グラフで当年度だけ。前年度と比べた「会計別予算の総括」は一般会計の総額1行だけ。
    code: "263656", name: "和束町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "町は予算書・予算の概要をウェブに掲載していない。款別の金額は広報紙の円グラフの当年度だけで、前年度と比べた表は一般会計の総額だけ。",
    url: "https://www.town.wazuka.lg.jp/kakukanogoannai/somuka/koho_kocho/backnumber/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 高山村（群馬 104281。長野県高山村 205435 とは別団体）。「当初予算の概要」（/01soumu/zaisei/yosan/r8yosan.pdf ほか R8〜R2）の歳出は14款・前年度当初つきだが、歳入は自主財源・依存財源の下に「諸収入等」「交付金等」と款をまとめた12区分。予算書はウェブに無い。
    code: "104281", name: "高山村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書がウェブに無い。予算の概要の歳入の表は、複数の款を1行にまとめた区分で、款別になっていない。",
    url: "https://www.vill.takayama.gunma.jp/01soumu/zaisei/top.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  {
    // 湯前町（435066）。予算のカテゴリ（list00402）は現行サイトでも Wayback の写し（2020-08〜2025-08）でも記事0件。
    //   財政事情の公表の5月号（Wayback に R4・R6・R7）は、歳入は当初3年分の款別の比較表があるが、歳出は当年度の款・項の額だけで前年度の列が無い（前年比較は性質別だけ）。
    code: "435066", name: "湯前町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。中身を確かめた財政事情の公表の当初予算の状況（令和4年度・令和6年度・令和7年度）は、歳出の款別の表が当年度の額だけで、前年度の額が無い。",
    url: "https://www.town.yunomae.lg.jp/list00402.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-217",
  },
  // ---- 第199巡ここまで ----
  // ---- 第201巡（§13-219）----
  {
    // 藤里町（053465）。財政のページ（企画財政係）は決算カード・財務書類・健全化判断比率などだけで、予算書・予算の概要が一度も載っていない
    //   （Wayback の各年のスナップショットと /up/files/ の 4,463 件でも予算資料は0件）。広報は 2017 年までしか載っていない。
    code: "053465", name: "藤里町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "町のウェブサイトに予算書・予算の概要など款別の予算資料が掲載されていない（財政のページは決算カード・財務書類・健全化判断比率などだけ）。",
    url: "https://www.town.fujisato.akita.jp/town/soshiki/c52/c72/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  {
    // 寿都町（013927）。予算書・予算の概要が無く、款別の表は広報すっつ4月号 p.8 だけ。歳入は自主財源・依存財源それぞれに「その他」の行、
    //   歳出は「労働費・その他」で款が合算されている。しかもテキスト層は ToUnicode の無いフォントで漢字が化け、数字も1ずつずれる。
    code: "013927", name: "寿都町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "broken-text-layer"],
    reason: "町のウェブサイトに予算書が掲載されていない。広報の予算の表は、歳入・歳出とも一部の款を「その他」にまとめており、テキスト層も文字化けしている。",
    url: "http://www.town.suttu.lg.jp/town/detail.php?id=25",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  {
    // 猿払村（015113）。当初予算の資料は「予算の概要（我が村の予算）」（R8〜R2）だけで、款別は当年度だけの円グラフ画像（万円・歳入は「その他」、
    //   R8 の歳出は「諸支出金・予備費」にまとめる）、前年度との比較は会計別の総額だけ。予算書はサイトマップを全部たどっても無い。
    code: "015113", name: "猿払村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書が掲載されていない。「予算の概要」は款別が当年度だけの円グラフで、前年度との比較は会計別の総額だけ。",
    url: "https://www.vill.sarufutsu.hokkaido.jp/hotnews/category/130.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  {
    // 古平町（014061）。予算・財政・決算のページ自体が無い（サイトマップ・/town/detail.php?id=1〜450 の総当たりで0件）。
    //   予算の数字は広報ふるびらだけで、会計別の総額（前年度比較つき）と歳入の財源別・歳出の性質別の構成比（%）だけ。款別の金額表は無い。
    code: "014061", name: "古平町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報の予算の記事は会計別の総額と構成比（%）だけで、款別の金額が無い。",
    url: "https://www.town.furubira.lg.jp/town/detail.php?id=63",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  {
    // 小平町（014826）R8・R7・R6・R4・R3・R2。予算書・予算の概要のページが無く、予算は広報おびら4月号と議会だより5月号だけ。
    //   款別に前年度額がそろうのは議会だより第96号（R5）だけで収録済み。ほかの年度は円グラフで「議会費ほか」「その他」に合算・款別の前年度額なし。
    code: "014826", name: "小平町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。広報・議会だよりの予算の記事は円グラフで、一部の款をまとめており、款別の前年度の額が無い。",
    url: "https://www.town.obira.hokkaido.jp/gikai/0.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  {
    // 大潟村（053686）R2。R8〜R3 は財政報告書（下半期版）で収録済み。R2 当初を載せるはずの R1 下半期版は、現行サイトにも WARP の旧
    //   「行政情報の公表」一覧（2021-04・2023-01）にも無い。広報おおがた 2020年4月号 p.10 は円グラフ（%）と会計別総額だけ。
    code: "053686", name: "大潟村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "令和2年度の当初予算を載せた財政報告書（令和元年度下半期版）が掲載されていない。広報の予算の記事は円グラフで、款別の前年度の額が無い。",
    url: "https://www.vill.ogata.akita.jp/archive/contents-106",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  {
    // 新篠津村（013048）R8・R7・R6。R5〜R2 は広報4月号「予算概要」の表で収録済み。R6 号以降は表が無くなり円グラフ（万円）だけで、
    //   「その他」「諸支出金・予備費」に合算・款別の前年度額なし（前年比は主な増減理由の数件だけ）。予算書はウェブに無い。
    code: "013048", name: "新篠津村", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書が掲載されていない。令和6年度以降の広報の予算の記事は円グラフで、一部の款をまとめており、款別の前年度の額が無い。",
    url: "https://www.vill.shinshinotsu.hokkaido.jp/kouhou/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  {
    // 天塩町（014877）R6・R3・R2。R8・R7・R5 は「予算説明資料」で収録済み。資料のページは最新年度だけを置き、R6 の説明資料
    //   （/wp-content/uploads/2024/08/085b7b04cebf2d59df42a35ada4e52c7.pdf）は現行サイトで 404・Wayback の写しも無い（WARP は館内限定）。
    //   予算説明資料は R5 から。R3・R2 は広報5月号の円グラフ（万円）と総額だけで、財政事情の6月号も掲載が無い。
    //   R4 は「財政事情 令和4年6月」（款別の表がある様式）が Wayback から取れず未確認なので、ここには載せない（docs §13-219）。
    code: "014877", name: "天塩町", dataset: "budget", fiscalYears: ["R6", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "令和6年度の予算説明資料はウェブから消えていて写しも無い。令和3年度以前は予算説明資料が無く、広報の予算の記事は円グラフで、款別の前年度の額が無い。",
    url: "https://www.teshiotown.hokkaido.jp/?page_id=317",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-219",
  },
  // ---- 第201巡ここまで ----
  // ==== 第212巡（2026-12-23・docs/data-sources.md §13-230）====
  {
    // 赤井川村 R7〜R2。「ことしの村のしごと」（/kurashi/soumu/post.html）の R7〜R2 は R8 と同じ様式（款別・千円・前年度予算額）だが、
    //   紙をスキャンした画像（pdftotext が空・pdffonts 0件。R5〜R2 は DocuScan、R7・R6 は Haru Free PDF Library の画像）。WARP の年度ページの写しにも別版は無い。
    code: "014095", name: "赤井川村", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "当初予算の概要（ことしの村のしごと）は紙をスキャンした画像で、機械可読な文字が入っていない。",
    url: "https://www.akaigawa.com/kurashi/soumu/post.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-230",
  },
  {
    // 中川町（北海道）R8・R6・R4・R3。財政状況（b02d3l0000001elc.html）の「当初予算の概要」は R7・R5・R2 と同じ様式だが、
    //   コピー機のスキャン（DocuCentre。pdffonts 0件・pdftotext は改ページだけ）。広報ナカガワ5月号の予算特集は万円の丸め、議会だよりは会計別の総額だけ。
    code: "014711", name: "中川町", dataset: "budget", fiscalYears: ["R8", "R6", "R4", "R3"],
    categories: ["scanned-image"],
    reason: "当初予算の概要は紙をスキャンした画像で、機械可読な文字が入っていない（広報紙の予算特集は万円単位）。",
    url: "https://www.town.nakagawa.hokkaido.jp/section/kikakuzaisei/b02d3l0000001elc.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-230",
  },
  {
    // 中頓別町 R8〜R2。「私たちのまちのしごとと予算」（/bunya/5419/）のダイジェスト版は万円・款を合算（国からの分配金・その他・予備費・労働費）・
    //   前年度は対前年比（%）だけ（R4〜R2 は画像）。予算説明資料は事業ごとの説明で、款別の一覧・前年度列・合計行が無い。予算書はサイトに無い。
    code: "015130", name: "中頓別町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書がウェブに無い。予算のダイジェスト版は万円単位で一部の款をまとめており、款ごとの前年度は増減率だけで額が無い。予算説明資料は事業ごとの説明で、款別の前年度の額が無い。",
    url: "https://www.town.nakatombetsu.hokkaido.jp/bunya/5419/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-230",
  },
  {
    // 幌加内町 R8〜R2。サイトに予算書・予算説明書・予算の概要が無い（財政状況は決算カード・資料集・健全化判断比率だけ）。
    //   広報ほろかない4月号の「令和N年度予算」見開きは、各会計予算統括表（前年度は会計別の総額だけ）と円グラフ（万円・職員費を別立て・その他にまとめた区分）。
    code: "014729", name: "幌加内町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフで、万円単位で、款と違う区分にまとめてあり、前年度は会計ごとの総額だけ。",
    url: "https://www.town.horokanai.hokkaido.jp/information/zaisei",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-230",
  },
  {
    // 初山別村 R8〜R2。財政状況（/gyosei/gyoseijoho/zaiseijokyo.html）の「予算概要説明書」は R8〜R6 だけで、款別の比較は棒グラフ（百万円・小数1桁）、
    //   歳入は「各交付金」「使用料等」「その他」にまとめてある。R5〜R2 の説明書はサイトにも Wayback の掲載ページの写しにも無い。
    //   広報しょさんべつ5月号の「各会計予算の概要」は円グラフで、前年度は総額の差だけ（R4 の号は画像）。
    code: "014851", name: "初山別村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算概要説明書の款別の比較は百万円単位の棒グラフで、歳入は款をまとめてある（令和5年度以前の説明書はウェブに無い）。広報紙の予算の記事は円グラフで、前年度は総額だけ。",
    url: "https://www.vill.shosanbetsu.lg.jp/gyosei/gyoseijoho/zaiseijokyo.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-230",
  },
  {
    // 泊村 R8〜R2。予算書・予算の概要はサイトに無い（行政情報は財政状況資料・健全化判断比率・財務書類・監査だけ）。
    //   広報とまり4月号の「歳入」「歳出」の表（千円・款別・合計行つき）は列が「予算額・構成比・増減・前年度対比」で、前年度の額の列が無い。
    //   当年度−増減は7年度とも前年度の当初と一致する（偵察の実測）が、kofu-yosansho は増減を前年度として読む（try-parse で実測）。
    //   「前年度＝当年度−増減」で収録するかは人の判断待ち（docs §13-230）。認めないと決まったら format-mismatch に替える。
    //   分類は南陽 R6〜R3（前年度＝当年度総額−比較で組む改修が要る）と同じ parser-unsupported。
    code: "014036", name: "泊村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "parser-unsupported"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の表は款別・千円だが、前年度は額の列ではなく増減額で載っており、こちらの抽出処理がその読み方に対応していない。",
    url: "https://www.vill.tomari.hokkaido.jp/machizukuri/koho/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-230",
  },
  {
    // 島牧村 R8〜R2。村のサイトに予算のページが無い（行政カテゴリの全リンク・content=140〜175 を確認）。
    //   広報しままき4月号の当初予算の記事は円グラフ（R8〜R6 は万円、R5〜R2 は千円）で当年度だけ、前年度は一般会計の総額の増減だけ。
    //   議会広報「かりば」・行政執行方針は会計ごとの総額と前年度比だけ。
    code: "013919", name: "島牧村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフで、款ごとの前年度の額が無い（令和6年度以降は万円単位）。",
    url: "https://www.vill.shimamaki.lg.jp/category/detail.php?category=administration&content=144",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-230",
  },
  // ---- 第212巡ここまで ----
  // ==== 第206巡（2026-12-17・docs/data-sources.md §13-224）====
  {
    // 奥尻町（013676）。「財政・予算・決算」カテゴリ（/hotnews/category/161.html）は財政状況資料集・財務書類など7件で予算は0件。議会のページも議案・予算書なし。
    //   広報おくしり4月号の「財政」2ページ（R8〜R2 の7年度とも同型を確認）は円グラフ・棒グラフで、金額は万円と千円の混在、前年度の額も増減率も無い。
    code: "013676", name: "奥尻町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフで、万円単位で、前年度の額が無い。",
    url: "https://www.town.okushiri.lg.jp/hotnews/category/161.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-224",
  },
  {
    // 雨竜町（014362）。「財政情報」（/town/30/138/）は財政状況資料集など5件で予算なし。議会の定例会ページは議案の題名と議決結果だけ。旧サイト（Wayback）にも予算のページなし。
    //   広報うりゅう4月号は円グラフ（万円・構成比・「その他」あり・前年度なし）、議会広報5月号は万円の表（款をまとめた行あり・前年度なし）。R8〜R6 を開いて確認（R5 の広報4月号には予算の記事が無く、R5〜R2 の議会広報・R4〜R2 の広報は開いていないので R5 以前は台帳に載せていない）。
    code: "014362", name: "雨竜町", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙・議会広報の当初予算は万円単位で一部の款をまとめており、前年度の額が無い。",
    url: "https://www.town.uryu.hokkaido.jp/town/30/138/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-224",
  },
  {
    // 礼文町（015172）。「まちの財政」（/hotnews/category/238.html）は財務書類・財政状況資料集など11件で予算なし。議会の審議結果のページも予算書なし。
    //   広報れぶん4月号 p.2「令和N年度当初予算」（R8〜R2 で同型）は円グラフで、歳入は当年度の額だけ、歳出は性質別、前年度は会計ごとの合計の増減率だけ。
    code: "015172", name: "礼文町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフで、歳出は性質別、前年度は会計ごとの増減率だけ。",
    url: "https://www.town.rebun.hokkaido.jp/hotnews/category/238.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-224",
  },
  {
    // 利尻富士町（015199）。財政のページ（/rishirifuji/1144.htm）に当初予算書・予算の概要なし。広報「りしり富士」の「予算概要」は歳出だけ款別の千円表（前年度の列は R8〜R4）で、
    //   歳入は7区分の円グラフ。議会だよりの歳入内訳は万円で、前年度は増減額・率だけ、款をまとめた行あり。kofu-yosansho は歳入の見出しが必須で歳出だけの資料は通らない。
    code: "015199", name: "利尻富士町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書がウェブに無い。広報紙の予算概要は歳出だけが款別の表で、歳入は円グラフ。議会だよりの歳入は万円単位で、一部の款をまとめている。",
    url: "https://www.town.rishirifuji.hokkaido.jp/rishirifuji/1144.htm",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-224",
  },
  {
    // 陸別町（016489）。財政のページ（/chosei/zaisei/）と WARP の写し（2015・2020）のメニューに予算の項目なし。広報りくべつ4月号は総額の文章だけ、議会だよりは会計別の総額（万円）と前年度比（％）、
    //   財政事情の公表は予算現額と執行額で款をまとめ前年度なし。広報・議会だよりの PDF は全号 ToUnicode の無いフォントで文字を読み出せない。
    code: "016489", name: "陸別町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "broken-text-layer"],
    reason: "予算書・予算の概要がウェブに無い。広報紙・議会だよりは総額か会計ごとの額（万円）だけで、款別の前年度の額が無く、文字のデータも読み出せない。",
    url: "https://www.rikubetsu.jp/chosei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-224",
  },
  {
    // 真狩村（013960）。財政状況の公表（/gyosei/zaisei/）は財務書類・財政状況資料集・健全化判断比率だけで予算なし。WARP の同ページ（2018-04〜2024-01 の7版）にも、予算は
    //   「平成28年度予算説明資料」（2021-07 の版で削除・範囲外の年度）しか無い。議会だより5月号の予算特別委員会の表は会計別の総額だけ。
    //   広報まっかり5月号・11・12月号の「予算執行状況」は款別だが予算現額（補正後・繰越明許費を含む）と収入済額で、当初額・前年度額が無い。
    code: "013960", name: "真狩村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。議会だよりの予算の表は会計ごとの総額だけで、広報紙の予算執行状況は款別だが補正後の予算現額で、当初額と前年度の額が無い。",
    url: "https://www.vill.makkari.lg.jp/gyosei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-224",
  },
  {
    // 秩父別町（014346）。財政情報のページ（content=87）は財政状況資料集・健全化判断比率・消費税の使途・財務書類・公営企業の抜本改革だけ。議会のページも議決結果・会議録・執行方針だけ。
    //   広報ちっぷべつ4月号の「当初予算の概要」（R8〜R2 で同型）は円グラフで、款の額は億円の小数1桁、款ごとの前年度の額が無い。歳出に「職員費」「予備費等」、歳入に「その他」のまとめ方の区分。
    code: "014346", name: "秩父別町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は円グラフで、款の額は億円単位、款ごとの前年度の額が無く、一部の款をまとめている。",
    url: "https://www.town.chippubetsu.hokkaido.jp/category/detail.html?category=town&content=87",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-224",
  },
  // ---- 第206巡ここまで ----
  // ---- 第207巡（§13-225）----
  {
    // 浦臼町（014311）。行財政のページ（/kurashi/tyousei/gyozaisei/）に予算の資料が無い。予算書と「各会計予算案説明資料」は議会に配付されるだけで
    //   ウェブに無い（R8 第1回定例会の会議録で副町長が説明資料を読み上げている）。議会だより（No.170〜No.194）の予算記事は総額と「教育関係」「産業関係」などの独自の区分の額、前年度比の率だけ。
    code: "014311", name: "浦臼町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の説明資料が掲載されていない。議会だよりの予算記事は総額と町独自の区分の額だけで、款別の表と前年度の額が無い。",
    url: "https://town.urausu.hokkaido.jp/kurashi/tyousei/gyozaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 今別町（023035）。財政のページ（/gyousei/koukai/zaisei.html）は財務書類・健全化判断比率・財政状況資料集・地方消費税の使途（「当初予算」と名の付く PDF は消費税の充当先）だけ。広報いまべつ4月号の当初予算は、歳出が目的別の円グラフ（当年度だけ）、
    //   歳入は「その他諸収入 使用料及び手数料他」などにまとめた円グラフで、前年度は会計別の総額だけ。議会だより 223号（R7）にだけ歳出の款別＋前年度当初の一覧表があるが、歳入の表が無い。
    code: "023035", name: "今別町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算は円グラフで、歳入は一部の款をまとめた区分、款別の前年度の額が無い。",
    url: "https://www.town.imabetsu.lg.jp/gyousei/koukai/zaisei.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 佐井村（024261）。予算書は掲載なし。予算の資料は「私たちの村の予算」（H19〜R6・むらづくり基本条例のページ）だけで、文字がアウトライン化されていてテキスト層が無く、
    //   歳入は8区分、歳出は議会費・商工費・土木費・労働費・災害復旧費を「その他」にまとめ、前年度の款別の額が無い。R7・R8 はこの資料も掲載されていない（議会だよりは会計別の総額だけ）。
    code: "024261", name: "佐井村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "broken-text-layer"],
    reason: "村のウェブサイトに予算書が掲載されていない。予算の要約資料は文字のデータが入っておらず、一部の款を「その他」にまとめ、款別の前年度の額が無い。令和7年度以降は要約資料も掲載されていない。",
    url: "https://www.vill.sai.lg.jp/status-initiatives/basic-ordinances/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 蓬田村（023043）。財政情報のページ（/sonsei/zaisei/）は財務書類・健全化判断比率・地方消費税の使途だけ。広報よもぎた4月号の当初予算は、歳入が財源別・歳出が性質別の円グラフ（万円）で、
    //   目的別は「村民１人あたり」の円だけ。議会だより 225号の歳出の款別の円グラフも当年度だけ。前年度との比較は総額の率だけ。
    code: "023043", name: "蓬田村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙・議会だよりの当初予算は円グラフで、歳入は財源別、款別の前年度の額が無い。",
    url: "https://www.vill.yomogita.lg.jp/sonsei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 新郷村（024503）。情報公開のページ（/public/ogani/info_main/）に当初予算の資料が無い。広報しんごう3月号の特集「当初予算と主な事業」は、歳入が円グラフの7区分（「その他」にまとめる）で前年度なし、
    //   歳出は10款の当年度（前年度）があるが、議会費は円グラフだけで前年度なし・予備費は単独の表示なし。
    code: "024503", name: "新郷村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算は、歳入が一部の款を「その他」にまとめた円グラフで前年度の額が無く、歳出も一部の款の前年度の額が無い。",
    url: "https://www.vill.shingo.aomori.jp/public/ogani/info_main/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 北竜町（014371）。財政のページ（/chosei/zaisei/）に当初予算の資料が無く、旧サイトのアップロード一覧（Wayback）にも予算書が無い。広報ほくりゅう4月号の「一般会計内訳」は
    //   円グラフで文字がアウトライン化され、議会費・労働費・災害復旧費・予備費を「その他」にまとめ、性質別の「職員給」が款と並び、前年度の額が無い（R8〜R4 で確認。R3 以前の広報は現行サイトに無い）。
    code: "014371", name: "北竜町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "broken-text-layer"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算は文字のデータが入っていない円グラフで、一部の款を「その他」にまとめ、款別の前年度の額が無い。",
    url: "https://www.town.hokuryu.hokkaido.jp/chosei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 利尻町（015181）。現行サイト（rishiri-town.jp）に予算書・予算の概要のページが無い。広報りしり4月号「予算が決まりました！」は会計別の総額と、歳入の6区分・歳出の性質別（当年度だけ）。
    //   款名（議会費・民生費・衛生費）は R8〜R2 の7号すべてで0件。旧ドメイン（town.rishiri.hokkaido.jp）は Incapsula の JS チャレンジで 503（回避していない）、WARP の写しは館内限定。
    code: "015181", name: "利尻町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算は会計別の総額と、歳入の区分・歳出の性質別の当年度の額だけで、款別の表が無い。",
    url: "https://rishiri-town.jp/くらし・各種手続き/1231-2/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 積丹町（014052）。予算書・予算の概要は掲載なし（財政のページ content0098 は健全化判断比率・財政状況資料集・財務書類・経営戦略だけ）。広報しゃこたん4月号「まちの予算の概要」の
    //   歳出は11款のあとに小さい款をまとめた「その他」の行がある（R8〜R2 とも）。歳入は R8 だけ款別＋前年度で、R7〜R2 は「増減が大きい歳入」の抜き出しの表
    //   （kofu-yosansho に当てると款でない行のまま Σ差0 で通る）。「その他」の束ね行は北斗・浦河などと同じく収録しない。
    code: "014052", name: "積丹町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が掲載されていない。広報紙の予算の概要は、歳出が一部の款を「その他」にまとめた表で、令和7年度以前は歳入が増減の大きいものだけを抜き出した表。",
    url: "https://www.town.shakotan.lg.jp/contents/post-213.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 占冠村（014630）R8・R7・R3。「一般会計予算の概要」（予算の概要及び決算書のページ）が複合機のスキャン画像（テキスト層なし）。
    code: "014630", name: "占冠村", dataset: "budget", fiscalYears: ["R8", "R7", "R3"],
    categories: ["scanned-image"],
    reason: "この年度の予算の概要はスキャン画像で、文字のデータが入っていない。",
    url: "https://www.vill.shimukappu.lg.jp/shimukappu/section/soumu/nmudtq000004sjrr.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 占冠村（014630）R4。「一般会計予算の概要」は文字がアウトライン化された画像の PDF で、取れるテキストは印字のページ番号だけ。
    code: "014630", name: "占冠村", dataset: "budget", fiscalYears: ["R4"],
    categories: ["broken-text-layer"],
    reason: "この年度の予算の概要は文字が図形として描かれていて、文字のデータが取り出せない。",
    url: "https://www.vill.shimukappu.lg.jp/shimukappu/section/soumu/nmudtq000004sjrr.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  {
    // 占冠村（014630）R6・R5・R2。「一般会計予算の概要」はテキスト層があり、款別の当年度・前年度・合計がそろう（R6 は Σ・年度間とも一致）。
    //   ただし歳出の款別は「目的別歳出の内訳」の款が列・性質別が行の表で、歳入は款・項・目・節の入れ子の表。kofu-yosansho に当てると歳出は性質別の行を款として
    //   Σ差0 のまま読み（静かに誤る）、歳入は款名が連結して Σ が割れる ⇒ 新しいパーサが要る（issue #592）。
    code: "014630", name: "占冠村", dataset: "budget", fiscalYears: ["R6", "R5", "R2"],
    categories: ["parser-unsupported"],
    reason: "原典は健全だが、歳出の款が列に並ぶ表と、歳入の款・項・目が入れ子になった表で、こちらの抽出処理が対応していない。",
    url: "https://www.vill.shimukappu.lg.jp/shimukappu/section/soumu/nmudtq000004sjrr.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-225",
  },
  // ---- 第207巡ここまで ----
  // ---- 第220巡（§13-238）----
  {
    // 大和村（465232）R3。「R３ 歳入当初予算額」（documents/r3_sainyuuyosan.pdf）の「法人事業税交付金 700 0.0%（空白）700」で前年度セルが空欄。既定の列順では比較の 700 を前年度に読み、
    //   歳入の前年度 Σ が +700 ずれる（validate は warning どまり）。prevBlankAsZero は款番号の指定で kanNoless の様式では使えず、amountTypos は同じ行に 700 が2回あるので使えない。
    code: "465232", name: "大和村", dataset: "budget", fiscalYears: ["R3"],
    categories: ["parser-unsupported"],
    reason: "原典の表で、ある款の前年度の欄が空欄になっており、いまの読み取り処理では隣の比較の列の値を前年度の額として読んでしまう。",
    url: "https://www.vill.yamato.lg.jp/hpkanri/sonse/zaise/yosan-kessan/r3sainyuuyosanngaku.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  {
    // 大和村（465232）R8。財政＞予算・決算の一覧は R7 まで（R7 の年度ページは 2025-09-04 掲載）。推測名 r8sainyuuyosanngaku.html・documents/r8_…・r08_… は 404（2026-12-23）。
    code: "465232", name: "大和村", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material"],
    reason: "この年度の当初予算額の資料が村のウェブサイトに掲載されていない。",
    url: "https://www.vill.yamato.lg.jp/hpkanri/sonse/zaise/yosan-kessan/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  {
    // 諸塚村（454290）。行財政のページは財務書類・財政状況資料集・コロナ交付金の効果検証だけ。村報もろつか4月号（no_889.pdf R6 p.7・no_901.pdf R7 p.8・No_913.pdf R8 p.6）は
    //   款別が円グラフのラベル（当年度だけ）、前年度と並ぶ表は「一般会計予算 歳出（性質別）」、歳入は「その他」「※交付金」にまとめる。議会だより No.185（R7）も歳出12款の当年度額だけ。
    //   R5〜R2 は現行サイトに村報が無く、旧サイトの写し（Wayback）は調査時に停止中で未確認 ⇒ 載せない。
    code: "454290", name: "諸塚村", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。村報の当初予算の記事は、款別の額が当年度だけの円グラフで、前年度と並べた表は性質別だけ。歳入は一部の款をまとめた区分。",
    url: "https://www.vill.morotsuka.miyazaki.jp/sonsei/gyozaisei/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  {
    // 西米良村（454036）。財政のページは当初予算主要事業（R8〜R4・款別の表なし、総額と性質別だけ）・決算の概要・経営比較分析表・林業公社だけ。議会だより 5月号（No.157〜177）は
    //   R7・R6 が「総務費・消防費」などにまとめた7区分、R5〜R2 が款ごとの円グラフ（万円・構成比）で、どの年度も前年度列が無い。R8 の議会だよりは未掲載。
    code: "454036", name: "西米良村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・款別の予算の概要が掲載されていない。議会だよりの当初予算の記事は款別の額が当年度だけ（一部の年度は款をまとめた区分）で、前年度の額が無い。",
    url: "https://www.vill.nishimera.lg.jp/village/category/c-00-admininfo/c-05",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  {
    // 産山村（434256）。財政のページは財政状況資料集と健全化判断比率だけ。サイト全体（916ページ・949ファイル）に予算書・当初予算説明書は0件。広報うぶやま5月号（R8〜R2）と議会だより5月号（R8〜R5）の
    //   予算特集は目的別の当年度額（画像）と総額の前年度比だけで、歳入は「繰入金ほか」「地方譲与税ほか」。紙面に「広報うぶやま５月号に併せて配布される…当初予算説明書」とある。
    code: "434256", name: "産山村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "scanned-image"],
    reason: "村のウェブサイトに予算書・予算の説明書が掲載されていない（説明書は広報紙と一緒に紙で配られる）。広報紙・議会だよりの当初予算は款別の額が当年度だけで、歳入は一部の款をまとめた区分。表は画像で文字のデータが無い。",
    url: "https://www.ubuyama-v.jp/sonseijoho/muranozaisei/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  {
    // 五木村（435112）。予算のカテゴリ（list00582）は記事0件（Wayback 2020・2022 も平成18年度の財政の1件だけ）。議会だより「やまめ」3月定例会号: R8 155号・R5〜R2 は款別が円グラフ（万円）で
    //   前年度との比較表は会計別、R7 152号の款別表は「今年度予算額・構成比・対前年度増減率」だけ（前年度の額の列なし）、R6 148号はスキャン。
    code: "435112", name: "五木村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。議会だよりの当初予算の記事は款別の額が円グラフか当年度と増減率だけの表で、前年度の額が無い。",
    url: "https://www.vill.itsuki.lg.jp/list00525.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  {
    // 十島村（463043）。財政状況のページは決算・健全化比率・財務書類・財政状況資料集・消費税の使途だけ（Wayback の zaisei ディレクトリにも予算の PDF は無い）。広報としま「当初予算について報告します！」は
    //   会計別の総額と性質別、R3（No.251）・R2（No.245）と議会だより No.113（R8）の目的別は公債費などを欠き（「※災害復旧費、貸付金、予備費は除く」）、前年度額は R3 の一部の増減額だけ。
    code: "463043", name: "十島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "scanned-image"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は会計別の総額と性質別の歳出が中心で、款別の表は一部の款を欠き前年度の額が無い。多くの年度は画像で文字のデータが無い。",
    url: "https://www.tokara.jp/profile/administration/zaisei/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  {
    // 三島村（463035）。財政状況のページは決算財政状況資料集・財務書類・消費税の使途だけ（サイトマップ全件に予算書0件）。議会だより3月定例会号: R8〜R5 は当年度の款別（万円）だけ、
    //   R4・R3 は前年度と並ぶが万円で、R4 号は R3 当初を本文 19億5600万円・グラフ 19億2078万円と食い違えて書く。歳入は「交付金」1行にまとめる。R2 は総額だけ。
    code: "463035", name: "三島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。議会だよりの当初予算の記事は万円に丸めたグラフで、歳入は一部の款をまとめた区分。多くの年度は前年度の額が無い。",
    url: "https://mishimamura.com/gyousei/zaisei/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-238",
  },
  // ---- 第220巡ここまで ----
  // ---- 第208巡（2026-12-17・docs/data-sources.md §13-226）----
  {
    // 北塩原村（074021）R5〜R2。当初予算のページ（4179.html）は R8〜R6 だけで、Wayback の旧サイト（/bunya/zaisei/）にも予算書は無い。
    code: "074021", name: "北塩原村", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書・予算の概要が、村のウェブサイト（旧サイトの写しを含む）に掲載されていない。",
    url: "https://www.vill.kitashiobara.fukushima.jp/soshiki/somukikaku/4179.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 普代村（034851）。款別の資料は R5 の当初予算（案）概要説明資料だけ。財政情報の H30・H31 予算書のリンクは 404。
    code: "034851", name: "普代村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書・予算の概要が、村のウェブサイトに掲載されていない（款別の資料があるのは令和5年度だけ）。",
    url: "https://www.vill.fudai.iwate.jp/docs/143.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 東秩父村（113697）R5〜R2。当初予算のページの予算書（4610・4184・3722・3350.pdf）はスキャン画像（pdffonts 0件）。
    code: "113697", name: "東秩父村", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["scanned-image"],
    reason: "予算書は紙をスキャンした画像で、文字のデータが入っていない。",
    url: "https://www.vill.higashichichibu.saitama.jp/soshiki/00/yosann.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 風間浦村（024252）。サイトマップ938件・添付 PDF 1,802件に予算書・概要は無い。広報4月号の円グラフは数値が画像で、歳入に「その他」。R8 の4月号は未掲載。
    code: "024252", name: "風間浦村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は款をまとめた円グラフで、款別の前年度の額が無い。",
    url: "https://www.kazamaura.jp/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 東成瀬村（054640）。サイトの「予算」カテゴリは空。広報4月号・議会だよりの円グラフは「その他」に複数の款をまとめ、款ごとには前年度の増減率だけ。R7・R6 の4月号はテキスト層なし。
    code: "054640", name: "東成瀬村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は款をまとめた円グラフで、款別の前年度の額が無い。",
    url: "https://vill.higashinaruse.lg.jp/villager/village_government/kouhoushi/post-1407/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 金山町（福島・074454。山形の金山町 063614 とは別団体）。財政公表のページは決算系だけ。広報かねやま4月号（R3〜R8）は万円の円グラフで歳出に「その他」。
    code: "074454", name: "金山町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は款をまとめた円グラフで、款別の前年度の額が無い。",
    url: "https://www.town.kaneyama.fukushima.jp/soshiki/19/zaisei-kohyo.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 川内村（075442）。予算・決算のページは平成30年度で止まっている。広報かわうち5月号の款別の表は一般会計の前年度の列が無く、歳入は「地方譲与税ほか」。R3・R2 の5月号は画像。
    code: "075442", name: "川内村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の款別の表は一般会計の前年度の額が無く、歳入の款がまとめられている。",
    url: "https://www.kawauchimura.jp/gyosei/keikaku-yosan/yosan-kessan/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 神流町（103675）。広報かんな4月号（R8・R7）の当初予算は円グラフのスキャン画像で、歳入・歳出に「その他」。R6 以前の広報はサイトに無い。
    code: "103675", name: "神流町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "scanned-image"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は款をまとめた円グラフの画像で、款別の前年度の額が無い。",
    url: "https://www.town.kanna.gunma.jp/gyouseijouhou/kouhou_koutyou/1279.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  {
    // 上小阿仁村（053279）。財政情報（/menu/35）は決算・財政分析だけで予算は0件。広報かみこあに4月号の円グラフは「民生費・衛生費・消防費」などを1区分にまとめ、
    //   款別の前年度の額が無い。R6 以前の広報はテキスト層なし。
    code: "053279", name: "上小阿仁村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要がウェブに無い。広報紙の当初予算の記事は款をまとめた円グラフで、款別の前年度の額が無い。",
    url: "https://www.vill.kamikoani.akita.jp/menu/35",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-226",
  },
  // ---- 第208巡ここまで ----
  // ---- 第209巡（§13-227）----
  {
    // 栄村（長野・206024）R6〜R2。予算書は「栄村の予算について」（/docs/2945.html・初出 2025-05）の R8・R7 だけ。条例の「財政事情の公表」は画像のスキャン、広報さかえ 4月号は円グラフで款別の前年度額が無い。
    code: "206024", name: "栄村", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が村のウェブサイトに無い。",
    url: "http://www.vill.sakae.nagano.jp/docs/2945.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 三宅村（133817）。当初予算の資料は「三宅村当初予算の概要」（R8〜R6）だけで、歳入は款をまとめた区分・歳出は性質別の円グラフ。前年度は会計別の総額だけ。R5 以前は概要も無い（R5.pdf は 404）。予算書は未掲載。
    code: "133817", name: "三宅村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算書が村のウェブサイトに無い。当初予算の概要は歳入が款をまとめた区分、歳出が性質別の円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.vill.miyake.tokyo.jp/gyousei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 新島村（133639）。財政のページは財務書類・地方消費税の使途・財政状況資料集・固定資産台帳だけ。事務報告書（H14〜R7）の「一般会計当初予算」は款別だが当年度の列だけ（前年度の列なし・歳入歳出が左右に並ぶ）。広報にいじま 5月号は円グラフで前年度比較は総額だけ。
    code: "133639", name: "新島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。事務報告書の款別の当初予算は当年度の額だけで、前年度の額の列が無い。",
    url: "https://www.niijima.com/gyousei/keikaku/gyouseijyouhou/jimuhoukoku.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 麻績村（204463）。財政のページは工事発注見通し・財務4表・財政状況資料集だけで、旧サイト（WARP 2022-11）にも予算の資料は無い。広報「ホット・情報 麻績」は全号が画像だけの PDF で、予算の記事は円グラフ（前年度の額なし・「その他」に統合）。
    code: "204463", name: "麻績村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "scanned-image"],
    reason: "予算書・予算の概要が村のウェブサイト（現行・旧サイトとも）に無い。広報紙の予算の記事は画像だけで、款ごとの前年度の額も無い。",
    url: "https://www.vill.omi.nagano.jp/omimura/zaisei/index.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 小川村（長野・205885）。財政のページに予算の項目が無く、旧サイト（WARP 2021-05）も同じ。広報おがわ 4月号の「当初予算の概要」は款をまとめた区分の円グラフ（万円）で、前年度は総額だけ。
    code: "205885", name: "小川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は款をまとめた円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.vill.ogawa.nagano.jp/village/finance/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 生坂村（204480）。当初予算の資料は広報いくさか 4月号 p.3 だけ（R8〜R2 同じ様式）。表は当年度の額と構成比（万円）で前年度の列が無く、歳入は「その他」にまとめてある。財政のページ（Wayback 2024-09）に予算の資料は無い。調査時点で村のサイトは停止中（Wayback で確認）。
    code: "204480", name: "生坂村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch", "no-material"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の表は当年度の額だけで、前年度の額の列が無い。",
    url: "https://www.village.ikusaka.nagano.jp/gyousei/soumuka/zaisei.htm",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 東白川村（215074）。予算書・予算の概要は無く、広報ひがししらかわ 4月号の円グラフ（万円・歳入は「諸収入等」「その他」にまとめる・款別の前年度額なし）だけ。公式サイトは 2026-11 からセキュリティ対応で停止中で、旧サイトは WARP で確認。
    code: "215074", name: "東白川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.vill.higashishirakawa.gifu.jp/sonsei/gyouzai/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 木祖村（204251）R7〜R2。予算書は議会の「過去の議案」ページにしか無く、ページは会議ごとに作り直されて古いものは消える（gian-1〜8 は 404）。WARP は館内限定公開、Wayback に議案 PDF の捕捉は無い。財政のページは消費税交付金の使途・財務4表・財政状況資料集だけ。広報・議会報の予算記事は円グラフ（上位4科目＋その他）。
    code: "204251", name: "木祖村", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書が村のウェブサイトに残っていない（議案のページは会議ごとに差し替えられる。国立国会図書館の保存は館内限定公開）。",
    url: "https://www.vill.kiso.nagano.jp/gyoseijoho/gikai/gian-9.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 神津島村（133647）R8〜R5。企画財政課のお知らせの予算書は R4・R3 だけ。議会だより（No.208・204・200・196）の当初予算の面は「各会計別の予算」で会計ごとの合計だけ、広報こうづは施政方針の文章だけ。
    code: "133647", name: "神津島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が村のウェブサイトに無い。議会だよりの当初予算の記事は会計ごとの総額だけで、款別の額が無い。",
    url: "https://www.vill.kouzushima.tokyo.jp/category/kikakuzaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  {
    // 神津島村（133647）R2。旧サイト（Wayback 2022-11 の企画財政課の記事一覧・2015〜2022 の月別アーカイブ）に R2〜H29 の予算記事が無い。
    code: "133647", name: "神津島村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が村のウェブサイト（現行・旧サイトとも）に無い。",
    url: "https://www.vill.kouzushima.tokyo.jp/category/kikakuzaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-227",
  },
  // ---- 第209巡ここまで ----
  // ---- 第210巡（§13-228）----
  {
    // 伊根町（264636）R5・R4。R8〜R6 は予算書の総括で収録済み。R5・R4 の予算書は発行元から消えて WARP（2023-05）にだけあり、
    //   ToUnicode が欠けて文字化けしている。decodeGarble で総括の3ページは正しく復号できるが、revenueSpread（見開き）と併用すると
    //   見開きの分岐が各ページを読み直すときに復号を掛けず「見開きの行数が合いません（款名 0 行 / 金額 0 行）」で throw する。
    code: "264636", name: "伊根町", dataset: "budget", fiscalYears: ["R5", "R4"],
    categories: ["parser-unsupported"],
    reason: "原典は文字の対応表が欠けた PDF で、見開きの表を読む処理と文字化けを戻す処理を一緒に使えず、いまの読み取り処理では款の行を取り出せない。",
    url: "https://warp.ndl.go.jp/20230512/20230511131531/https://www.town.ine.kyoto.jp/chosei/gyozaisei/1/635.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 伊根町（264636）R3。予算書（WARP の 2021ippanntousyo.pdf・182 頁）の総括（p.14 以降）は画像でテキスト層が無い。
    //   同じ年度の概要 PDF には款別の表があるが、歳入合計の前年度が誤植（3,088,000。款の和は 3,032,000）で、折り返した款名・交付税の内訳行の扱いも要る。
    code: "264636", name: "伊根町", dataset: "budget", fiscalYears: ["R3"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算書は、款別の総括の表が画像で、機械で読める文字が入っていない。",
    url: "https://warp.ndl.go.jp/20230512/20230511131531/https://www.town.ine.kyoto.jp/chosei/gyozaisei/1/635.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 伊根町（264636）R2。旧サイトの財政状況のページ（chosei/zaisei/1446164106583.html）は WARP の 2020-05・2021-05・2022-05・2022-11 のどの版にも
    //   当初予算書が無い（R2 は予算編成方針だけ）。2022-12 のサイト改装後の「予算」のページは R3 から。
    code: "264636", name: "伊根町", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書が町のウェブサイトに掲載されていない（過去の写しにも無い）。",
    url: "https://www.town.ine.kyoto.jp/chosei/gyozaisei/1/635.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 池田町（福井県・183822）。財政のページ（/gyousei/gyousei/1924/）は決算概要・財政状況公表・当初予算概要・経営比較分析表だけ。
    //   当初予算概要（p002251・R1〜R8）は広報いけだ4月号の見開きで、会計別の総額（万円）と前年度比（％）だけ（R4・R8 は画像）。予算書は無い。
    code: "183822", name: "池田町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書が町のウェブサイトに無い。当初予算の概要は会計ごとの総額（万円）と前年度比の％だけで、款別の表が無い。",
    url: "https://www.town.ikeda.fukui.jp/gyousei/gyousei/1924/p002251.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 西ノ島町（325261）。財政のページ（/profile/79）は財政状況資料集と交付金の事業評価だけ。広報にしのしま4月号「令和N年度予算」（R8〜R2）は
    //   歳入・歳出とも性質別の円グラフ（万円）で、前年度は会計ごとの総額だけ（R8・R7・R6・R2 を実見）。
    code: "325261", name: "西ノ島町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が町のウェブサイトに無い。広報紙の予算の記事は性質別の円グラフ（万円）で、款別の表が無い。",
    url: "https://www.town.nishinoshima.shimane.jp/profile/79",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 海士町（325252）。現行サイトの財政は財政状況資料集・地方創生推進交付金・地方創生関連交付金の3ページだけ（添付ファイル置き場 2,956件にも予算なし）。
    //   旧サイト「財政・給与」（WARP 2012・2016・2020・2025）にも予算のリンクが無い。広報海士5月号「町の予算」（R8 で実見）は画像で、歳出は性質別だけ、
    //   歳入は一部の款を「その他」にまとめ、前年度は増減率だけ。
    code: "325252", name: "海士町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が町のウェブサイトに無い。広報紙の当初予算の記事は画像で、歳出は性質別だけ、歳入は一部の款を「その他」にまとめており、款ごとの前年度の額も無い。",
    url: "https://www.town.ama.shimane.jp/chousei/zaisei/zaiseishiryousyuu",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 古座川町（304247）。財政・予算のページ（homepage/sub006.html）の「当初予算案 概要」は1枚で会計別の総額と前年度比だけ（ファイル名固定で毎年上書き）。
    //   広報こざがわ4月号・議会だより（3月定例会号）の当初予算の円グラフは性質別・万円・当年度だけで、スキャン画像。
    code: "304247", name: "古座川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "scanned-image"],
    reason: "予算書・款別の予算資料が町のウェブサイトに無い。当初予算の概要は会計ごとの総額と前年度比だけで、広報紙・議会だよりの円グラフは性質別（人件費・物件費など）の当年度の金額（万円）を紙からスキャンした画像。",
    url: "https://www.town.kozagawa.lg.jp/homepage/sub006.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 上関町（353418）。予算書・予算の概要がサイトに無い（WordPress の固定ページ28件・投稿382件を全件確認）。財政情報の開示は決算だけ。
    //   広報かみのせき4月号 p.3「■一般会計予算」（R2〜R8）は款別で千円・Σ差0 だが、列は予算額・構成比・増減率（％）だけで前年度の額が無い（渋谷 R4 以前と同じ型）。
    code: "353418", name: "上関町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が町のウェブサイトに無い。広報紙の一般会計予算の表は款ごとの当年度の額・構成比・増減率だけで、前年度の額の列が無い。",
    url: "https://www.town.kaminoseki.lg.jp/広報かみのせき.html",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  {
    // 佐那河内村（363219）。財政のページ（/category/gyosei/zaisei/）は財政状況資料集・財務書類・社会保障財源化分の経費だけ。議会サイトにも予算議案の添付なし。
    //   広報さなごうち4月号（R8 p.22〜23 ほか）の歳出は円グラフで、範囲は普通会計（一般会計＋宅地造成事業特別会計）・万円・前年度は総額だけ。
    //   6月号・12月号の財政事情の款別表は予算現額（繰越を含む）・万円。
    code: "363219", name: "佐那河内村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は一般会計と特別会計を合わせた普通会計の円グラフ（万円）で、款ごとの前年度の額も無い。",
    url: "https://www.vill.sanagochi.lg.jp/category/gyosei/zaisei/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  // ---- 第218巡（2026-12-23・docs/data-sources.md §13-236）----
  {
    // 西粟倉村（336432）R2。R8〜R3 は予算書の総括で収録済み。予算書の投稿は R3（2022-03 掲載）からで、R2 の予算書は現行サイト（WP の検索・media）にも
    //   Wayback（/wp/ の 2019〜2021 年の前方一致 3,302 URL）にも無い。「令和2年度予算」の概要（2020/03/bf4e9a81….pdf・広報の転載）は歳出が款別だが、
    //   歳入は自主財源・依存財源のくくり（村税・その他自主財源・村債・地方譲与税等・地方交付税・国庫・県）で万円。WARP は未確認。
    code: "336432", name: "西粟倉村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が村のウェブサイトに無い。予算の概要は歳入が款ごとでなく、自主財源・依存財源のくくり（万円）になっている。",
    url: "https://www.vill.nishiawakura.okayama.jp/wp/村の財政/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 黒滝村（294446）R5〜R2。予算書の年度ページは yosansyo_r06〜r08 の3つだけで、media の検索（R05〜R02）でも予算書0件。
    //   WARP の予算書ページの初回収集は 2024-06-06（R6 だけ）、2023-06-06 の財政カテゴリに予算書の項目は無い。広報くろたき4月号は万円に丸めた円グラフと増減率。
    //   R8〜R6 は予算書の総括で収録済み。
    code: "294446", name: "黒滝村", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が村のウェブサイトに無い。広報紙の予算の記事は万円に丸めた円グラフと増減率で、前年度の額が無い。",
    url: "https://www.vill.kurotaki.nara.jp/gyosei/yosansyo/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 川上村（奈良・294527）R8〜R3。「川上村の予算」（/life/docs/2017012800199/）は R2 の表だけで、財政状況のページは決算系だけ。議会のページに議案なし。
    //   広報かわかみ4月号（R8 2026-4 p.7〜R3 202104 p.9）は款別の当年度を万円で示す円グラフで、前年度と比べるのは一般会計の総額だけ（歳入は「各種交付金」にまとめる）。
    code: "294527", name: "川上村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書・予算の概要が村のウェブサイトに無い。広報紙の予算の記事は款ごとの当年度の額（万円）の円グラフで、前年度と比べているのは総額だけ。",
    url: "https://www.vill.kawakami.nara.jp/life/docs/2017012800199/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 川上村（奈良・294527）R2。「川上村の予算」に HTML の表（歳入21款・歳出13款の R02／R01／比較・千円）だけがあり PDF が無い（苅田町 R2 と同型）。
    //   しかも歳入の R02 列の和が 3,315,864 で記載の合計 3,316,000 と 136 千円合わない（地方消費税交付金・寄付金・予備費の行に転記の誤りが見える）。
    code: "294527", name: "川上村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["parser-unsupported"],
    reason: "款別と前年度額の表はウェブページ（HTML）にあるが、いまの抽出処理が HTML の表に対応していない。表の歳入の当年度の額の和が合計と合わない。",
    url: "https://www.vill.kawakami.nara.jp/life/docs/2017012800199/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 野迫川村（294471）。財政のページ（/top/village_government/administration/zaisei/index.html）は過疎計画・公営企業・財務書類・財政状況資料集だけ。
    //   Wayback の material/files 353件に予算書・概要は0件。議会だより（R2〜R5）は議案一覧と会計別の総額・前年度比率だけ。
    //   広報のせがわ4月号（R8 2026_04_no576 p.4・R7〜R6 p.4・R5〜R3 p.5・R2 p.8）の一般会計予算の表は款別の当年度の額だけで、合計行も款ごとの前年度の額も無い（前年度は会計別の総額だけ）。
    //   WARP は再生が 403（混雑）で未確認。
    code: "294471", name: "野迫川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の一般会計予算の表は款ごとの当年度の額だけで、前年度と比べているのは会計ごとの総額だけ。",
    url: "https://www.vill.nosegawa.nara.jp/top/village_government/administration/zaisei/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 上北山村（294519）。予算書・予算の概要・議会だより・財政のページがサイトに無い。款別は「広報かみきたやま」4月号 p.4（歳入）・p.5（歳出）の
    //   棒グラフのラベル（千円・当年度と前年度。R8 202604web.pdf〜R5 158.pdf は現行サイト、R4〜R2 は旧サイト /kamikitayamaPdf/ の WARP）だけ。
    //   前年度の額は揃っている（年度間で全区分一致）が、区分は「各種交付金」「財産収入ほか」「災害復旧費ほか」のように款をまとめ、
    //   R3・R2 は「繰入金、寄附金、分担金及び負担金」が1区分と、年度で切り方が変わる。歳出の「農林水産商工費」が予算書の款かは未確認。
    code: "294519", name: "上北山村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算のグラフは前年度の額もあるが、複数の款をまとめた区分（「各種交付金」「財産収入ほか」「災害復旧費ほか」など）で、年度によってまとめ方が変わる。",
    url: "https://www.vill.kamikitayama.nara.jp/gyouseijouhou/kouhou_hiroshiki/kouhoukamikitayama/1066.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 下北山村（294501）R8〜R6。行政情報（/yakuba/yakuba4.html）の「財政関係 > 予算書」に一般会計予算書（R8 post_33・R7 post_27・R6 post_22）があり、
    //   「歳入歳出予算事項別明細書 1 総括」（R8 p.9/10・R7 と R6 p.8/9）に本年度・前年度・比較の列があるが、3冊とも全ページが 300dpi の CCITT 画像1枚でテキスト層が無い。
    code: "294501", name: "下北山村", dataset: "budget", fiscalYears: ["R8", "R7", "R6"],
    categories: ["scanned-image"],
    reason: "予算書の款別の総括（前年度の額つき）はあるが、紙をスキャンした画像だけで、文字のデータが入っていない。",
    url: "https://www.vill.shimokitayama.nara.jp/yakuba/yakuba4.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 下北山村（294501）R5〜R2。Wayback の行政情報ページ（yakuba4.html）の 2020-07・2021-07・2022-06・2023-04・2024-02 の5版に予算書へのリンクが無く、
    //   2024-06 版で初めて「令和６年度予算書」が出る。広報「下北山」4月号の当初予算は万円の円グラフ・表で、歳入の小さい款を「その他」にまとめ、款ごとの前年度が無い。WARP は 403 で未確認。
    code: "294501", name: "下北山村", dataset: "budget", fiscalYears: ["R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が村のウェブサイトに無い。広報紙の当初予算の記事は万円の円グラフで、小さい款を「その他」にまとめ、款ごとの前年度の額が無い。",
    url: "https://www.vill.shimokitayama.nara.jp/yakuba/yakuba4.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  {
    // 天川村（294462）。財政のページ（/office/administration/finance・/finance/report）は「天川村の財政状況」（決算統計の経年）と健全化判断比率だけで、
    //   固定ページ221件・お知らせ154件・投稿9件に予算のページが無い。議会のページは空。広報てんかわの予算特集（R2 2020/04 p.36〜37・R3 p.28〜29・R4 p.7・
    //   R5 2023/03 p.9・R6〜R8 p.7/p.5/p.7）は万円で、歳入は村税・交付金・繰入金・その他の収入・地方交付税・国庫支出金・県支出金・村債の8区分にまとめている。
    //   R4・R5 は図版・円グラフ、R6〜R8 は歳出が性質別だけ。WARP は館内限定、Wayback の CDX は Temporarily Offline で未確認。
    code: "294462", name: "天川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は万円で、歳入を8つの区分にまとめていて款ごとになっていない。",
    url: "https://www.vill.tenkawa.nara.jp/office/administration/finance",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-236",
  },
  // ---- 第218巡ここまで ----
  {
    // 田野町（393037）R8〜R5。R4〜R2 は旧サイトの予算書の総括（WARP）で収録済み。2025-03 の改装後の現行サイトは分類「予算」「財政」「決算」が
    //   「現在、掲載情報はありません。」で、旧サイトの総務課一覧（WARP 2021-06〜2025-03 の6時点）にも R5 以降の予算のページが無い。
    //   広報たの（R8 438号 p.6〜7・R7 426号 p.12〜13・R6 414号 p.10〜11・R5 402号 p.4〜5）の円グラフはテキスト層が無く、万円・当年度だけで、款をまとめている。
    code: "393037", name: "田野町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書・予算の概要が町のウェブサイトに無い。広報紙の当初予算の円グラフは当年度の金額（万円）だけで、一部の款をまとめている。",
    url: "https://tanocho.jp/",
    checkedOn: "2026-12-17", ref: "docs/data-sources.md §13-228",
  },
  // ---- 第210巡ここまで ----
  // ==== 第215巡（2026-12-23・docs/data-sources.md §13-233）====
  {
    // 小菅村（194425）。総務課のページ（/living/soumu/）の財政の資料は財政状況資料集と財務書類だけで、予算書・予算の概要が無い
    //   （旧サイト 2019〜2022 の WARP・Wayback の旧ページ /living/soumu/zaisei.html も同じ）。当初予算は広報こすげ5月号
    //   （no.556・544・532・520・508・496）の p.2〜3 だけで、どれもスキャン画像（pdffonts 0件）。款別の表は当年度の額と構成比だけ・
    //   前年度は会計別の総額だけ。R2 の号（no.484）はサーバーに無い（404）。
    code: "194425", name: "小菅村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["no-material", "scanned-image", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。当初予算が載るのは広報紙の特集だけで、紙をスキャンした画像のため文字のデータが入っていない。款別の表も当年度の額だけで、款ごとの前年度の額が無い。",
    url: "http://www.vill.kosuge.yamanashi.jp/kouhou/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 小菅村（194425）R2。上と同じく予算書・概要が無く、当初予算の特集が載るはずの広報こすげ 2020年5月号（no.484）もサーバーに無い（404。残る最古は no.495）。
    code: "194425", name: "小菅村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "予算書・予算の概要が村のウェブサイトに無く、当初予算を載せた広報紙の号も掲載されていない。",
    url: "http://www.vill.kosuge.yamanashi.jp/kouhou/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 丹波山村（194433）。財政状況の公表（/gyousei/zaisei/index.html）は地方消費税の使途・財務書類・固定資産台帳・財政状況資料集・経営比較分析表だけ。
    //   款別の当初予算は広報たばやまの当初予算特集だけで、款別は本年度の額の1列（R8 No.191 p.2 はテキストあり・Σ差0）・前年度は会計別の総額だけ。
    //   R7〜R2 の号は画像だけ（pdffonts 0件）。Wayback に予算書・概要なし。WARP は館内限定公開。
    code: "194433", name: "丹波山村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch", "scanned-image"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。当初予算が載るのは広報紙の特集だけで、款別の表は当年度の額だけ、前年度は会計ごとの総額だけ。令和7年度以前の号は画像で文字のデータも入っていない。",
    url: "https://www.vill.tabayama.yamanashi.jp/gyousei/zaisei/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 御蔵島村（133825）。行財政データ（/section/gyosei/datazaisei.html）は財政事情（2011-11〜2024-05）・財政状況資料集・財務書類・経営比較分析表・地方消費税の使途だけで、
    //   予算書・予算の概要が無い（Wayback の 1,334 URL にも無し）。財政事情の款別の表は予算現額と収入済額・支出済額（当初は会計別の総額だけ）。
    //   広報みくら R2・R3 の4月号の当初予算は会計別の総額と前年度の総額、R4 は会計別の当年度だけ、R5 以降は当初予算の記事なし。議会だよりの1定号は議決結果だけ。
    code: "133825", name: "御蔵島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。財政事情の款別の表は補正後の予算額と執行額で、当初予算は会計ごとの総額しか載っていない。",
    url: "https://www.vill.mikurasima.tokyo.jp/section/gyosei/datazaisei.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 利島村（133621）R3。第1回定例会議案書（WARP・差替版 r03_1st_gian_ver2.pdf p.342〜344）の総括は Σ差0 だが、
    //   前年度の合計が歳入 1,447,000・歳出 1,432,304 で原典どうしが食い違う（差 14,696）。歳出の表に災害復旧費の行が無く、原因は未確認。
    code: "133621", name: "利島村", dataset: "budget", fiscalYears: ["R3"],
    categories: ["format-mismatch"],
    reason: "当初予算書の款別の表で、前年度の列の合計が歳入と歳出で食い違っている（歳入 14億4,700万円・歳出 14億3,230万4千円）。前年度の額を確かめられないので収録しない。原因は未確認。",
    url: "https://warp.ndl.go.jp/20211110/20211110062904/https://www.toshimamura.org/fs/9/3/0/8/4/_/r03_1st_gian_ver2.pdf",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 利島村（133621）R2。WARP の 2020-08・2020-11 の議会のページは議会だより（83〜91号）と選挙結果だけで、議案書の掲載は R3 から。
    //   議会だより 90・91号に R2 当初の款別は無い。
    code: "133621", name: "利島村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["no-material"],
    reason: "この年度の当初予算書（議案書）が村のウェブサイトに掲載されていない（過去の写しにも無い）。",
    url: "https://www.toshimamura.org/about/assembly.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 青ヶ島村（134023）。サイトに財政・予算・議会のページが無い。当初予算は広報あおがしま4月号 p.2 の円グラフだけ（R2〜R8）で、
    //   当年度だけ・歳入歳出とも「その他」に寄せた区分・前年度は総額と増減率だけ（R7 以前はグラフが画像）。R5 号のグラフは区分の値が R4 のまま。
    //   東京都総務局「市町村当初予算状況」には目的別の行があるが普通会計で前年度の列が無い（2年版をつなぐ新パーサが要る）。WARP は館内限定公開。
    code: "134023", name: "青ヶ島村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。当初予算が載るのは広報紙の円グラフだけで、款をまとめた区分の当年度の額しか無く、前年度は総額だけ。",
    url: "https://www.vill.aogashima.tokyo.jp/press/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 泰阜村（204145）R3。R8・R7・R6〜R4・R2 は収録済み。予算のリストがあった旧ページ docs/2477.html の WARP の捕捉（2021-05〜2022-02）は R2 が最新、
    //   2022-05 は R4 だけで、R3 は一度も載っていない。広報やすおか第196号の予算特集は独自区分の歳入と性質別の歳出で款別ではない。
    code: "204145", name: "泰阜村", dataset: "budget", fiscalYears: ["R3"],
    categories: ["no-material"],
    reason: "この年度の当初予算書・当初予算の概要が村のウェブサイトに掲載されていない（過去の写しにも無い）。",
    url: "https://www.vill.yasuoka.nagano.jp/docs/63787.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 天龍村（204137）R8〜R5・R3。R4 は当初予算概要で収録済み。財務関係 公表資料のページの予算概要は R4・R2 の2件だけで、予算書は無い
    //   （WordPress のメディア検索も同じ。Wayback の旧サイトにも R4・R2・H31 だけ）。広報天龍4月号は款を抜粋した数行（万円）で款別の表ではない。WARP は未確認。
    code: "204137", name: "天龍村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R3"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の当初予算書・当初予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は一部の款を抜き出した数行だけで、款別の表になっていない。",
    url: "https://www.vill-tenryu.jp/administrative/government_info/pubdocument/soumu_info/info-zaimu-file/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  {
    // 天龍村（204137）R2。当初予算概要（r2_yosangaiyou.pdf・DocuCentre でスキャン）は R4 と同じ様式の歳入歳出予算対比表が画像で、テキスト層が無い。
    code: "204137", name: "天龍村", dataset: "budget", fiscalYears: ["R2"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算の概要は、款別の表が紙をスキャンした画像で、機械で読める文字が入っていない。",
    url: "https://www.vill-tenryu.jp/wp-content/uploads/2026/02/r2_yosangaiyou.pdf",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-233",
  },
  // ---- 第215巡ここまで ----
  // ==== 第214巡（2026-12-23・docs/data-sources.md §13-232）====
  {
    // 昭和村（福島県大沼郡・074462。群馬の昭和村 104485 とは別団体）。村のサイト（/procedure/）の財政関係は財務書類と財政状況資料集（決算）だけで、予算のページは無い。
    //   2020年の旧サイト（WARP）・Wayback CDX にも予算書・予算の概要は無い。広報しょうわの当初予算特集（R4〜R8 は4月号・R3・R2 は5月号）は円グラフで、
    //   歳入は複数の款を「その他自主財源」「その他依存財源」にまとめ、款ごとの前年度の額が無い（前年度との比較は総額・村税の税目・特別会計だけ）。議会だよりは会計別の総額だけ。
    code: "074462", name: "昭和村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の特集は円グラフで、歳入は複数の款をまとめ、款ごとの前年度の額が無い。",
    url: "https://www.vill.showa.fukushima.jp/procedure/533/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 檜枝岐村（073644）。財政の資料は「情報公開や資料」（/soumu/gaiyo/000016.html）の1ページだけで、「令和N年度予算」は地方消費税交付金（社会保障財源化分）を
    //   充てる経費の1枚表（介護保険事業への繰出金1行）。ほかは健全化判断比率・財政状況資料集など。サイトマップに財政・予算・広報・議会の項目が無く、Wayback CDX にも予算書らしい URL は無い。
    code: "073644", name: "檜枝岐村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。「予算」として載っているのは社会保障財源化分を充てる経費の表だけで、広報紙・議会だよりもウェブに無い。",
    url: "https://www.vill.hinoemata.lg.jp/soumu/gaiyo/000016.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 粟島浦村（155861）R4〜R2。R8〜R6 は予算書の総括、R5 は当初予算説明資料で収録済み。
    //   R4 は行政情報ページの当初予算書がスキャン画像（文字数0）で、説明資料も掲載が無い。R3・R2 は Wayback の 2023-06・2024-03 時点の行政情報ページにも予算の掲載が無い。
    code: "155861", name: "粟島浦村", dataset: "budget", fiscalYears: ["R4"],
    categories: ["scanned-image"],
    reason: "この年度の当初予算書はスキャン画像で文字のデータが無く、予算の説明資料も掲載されていない。",
    url: "https://www.vill.awashimaura.lg.jp/information/administration/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    code: "155861", name: "粟島浦村", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の説明資料が村のウェブサイトに無い（掲載されている予算書は令和4年度が最も古い）。",
    url: "https://www.vill.awashimaura.lg.jp/information/administration/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 南牧村（群馬県甘楽郡・103837。長野の南牧村 203050 とは別団体）。予算・決算のページ（/sonsei/gaiyou/budget_final_account/）は各年度2ページの「当初予算の概要」だけ。
    //   R8〜R5 は歳入が依存・自主財源の円グラフ（款を「その他」に合算）、歳出は性質別の円グラフだけ。R4〜R2 は歳出の目的別13款の表があるが列は予算額（万円）と増減率だけで前年度の額が無い。
    code: "103837", name: "南牧村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["format-mismatch"],
    reason: "予算書が村のウェブサイトに無い。当初予算の概要は、歳入が款をまとめた円グラフで、歳出は性質別の円グラフか、目的別の予算額（万円）と増減率だけで前年度の額が無い。",
    url: "https://nanmoku.ne.jp/sonsei/gaiyou/budget_final_account/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 早川町（193640）。財政のページ（/town/finance/finance.html）は健全化判断比率・社会保障財源の充当・財政状況資料集・財務書類だけ（Wayback CDX の /town/finance/ 全122件にも予算書は無い）。
    //   当初予算は広報はやかわの特集（R8 5月号 p.4〜5・R7〜R3 は4月号・R5 は新年度特別号）だけで、円グラフは小さい款を「その他」にまとめ、前年度の額は総額だけ。R2 の広報は見つからない。
    code: "193640", name: "早川町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が町のウェブサイトに無い。広報紙の当初予算の円グラフは小さい款を「その他」にまとめ、前年度の額は総額にしか無い。",
    url: "https://www.town.hayakawa.yamanashi.jp/town/finance/finance.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 道志村（194221）。村のサイト（http のみ。https は応答しない）の「給与・財政・行革」（/info/list.php?ca_id=23）は財務書類・固定資産台帳・財政状況資料集・健全化判断比率だけ。
    //   Wayback CDX（ドメイン全体）にも予算書・予算の概要は無い。広報どうしは 2016年3月号まで。議会だより3月定例会号（R8 70号 p.4〜5 ほか R2 46号まで）の一般会計予算は円グラフで、
    //   金額は万円単位の切り捨て（款を足しても総額に合わない）、歳入は「国・県からの補助金」「その他」などの区分、款ごとの前年度の額が無い。
    code: "194221", name: "道志村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。議会だよりの一般会計予算は万円単位に切り捨てた円グラフで、歳入は款をまとめた区分、款ごとの前年度の額が無い。",
    url: "http://www.vill.doshi.lg.jp/ka/info.php?if_id=720&ka_id=7",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 上野村（群馬県多野郡・103667）R3・R2。「各種公表事項」（/admin/politics/kouhyou.html）の一般会計予算書（DocuWorks 製）の総括（R2 p.12・R3 p.12〜13）は
    //   前年度予算額の列があるが、文字がアウトライン化された図形でフォントも画像も無く、pdftotext が空（R2 は147ページ中13ページ、R3 は153ページ中12ページにしか文字が無い）。
    code: "103667", name: "上野村", dataset: "budget", fiscalYears: ["R3", "R2"],
    categories: ["broken-text-layer"],
    reason: "この年度の一般会計予算書は、総括の表の文字が図形として描かれていて、文字のデータが無い。",
    url: "https://www.uenomura.jp/admin/politics/kouhyou.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 上野村 R8。広報うえの 2026年5月号（No.463）p.11「令和8年度 一般会計予算概要」は前年度当初予算額の列があるが、文書全体の文字が30字だけ（アウトライン化）。
    code: "103667", name: "上野村", dataset: "budget", fiscalYears: ["R8"],
    categories: ["no-material", "broken-text-layer"],
    reason: "この年度の予算書が村のウェブサイトに無い。広報紙の一般会計予算の概要は、文字が図形として描かれていて、文字のデータが無い。",
    url: "https://www.uenomura.jp/admin/life/kouhou2026.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  {
    // 上野村 R7〜R4。予算書の掲載は R3・R2 だけ（WARP の 2021〜2025 年の写しでも同じ）。広報の掲載は 2026年4月号以降だけ。
    code: "103667", name: "上野村", dataset: "budget", fiscalYears: ["R7", "R6", "R5", "R4"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が村のウェブサイトに無い。",
    url: "https://www.uenomura.jp/admin/politics/kouhyou.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-232",
  },
  // ---- 第214巡ここまで ----
  // ==== 第213巡（2026-12-23・docs/data-sources.md §13-231）====
  {
    // 西興部村（015628）。財政情報のページは健全化判断比率・財政状況資料集・財務書類と社会保障4経費の事業別の表だけ。予算書・予算説明書はウェブに無い。
    //   広報にしおこっぺ春号の「予算の概要」（R7〜R2 は WARP にだけある）は歳入が款をまとめた区分の当年度の円グラフ、歳出が性質別（万円）。前年度は総額だけ。
    code: "015628", name: "西興部村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算説明書がウェブに無い。広報紙の予算の概要は、歳入が款をまとめた区分の当年度の円グラフ、歳出が性質別で、前年度と比べているのは一般会計の総額などだけ。",
    url: "https://www.vill.nishiokoppe.lg.jp/section/kikaku/feeuub0000002hgc.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-231",
  },
  {
    // 音威子府村（014702）R8・R6・R5・R4・R2。R7・R3 は行財政報告の款別の千円表で収録済み。ほかの年度は千円の款別表がウェブに無い（Wayback の6時点・CDX で確認）。
    //   広報おといねっぷの「当初予算成立」記事の万円表だけで、歳入は「各種交付金」などにまとめて款の順序も違う。WARP の memento は 403 で見ていない。
    code: "014702", name: "音威子府村", dataset: "budget", fiscalYears: ["R8", "R6", "R5", "R4", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の款別の千円表がウェブに無い。広報紙の当初予算の記事は万円の表で、歳入は交付金などをまとめた区分になっている。",
    url: "https://vill.otoineppu.hokkaido.jp/gyousei/gyouzaisei/gyouzaiseihoukoku.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-231",
  },
  {
    // 西目屋村（023434）。行財政のページは決算系と交付金の事業評価の5件だけ。議会だよりはサイトに無い。
    //   広報にしめや5月号「村の予算」は歳出が款別の当年度の額（1人あたりの円・「その他」あり）、歳入は7区分の円グラフ。前年度は総額だけ。
    code: "023434", name: "西目屋村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の予算の記事は歳出が款別の当年度の額（「その他」の区分あり）、歳入は区分をまとめた円グラフで、前年度と比べているのは一般会計の総額だけ。",
    url: "https://www.nishimeya.jp/sonseijoho/gyozaisei/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-231",
  },
  {
    // 七ケ宿町（043028）。財政情報に予算書が無い。「町の家計簿」（R2〜R7・R8 は未掲載）は区分別・性質別（万円）で款別の表が無い。
    //   議会だよりの款別の歳出は当年度の万円だけで歳入は6項目の抜き出し。上半期財政状況は補正後の予算現額で前年度列が無い。
    code: "043028", name: "七ケ宿町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "町のウェブサイトに予算書が無い。当初予算のあらまし（町の家計簿）は歳入を区分別・歳出を性質別で示しており、款別の表が無い。議会だよりの款別の歳出は当年度の金額（万円）だけで、歳入は一部の項目の抜き出し。",
    url: "https://town.shichikashuku.miyagi.jp/town/finance.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-231",
  },
  {
    // 三島町（福島・074446）。当初予算のページがサイトに無い（総務課のページ一覧・サイトマップ・Wayback の CDX）。
    //   広報みしま4月号は歳入が款別の円グラフ（万円・前年度なし）・歳出は性質別。議会だよりの「当初予算の額」は会計別の総額と前年度額だけ。
    code: "074446", name: "三島町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が町のウェブサイトに無い。広報紙の当初予算の記事は歳入が款別の円グラフ（万円）で款ごとの前年度の額が無く、歳出は性質別。議会だよりの当初予算の表は会計別の総額と前年度額だけ。",
    url: "https://www.town.mishima.fukushima.jp/site/koho/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-231",
  },
  {
    // 葛尾村（075485）。財政・統計・条例と公開・財政情報に予算の資料が無い。広報かつらお4月号「当初予算のあらまし」は款をまとめた当年度の円グラフ（千円）で、
    //   前年度と比べているのは会計ごとの総額だけ。議会だよりの「主な歳出予算」は事業ごとの額。
    code: "075485", name: "葛尾村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は款をまとめた当年度の円グラフで、前年度と比べているのは会計ごとの総額だけ。",
    url: "https://www.katsurao.org/life/3/18/54/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-231",
  },
  // ---- 第213巡ここまで ----
  // 第216巡（2026-12-23・docs/data-sources.md §13-234）
  {
    // 売木村（204129）。当初予算の資料は広報うるぎの「令和N年度 当初予算概要」1ページだけ（R7 151号〜R2 131号・R7 はスキャン）。款別は円グラフのラベルに当年度の額だけ、
    //   前年度は「●会計別前年比」の会計ごとの総額だけ。R8 の予算号は未掲載（掲載は 153号＝2025年11月号まで）。予算書・議案はウェブに無い（固定ページのサイトマップ・メディア検索で確認）。
    code: "204129", name: "売木村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は円グラフで、款ごとの前年度の額が無い（前年度は会計ごとの総額だけ）。",
    url: "https://www.urugi.jp/top/administration_living/village_administration/public_relations/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-234",
  },
  {
    // 大鹿村（204170）。財政のページは財務書類と交付金の事業評価だけで、予算書・予算の概要は無い（サイトマップ全件・旧サイト Wayback 2022-01 も同じ）。
    //   広報おおしか4月号の「村の予算」（R8〜R2）は款別の円グラフ（万円）で、款ごとの前年度は増減率（％）だけ。前年度当初の額は会計別の総額だけ。議会だよりも会計別の総額だけ。
    code: "204170", name: "大鹿村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は円グラフで、款ごとの前年度は増減率だけで額が無い。",
    url: "https://www.vill.ooshika.nagano.jp/category/village_admin/zaisei/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-234",
  },
  {
    // 根羽村（204102）。財政のページは決算の財務書類と一般会計決算額の推移だけ。メディアライブラリの PDF 全396件にも予算書・予算の概要は無い。
    //   広報ねばの予算号 p.2〜4（R8 233号〜R2 197号）は款別の円グラフに当年度の額と構成比だけで、前年度は「各会計別予算の比較」の会計ごとの総額だけ。
    code: "204102", name: "根羽村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は円グラフで、款ごとの前年度の額が無い（前年度は会計ごとの総額だけ）。",
    url: "https://www.nebamura.jp/nebalife/general/finance/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-234",
  },
  {
    // 北相木村（203076）R8〜R3。R2 は館報北相木 第255号 p.5 の款別の当初予算表で収録済み。館報（第243〜280号・2018-01〜2026-11）と議会だより（No.19〜32）を全号見たが、
    //   R3（第258・259号）以降に款別の予算の表は無い（第264号の目次「令和3年度一般会計予算」の中身は R3 決算の表）。議会だより No.23〜25 は画像だけで、目次は一般質問・台風復旧など。
    //   村政情報（/sonsei/ 配下）に予算・財政のページは無く、財務4表・H20 の財政状況・森林環境譲与税の使途だけ。
    code: "203076", name: "北相木村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3"],
    categories: ["no-material"],
    reason: "この年度の予算書・予算の概要が村のウェブサイトに無く、館報・議会だよりにも款別の当初予算の表が無い。",
    url: "http://www.vill.kitaaiki.nagano.jp/sonsei/koho/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-234",
  },
  {
    // 平谷村（204099）。財政のページ（/pages/50/）は財政状況資料・財務書類・地方消費税交付金の使途などだけで予算の資料が無い。サイトの /pages/1〜420 にも予算書・予算の概要は無い。
    //   広報ひらや 5月号（R8 No.173・R7 No.170・R5 No.161。R6 No.165・R3 No.154 はスキャン）p.2〜4 の当初予算は、款をまとめた区分の円グラフと当年度の内訳だけで、前年度は一般会計の総額だけ。
    //   R4（No.157）・R2（No.150）は号が一覧に掲載されていない。旧ドメイン vill.hiraya.nagano.jp は 403。
    code: "204099", name: "平谷村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の記事は款をまとめた円グラフで、前年度は一般会計の総額だけ。",
    url: "https://www.hirayamura.jp/pages/50/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-234",
  },
  {
    // 南相木村（203068）。財政のページ「南相木村の財政状況」（R6〜R2）は決算状況・財務書類・財政状況資料集だけで、旧サイト（Wayback 2023-06 の /gyousei-kouhyou.htm・H20〜R3）も同じ。
    //   サイトマップ全122 URL・固定ページ・媒体ライブラリ（PDF 1,178件）に予算書・予算の概要は無い。広報誌・議会だよりはウェブに載っていない。旧ドメイン vill.minamiaiki.nagano.jp は 403。
    code: "203068", name: "南相木村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material"],
    reason: "予算書・予算の概要が村のウェブサイトに無い（財政のページは決算と財務書類だけ）。広報紙もウェブに載っていない。",
    url: "https://www.minamiaiki.jp/public_info/public_info-1349/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-234",
  },
  // ---- 第216巡ここまで ----
  // ---- 第217巡（§13-235）----
  {
    // 白川村（216046）R8・R7。R6〜R2 は「予算の概要」で収録済み。R8（p.4/5）・R7（p.3/4）の「（２） 一般会計の概要」は同じ表に
    //   構成比の順位の印「(1)〜(5)」が金額の左に入り、既定の読み方では印の数字が当年度の額に化ける（Σ が割れて止まる）。列の座標指定
    //   （revenueAmountColumns）では「株式等譲渡所得割交付金」だけ小さい活字で行の上端が 1pt 以上ずれ、行をまとめられず throw する。
    code: "216046", name: "白川村", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["parser-unsupported"],
    reason: "原典の表は金額の横に順位の印が入っていて、いまの読み取り処理では款ごとの金額を正しく取り出せない。",
    url: "https://www.vill.shirakawa.lg.jp/1393.htm",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 御杖村（293865）R4〜R2。R8〜R5 は予算書の総括で収録済み。予算書を載せる「財政関係（予算等）」（2338.html）は 2023-01-01 の作成で、
    //   WARP の 2021-06・2022-12 のサイトマップに予算のページが無く、WARP の timemap にも R4 以前の予算書の捕捉が無い。
    //   広報みつえ4月号の「一般会計予算」は款の金額を円グラフのラベルで載せるだけで、小さい款を「その他」にまとめ、前年度は会計別の総額だけ（R4 は画像）。
    code: "293865", name: "御杖村", dataset: "budget", fiscalYears: ["R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の予算書が村のウェブサイトに掲載されていない（過去の写しにも無い）。広報紙の予算記事は円グラフで、款ごとの前年度の額が無い。",
    url: "https://www.vill.mitsue.nara.jp/kurashi/mitsuekeiziban/2338.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 北山村（304271）。情報公開のページ（/about/disclosure/）は財政状況資料集・健全化判断比率・交付金の評価などだけで、予算書・予算の概要が無い
    //   （WARP の 2020〜2025 年の版も同じ。Wayback の CDX は平成の旧サイトの財政 PDF だけ）。広報きたやま4月号の「北山村のお金」
    //   （R8 p.9・R7〜R4 p.7・R3 p.6・R2 p.9）は款別が当年度の円グラフのラベル（万円）だけで、前年比は「会計別予算一覧」の会計ごとの総額だけ。
    code: "304271", name: "北山村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の記事は款別が当年度の円グラフだけで、前年度は会計ごとの総額しか無い。",
    url: "https://www.vill.kitayama.wakayama.jp/about/disclosure/index.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 曽爾村（293857）。サイトに予算書・予算の概要が無い（サイトマップ・/menu/21 情報公開・/menu/22 政策・議会を確認。/info/28「曽爾村の財政状況」は
    //   財政状況資料集・健全化判断比率・財務書類だけ）。「広報曽爾」5月号の予算特集は、歳出は目的別の当年度の額と構成比の円グラフ、歳入は「その他」に
    //   まとめた区分、前年度との比較は会計ごとの総額だけ（R3・R2 は主な款の増減を文で書くだけ。R8・R5・R2 はテキスト層なし）。Wayback の CDX に予算書の URL は無い。
    code: "293857", name: "曽爾村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の予算特集は円グラフで、歳入の一部の款をまとめていて、款ごとの前年度の額が無い。",
    url: "https://www.vill.soni.nara.jp/menu/17",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 曽爾村（293857）R5。予算書・予算の概要がサイトに無いのは上と同じ。R5 の広報5月号（R5/2023_05.pdf）はテキスト層が無く、予算特集の紙面を目で確かめていない ⇒ no-material だけ。
    code: "293857", name: "曽爾村", dataset: "budget", fiscalYears: ["R5"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。",
    url: "https://www.vill.soni.nara.jp/menu/17",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 笠置町（263648）R8・R7。「令和N年度笠置町一般会計予算書」（総務財政課＞財政＞財政一般。R8 frmId=2022・R7 frmId=1854）は
    //   全ページが複合機のスキャン（フォント0件・pdftotext 0字）。R8 は96頁で総括が p.12（歳入）・p.13（歳出）。R7 は初版（79頁）と差し替え版（78頁）がある。
    code: "263648", name: "笠置町", dataset: "budget", fiscalYears: ["R8", "R7"],
    categories: ["scanned-image"],
    reason: "当初予算書は紙をスキャンした画像で、機械で読める文字が入っていない。",
    url: "https://www.town.kasagi.lg.jp/contents_detail.php?co=kak&frmId=2022",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 笠置町（263648）R6〜R2。予算書の掲載は R7（2025-04-16）が最初で、WARP の財政一般・財政の一覧（2020-05〜2024-08）にも Wayback の CDX にも予算書が無い。
    //   広報「れんけい」（相楽東部広域連合）5月号の「笠置町 当初予算報告」は、款別が当年度の円グラフだけで、前年度との比較は会計ごとの総額だけ。
    code: "263648", name: "笠置町", dataset: "budget", fiscalYears: ["R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "この年度の当初予算書は町のウェブサイトに掲載されていない（過去の写しにも無い）。広報紙の予算記事は款別が当年度だけで、前年度と比べた表は会計ごとの総額だけ。",
    url: "https://www.town.kasagi.lg.jp/soshiki_view.php?so_cd1=1&so_cd2=0&so_cd3=0&so_cd4=0&so_cd5=0&bn_cd=16&p_bn_cd=17",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 東吉野村（294535）。サイト（WordPress）に予算書・予算の概要が無い（サイト内検索「予算」「予算書」「当初」「一般会計」等で0件。財政は財政状況資料集・
    //   財務書類・消費税の使途だけ。Wayback の CDX で uploads 以下 1,341 URL にも無い）。広報ひがしよしの4月号の円グラフ（R8 p.5・R7 p.14・R6 p.14・R3 p.11、千円）は
    //   款別が当年度だけで、一般会計の前年度額は款別にも総額にも無い（前年比は特別会計の総額だけ）。R5・R4・R2 の4月号は Wayback の写しが途中で切れていて本文を読めていない。
    code: "294535", name: "東吉野村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R3"],
    categories: ["no-material", "format-mismatch"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。広報紙の当初予算の円グラフは当年度の金額だけで、一般会計の前年度の額が無い。",
    url: "https://vill.higashiyoshino.nara.jp/life/pr/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  {
    // 東吉野村（294535）R5・R4・R2。予算書・予算の概要がサイトに無いのは上と同じ。広報4月号は Wayback の写しが 1,048,576 B で切れていて本文を読めず
    //   （WARP は館内限定公開）、広報の様式は確かめていない ⇒ no-material だけ。
    code: "294535", name: "東吉野村", dataset: "budget", fiscalYears: ["R5", "R4", "R2"],
    categories: ["no-material"],
    reason: "村のウェブサイトに予算書・予算の概要が掲載されていない。",
    url: "https://vill.higashiyoshino.nara.jp/life/pr/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-235",
  },
  // ---- 第217巡ここまで ----
  // ---- 第219巡（§13-237）----
  {
    // 新庄村（335860）。財政状況の公表（index.php?id=134）は財政状況資料集・財務書類・地方消費税交付金の充当表だけで、予算書・予算の概要が無い。
    //   広報「メルヘンの里新庄」4月号の「一般会計予算概要」（R2〜R8）は歳入を6区分（村税・地方交付税・国庫支出金・県支出金・村債・その他）にまとめ、
    //   歳出は款ごとの当年度額に前年度比の増減額・増減率を括弧で添えるだけ（前年度額の列が無い）。R7・R8 の号は okayama-ebooks の画像だけ。
    code: "335860", name: "新庄村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の一般会計予算概要は歳入を6つの区分にまとめており、歳出も款ごとの当年度の額と前年度比の増減だけで、前年度の額の列が無い。",
    url: "http://www.vill.shinjo.okayama.jp/index.php?id=134",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-237",
  },
  {
    // 知夫村（325279）。税務・財政のページ（/gyosei/organization/soshiki/org-soumu/zeimu/）と財政状況（/gyosei/organization/441）に予算が無い（Wayback 2022-01 の版も同じ）。
    //   広報ちぶの「一般会計当初予算」のページ（R8 2026年6月号＝画像・R7 2025年6月号 p.10・R3 2021年7月号＝画像）は円グラフで、歳出は
    //   労働費・災害復旧費・諸支出金・予備費を1行に合算し、前年度は総額の差だけ。R6〜R4 の号には予算のページが無く、R2 は春の号がウェブに無い。
    code: "325279", name: "知夫村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い（Wayback の写しにも無い）。広報紙の当初予算のページ（ある年度だけ）は円グラフで、歳出の一部の款を1つにまとめており、款ごとの前年度の額も無い。",
    url: "https://www.vill.chibu.lg.jp/gyosei/organization/soshiki/org-soumu/zeimu/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-237",
  },
  {
    // 上勝町（363022）。財政関係の一覧（/category/bunya/gyosei/johokokai/）は財政状況資料集・財務書類・健全化判断比率などだけで、予算書・予算の概要が無い。
    //   広報かみかつ5月号（R2〜R8）の当初予算の記事は「会計別予算の概要」（会計ごとの総額の本年度・前年度）と円グラフだけで、款別の前年度額が無く、
    //   歳入の円グラフは国・県支出金を合算し、小さな交付金を1つにまとめている。
    code: "363022", name: "上勝町", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が町のウェブサイトに無い。広報紙の当初予算の記事は会計ごとの総額の表と円グラフだけで、款ごとの前年度の額が無く、歳入の円グラフは一部の款をまとめている。",
    url: "https://www.kamikatsu.jp/category/bunya/gyosei/johokokai/more@docs-shinchaku.html",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-237",
  },
  {
    // 三原村（394271）。財政状況（life/detail.php?hdnKey=150）は財政状況資料集・健全化判断比率・財務書類などで、予算書・予算の概要が無い。
    //   広報みはら6月号「当初予算の概要」（R2〜R8）は千円・前年度当初の列ありだが、歳入は自主財源・依存財源の下に款をまとめた9行、
    //   歳出は性質別（人件費・扶助費・公債費・普通建設事業など）で款別の表が無い。R8・R7 の号は文字がアウトライン化されている。
    code: "394271", name: "三原村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。広報紙の当初予算の概要は、歳入が複数の款をまとめた区分、歳出が性質別（人件費・扶助費など）で、款別の表が無い。",
    url: "https://www.vill.mihara.kochi.jp/life/detail.php?hdnKey=150",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-237",
  },
  {
    // 北川村（393053）。現行サイトの記事（life/dtl.php?hdnKey=1〜2075）の題名に「予算」が0件、Wayback の写しにも予算のページが無い。
    //   広報きたがわの議会だより（R2〜R7 は6月号・R8 は5月号 No.717）は「各会計当初予算額」（会計名・予算額・前年度比％）と分野別の主な事業（万円）だけ。
    code: "393053", name: "北川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い（読めた Wayback の写しにも無い）。広報紙の予算の記事は会計ごとの総額と前年度比（％）、分野別の主な事業だけで、款別の表が無い。",
    url: "https://www.kitagawamura.jp/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-237",
  },
  {
    // 馬路村（393061）。財政のページは「馬路村財政状況」（/about/administrative/1786/・財政状況資料集だけ）の1枚。WP の検索・添付 1,121件・固定記事 401件に予算が無く、
    //   旧サイト（www.vill.umaji.kochi.jp・WARP 2020〜2022）にも無い。広報うまじ4月号（R2 312号〜R8 348号）の予算特集は、歳入が財源ごとのまとめ、
    //   歳出が性質別の円グラフで、前年度は総額だけ。
    code: "393061", name: "馬路村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い（旧サイトの国立国会図書館の写しにも無い）。広報紙の予算特集は、歳入を財源ごとにまとめ、歳出を性質別（人件費・物件費など）にした円グラフで、款別の表が無い。",
    url: "https://vill.umaji.lg.jp/about/administrative/1786/",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-237",
  },
  {
    // 大川村（393649）。予算書・予算の概要・広報・議会だよりがサイトに無い（life/dtl.php?hdnKey=1100〜1760 を全件確認）。「村の財政」（hdnKey=1276）の当初予算の表は
    //   百万円・歳出は性質別。「財政状況の公表」（R1〜R4 上半期）は款別の当初予算額・補正額・現予算額・執行額で、前年度の列が無い。
    code: "393649", name: "大川村", dataset: "budget", fiscalYears: ["R8", "R7", "R6", "R5", "R4", "R3", "R2"],
    categories: ["no-material", "format-mismatch"],
    reason: "予算書・予算の概要が村のウェブサイトに無い。財政のページの当初予算の表（令和4年度まで）は歳出が性質別（百万円）で、財政状況の公表の款別の表は当初予算額と執行状況だけで前年度の額の列が無い。",
    url: "https://www.vill.okawa.kochi.jp/life/dtl.php?hdnKey=1276",
    checkedOn: "2026-12-23", ref: "docs/data-sources.md §13-237",
  },
  // ---- 第219巡ここまで ----
];
