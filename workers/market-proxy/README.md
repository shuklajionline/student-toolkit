# Market proxy

Gives the stock scanner live NSE prices. Browsers cannot call Yahoo Finance directly, so this Worker does. It needs no key.

## Run on this computer

```
node scripts/serve-stock-scanner.mjs
```

Open http://localhost:4173/stock-scanner/ (add `#us` for the US market). This also streams prices trade by trade through `scripts/price-stream.mjs`, and updates the daily NSE data by itself.

## Upstox (Indian stocks, this computer only)

Put a read-only Upstox Analytics Token in `private/broker-keys.env` as `UPSTOX_ANALYTICS_TOKEN=...`. It lasts one year. Without it, or if Upstox refuses it, the page uses Yahoo. The file is ignored by git and never served. Do not show Upstox data on a public site without checking its terms.

## Finnhub (US stocks, this computer only)

Put a free Finnhub key in `private/broker-keys.env` as `FINNHUB_API_KEY=...`. It adds near-instant trades for up to 50 US stocks: the open chart and the tiles first. Yahoo still runs alongside it, and carries on alone if Finnhub stops. The free plan is for personal use.

## Deploy

1. From this folder: `npx wrangler login`, then `npx wrangler deploy`.
2. Copy the `https://student-toolkit-market.<your-subdomain>.workers.dev` URL it prints into `MARKET_API` in `/stock-scanner/feed.js`.
3. When the page works on the live site, remove its `noindex` tag.

This Worker only answers refreshes. Trade-by-trade streaming works on the local server only; online it needs a server that keeps connections open.

## Daily NSE data

NSE publishes FII/DII activity, open interest and delivery once a day, after the close. The GitHub job `.github/workflows/market-data.yml` runs `scripts/build-market.js` each trading evening and publishes the result. It only replaces the data once all of NSE's files for the day are out. If it warns that the stock list changed, deploy the Worker again.

Yahoo Finance is an unofficial source: it can be delayed, change or block requests. A busy public site should use a licensed data feed.
