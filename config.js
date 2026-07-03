export const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,

  availabilityApiUrl: process.env.AVAILABILITY_API_URL,
  bookingApiUrl: process.env.BOOKING_API_URL,
  priceApiUrl: process.env.PRICE_API_URL,

  openaiApiKey: process.env.OPENAI_API_KEY,

  port: process.env.PORT || 3000
};
