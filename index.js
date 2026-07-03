import express from "express";
import crypto from "crypto";
import { config } from "./config.js";
import { routeMessage } from "./router.js";
import { logError, logStep } from "./logger.js";

const app = express();
app.use(express.json());

function checkSignature(req) {
  const signature = req.headers["x-line-signature"];
  const body = JSON.stringify(req.body);

  const hash = crypto
    .createHmac("SHA256", config.channelSecret)
    .update(body)
    .digest("base64");

  return hash === signature;
}

async function replyMessage(replyToken, message) {
  await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.channelAccessToken}`
    },
    body: JSON.stringify({
      replyToken,
      messages: [{ type: "text", text: message }]
    })
  });
}

app.get("/", (req, res) => {
  res.send("禾渼會館 渼寶小管家 V6.0.4 運作中 🌾");
});

app.post("/webhook", async (req, res) => {
  if (!checkSignature(req)) {
    return res.status(401).send("Invalid signature");
  }

  const events = req.body.events || [];

  for (const event of events) {
    if (event.type !== "message" || event.message.type !== "text") continue;

    const userText = event.message.text;
    logStep("收到 LINE 訊息", { userText });

    try {
      const reply = await routeMessage(userText);

      if (reply) {
        await replyMessage(event.replyToken, reply);
        logStep("已回覆 LINE", { reply });
      } else {
        logStep("不回覆，交給小編或忽略", { userText });
      }
    } catch (error) {
      logError("處理 LINE 訊息失敗", error);
      await replyMessage(event.replyToken, "渼寶目前有點忙碌🥹 小編看到後會盡快協助您。");
    }
  }

  res.sendStatus(200);
});

app.listen(config.port, () => {
  console.log(`Meibao bot V6.0.4 running on port ${config.port}`);
});
