// Yahoo Finance's public price stream, read straight by the browser. About one update a second for each symbol that trades, up to 100 symbols.
// Fields: 1 symbol, 2 price, 3 time in ms, 7 market hours (1 = regular trading).
export function decode(b) {
  let i = 0; const out = {}, view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const varint = () => { let r = 0n, s = 0n, x; do { if (i >= b.length) throw new Error('cut short'); x = b[i++]; r |= BigInt(x & 127) << s; s += 7n; } while (x & 128); return r; };
  while (i < b.length) {
    const key = Number(varint()), field = key >> 3, wire = key & 7;
    if (wire === 0) { const v = varint(); out[field] = field === 3 ? Number((v >> 1n) ^ -(v & 1n)) : Number(v); }
    else if (wire === 5) { out[field] = view.getFloat32(i, true); i += 4; }
    else if (wire === 1) i += 8;
    else if (wire === 2) { const n = Number(varint()); if (field === 1) out[1] = new TextDecoder().decode(b.subarray(i, i + n)); i += n; }
    else throw new Error('unknown field type');
  }
  return out;
}

// Calls tick(symbol, price, time in ms, regular hours). Returns a function that stops it. Reconnects by itself, waiting longer after each failure.
export function yahooStream(symbols, tick) {
  let ws, timer, over = false, wait = 3000;
  const connect = () => {
    ws = new WebSocket('wss://streamer.finance.yahoo.com/?version=2');
    ws.onopen = () => ws.send(JSON.stringify({ subscribe: symbols }));
    ws.onmessage = (e) => {
      try {
        const d = decode(Uint8Array.from(atob(JSON.parse(e.data).message), (c) => c.charCodeAt(0)));
        if (d[1] && d[2] > 0 && d[3] > 0) { wait = 3000; tick(d[1], Math.round(d[2] * 100) / 100, d[3], d[7] === 1); }
      } catch { /* skip a message that cannot be read */ }
    };
    ws.onclose = () => { if (!over) { timer = setTimeout(connect, wait); wait = Math.min(60000, wait * 2); } };
    ws.onerror = () => {};
  };
  connect();
  return () => { over = true; clearTimeout(timer); ws.close(); };
}
