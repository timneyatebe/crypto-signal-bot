import { IndicatorResult } from "./indicators";
import { fmtPrice } from "./binance";

const API = `https://api.telegram.org/bot${process.env.BOT_TOKEN}`;

export async function sendSignal(
  chatId: string,
  symbol: string,
  price: number,
  result: IndicatorResult,
  explanation: string
): Promise<void> {
  const emoji = result.overallSignal === "BUY" ? "🟢" : result.overallSignal === "SELL" ? "🔴" : "🟡";
  const strengthEmoji = result.strength === "STRONG" ? "💪" : "👀";
  const coin = symbol.replace("USDT", "");

  const lines = [
    `${emoji} <b>${result.overallSignal} сигнал — ${coin}</b> ${strengthEmoji}`,
    ``,
    `💰 Цена: <b>${fmtPrice(price)}</b>`,
    `📊 Сила: <b>${result.strength}</b> (${Math.max(result.bullishCount, result.bearishCount)}/3 индикаторов)`,
    ``,
    `<b>Индикаторы:</b>`,
    `• RSI: <code>${result.rsi.value.toFixed(1)}</code> — ${formatRSI(result.rsi.signal)}`,
    `• MACD: ${formatMACD(result.macd.crossover, result.macd.histogram)}`,
    `• Bollinger: ${formatBollinger(result.bollinger.signal)}`,
    ``,
    `🤖 <b>AI анализ:</b>`,
    explanation,
    ``,
    `<i>${new Date().toLocaleString("ru", { timeZone: "Europe/Moscow" })} МСК</i>`,
  ];

  await sendMessage(chatId, lines.join("\n"));
}

export async function sendStartMessage(chatId: string, symbols: string[]): Promise<void> {
  const coins = symbols.map(s => s.replace("USDT", "")).join(", ");
  await sendMessage(chatId, [
    `🤖 <b>Signal Bot запущен!</b>`,
    ``,
    `Слежу за: <b>${coins}</b>`,
    `Таймфрейм: <b>15 минут</b>`,
    `Порог: <b>2 из 3 индикаторов</b>`,
    `Индикаторы: RSI, MACD, Bollinger Bands`,
    ``,
    `<i>Буду присылать сигналы когда появятся возможности.</i>`,
  ].join("\n"));
}

async function sendMessage(chatId: string, text: string): Promise<void> {
  const res = await fetch(`${API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
  if (!res.ok) {
    const err = await res.text();
    console.error("Telegram error:", err);
  }
}

function formatRSI(signal: string): string {
  if (signal === "oversold") return "📉 перепродан (бычий)";
  if (signal === "overbought") return "📈 перекуплен (медвежий)";
  return "➡️ нейтрально";
}

function formatMACD(crossover: string, histogram: number): string {
  if (crossover === "bullish") return "📈 бычье пересечение";
  if (crossover === "bearish") return "📉 медвежье пересечение";
  return histogram > 0 ? "➡️ выше сигнала" : "➡️ ниже сигнала";
}

function formatBollinger(signal: string): string {
  if (signal === "below_lower") return "📉 ниже нижней полосы (бычий)";
  if (signal === "above_upper") return "📈 выше верхней полосы (медвежий)";
  return "➡️ в канале";
}
