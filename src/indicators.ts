export interface RSIResult {
  value: number;
  signal: "oversold" | "overbought" | "neutral";
}

export interface MACDResult {
  macd: number;
  signal: number;
  histogram: number;
  crossover: "bullish" | "bearish" | "none";
}

export interface BollingerResult {
  upper: number;
  middle: number;
  lower: number;
  price: number;
  signal: "above_upper" | "below_lower" | "neutral";
  bandwidth: number;
}

export interface IndicatorResult {
  rsi: RSIResult;
  macd: MACDResult;
  bollinger: BollingerResult;
  bullishCount: number;
  bearishCount: number;
  overallSignal: "BUY" | "SELL" | "NEUTRAL";
  strength: "STRONG" | "WEAK";
}

// RSI — Relative Strength Index
export function calcRSI(closes: number[], period = 14): RSIResult {
  if (closes.length < period + 1) throw new Error("Not enough data for RSI");

  let gains = 0;
  let losses = 0;

  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gains += diff;
    else losses += Math.abs(diff);
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;
  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const value = 100 - 100 / (1 + rs);

  return {
    value,
    signal: value < 30 ? "oversold" : value > 70 ? "overbought" : "neutral",
  };
}

// EMA helper
function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(values[i] * k + result[i - 1] * (1 - k));
  }
  return result;
}

// MACD — Moving Average Convergence Divergence
export function calcMACD(
  closes: number[],
  fast = 12,
  slow = 26,
  signal = 9
): MACDResult {
  if (closes.length < slow + signal)
    throw new Error("Not enough data for MACD");

  const emaFast = ema(closes, fast);
  const emaSlow = ema(closes, slow);
  const macdLine = emaFast.map((v, i) => v - emaSlow[i]);
  const signalLine = ema(macdLine.slice(slow - 1), signal);

  const lastMACD = macdLine[macdLine.length - 1];
  const lastSignal = signalLine[signalLine.length - 1];
  const prevMACD = macdLine[macdLine.length - 2];
  const prevSignal = signalLine[signalLine.length - 2];

  let crossover: MACDResult["crossover"] = "none";
  if (prevMACD <= prevSignal && lastMACD > lastSignal) crossover = "bullish";
  else if (prevMACD >= prevSignal && lastMACD < lastSignal) crossover = "bearish";

  return {
    macd: lastMACD,
    signal: lastSignal,
    histogram: lastMACD - lastSignal,
    crossover,
  };
}

// Bollinger Bands
export function calcBollinger(
  closes: number[],
  period = 20,
  stdDev = 2
): BollingerResult {
  if (closes.length < period) throw new Error("Not enough data for Bollinger");

  const slice = closes.slice(-period);
  const middle = slice.reduce((a, b) => a + b, 0) / period;
  const variance = slice.reduce((a, b) => a + Math.pow(b - middle, 2), 0) / period;
  const std = Math.sqrt(variance);

  const upper = middle + stdDev * std;
  const lower = middle - stdDev * std;
  const price = closes[closes.length - 1];
  const bandwidth = ((upper - lower) / middle) * 100;

  return {
    upper,
    middle,
    lower,
    price,
    bandwidth,
    signal:
      price > upper ? "above_upper" : price < lower ? "below_lower" : "neutral",
  };
}

// Combine all indicators into one signal
export function analyzeIndicators(closes: number[]): IndicatorResult {
  const rsi = calcRSI(closes);
  const macd = calcMACD(closes);
  const bollinger = calcBollinger(closes);

  let bullishCount = 0;
  let bearishCount = 0;

  // RSI signals
  if (rsi.signal === "oversold") bullishCount++;
  if (rsi.signal === "overbought") bearishCount++;

  // MACD signals
  if (macd.crossover === "bullish" || macd.histogram > 0) bullishCount++;
  if (macd.crossover === "bearish" || macd.histogram < 0) bearishCount++;

  // Bollinger signals
  if (bollinger.signal === "below_lower") bullishCount++;
  if (bollinger.signal === "above_upper") bearishCount++;

  let overallSignal: IndicatorResult["overallSignal"] = "NEUTRAL";
  if (bullishCount >= 2) overallSignal = "BUY";
  if (bearishCount >= 2) overallSignal = "SELL";

  const strength: IndicatorResult["strength"] =
    bullishCount === 3 || bearishCount === 3 ? "STRONG" : "WEAK";

  return { rsi, macd, bollinger, bullishCount, bearishCount, overallSignal, strength };
}
