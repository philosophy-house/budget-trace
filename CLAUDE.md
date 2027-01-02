# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# はじめに

このリポジトリ（または新しいセッション）が初めてなら、本書の次に [docs/handoff.md](docs/handoff.md) を読むこと — 全体像・主要な決定事項の経緯・横断的な暗黙知・現在の状態・残タスクを集約している。

# プロジェクト概要

**予算トレース** — 地方自治体の予算（歳入・歳出）から補正・執行率・支出先・事業報告までを一次資料（エビデンス）付きでたどれる可視化サイト。甲府市の令和8年度当初予算をサンプル収録している。

- Claude Design のプロトタイプ（`project/予算トレース.dc.html`）を Next.js に本実装したもの。`project/` は**元デザインの参照用アーカイブ**であり、編集・import しない（`tsconfig.json` でも除外済み）。プロトタイプ時代の会話ログ `chats/` は 2026-07-18 に追跡から外した（必要なら git 履歴にある）。
- **データの来歴ルール**: アプリに載せる数値は**すべて一次資料由来の実データのみ**（款別歳入歳出・前年度額・主な事業83件は甲府市 R8 当初予算案資料、人口・類似自治体比較は総務省 R6 決算状況調）。ダミー・推計値は置かない（2026-07-12 に全ダミーを排除済み）。一次資料が無い機能（項以下の内訳・補正・執行率・事業詳細など）は実装せず「未収録」とし、資料を収録してから追加する。

# コマンド

パッケージマネージャは **bun**（lockfile は `bun.lock`）。npm / yarn / pnpm を使わず、`package-lock.json` を生成しないこと。

**依存の約束事**（2026-07-14 に Next 16 + React 19 へ更新。`bun audit` は 0 件を維持する）:
- **Excel を読むパーサは `import * as XLSX from "../lib/xlsx"`**（`"xlsx"` を直接 import しない）。SheetJS は
  0.18.5 を最後に npm 公開を停止しており、脆弱性修正済みの版を**公式 CDN から devDependency として**入れている。
  その ESM ビルドは `readFile`/`writeFile` が fs を自動で掴まないため、`pipeline/lib/xlsx.ts` で一度だけ
  `set_fs` して re-export している。直接 import すると "Cannot access file …" で落ちる。
- **`overrides` は、Next が連れてくる間接依存を脆弱性の直った版へ上げるためのもの**。いま入っているのは
  `source-map-js`（^1.2.2）と `baseline-browser-mapping`（^2.11.0）の2つ（2026-11-17・理由は package.json の
  `//` コメント）。以前あった `postcss` と `sharp` の overrides は、**Next 16.4.6 が自分で postcss 8.5.23・
  sharp ^0.35.5 を要求するようになったので外した** — 残すと逆に古い版へ留めてしまい `bun audit` に出る（実際に出た）。
  ⚠ **overrides は「上げるため」に書いても、Next が先へ進むと「留める」側に回る**。**Next を上げたときは必ず
  `bun audit` と `build` で確かめ、要らなくなった overrides を外す**。
  ⚠ **このアプリは `next/image` も `next/og` も `sharp` も使っていない**（grep で0件）ので画像最適化は動かず
  実質デッドコードだが、依存ツリーに残る以上 `bun audit` には出る。
- ⚠ **GitHub の Dependabot は当てにできない**（2026-11-17 に確認）。GitHub が読んでいるのは `package.json` だけで、
  `bun.lock` を読まないため、実際に入っている版が分からず警告が1件も出ない。この日 `bun audit` は 20 件
  （critical 5）だったのに、Dependabot の警告は過去も含めて 0 件だった。**脆弱性は `bun audit` を自分で回して見る**。
- React 19 でグローバル `JSX` 名前空間が廃止 → `React.JSX.IntrinsicElements` を使う。
- Next 15 以降 **`params` / `searchParams` は Promise** → catch-all ルートでは `await` してから使う。

```bash
bun install        # 依存インストール
bun run dev        # 開発サーバ (http://localhost:3000)
bun run build      # 本番ビルド（型チェック込み）
bun run start      # 本番サーバ
bun run typecheck  # tsc --noEmit

# データパイプライン（一次資料の収集。詳細は docs/architecture.md §10）
bun run pipeline:fetch [sourceId] [--missing]   # レジストリのURLから raw を取得（--missing は未登録の URL だけ）
bun run pipeline:ingest <sourceId> <file>       # 手動取得ファイルの投入
bun run pipeline:excerpt <PDF> --pages 4 --out <フォルダ>  # 原本の抜粋を試作して目で確かめる（登録はしない・§6-69）
bun run pipeline:parse <sourceId>               # raw → parsed（locator 付き抽出）
bun run pipeline:try-parse <parser> <file...> --opts '<JSON>'  # registry を触らずパーサを試す（偵察用ドライラン）
bun run pipeline:validate <sourceId>            # 整合チェック（検証ゲート）
bun run pipeline:normalize <sourceId> [--force] # parsed → normalized（比較可能化）
bun run pipeline:fixture                        # e2e 検証用フィクスチャ生成
bun run pipeline:derive                         # normalized → アプリ用生成モジュール（*.gen.ts）＋ public/ の静的 JSON
bun run pipeline:warp [id...] [--limit 50]      # 国立国会図書館 WARP に raw と同じ写しがあるか確かめる（台帳 data/warp.json）。**第三者の写しはこちらが先**
bun run pipeline:archive --pending              # WARP で賄えないと決まった資料と HTML だけを Wayback へ登録（台帳 data/archives.json）。1日の上限で止まる
bun run pipeline:archive <id...> [--now] [--landing] [--force]  # 資料を指定して登録。--now は WARP を待たない（発行元がすぐ消しそうなとき）
bun run pipeline:archive --resolve-only         # 控えたジョブの結果をまとめて確かめて台帳に書く
bun run pipeline:archive --wait-only            # このワークツリーの archive / warp が終わるまで待つ（pgrep で待たない）
bun run pipeline:archive-attempts [--since YYYY-MM-DD]  # SPN の試行の結末を日・時間ごとに集計（全ワークツリー共通の記録）
bun run pipeline:inflight [語...]               # 別セッションの仕掛かり（PR・ブランチ・他ワークツリー）と照合。当たれば exit 1
bun run pipeline:reparse <id...> | --parser <p>  # まとめて parse → validate し直す（raw は1資料ずつバケットから取って消す。時刻だけの差分は戻す）
bun run pipeline:raw-check [--all] [--sha256 --sample N]  # raw-meta のファイルが原本のバケットにあるか（CI のゲート）
```

- テストランナーは未導入。サーバー層を導入するときに Vitest + Testcontainers を [docs/architecture.md](docs/architecture.md) の方針で入れる。
- 地図形状データは `public/mapdata/` に同梱済み（都道府県 SVG + 全47都道府県の市区町村 GeoJSON）。**CDN からの実行時フェッチに戻さない**（オフライン動作・サンドボックス動作のため）。

# 現在の構成（ビッグピクチャー）

現状は**サーバーレスの UI プロトタイプ**。画面遷移はコンポーネント内 state（`st.screen`）で管理しつつ、**パスベースの ASCII 実URL**に同期する（`/yamanashi/kofu/compare` など。ディープリンク・共有・戻る/進む対応）。全パスは catch-all ルート `src/app/[[...slug]]/page.tsx` が受け、`src/client/lib/routing.ts` の `pathToState` でサーバ側から初期 state を解決して `BudgetTrace` に渡す（共有リンクでも初回からその画面が出る＝トップのチラつき無し）。**URL は視認性のため ASCII**: 都道府県は定型ローマ字（`yamanashi`）、収録済み自治体（full/budget）は手当てしたローマ字スラグ（`kofu`・`fuefuki`・県エンティティは `ken`）、読みデータの無い decision 自治体は団体コード（`/nagano/202011`）。旧・日本語パス（`/山梨県/甲府市`）も後方互換で受け、ローマ字へ自動正規化する。画面内の細かな状態（年度・ドリル位置・単位）はクエリに載せる。decision 自治体はコード↔名前を県シャード取得後に相互解決。ディレクトリは [docs/architecture.md](docs/architecture.md) の `src/` レイアウトへ移行済み（`src/server/` `src/shared/` `src/test/` はスケルトンのみ）。

**カバレッジ階層**: 自治体は3階層（`D.tierOf` が `'full'|'budget'|'decision'`）。**full**（甲府市のみ・予算＋主な事業/執行/評価/補正）、**budget**（18エンティティ＝政令市5＋類似4市＋山梨県内7市1町＋山梨県・当初予算の款別＋前年当初比較。**政令市は R2〜R8 の7年前後を収録し年度切替に対応**・`munibudgets.gen.ts` の `MUNI_BUDGET_YEARS`）、**decision**（全1,741市町村・総務省決算ベース）。判定は団体コード（`FULL_MUNIS`／`BUDGET_MUNIS`）。decision は款別歳出（→項）・歳入科目（→内訳）・1人あたり・財政指標・類似比較・決算経年まで。full 専用画面（主な事業・執行・評価・補正）は budget/decision では出さずリクエストチップにする（前年比較は full+budget）。詳細・配信モデルは [docs/data-strategy.md](docs/data-strategy.md)。

- `src/client/components/BudgetTrace.tsx` — アプリ本体。全 state と算出ロジック（プロトタイプの `renderVals` 相当）。年度スケール・補正反映・1人あたり換算・ドリルダウン木の解決などは**すべてここで計算し、描画用の値オブジェクト `v` にまとめて**渡す。tier（full/decision）でデータ源を差し替え（full=`kofu.gen` 等の静的 import、decision=`useDecisionData` で県シャードをフェッチ→`buildDecisionView`）、full 専用画面・ドリル拡張は `isDecision` でゲートする。
- `src/client/lib/decision.ts` / `src/client/hooks/useDecisionData.ts` / `src/client/lib/decision-index.gen.ts` — decision 階層。`useDecisionData(県コード)` が `public/decision/<県コード2桁>.json`（総務省決算の県シャード・選択時フェッチ・モジュールキャッシュ）を取得し、`buildDecisionView` がダッシュボード/ドリルの表示シェイプ（`BudgetNode` 互換）に変換する。索引・PREF_CODES・出典メタは `decision-index.gen.ts`（`bun run pipeline:derive` で再生成）。
- `src/client/components/BudgetTraceView.tsx` — 全画面（トップ / 市区町村選択 / ダッシュボード / 款別ドリルダウン / 前年比較 / 政策テーマ / 類似自治体 / 出典）の JSX。ロジックを持たない。
- `src/client/lib/similar.ts` / `src/client/hooks/useSimilarIndex.ts` — 類似自治体比較。**比較軸（人口／財政規模／1人あたり歳出／財政力指数／歳出構成）を選んでから相手を選ぶ**方式で、`useSimilarIndex` が全国索引 `public/decision/similar-index.json`（全1,741市町村・この画面でだけフェッチ）を取得し、`similar.ts` が軸ごとの距離・サジェスト・帯平均を計算する。**特定の比較相手を derive で決め打ちしない**（旧実装は甲府＋4市の静的リストを全自治体で使い回していた）。
- `src/client/lib/data.ts` — 実データ生成モジュール（`kofu.gen.ts` / `projects.gen.ts` / `similar.gen.ts` / `decision-index.gen.ts`、`bun run pipeline:derive` で再生成）の re-export と整形関数（`fmtOku` / `fmtPerCap` / `fmtYen` / `fmtPop` / `donutBg` 等）、階層判定（`tierOf` / `prefCodeOf`）。チャート色 `PALETTE` は**モジュール変数を `setPalette()` で切り替える**方式なので、描画前に呼ばれる順序に注意。サーバー層導入時に型→`src/shared/`、データ→ API へ分割する。
- `src/client/components/JapanMap.tsx` — 日本地図（地域→都道府県→市区町村ズーム、島しょ部の別枠、エリアズーム、フリーワード検索）。SVG を直接 DOM 操作する React 管理外領域があるため、変更時は `boxRef` 配下と React 描画の境界を崩さないこと。
- `src/client/components/ui.tsx` — `S()`（CSS 文字列→style オブジェクト。プロトタイプの inline style を逐語移植するためのヘルパ）、`HoverBox`（style-hover 相当）、`CountUpNum`（数値カウントアップ）。既存画面のスタイルは `S("...")` の文字列を**プロトタイプと diff 可能な形で維持**する。
- `pipeline/registry/roadmap.ts` / `src/client/lib/roadmap.gen.ts` — `/roadmap`（進捗と計画）。**進捗の数字は1つも手書きしない** — coverage と同じ実データから derive が算出する（手書きの数字は必ず実態とズレる）。**手書きは計画（`registry/roadmap.ts`）だけ**で、公開ページなので「時期を約束しない」「進捗の数字を書かない」「done を書かない」の3ルールを derive が機械的に検査する（Markdown 記法・時期の約束は throw）。
- `pipeline/registry/unrecordable.ts` — **「調べたが収録できなかった」記録**（`/coverage` に出る）。
  `/coverage` の `×` は「まだ手を付けていない」の意味なので、**一次資料を調べたうえで収録できないと
  判定したもの**は別の印（`—`）と一覧で開示する。**理由は docs/data-sources.md からの転記だけにする**
  （推測を断定で書かない。理由が特定できていない年度は載せない）。**「できない」を永久の事実として
  書かない** — 判定は実際にくつがえる（豊島 R4・R2 と大田 H27 は #159 の復号で収録できた）ので、
  記録は確認日時点の実測として書く。**団体コードは総務省 R6.json から実引きする**（derive が名前と
  突合して throw する）。**収録できたのに記録が残っていると derive が止まる**ので静かに腐らない。
  件数・分類ごとの内訳は derive が算出する（手書きしない）。
- `pipeline/registry/skeleton-budgets.ts` — **「その年度の当初予算は骨格予算だった」記録**。
  前年度が骨格なら翌年度に `prevNote`（前年度列が肉付け後なら `prevBasis:"補正後"`）を置く規約
  （§11k）は、**Σ にも validate にも年度間クロスチェーンにも掛からない**ので、2026-09-10 の棚卸しで
  14件落ちていた（docs §13-32）。derive がこの台帳を正に**順方向**（台帳の年度の翌年度が収録済みなのに
  説明が無い → throw）と**逆方向**（`prevNote` が骨格に触れているのに台帳に無い → throw）で照合する。
  **原典で確かめた年度だけを書く** — 市長選の周期や首長の交代から生成しない（再選の年に骨格・
  交代の年に通常、の両方が実在する）。**骨格の年度そのものが未収録でも書く**（翌年度を足した瞬間に鳴る）。
- `pipeline/registry/license-no-grant.ts` — **「発行元が利用を許諾していない」と人が判断したライセンス原文**
  （2026-10-21・#293）。条項が無い市・許諾の述語が無い市は語彙で拾えず `unverified`（＝画面では open と同じ経路）に
  落ちるので、**原文を完全一致で載せて要許可へ倒す**。条件つきで認める原文（名古屋・四日市）は載せない。
  derive が両方向で照合する（open・要許可の語彙に当たる行／どの資料にも当たらない行は throw）。
  **載せたら、その市のリンク条項で `noDeepLink` を判断する**（要許可になると振替が効き始める）。
- `src/client/lib/caveats.gen.ts` — **データの注意**（ダッシュボードの「データの注意」セクション）。
  **手で書かない** — `validate` の warning（＝検証ゲートが検出し、原典側の事情と説明できるもの）を
  derive が自治体へ割り当てる。error は検証ゲートで止まり derive に来ないので、出るのは warning だけ。
  **検証の原文をそのまま残し**、パターンから導いた市民向けの一行を併記する（個別の文面を手で持たない）。
  **「報告されたものをそのまま尊重する」＝数値を丸めない**という意味であり、説明を不親切にする理由ではない。
- `src/app/globals.css` — inline style では書けない media query を `data-mq="..."` 属性で上書きするモバイル最適化。新しいグリッド行を足すときは対応する `data-mq` ルールも確認する。

# データパイプライン

一次資料は `pipeline/`（バッチ）で **sources（台帳）→ raw（不変・原本は GCS のバケット・git にはハッシュ来歴だけ）→ parsed（locator 付き抽出）→ normalized（団体コード・標準科目で比較可能化）→ gen（アプリ用断面）** の層で扱う（メダリオンの Bronze/Silver/Gold に相当）。**各資料の取得手順・構造のクセは [docs/data-sources.md](docs/data-sources.md)** に記録してあり、資料を追加・更新したら必ず追記する。多自治体への展開方針（3層戦略）は [docs/data-strategy.md](docs/data-strategy.md)。規約は [docs/architecture.md](docs/architecture.md) §10。特に: 検証ゲート（`needs_review` を normalize に通さない）、フィクスチャ隔離（`data/normalized/_fixtures/` をアプリから import しない）、未知の科目を黙って「その他」に寄せない。

**raw の置き場は GCS のバケット `phh-budget-trace-raw`**（東京・2026-12-11〜。GCP プロジェクト `phh-budget-trace`・設定は
`infra/terraform/`・コードは `pipeline/lib/raw-store.ts`）。raw は 22GB を超え、git に載せ続けると clone・作業ツリー・
本番デプロイのどれもが重くなったので、**git には来歴（`data/raw-meta`）だけを残した**（履歴からも外してある）。
置き場所は `raw/<sourceId>/<ファイル名>`。
- **バケットは非公開**（2026-12-11・ユーザー判断。いったん公開読み取りにして同日に戻した）。読むにも書くにも認証が要る
  - **手元**: サービスアカウント `raw-writer` の鍵 `~/.config/phh-budget-trace/raw-writer.json`（リポジトリに置かない・中身を読まない・
    表示しない）。**権限は「読む」と「新しく置く」だけで、上書きも削除もできない**。鍵が無い端末は gcloud の構成 `budget-trace` の
    ログインで動く（数日ごとに再ログインが要る。「認証がありません」で止まったら `gcloud auth login --configuration=budget-trace` をユーザーに依頼する）
  - **GitHub Actions**: 鍵を持たず、Workload Identity 連携で `raw-reader`（読むだけ）になる。fork からの PR は認証を取れない
- **fetch / ingest は取得したその場でバケットへ送る**。送れなければ throw して止まる
- **発行元が差し替えた資料を取り直すと「中身が違う」で止まる**。置き換えは人の判断（バージョニングつきなので前の版は残る）
- **parse は手元に無い raw をバケットから取り、プロセスの終了時に消す**（`KEEP_RAW=1` で残す）。`data/raw` は gitignore の一時置き場
- **個人の情報が別のページにある PDF は、必要なページだけの抜粋を原本にする**（2026-12-31・ユーザー判断）。registry の `excerpts` に
  書くと fetch が抜粋を作る。**書く前に fetch しない**（全体版がバケットに入り、消せない）。出典は発行元の全体版へ向き、魚拓は取らない。
  決まりと手順は docs/data-sources.md §6-69
- **議員の住所・電話が載った名簿などは、registry に `privateRaw`（理由）を書いてから fetch する**（2027-01-02・ユーザー判断）。
  許諾の区分によらず配信せず、魚拓にも登録しない。住所や電話は registry・parsed・docs に書き写さない。決まりは docs/data-sources.md §6-88
- **CI の `pipeline:raw-check` が「raw-meta だけコミットされて原本がどこにも無い」を止める**（変わった raw-meta だけを見る。全件は手元で `--all`）
- **画面の出典（`/sources/<sourceId>/<ファイル名>`）は、関数がその場でバケットから読んで返す**（`src/app/sources/[...path]/route.ts`・
  2026-12-11〜）。**配信コピーをビルドに含めない**（public/sources は作らない）。返してよいのは derive が作る許可リスト
  `src/server/served-sources.gen.ts` に載っているファイルだけで、要許可の資料は 404（リンクの振替はこれまでどおり
  `evidence-policy.gen.ts`）。Vercel の関数は鍵を持たず、Vercel の OIDC トークンを Workload Identity 連携で引き換えて読む。
  dev は data/raw にあればそれを、無ければバケットから返す（pipeline と同じ認証）
- パーサを直したあとの全件 parse は **Actions の「再パース」（`reparse.yml`・手動起動）**で回せる。結果は `reparse/<番号>` ブランチに出る
- **gcloud で触るときは構成 `budget-trace` を明示する**（`--configuration=budget-trace`。ほかの案件の構成を有効にしたまま打たない）

**検証は2段ある**（どちらも「静かに壊れる」を防ぐためのもので、守備範囲が違う）:
- **`pipeline:validate`** — **parsed の自己整合**（Σ＝内訳の和・算術）。`error` があれば normalize/derive へ進まない
- **`pipeline:derive` の出口の整合チェック** — **gen 同士の食い違い**（/coverage の件数＝配信シャードの件数・
  事業報告の収録漏れ・URL スラグ）。**validate は gen 同士を見ない**ため、2026-07-15 の1セッションで
  「収録済みなのに実態とズレる」型を4回踏んだ（フッターの出典が甲府固定・/coverage の予算列が最新年度のみ・
  /coverage が横浜の成果を「×」・件数が画面と食い違う）。**問題があれば throw して derive を失敗させる**
- **出口ゲートは両方向に張る**（2026-09-12・#283）。「載っているものが正しいか」だけでなく
  **「載っていたものが消えていないか」**も見る。第36巡で `BUDGET_SOURCES` の座間3行がスクリプトに
  置換されて消えたとき、registry・parsed・スラグは残っていたので全ゲートが素通りした。
  いまは**検証 ok の budget-book は必ず配信されていること**と、**`MUNI_SLUGS` の団体は必ず予算を配信
  していること**を derive が照合する。**意図的に配信しない資料は `fixture: true`**（除外リストは作らない）。
  詳細は docs/handoff.md §4・docs/architecture.md §10
- **どちらも「表示専用の項目」を完全には守れない**（金額でないので Σ が立たない）。
  **2026-08-01 に derive へ「表示専用フィールドの汚染ゲート」を足した**（#190）— 全 gen の表示文字列を
  走査し、**印字ノンブル・列見出しの語・生の金額が見出しに・完全二重化・部首の異体字**の5つを落とす。
  ⚠ **これは目視の代わりにならない** — 語彙と字面の網なので**未知の壊れ方は捕まらない**し、
  「所管が全件空」（川崎572件）の型は**様式依存なので入れていない**。
  **新しい資料は款名と事業名を全件目視すること**（規約は変わらない）

**資料の発見・収録・レビューは3つの再利用可能な手続きに切り出してある**（毎回 docs から手順を組み立て直さない）:
- **発見** — `source-scout` サブエージェント（`.claude/agents/source-scout.md`）。「○○市の款別＋前年当初比較 PDF はどこか」を調べ、直リンク・物理ページ・見出し語・ライセンス原文・`parserOptions` の見込みまで報告する。**registry・data は書き換えない**。複数自治体は1体ずつ**並列**で起動する。
- **収録** — `/ingest-source` スキル（`.claude/skills/ingest-source/SKILL.md`）。registry 登録 → fetch → parse → validate → archive → derive → アプリ配線（`BUDGET_SOURCES`・`MUNI_SLUGS`）→ レビュー → docs 追記を通す。
- **レビュー** — メインと同じモデルの別セッションに依頼する。Claude の `ingest-reviewer` と Codex のレビュー担当は同じ[チェックリスト](.claude/agents/ingest-reviewer.md)を使い、款名・前年額・団体コード・出典への導線・画面表示を検査して所見を報告する。
- **別セッションと同じ仕事をしない** — 並列セッションで回しているので、**どの仕事も着手する前に `bun run pipeline:inflight <県名・団体名・スラグ…>` で照合し**（open/draft PR・PR の無いブランチ・他のワークツリーのコミット前の変更まで見る。当たれば exit 1）、**着手したらすぐ対象をタイトルに書いた draft PR で宣言する**（偵察だけの段階でも）。手順は [loop.md](loop.md) §1.5（2026-10-31）。
- **自律運転** — [loop.md](loop.md)。`/loop loop.md に従って次の1巡を進める` で、上の3つを**1巡＝1 PR**の単位で人が居ない間に回すときの手順書（仕事の選び方・マージ条件・止まる条件）。**知識は持たせない**（正は docs）— 順番・境界・止まり方だけを書く。

# アーキテクチャ規約

サーバーサイド（実データ取込・複数自治体対応・認証など）を書き始める前に、必ず [docs/architecture.md](docs/architecture.md) を読むこと。要点（non-negotiables）:

- Next.js は UI + Route Handler のみ。サーバーは **Hono** を `app/api/[[...route]]/route.ts` にマウントする。
- クライアント⇄サーバー通信は **Hono RPC**（`hc<AppType>`）。クライアントから `fetch` を直接呼ばず、`src/client/hooks/` の **React Query** フック経由。
- バックエンドは `src/server/domains/[domain]/` に置き、`interface.ts` / `repository.ts` / `service.ts` / `route.ts` の4ファイル構成。`interface.ts` は具体実装（DB / Hono / Inversify / SDK）を import しない。
- DI は **Inversify**。コンテナ外で Service / Repository を `new` しない。
- 認可は route で **CASL**（`ability.can(...)`）。Service は認可を知らない。
- `any` 禁止。`unknown` で受けて絞り込む。
- DB は全環境 **PostgreSQL**。Repository を触るテストは **Testcontainers** の実 Postgres で走らせる（モック不可）。

# UI デザイン

**このプロジェクトの既存デザインを尊重する**（専用のデザインシステム文書は置かない。実装が仕様）。UI を追加・変更するときは既存画面の視覚言語に合わせること: IBM Plex Sans JP + IBM Plex Mono、白カード + `#DFE7EC` ボーダー、アクセント `#1798D0`、チャートは `PALETTE`（Okabe-Ito ベースの色覚多様性対応・`src/client/lib/data.ts`）以外の系列色を新設しない。**系列の色は必ず `D.seriesColor(i)` で引く**（`PALETTE[i % length]` を直接書かない）— PALETTE は12色しかなく、款が13以上ある団体（東京都の歳出は18款。**95エンティティ中73が該当**）で**同じチャート内に同色のスライスができる**。`seriesColor` は色相を増やさず**周ごとに明度を振って**これを避ける。**数値は必ず IBM Plex Mono**、金額整形は `fmtOku` / `fmtPerCap` を再利用する。出典チップ（エビデンス）を伴わない数値表示を新設しない。**エビデンス3層コピーの原則**（[docs/data-strategy.md](docs/data-strategy.md) に正式ルール）: 一次資料は ①原本のバケット（GCS。旧・git raw）②第三者の写し（国立国会図書館 WARP が先・足りない分だけ Wayback。2027-01-01〜）③自サーバー配信（`/sources/…`。関数がバケットから返す。旧 `public/sources/`）の3つの写しを持ち、**画面のリンクは原則③をドロワーで開く**（PDF=PdfViewer、HTML=サンドボックス iframe、Excel=ダウンロードカード）。発行元・Wayback への直リンクを主リンクにしない — 両者はドロワー内の補助リンク。新しい資料を収録したら fetch のあと、②は巡の中では取らず `pipeline:warp`・`pipeline:archive --pending` で後からまとめて揃える（消えそうな資料だけ `--now`）。**例外は「要許可」（`licenseClass === "permission-required"`）の資料**（2026-07-16）: 写しは残したまま**リンクだけ発行元へディープリンク**する（発行元から消えていて魚拓にしかない資料は魚拓へ）。宛先は取得元（raw-meta の `fetchedFrom`）から derive が決めて `evidence-policy.gen.ts` に書き出し、クライアントは `D.evidenceHref` / `D.evidenceAction` と `openViewer` の1か所で振り替える。**エビデンスを開く新しい導線を足すときは必ず `openViewer` を通す**（直接 `/sources/...` を href に置かない）。**歳入・歳出が別ファイルの資料がある**（東京都・練馬・日立 H26〜H24 など78年度分。#257）— `MuniBudget.sourceLocalUrl` は歳入側で、歳出側は `expenditureEvidence`（単一ファイルは null）。側が決まる場面（款別ドリル）では側のファイルを引くこと。derive は側のファイルを **parsed の locator から**決める（registry の `revenueFile` 等はパーサ固有の語彙なので、それで数えると別パーサの資料が漏れる）。アニメーションは `prefers-reduced-motion` に対応させる。

## Enter キーは IME 変換確定を無視する

日本語ファーストのアプリなので、`Enter` で動作する **すべての** `onKeyDown`（検索確定・フォーム送信・ダイアログ確定）は、IME（漢字変換）の確定 Enter で発火してはならない。ハンドラ先頭でガードする:

```ts
onKeyDown={(e) => {
  // IME 変換確定の Enter (isComposing / keyCode 229) では発火しない。
  if (e.nativeEvent.isComposing || e.keyCode === 229) return;
  if (e.key === "Enter" /* && modifiers… */) { e.preventDefault(); doThing(); }
}}
```

`isComposing` が現行ブラウザ、`keyCode === 229` が古い実装のカバーで、両方のチェックが意図的。現状 Enter ハンドラは存在しない（地図検索は入力即時フィルタ）が、追加する場合は必ずこの形にする。

# デプロイ

**Vercel（構築済み）**。チーム `philosophyhouse` のプロジェクト `budget-trace`。`main` への push で本番へ自動デプロイされる。**本番のビルドは GitHub Actions（`.github/workflows/deploy.yml`）が行い、ビルド済みを Vercel へ出す**（2026-11-03〜）— data/raw が 14GB 近くになり、Vercel の git 連携の clone（作業ツリー全体を取り出す）がビルドの上限時間を超えて本番が出なくなったため。**raw は 2026-12-11 に git から外した**（下の「raw の置き場」）。Actions はバケットに触らずにビルドする（出典の配信コピーはビルドに含めず、関数がその場でバケットから返す）。**Vercel の git 連携の自動ビルドは main も含めて止めてある**（`vercel.json` の `git.deploymentEnabled`）。Actions はシークレット `VERCEL_TOKEN` を使う。**PR では Preview デプロイを作らない**（2026-08-10〜）— ビルドは実測6分で、そのほぼ全部が `munibudgets.gen.ts`（8.9MB）のバンドル時間。当時の Hobby プランは同時ビルド1本で、push のたびに本番デプロイがこれに待たされていた（**いまは Pro プラン**・2026-12-11 に確認。Preview を再開するかは未検討）。**PR の門番は代わりに GitHub Actions（`.github/workflows/ci.yml`）が担う**（型検査・derive の出口ゲート・gen の最新性・本番と同じビルド）。ブランチで Preview を見たいときは `bunx vercel` で手動デプロイする。本番 URL: **https://budget-trace.phh.jp**（独自ドメイン・2026-07-30〜。`budget-trace-tawny.vercel.app` も生きているが canonical はこちらへ向けている）。ビルド設定はデフォルトの Next.js プリセット + bun（`bun.lock` 自動検出）。環境変数は現状不要。CLI 操作は `bunx vercel`（`.vercel/` と `.env*` は gitignore）。Actions の「本番デプロイ」が落ちたときは、まず Actions のログを見て、直したら workflow_dispatch で流し直す。それでも出せないときに手で本番を出す手順は [docs/handoff.md](docs/handoff.md) §6「本番を手で出すとき」。

## 公開用の設定（ドメイン・OGP・計測）

**ドメインは `src/client/lib/site.ts` の1か所に持つ**。OGP・canonical・robots・sitemap がすべてこれを基準にするので、別々に直書きしない。

- **OGP** — `layout.tsx` が既定、`[[...slug]]/page.tsx` の `generateMetadata` が画面ごとの `title`・`canonical`・`og:url` を上書きする。⚠ **Next は `openGraph` / `twitter` をフィールド単位でなくオブジェクトごと子で置き換える**ので、**画像は両方で明示する**（片方だけだと `og:image` が黙って消える。実際に踏んだ）
- **canonical は `stateToPath` で正規化してから入れる** — 旧・日本語パス（`/山梨県/甲府市`）で来ても `/yamanashi/kofu` を正典として指す。クエリ（`?fy=` 等）は画面内の状態なので載せない
- **OG 画像 `public/og.png`** は静的にコミットしてある。**数字を焼き込まない**（収録が進むと古くなる）。再生成が要るときは `src/app/og-gen/route.tsx` を一時的に作って `next/og` の `ImageResponse` で焼き、`curl localhost:PORT/og-gen -o public/og.png` した後に**ルートを削除する** — 本番に Google Fonts への実行時フェッチを持ち込まないため（手順は docs/handoff.md）
- **GTM**（`GTM-MQRPKN33`・コンテナは `*.phh.jp` を対象）は `layout.tsx` に直書き（依存を増やさない）。**`process.env.VERCEL_ENV === "production"` のときだけ読み込む** — Preview デプロイや dev で読むと公開前の試行が計測に混ざる
- **Cookie 同意は `www.phh.jp` と同じ仕組み・同じ Cookie**（`vanilla-cookieconsent` + Google Consent Mode v2）。⚠ **`cc_cookie` を `.phh.jp`（親ドメイン）に置くのが要点** — どちらかで同意すればもう一方では訊かれない。**名前・ドメイン・カテゴリ名のどれかがズレると共有が黙って壊れる**（利用者はサブドメインごとに同じ質問をされる）
- ⚠ **Consent Mode の既定値は GTM より前に入れる**（`beforeInteractive`）。後から入れると GTM は「既定＝granted」として一度発火してしまう
- **プライバシーポリシーは `www.phh.jp/privacy` が正典**（`PRIVACY_URL`）。事業者も計測の仕組みも同一なので、ポリシーを2つに分けない。⚠ **絶対 URL で持つ** — 相対 `/privacy` にすると budget-trace 側の存在しないページを指す
- **`robots.ts` は `/sources/` を除外している** — エビデンスの原本コピーを配信しているディレクトリで、**発行元の資料が発行元より上位に出かねない**ため。配信用の大きな JSON（`/decision/` `/reports/` `coverage.json`）も同様
- **`sitemap.ts` は URL を必ず `stateToPath` に作らせる**（手で組むとスラグの手当てと二重管理になり、サイトマップだけが 404 を指す）。収録が増えれば黙って追随する

## `main` へ直接 push しない（non-negotiable）

`main` への push は**そのまま本番デプロイ**になる。変更は必ず作業ブランチ → PR（**CI の緑で確認**）→ squash マージの順で入れる。ユーザーが「マージしよう」と言った場合も、`main` への直接 push ではなく **PR を作る**の意味に解釈する。`git push origin main` / `main` 上での直接コミットは、ユーザーがその都度明示的に指示しない限り実行しない。
