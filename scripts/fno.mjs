// Live futures and option prices for one stock from Upstox, for the trade setups. Read-only: nothing here can place an order.
import { readToken, contracts } from './upstox.mjs';
import { pickExpiry } from '../stock-scanner/fno.js';

const API = 'https://api.upstox.com/v2/', saved = new Map(), TTL = 5000;
async function ask(path, token) {
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error(`Upstox error ${r.status}`);
  return (await r.json()).data;
}
const side = (o) => { const m = o?.market_data, g = o?.option_greeks; return m?.ltp > 0 && g ? { price: m.ltp, bid: m.bid_price, ask: m.ask_price, oi: m.oi, delta: g.delta, gamma: g.gamma, theta: g.theta, iv: g.iv } : null; };

async function load(s) {
  const token = await readToken(); if (!token) throw new Error('no Upstox token');
  const c = (await contracts()).get(s); if (!c) throw new Error('unknown stock');
  const expiry = pickExpiry(Object.keys(c.futures).sort(), new Date(Date.now() + 19800e3).toISOString().slice(0, 10)); if (!expiry) throw new Error('no contract');
  const fut = c.futures[expiry];
  const [quote, chain] = await Promise.all([ask(`market-quote/quotes?instrument_key=${encodeURIComponent(fut.key)}`, token), ask(`option/chain?instrument_key=${encodeURIComponent(c.key)}&expiry_date=${expiry}`, token)]);
  const near = (chain || []).filter((x) => x.underlying_spot_price > 0).sort((a, b) => Math.abs(a.strike_price - a.underlying_spot_price) - Math.abs(b.strike_price - b.underlying_spot_price))[0];
  return { s, expiry, lot: fut.lot, spot: near?.underlying_spot_price || null, future: Object.values(quote || {})[0]?.last_price || null, strike: near?.strike_price || null, call: side(near?.call_options), put: side(near?.put_options) };
}

export async function fno(s) {
  let hit = saved.get(s);
  if (!hit || Date.now() - hit.at > TTL) { hit = { at: Date.now(), body: load(s) }; saved.set(s, hit); hit.body.catch(() => saved.delete(s)); }
  return hit.body;
}
