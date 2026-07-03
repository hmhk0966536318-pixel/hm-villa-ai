import { getAvailabilityResult, checkAvailability } from "./availability.js";
import { createBookingRequest } from "./booking.js";
import { getFaqReply } from "./faq.js";
import { askOpenAI, shouldUseOpenAI } from "./openai.js";
import {
  bookingTemplate,
  hasBookingForm,
  isBookingInquiry,
  normalizeDate,
  normalizeText
} from "./utils.js";

export async function routeMessage(userText) {
  const text = normalizeText(userText);

  const silentWords = [
    "好", "好的", "好的唷", "好喔", "好哦",
    "ok", "okay", "收到", "了解",
    "等等", "等一下", "討論", "討論一下",
    "我再想想", "我再看看",
    "謝謝", "謝謝你", "謝謝您",
    "感謝", "感謝你", "感謝您",
    "哈哈", "哈哈哈", "不會", "不客氣",
    "嗯", "嗯嗯", "可以"
  ];

  if (silentWords.includes(text)) return null;

  if (["真人", "小編", "有人嗎", "客服"].includes(text)) {
    return "您好😊 小編看到後會盡快協助您，請直接留下您的問題或需求。";
  }

  // 1. 客人回傳完整訂房格式，最高優先，避免被查房流程吃掉。
  if (hasBookingForm(userText)) {
    return await createBookingRequest(userText);
  }

  // 2. 客人說「我要訂房 + 日期」：先查房況。
  // 已滿：直接告知，不建單。
  // 可訂：回填寫格式。
  if (isBookingInquiry(userText) && normalizeDate(userText)) {
    const availability = await getAvailabilityResult(userText);

    if (!availability) return bookingTemplate("");

    if (!availability.bookable) {
      return availability.message;
    }

    return `${availability.message}

請填寫以下資料後回傳，渼寶會協助建立訂房需求：

入住日期：${availability.date}
入住人數：
包棟或單間：
房型需求：
聯絡電話：
訂房姓名：`;
  }

  // 3. 客人只說「我要訂房」，但沒有日期。
  if (isBookingInquiry(userText)) {
    return bookingTemplate("");
  }

  // 4. 單純日期或含日期文字：查房況。
  const availabilityReply = await checkAvailability(userText);
  if (availabilityReply) return availabilityReply;

  // 5. FAQ 固定回覆。
  const faqReply = getFaqReply(userText);
  if (faqReply) return faqReply;

  // 6. OpenAI 放最後，且只在特定情境啟動，避免亂回與燒額度。
  if (shouldUseOpenAI(userText)) {
    const aiReply = await askOpenAI(userText);
    if (aiReply) return aiReply;
  }

  // 7. 其它訊息不回覆，避免打擾小編人工聊天。
  return null;
}
