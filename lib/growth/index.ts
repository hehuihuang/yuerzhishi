import { HEAD_LMS, LENGTH_LMS, WEIGHT_LMS, type Lms, type Sex } from "./who-lms";

export type { Sex } from "./who-lms";
export type Metric = "length" | "weight" | "head";

const TABLES: Record<Metric, Record<Sex, Lms[]>> = {
  length: LENGTH_LMS,
  weight: WEIGHT_LMS,
  head: HEAD_LMS,
};

/** z for the 3rd and 97th percentile of a normal distribution. */
const Z3 = -1.88079360815125;
const Z97 = 1.88079360815125;

export const MIN_MONTH = 0;
export const MAX_MONTH = 36;

export function clampMonth(month: number): number {
  if (!Number.isFinite(month)) return MIN_MONTH;
  return Math.min(MAX_MONTH, Math.max(MIN_MONTH, Math.round(month)));
}

export function lmsAt(metric: Metric, sex: Sex, month: number): Lms {
  const table = TABLES[metric][sex];
  return table[clampMonth(month)];
}

/** The measurement at a z-score, from WHO's LMS parameters. */
export function valueAtZ(metric: Metric, sex: Sex, month: number, z: number): number {
  const [l, m, s] = lmsAt(metric, sex, month);
  if (Math.abs(l) < 1e-9) return m * Math.exp(s * z);
  return m * Math.pow(1 + l * s * z, 1 / l);
}

/** z-score of a measured value against WHO's reference for that month and sex. */
export function zScore(metric: Metric, sex: Sex, month: number, value: number): number {
  const [l, m, s] = lmsAt(metric, sex, month);
  if (Math.abs(l) < 1e-9) return Math.log(value / m) / s;
  return (Math.pow(value / m, l) - 1) / (l * s);
}

function erf(x: number): number {
  // Abramowitz & Stegun 7.1.26, then the normal CDF.
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

export function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

/** Where a measured value sits among the same month and sex, in percentiles (0-100). */
export function percentileOf(metric: Metric, sex: Sex, month: number, value: number): number {
  return Math.min(99.9, Math.max(0.1, normalCdf(zScore(metric, sex, month, value)) * 100));
}

export type Band = { p3: number; p50: number; p97: number; metric: Metric; month: number; sex: Sex };

export function referenceBand(metric: Metric, sex: Sex, month: number): Band {
  const m = clampMonth(month);
  return {
    p3: valueAtZ(metric, sex, m, Z3),
    p50: valueAtZ(metric, sex, m, 0),
    p97: valueAtZ(metric, sex, m, Z97),
    metric,
    month: m,
    sex,
  };
}

/** Decimal places and the unit each metric is written with. */
export function metricFormat(metric: Metric): { decimals: number; unit: string; name: string } {
  if (metric === "weight") return { decimals: 2, unit: "kg", name: "体重" };
  if (metric === "head") return { decimals: 1, unit: "cm", name: "头围" };
  return { decimals: 1, unit: "cm", name: "身高" };
}

/** Plausible range for a typed number, used to catch a unit mistake, not to judge the child. */
export function plausibleRange(metric: Metric): [number, number] {
  if (metric === "weight") return [0.8, 40];
  if (metric === "head") return [25, 65];
  return [35, 130];
}

export type Birthday = { year: number; month: number; day: number };

/** Accepts 2024-05-01, 2024/5/1, 2024.5.1 and 20240501. */
export function parseBirthday(input: string): Birthday | null {
  const raw = (input || "").trim();
  if (!raw) return null;
  let y = 0;
  let m = 0;
  let d = 0;
  const compact = raw.match(/^(\d{4})(\d{2})(\d{2})$/);
  const spaced = raw.match(/^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/);
  if (compact) {
    y = Number(compact[1]);
    m = Number(compact[2]);
    d = Number(compact[3]);
  } else if (spaced) {
    y = Number(spaced[1]);
    m = Number(spaced[2]);
    d = Number(spaced[3]);
  } else {
    return null;
  }
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  if (y < 1990 || y > 2100) return null;
  return { year: y, month: m, day: d };
}

export function birthdayToDate(b: Birthday): Date {
  return new Date(Date.UTC(b.year, b.month - 1, b.day));
}

/** Completed months between the birthday and today (or a given day). */
export function monthAge(birthday: string, today: Date = new Date()): number | null {
  const b = parseBirthday(birthday);
  if (!b) return null;
  const start = birthdayToDate(b);
  const months =
    (today.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (today.getUTCMonth() - start.getUTCMonth()) -
    (today.getUTCDate() < start.getUTCDate() ? 1 : 0);
  return months < 0 ? -1 : months;
}

export function dayAge(birthday: string, today: Date = new Date()): number | null {
  const b = parseBirthday(birthday);
  if (!b) return null;
  const start = birthdayToDate(b);
  return Math.floor((today.getTime() - start.getTime()) / 86400000);
}

/** Where a value sits on a band drawn from p3 to p97, padded 15% each side. */
export function bandPosition(value: number, band: Band): number {
  const span = Math.max(0.0001, band.p97 - band.p3);
  const lo = band.p3 - span * 0.15;
  const hi = band.p97 + span * 0.15;
  return Math.min(100, Math.max(0, ((value - lo) / (hi - lo)) * 100));
}

export function fmtValue(metric: Metric, value: number): string {
  return value.toFixed(metricFormat(metric).decimals);
}

export type Stage = {
  id: string;
  label: string;
  from: number;
  to: number;
  note: string[];
  eat: string[];
  do: string[];
};

/** The month-by-month guidance the home tool shows, in stages a parent can use. */
export const STAGES: Stage[] = [
  {
    id: "m0-1",
    label: "0–1个月",
    from: 0,
    to: 1,
    note: [
      "脐带残端保持干燥、等它自然脱落，尿布边别盖住它。",
      "黄疸多在出生后两三天出现、一两周消退；手脚心也发黄或吃睡明显变差时就医。",
      "睡觉仰卧，床上不放枕头、被褥堆和软玩具，衣服比大人多一件就够。",
    ],
    eat: [
      "母乳按需喂，一天大约8到12次，看吞咽声和每天六片以上湿尿布判断吃够。",
      "配方奶按罐上说明的比例冲，不额外加水稀释。",
      "出生几天后开始每天补维生素D 400国际单位，具体遵医嘱。",
    ],
    do: [
      "清醒时每天趴几次，从一两分钟开始，全程有人看着。",
      "多面对面说话、让他看脸和黑白卡，距离20到30厘米。",
      "出生后42天做首次体检，把听力和髋关节筛查一起做了。",
    ],
  },
  {
    id: "m2-3",
    label: "2–3个月",
    from: 2,
    to: 3,
    note: [
      "开始出现社会性微笑，逗他会用表情回应。",
      "后囟多在两三个月闭合，头围每月量一次记下来。",
      "趴着时能短暂抬头；练趴要在硬一些的垫子上，别在软床上。",
    ],
    eat: [
      "仍然只吃奶，夜里喂奶次数会慢慢减少。",
      "不加水、果汁、米粉，奶里的水分足够了。",
      "吐奶频繁就喂后竖抱拍嗝二十分钟再放下。",
    ],
    do: [
      "每天累计趴10到20分钟，分成几次，比一次趴很久容易。",
      "在耳边轻摇摇铃看他转头找声音，左右两边都试。",
      "把吃、玩、睡的顺序固定下来，晚上关灯，帮他分清昼夜。",
    ],
  },
  {
    id: "m4-5",
    label: "4–5个月",
    from: 4,
    to: 5,
    note: [
      "会翻身了，换尿布时手别离开，床边加护栏。",
      "开始流口水、见什么咬什么，牙胶可以冷藏后给他咬。",
      "五个月还不会追视、对大声没反应，要问儿科医生。",
    ],
    eat: [
      "母乳或配方奶仍是全部营养，一天大约五到六次。",
      "别把米粉冲进奶瓶里喂，等加辅食时用勺子。",
      "看加辅食的信号：能靠坐、挺舌反射消失、对大人的饭感兴趣。",
    ],
    do: [
      "拉着他的小手慢慢坐起，看他能不能自己稳住头，每天几次。",
      "给不同材质、不同声音的玩具抓握，两只手换着来。",
      "睡前固定程序：洗澡、喂奶、关灯，顺序别每天变。",
    ],
  },
  {
    id: "m6-8",
    label: "6–8个月",
    from: 6,
    to: 8,
    note: [
      "能独坐或靠坐，别把他单独留在床、沙发、换尿布台上。",
      "开始认人，见生人哭是正常的分离焦虑，离开前跟他说一声。",
      "发烧或拉肚子时看尿量，尿明显变少要就医。",
    ],
    eat: [
      "满6个月加辅食，第一口用强化铁的米粉，一勺起步、由稀到稠。",
      "每三五天加一种新食物，加新的那几天留意皮疹和腹泻。",
      "奶量保持每天600到800毫升，辅食不能顶掉奶。",
    ],
    do: [
      "坐餐椅吃辅食，用学饮杯练喝水。",
      "玩藏猫猫、用布盖住玩具让他找，理解东西不见了还在。",
      "每天出门走走，晒背不晒脸，避开正午。",
    ],
  },
  {
    id: "m9-11",
    label: "9–11个月",
    from: 9,
    to: 11,
    note: [
      "会爬、会扶站，桌角、插座、抽屉都包好、锁好。",
      "见什么都往嘴里放，硬币、纽扣、磁力珠收起来。",
      "九个月还坐不稳、不发声、不抓东西，要问医生。",
    ],
    eat: [
      "辅食一天两到三餐，加肉泥、蛋黄、深色蔬菜。",
      "把食物切成手指条让他自己抓着吃，练咀嚼也练手。",
      "一岁前不加盐、不加糖、不吃蜂蜜。",
    ],
    do: [
      "玩放进拿出的盒子，把小东西投进大口瓶里。",
      "扶着他走几步，不用学步车。",
      "每天读绘本，指着图说出名称，等他发出声音回应。",
    ],
  },
  {
    id: "m12-14",
    label: "12–14个月",
    from: 12,
    to: 14,
    note: [
      "多数开始独走或扶走，摔倒是常态，活动区铺软垫。",
      "会爬高、会开抽屉，家里再排查一遍。",
      "15个月还不会走、不会用手指物，要问医生。",
    ],
    eat: [
      "三餐跟大人同一时间，奶每天400到500毫升。",
      "想继续母乳可以，但辅食要占主食的位置。",
      "给他一把勺子自己吃，弄脏了再收拾，别抢过来喂。",
    ],
    do: [
      "教他指物、挥手再见、拍手，一次教一个。",
      "给粗蜡笔在纸上涂，别纠正画得像不像。",
      "每天户外走一走，扶着上下台阶练平衡。",
    ],
  },
  {
    id: "m15-17",
    label: "15–17个月",
    from: 15,
    to: 17,
    note: [
      "会说的词从几个到十几个，能听懂简单指令。",
      "开始试探边界，用简短明确的“不可以”代替长篇解释。",
      "发烧时别捂汗，衣服比平时少一件，多喝水。",
    ],
    eat: [
      "三餐加两次点心，点心放在两餐中间，别挨着饭。",
      "每天一个鸡蛋、一份肉或鱼、一份蔬菜和一份水果。",
      "少喝果汁，整个水果更好，纤维和咀嚼都在。",
    ],
    do: [
      "玩套圈、叠积木，练两只手配合。",
      "让他帮忙递东西、把玩具放回筐里。",
      "睡前讲同一个故事，重复给他安全感。",
    ],
  },
  {
    id: "m18-20",
    label: "18–20个月",
    from: 18,
    to: 20,
    note: [
      "词汇在爆发，一天可能学几个新词，多跟他说。",
      "会跑会踢，出门牵手，别在马路边放开。",
      "20个月还不会有意识地叫爸爸妈妈，要问医生。",
    ],
    eat: [
      "食物切小，别给整颗坚果、果冻、整颗葡萄。",
      "让他用杯子喝水，洒了再练。",
      "每天奶300到400毫升，其余靠三餐。",
    ],
    do: [
      "玩配对：一样的放一起、大的放大的上面。",
      "教他说“要”“不要”，比哭闹好使。",
      "每天户外跑跳至少一小时。",
    ],
  },
  {
    id: "m21-23",
    label: "21–23个月",
    from: 21,
    to: 23,
    note: [
      "会说两三个词的短句，能指出自己的身体部位。",
      "有了“我的”的意识，和小朋友抢玩具是正常阶段。",
      "睡前别玩得太兴奋，留出安静下来的时间。",
    ],
    eat: [
      "三餐为主，跟家人吃一样的菜，少放盐。",
      "让他自己决定吃多少，别追着喂。",
      "每天一份深色蔬菜，一份肉或豆制品。",
    ],
    do: [
      "玩假装游戏：喂娃娃、打电话。",
      "一起收玩具，给每样东西一个固定位置。",
      "读绘本时问“这是什么”，等他自己说。",
    ],
  },
  {
    id: "m24-29",
    label: "24–29个月",
    from: 24,
    to: 29,
    note: [
      "会双脚跳、扶栏杆上下楼梯。",
      "两岁前后做一次口腔检查，用米粒大的含氟牙膏刷牙。",
      "发脾气时先保证安全，等他平静下来再讲。",
    ],
    eat: [
      "每天奶约300毫升，可以换成鲜奶。",
      "三餐规律，点心一天两次，别随时给零食。",
      "每周吃两次鱼，去净鱼刺。",
    ],
    do: [
      "玩拼图、串大珠子，练精细动作。",
      "教他说出情绪：“你生气了”。",
      "跑、跳、扔球，每天有出汗的机会。",
    ],
  },
  {
    id: "m30-35",
    label: "30–35个月",
    from: 30,
    to: 35,
    note: [
      "会骑三轮车、单脚站一会儿。",
      "能说完整句子，陌生人能听懂大半。",
      "三岁前做一次视力筛查，看有没有斜视、近视风险。",
    ],
    eat: [
      "跟大人同桌吃饭，自己用勺和叉。",
      "控制甜饮料和糖，水果代替甜点。",
      "每天一份蛋白质、一份奶、两份蔬菜。",
    ],
    do: [
      "玩需要轮流的游戏，练等待。",
      "教数数1到10、认颜色，在生活里数（几个杯子、几级台阶）。",
      "睡前让他自己挑一本书。",
    ],
  },
  {
    id: "m36",
    label: "36个月",
    from: 36,
    to: 36,
    note: [
      "三岁前后做入园体检，查视力、听力、牙齿。",
      "会自己穿脱简单的衣服，洗手还要提醒。",
      "说话不清楚、走路常摔，要问医生。",
    ],
    eat: [
      "三餐两点，奶每天300到500毫升。",
      "少盐少糖，跟家人一样的饭菜。",
      "让孩子参与摆碗筷，吃得更愿意。",
    ],
    do: [
      "玩有简单规则的游戏，比如红绿灯。",
      "练自己上厕所、穿鞋。",
      "每天至少一小时户外，晒太阳。",
    ],
  },
];

export function stageFor(month: number): Stage {
  const m = clampMonth(month);
  return STAGES.find((s) => m >= s.from && m <= s.to) ?? STAGES[STAGES.length - 1];
}
