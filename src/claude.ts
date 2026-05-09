import Anthropic from "@anthropic-ai/sdk";
import { IndicatorResult } from "./indicators";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function explainSignal(
  symbol: string,
  price: number,
  result: IndicatorResult
): Promise<string> {
  const prompt = `You are a professional crypto trading analyst. Analyze this signal and give a concise explanation in Russian.

Symbol: ${symbol}
Current Price: $${price.toFixed(2)}
Signal: ${result.overallSignal} (${result.strength})

Indicators:
- RSI: ${result.rsi.value.toFixed(1)} (${result.rsi.signal})
- MACD: histogram ${result.macd.histogram.toFixed(4)}, crossover: ${result.macd.crossover}
- Bollinger Bands: price is ${result.bollinger.signal}, bandwidth: ${result.bollinger.bandwidth.toFixed(1)}%
- Bullish signals: ${result.bullishCount}/3
- Bearish signals: ${result.bearishCount}/3

Write 2-3 sentences in Russian explaining:
1. Why this signal was generated
2. What traders should pay attention to
3. Any important risk note

Be concise and professional. No disclaimers about not being financial advice.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 300,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type === "text") return content.text;
  return "Анализ недоступен";
}
