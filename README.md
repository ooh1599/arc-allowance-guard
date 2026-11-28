# Allowance Guard

Allowance Guard helps you see which apps can spend your tokens, understand the risk in plain language, and remove or limit that access. It runs on Arc Testnet by default and can be switched to Arc Mainnet.

Built with [Arc Studio](https://studio.arc.io)

## Features

- Landing page with a read-only wallet address check (no connection needed)
- Dashboard with summary cards: approved apps, unlimited allowances, items to review
- Searchable, filterable allowance list (table on desktop, cards on mobile)
- Plain-language assessments with the evidence behind them. When there is not enough data it says "Unknown"
- Remove access, or edit the limit for token (ERC-20) allowances, with a review step before your wallet is asked
- Clear pending, confirmed, rejected and failed states for every transaction
- Mark apps you know and trust (stored only in your browser)
- Built-in "How it works" guide

## Tech stack

React, TypeScript, Vite, Tailwind CSS, wagmi, viem, ConnectKit

## Development

Prerequisites: [Bun](https://bun.sh)

```bash
bun install
bun run dev
bun run build
bun run check
```

### Environment variables

- `VITE_ARC_NETWORK` (optional): set to `mainnet` to use Arc Mainnet. Anything else, or unset, uses Arc Testnet. On mainnet every transaction uses real funds and cannot be undone.
