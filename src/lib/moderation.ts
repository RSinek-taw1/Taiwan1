// High-risk illegal keyword filter (first-line defense against illegal use)
const PROHIBITED_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /(大麻|安非他命|海洛因|古柯鹼|K他命|搖頭丸|毒咖啡包|喪屍煙彈|依托咪酯|賣毒|買毒)/i,
    reason: "內容疑似涉及違法毒品相關字眼",
  },
  {
    pattern: /(援交|買春|賣春|性交易|全套服務|半套服務|外送茶|喝茶吃魚|約砲收費)/i,
    reason: "內容疑似涉及違法性交易相關字眼",
  },
  {
    pattern: /(人頭帳戶|收購存摺|洗錢|代辦貸款抽成|保證獲利|穩賺不賠|地下簽賭|博弈代操|詐騙車手)/i,
    reason: "內容疑似涉及詐騙、賭博或非法金融交易",
  },
  {
    pattern: /(改造槍枝|賣槍|黑槍|土製炸彈)/i,
    reason: "內容疑似涉及違法槍械或危險物品",
  },
];

export function checkProhibitedContent(...texts: Array<string | undefined | null>): {
  blocked: boolean;
  reason?: string;
} {
  const combined = texts.filter(Boolean).join(" ");
  for (const rule of PROHIBITED_PATTERNS) {
    if (rule.pattern.test(combined)) {
      return {
        blocked: true,
        reason: `${rule.reason}，依平台規範禁止發佈。若有不法行為，用戶須自負完全法律責任。`,
      };
    }
  }
  return { blocked: false };
}
