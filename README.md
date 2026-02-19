# Kalshi vs Polymarket Spread Finder

A lightweight Node.js website that:

1. Pulls open markets from **Kalshi** and **Polymarket**.
2. Normalizes market questions to find likely cross-venue matches.
3. Computes YES-price spreads and shows opportunities above a threshold.

## Run locally

```bash
npm start
```

Open `http://localhost:3000`.

## Test

```bash
npm test
```

## Notes

- This is an informational scanner, not investment advice.
- Matching by normalized question text is heuristic and may miss/overmatch markets.
