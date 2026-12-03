/**
 * Monthly "these signs mean see a doctor" block.
 *
 * The plan (prd.md: 就医提示单独一块，用「这些情况去医院」的句式) asks every
 * monthly answer to end with a red-flag block, in the words a parent can check
 * against their own child, with its source and review date. The flags are the
 * delay signals the CDC "Learn the Signs. Act Early." checklists attach to each
 * age band (a child who is not doing what the band expects is the signal), so
 * the text is data, not a diagnosis: no month names a condition.
 */

export type RedFlagDomain = "大动作" | "精细动作" | "语言" | "认知" | "社交情绪";

export type RedFlagItem = {
  domain: RedFlagDomain;
  text: string;
};

export type RedFlagSet = {
  month: number;
  /** 5 domain flags for this month, each checkable by a parent. */
  items: RedFlagItem[];
  /** True for every month: a lost skill is a signal whatever the age. */
  regression: string;
  source: string;
  sourceUrl: string;
  reviewed: string;
};

const SOURCE = "美国 CDC「Learn the Signs. Act Early.」发育里程碑与警示信号清单";
const SOURCE_URL = "https://www.cdc.gov/ncbddd/actearly/milestones/index.html";
const REVIEWED = "2026 年 12 月";

type Band = {
  from: number;
  to: number;
  items: [RedFlagDomain, string][];
};

// One band per CDC checkpoint window; the wording says from which age the sign
// counts, so the same band reads correctly at every month inside it.
const BANDS: Band[] = [
  {
    from: 0,
    to: 1,
    items: [
      ["大动作", "身体过软抱不住，或一直绷紧"],
      ["精细动作", "小手一直握拳，不张开抓东西"],
      ["语言", "对大声没反应，哭声很弱"],
      ["认知", "眼睛不追人脸或亮光"],
      ["社交情绪", "吃奶时不看你的脸，哄不安静"],
    ],
  },
  {
    from: 2,
    to: 3,
    items: [
      ["大动作", "满两个月俯卧抬不起头"],
      ["精细动作", "手不放到嘴边，握不住东西"],
      ["语言", "不发出咕咕啊啊声，对声音没反应"],
      ["认知", "眼睛不追移动的玩具"],
      ["社交情绪", "不笑，也不看人脸"],
    ],
  },
  {
    from: 4,
    to: 5,
    items: [
      ["大动作", "满四个月竖抱头不稳，俯卧撑不起前臂"],
      ["精细动作", "不会伸手够玩具，不把手送到嘴边"],
      ["语言", "不咿呀发声，逗他也不出声"],
      ["认知", "不追视，见玩具没反应"],
      ["社交情绪", "不会笑出声，不主动看人"],
    ],
  },
  {
    from: 6,
    to: 8,
    items: [
      ["大动作", "满六个月不会翻身，扶坐头往后倒"],
      ["精细动作", "不伸手抓玩具，拿到东西不往嘴里放"],
      ["语言", "不咿呀学语，不用声音回应"],
      ["认知", "不追掉落的玩具，对躲猫猫没反应"],
      ["社交情绪", "不认生、不笑出声，对镜子没反应"],
    ],
  },
  {
    from: 9,
    to: 11,
    items: [
      ["大动作", "满九个月不会独坐，扶站不用腿撑"],
      ["精细动作", "不会换手，不会拇指食指捏小东西"],
      ["语言", "不重复音节（ba-ba），叫名字没反应"],
      ["认知", "当面藏的东西不会找，不模仿拍手"],
      ["社交情绪", "不认生、不伸手要抱，不看你指的东西"],
    ],
  },
  {
    from: 12,
    to: 14,
    items: [
      ["大动作", "满一岁不会扶站，也不会爬或滚"],
      ["精细动作", "不会拇指食指捏取，不会放进去再拿出来"],
      ["语言", "不会有意识叫爸爸妈妈，不用指、摇头、挥手"],
      ["认知", "当面藏的玩具不会找，不模仿动作"],
      ["社交情绪", "叫名字没反应，不玩拍手躲猫猫"],
    ],
  },
  {
    from: 15,
    to: 17,
    items: [
      ["大动作", "满一岁半不会独走，走路总踮脚或一瘸一拐"],
      ["精细动作", "不会叠两块积木，不会自己用勺子"],
      ["语言", "除了爸爸妈妈不会说别的词，不指东西给人看"],
      ["认知", "不知道杯子、电话怎么用"],
      ["社交情绪", "不模仿你，叫名字没反应"],
    ],
  },
  {
    from: 18,
    to: 23,
    items: [
      ["大动作", "满一岁半不会独走，不会扶栏杆上楼梯"],
      ["精细动作", "不会用勺自己吃，不会拿笔乱画"],
      ["语言", "不会说三个词，不指想要的东西"],
      ["认知", "不认识常见物品，不玩假装游戏"],
      ["社交情绪", "不看你的眼睛，不指有趣的东西给你看"],
    ],
  },
  {
    from: 24,
    to: 29,
    items: [
      ["大动作", "满两岁不会跑、不会双脚跳，走路常摔"],
      ["精细动作", "不会叠四块积木，不会翻书页"],
      ["语言", "不会说「妈妈抱」这种两个词的短句"],
      ["认知", "不玩假装游戏，不会按形状颜色放积木"],
      ["社交情绪", "不模仿大人和别的孩子，叫名字没反应"],
    ],
  },
  {
    from: 30,
    to: 35,
    items: [
      ["大动作", "不会双脚跳，走路总摔同一侧"],
      ["精细动作", "不会握笔涂画，不会拧瓶盖，吃饭送不进嘴"],
      ["语言", "三岁还说不出两个词的句子，陌生人听不懂"],
      ["认知", "不玩假装游戏，听不懂两步的指令"],
      ["社交情绪", "叫名字没反应、眼神不看人，不跟别的孩子玩"],
    ],
  },
  {
    from: 36,
    to: 36,
    items: [
      ["大动作", "满三岁不会双脚跳，走路总摔同一侧"],
      ["精细动作", "不会画圈，不会自己用勺子或杯子"],
      ["语言", "三岁还说不出两个词的句子，外人听不懂"],
      ["认知", "不玩假装游戏，不会按颜色分类"],
      ["社交情绪", "叫名字没反应、眼神不看人，不玩轮流的游戏"],
    ],
  },
];

const REGRESSION = "以前会的本事退步了（说话变少、走路变差）";

export function redFlagsForMonth(month: number): RedFlagSet {
  const m = Math.max(0, Math.min(36, Math.round(month)));
  const band = BANDS.find((entry) => m >= entry.from && m <= entry.to) ?? BANDS[BANDS.length - 1];
  return {
    month: m,
    items: band.items.map(([domain, text]) => ({ domain, text })),
    regression: REGRESSION,
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    reviewed: REVIEWED,
  };
}
