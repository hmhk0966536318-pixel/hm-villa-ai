import { config } from "./config.js";

function normalizeDate(input) {
  const match = input.match(/(\d{1,2})[\/月](\d{1,2})/);
  if (!match) return null;

  const year = new Date().getFullYear();
  const month = String(match[1]).padStart(2, "0");
  const day = String(match[2]).padStart(2, "0");

  return `${year}/${month}/${day}`;
}

function getDateType(dateText, status = "") {
  if (status.includes("連假")) return "連假";
  if (status.includes("僅接包棟")) return "假日";

  const date = new Date(dateText);
  const day = date.getDay();

  if (day === 5) return "旺日";
  if (day === 6) return "假日";
  return "平日";
}

async function getVillaPriceText(dateType) {
  try {
    const res = await fetch(config.priceApiUrl);
    const prices = await res.json();

    const villa = prices.find(r => r["房型"] === "包棟");

    if (!villa) {
      return "🏡 包棟參考房價：請洽小編";
    }

    const price = villa[dateType];

    return `🏡 包棟參考房價：${price}元`;

  } catch (error) {
    console.error("房價表讀取失敗：", error);
    return "🏡 包棟參考房價：請洽小編";
  }
}

export async function checkAvailability(userText) {
  const date = normalizeDate(userText);
  if (!date) return null;

  try {
    const res = await fetch(config.availabilityApiUrl);
    const data = await res.json();

    const found = data.find((row) => row["日期"] === date);

    if (!found) {
      return `🌾 渼寶幫您收到 ${date} 的查詢囉！
目前系統尚未查到這天房況，請留下入住人數，小編協助確認😊`;
    }

    const status = found["狀態"] || "未標示";
    const note = found["備註"] ? `\n備註：${found["備註"]}` : "";

    if (status.includes("可預訂")) {
      const dateType = getDateType(date, `${status} ${note}`);
      const villaPriceText = await getVillaPriceText(dateType);

      return `🌾 渼寶幫您查詢到 ${date} 目前可預訂喔！

日期類型：${dateType}
${villaPriceText}

📌 如需單間訂房，歡迎告知入住人數及需求，小編將協助推薦合適房型與報價。

📌 實際成交價格與優惠方案，仍以小編最後確認為主。

若需保留，請留下入住人數及聯絡方式，小編協助您確認訂房😊${note}`;
    }

    if (status.includes("已訂")) {
      return `很抱歉，${date} 目前已訂出囉🥹\n\n歡迎提供其他日期，渼寶再幫您查詢。${note}`;
    }

    if (status.includes("不可訂") || status.includes("關閉")) {
      return `很抱歉，${date} 目前暫不開放預訂。\n\n歡迎提供其他日期，小編協助確認😊${note}`;
    }

    if (status.includes("僅接包棟")) {
      const rawNote = found["備註"] || "";
      const dateType = getDateType(date, `${status} ${rawNote}`);
      const villaPriceText = await getVillaPriceText(dateType);

      return `🌾 ${date} 目前僅接包棟，不開放單間訂房。

狀態：${status}
備註：${rawNote}
日期類型：${dateType}
${villaPriceText}

📌 實際成交價格與優惠方案，仍以小編最後確認為主。`;
    }

    return `🌾 渼寶幫您查詢 ${date}，目前狀態為：${status}。${note}`;
  } catch (error) {
    console.error("checkAvailability錯誤：", error);

    return "渼寶查詢房況時遇到一點小狀況🥹 請留下入住日期、人數及需求，小編會協助確認。";
  }
}
