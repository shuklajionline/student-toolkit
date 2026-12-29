// Turns a setup in a share into what it would mean for one futures lot or one bought option. Plain arithmetic, no forecasts.
const DAY = 86400e3;
// Monthly contracts get jumpy in their last days and stock contracts end in delivery of shares, so use the next one then.
export const pickExpiry = (list, day) => list.find((e) => (Date.parse(e) - Date.parse(day)) / DAY >= 5) || null;

// Rupees made or lost by one lot between the entry and a level.
export const perLot = (q, level, lot) => q.d * (level - q.entry) * lot;

// Option price if the share moves to a level soon, from the option's own delta and gamma. Ignores time passing and changes in volatility.
export function optionAt(o, spot, level) { const x = level - spot; return Math.max(0.05, o.price + o.delta * x + 0.5 * o.gamma * x * x); }

// live is the answer of /api/fno, or null when only the daily lot size is known.
export function table(q, lot, expiry, live, { money, day }) {
  const sign = (n) => `<span class="${n >= 0 ? 'u' : 'd'}">${n >= 0 ? '+' : '−'}${money(Math.abs(Math.round(n)), 0)}</span>`, levels = [q.stop, q.t1, q.t2];
  const running = q.state === 'open' || q.state === 'new', now = running ? live : null, gap = now?.future && now.spot ? now.future - now.spot : null;
  const row = (name, sub, cells) => `<tr><th scope="row">${name}<small>${sub}</small></th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
  const futures = row(`${q.d > 0 ? 'Buy' : 'Sell'} futures`, now?.future ? `Now ${money(now.future)}` : `${day(expiry)} expiry`, levels.map((l) => `${sign(perLot(q, l, lot))}${gap === null ? '' : `<small>at ${money(l + gap)}</small>`}`));
  const o = now?.spot && (q.d > 0 ? now.call : now.put); let options = '', notes = '';
  if (o) {
    options = row(`Buy ${now.strike} ${q.d > 0 ? 'call' : 'put'}`, `Now ${money(o.price)}`, levels.map((l) => { const p = optionAt(o, now.spot, l); return `${sign((p - o.price) * lot)}<small>about ${money(p)}</small>`; }));
    const spread = o.ask > 0 && o.bid > 0 ? ((o.ask - o.bid) / o.price) * 100 : null;
    notes = ` One option lot costs ${money(o.price * lot, 0)}, which is also the most it can lose. It loses about ${money(Math.abs(o.theta) * lot, 0)} a day if the share does not move.${spread === null ? ' There is no buyer and seller quote right now.' : spread > 2 ? ` <b>The gap between its buy and sell price is wide, ${spread.toFixed(1)}%, and every trade pays it.</b>` : ''} Option figures are counted from now, not from the entry, and are estimates.`;
  }
  return `<h3>In futures and options</h3><p>One lot is ${lot.toLocaleString('en-IN')} shares, worth ${money(q.entry * lot, 0)}. Contract ends ${day(expiry)}.</p><div class="fo"><table><thead><tr><th scope="col">One lot</th><th scope="col">Stop</th><th scope="col">Target 1</th><th scope="col">Target 2</th></tr></thead><tbody>${futures}${options}</tbody></table></div><p>${options ? '' : running ? '' : 'This setup is over, so live option prices are not shown. '}Before brokerage and tax. A sudden jump past the stop can lose more in futures. Closing half at target 1 needs at least two lots.${notes}</p>`;
}
