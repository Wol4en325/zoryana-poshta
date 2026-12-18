// Мінімальний QR-генератор: байтовий режим, рівень корекції L, версії 1–10.
// [кодових слів даних, слів корекції на блок, блоків]
const QR_L = [[19,7,1],[34,10,1],[55,15,1],[80,20,1],[108,26,1],[136,18,2],[156,20,2],[194,24,2],[232,30,2],[274,18,4]];
const QR_ALIGN = [[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];

function qrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const v = QR_L.findIndex((t, i) => bytes.length + (i < 9 ? 2 : 3) <= t[0]) + 1;
  if (!v) throw new Error("Посилання задовге для QR");
  const [total, ecLen, blocks] = QR_L[v - 1], bits = [];
  const put = (value, n) => { for (let i = n - 1; i >= 0; i--) bits.push((value >> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
  put(0, Math.min(4, total * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let pad = 0xEC; data.length < total; pad ^= 0xEC ^ 0x11) data.push(pad);

  // Рід–Соломон над GF(256)
  const exp = [], log = [];
  for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  const mul = (a, b) => a && b ? exp[(log[a] + log[b]) % 255] : 0;
  let gen = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = [...gen, 0];
    gen.forEach((g, j) => next[j + 1] ^= mul(g, exp[i]));
    gen = next;
  }
  const parts = [], ecs = [], short = Math.floor(total / blocks), longFrom = blocks - (total % blocks);
  for (let b = 0, at = 0; b < blocks; b++) {
    const chunk = data.slice(at, at += short + (b >= longFrom ? 1 : 0)), rem = Array(ecLen).fill(0);
    for (const d of chunk) {
      const f = d ^ rem.shift(); rem.push(0);
      gen.slice(1).forEach((g, j) => rem[j] ^= mul(g, f));
    }
    parts.push(chunk); ecs.push(rem);
  }
  const stream = [];
  for (let i = 0; i <= short; i++) parts.forEach(p => i < p.length && stream.push(p[i]));
  for (let i = 0; i < ecLen; i++) ecs.forEach(e => stream.push(e[i]));

  const n = 17 + 4 * v, m = Array.from({ length: n }, () => Array(n).fill(null));
  const set = (r, c, val) => { if (r >= 0 && c >= 0 && r < n && c < n) m[r][c] = val ? 1 : 0; };
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]])
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const d = Math.max(Math.abs(r - 3), Math.abs(c - 3));
      set(r0 + r, c0 + c, d !== 2 && d !== 4);
    }
  const align = QR_ALIGN[v - 1];
  for (const r of align) for (const c of align) {
    if (m[r][c] !== null) continue;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  }
  for (let i = 8; i < n - 8; i++) { if (m[6][i] === null) set(6, i, !(i % 2)); if (m[i][6] === null) set(i, 6, !(i % 2)); }
  // службові біти формату (рівень L, маска 0) та версії
  const bch = (value, poly, len) => { let r = value << len; for (let i = 31; i >= len; i--) if (r & (1 << i)) r ^= poly << (i - len); return (value << len) | r; };
  const format = bch(0b01000, 0x537, 10) ^ 0x5412;
  for (let i = 0; i < 15; i++) {
    const bit = (format >> i) & 1;
    if (i < 6) set(i, 8, bit); else if (i < 8) set(i + 1, 8, bit); else set(n - 15 + i, 8, bit);
    if (i < 8) set(8, n - 1 - i, bit); else if (i < 9) set(8, 7, bit); else set(8, 14 - i, bit);
  }
  set(n - 8, 8, 1);
  if (v >= 7) {
    const info = bch(v, 0x1F25, 12);
    for (let i = 0; i < 18; i++) { const bit = (info >> i) & 1, a = Math.floor(i / 3), b = n - 11 + i % 3; set(a, b, bit); set(b, a, bit); }
  }
  // дані зигзагом знизу вгору, з маскою
  let k = 0, up = true;
  for (let c = n - 1; c > 0; c -= 2) {
    if (c === 6) c--;
    for (let j = 0; j < n; j++) {
      const r = up ? n - 1 - j : j;
      for (const x of [c, c - 1]) {
        if (m[r][x] !== null) continue;
        const bit = k < stream.length * 8 ? (stream[k >> 3] >> (7 - (k & 7))) & 1 : 0;
        k++; m[r][x] = bit ^ ((r + x) % 2 === 0 ? 1 : 0);
      }
    }
    up = !up;
  }
  return m;
}

function drawQR(canvas, text, scale = 8) {
  const m = qrMatrix(text), side = (m.length + 8) * scale, g = canvas.getContext("2d");
  canvas.width = canvas.height = side;
  g.fillStyle = "#fff"; g.fillRect(0, 0, side, side);
  g.fillStyle = "#000";
  m.forEach((row, r) => row.forEach((v, c) => v && g.fillRect((c + 4) * scale, (r + 4) * scale, scale, scale)));
}
