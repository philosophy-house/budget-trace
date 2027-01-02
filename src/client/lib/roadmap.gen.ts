// このファイルは自動生成です。手で編集しないこと。
// 再生成: bun run pipeline:derive（pipeline/derive-app-data.ts）
// 進捗（progress）は coverage.json と同じ実データから算出する。**手書きの数字は1つも無い。**
// 計画（plan）は pipeline/registry/roadmap.ts の内容をそのまま載せる（唯一の手書き）。

export interface RoadmapItem {
  title: string;
  status: "now" | "next" | "later";
  why: string;
  needs: string;
  ref?: string;
}

export const ROADMAP_PROGRESS = {
  "fullCount": 1,
  "budgetCount": 1371,
  "councilCount": 749,
  "councilNoFactionCount": 157,
  "latestFetchedAt": "2027-01-02",
  "muniCount": 1741,
  "prefCount": 47,
  "sourceCount": 9041,
  "fileCount": 12557,
  "archivedCount": 7548,
  "licenseOpen": 167,
  "licensePermission": 8776,
  "licenseUnverified": 98,
  "kessanRange": "R2〜R6（5年度）",
  "kofuBudgetRange": "R2〜R8（7年度）",
  "kofuBudgetYears": 7,
  "budgetDepth": [
    {
      "name": "新宿区",
      "code": "131041",
      "years": 26,
      "range": "H13〜R8（26年度）"
    },
    {
      "name": "日野市",
      "code": "132128",
      "years": 23,
      "range": "H16〜R8（23年度）"
    },
    {
      "name": "文京区",
      "code": "131059",
      "years": 22,
      "range": "H16〜R8（22年度）"
    },
    {
      "name": "墨田区",
      "code": "131075",
      "years": 22,
      "range": "H17〜R8（22年度）"
    },
    {
      "name": "大田区",
      "code": "131113",
      "years": 19,
      "range": "H20〜R8（19年度）"
    },
    {
      "name": "いわき市",
      "code": "072044",
      "years": 18,
      "range": "H20〜R8（18年度）"
    },
    {
      "name": "成田市",
      "code": "122114",
      "years": 18,
      "range": "H20〜R8（18年度）"
    },
    {
      "name": "佐倉市",
      "code": "122122",
      "years": 18,
      "range": "H19〜R8（18年度）"
    },
    {
      "name": "市原市",
      "code": "122190",
      "years": 18,
      "range": "H21〜R8（18年度）"
    },
    {
      "name": "流山市",
      "code": "122203",
      "years": 18,
      "range": "H20〜R8（18年度）"
    },
    {
      "name": "八千代市",
      "code": "122211",
      "years": 18,
      "range": "H18〜R8（18年度）"
    },
    {
      "name": "港区",
      "code": "131032",
      "years": 18,
      "range": "H19〜R8（18年度）"
    },
    {
      "name": "世田谷区",
      "code": "131121",
      "years": 18,
      "range": "H21〜R8（18年度）"
    },
    {
      "name": "武蔵野市",
      "code": "132039",
      "years": 18,
      "range": "H21〜R8（18年度）"
    },
    {
      "name": "箕面市",
      "code": "272205",
      "years": 18,
      "range": "H21〜R8（18年度）"
    },
    {
      "name": "下関市",
      "code": "352012",
      "years": 18,
      "range": "H21〜R8（18年度）"
    },
    {
      "name": "高松市",
      "code": "372013",
      "years": 18,
      "range": "H21〜R8（18年度）"
    },
    {
      "name": "函館市",
      "code": "012025",
      "years": 17,
      "range": "H20〜R8（17年度）"
    },
    {
      "name": "府中市",
      "code": "132063",
      "years": 17,
      "range": "H22〜R8（17年度）"
    },
    {
      "name": "米子市",
      "code": "312029",
      "years": 17,
      "range": "H22〜R8（17年度）"
    },
    {
      "name": "熊谷市",
      "code": "112020",
      "years": 16,
      "range": "H23〜R8（16年度）"
    },
    {
      "name": "練馬区",
      "code": "131202",
      "years": 16,
      "range": "H23〜R8（16年度）"
    },
    {
      "name": "茅ヶ崎市",
      "code": "142077",
      "years": 16,
      "range": "H21〜R8（16年度）"
    },
    {
      "name": "石巻市",
      "code": "042021",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "日立市",
      "code": "082023",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "越谷市",
      "code": "112224",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "三郷市",
      "code": "112372",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "西東京市",
      "code": "132292",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "大垣市",
      "code": "212024",
      "years": 15,
      "range": "H23〜R8（15年度）"
    },
    {
      "name": "松江市",
      "code": "322016",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "徳島市",
      "code": "362018",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "諫早市",
      "code": "422045",
      "years": 15,
      "range": "H24〜R8（15年度）"
    },
    {
      "name": "盛岡市",
      "code": "032018",
      "years": 14,
      "range": "H25〜R8（14年度）"
    },
    {
      "name": "つくば市",
      "code": "082201",
      "years": 14,
      "range": "H25〜R8（14年度）"
    },
    {
      "name": "伊勢崎市",
      "code": "102041",
      "years": 14,
      "range": "H23〜R8（14年度）"
    },
    {
      "name": "久喜市",
      "code": "112321",
      "years": 14,
      "range": "H25〜R8（14年度）"
    },
    {
      "name": "北区",
      "code": "131172",
      "years": 14,
      "range": "H24〜R8（14年度）"
    },
    {
      "name": "長野市",
      "code": "202011",
      "years": 14,
      "range": "H25〜R8（14年度）"
    },
    {
      "name": "富士宮市",
      "code": "222071",
      "years": 14,
      "range": "H25〜R8（14年度）"
    },
    {
      "name": "尼崎市",
      "code": "282022",
      "years": 14,
      "range": "H25〜R8（14年度）"
    },
    {
      "name": "尾道市",
      "code": "342050",
      "years": 14,
      "range": "H24〜R8（14年度）"
    },
    {
      "name": "高崎市",
      "code": "102024",
      "years": 13,
      "range": "H21〜R8（13年度）"
    },
    {
      "name": "狭山市",
      "code": "112151",
      "years": 13,
      "range": "H26〜R8（13年度）"
    },
    {
      "name": "入間市",
      "code": "112259",
      "years": 13,
      "range": "H26〜R8（13年度）"
    },
    {
      "name": "三鷹市",
      "code": "132047",
      "years": 13,
      "range": "H26〜R8（13年度）"
    },
    {
      "name": "磐田市",
      "code": "222119",
      "years": 13,
      "range": "H26〜R8（13年度）"
    },
    {
      "name": "松阪市",
      "code": "242047",
      "years": 13,
      "range": "H24〜R8（13年度）"
    },
    {
      "name": "草津市",
      "code": "252069",
      "years": 13,
      "range": "H25〜R8（13年度）"
    },
    {
      "name": "苫小牧市",
      "code": "012131",
      "years": 12,
      "range": "H25〜R8（12年度）"
    },
    {
      "name": "土浦市",
      "code": "082031",
      "years": 12,
      "range": "H27〜R8（12年度）"
    },
    {
      "name": "朝霞市",
      "code": "112275",
      "years": 12,
      "range": "H26〜R8（12年度）"
    },
    {
      "name": "習志野市",
      "code": "122165",
      "years": 12,
      "range": "H27〜R8（12年度）"
    },
    {
      "name": "台東区",
      "code": "131067",
      "years": 12,
      "range": "H27〜R8（12年度）"
    },
    {
      "name": "江戸川区",
      "code": "131237",
      "years": 12,
      "range": "H27〜R8（12年度）"
    },
    {
      "name": "富山市",
      "code": "162019",
      "years": 12,
      "range": "H27〜R8（12年度）"
    },
    {
      "name": "宝塚市",
      "code": "282146",
      "years": 12,
      "range": "H17〜R8（12年度）"
    },
    {
      "name": "福島市",
      "code": "072010",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "戸田市",
      "code": "112241",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "松戸市",
      "code": "122076",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "江東区",
      "code": "131083",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "葛飾区",
      "code": "131229",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "立川市",
      "code": "132021",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "厚木市",
      "code": "142123",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "大和市",
      "code": "142131",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "岡崎市",
      "code": "232025",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "稲沢市",
      "code": "232203",
      "years": 11,
      "range": "H25〜R8（11年度）"
    },
    {
      "name": "桑名市",
      "code": "242055",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "吹田市",
      "code": "272051",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "守口市",
      "code": "272094",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "奈良市",
      "code": "292010",
      "years": 11,
      "range": "H28〜R8（11年度）"
    },
    {
      "name": "宇都宮市",
      "code": "092011",
      "years": 10,
      "range": "H28〜R8（10年度）"
    },
    {
      "name": "足利市",
      "code": "092029",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "前橋市",
      "code": "102016",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "新座市",
      "code": "112305",
      "years": 10,
      "range": "H25〜R8（10年度）"
    },
    {
      "name": "木更津市",
      "code": "122068",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "東京都",
      "code": "130001",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "中央区",
      "code": "131024",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "上越市",
      "code": "152226",
      "years": 10,
      "range": "H27〜R8（10年度）"
    },
    {
      "name": "高岡市",
      "code": "162027",
      "years": 10,
      "range": "H28〜R8（10年度）"
    },
    {
      "name": "富士市",
      "code": "222101",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "西尾市",
      "code": "232131",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "小牧市",
      "code": "232190",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "岸和田市",
      "code": "272027",
      "years": 10,
      "range": "H26〜R8（10年度）"
    },
    {
      "name": "西宮市",
      "code": "282049",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "周南市",
      "code": "352152",
      "years": 10,
      "range": "H25〜R8（10年度）"
    },
    {
      "name": "佐世保市",
      "code": "422029",
      "years": 10,
      "range": "H19〜R8（10年度）"
    },
    {
      "name": "大分市",
      "code": "442011",
      "years": 10,
      "range": "H29〜R8（10年度）"
    },
    {
      "name": "釧路市",
      "code": "012068",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "帯広市",
      "code": "012076",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "栃木市",
      "code": "092037",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "小山市",
      "code": "092088",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "太田市",
      "code": "102059",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "鴻巣市",
      "code": "112178",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "野田市",
      "code": "122084",
      "years": 9,
      "range": "H29〜R8（9年度）"
    },
    {
      "name": "豊島区",
      "code": "131164",
      "years": 9,
      "range": "H29〜R8（9年度）"
    },
    {
      "name": "松本市",
      "code": "202029",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "刈谷市",
      "code": "232106",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "鈴鹿市",
      "code": "242071",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "伊丹市",
      "code": "282073",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "出雲市",
      "code": "322032",
      "years": 9,
      "range": "H18〜R8（9年度）"
    },
    {
      "name": "福山市",
      "code": "342076",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "久留米市",
      "code": "402036",
      "years": 9,
      "range": "H30〜R8（9年度）"
    },
    {
      "name": "旭川市",
      "code": "012041",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "大崎市",
      "code": "042153",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "秋田市",
      "code": "052019",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "那須塩原市",
      "code": "092134",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "船橋市",
      "code": "122041",
      "years": 8,
      "range": "R1〜R8（8年度）"
    },
    {
      "name": "我孫子市",
      "code": "122220",
      "years": 8,
      "range": "H30〜R8（8年度）"
    },
    {
      "name": "調布市",
      "code": "132080",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "東久留米市",
      "code": "132225",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "横須賀市",
      "code": "142018",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "各務原市",
      "code": "212130",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "焼津市",
      "code": "222127",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "半田市",
      "code": "232050",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "豊中市",
      "code": "272035",
      "years": 8,
      "range": "H30〜R8（8年度）"
    },
    {
      "name": "川西市",
      "code": "282171",
      "years": 8,
      "range": "H28〜R8（8年度）"
    },
    {
      "name": "生駒市",
      "code": "292095",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "岩国市",
      "code": "352080",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "松山市",
      "code": "382019",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "八代市",
      "code": "432024",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "鹿児島市",
      "code": "462012",
      "years": 8,
      "range": "H31〜R8（8年度）"
    },
    {
      "name": "札幌市",
      "code": "011002",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小樽市",
      "code": "012033",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "夕張市",
      "code": "012092",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "岩見沢市",
      "code": "012106",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "網走市",
      "code": "012114",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "留萌市",
      "code": "012122",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "稚内市",
      "code": "012149",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "名寄市",
      "code": "012211",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "根室市",
      "code": "012238",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "千歳市",
      "code": "012246",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "滝川市",
      "code": "012254",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "砂川市",
      "code": "012262",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "深川市",
      "code": "012289",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "登別市",
      "code": "012301",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "恵庭市",
      "code": "012319",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "北広島市",
      "code": "012343",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "石狩市",
      "code": "012351",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "当別町",
      "code": "013030",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "福島町",
      "code": "013323",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "知内町",
      "code": "013331",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "森町",
      "code": "013455",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "厚沢部町",
      "code": "013633",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "黒松内町",
      "code": "013935",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "留寿都村",
      "code": "013978",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "喜茂別町",
      "code": "013986",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "倶知安町",
      "code": "014001",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南幌町",
      "code": "014231",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "栗山町",
      "code": "014290",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "新十津川町",
      "code": "014320",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鷹栖町",
      "code": "014524",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "剣淵町",
      "code": "014656",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "羽幌町",
      "code": "014842",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "幌延町",
      "code": "015202",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "津別町",
      "code": "015440",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "斜里町",
      "code": "015458",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "置戸町",
      "code": "015504",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "遠軽町",
      "code": "015555",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "清水町",
      "code": "016365",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "芽室町",
      "code": "016373",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "更別村",
      "code": "016390",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "池田町",
      "code": "016446",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "浦幌町",
      "code": "016497",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "浜中町",
      "code": "016632",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "弟子屈町",
      "code": "016659",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "黒石市",
      "code": "022047",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "五所川原市",
      "code": "022055",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "十和田市",
      "code": "022063",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "むつ市",
      "code": "022080",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "平川市",
      "code": "022101",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "七戸町",
      "code": "024023",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "おいらせ町",
      "code": "024121",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宮古市",
      "code": "032026",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大船渡市",
      "code": "032034",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "久慈市",
      "code": "032077",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "遠野市",
      "code": "032085",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "一関市",
      "code": "032093",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "陸前高田市",
      "code": "032107",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "釜石市",
      "code": "032115",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "二戸市",
      "code": "032131",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "奥州市",
      "code": "032158",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大槌町",
      "code": "034614",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "田野畑村",
      "code": "034843",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "野田村",
      "code": "035033",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "一戸町",
      "code": "035246",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "塩竈市",
      "code": "042030",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "白石市",
      "code": "042064",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "角田市",
      "code": "042081",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "多賀城市",
      "code": "042099",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "登米市",
      "code": "042129",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東松島市",
      "code": "042145",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "村田町",
      "code": "043222",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "亘理町",
      "code": "043613",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "能代市",
      "code": "052027",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "横手市",
      "code": "052035",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大館市",
      "code": "052043",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "男鹿市",
      "code": "052060",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "湯沢市",
      "code": "052078",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鹿角市",
      "code": "052094",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "由利本荘市",
      "code": "052108",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大仙市",
      "code": "052124",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "美郷町",
      "code": "054348",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "羽後町",
      "code": "054631",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鶴岡市",
      "code": "062031",
      "years": 7,
      "range": "H31〜R8（7年度）"
    },
    {
      "name": "新庄市",
      "code": "062057",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "朝日町",
      "code": "063231",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大江町",
      "code": "063240",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "真室川町",
      "code": "063649",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "飯豊町",
      "code": "064033",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "会津若松市",
      "code": "072028",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "郡山市",
      "code": "072036",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "須賀川市",
      "code": "072079",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "喜多方市",
      "code": "072087",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "田村市",
      "code": "072117",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南相馬市",
      "code": "072125",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "川俣町",
      "code": "073083",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "下郷町",
      "code": "073628",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "只見町",
      "code": "073679",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南会津町",
      "code": "073687",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "矢吹町",
      "code": "074667",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "石川町",
      "code": "075019",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三春町",
      "code": "075213",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "浪江町",
      "code": "075477",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "下妻市",
      "code": "082104",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "常陸太田市",
      "code": "082121",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "北茨城市",
      "code": "082155",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "笠間市",
      "code": "082163",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "取手市",
      "code": "082171",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "ひたちなか市",
      "code": "082210",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鹿嶋市",
      "code": "082228",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "守谷市",
      "code": "082244",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "常陸大宮市",
      "code": "082252",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "那珂市",
      "code": "082261",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "坂東市",
      "code": "082287",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "稲敷市",
      "code": "082295",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "かすみがうら市",
      "code": "082309",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "行方市",
      "code": "082333",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鉾田市",
      "code": "082341",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小美玉市",
      "code": "082368",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "城里町",
      "code": "083101",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "美浦村",
      "code": "084425",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "阿見町",
      "code": "084433",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "五霞町",
      "code": "085421",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "佐野市",
      "code": "092045",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鹿沼市",
      "code": "092053",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "日光市",
      "code": "092061",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "真岡市",
      "code": "092096",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大田原市",
      "code": "092100",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "那須烏山市",
      "code": "092151",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "下野市",
      "code": "092169",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "茂木町",
      "code": "093432",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "市貝町",
      "code": "093441",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "芳賀町",
      "code": "093459",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "高根沢町",
      "code": "093866",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "那須町",
      "code": "094072",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "桐生市",
      "code": "102032",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "沼田市",
      "code": "102067",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "館林市",
      "code": "102075",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "藤岡市",
      "code": "102091",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "吉岡町",
      "code": "103454",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中之条町",
      "code": "104213",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長野原町",
      "code": "104248",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "片品村",
      "code": "104434",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "川越市",
      "code": "112011",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "行田市",
      "code": "112062",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "秩父市",
      "code": "112071",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "加須市",
      "code": "112101",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "本庄市",
      "code": "112119",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "上尾市",
      "code": "112194",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "蕨市",
      "code": "112232",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "志木市",
      "code": "112283",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "桶川市",
      "code": "112313",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "八潮市",
      "code": "112348",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "富士見市",
      "code": "112356",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "蓮田市",
      "code": "112381",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "坂戸市",
      "code": "112399",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "日高市",
      "code": "112429",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "吉川市",
      "code": "112437",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三芳町",
      "code": "113247",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "毛呂山町",
      "code": "113263",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "嵐山町",
      "code": "113425",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小川町",
      "code": "113433",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "川島町",
      "code": "113468",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "横瀬町",
      "code": "113611",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長瀞町",
      "code": "113638",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小鹿野町",
      "code": "113654",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "神川町",
      "code": "113832",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "上里町",
      "code": "113859",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "寄居町",
      "code": "114081",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "銚子市",
      "code": "122025",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "館山市",
      "code": "122050",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "茂原市",
      "code": "122106",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東金市",
      "code": "122131",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "旭市",
      "code": "122157",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "柏市",
      "code": "122173",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "勝浦市",
      "code": "122181",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鴨川市",
      "code": "122238",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鎌ケ谷市",
      "code": "122246",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "君津市",
      "code": "122254",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "富津市",
      "code": "122262",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "四街道市",
      "code": "122289",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "袖ケ浦市",
      "code": "122297",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "八街市",
      "code": "122301",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "印西市",
      "code": "122319",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "白井市",
      "code": "122327",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "富里市",
      "code": "122335",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南房総市",
      "code": "122343",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "匝瑳市",
      "code": "122351",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "香取市",
      "code": "122360",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "山武市",
      "code": "122378",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "いすみ市",
      "code": "122386",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大網白里市",
      "code": "122394",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "酒々井町",
      "code": "123226",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "栄町",
      "code": "123293",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "神崎町",
      "code": "123421",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "多古町",
      "code": "123471",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東庄町",
      "code": "123498",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "九十九里町",
      "code": "124036",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "芝山町",
      "code": "124095",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "横芝光町",
      "code": "124109",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長生村",
      "code": "124231",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "白子町",
      "code": "124249",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長南町",
      "code": "124273",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大多喜町",
      "code": "124419",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "御宿町",
      "code": "124435",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "目黒区",
      "code": "131105",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中野区",
      "code": "131148",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "杉並区",
      "code": "131156",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "荒川区",
      "code": "131181",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "足立区",
      "code": "131211",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "八王子市",
      "code": "132012",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "青梅市",
      "code": "132055",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "昭島市",
      "code": "132071",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "国立市",
      "code": "132152",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "狛江市",
      "code": "132195",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "武蔵村山市",
      "code": "132233",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "稲城市",
      "code": "132250",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "羽村市",
      "code": "132276",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "あきる野市",
      "code": "132284",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "日の出町",
      "code": "133051",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "檜原村",
      "code": "133078",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "奥多摩町",
      "code": "133086",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大島町",
      "code": "133612",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "八丈町",
      "code": "134015",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小笠原村",
      "code": "134210",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "川崎市",
      "code": "141305",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "藤沢市",
      "code": "142051",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "逗子市",
      "code": "142085",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三浦市",
      "code": "142107",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "秦野市",
      "code": "142115",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "海老名市",
      "code": "142158",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大磯町",
      "code": "143413",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中井町",
      "code": "143618",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "開成町",
      "code": "143669",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "愛川町",
      "code": "144011",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "清川村",
      "code": "144029",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三条市",
      "code": "152048",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "柏崎市",
      "code": "152056",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "新発田市",
      "code": "152064",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "十日町市",
      "code": "152102",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "見附市",
      "code": "152111",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "村上市",
      "code": "152129",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "燕市",
      "code": "152137",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "阿賀野市",
      "code": "152234",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南魚沼市",
      "code": "152269",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "聖籠町",
      "code": "153079",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "田上町",
      "code": "153613",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "湯沢町",
      "code": "154610",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "津南町",
      "code": "154822",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "刈羽村",
      "code": "155047",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "滑川市",
      "code": "162060",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "黒部市",
      "code": "162078",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南砺市",
      "code": "162108",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "射水市",
      "code": "162116",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "上市町",
      "code": "163228",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "立山町",
      "code": "163236",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "入善町",
      "code": "163422",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "朝日町",
      "code": "163431",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "七尾市",
      "code": "172022",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小松市",
      "code": "172031",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "加賀市",
      "code": "172065",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "羽咋市",
      "code": "172073",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "能美市",
      "code": "172111",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "野々市市",
      "code": "172120",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "内灘町",
      "code": "173657",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宝達志水町",
      "code": "173860",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "福井市",
      "code": "182010",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "敦賀市",
      "code": "182028",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小浜市",
      "code": "182044",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "越前市",
      "code": "182095",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "坂井市",
      "code": "182109",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "美浜町",
      "code": "184420",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "おおい町",
      "code": "184837",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "甲府市",
      "code": "192015",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "市川三郷町",
      "code": "193461",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "身延町",
      "code": "193658",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "西桂町",
      "code": "194239",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "上田市",
      "code": "202037",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "岡谷市",
      "code": "202045",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "飯田市",
      "code": "202053",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "須坂市",
      "code": "202070",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小諸市",
      "code": "202088",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "伊那市",
      "code": "202096",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中野市",
      "code": "202118",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大町市",
      "code": "202126",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "塩尻市",
      "code": "202151",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "千曲市",
      "code": "202185",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "安曇野市",
      "code": "202207",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "佐久穂町",
      "code": "203092",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "御代田町",
      "code": "203238",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長和町",
      "code": "203505",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "富士見町",
      "code": "203629",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "辰野町",
      "code": "203823",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "箕輪町",
      "code": "203831",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "飯島町",
      "code": "203840",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "松川町",
      "code": "204021",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "王滝村",
      "code": "204293",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大桑村",
      "code": "204307",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "池田町",
      "code": "204811",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "白馬村",
      "code": "204854",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "坂城町",
      "code": "205214",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小布施町",
      "code": "205419",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "信濃町",
      "code": "205834",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "飯綱町",
      "code": "205907",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "高山市",
      "code": "212032",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "多治見市",
      "code": "212041",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "関市",
      "code": "212059",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中津川市",
      "code": "212067",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "美濃市",
      "code": "212075",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "瑞浪市",
      "code": "212083",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "羽島市",
      "code": "212091",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "恵那市",
      "code": "212105",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "土岐市",
      "code": "212121",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "可児市",
      "code": "212148",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "山県市",
      "code": "212156",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "飛騨市",
      "code": "212172",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "下呂市",
      "code": "212202",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "海津市",
      "code": "212211",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "岐南町",
      "code": "213021",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "神戸町",
      "code": "213811",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "富加町",
      "code": "215023",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "七宗町",
      "code": "215040",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "伊東市",
      "code": "222089",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "島田市",
      "code": "222097",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "掛川市",
      "code": "222135",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "御殿場市",
      "code": "222151",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "袋井市",
      "code": "222160",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "裾野市",
      "code": "222208",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "湖西市",
      "code": "222216",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "牧之原市",
      "code": "222267",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "函南町",
      "code": "223255",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長泉町",
      "code": "223425",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小山町",
      "code": "223441",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "名古屋市",
      "code": "231002",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "一宮市",
      "code": "232033",
      "years": 7,
      "range": "H25〜R8（7年度）"
    },
    {
      "name": "瀬戸市",
      "code": "232041",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "津島市",
      "code": "232084",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "蒲郡市",
      "code": "232149",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "犬山市",
      "code": "232157",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "江南市",
      "code": "232173",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "新城市",
      "code": "232211",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東海市",
      "code": "232220",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大府市",
      "code": "232238",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "知多市",
      "code": "232246",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "知立市",
      "code": "232254",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "尾張旭市",
      "code": "232262",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "日進市",
      "code": "232301",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "田原市",
      "code": "232319",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "愛西市",
      "code": "232327",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "北名古屋市",
      "code": "232343",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "みよし市",
      "code": "232360",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "あま市",
      "code": "232378",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長久手市",
      "code": "232386",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大口町",
      "code": "233617",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "扶桑町",
      "code": "233625",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "蟹江町",
      "code": "234257",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南知多町",
      "code": "234451",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "武豊町",
      "code": "234478",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "豊根村",
      "code": "235636",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "四日市市",
      "code": "242021",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "伊勢市",
      "code": "242039",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "尾鷲市",
      "code": "242098",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "亀山市",
      "code": "242101",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鳥羽市",
      "code": "242110",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "いなべ市",
      "code": "242144",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "志摩市",
      "code": "242152",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東員町",
      "code": "243248",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "川越町",
      "code": "243442",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大台町",
      "code": "244431",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "度会町",
      "code": "244708",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南伊勢町",
      "code": "244724",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "彦根市",
      "code": "252026",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長浜市",
      "code": "252034",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "守山市",
      "code": "252077",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "甲賀市",
      "code": "252093",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東近江市",
      "code": "252131",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "京都市",
      "code": "261009",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "綾部市",
      "code": "262030",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宮津市",
      "code": "262056",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "亀岡市",
      "code": "262064",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "城陽市",
      "code": "262072",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "向日市",
      "code": "262081",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長岡京市",
      "code": "262099",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "八幡市",
      "code": "262102",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "京田辺市",
      "code": "262111",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "京丹後市",
      "code": "262129",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南丹市",
      "code": "262137",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大山崎町",
      "code": "263036",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "精華町",
      "code": "263664",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南山城村",
      "code": "263672",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "京丹波町",
      "code": "264075",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "池田市",
      "code": "272043",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "泉大津市",
      "code": "272060",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "貝塚市",
      "code": "272086",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "泉佐野市",
      "code": "272132",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "富田林市",
      "code": "272141",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "河内長野市",
      "code": "272167",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "門真市",
      "code": "272230",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "摂津市",
      "code": "272248",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "高石市",
      "code": "272256",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "藤井寺市",
      "code": "272264",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "泉南市",
      "code": "272281",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "交野市",
      "code": "272302",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大阪狭山市",
      "code": "272311",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "島本町",
      "code": "273015",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "熊取町",
      "code": "273619",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "岬町",
      "code": "273660",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "太子町",
      "code": "273813",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "河南町",
      "code": "273821",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "明石市",
      "code": "282031",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "洲本市",
      "code": "282057",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "豊岡市",
      "code": "282090",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "加古川市",
      "code": "282103",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "赤穂市",
      "code": "282120",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "西脇市",
      "code": "282138",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三木市",
      "code": "282154",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小野市",
      "code": "282189",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "加西市",
      "code": "282201",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "養父市",
      "code": "282227",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "丹波市",
      "code": "282235",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南あわじ市",
      "code": "282243",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "朝来市",
      "code": "282251",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "淡路市",
      "code": "282260",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宍粟市",
      "code": "282278",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "たつの市",
      "code": "282294",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "猪名川町",
      "code": "283011",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "多可町",
      "code": "283657",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "稲美町",
      "code": "283819",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "播磨町",
      "code": "283827",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "神河町",
      "code": "284467",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "太子町",
      "code": "284645",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "香美町",
      "code": "285854",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大和郡山市",
      "code": "292036",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "天理市",
      "code": "292044",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "桜井市",
      "code": "292061",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "御所市",
      "code": "292087",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "安堵町",
      "code": "293458",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "河合町",
      "code": "294276",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "吉野町",
      "code": "294411",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "橋本市",
      "code": "302031",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "御坊市",
      "code": "302058",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "田辺市",
      "code": "302066",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "紀の川市",
      "code": "302082",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "紀美野町",
      "code": "303046",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "かつらぎ町",
      "code": "303411",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "みなべ町",
      "code": "303917",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "上富田町",
      "code": "304042",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "倉吉市",
      "code": "312037",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "境港市",
      "code": "312045",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "琴浦町",
      "code": "313718",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大山町",
      "code": "313866",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "日南町",
      "code": "314013",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "江府町",
      "code": "314030",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "浜田市",
      "code": "322024",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "益田市",
      "code": "322041",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "安来市",
      "code": "322067",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "江津市",
      "code": "322075",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "雲南市",
      "code": "322091",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "奥出雲町",
      "code": "323438",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "津和野町",
      "code": "325015",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "隠岐の島町",
      "code": "325287",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "岡山市",
      "code": "331007",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "津山市",
      "code": "332038",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "笠岡市",
      "code": "332054",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "総社市",
      "code": "332089",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "新見市",
      "code": "332101",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "真庭市",
      "code": "332143",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "浅口市",
      "code": "332160",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "竹原市",
      "code": "342033",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三原市",
      "code": "342041",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "府中市",
      "code": "342084",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三次市",
      "code": "342092",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "庄原市",
      "code": "342106",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東広島市",
      "code": "342122",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "安芸高田市",
      "code": "342149",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "府中町",
      "code": "343021",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "海田町",
      "code": "343048",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "熊野町",
      "code": "343072",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "坂町",
      "code": "343099",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "安芸太田町",
      "code": "343684",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "北広島町",
      "code": "343692",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大崎上島町",
      "code": "344311",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "柳井市",
      "code": "352128",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "美祢市",
      "code": "352136",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "山陽小野田市",
      "code": "352161",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "平生町",
      "code": "353442",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小松島市",
      "code": "362034",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "吉野川市",
      "code": "362051",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "美馬市",
      "code": "362077",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "北島町",
      "code": "364029",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "丸亀市",
      "code": "372021",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "坂出市",
      "code": "372030",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "観音寺市",
      "code": "372056",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "さぬき市",
      "code": "372064",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三豊市",
      "code": "372081",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "三木町",
      "code": "373419",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宇和島市",
      "code": "382035",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "八幡浜市",
      "code": "382043",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "西条市",
      "code": "382060",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大洲市",
      "code": "382078",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "四国中央市",
      "code": "382132",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "西予市",
      "code": "382141",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "東温市",
      "code": "382159",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "松前町",
      "code": "384011",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "砥部町",
      "code": "384020",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "内子町",
      "code": "384224",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "香南市",
      "code": "392111",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中土佐町",
      "code": "394017",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "四万十町",
      "code": "394122",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "北九州市",
      "code": "401005",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "福岡市",
      "code": "401307",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大牟田市",
      "code": "402028",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "飯塚市",
      "code": "402052",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "田川市",
      "code": "402061",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "八女市",
      "code": "402109",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "筑後市",
      "code": "402117",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "行橋市",
      "code": "402133",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "豊前市",
      "code": "402141",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小郡市",
      "code": "402168",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宗像市",
      "code": "402206",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "太宰府市",
      "code": "402214",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "古賀市",
      "code": "402231",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "福津市",
      "code": "402249",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "うきは市",
      "code": "402257",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宮若市",
      "code": "402265",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "嘉麻市",
      "code": "402273",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "朝倉市",
      "code": "402281",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "みやま市",
      "code": "402290",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "糸島市",
      "code": "402303",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "篠栗町",
      "code": "403423",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "須恵町",
      "code": "403440",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "新宮町",
      "code": "403458",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "粕屋町",
      "code": "403491",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "岡垣町",
      "code": "403831",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "遠賀町",
      "code": "403849",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鞍手町",
      "code": "404021",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "筑前町",
      "code": "404471",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大刀洗町",
      "code": "405035",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大木町",
      "code": "405221",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "香春町",
      "code": "406015",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "福智町",
      "code": "406104",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "築上町",
      "code": "406473",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "唐津市",
      "code": "412023",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鳥栖市",
      "code": "412031",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "伊万里市",
      "code": "412058",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "武雄市",
      "code": "412066",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "鹿島市",
      "code": "412074",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "みやき町",
      "code": "413461",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "太良町",
      "code": "414417",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大村市",
      "code": "422053",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "平戸市",
      "code": "422070",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "松浦市",
      "code": "422088",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "壱岐市",
      "code": "422100",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南島原市",
      "code": "422142",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "長与町",
      "code": "423076",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "波佐見町",
      "code": "423238",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "新上五島町",
      "code": "424111",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "人吉市",
      "code": "432032",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "山鹿市",
      "code": "432083",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宇城市",
      "code": "432130",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "阿蘇市",
      "code": "432148",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "菊陽町",
      "code": "434043",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "高森町",
      "code": "434281",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "西原村",
      "code": "434329",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "益城町",
      "code": "434434",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "甲佐町",
      "code": "434442",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "山都町",
      "code": "434477",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "津奈木町",
      "code": "434841",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "別府市",
      "code": "442020",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中津市",
      "code": "442038",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "津久見市",
      "code": "442071",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "杵築市",
      "code": "442101",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宇佐市",
      "code": "442119",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "豊後大野市",
      "code": "442127",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "由布市",
      "code": "442135",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "宮崎市",
      "code": "452017",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "小林市",
      "code": "452050",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "日向市",
      "code": "452068",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "西都市",
      "code": "452084",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "枕崎市",
      "code": "462047",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "出水市",
      "code": "462080",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "薩摩川内市",
      "code": "462152",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "日置市",
      "code": "462161",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "曽於市",
      "code": "462179",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "霧島市",
      "code": "462187",
      "years": 7,
      "range": "H31〜R8（7年度）"
    },
    {
      "name": "南さつま市",
      "code": "462209",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "志布志市",
      "code": "462217",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "伊佐市",
      "code": "462241",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "錦江町",
      "code": "464902",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "肝付町",
      "code": "464929",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "天城町",
      "code": "465313",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "沖縄市",
      "code": "472115",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "豊見城市",
      "code": "472123",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "南城市",
      "code": "472158",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "大宜味村",
      "code": "473022",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "中城村",
      "code": "473286",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "西原町",
      "code": "473294",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "与那原町",
      "code": "473481",
      "years": 7,
      "range": "R2〜R8（7年度）"
    },
    {
      "name": "北見市",
      "code": "012084",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "芦別市",
      "code": "012165",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "江別市",
      "code": "012173",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "士別市",
      "code": "012203",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "伊達市",
      "code": "012335",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "木古内町",
      "code": "013340",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "八雲町",
      "code": "013463",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "今金町",
      "code": "013706",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "美瑛町",
      "code": "014591",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "美深町",
      "code": "014699",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "増毛町",
      "code": "014818",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "浜頓別町",
      "code": "015121",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "白老町",
      "code": "015784",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "厚真町",
      "code": "015814",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "新冠町",
      "code": "016047",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "新ひだか町",
      "code": "016101",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "大樹町",
      "code": "016411",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "標茶町",
      "code": "016641",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "青森市",
      "code": "022012",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "八戸市",
      "code": "022039",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "三沢市",
      "code": "022071",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "外ヶ浜町",
      "code": "023078",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "野辺地町",
      "code": "024015",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "横浜町",
      "code": "024066",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "三戸町",
      "code": "024414",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "花巻市",
      "code": "032051",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "八幡平市",
      "code": "032140",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "雫石町",
      "code": "033014",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "矢巾町",
      "code": "033227",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "西和賀町",
      "code": "033669",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "美里町",
      "code": "045055",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "潟上市",
      "code": "052116",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "大潟村",
      "code": "053686",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "米沢市",
      "code": "062022",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "酒田市",
      "code": "062049",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "寒河江市",
      "code": "062065",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "金山町",
      "code": "063614",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "鮭川村",
      "code": "063665",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "三川町",
      "code": "064262",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "桑折町",
      "code": "073016",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "鮫川村",
      "code": "074845",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "新地町",
      "code": "075612",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "水戸市",
      "code": "082015",
      "years": 6,
      "range": "H30〜R8（6年度）"
    },
    {
      "name": "石岡市",
      "code": "082058",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "結城市",
      "code": "082074",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "龍ケ崎市",
      "code": "082082",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "高萩市",
      "code": "082147",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "牛久市",
      "code": "082198",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "桜川市",
      "code": "082317",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "神栖市",
      "code": "082325",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "大子町",
      "code": "083640",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "河内町",
      "code": "084476",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "八千代町",
      "code": "085219",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "上三川町",
      "code": "093017",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "みなかみ町",
      "code": "104493",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "板倉町",
      "code": "105210",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "羽生市",
      "code": "112160",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "和光市",
      "code": "112291",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "幸手市",
      "code": "112402",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "鶴ケ島市",
      "code": "112411",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "ふじみ野市",
      "code": "112453",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "白岡市",
      "code": "112461",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "市川市",
      "code": "122033",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "浦安市",
      "code": "122271",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "長柄町",
      "code": "124265",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "千代田区",
      "code": "131016",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "小金井市",
      "code": "132101",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "小平市",
      "code": "132110",
      "years": 6,
      "range": "R1〜R8（6年度）"
    },
    {
      "name": "東村山市",
      "code": "132136",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "東大和市",
      "code": "132209",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "清瀬市",
      "code": "132217",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "多摩市",
      "code": "132241",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "横浜市",
      "code": "141003",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "平塚市",
      "code": "142034",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "南足柄市",
      "code": "142174",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "寒川町",
      "code": "143219",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "大井町",
      "code": "143626",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "長岡市",
      "code": "152021",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "小千谷市",
      "code": "152081",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "糸魚川市",
      "code": "152161",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "五泉市",
      "code": "152188",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "佐渡市",
      "code": "152242",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "魚沼市",
      "code": "152251",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "魚津市",
      "code": "162043",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "氷見市",
      "code": "162051",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "砺波市",
      "code": "162086",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "小矢部市",
      "code": "162094",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "輪島市",
      "code": "172049",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "珠洲市",
      "code": "172057",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "かほく市",
      "code": "172090",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "白山市",
      "code": "172103",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "大野市",
      "code": "182052",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "勝山市",
      "code": "182061",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "鯖江市",
      "code": "182079",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "昭和町",
      "code": "193844",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "駒ケ根市",
      "code": "202100",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "中川村",
      "code": "203866",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "高森町",
      "code": "204030",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "泰阜村",
      "code": "204145",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "瑞穂市",
      "code": "212164",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "揖斐川町",
      "code": "214019",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "大野町",
      "code": "214035",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "八百津町",
      "code": "215058",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "伊豆市",
      "code": "222224",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "御前崎市",
      "code": "222232",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "菊川市",
      "code": "222241",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "伊豆の国市",
      "code": "222259",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "吉田町",
      "code": "224243",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "春日井市",
      "code": "232068",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "碧南市",
      "code": "232092",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "弥富市",
      "code": "232351",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "東郷町",
      "code": "233021",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "東浦町",
      "code": "234427",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "幸田町",
      "code": "235016",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "熊野市",
      "code": "242128",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "近江八幡市",
      "code": "252042",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "栗東市",
      "code": "252085",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "湖南市",
      "code": "252115",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "高島市",
      "code": "252123",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "米原市",
      "code": "252140",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "日野町",
      "code": "253839",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "福知山市",
      "code": "262013",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "木津川市",
      "code": "262145",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "八尾市",
      "code": "272124",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "柏原市",
      "code": "272213",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "羽曳野市",
      "code": "272221",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "阪南市",
      "code": "272329",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "高砂市",
      "code": "282162",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "丹波篠山市",
      "code": "282219",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "福崎町",
      "code": "284432",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "上郡町",
      "code": "284815",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "大和高田市",
      "code": "292028",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "宇陀市",
      "code": "292125",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "高取町",
      "code": "294012",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "海南市",
      "code": "302023",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "有田市",
      "code": "302040",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "有田川町",
      "code": "303666",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "日高町",
      "code": "303828",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "日高川町",
      "code": "303925",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "串本町",
      "code": "304280",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "伯耆町",
      "code": "313904",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "川本町",
      "code": "324418",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "美郷町",
      "code": "324485",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "吉賀町",
      "code": "325058",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "玉野市",
      "code": "332046",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "井原市",
      "code": "332071",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "瀬戸内市",
      "code": "332127",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "早島町",
      "code": "334235",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "奈義町",
      "code": "336238",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "西粟倉村",
      "code": "336432",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "久米南町",
      "code": "336637",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "呉市",
      "code": "342025",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "神石高原町",
      "code": "345458",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "防府市",
      "code": "352063",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "下松市",
      "code": "352071",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "周防大島町",
      "code": "353051",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "鳴門市",
      "code": "362026",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "勝浦町",
      "code": "363014",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "善通寺市",
      "code": "372048",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "小豆島町",
      "code": "373249",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "今治市",
      "code": "382027",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "伊予市",
      "code": "382108",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "松野町",
      "code": "384844",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "愛南町",
      "code": "385069",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "須崎市",
      "code": "392065",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "直方市",
      "code": "402044",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "中間市",
      "code": "402150",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "春日市",
      "code": "402184",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "志免町",
      "code": "403431",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "桂川町",
      "code": "404217",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "添田町",
      "code": "406023",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "苅田町",
      "code": "406210",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "多久市",
      "code": "412040",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "嬉野市",
      "code": "412091",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "基山町",
      "code": "413411",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "有田町",
      "code": "414018",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "長崎市",
      "code": "422011",
      "years": 6,
      "range": "H29〜R8（6年度）"
    },
    {
      "name": "西海市",
      "code": "422126",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "東彼杵町",
      "code": "423211",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "佐々町",
      "code": "423912",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "天草市",
      "code": "432156",
      "years": 6,
      "range": "R2〜R7（6年度）"
    },
    {
      "name": "合志市",
      "code": "432164",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "小国町",
      "code": "434248",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "御船町",
      "code": "434418",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "日田市",
      "code": "442046",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "佐伯市",
      "code": "442054",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "日出町",
      "code": "443417",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "都城市",
      "code": "452025",
      "years": 6,
      "range": "H25〜R6（6年度）"
    },
    {
      "name": "串間市",
      "code": "452076",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "鹿屋市",
      "code": "462039",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "西之表市",
      "code": "462136",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "垂水市",
      "code": "462144",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "屋久島町",
      "code": "465054",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "伊仙町",
      "code": "465321",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "与論町",
      "code": "465356",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "宜野湾市",
      "code": "472051",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "浦添市",
      "code": "472085",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "名護市",
      "code": "472093",
      "years": 6,
      "range": "R3〜R8（6年度）"
    },
    {
      "name": "恩納村",
      "code": "473111",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "金武町",
      "code": "473146",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "渡嘉敷村",
      "code": "473537",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "八重瀬町",
      "code": "473626",
      "years": 6,
      "range": "R2〜R8（6年度）"
    },
    {
      "name": "七飯町",
      "code": "013374",
      "years": 5,
      "range": "R2〜R7（5年度）"
    },
    {
      "name": "幕別町",
      "code": "016438",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "釧路町",
      "code": "016616",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "弘前市",
      "code": "022021",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "大鰐町",
      "code": "023621",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "滝沢市",
      "code": "032166",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "紫波町",
      "code": "033219",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "気仙沼市",
      "code": "042056",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "名取市",
      "code": "042072",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "北秋田市",
      "code": "052132",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "仙北市",
      "code": "052159",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "長井市",
      "code": "062090",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "東根市",
      "code": "062111",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "高畠町",
      "code": "063819",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "西郷村",
      "code": "074616",
      "years": 5,
      "range": "R3〜R7（5年度）"
    },
    {
      "name": "塙町",
      "code": "074837",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "小野町",
      "code": "075221",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "古河市",
      "code": "082040",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "常総市",
      "code": "082112",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "つくばみらい市",
      "code": "082350",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "大洗町",
      "code": "083097",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "東海村",
      "code": "083411",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "矢板市",
      "code": "092118",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "下仁田町",
      "code": "103829",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "大泉町",
      "code": "105244",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "所沢市",
      "code": "112089",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "北本市",
      "code": "112330",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "滑川町",
      "code": "113417",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "ときがわ町",
      "code": "113492",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "品川区",
      "code": "131091",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "福生市",
      "code": "132187",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "瑞穂町",
      "code": "133035",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "利島村",
      "code": "133621",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "東御市",
      "code": "202193",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "下諏訪町",
      "code": "203611",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "原村",
      "code": "203637",
      "years": 5,
      "range": "R2〜R7（5年度）"
    },
    {
      "name": "喬木村",
      "code": "204153",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "筑北村",
      "code": "204528",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "垂井町",
      "code": "213616",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "安八町",
      "code": "213837",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "坂祝町",
      "code": "215015",
      "years": 5,
      "range": "R2〜R6（5年度）"
    },
    {
      "name": "御嵩町",
      "code": "215210",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "白川村",
      "code": "216046",
      "years": 5,
      "range": "R2〜R6（5年度）"
    },
    {
      "name": "浜松市",
      "code": "221309",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "三島市",
      "code": "222062",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "豊田市",
      "code": "232114",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "安城市",
      "code": "232122",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "岩倉市",
      "code": "232289",
      "years": 5,
      "range": "R3〜R7（5年度）"
    },
    {
      "name": "豊明市",
      "code": "232297",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "清須市",
      "code": "232335",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "大治町",
      "code": "234249",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "伊賀市",
      "code": "242161",
      "years": 5,
      "range": "R2〜R7（5年度）"
    },
    {
      "name": "多気町",
      "code": "244414",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "大津市",
      "code": "252018",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "甲良町",
      "code": "254428",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "舞鶴市",
      "code": "262021",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "堺市",
      "code": "271403",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "高槻市",
      "code": "272078",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "松原市",
      "code": "272175",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "田尻町",
      "code": "273627",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "千早赤阪村",
      "code": "273830",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "姫路市",
      "code": "282014",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "三田市",
      "code": "282197",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "加東市",
      "code": "282286",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "五條市",
      "code": "292079",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "葛城市",
      "code": "292117",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "平群町",
      "code": "293423",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "三朝町",
      "code": "313645",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "北栄町",
      "code": "313726",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "日吉津村",
      "code": "313840",
      "years": 5,
      "range": "R3〜R7（5年度）"
    },
    {
      "name": "日野町",
      "code": "314021",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "飯南町",
      "code": "323861",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "倉敷市",
      "code": "332020",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "備前市",
      "code": "332119",
      "years": 5,
      "range": "R2〜R7（5年度）"
    },
    {
      "name": "廿日市市",
      "code": "342131",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "琴平町",
      "code": "374032",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "久万高原町",
      "code": "383864",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "伊方町",
      "code": "384429",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "高知市",
      "code": "392014",
      "years": 5,
      "range": "H30〜R8（5年度）"
    },
    {
      "name": "那珂川市",
      "code": "402311",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "芦屋町",
      "code": "403814",
      "years": 5,
      "range": "R3〜R7（5年度）"
    },
    {
      "name": "広川町",
      "code": "405442",
      "years": 5,
      "range": "R2〜R7（5年度）"
    },
    {
      "name": "白石町",
      "code": "414255",
      "years": 5,
      "range": "R2〜R6（5年度）"
    },
    {
      "name": "島原市",
      "code": "422037",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "五島市",
      "code": "422118",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "川棚町",
      "code": "423220",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "水俣市",
      "code": "432059",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "玉名市",
      "code": "432067",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "菊池市",
      "code": "432105",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "上天草市",
      "code": "432121",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "和水町",
      "code": "433691",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "大津町",
      "code": "434035",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "南阿蘇村",
      "code": "434337",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "豊後高田市",
      "code": "442097",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "日南市",
      "code": "452041",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "いちき串木野市",
      "code": "462195",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "奄美市",
      "code": "462225",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "姶良市",
      "code": "462250",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "南大隅町",
      "code": "464911",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "大和村",
      "code": "465232",
      "years": 5,
      "range": "R2〜R7（5年度）"
    },
    {
      "name": "瀬戸内町",
      "code": "465259",
      "years": 5,
      "range": "R3〜R7（5年度）"
    },
    {
      "name": "喜界町",
      "code": "465291",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "うるま市",
      "code": "472131",
      "years": 5,
      "range": "R3〜R8（5年度）"
    },
    {
      "name": "宮古島市",
      "code": "472140",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "北谷町",
      "code": "473260",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "北中城村",
      "code": "473278",
      "years": 5,
      "range": "R2〜R8（5年度）"
    },
    {
      "name": "南風原町",
      "code": "473502",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "久米島町",
      "code": "473618",
      "years": 5,
      "range": "R4〜R8（5年度）"
    },
    {
      "name": "室蘭市",
      "code": "012050",
      "years": 4,
      "range": "R3〜R7（4年度）"
    },
    {
      "name": "新篠津村",
      "code": "013048",
      "years": 4,
      "range": "R2〜R5（4年度）"
    },
    {
      "name": "豊浦町",
      "code": "015717",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "鹿追町",
      "code": "016349",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "岩沼市",
      "code": "042111",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "涌谷町",
      "code": "045012",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "天童市",
      "code": "062103",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "川西町",
      "code": "063827",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "伊達市",
      "code": "072133",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "潮来市",
      "code": "082236",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "筑西市",
      "code": "082279",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "境町",
      "code": "085464",
      "years": 4,
      "range": "R3〜R7（4年度）"
    },
    {
      "name": "益子町",
      "code": "093424",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "野木町",
      "code": "093645",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "安中市",
      "code": "102113",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "邑楽町",
      "code": "105252",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "東松山市",
      "code": "112127",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "伊奈町",
      "code": "113018",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "鳩山町",
      "code": "113484",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "美里町",
      "code": "113816",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "鋸南町",
      "code": "124630",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "渋谷区",
      "code": "131130",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "板橋区",
      "code": "131199",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "小田原市",
      "code": "142069",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "伊勢原市",
      "code": "142140",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "綾瀬市",
      "code": "142182",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "葉山町",
      "code": "143014",
      "years": 4,
      "range": "R2〜R5（4年度）"
    },
    {
      "name": "箱根町",
      "code": "143821",
      "years": 4,
      "range": "R2〜R5（4年度）"
    },
    {
      "name": "湯河原町",
      "code": "143847",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "加茂市",
      "code": "152099",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "妙高市",
      "code": "152170",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "粟島浦村",
      "code": "155861",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "能登町",
      "code": "174637",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "諏訪市",
      "code": "202061",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "飯山市",
      "code": "202134",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "佐久市",
      "code": "202177",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "宮田村",
      "code": "203882",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "豊丘村",
      "code": "204161",
      "years": 4,
      "range": "R2〜R5（4年度）"
    },
    {
      "name": "輪之内町",
      "code": "213829",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "川辺町",
      "code": "215031",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "藤枝市",
      "code": "222143",
      "years": 4,
      "range": "H30〜R8（4年度）"
    },
    {
      "name": "河津町",
      "code": "223026",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "川根本町",
      "code": "224294",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "豊橋市",
      "code": "232017",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "高浜市",
      "code": "232271",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "菰野町",
      "code": "243418",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "朝日町",
      "code": "243434",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "竜王町",
      "code": "253847",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "愛荘町",
      "code": "254258",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "井手町",
      "code": "263435",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "宇治田原町",
      "code": "263443",
      "years": 4,
      "range": "R2〜R5（4年度）"
    },
    {
      "name": "能勢町",
      "code": "273228",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "忠岡町",
      "code": "273414",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "新温泉町",
      "code": "285862",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "橿原市",
      "code": "292052",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "三郷町",
      "code": "293431",
      "years": 4,
      "range": "R3〜R6（4年度）"
    },
    {
      "name": "三宅町",
      "code": "293628",
      "years": 4,
      "range": "R2〜R8（4年度）"
    },
    {
      "name": "田原本町",
      "code": "293636",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "御杖村",
      "code": "293865",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "広陵町",
      "code": "294268",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "那智勝浦町",
      "code": "304212",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "湯梨浜町",
      "code": "313700",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "大田市",
      "code": "322059",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "赤磐市",
      "code": "332135",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "大竹市",
      "code": "342114",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "宇部市",
      "code": "352021",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "いの町",
      "code": "393860",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "柳川市",
      "code": "402079",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "大川市",
      "code": "402125",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "水巻町",
      "code": "403822",
      "years": 4,
      "range": "R3〜R8（4年度）"
    },
    {
      "name": "小竹町",
      "code": "404012",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "川崎町",
      "code": "406058",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "小城市",
      "code": "412082",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "対馬市",
      "code": "422096",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "小値賀町",
      "code": "423831",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "嘉島町",
      "code": "434426",
      "years": 4,
      "range": "R2〜R6（4年度）"
    },
    {
      "name": "国東市",
      "code": "442143",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "延岡市",
      "code": "452033",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "えびの市",
      "code": "452092",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "指宿市",
      "code": "462101",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "さつま町",
      "code": "463922",
      "years": 4,
      "range": "R5〜R8（4年度）"
    },
    {
      "name": "和泊町",
      "code": "465330",
      "years": 4,
      "range": "R2〜R7（4年度）"
    },
    {
      "name": "那覇市",
      "code": "472018",
      "years": 4,
      "range": "R4〜R8（4年度）"
    },
    {
      "name": "月形町",
      "code": "014303",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "比布町",
      "code": "014559",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "中川町",
      "code": "014711",
      "years": 3,
      "range": "R2〜R7（3年度）"
    },
    {
      "name": "天塩町",
      "code": "014877",
      "years": 3,
      "range": "R5〜R8（3年度）"
    },
    {
      "name": "美幌町",
      "code": "015431",
      "years": 3,
      "range": "R3〜R8（3年度）"
    },
    {
      "name": "平泉町",
      "code": "034029",
      "years": 3,
      "range": "R2〜R4（3年度）"
    },
    {
      "name": "住田町",
      "code": "034410",
      "years": 3,
      "range": "R2〜R8（3年度）"
    },
    {
      "name": "丸森町",
      "code": "043419",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "松島町",
      "code": "044016",
      "years": 3,
      "range": "R4〜R8（3年度）"
    },
    {
      "name": "七ケ浜町",
      "code": "044041",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "利府町",
      "code": "044067",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "加美町",
      "code": "044458",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "女川町",
      "code": "045811",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "にかほ市",
      "code": "052141",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "上山市",
      "code": "062073",
      "years": 3,
      "range": "R4〜R8（3年度）"
    },
    {
      "name": "白鷹町",
      "code": "064025",
      "years": 3,
      "range": "R5〜R8（3年度）"
    },
    {
      "name": "遊佐町",
      "code": "064611",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "北塩原村",
      "code": "074021",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "会津美里町",
      "code": "074471",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "利根町",
      "code": "085642",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "塩谷町",
      "code": "093840",
      "years": 3,
      "range": "R3〜R8（3年度）"
    },
    {
      "name": "富岡市",
      "code": "102105",
      "years": 3,
      "range": "R2〜R8（3年度）"
    },
    {
      "name": "草加市",
      "code": "112216",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "東秩父村",
      "code": "113697",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "杉戸町",
      "code": "114642",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "睦沢町",
      "code": "124222",
      "years": 3,
      "range": "R4〜R8（3年度）"
    },
    {
      "name": "座間市",
      "code": "142166",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "真鶴町",
      "code": "143839",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "胎内市",
      "code": "152277",
      "years": 3,
      "range": "R4〜R8（3年度）"
    },
    {
      "name": "弥彦村",
      "code": "153427",
      "years": 3,
      "range": "R3〜R8（3年度）"
    },
    {
      "name": "南箕輪村",
      "code": "203858",
      "years": 3,
      "range": "R2〜R8（3年度）"
    },
    {
      "name": "朝日村",
      "code": "204510",
      "years": 3,
      "range": "R2〜R8（3年度）"
    },
    {
      "name": "岐阜市",
      "code": "212016",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "本巣市",
      "code": "212181",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "養老町",
      "code": "213411",
      "years": 3,
      "range": "R3〜R8（3年度）"
    },
    {
      "name": "静岡市",
      "code": "221007",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "南伊豆町",
      "code": "223042",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "津市",
      "code": "242012",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "明和町",
      "code": "244422",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "紀宝町",
      "code": "245623",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "伊根町",
      "code": "264636",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "枚方市",
      "code": "272108",
      "years": 3,
      "range": "R5〜R8（3年度）"
    },
    {
      "name": "大東市",
      "code": "272183",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "四條畷市",
      "code": "272299",
      "years": 3,
      "range": "R3〜R8（3年度）"
    },
    {
      "name": "神戸市",
      "code": "281000",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "芦屋市",
      "code": "282065",
      "years": 3,
      "range": "R2〜R8（3年度）"
    },
    {
      "name": "相生市",
      "code": "282081",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "香芝市",
      "code": "292109",
      "years": 3,
      "range": "R2〜R6（3年度）"
    },
    {
      "name": "王寺町",
      "code": "294250",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "黒滝村",
      "code": "294446",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "新宮市",
      "code": "302074",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "高梁市",
      "code": "332097",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "美作市",
      "code": "332151",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "美咲町",
      "code": "336661",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "江田島市",
      "code": "342157",
      "years": 3,
      "range": "R4〜R6（3年度）"
    },
    {
      "name": "阿武町",
      "code": "355020",
      "years": 3,
      "range": "R2〜R4（3年度）"
    },
    {
      "name": "阿南市",
      "code": "362042",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "阿波市",
      "code": "362069",
      "years": 3,
      "range": "R2〜R8（3年度）"
    },
    {
      "name": "鬼北町",
      "code": "384887",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "安芸市",
      "code": "392031",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "土佐清水市",
      "code": "392090",
      "years": 3,
      "range": "R5〜R7（3年度）"
    },
    {
      "name": "四万十市",
      "code": "392103",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "田野町",
      "code": "393037",
      "years": 3,
      "range": "R2〜R4（3年度）"
    },
    {
      "name": "芸西村",
      "code": "393070",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "黒潮町",
      "code": "394289",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "久山町",
      "code": "403482",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "錦町",
      "code": "435015",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "苓北町",
      "code": "435317",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "竹田市",
      "code": "442089",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "美郷町",
      "code": "454311",
      "years": 3,
      "range": "R5〜R8（3年度）"
    },
    {
      "name": "南九州市",
      "code": "462233",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "大崎町",
      "code": "464686",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "宇検村",
      "code": "465241",
      "years": 3,
      "range": "R3〜R5（3年度）"
    },
    {
      "name": "石垣市",
      "code": "472077",
      "years": 3,
      "range": "R6〜R8（3年度）"
    },
    {
      "name": "下川町",
      "code": "014681",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "音威子府村",
      "code": "014702",
      "years": 2,
      "range": "R3〜R7（2年度）"
    },
    {
      "name": "中標津町",
      "code": "016926",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "藤崎町",
      "code": "023612",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "五戸町",
      "code": "024422",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "北上市",
      "code": "032069",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "金ケ崎町",
      "code": "033812",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "栗原市",
      "code": "042137",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "八峰町",
      "code": "053490",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "山形市",
      "code": "062014",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "南陽市",
      "code": "062138",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "西川町",
      "code": "063223",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "最上町",
      "code": "063622",
      "years": 2,
      "range": "R2〜R8（2年度）"
    },
    {
      "name": "戸沢村",
      "code": "063673",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "二本松市",
      "code": "072109",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "猪苗代町",
      "code": "074080",
      "years": 2,
      "range": "R3〜R7（2年度）"
    },
    {
      "name": "会津坂下町",
      "code": "074217",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "双葉町",
      "code": "075469",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "茨城町",
      "code": "083020",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "さくら市",
      "code": "092142",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "壬生町",
      "code": "093611",
      "years": 2,
      "range": "R3〜R4（2年度）"
    },
    {
      "name": "那珂川町",
      "code": "094111",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "みどり市",
      "code": "102121",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "甘楽町",
      "code": "103845",
      "years": 2,
      "range": "R2〜R3（2年度）"
    },
    {
      "name": "昭和村",
      "code": "104485",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "明和町",
      "code": "105228",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "さいたま市",
      "code": "111007",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "飯能市",
      "code": "112097",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "春日部市",
      "code": "112143",
      "years": 2,
      "range": "R6〜R8（2年度）"
    },
    {
      "name": "吉見町",
      "code": "113476",
      "years": 2,
      "range": "R5〜R8（2年度）"
    },
    {
      "name": "皆野町",
      "code": "113620",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "宮代町",
      "code": "114421",
      "years": 2,
      "range": "R2〜R3（2年度）"
    },
    {
      "name": "千葉市",
      "code": "121002",
      "years": 2,
      "range": "R4〜R8（2年度）"
    },
    {
      "name": "神津島村",
      "code": "133647",
      "years": 2,
      "range": "R3〜R4（2年度）"
    },
    {
      "name": "鎌倉市",
      "code": "142042",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "松田町",
      "code": "143634",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "山北町",
      "code": "143642",
      "years": 2,
      "range": "R2〜R3（2年度）"
    },
    {
      "name": "新潟市",
      "code": "151009",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "出雲崎町",
      "code": "154059",
      "years": 2,
      "range": "R6〜R7（2年度）"
    },
    {
      "name": "金沢市",
      "code": "172014",
      "years": 2,
      "range": "R4〜R5（2年度）"
    },
    {
      "name": "あわら市",
      "code": "182087",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "越前町",
      "code": "184233",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "高浜町",
      "code": "184811",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "軽井沢町",
      "code": "203211",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "木曽町",
      "code": "204323",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "高山村",
      "code": "205435",
      "years": 2,
      "range": "R6〜R7（2年度）"
    },
    {
      "name": "栄村",
      "code": "206024",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "白川町",
      "code": "215066",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "沼津市",
      "code": "222038",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "森町",
      "code": "224618",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "豊川市",
      "code": "232076",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "常滑市",
      "code": "232165",
      "years": 2,
      "range": "R4〜R5（2年度）"
    },
    {
      "name": "阿久比町",
      "code": "234419",
      "years": 2,
      "range": "R2〜R3（2年度）"
    },
    {
      "name": "三重県",
      "code": "240001",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "名張市",
      "code": "242080",
      "years": 2,
      "range": "R2〜R8（2年度）"
    },
    {
      "name": "玉城町",
      "code": "244619",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "与謝野町",
      "code": "264652",
      "years": 2,
      "range": "R2〜R8（2年度）"
    },
    {
      "name": "東大阪市",
      "code": "272272",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "和歌山市",
      "code": "302015",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "岩出市",
      "code": "302091",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "九度山町",
      "code": "303437",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "高野町",
      "code": "303445",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "印南町",
      "code": "303909",
      "years": 2,
      "range": "R2〜R3（2年度）"
    },
    {
      "name": "山口市",
      "code": "352039",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "光市",
      "code": "352101",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "長門市",
      "code": "352110",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "香美市",
      "code": "392120",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "佐賀市",
      "code": "412015",
      "years": 2,
      "range": "R5〜R8（2年度）"
    },
    {
      "name": "江北町",
      "code": "414247",
      "years": 2,
      "range": "R2〜R3（2年度）"
    },
    {
      "name": "美里町",
      "code": "433489",
      "years": 2,
      "range": "R5〜R6（2年度）"
    },
    {
      "name": "球磨村",
      "code": "435139",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "国富町",
      "code": "453820",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "綾町",
      "code": "453838",
      "years": 2,
      "range": "R3〜R7（2年度）"
    },
    {
      "name": "中種子町",
      "code": "465011",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "知名町",
      "code": "465348",
      "years": 2,
      "range": "R2〜R3（2年度）"
    },
    {
      "name": "糸満市",
      "code": "472107",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "今帰仁村",
      "code": "473065",
      "years": 2,
      "range": "R7〜R8（2年度）"
    },
    {
      "name": "多良間村",
      "code": "473758",
      "years": 2,
      "range": "R3〜R4（2年度）"
    }
  ],
  "kofuDetail": {
    "kessan": "R2〜R6（5年度）",
    "budget": "R2〜R8（7年度）",
    "projects": "R2〜R8（7年度）・計482件",
    "report": "令和7年度2件 / 令和6年度3件（公表サンプルのみ）",
    "council": "R2〜R8（7年度）・議決つき",
    "execution": "R1〜R7（7年度）",
    "evaluation": "H29〜R7（9年度）・約1,500件",
    "outturn": "H30〜R6（7年度）"
  }
} as const;

export const ROADMAP_PLAN: RoadmapItem[] = [
  {
    "title": "事業報告（成果）を款へ紐付けられる市へ広げる",
    "status": "next",
    "why": "予算 → 執行 → 成果 の鎖の最後。政令市を中心に、成果の資料を全量そのまま収録できる市があり、情報公開請求なしで鎖が閉じることは確立した（収録済みの団体は /coverage の「成果」列）。成果の資料が款・項を持つ市なら、款→事業→成果を一本で繋げられる。",
    "needs": "様式が市ごとに違い、評価体系も違う（甲府=A〜F／川崎=達成度1〜5＋方向性Ⅰ〜Ⅴ／横浜=7軸カテゴリ／札幌=自由記述）ので、丸めずに出し分ける設計を毎回起こす。札幌の過年度（H24〜R6 の13年分）はリポジトリ肥大の判断があって最新年度に絞っており、多年度化は事業コードの安定性を使えば後からできる。",
    "ref": "docs/data-sources.md §8b・§8f・§8j・§8t"
  },
  {
    "title": "議会の構成（予算議決時）を広げる",
    "status": "now",
    "why": "その予算をどんな顔ぶれの議会が議決したかを、予算と並べて見られるようにする。金額の検算が要らないので、当初予算を収録済みの自治体へ速く広げられる。議員ごとの賛否を公表している議会も多く、次の段階で載せられる。",
    "needs": "名簿の様式が議会ごとに違い（HTML の表・PDF・議会だより）、会派構成は同じページが上書き更新される。議決した時点の構成を魚拓や日付入りの名簿で確かめられない議会は載せない。会派の無い議会は、会派の代わりに予算への賛否を見せる。",
    "ref": "docs/data-sources.md §6・§6-2・§6-42"
  },
  {
    "title": "主な事業（政令市）",
    "status": "now",
    "why": "款ドリルダウンで「この款は何に使われるのか」を事業名まで下ろせる。甲府では83事業、横浜では1,580事業を収録済み。20政令市の当初予算が揃ったので、次はこの縦掘り。",
    "needs": "様式が市ごとに違い、既存のどれにも当てはまらない（横浜=局別の事業計画書・川崎=15列の表・名古屋=1事業1シート・福岡=2階層・浜松=款つき一覧・相模原=款項目つき）。多くの市は款が紐付かない（局は組織であって款ではない）ためダッシュボードの一覧になるが、浜松・相模原・北九州は款を持つので款ドリルに出せる。全市で特別会計・企業会計の混入を外す設計が要る。前年度額を持たない市も多い。",
    "ref": "docs/data-sources.md §8b・§8o・§8p"
  },
  {
    "title": "款より下（項・目・節）の内訳を広げる",
    "status": "now",
    "why": "「民生費 1,000億」の内訳を追えるようにする。横浜は当初予算の款項目を収録して項・目まで開け、年度によっては項・目の前年比も出せる。ほかの自治体はまだ款までで、甲府の項レベルは決算値で代替表示している。",
    "needs": "自治体ごとに原典の形が違う。甲府は予算書本編がウェブ未公開＝情報公開請求。推計はしない（一次資料が無ければ載せない）。"
  },
  {
    "title": "ライセンス未確認の資料の棚卸し",
    "status": "later",
    "why": "一次資料の写しを自サーバーから配信しているため、利用条件の確認は「あとで」では済まない。区分は /coverage で全件公開している。",
    "needs": "未確認の多くは「利用条件は同サイト参照」のプレースホルダで、原文を調べれば区分が動く。あわせて、著作権法32条2項（行政の広報資料は出典明示のうえ転載可・ただし禁止表示があれば不可）で説明できるかの論点が未決。横浜は発行元自身が「数値データ・簡単な表は自由に利用できる」と明示している。",
    "ref": "docs/data-strategy.md【未決】"
  },
  {
    "title": "一次資料の転送量（調査済み・現状は対応しない）",
    "status": "later",
    "why": "資料の消失に備えて原本の写しを自サーバーから配信しているため、PDF が開かれるたびにその大きさが転送される。無料枠は月100GBで、資料が増えるほど、全資料を開ける人数の余裕は小さくなる。",
    "needs": "「必要なページだけ取る」は成立しないことを実測で確認した — 発行元の PDF が web 最適化（linearize）されておらず、PDF ビューアは結局ファイル全体を読む。作り直せば最適化できるがファイルのハッシュが変わり、第三者が外部アーカイブと突き合わせて同一性を検証できなくなる（それがこのサイトの土台なので採らない）。当面は現状のままとし、閲覧が増えたら有料枠へ移す。",
    "ref": "docs/data-strategy.md"
  },
  {
    "title": "補正予算",
    "status": "later",
    "why": "当初予算がその後どう変わったかを追える。現在は当初予算のみで、補正は未収録。",
    "needs": "補正は年度の途中に議会ごとに編成され、資料の形も当初予算とは別になる。当初予算に積み上げて補正後の額を出せる様式かを、自治体ごとに確かめる必要がある。"
  },
  {
    "title": "自治体を全国へ広げる",
    "status": "later",
    "why": "決算ベース（総務省）なら全国どの市区町村でも見られる。予算ベースは人口の多い順に整備しており、山梨県内は町村まで降りている。",
    "needs": "予算資料は自治体ごとに様式が割れる。1自治体ずつ偵察 → 収録の手続き（source-scout / ingest-source）に乗せて進める。スキャン画像 PDF の自治体は決定的にパースできず収録できない。",
    "ref": "docs/data-strategy.md"
  }
];
