import OpenAI from "openai";
import { config } from "./config.js";
import { normalizeText } from "./utils.js";
import { logError, logStep } from "./logger.js";

const openai = config.openaiApiKey ? new OpenAI({ apiKey: config.openaiApiKey }) : null;

export function shouldUseOpenAI(userText) {
  const text = normalizeText(userText);

  // 只在這些較需要延伸回答的情境才呼叫 OpenAI
  const triggers = [
    "介紹",
    "附近",
    "景點",
    "美食",
    "推薦",
    "適合",
    "親子",
    "老人",
    "長輩",
    "行程",
    "怎麼玩",
    "特色",
    "環境",
    "雨天",
    "下雨",
    "宜蘭玩",
    "冬山玩"
  ];

  return triggers.some(key => text.includes(key));
}

export async function askOpenAI(userText) {
  try {
    if (!openai) {
      logStep("OpenAI未啟用", {});
      return null;
    }

    logStep("準備呼叫OpenAI", { userText });

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: `
你是禾渼會館的 LINE 小管家「渼寶」。

請使用繁體中文，語氣自然、簡短、像民宿小管家。

已知資訊：
- 禾渼會館位於宜蘭縣冬山鄉。
- 共有 5 間房，可包棟。
- 有戲水池，夏季開放並有遮陽。
- 有球池、嚕嚕車、親子設備。
- 有 KTV、麻將桌、約 30 坪客廳、電梯。
- 房內有浴缸，提供澡盆與消毒鍋。
- 不保證房況。
- 不直接成立訂房。
- 不亂報價格。
- 若牽涉房況、價格、付款、取消規則，請提醒以小編最後確認為主。

回答規則：
1. 回覆控制在 3 到 6 句。
2. 不要主動長篇介紹。
3. 不要一直叫客人留下資料，除非客人明確要訂房。
4. 如果不知道，請客人由小編協助確認。
`
        },
        {
          role: "user",
          content: userText
        }
      ]
    });

    const reply = response.output_text || null;
    logStep("OpenAI回覆完成", { reply });
    return reply;
  } catch (error) {
    logError("OpenAI 回覆失敗", error);
    return null;
  }
}
