import { IndicatorResult } from "./indicators";
import * as fs from "fs";

const LOG_FILE = "signals.log";

export function logSignal(
  symbol: string,
  price: number,
  result: IndicatorResult
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    symbol,
    price,
    signal: result.overallSignal,
    strength: result.strength,
    rsi: result.rsi.value.toFixed(2),
    macd_histogram: result.macd.histogram.toFixed(6),
    bollinger_signal: result.bollinger.signal,
    bullish: result.bullishCount,
    bearish: result.bearishCount,
  };

  const line = JSON.stringify(entry) + "\n";
  fs.appendFileSync(LOG_FILE, line);
  console.log(`[LOG] ${entry.timestamp} | ${symbol} | ${result.overallSignal} | $${price.toFixed(2)}`);
}
