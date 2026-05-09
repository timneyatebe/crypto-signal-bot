import "dotenv/config";
import { getCandles, getPrice } from "./binance";
import { analyzeIndicators } from "./indicators";
import { explainSignal } from "./claude";
import { sendSignal, sendStartMessage } from "./telegram";
import { logSignal } from "./logger";

const SYMBOLS = ["BTCUSDT", "ETHUSDT", "SOLUSDT"];
const INTERVAL = "15m";
const CHECK_INTERVAL_MS = 15 * 60 * 1000;
const CHAT_ID = process.env.CHAT_ID!;

// Track last signal per symbol to avoid spam
const lastSignal: Record<string, string> = {};

function validateEnv(): void {
  const required = ["BOT_TOKEN", "CHAT_ID", "ANTHROPIC_API_KEY"];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    throw new Error(`Missing env variables: ${missing.join(", ")}`);
  }
}

async function checkSymbol(symbol: string): Promise<void> {
  try {
    const candles = await getCandles(symbol, INTERVAL, 100);
    const closes = candles.map((c) => c.close);
    const price = await getPrice(symbol);
    const result = analyzeIndicators(closes);

    const coin = symbol.replace("USDT", "");
    console.log(
      `[${coin}] RSI: ${result.rsi.value.toFixed(1)} | MACD: ${result.macd.crossover} | BB: ${result.bollinger.signal} | Signal: ${result.overallSignal}`
    );

    // Only send if signal changed and is not neutral
    if (
      result.overallSignal !== "NEUTRAL" &&
      result.overallSignal !== lastSignal[symbol]
    ) {
      console.log(`📡 Signal detected for ${coin}: ${result.overallSignal} (${result.strength})`);

      const explanation = await explainSignal(symbol, price, result);
      await sendSignal(CHAT_ID, symbol, price, result, explanation);
      logSignal(symbol, price, result);

      lastSignal[symbol] = result.overallSignal;
    } else if (result.overallSignal === "NEUTRAL") {
      lastSignal[symbol] = "NEUTRAL";
    }
  } catch (e) {
    console.error(`[${symbol}] Error:`, e);
  }
}

async function runCheck(): Promise<void> {
  console.log(`\n⏰ ${new Date().toLocaleString("ru")} — Checking signals...`);
  await Promise.all(SYMBOLS.map(checkSymbol));
}

async function main(): Promise<void> {
  validateEnv();

  console.log("🤖 Crypto Signal Bot starting...");
  console.log(`   Symbols: ${SYMBOLS.join(", ")}`);
  console.log(`   Interval: ${INTERVAL}`);
  console.log(`   Check every: 15 minutes`);
  console.log(`   Threshold: 2/3 indicators\n`);

  await sendStartMessage(CHAT_ID, SYMBOLS);
  await runCheck();

  setInterval(runCheck, CHECK_INTERVAL_MS);
}

main().catch(console.error);
