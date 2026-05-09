# 📡 crypto-signal-bot

AI-powered crypto trading signal bot — analyzes BTC, ETH, SOL using RSI, MACD and Bollinger Bands every 15 minutes and sends Telegram alerts with Claude AI explanations.

## Features

- 📊 **3 indicators**: RSI (14), MACD (12/26/9), Bollinger Bands (20)
- 🎯 **Smart threshold**: signal fires when 2 out of 3 indicators agree
- 🤖 **AI explanations**: Claude analyzes each signal and explains it in plain Russian
- 📲 **Telegram alerts**: instant notifications with full breakdown
- 📝 **Signal log**: all signals saved to `signals.log` for analysis
- 🔄 **Anti-spam**: only sends when signal changes, not on every check

## Signal example

```
🟢 BUY сигнал — BTC 💪

💰 Цена: $67,420
📊 Сила: STRONG (3/3 индикаторов)

Индикаторы:
• RSI: 28.4 — перепродан (бычий)
• MACD: бычье пересечение
• Bollinger: ниже нижней полосы (бычий)

🤖 AI анализ:
BTC показывает признаки перепроданности — RSI на уровне 28 указывает на сильное давление продавцов, которое обычно предшествует отскоку...
```

## Setup

### 1. Get API keys

- **Telegram bot token** — [@BotFather](https://t.me/BotFather)
- **Telegram Chat ID** — [@userinfobot](https://t.me/userinfobot)
- **Anthropic API key** — [console.anthropic.com](https://console.anthropic.com)

### 2. Install

```bash
git clone https://github.com/timneyatebe/crypto-signal-bot.git
cd crypto-signal-bot
npm install
```

### 3. Configure

```bash
cp .env.example .env
# Fill in BOT_TOKEN, CHAT_ID, ANTHROPIC_API_KEY
```

### 4. Run

```bash
# Development
npm run dev

# Production
npm run build && npm start
```

## How it works

1. Every 15 minutes fetches 100 candles from Binance for BTC, ETH, SOL
2. Calculates RSI, MACD, and Bollinger Bands
3. If 2+ indicators agree → signal detected
4. Claude API generates a concise explanation
5. Signal sent to Telegram with full breakdown

## Project structure

```
src/
├── index.ts       — scheduler, main loop
├── binance.ts     — Binance API client
├── indicators.ts  — RSI, MACD, Bollinger Bands
├── claude.ts      — AI signal explanation
├── telegram.ts    — Telegram notifications
└── logger.ts      — signal logging
```

## Tech stack

- **Language**: TypeScript
- **Data**: Binance API (free, no key needed)
- **AI**: Anthropic Claude API
- **Alerts**: Telegram Bot API

## License

MIT
