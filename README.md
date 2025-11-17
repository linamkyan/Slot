# Slot Machine Game

A simple slot machine game built with PixiJS 7.

## How to Run

```bash
npm install
npm run dev
```

## Features

- 3x3 slot grid with 5 different symbols (🍒, 🍋, ⭐, 💎, 🔔)
- Animated spinning reels
- Win detection for horizontal lines
- Multiplier-based payouts (bet × symbol multiplier)
- Auto-spin functionality
- Fullscreen mode
- Starting balance: 1000 credits
- Fixed bet: 10 credits per spin

## Controls

- **SPIN button** - Start spinning the reels
- **AUTO button** - Enable/disable auto-spin mode
- **Fullscreen button** (top-right) - Toggle fullscreen mode

## Payout Table

- 🔔 🔔 🔔 = Bet × 50
- 💎 💎 💎 = Bet × 25
- ⭐ ⭐ ⭐ = Bet × 10
- 🍋 🍋 🍋 = Bet × 5
- 🍒 🍒 🍒 = Bet × 2

## Technical Details

- **Framework**: PixiJS 7.4.2
- **Language**: JavaScript (ES6+)
- **Build Tool**: Vite

## Project Structure

```
.
├── index.html    # Main HTML file
├── main.js       # Game logic and PixiJS implementation
├── package.json  # NPM dependencies
└── README.md     # This file
```