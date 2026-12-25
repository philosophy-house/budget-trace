// パスベースのURLルーティング（各画面に共有可能な ASCII の実URLを割り当てる）。
//
//   /                          トップ（全国マップ）
//   /yamanashi                 市区町村選択（screen=muni）
//   /yamanashi/kofu            ダッシュボード（screen=dash）
//   /yamanashi/kofu/compare    前年比較（画面スラグを1つ足す）
//   /nagano/202011             decision 自治体（ローマ字未整備なので団体コード）
//   /sources                   データ出典（自治体スコープ外のときのみ）
//   /coverage                  データ整備状況（自治体×データセットの ○×・エビデンス保管・ライセンス）
//   /roadmap                   進捗と計画（プロジェクト全体の現在地とロードマップ）
//
// マルチバイト（日本語）のパスは共有時に %XX へエンコードされ視認性が悪いため、
// 都道府県は定型ローマ字、収録済み自治体（full/budget）は手当てしたローマ字スラグ、
// 残りの decision 自治体は団体コード（読みデータが無いため）を使う。
// 画面内の細かな状態（表示年度・ドリル位置・単位）はクエリに載せてパスを短く保つ。
import { PREF_CODES } from "./decision-index.gen";
import { MUNI_BUDGET_INDEX, BUDGET_MUNIS } from "./munibudgets.gen";

export interface RouteState {
  screen: string;
  pref: string | null;
  muni: string | null;
  muniCode?: string;
  budgetFy?: string;
  reportNo?: string;
  drillSide: string;
  drillPath: string[];
  theme: string | null;
  execFy?: string;
  execSide?: string;
  compSide?: string;
  simAxis?: string;
  simVs?: string[];
  unit?: string;
}

// 都道府県名 → ローマ字スラグ（47・ヘボン式・長音記号なし）
const PREF_ROMAJI: Record<string, string> = {
  北海道: "hokkaido", 青森県: "aomori", 岩手県: "iwate", 宮城県: "miyagi", 秋田県: "akita",
  山形県: "yamagata", 福島県: "fukushima", 茨城県: "ibaraki", 栃木県: "tochigi", 群馬県: "gunma",
  埼玉県: "saitama", 千葉県: "chiba", 東京都: "tokyo", 神奈川県: "kanagawa", 新潟県: "niigata",
  富山県: "toyama", 石川県: "ishikawa", 福井県: "fukui", 山梨県: "yamanashi", 長野県: "nagano",
  岐阜県: "gifu", 静岡県: "shizuoka", 愛知県: "aichi", 三重県: "mie", 滋賀県: "shiga",
  京都府: "kyoto", 大阪府: "osaka", 兵庫県: "hyogo", 奈良県: "nara", 和歌山県: "wakayama",
  鳥取県: "tottori", 島根県: "shimane", 岡山県: "okayama", 広島県: "hiroshima", 山口県: "yamaguchi",
  徳島県: "tokushima", 香川県: "kagawa", 愛媛県: "ehime", 高知県: "kochi", 福岡県: "fukuoka",
  佐賀県: "saga", 長崎県: "nagasaki", 熊本県: "kumamoto", 大分県: "oita", 宮崎県: "miyazaki",
  鹿児島県: "kagoshima", 沖縄県: "okinawa",
};
const PREF_BY_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(PREF_ROMAJI).map(([name, slug]) => [slug, name]),
);

// 収録済み自治体（full=甲府 + budget 12）の団体コード → ローマ字スラグ。
// 県エンティティ（山梨県の当初予算・190004）は市区町村選択 /yamanashi と衝突しないよう ken。
const MUNI_SLUGS: Record<string, string> = {
  "192015": "kofu", "192112": "fuefuki", "192023": "fujiyoshida", "192082": "minami-alps",
  "192091": "hokuto", "192066": "otsuki", "192040": "tsuru", "192139": "koshu",
  "194301": "fujikawaguchiko",
  // 中核市（2026-08-22）。鹿児島市は県と同じ語だが県は `ken` なので衝突しない（静岡市と同型）
  "122041": "funabashi", "112038": "kawaguchi", "462012": "kagoshima", "132012": "hachioji", "282014": "himeji",
  "122076": "matsudo", "382019": "matsuyama", "122033": "ichikawa",
  "092011": "utsunomiya", "282049": "nishinomiya",
  "442011": "oita", "272272": "higashiosaka", "282022": "amagasaki",
  "342076": "fukuyama", "332020": "kurashiki",
  "372013": "takamatsu",
  "142051": "fujisawa", "122173": "kashiwa",
  "132098": "machida",
  "172014": "kanazawa",
  "212016": "gifu",
  "452017": "miyazaki",
  "162019": "toyama",
  "272035": "toyonaka",
  "232114": "toyota",
  "232025": "okazaki",
  // 第157巡（2026-12-10・§13-175）
  "124231": "chosei", "123498": "tonosho", "124249": "shirako", "093441": "ichikai", "103845": "kanra", "143821": "hakone",
  "124214": "ichinomiya-chiba", // ⚠ 愛知県一宮市 232033 が "ichinomiya"
  "105228": "meiwa-gunma", // ⚠ 三重県明和町 244422 が "meiwa-mie"
  // 第156巡（§13-174）
  "073083": "kawamata",
  "074811": "tanagura",
  "074080": "inawashiro",
  "064025": "shirataka",
  "093432": "motegi",
  "073016": "koori",
  "064611": "yuza",
  // ---- 第156巡ここまで ----
  // 第165巡（2026-12-10・§13-183）
  "113620": "minano", "113654": "ogano", "193658": "minobu", "143618": "nakai", "143642": "yamakita",
  "093840": "shioya",
  // 第150巡（§13-168）
  "075019": "ishikawa-fukushima", // ⚠ 石川県のスラグ "ishikawa" と区別
  "045012": "wakuya",
  "074217": "aizubange",
  "024023": "shichinohe",
  "023612": "fujisaki",
  "013455": "mori-hokkaido", // ⚠ 静岡県森町 224618 が "mori-shizuoka"
  "424111": "shinkamigoto",
  "422011": "nagasaki",
  "272108": "hirakata",
  "142018": "yokosuka",
  "272051": "suita",
  "203238": "miyota",
  "202011": "nagano",
  "232033": "ichinomiya",
  "302015": "wakayama",
  "232017": "toyohashi",
  "102024": "takasaki",
  "294276": "kawai",
  // 第152巡（2026-12-10・§13-170）
  "273660": "misaki",
  "313726": "hokuei",
  "304280": "kushimoto",
  "244414": "taki",
  "284815": "kamigori",
  "353051": "suooshima",
  "304212": "nachikatsuura",
  // 第167巡（2026-12-10・§13-185）
  "284467": "kamikawa-hyogo", // ⚠ 埼玉県神川町 113832 が "kamikawa-saitama"
  "406015": "kawara",
  "403482": "hisayama",
  "313904": "hoki",
  "394289": "kuroshio",
  "303925": "hidakagawa",
  "273228": "nose",
  "313891": "nanbu-tottori", // ⚠ 青森県南部町 024457 が "nanbu-aomori"
  "384887": "kihoku", // ⚠ 三重県紀北町 245437 とは別団体
  // ---- 第167巡ここまで ----
  // 第182巡（2026-12-10・§13-200）
  "254428": "kora",
  "293628": "miyake-nara", // ⚠ 東京都三宅村 133817 とは別団体（未収録）
  "294012": "takatori",
  "325015": "tsuwano",
  // 第172巡（2026-12-10・§13-190）
  "184837": "ohi",
  "184420": "mihama-fukui", // ⚠ 愛知県美浜町 234460 が "mihama-aichi"・和歌山県美浜町 303810 は未収録
  "244431": "odai",
  "273627": "tajiri",
  "263443": "ujitawara",
  "303046": "kimino",
  "303828": "hidaka-wakayama", // ⚠ 埼玉県日高市 112429 が "hidaka"
  // 第160巡（2026-12-10・§13-178）
  "303917": "minabe",
  "285862": "shinonsen",
  "325287": "okinoshima",
  "323438": "okuizumo",
  "343099": "saka",
  "353442": "hirao",
  "273813": "taishi-osaka", // ⚠ 兵庫県太子町 284645 が "taishi"
  // 第166巡（2026-12-10・§13-184）
  "204323": "kiso",
  "204820": "matsukawa-mura", // ⚠ 下伊那郡の松川町 204021 が "matsukawa-nagano"
  "204854": "hakuba",
  "204811": "ikeda-nagano", // ⚠ 大阪府池田市 272043 が "ikeda"
  "215058": "yaotsu",
  "215031": "kawabe",
  "184811": "takahama-fukui", // ⚠ 愛知県高浜市 232271 が "takahama"
  "245623": "kiho",
  "213829": "wanouchi",
  // 第170巡（2026-12-10・§13-188）
  "074837": "hanawa",
  "085421": "goka",
  "084476": "kawachi-ibaraki", // ⚠ 大阪の河内長野市 272167 が "kawachinagano"
  "124419": "otaki",
  // 第149巡（2026-12-10・§13-167）
  "193461": "ichikawamisato",
  "083640": "daigo",
  "213837": "anpachi",
  "013463": "yakumo",
  "273821": "kanan",
  "075477": "namie",
  "174637": "noto",
  "292010": "nara",
  "112011": "kawagoe",
  "272078": "takatsuki",
  "252018": "otsu",
  "112089": "tokorozawa",
  "102016": "maebashi",
  "012041": "asahikawa",
  "472018": "naha",
  "112224": "koshigaya",
  "072036": "koriyama",
  "242021": "yokkaichi",
  "072044": "iwaki",
  "282031": "akashi",
  "392014": "kochi",
  "232068": "kasugai",
  "402036": "kurume",
  "032018": "morioka",
  "052019": "akita",
  "242012": "tsu",
  "082015": "mito",
  "072010": "fukushima",
  "022047": "kuroishi",
  "022012": "aomori",
  "122190": "ichihara",
  "272124": "yao",
  "082201": "tsukuba",
  "142034": "hiratsuka",
  "182010": "fukui",
  "152021": "nagaoka",
  "282103": "kakogawa",
  "362018": "tokushima",
  "112216": "soka",
  "142131": "yamato",
  "222101": "fuji",
  "142077": "chigasaki",
  "132080": "chofu",
  "352012": "shimonoseki",
  "202029": "matsumoto",
  "422029": "sasebo",
  "112194": "ageo",
  "412015": "saga", // ⚠ 佐賀県 410004 は "ken" スラグなので衝突しない
  "112143": "kasukabe", // ⚠ 春日井市 232068 = "kasugai" と別物
  "282146": "takarazuka",
  "062014": "yamagata", // ⚠ 山形県 060003 は "ken" スラグなので衝突しない
  "102059": "ota-gunma", // ⚠ 大田区 131113 が "ota" を使っているので衝突を避ける
  "142123": "atsugi",
  "022039": "hachinohe",
  "132063": "fuchu-tokyo", // ⚠ 広島県府中市 342084（"fuchu-hiroshima"）と区別するため `fuchu` 単独は使わない
  "122203": "nagareyama",
  "102041": "isesaki",
  "342025": "kure",
  "132292": "nishitokyo",
  "122211": "yachiyo",
  "282073": "itami",
  "132110": "kodaira",
  "112020": "kumagaya",
  "322016": "matsue",
  "242071": "suzuka",
  "132047": "mitaka",
  "232122": "anjo",
  "132128": "hino",
  "342122": "higashihiroshima",
  "272027": "kishiwada",
  "142069": "odawara",
  "132021": "tachikawa",
  "142042": "kamakura",
  "122165": "narashino",
  "122271": "urayasu",
  "232131": "nishio",
  "322032": "izumo",
  "122122": "sakura",
  "012131": "tomakomai",
  "092088": "oyama",
  "222119": "iwata",
  "112305": "niiza",
  "082023": "hitachi",
  "022021": "hirosaki",
  "012076": "obihiro",
  "452025": "miyakonojo",
  "162027": "takaoka",
  "242047": "matsusaka",
  "082210": "hitachinaka",
  "142115": "hadano",
  "352021": "ube",
  "212024": "ogaki",
  "012068": "kushiro",
  "092037": "tochigi",
  "232106": "kariya",
  "122084": "noda",
  "282171": "kawanishi",
  "202037": "ueda",
  "132136": "higashimurayama",
  "112321": "kuki",
  "232190": "komaki",
  "112151": "sayama",
  "112275": "asaka",
  "132039": "musashino",
  "212130": "kakamigahara",
  "382027": "imabari",
  "132241": "tama",
  "112372": "misato",
  "112259": "iruma",
  "112241": "toda",
  "312029": "yonago",
  "142158": "ebina",
  "272094": "moriguchi",
  "252069": "kusatsu",
  "082031": "tsuchiura",
  "092029": "ashikaga",
  "222143": "fujieda",
  "082040": "koga",
  "272205": "minoh",
  "242055": "kuwana",
  "122114": "narita",
  "352152": "shunan",
  "222127": "yaizu",
  "422045": "isahaya",
  "122068": "kisarazu",
  "042021": "ishinomaki",
  "232203": "inazawa",
  "122220": "abiko",
  "142166": "zama",
  "342050": "onomichi",
  "222071": "fujinomiya",
  "232041": "seto",
  "132055": "ome",
  "472131": "uruma",
  "132101": "koganei",
  "352080": "iwakuni",
  "402052": "iizuka",
  "462187": "kirishima",
  "042153": "osaki",
  "432024": "yatsushiro",
  "242039": "ise",
  "292052": "kashihara",
  "012173": "ebetsu",
  "112178": "konosu",
  "062031": "tsuruoka",
  "292095": "ikoma",
  "132225": "higashikurume",
  "272175": "matsubara",
  "232050": "handa",
  "092134": "nasushiobara",
  "472085": "urasoe",
  "272183": "daito",
  "342131": "hatsukaichi",
  "222135": "kakegawa",
  "112453": "fujimino",
  "452033": "nobeoka",
  "412066": "takeo",
  "412023": "karatsu",
  "112356": "fujimi",
  "232220": "tokai",
  "092045": "sano",
  "352063": "hofu",
  "172103": "hakusan",
  "252034": "nagahama",
  "442020": "beppu",
  "112101": "kazo",
  "402184": "kasuga",
  "122319": "inzai",
  "072028": "aizuwakamatsu",
  "252026": "hikone",
  "012084": "kitami",
  "032158": "oshu",
  "122246": "kamagaya",
  "272141": "tondabayashi",
  "082171": "toride",
  "272221": "habikino",
  "282197": "sanda",
  "402028": "omuta",
  "032093": "ichinoseki",
  "222062": "mishima",
  "172031": "komatsu",
  "212041": "tajimi",
  "382060": "saijo",
  "272043": "ikeda",
  "142140": "isehara",
  "102032": "kiryu",
  "472051": "ginowan",
  "012033": "otaru",
  "212148": "kani",
  "422053": "omura",
  "112399": "sakado",
  "082279": "chikusei",
  "462039": "kanoya",
  "202177": "saku",
  "272132": "izumisano",
  "272167": "kawachinagano",
  "122289": "yotsukaido",
  "402206": "munakata",
  "202207": "azumino",
  "332038": "tsuyama",
  "222097": "shimada",
  "232301": "nisshin",
  "062049": "sakata",
  "282065": "ashiya",
  "132250": "inagi",
  "082325": "kamisu",
  "112348": "yashio",
  "232238": "obu",
  "092053": "kanuma",
  "402303": "itoshima",
  "202053": "iida",
  "402176": "chikushino",
  "152226": "joetsu",
  "012246": "chitose",
  "132071": "akishima",
  "252131": "higashiomi",
  "252077": "moriyama",
  "122106": "mobara",
  "132209": "higashiyamato",
  "112291": "wako",
  "232343": "kitanagoya",
  "042072": "natori",
  "122254": "kimitsu",
  "262145": "kizugawa",
  "132284": "akiruno",
  "292109": "kashiba",
  "132217": "kiyose",
  "082082": "ryugasaki",
  "012050": "muroran",
  "062022": "yonezawa",
  "262013": "fukuchiyama",
  "402133": "yukuhashi",
  "232092": "hekinan",
  "262111": "kyotanabe",
  "432156": "amakusa",
  "042129": "tome",
  "402214": "dazaifu",
  "232157": "inuyama",
  "082244": "moriya",
  "132233": "musashimurayama",
  "012319": "eniwa",
  "252085": "ritto",
  "052108": "yurihonjo",
  "082058": "ishioka",
  "112411": "tsurugashima",
  "472093": "nago",
  "442054": "saiki",
  "222089": "ito",
  "432067": "tamana",
  "182028": "tsuruga",
  "042099": "tagajo",
  "102091": "fujioka",
  "402079": "yanagawa",
  "232386": "nagakute",
  "232360": "miyoshi",
  "292061": "sakurai",
  "212121": "toki",
  "112429": "hidaka",
  "332046": "tamano",
  "132276": "hamura",
  "272299": "shijonawate",
  "112160": "hanyu",
  "082350": "tsukubamirai",
  "152129": "murakami",
  "362026": "naruto",
  "272264": "fujiidera",
  "472107": "itoman",
  "122327": "shiroi",
  "292028": "yamatotakada",
  "172065": "kaga",
  "332089": "soja",
  "122360": "katori",
  "402249": "fukutsu",
  "232335": "kiyosu",
  "182079": "sabae",
  "252093": "koka",
  "342041": "mihara",
  "282162": "takasago",
  "272248": "settsu",
  "262064": "kameoka",
  "442038": "nakatsu",
  "272086": "kaizuka",
  "382132": "shikokuchuo",
  "052035": "yokote",
  "182095": "echizen",
  "272060": "izumiotsu",
  "232254": "chiryu",
  "082163": "kasama",
  "112437": "yoshikawa",
  "282294": "tatsuno",
  "352161": "sanyoonoda",
  "202185": "chikuma",
  "302031": "hashimoto",
  "232165": "tokoname",
  "272281": "sennan",
  "232084": "tsushima",
  "402109": "yame",
  "402168": "ogori",
  "132187": "fussa",
  "122131": "togane",
  "012343": "kitahiroshima",
  "372056": "kanonji",
  "432130": "uki",
  "212164": "mizuho",
  "042056": "kesennuma",
  "262081": "muko",
  "072133": "date-fukushima",
  "272256": "takaishi",
  "402231": "koga-fukuoka", // ⚠ 古河市 082040 が "koga" なので県名つき
  "302082": "kinokawa",
  "132152": "kunitachi",
  "152137": "tsubame",
  "262021": "maizuru",
  "092061": "nikko",
  "282090": "toyooka",
  "372030": "sakaide",
  "232173": "konan", "372021": "marugame", "272230": "kadoma",
  "152064": "shibata",
  "112127": "higashimatsuyama",
  "152048": "sanjo",
  "032069": "kitakami",
  "462152": "satsumasendai",
  "162116": "imizu",
  "032051": "hanamaki",
  "182109": "sakai-fukui", // ⚠ 堺市 271403 が "sakai" なので福井の坂井市は県名つき（府中と同じ規則）
  "232378": "ama",
  "222160": "fukuroi",
  "292036": "yamatokoriyama",
  "212032": "takayama",
  "262099": "nagaokakyo",
  "132195": "komae",
  "252042": "omihachiman",
  "142182": "ayase",
  "082198": "ushiku",
  "232262": "owariasahi",
  "222151": "gotemba",
  "232246": "chita",
  "272302": "katano",
  "112119": "honjo",
  "112232": "warabi",
  "152056": "kashiwazaki",
  "112283": "shiki",
  "102075": "tatebayashi",
  "212067": "nakatsugawa",
  "262072": "joyo",
  "282154": "miki",
  "072079": "sukagawa",
  "092100": "ohtawara",
  "362042": "anan", // ⚠ 長野県阿南町 204048 は未収録（収録するときは県名つきにする）
  "232297": "toyoake",
  "382035": "uwajima",
  "122301": "yachimata",
  "092096": "moka",
  "462250": "aira",
  "112097": "hanno",
  "112062": "gyoda",
  "232149": "gamagori",
  "112330": "kitamoto",
  "082228": "kashima",
  "202151": "shiojiri",
  "432164": "koshi",
  "202096": "ina",
  "112381": "hasuda",
  "292044": "tenri",
  "082112": "joso",
  "042137": "kurihara",
  "372081": "mitoyo",
  "232327": "aisai",
  "442046": "hita",
  "062103": "tendo",
  "282235": "tamba",
  "092169": "shimotsuke",
  "082261": "naka-ibaraki",
  "112461": "shiraoka",
  "152269": "minamiuonuma",
  "082287": "bando",
  "072125": "minamisoma",
  "472140": "miyakojima",
  "172120": "nonoichi",
  "402044": "nogata",
  "032166": "takizawa",
  "343021": "fuchucho",
  "042030": "shiogama",
  "412058": "imari",
  "022080": "mutsu",
  "234427": "higashiura",
  "084433": "ami",
  "143219": "samukawa",
  "222208": "susono",
  "322024": "hamada",
  "082368": "omitama",
  "102121": "midori",
  "452041": "nichinan", // ⚠ 鳥取県日南町 314013 とは別団体（"nichinan-tottori"）
  "152242": "sado",
  "012025": "hakodate",
  "122394": "oamishirasato",
  "062111": "higashine",
  "122378": "sammu",
  "352101": "hikari",
  "432083": "yamaga",
  "222241": "kikugawa",
  "052027": "noshiro",
  "232289": "iwakura",
  "282189": "ono-hyogo", // ⚠ 福井県大野市などと区別
  "152102": "tokamachi",
  "472158": "nanjo",
  "172022": "nanao",
  "432105": "kikuchi",
  "082341": "hokota",
  "302023": "kainan",
  "162086": "tonami",
  "403431": "shime",
  "462161": "hioki",
  "212105": "ena",
  "222259": "izunokuni",
  "152188": "gosen",
  "082121": "hitachiota",
  "032026": "miyako",
  "252123": "takashima",
  "162108": "nanto",
  "242144": "inabe",
  "242152": "shima",
  "332054": "kasaoka",
  "233021": "togo",
  "412082": "ogi",
  "102105": "tomioka",
  "282120": "ako",
  "113018": "inamachi",
  "402061": "tagawa",
  "372064": "sanuki",
  "434043": "kikuyo",
  "282243": "minamiawaji",
  "122050": "tateyama-chiba", // 富山県立山町と区別
  "223425": "nagaizumi",
  "312037": "kurayoshi",
  "092142": "sakura-tochigi", // 千葉県佐倉市 sakura と区別
  "232351": "yatomi",
  "102067": "numata",
  "012301": "noboribetsu",
  "114642": "sugito",
  "072087": "kitakata",
  "222267": "makinohara",
  "232211": "shinshiro",
  "122386": "isumi",
  "122351": "sosa",
  "072117": "tamura",
  "043613": "watari",
  "033219": "shiwa",
  "062057": "shinjo", // ⚠ 愛知県新城市 232211 が "shinshiro"
  "012114": "abashiri",
  "032034": "ofunato",
  "114421": "miyashiro",
  "273619": "kumatori",
  "042111": "iwanuma",
  "234478": "taketoyo",
  "322041": "masuda",
  "332135": "akaiwa",
  "202118": "nakano-nagano", // 東京都中野区（nakano）と区別
  "162051": "himi",
  "235016": "kota",
  "282201": "kasai",
  "473502": "haebaru",
  "422037": "shimabara",
  "082104": "shimotsuma",
  "202088": "komoro",
  "452050": "kobayashi",
  "105244": "oizumi",
  "282260": "awaji",
  "332143": "maniwa",
  "122262": "futtsu",
  "422134": "unzen",
  "142107": "miura",
  "142174": "minamiashigara",
  "422142": "minamishimabara",
  "082155": "kitaibaraki",
  "462225": "amami",
  "082309": "kasumigaura",
  "282057": "sumoto",
  "243418": "komono",
  "402290": "miyama",
  "402273": "kama",
  "434434": "mashiki",
  "422118": "goto",
  "442135": "yufu",
  "473626": "yaese",
  "403458": "shingu-fukuoka", // ⚠ 和歌山県新宮市 302074 は "shingu-wakayama"
  "382159": "toon",
  "392111": "konan-kochi", // ⚠ 江南市 232173 が "konan"・湖南市 252115 が "konan-shiga"
  "312045": "sakaiminato",
  // ---- 第113巡（2026-11-26） ----
  "342106": "shobara",
  "332119": "bizen",
  "462179": "soo",
  "442127": "bungoono",
  "403831": "okagaki",
  "462233": "minamikyushu",
  "403423": "sasaguri",
  "402125": "okawa", // ⚠ 高知県大川村 393649 とは別団体（大川村は未収録）
  "462209": "minamisatsuma",
  // 第117巡（2026-11-26・§13-134）
  "372048": "zentsuji",
  "432032": "hitoyoshi",
  "403440": "sue",
  "473260": "chatan",
  "423084": "togitsu",
  "462217": "shibushi",
  "452084": "saito",
  "422070": "hirado",
  "412104": "kanzaki", // 佐賀県神埼市（兵庫県神崎郡・千葉県神崎町とは別）
  // 第131巡（2026-12-03・§13-149）
  "473481": "yonabaru",
  "422088": "matsuura",
  "442097": "bungotakada",
  "442089": "taketa",
  "414255": "shiroishi-saga", // ⚠ 宮城県白石市 042064 が "shiroishi-miyagi"
  "384020": "tobe",
  "432059": "minamata",
  "342157": "etajima",
  // 第169巡（2026-12-10・§13-187）
  "024414": "sannohe",
  "014231": "nanporo",
  "023621": "owani",
  "016365": "shimizu-hokkaido", // ⚠ 静岡県清水町 223417 が "shimizu-shizuoka"
  // ---- 第169巡ここまで ----
  // 第154巡（2026-12-10・§13-172）
  "015458": "shari",
  "024465": "hashikami",
  "024015": "noheji",
  "014290": "kuriyama",
  "012165": "ashibetsu",
  // ---- 第154巡ここまで ----
  // 第176巡（2026-12-10・§13-194）
  "113611": "yokoze",
  "104485": "showa-gunma", // ⚠ 山梨県昭和町 193844 が "showa-yamanashi"。福島県昭和村 074462 とは別団体
  "134015": "hachijo",
  "124095": "shibayama",
  "205834": "shinano",
  "223042": "minamiizu",
  // ---- 第176巡ここまで ----
  // 第186巡（2026-12-11・§13-204）
  "013706": "imakane",
  "015491": "kunneppu",
  "016021": "biratori",
  // ---- 第186巡ここまで ----
  // 第185巡（2026-12-17・§13-203）
  "016047": "niikappu",
  "016411": "taiki", // 北海道大樹町。⚠ 三重県大紀町 244716 を足すときは "taiki-mie"
  "016349": "shikaoi",
  "016446": "ikeda-hokkaido", // ⚠ 大阪府池田市 272043 が "ikeda"、長野県池田町 204811 が "ikeda-nagano"
  "016632": "hamanaka",
  // ---- 第185巡ここまで ----
  // 第173巡（2026-12-10・§13-191）
  "406023": "soeda",
  "414417": "tara",
  "465259": "setouchi-kagoshima", // ⚠ 岡山県瀬戸内市 332127 が "setouchi"
  "433489": "misato-kumamoto", // ⚠ 三郷市 112372 が "misato"。宮城・埼玉の美里町、秋田の美郷町とは別団体
  // ---- 第173巡ここまで ----
  // 第178巡（2026-12-10・§13-196）
  "383864": "kumakogen",
  "434329": "nishihara-kumamoto", // ⚠ 沖縄県西原町 473294 が "nishihara-okinawa"
  "404012": "kotake",
  "473618": "kumejima",
  "423211": "higashisonogi",
  "465011": "nakatane",
  "453838": "aya", // ⚠ 綾部市 "ayabe"・綾瀬市 "ayase"・綾川町 "ayagawa" とは別団体
  // ---- 第178巡ここまで ----
  // 第175巡（2026-12-10・§13-193）
  "124273": "chonan",
  "124630": "kyonan",
  "075612": "shinchi",
  "034029": "hiraizumi",
  "153427": "yahiko",
  "064262": "mikawa", // 山形県三川町。⚠ 栃木県上三川町 093017 とは別団体
  "063622": "mogami",
  "124435": "onjuku",
  // ---- 第175巡ここまで ----
  // 第177巡（2026-12-10・§13-195）
  "215066": "shirakawa-gifu", // 大野郡白川村とは別団体
  "244708": "watarai",
  "293458": "ando",
  "263435": "ide",
  "303909": "inami-wakayama", // ⚠ 兵庫県稲美町 283819 が "inami-hyogo"
  "344311": "osakikamijima",
  // ---- 第177巡ここまで ----
  // 第183巡（2026-12-10・§13-201）
  "464902": "kinko",
  "464911": "minamiosumi",
  "465291": "kikai",
  "435317": "reihoku",
  "465330": "wadomari",
  "465321": "isen",
  "434248": "oguni-kumamoto", // ⚠ 山形県小国町 064017 を足すときは "oguni-yamagata" など。南小国町 434230 とは別団体
  // ---- 第183巡ここまで ----
  // 第193巡（2026-12-11・§13-211）
  "336637": "kumenan",
  "343684": "akiota",
  "336238": "nagi",
  "363014": "katsuura-tokushima", // ⚠ 千葉県勝浦市 122181 が "katsuura"・那智勝浦町 304212 が "nachikatsuura"
  "394017": "nakatosa",
  // ---- 第193巡ここまで ----
  // 第195巡（2026-12-17・§13-213）
  "014699": "bifuka",
  "013331": "shiriuchi",
  "013340": "kikonai",
  "014818": "mashike",
  // ---- 第195巡ここまで ----
  // 第198巡（2026-12-17・§13-216）
  "303437": "kudoyama",
  "393070": "geisei",
  "384844": "matsuno",
  "313840": "hiezu",
  "314013": "nichinan-tottori", // ⚠ 宮崎県日南市 452041 が "nichinan"
  // ---- 第198巡ここまで ----
  // 第192巡（2026-12-11・§13-210）
  "325058": "yoshika",
  "204528": "chikuhoku",
  "324485": "misato-shimane", // ⚠ 秋田県美郷町 054348 が "misato-akita"・三郷市 112372 が "misato"。宮崎県美郷町 454311 とも別団体
  "323861": "iinan",
  "273830": "chihayaakasaka",
  "303836": "yura",
  "294438": "shimoichi",
  // ---- 第192巡ここまで ----
  // 第194巡（2026-12-11・§13-212）
  "465313": "amagi",
  "434841": "tsunagi",
  "465356": "yoron",
  "433641": "gyokuto",
  "465348": "china",
  "454311": "misato-miyazaki", // ⚠ 三郷市 112372 が "misato"。秋田（misato-akita）・島根の美郷町、宮城・埼玉・熊本の美里町とは別団体
  // ---- 第194巡ここまで ----
  // 第196巡（2026-12-17・§13-214）
  "104434": "katashina",
  "013633": "assabu",
  "035033": "noda-iwate", // ⚠ 野田市 122084 が "noda"
  "013323": "fukushima-hokkaido", // ⚠ 福島市 072010 が "fukushima"
  "015121": "hamatonbetsu",
  "014559": "pippu",
  "015717": "toyoura",
  "063673": "tozawa",
  "073679": "tadami",
  "063665": "sakegawa",
  // ---- 第196巡ここまで ----
  // 第204巡（2026-12-17・§13-222）
  "355020": "abu",
  "473022": "ogimi",
  "435139": "kuma", // 球磨村。球磨郡の他町村（錦町・多良木町など）とは別団体
  // ---- 第204巡ここまで ----
  // 第212巡（2026-12-23・§13-230）
  "014095": "akaigawa",
  "014711": "nakagawa-hokkaido", // ⚠ 長野県中川村 203866 が "nakagawa-nagano"、栃木県那珂川町 094111 が "nakagawa-tochigi"
  // ---- 第212巡ここまで ----
  // 第211巡（2026-12-17・§13-229）
  "423831": "ojika",
  "473821": "yonaguni",
  "465241": "uken",
  // ---- 第211巡ここまで ----
  // 第221巡（2026-12-23・§13-239）
  "473537": "tokashiki",
  "473758": "tarama",
  "473553": "aguni",
  // ---- 第221巡ここまで ----
  // 第222巡（2026-12-25・§13-240）
  "442119": "usa",
  "063240": "oe",
  "203092": "sakuho",
  "104213": "nakanojo",
  "133612": "oshima", // 東京都大島町（山口県周防大島町 353051 は "suooshima"）
  "155047": "kariwa",
  "074829": "yamatsuri",
  "014681": "shimokawa",
  // ---- 第222巡ここまで ----
  // 第191巡（2026-12-11・§13-209）
  "203866": "nakagawa-nagano", // ⚠ 福岡県那珂川市 402311 が "nakagawa-fukuoka"、栃木県那珂川町 094111 が "nakagawa-tochigi"
  "123421": "kozaki", // 千葉県神崎町（佐賀県神埼市 412104 が "kanzaki"）
  "203505": "nagawa",
  "224294": "kawanehon",
  "204510": "asahi-nagano", // ⚠ 千葉県旭市 122157 が "asahi"
  "203033": "koumi",
  // ---- 第191巡ここまで ----
  // 第197巡（2026-12-17・§13-215）
  "194239": "nishikatsura",
  "154059": "izumozaki",
  "204234": "nagiso",
  "204307": "okuwa",
  "163210": "funahashi",
  // ---- 第197巡ここまで ----
  // 第203巡（2026-12-17・§13-221）
  "215040": "hichiso",
  "293229": "yamazoe",
  "303445": "koya",
  "314021": "hino-tottori", // ⚠ 東京都日野市 132128 が "hino"・滋賀県日野町 253839 が "hino-shiga"
  "324418": "kawamoto-shimane",
  // ---- 第203巡ここまで ----
  // 第202巡（2026-12-17・§13-220）
  "034843": "tanohata",
  "074845": "samegawa",
  "144029": "kiyokawa",
  // ---- 第202巡ここまで ----
  // 第205巡（2026-12-17・§13-223）
  "015504": "oketo",
  "013935": "kuromatsunai",
  // ---- 第205巡ここまで ----
  // 第200巡（2026-12-17・§13-218）
  "016390": "sarabetsu",
  "014303": "tsukigata",
  // ---- 第200巡ここまで ----
  // 第199巡（2026-12-17・§13-217）
  "434230": "minamioguni", // ⚠ 小国町（熊本）434248 は "oguni-kumamoto"
  "435104": "sagara",
  // ---- 第199巡ここまで ----
  // 第201巡（2026-12-17・§13-219）
  "053686": "ogata",
  "014826": "obira",
  "013048": "shinshinotsu",
  "014656": "kembuchi",
  "014877": "teshio",
  // ---- 第201巡ここまで ----
  // 第209巡（2026-12-17・§13-227）
  "206024": "sakae-nagano", // ⚠ 千葉県栄町 123293 が "sakae-chiba"
  "134210": "ogasawara",
  "204251": "kisomura", // ⚠ 木曽町 204323 が "kiso"
  "133647": "kozushima",
  // ---- 第209巡ここまで ----
  // 第216巡（2026-12-23・§13-234）
  "204293": "otaki-nagano", // ⚠ 大多喜町 124419 が "otaki"
  "203076": "kitaaiki",
  // ---- 第216巡ここまで ----
  // 第206巡（2026-12-17・§13-224）
  "013978": "rusutsu",
  "015202": "horonobe",
  // ---- 第206巡ここまで ----
  // 第207巡（2026-12-17・§13-225）
  "013986": "kimobetsu",
  // ---- 第207巡ここまで ----
  // 第220巡（2026-12-23・§13-238）
  "465232": "yamato-kagoshima", // ⚠ 神奈川県大和市 142131 が "yamato"・熊本県山都町 434477 が "yamato-kumamoto"
  // ---- 第220巡ここまで ----
  // 第208巡（2026-12-17・§13-226）
  "074021": "kitashiobara",
  "034851": "fudai",
  "113697": "higashichichibu",
  "133078": "hinohara",
  // ---- 第208巡ここまで ----
  // 第214巡（2026-12-23・§13-232）
  "155861": "awashimaura",
  // ---- 第214巡ここまで ----
  // 第184巡（2026-12-10・§13-202）
  "215023": "tomika",
  "294411": "yoshino", // 奈良県吉野町。⚠ 吉野ヶ里町 413275 は "yoshinogari"、吉野川市 362051 は "yoshinogawa"
  "204153": "takagi",
  "045811": "onagawa",
  "313645": "misasa",
  "434281": "takamori-kumamoto", // ⚠ 長野県高森町 204030 が "takamori-nagano"
  // ---- 第184巡ここまで ----
  // 第179巡（2026-12-10・§13-197）
  "014524": "takasu",
  "014842": "haboro",
  "014320": "shintotsukawa",
  "012092": "yubari",
  "053490": "happo",
  "016659": "teshikaga",
  "016462": "honbetsu",
  // ---- 第179巡ここまで ----
  // 第187巡（2026-12-11・§13-205）
  "016497": "urahoro",
  "015440": "tsubetsu",
  "024066": "yokohama-aomori", // ⚠ 神奈川県横浜市 141003 が "yokohama"
  "015814": "atsuma",
  // ---- 第187巡ここまで ----
  // 第181巡（2026-12-10・§13-199）
  "223026": "kawazu",
  "113638": "nagatoro",
  "124222": "mutsuzawa",
  "143839": "manazuru",
  "204161": "toyooka-nagano", // ⚠ 兵庫県豊岡市 282090 が "toyooka"
  "205435": "takayama-nagano", // ⚠ 岐阜県高山市 212032 が "takayama"。群馬県高山村 104281 は未収録
  "124265": "nagara",
  // ---- 第181巡ここまで ----
  // 第174巡（2026-12-10・§13-192）
  "016641": "shibecha",
  // ---- 第174巡ここまで ----
  // 第144巡（2026-12-10・§13-162）
  "012203": "shibetsu", // 北海道士別市。⚠ 標津町 016934 を足すときは "shibetsu-cho"（016926 は中標津町）
  "075213": "miharu",
  "012262": "sunagawa", // ⚠ 上砂川町 014290 とは別団体
  "013030": "tobetsu",
  "015784": "shiraoi",
  "033812": "kanegasaki",
  "024422": "gonohe",
  "024457": "nanbu-aomori", // ⚠ 山梨県南部町 193666・鳥取県南部町 313891 とは別団体
  "033014": "shizukuishi",
  // 第155巡（2026-12-10・§13-173）
  "043419": "marumori",
  "034614": "otsuchi",
  "046060": "minamisanriku",
  "054631": "ugo",
  "035246": "ichinohe", // ⚠ 七戸町 024023 は "shichinohe"
  "044016": "matsushima", // ⚠ 東松島市 042145 は "higashimatsushima"
  // 第132巡（2026-12-03・§13-150）
  "113468": "kawajima", // 埼玉県川島町
  "064289": "shonai", // 山形県庄内町
  "143669": "kaisei",
  "203611": "shimosuwa", // ⚠ 諏訪市 202061 は別
  "012289": "fukagawa", // 北海道深川市
  "012122": "rumoi",
  "074471": "aizumisato",
  "016616": "kushiro-cho", // ⚠ 釧路市 012068 は "kushiro"
  // 第135巡（2026-12-03・§13-153）
  "293423": "heguri",
  "473278": "kitanakagusuku", // ⚠ 中城村 473286 とは別団体
  "015555": "engaru",
  "203823": "tatsunomachi", // ⚠ 兵庫県たつの市 282294 が "tatsuno"
  "083101": "shirosato",
  // 第126巡（2026-12-03・§13-144）
  "422126": "saikai",
  "462241": "isa",
  "402141": "buzen",
  "473286": "nakagusuku", // ⚠ 北中城村 473278 とは別団体
  "442143": "kunisaki",
  "432121": "kamiamakusa",
  "412091": "ureshino",
  "432148": "aso",
  "422100": "iki",
  // 第136巡（2026-12-03・§13-154）
  "113476": "yoshimi",
  "412040": "taku",
  "413411": "kiyama",
  "044041": "shichigahama",
  "054348": "misato-akita", // ⚠ 三郷市 112372 が "misato"・美里町（宮城）が "misato-miyagi"。島根・宮崎の美郷町とは別団体
  "143626": "oi",
  "015431": "bihoro",
  "113425": "ranzan",
  "215210": "mitake",
  // 第123巡（2026-12-03・§13-141）
  "105252": "ora",
  "093645": "nogi",
  "085464": "sakai-ibaraki", // ⚠ 大阪府堺市 271403 が "sakai"・福井県坂井市が "sakai-fukui"
  "094072": "nasu", // ⚠ 那須塩原市 092134 は "nasushiobara"
  "092151": "nasukarasuyama",
  "202126": "omachi", // 長野県大町市（佐賀県大町町 414239 とは別団体）
  "203831": "minowa",
  "163236": "tateyama", // 富山県立山町（千葉県館山市 122050 は "tateyama-chiba"）
  "152099": "kamo",
  "143847": "yugawara",
  // 第121巡（2026-12-03・§13-139）
  "462195": "ichikikushikino",
  "402257": "ukiha",
  "412074": "kashima-saga", // ⚠ 茨城県鹿嶋市 082228 が "kashima"
  "442101": "kitsuki",
  "402265": "miyawaka",
  "406104": "fukuchi",
  "462144": "tarumizu",
  "373249": "shodoshima",
  "404217": "keisen",
  "392090": "tosashimizu",
  "423220": "kawatana",
  "403814": "ashiya-fukuoka", // ⚠ 兵庫県芦屋市 282065 が "ashiya"
  "423238": "hasami",
  "462136": "nishinoomote",
  "423912": "saza",
  "405221": "ooki",
  "464929": "kimotsuki",
  "063827": "kawanishi-yamagata", // ⚠ 兵庫県川西市 282171 が "kawanishi"
  "073687": "minamiaizu",
  "204030": "takamori-nagano", // ⚠ 熊本県高森町 434281 とは別団体
  "204021": "matsukawa-nagano", // ⚠ 北安曇郡松川村 204820 とは別団体
  "205419": "obuse",
  "205907": "iizuna",
  "172057": "suzu",
  "243434": "asahi-mie", // ⚠ 千葉県旭市 122157 が "asahi"。富山県・山形県にも朝日町がある
  "244724": "minamiise",
  "253847": "ryuoh",
  "264075": "kyotamba",
  "473146": "kin",
  "434477": "yamato-kumamoto", // ⚠ 神奈川県大和市 142131 が "yamato"
  "465054": "yakushima",
  "464686": "osaki-kagoshima", // ⚠ 宮城県大崎市 042153 が "osaki"
  "473111": "onna",
  "434426": "kashima-kumamoto", // ⚠ 茨城県鹿嶋市 082228 が "kashima"・佐賀県鹿島市 412074 が "kashima-saga"
  // 第168巡（2026-12-10）
  "434442": "kosa",
  "473065": "nakijin",
  "435015": "nishiki-kumamoto", // ⚠ 山口県の旧錦町（現・岩国市）・鹿児島県錦江町と紛れないよう県名つき
  "433691": "nagomi",
  "414247": "kohoku",
  "434337": "minamiaso",
  "443417": "hiji",
  "413461": "miyaki",
  "422096": "tsushima-nagasaki", // ⚠ 愛知県津島市 232084 が "tsushima"
  "403822": "mizumaki",
  // 第124巡（2026-12-03・§13-142）
  "243248": "toin",
  "213616": "tarui",
  "212156": "yamagata-gifu", // ⚠ 山形市 062014 が "yamagata"
  "303666": "aridagawa",
  "302040": "arida", // ⚠ 佐賀県有田町 414018 が "arita"
  "292087": "gose", // ⚠ 新潟県五泉市 152188 が "gosen"
  "294250": "oji",
  "244422": "meiwa-mie", // ⚠ 群馬県明和町 105228（meiwa-gunma）とは別団体
  "173657": "uchinada",
  "233617": "oguchi",
  // 第129巡（2026-12-03・§13-147）
  "163422": "nyuzen",
  "172049": "wajima",
  "212172": "hida",
  "184233": "echizen-cho", // ⚠ 越前市 182095 が "echizen"
  "214035": "ono-gifu", // ⚠ 福井県大野市 182052 が "ono-fukui"・兵庫県小野市 282189 が "ono-hyogo"
  "182061": "katsuyama",
  "234460": "mihama-aichi", // ⚠ 福井県美浜町 184420（"mihama-fukui"）・和歌山県美浜町 303810（未収録）とは別団体
  "172073": "hakui",
  // 第133巡（2026-12-03・§13-151）
  "213811": "godo", // 岐阜県神戸町（ごうどちょう）。神戸市 281000 は "kobe"
  "163228": "kamiichi",
  "214019": "ibigawa",
  "284432": "fukusaki",
  "212075": "mino", // ⚠ 美濃加茂市 212113 とは別団体・箕面市 272205 は "minoh"
  "283657": "taka",
  "264652": "yosano",
  "304018": "shirahama",
  // 第133巡ここまで
  "362051": "yoshinogawa",
  "332127": "setouchi", // ⚠ 鹿児島県瀬戸内町 465259 は "setouchi-kagoshima"
  "322067": "yasugi",
  "342084": "fuchu-hiroshima", // ⚠ 東京都府中市 132063 が "fuchu-tokyo"・広島県府中町 343021 が "fuchucho"
  "382108": "iyo",
  "322091": "unnan",
  "362069": "awa",
  "382141": "seiyo",
  "332071": "ibara",
  "052078": "yuzawa", // ⚠ 新潟県湯沢町 154610（"yuzawa-niigata"）とは別団体
  "423076": "nagayo",
  "062065": "sagae",
  "282286": "kato",
  "144011": "aikawa",
  "152234": "agano",
  "162078": "kurobe",
  "282219": "tambasasayama",
  "382078": "ozu",
  "402150": "nakama",
  "282138": "nishiwaki",
  "042145": "higashimatsushima",
  "152111": "mitsuke",
  "292117": "katsuragi", // ⚠ 和歌山県かつらぎ町 303411（"katsuragi-cho"）とは別団体
  "082252": "hitachiomiya",
  "152161": "itoigawa",
  "222054": "atami",
  "114081": "yorii",
  "032077": "kuji",
  "143413": "oiso",
  "082333": "namegata",
  "012335": "date-hokkaido", // ⚠ 福島県伊達市 072133 が "date-fukushima"
  "133035": "mizuho-tokyo", // ⚠ 岐阜県瑞穂市 212164 が "mizuho"
  "113263": "moroyama",
  "052116": "katagami",
  "143014": "hayama",
  "212181": "motosu",
  "162060": "namerikawa", // ⚠ 埼玉県滑川町 113417（"namegawa"）とは別団体
  "282278": "shiso",
  "152251": "uonuma",
  "152081": "ojiya",
  "284645": "taishi", // ⚠ 大阪府太子町 273813 とは別団体（大阪府太子町は未収録）
  "273015": "shimamoto",
  "234249": "oharu",
  "283011": "inagawa",
  "352110": "nagato",
  "384011": "masaki", // ⚠ 北海道の松前町 013315（まつまえ）とは別団体
  "382043": "yawatahama",
  "352128": "yanai",
  "262137": "nantan",
  "234419": "agui",
  // ---- 第120巡 ----
  "282081": "aioi",
  "292079": "gojo",
  "292125": "uda",
  "302074": "shingu-wakayama", // ⚠ 福岡県新宮町 403458 が "shingu-fukuoka"
  "372072": "higashikagawa",
  "373419": "miki-kagawa", // ⚠ 兵庫県三木市 282154 が "miki"
  "362077": "mima",
  "342149": "akitakata",
  "332097": "takahashi",
  "332101": "niimi",
  // ---- 第115巡 ----
  "092118": "yaita",
  "093866": "takanezawa",
  "212202": "gero",
  "224243": "yoshida", // 静岡県榛原郡吉田町（富士吉田市 192023 は "fujiyoshida"）
  "202193": "tomi",
  "182052": "ono-fukui", // ⚠ 兵庫県小野市 282189 が "ono-hyogo"
  "152170": "myoko",
  "222232": "omaezaki",
  // ---- 第115巡ここまで ----
  // 第112巡（2026-11-26）
  "283827": "harima",
  "223417": "shimizu-shizuoka", // ⚠ 北海道清水町 016365（"shimizu-hokkaido"）とは別団体
  "212211": "kaizu", // ⚠ 大阪府貝塚市 272086 が "kaizuka"
  "293636": "tawaramoto",
  "202100": "komagane",
  "392103": "shimanto", // ⚠ 高知県四万十町 394122 は "shimanto-cho"
  "262030": "ayabe",
  "332160": "asakuchi",
  "362034": "komatsushima",
  "322059": "oda-shimane", // ⚠ 東京都大田区 131113 が "ota"・群馬県太田市 102059 が "ota-gunma"
  // 第119巡（2026-12-03）
  "082236": "itako",
  "082147": "takahagi",
  "152277": "tainai",
  "162094": "oyabe",
  "182044": "obama",
  "222224": "izu", // ⚠ 伊豆の国市 222259 が "izunokuni"
  "213021": "ginan",
  "213411": "yoro",
  "282251": "asago",
  "182087": "awara",
  // 第134巡（2026-12-03・§13-152）
  "392065": "susaki",
  "405442": "hirokawa-fukuoka", // ⚠ 和歌山県広川町 303623 とは別団体（未収録）
  "403849": "onga",
  "462047": "makurazaki",
  "463922": "satsuma", // ⚠ 薩摩川内市 462152 が "satsumasendai"
  "385069": "ainan",
  "414018": "arita", // ⚠ 和歌山県有田市 302040 が "arida"
  "453820": "kunitomi",
  // 第128巡（2026-12-03・§13-146）
  "103454": "yoshioka",
  "124109": "yokoshibahikari",
  "193844": "showa-yamanashi", // ⚠ 群馬県昭和村 104485・福島県昭和村 074462 とは別団体
  "093424": "mashiko",
  "085219": "yachiyo-ibaraki", // ⚠ 千葉県八千代市 122211 が "yachiyo"
  "123226": "shisui",
  "123293": "sakae-chiba", // ⚠ 長野県栄村 206024 とは別団体
  "202134": "iiyama",
  "113417": "namegawa", // ⚠ 富山県滑川市 162060 が "namerikawa"
  "203211": "karuizawa",
  // 第125巡（2026-12-03）
  "364029": "kitajima",
  "342033": "takehara",
  "392120": "kami-kochi", // ⚠ 兵庫県香美町 285854 とは別団体
  "373877": "ayagawa",
  "332151": "mimasaka",
  "342114": "otake",
  "343072": "kumano-hiroshima", // ⚠ 三重県熊野市 242128 が "kumano"
  // 第130巡（2026-12-03）
  "254258": "aisho",
  "352136": "mine",
  "302058": "gobo",
  "282227": "yabu",
  "322075": "gotsu",
  "293431": "sango", // ⚠ 埼玉県三郷市 112372 が "misato"
  "393860": "ino",
  "253839": "hino-shiga", // ⚠ 東京都日野市 132128 が "hino"・鳥取県日野町 314021 とは別団体
  "083411": "tokaimura", // ⚠ 愛知県東海市 232220 が "tokai"
  "162043": "uozu",
  "406210": "kanda",
  "473294": "nishihara-okinawa", // ⚠ 熊本県西原村 434329 とは別団体
  "402311": "nakagawa-fukuoka", // ⚠ 栃木県那珂川町 094111 とは別団体
  "403491": "kasuya",
  "434035": "ozu-kumamoto", // ⚠ 愛媛県大洲市 382078 が "ozu"
  "462101": "ibusuki",
  "432113": "uto",
  "093611": "mibu",
  // 第122巡（2026-12-03・§13-140）
  "032085": "tono",
  "024121": "oirase",
  "052060": "oga",
  "012211": "nayoro",
  "032131": "ninohe",
  "016438": "makubetsu",
  "052159": "semboku",
  "062090": "nagai",
  "032140": "hachimantai",
  // 第137巡（2026-12-03・§13-155）
  "032107": "rikuzentakata",
  "104493": "minakami",
  "224618": "mori-shizuoka", // ⚠ 北海道森町 013455 とは別団体
  "223441": "oyama-shizuoka", // ⚠ 栃木県小山市 092088 が "oyama"
  "014001": "kutchan",
  "014087": "yoichi",
  "452092": "ebino",
  "434418": "mifune",
  "343692": "kitahiroshima-hiroshima", // 北海道北広島市が kitahiroshima
  "074667": "yabuki",
  "016373": "memuro",
  // 第164巡（2026-12-10・§13-182）
  "043222": "murata", // 宮城県村田町
  "014591": "biei",
  "075221": "ono-fukushima", // ⚠ 兵庫県小野市 282189 が "ono-hyogo"
  "023876": "nakadomari",
  // 第164巡ここまで
  // 第161巡（2026-12-10・§13-179）
  "334235": "hayashima",
  "336661": "misaki-okayama", // ⚠ 大阪府岬町 273660 が "misaki"
  "333468": "wake",
  "336815": "kibichuo",
  // 第161巡ここまで
  // 第145巡（2026-12-10・§13-163）
  "122181": "katsuura", // 千葉県勝浦市（和歌山・徳島の勝浦町とは別団体）
  "133051": "hinode", // 東京都日の出町（大分県日出町 443417 は "hiji"）
  "093459": "haga",
  "203858": "minamiminowa", // 箕輪町 203831 とは別団体
  "083097": "oarai",
  "085642": "tone",
  "234451": "minamichita",
  // 第145巡ここまで
  // 第148巡（2026-12-10・§13-166）
  "442071": "tsukumi",
  "404021": "kurate",
  "406058": "kawasaki-fukuoka", // ⚠ 川崎市 141305 が "kawasaki"。宮城県川崎町 043249 とは別団体
  "452076": "kushima",
  "406473": "chikujo",
  "405035": "tachiarai",
  "413275": "yoshinogari",
  // ---- 第148巡ここまで ----
  // 第171巡（2026-12-10・§13-189）
  "203840": "iijima",
  "154822": "tsunan",
  "154610": "yuzawa-niigata", // ⚠ 秋田県湯沢市 052078 が "yuzawa"
  "215015": "sakahogi",
  "374032": "kotohira",
  "384429": "ikata",
  "345458": "jinsekikogen",
  "203637": "haramura",
  "203882": "miyada",
  // ---- 第171巡ここまで ----
  // 第127巡（2026-12-03・§13-145）
  "045055": "misato-miyagi", // ⚠ 三郷市 112372 が "misato"。埼玉・熊本（misato-kumamoto）の美里町とは別団体
  "012238": "nemuro",
  "016926": "nakashibetsu",
  "052141": "nikaho",
  "063819": "takahata",
  "044458": "kami-miyagi", // ⚠ 香美市 392120 が "kami-kochi"・兵庫県香美町 285854 とは別団体
  "074616": "nishigo",
  "012190": "mombetsu",
  "016101": "shinhidaka",
  // 第114巡
  "343048": "kaita",
  "404471": "chikuzen",
  "093017": "kaminokawa",
  "042064": "shiroishi-miyagi", // ⚠ 佐賀県白石町 414255（"shiroishi-saga"）とは別団体
  "113859": "kamisato",
  "083020": "ibarakimachi", // ⚠ 大阪府茨木市 272116 とは別団体
  "283819": "inami-hyogo", // ⚠ 和歌山県印南町 303909（inami-wakayama）とは別団体
  "012149": "wakkanai",
  "122238": "kamogawa",
  "202061": "suwa",
  "202045": "okaya",
  "172090": "kahoku", // ⚠ 山形県河北町 063215 とは別団体（河北町は未収録）
  "252140": "maibara",
  "234257": "kanie",
  "233625": "fuso",
  "212083": "mizunami",
  "263664": "seika",
  "223255": "kannami",
  "294268": "koryo",
  "022101": "hirakawa", // 第114巡
  "032115": "kamaishi",
  "062138": "nanyo",
  // 第118巡（2026-12-03・§13-136）
  "044211": "taiwa",
  "052132": "kitaakita",
  "062073": "kaminoyama",
  "013374": "nanae",
  "052094": "kazuno",
  "042081": "kakuda",
  "033227": "yahaba",
  "114651": "matsubushi",
  "113433": "ogawa-saitama",
  "143421": "ninomiya",
  "082074": "yuki",
  "082317": "sakuragawa",
  "082295": "inashiki",
  "022071": "misawa",
  "122343": "minamiboso",
  "113247": "miyoshimachi", // ⚠ 愛知県みよし市 232360（miyoshi）・広島県三次市 342092 とは別団体
  "012254": "takikawa",
  "044067": "rifu",
  "342092": "miyoshi-hiroshima", // ⚠ 愛知県みよし市 232360 とは別団体
  "202070": "suzaka",
  "112402": "satte",
  "402117": "chikugo",
  "242101": "kameyama",
  "232271": "takahama", // ⚠ 福井県高浜町 184811 とは別団体
  "122335": "tomisato",
  "472077": "ishigaki",
  "402281": "asakura",
  "262129": "kyotango",
  "172111": "nomi",
  "272329": "hannan",
  "022055": "goshogawara",
  "232319": "tahara",
  "462080": "izumi-kagoshima", // ⚠ 和泉市 272191 が "izumi" なので県名つき
  "072109": "nihonmatsu",
  "242161": "iga",
  "212059": "seki",
  "302066": "tanabe", // ⚠ 京田辺市 262111 は "kyotanabe"
  "262102": "yawata", // ⚠ 近江八幡市 252042 は "omihachiman"
  "122157": "asahi", // ⚠ 尾張旭市 232262 は "owariasahi"
  "202142": "chino",
  "252115": "konan-shiga", // ⚠ 江南市 232173 が "konan" なので県名つき
  "122025": "choshi",
  "302091": "iwade",
  "102113": "annaka",
  "212091": "hashima",
  "272213": "kashiwara",
  "122297": "sodegaura",
  "472123": "tomigusuku",
  "052043": "odate",
  "412031": "tosu",
  "242080": "nabari",
  "012106": "iwamizawa",
  "112313": "okegawa",
  "052124": "daisen", // ⚠ 鳥取県大山町 313866 は "daisen-tottori"
  "022063": "towada",
  "142085": "zushi",
  "272311": "osakasayama",
  "452068": "hyuga",
  "222216": "kosai",
  "112071": "chichibu",
  "012351": "ishikari",
  "352071": "kudamatsu",
  "472115": "okinawa", // ⚠ 沖縄県 470007 は "ken" スラグなので衝突しない（富山市・佐賀市と同じ規則）
  "232076": "toyokawa", "352039": "yamaguchi", "222038": "numazu", "272191": "izumi",
  // 政令指定都市（2026-07-15）
  "141003": "yokohama", "231002": "nagoya", "011002": "sapporo",
  "401307": "fukuoka", "141305": "kawasaki", "271004": "osaka",
  "111007": "saitama",
  "341002": "hiroshima",
  "281000": "kobe",
  "263036": "oyamazaki",
  // 第158巡（2026-12-10）
  "113484": "hatoyama",
  "113832": "kamikawa-saitama", // ⚠ 北海道上川町と読みが同じ
  "113816": "misato-saitama", // ⚠ 三郷市 112372 が "misato"
  "113492": "tokigawa",
  "143634": "matsuda",
  "153613": "tagami",
  "163431": "asahi-toyama", // ⚠ 旭市 122157 が "asahi"
  "173860": "hodatsushimizu",
  // 第151巡（2026-12-10）
  "084425": "miho", "203629": "fujimi-nagano", "153079": "seiro", "094111": "nakagawa-tochigi",
  "123471": "tako", "205214": "sakaki", "105210": "itakura", "124036": "kujukuri",
  "394122": "shimanto-cho", // ⚠ 四万十市 392103 が "shimanto"
  "313718": "kotoura",
  "313700": "yurihama",
  "242128": "kumano", // ⚠ 広島県熊野町 343072 は "kumano-hiroshima"
  "384224": "uchiko",
  "392031": "aki", // ⚠ 広島県の安芸高田市 342149 は "akitakata"
  "244619": "tamaki",
  "313866": "daisen-tottori", // ⚠ 大仙市 052124 が "daisen"
  "261009": "kyoto",
  "401005": "kitakyushu",
  "121002": "chiba",
  "041009": "sendai",
  "271403": "sakai",
  "151009": "niigata",
  "221309": "hamamatsu",
  "141500": "sagamihara",
  "431001": "kumamoto",
  "331007": "okayama",
  "221007": "shizuoka",
  // 東京特別区（2026-07-16）
  "131016": "chiyoda",
  "131024": "chuo",
  "131083": "koto",
  "131105": "meguro",
  "131113": "ota",
  "131130": "shibuya",
  "131164": "toshima",
  "131229": "katsushika",
  "131148": "nakano",
  "131237": "edogawa",
  "131156": "suginami",
  "131059": "bunkyo",
  "131041": "shinjuku",
  "131067": "taito",
  "131032": "minato",
  "131172": "kita",
  "131211": "adachi",
  "131075": "sumida",
  "131202": "nerima",
  "131181": "arakawa",
  "131199": "itabashi",
  "131121": "setagaya",
  "131091": "shinagawa",
  "130001": "ken",
  "190004": "ken",
  // 都道府県エンティティ（2026-07-25）。⚠ 県庁所在市と取り違えない —
  // 埼玉県 110001 / さいたま市 111007、千葉県 120006 / 千葉市 121002 は別団体で
  // スラグも `/saitama/ken` と `/saitama/saitama` に分かれる。
  "110001": "ken",
  "120006": "ken",
  "140007": "ken",
  "270008": "ken",
  // 2026-07-25 第2弾。⚠ 北海道 010006 ≠ 札幌市 011002 / 広島県 340006 ≠ 広島市 341002 /
  //    福岡県 400009 ≠ 福岡市 401307 ≠ 北九州市 401005
  "010006": "ken",
  "340006": "ken",
  "400009": "ken",
  // 2026-07-25 第3弾。⚠ 宮城県 040002 ≠ 仙台市 041009 / 新潟県 150002 ≠ 新潟市 151009 /
  //    熊本県 430005 ≠ 熊本市 431001
  "040002": "ken",
  "150002": "ken",
  "430005": "ken",
  // 2026-07-25 第4弾。⚠ 京都府 260002 ≠ 京都市 261009 / 岡山県 330001 ≠ 岡山市 331007
  "260002": "ken",
  "330001": "ken",
  // 2026-07-25 第5弾。⚠ 栃木県 090000 ≠ 宇都宮市 092011 / 岐阜県 210005 ≠ 岐阜市 212016 /
  //    長野県 200000 ≠ 長野市 202011 / 山口県 350001 ≠ 山口市 352039
  "080004": "ken",
  "090000": "ken",
  "200000": "ken",
  "210005": "ken",
  "350001": "ken",
  // 2026-07-26 第6弾。⚠ 群馬県 100005 ≠ 前橋市 102016 / 福島県 070009 ≠ 福島市 072010 /
  //    三重県 240001 ≠ 津市 242012 / 鹿児島県 460001 ≠ 鹿児島市 462012
  "070009": "ken",
  "100005": "ken",
  "240001": "ken",
  "460001": "ken",
  // 2026-07-26 第7弾。⚠ 愛知県 230006 ≠ 名古屋市 231002
  "230006": "ken",
  "220001": "ken", // ⚠ 静岡県 220001 ≠ 静岡市 221007 ≠ 浜松市 221309
  // 2026-07-27 第8弾。⚠ 滋賀県 250007 ≠ 大津市 252018 / 奈良県 290009 ≠ 奈良市 292010 /
  //    愛媛県 380008 ≠ 松山市 382019 / 長崎県 420000 ≠ 長崎市 422011 / 青森県 020001 ≠ 青森市 022012
  "020001": "ken",
  "250007": "ken",
  "290009": "ken",
  "380008": "ken",
  "420000": "ken",
  // 2026-07-27 第9弾。⚠ 岩手県 030007 ≠ 盛岡市 032018 / 石川県 170003 ≠ 金沢市 172014 /
  //    大分県 440001 ≠ 大分市 442011 / 宮崎県 450006 ≠ 宮崎市 452017
  "030007": "ken",
  "170003": "ken",
  "440001": "ken",
  "450006": "ken",
  // 2026-07-27 第10弾。⚠ 富山県 160008 ≠ 富山市 162019 / 香川県 370002 ≠ 高松市 372013 /
  //    秋田県 050008 ≠ 秋田市 052019 / 和歌山県 300004 ≠ 和歌山市 302015 / 佐賀県 410004 ≠ 佐賀市 412015
  "050008": "ken",
  "160008": "ken",
  "300004": "ken",
  "370002": "ken",
  "410004": "ken",
  // 2026-07-30 第11弾（47都道府県の一巡）。⚠ 福井県 180009 ≠ 福井市 182010 /
  //    徳島県 360007 ≠ 徳島市 362018 / 高知県 390003 ≠ 高知市 392014 /
  //    島根県 320005 ≠ 松江市 322016 / 鳥取県 310000 ≠ 鳥取市 312011
  "180009": "ken",
  "310000": "ken",
  "320005": "ken",
  "360007": "ken",
  "390003": "ken",
  // 第146巡（2026-12-10・docs/data-sources.md §13-164）
  "242110": "toba",
  "242098": "owase",
  "273414": "tadaoka",
  "262056": "miyazu",
  "243442": "kawagoe-cho", // ⚠ 埼玉県川越市 112011 が "kawagoe"
  "304042": "kamitonda",
  "285854": "kami-hyogo", // ⚠ 香美市 392120 が "kami-kochi"・加美町 044458 が "kami-miyagi"
  "303411": "katsuragi-cho", // ⚠ 奈良県葛城市 292117 が "katsuragi"
  // 第180巡（2026-12-10・docs/data-sources.md §13-198）
  "063649": "mamurogawa",
  "064033": "iide",
  "103829": "shimonita",
  // 第189巡（2026-12-11・docs/data-sources.md §13-207）
  "063231": "asahi-yamagata", // ⚠ 旭市 122157 が "asahi"・三重 "asahi-mie"・富山 "asahi-toyama"
  "063223": "nishikawa",
  "075035": "hirata",
  "075469": "futaba",
  "063614": "kaneyama-yamagata", // ⚠ 福島県金山町 074454 とは別
  // 第190巡（2026-12-11・docs/data-sources.md §13-208）
  "133086": "okutama",
  "104248": "naganohara",
  "073628": "shimogo",
  // 第188巡（2026-12-11・docs/data-sources.md §13-206）
  "023078": "sotogahama",
  "033669": "nishiwaga",
  "034410": "sumita",
  // ---- 第188巡ここまで ----
  // 第218巡（2026-12-23・docs/data-sources.md §13-236）
  "294446": "kurotaki",
  "336432": "nishiawakura",
  // 第210巡（2026-12-17・docs/data-sources.md §13-228）
  "264636": "ine",
  "314030": "kofu-tottori", // ⚠ "kofu" は甲府市
  "263672": "minamiyamashiro",
  "393037": "tano",
  // ---- 第210巡ここまで ----
  // 第217巡（2026-12-23・docs/data-sources.md §13-235）
  "235636": "toyone",
  "216046": "shirakawa-mura", // ⚠ 加茂郡白川町 215066 が "shirakawa-gifu"
  "293865": "mitsue",
  // ---- 第217巡ここまで ----
  // 第215巡（2026-12-23・docs/data-sources.md §13-233）
  "133621": "toshimamura", // ⚠ "toshima" は豊島区
  "204137": "tenryu",
  "204145": "yasuoka",
  // ---- 第215巡ここまで ----
  // 第213巡（2026-12-23・docs/data-sources.md §13-231）
  "014702": "otoineppu",
  // ---- 第213巡ここまで ----
};

interface KnownMuni { code: string; name: string; pref: string; slug: string; }
const KNOWN_MUNIS: KnownMuni[] = (() => {
  const list: KnownMuni[] = [{ code: "192015", name: "甲府市", pref: "山梨県", slug: "kofu" }];
  for (const c of BUDGET_MUNIS) {
    const b = MUNI_BUDGET_INDEX[c];
    if (b && MUNI_SLUGS[c]) list.push({ code: c, name: b.muniName, pref: b.prefName, slug: MUNI_SLUGS[c]! });
  }
  return list;
})();

const PREF_NAMES = new Set(Object.keys(PREF_CODES));
const APP_SLUGS = new Set(["drill", "compare", "themes", "execution", "similar", "sources"]);
// 自治体スコープを持たない全体ページ（/sources /coverage /roadmap）
const GLOBAL_SLUGS = new Set(["sources", "coverage", "roadmap"]);

/** 自治体の URL セグメント（収録済み＝ローマ字スラグ、それ以外＝団体コード） */
function muniSegment(code: string | undefined, muni: string | null): string | null {
  if (code && MUNI_SLUGS[code]) return MUNI_SLUGS[code]!;
  if (code) return code; // decision 自治体は団体コード
  return muni; // コード未解決時は名前（decision 冷リンクの一時状態。通常は起きない）
}

/**
 * 県名 + 自治体名 → 団体コード（収録済み＝full/budget のみ）。無ければ undefined。
 * **県内でしか引かない**ので、コードを渡す原則（同名の府中市が東京と広島にある等）は崩れない。
 * 地図の政令市はここで解決する — 地図データには区の図形しか無く市のコードが取れないため。
 */
export function codeByPrefAndName(prefName: string | null, muniName: string | null): string | undefined {
  if (!prefName || !muniName) return undefined;
  return KNOWN_MUNIS.find((k) => k.pref === prefName && k.name === muniName)?.code;
}

/** pref 名 + muni セグメント → 収録済み自治体（full/budget）。無ければ null */
function knownByMuniSegment(prefName: string | null, seg: string): KnownMuni | undefined {
  if (!prefName) return undefined;
  return KNOWN_MUNIS.find((k) => k.pref === prefName && k.slug === seg);
}

const first = (v: string | string[] | undefined): string | undefined =>
  Array.isArray(v) ? v[0] : v;

/** state → パス（+クエリ）。先頭 / つき。 */
export function stateToPath(t: RouteState): string {
  const seg: string[] = [];
  const q = new URLSearchParams();
  const prefSlug = t.pref ? PREF_ROMAJI[t.pref] : undefined;
  if (t.screen === "top") {
    // ルート
  } else if (t.screen === "muni") {
    if (prefSlug) seg.push(prefSlug);
  } else if (t.screen === "coverage" || t.screen === "roadmap") {
    seg.push(t.screen); // 常に全体ページ（自治体スコープを持たない）
  } else if (t.screen === "sources" && !t.muni) {
    seg.push("sources");
  } else {
    // 自治体スコープの画面（dash はスラグ無し）
    if (prefSlug) seg.push(prefSlug);
    const ms = muniSegment(t.muniCode, t.muni);
    if (ms) seg.push(ms);
    if (t.screen !== "dash") seg.push(t.screen);
  }
  if (t.budgetFy) q.set("fy", t.budgetFy);
  if (t.screen === "dash" && t.reportNo) q.set("rno", t.reportNo);
  if (t.screen === "drill") {
    if (t.drillSide && t.drillSide !== "exp") q.set("side", t.drillSide);
    if (t.drillPath.length) q.set("path", t.drillPath.join("/"));
  }
  if (t.screen === "themes" && t.theme) q.set("theme", t.theme);
  if (t.screen === "execution") {
    if (t.execFy) q.set("efy", t.execFy);
    if (t.execSide && t.execSide !== "exp") q.set("eside", t.execSide);
  }
  if (t.screen === "compare" && t.compSide && t.compSide !== "exp") q.set("cside", t.compSide);
  if (t.screen === "similar") {
    // 比較軸と比較相手（団体コード）。共有すると同じ比較表が開く
    if (t.simAxis && t.simAxis !== "pop") q.set("axis", t.simAxis);
    if (t.simVs?.length) q.set("vs", t.simVs.join(","));
  }
  if (t.unit === "per") q.set("unit", "per");
  // ドリルパス（日本語）はクエリなので encodeURIComponent される。パスセグメントは ASCII。
  const path = "/" + seg.map(encodeURIComponent).join("/");
  const qs = q.toString();
  return qs ? `${path}?${qs}` : path;
}

/** パスセグメント + クエリ → state。未知パスは top に丸める。 */
export function pathToState(
  rawSegments: string[],
  query: Record<string, string | string[] | undefined> = {},
): RouteState {
  const segments = rawSegments
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .filter(Boolean);
  const g = (k: string) => first(query[k]);

  let screen = "top";
  let pref: string | null = null;
  let muni: string | null = null;
  let muniCode: string | undefined;

  if (segments.length === 0) {
    screen = "top";
  } else if (segments.length === 1 && GLOBAL_SLUGS.has(segments[0]!)) {
    screen = segments[0]!;
  } else if (PREF_BY_SLUG[segments[0]!]) {
    pref = PREF_BY_SLUG[segments[0]!]!;
    if (segments.length === 1) {
      screen = "muni";
    } else {
      const seg1 = segments[1]!;
      const known = knownByMuniSegment(pref, seg1);
      if (known) {
        muni = known.name;
        muniCode = known.code;
      } else if (/^\d{6}$/.test(seg1)) {
        // decision 自治体は団体コード。名前は県シャード取得後に解決する
        muniCode = seg1;
      } else {
        // 未知の自治体セグメント → 市区町村選択に丸める
        screen = "muni";
      }
      if (muni !== null || muniCode) {
        const slug = segments[2];
        screen = slug && APP_SLUGS.has(slug) ? slug : "dash";
      }
    }
  } else if (PREF_NAMES.has(segments[0]!)) {
    // 後方互換: 旧・日本語パス（/山梨県/甲府市…）も受ける
    pref = segments[0]!;
    if (segments.length === 1) {
      screen = "muni";
    } else {
      muni = segments[1]!;
      const k = KNOWN_MUNIS.find((x) => x.pref === pref && x.name === muni);
      muniCode = k?.code;
      const slug = segments[2];
      screen = slug && APP_SLUGS.has(slug) ? slug : "dash";
    }
  } else {
    screen = "top"; // 未知のパス
  }

  return {
    screen,
    pref,
    muni,
    muniCode,
    budgetFy: g("fy") ?? undefined,
    reportNo: g("rno") ?? undefined,
    drillSide: g("side") ?? "exp",
    drillPath: g("path")?.split("/").filter(Boolean) ?? [],
    theme: g("theme") ?? null,
    execFy: g("efy") ?? undefined,
    execSide: g("eside") ?? "exp",
    compSide: g("cside") ?? "exp",
    simAxis: g("axis") ?? undefined,
    // 団体コード（6桁）以外は捨てる。未指定なら軸のサジェストが既定で載る
    simVs: g("vs")?.split(",").filter((c) => /^\d{6}$/.test(c)) ?? undefined,
    unit: g("unit") === "per" ? "per" : "total",
  };
}

/** location.pathname / location.search から state を作る（popstate 用） */
export function locationToState(pathname: string, search: string): RouteState {
  const segments = pathname.split("/").filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(search));
  return pathToState(segments, query);
}

const SCREEN_LABELS: Record<string, string> = {
  muni: "市区町村を選ぶ",
  dash: "予算ダッシュボード",
  drill: "款・項・目・節",
  compare: "前年比較",
  themes: "政策テーマ",
  execution: "予算執行状況",
  similar: "類似自治体との比較",
  sources: "データ出典・更新日",
  coverage: "データ整備状況",
  roadmap: "進捗と計画",
};

/** 共有時のページタイトル（link preview 用） */
export function pageTitle(t: RouteState): string {
  const base = "予算トレース";
  if (t.screen === "top") return `${base} — 地方自治体の予算執行可視化`;
  const label = SCREEN_LABELS[t.screen] ?? "";
  if (t.screen === "muni" && t.pref) return `${t.pref}の市区町村 — ${base}`;
  if (t.muni) {
    // decision 自治体（ローマ字スラグを持たない＝総務省決算ベース）のダッシュボードは
    // 画面見出しと同じ「決算」。予算収録済み（full/budget）は「予算」
    const isDecision = !!t.muniCode && !MUNI_SLUGS[t.muniCode];
    const sub = t.screen === "dash" ? (isDecision ? "決算" : "予算") : label;
    return `${t.muni}の${sub} — ${base}`;
  }
  return label ? `${label} — ${base}` : base;
}
