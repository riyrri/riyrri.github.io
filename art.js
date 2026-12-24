// All pixel art on the site is drawn here in code, at low resolution, then scaled up.
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, t) => a + (b - a) * t;
const hash = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// value noise that repeats every `per` cells across, so layers can loop
function noise(x, y, s, per) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = k => ((k % per) + per) % per;
  return mix(mix(hash(m(i), j, s), hash(m(i + 1), j, s), u), mix(hash(m(i), j + 1, s), hash(m(i + 1), j + 1, s), u), v);
}
const fbm = (x, y, s, per = 1e6) => noise(x, y, s, per) * .5 + noise(x * 2, y * 2, s + 1, per * 2) * .27 + noise(x * 4, y * 4, s + 2, per * 4) * .15 + noise(x * 8, y * 8, s + 3, per * 8) * .08;
function paint(c, f) { // f(x,y) gives a hex colour or nothing
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), a = d.data, memo = {};
  for (let j = 0, p = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, p += 4) { const h = f(i, j); if (h) { const q = memo[h] ||= rgb(h); a[p] = q[0]; a[p + 1] = q[1]; a[p + 2] = q[2]; a[p + 3] = 255; } }
  x.putImageData(d, 0, 0); return c;
}
const pen = c => { const x = c.getContext('2d'); return (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a | 0, b | 0, w, h); }; };

/* sprites: draw blocks, then trace an outline around them */
function sprite(w, h, draw, line = '#1a1220') {
  const c = cv(w + 2, h + 2), x = c.getContext('2d'); x.translate(1, 1); draw(pen(c)); x.setTransform(1, 0, 0, 1, 0, 0);
  if (line) { const d = x.getImageData(0, 0, c.width, c.height).data, on = (i, j) => i >= 0 && j >= 0 && i < c.width && j < c.height && d[(j * c.width + i) * 4 + 3] > 0;
    x.fillStyle = line; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) x.fillRect(i, j, 1, 1); }
  return c;
}
const map = (rows, pal, line = null) => sprite(rows[0].length, rows.length, r => rows.forEach((s, j) => [...s].forEach((k, i) => pal[k] && r(i, j, 1, 1, pal[k]))), line);
const FUR = '#4b4754', LIT = '#6a6576', SHA = '#35313f', EAR = '#f08fa8', SCARF = '#ffd23f';
const catRun = f => sprite(29, 19, r => {
  const legs = [[6, 9, 17, 20], [9, 11, 15, 17], [4, 7, 20, 23]][f], len = f === 2 ? 2 : 4;
  r(4, 9, 4, 2, FUR); r(2, 6, 3, 4, FUR); r(1, 3, 2, 4, FUR); r(1, 2, 2, 1, LIT);
  legs.forEach((x, i) => { r(x, 14, 2, len, i % 2 ? FUR : SHA); r(x, 13 + len, 3, 1, i % 2 ? LIT : SHA); });
  r(6, 8, 15, 6, FUR); r(7, 7, 12, 1, LIT); r(7, 13, 13, 1, SHA);
  r(17, 3, 11, 8, FUR); r(18, 2, 9, 1, LIT); r(17, 0, 1, 3, FUR); r(18, 1, 2, 2, EAR); r(20, 2, 1, 1, FUR); r(27, 0, 1, 3, FUR); r(25, 1, 2, 2, EAR); r(24, 2, 1, 1, FUR);
  r(20, 5, 2, 3, '#fff'); r(25, 5, 2, 3, '#fff'); r(21, 6, 1, 2, '#1a1220'); r(26, 6, 1, 2, '#1a1220'); r(23, 8, 1, 1, EAR);
  r(17, 11, 9, 2, SCARF); r(14, 11, 3, 2, SCARF); r(13, 12, 2, 2, '#e0a81e');
});
const catSit = shut => sprite(24, 28, r => {
  r(18, 22, 4, 3, FUR); r(20, 17, 3, 6, FUR); r(19, 14, 3, 4, FUR); r(19, 13, 2, 1, LIT);
  r(7, 14, 11, 12, FUR); r(6, 18, 13, 8, FUR); r(10, 17, 5, 7, LIT); r(12, 21, 1, 6, SHA); r(6, 26, 6, 2, LIT); r(13, 26, 6, 2, LIT);
  r(4, 5, 17, 9, FUR); r(5, 4, 15, 1, LIT); r(6, 14, 13, 1, SHA);
  r(4, 0, 1, 5, FUR); r(5, 1, 1, 4, FUR); r(6, 2, 1, 3, FUR); r(7, 3, 1, 2, FUR); r(5, 2, 1, 3, EAR); r(6, 3, 1, 2, EAR);
  r(20, 0, 1, 5, FUR); r(19, 1, 1, 4, FUR); r(18, 2, 1, 3, FUR); r(17, 3, 1, 2, FUR); r(19, 2, 1, 3, EAR); r(18, 3, 1, 2, EAR);
  if (shut) { r(7, 9, 4, 1, '#1a1220'); r(14, 9, 4, 1, '#1a1220'); } else { r(7, 7, 4, 4, '#fff'); r(14, 7, 4, 4, '#fff'); r(9, 8, 2, 2, '#1a1220'); r(14, 8, 2, 2, '#1a1220'); }
  r(12, 11, 1, 1, EAR); r(6, 14, 13, 2, SCARF); r(11, 16, 3, 3, SCARF); r(12, 17, 1, 1, '#d2601a');
});
const HEART = ['.xx.xx.', 'xwxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
const STAR = ['.....x.....', '.....x.....', '....xwx....', '....xwx....', 'xxxxwwwxxxx', '.xxwwwwwxx.', '..xxwwwxx..', '..xxwwwxx..', '..xxxxxxx..', '.xxx...xxx.', '.x.......x.'];
const S = {
  run: () => catRun(0), sit: () => catSit(0),
  heart: () => map(HEART, { x: '#f2557f', w: '#fff' }, '#1a1220'), lost: () => map(HEART, { x: '#4a5b80', w: '#4a5b80' }, '#1a1220'),
  star: () => map(STAR, { x: '#ffd23f', w: '#fff6c4' }, '#7a4a10'),
  cursor: () => map(['x.........', 'xx........', 'xxx.......', 'xxxx......', 'xxxxx.....', 'xxxxxx....', 'xxxxxxx...', 'xxxxxxxx..', 'xxxxxxxxx.', 'xxxxxx....', 'xx.xxx....', 'x...xxx...', '....xxx...', '.....xx...'], { x: '#fff' }, '#1b4fa0'),
  expand: () => map(['....xxxx', '......xx', '.....x.x', '....x..x', 'x..x....', 'x.x.....', 'xx......', 'xxxx....'], { x: '#fff' }),
  folder: () => sprite(34, 26, r => { r(2, 1, 12, 4, '#f5dc4c'); r(2, 4, 29, 20, '#cda92a'); r(0, 9, 32, 16, '#ffe95e'); r(0, 9, 32, 2, '#fff8b8'); for (let j = 12; j < 24; j++) for (let i = j % 2; i < 32; i += 2) r(i, j, 1, 1, '#f1cf3c'); r(0, 24, 32, 1, '#b08a1c'); }),
  pad: () => sprite(34, 22, r => { r(4, 1, 26, 11, '#eceaf0'); r(1, 4, 32, 11, '#eceaf0'); r(0, 9, 9, 10, '#eceaf0'); r(25, 9, 9, 10, '#eceaf0'); r(4, 1, 26, 1, '#fff'); r(9, 13, 16, 2, '#a7a4b4'); r(0, 17, 7, 3, '#a7a4b4'); r(27, 17, 7, 3, '#a7a4b4'); r(6, 6, 6, 2, '#2c2a36'); r(8, 4, 2, 6, '#2c2a36'); r(24, 3, 2, 2, '#e8b91d'); r(24, 8, 2, 2, '#2e9d52'); r(21, 5, 2, 3, '#2b6fd0'); r(27, 5, 2, 3, '#dc1f45'); r(15, 6, 4, 1, '#a7a4b4'); }),
};
function rock(w, h, seed) { const R = rng(seed);
  return sprite(w, h, r => { for (let i = 0; i < w; i++) { const t = i / (w - 1) * 2 - 1, top = Math.round((1 - Math.pow(1 - Math.abs(t) ** 2.4, .6)) * h * .9 + R() * 1.4); for (let j = top; j < h; j++) { const n = noise(i / 3, j / 4, seed, 1e6) + (t * .5) + (j - top) / h * .45; r(i, j, 1, 1, n < .35 ? '#c3bdc6' : n < .72 ? '#99929f' : n < 1.02 ? '#726b7c' : '#514a5e'); } } });
}

/* landscapes */
const SKY = { deep: '#2f5a91', mid: '#4877ab', air: '#43a0c4', haze: '#a5c6c4', lit: '#efd9b4', glow: '#f8ead0' };
function sky(w, h, p = SKY, s = 7, dense = .5) {
  const per = Math.max(2, Math.round(w / 90)), k = per / w, n = (x, y) => fbm(x * k, y / 46 + 9, s, per);
  return paint(cv(w, h), (x, y) => { const a = n(x, y), t = y / h, e = a - dense + t * .05;
    if (e < 0) return t > .72 ? p.haze : p.air;
    const l = a - n(x + 5, y - 6); // light from the upper left
    if (e < .022) return p.haze; if (l > .035) return l > .07 ? p.glow : p.lit; return l > -.005 ? p.mid : e > .13 ? p.deep : p.mid; });
}
function ridge(w, h, base, amp, cells, s, cols) { // rolling land with mottled light
  const hy = Array.from({ length: w }, (_, x) => base - amp * fbm(x * cells / w, 3.3, s, cells));
  return paint(cv(w, h), (x, y) => { const d = y - hy[x]; if (d < 0) return; const n = fbm(x * cells * 3 / w, y / 7, s + 5, cells * 3) + Math.min(d / 60, .3) - (d < 2 ? .2 : 0); return cols[Math.max(0, Math.min(cols.length - 1, Math.floor((n - .28) * cols.length * 1.6)))]; });
}
function blades(c, x, y, len, lean, col, tip) { const r = pen(c); for (let i = 0; i < len; i++) r(x + Math.round(lean * i * i / len), y - i, 1, 1, i > len - 3 && tip ? tip : col); }
function grass(c, y, n, min, max, cols, tips, seed) { const R = rng(seed); for (let i = 0; i < n; i++) { const x = R() * c.width; blades(c, x, y + R() * 5, min + R() * (max - min), R() * 1 - .5, cols[R() * cols.length | 0], R() < .5 ? tips[R() * tips.length | 0] : 0); } }
function flower(c, x, y, len, col) { const r = pen(c); r(x, y - len, 1, len, '#3f7a3a'); r(x - 2, y - len / 2, 2, 1, '#5b9a44'); r(x - 2, y - len - 3, 5, 3, col); r(x - 1, y - len - 4, 3, 5, col); r(x, y - len - 2, 1, 1, '#ffe9a8'); }
const LAND = { far: ['#5a6f9a', '#465a8a', '#384a78'], near: ['#3a4a72', '#2f3d62', '#283452'], hill: ['#a49a4c', '#7f8a42', '#5f7639', '#47632f', '#31502f'], blade: ['#23422f', '#2f5a35', '#1b3530', '#4a6d33'], tip: ['#c9b75a', '#e6d584', '#7f9a45'] };
function postcard(kind) { // little scenes for the project cards
  const w = 192, h = 96, c = cv(w, h), x = c.getContext('2d'); let v = {
    sunset: [{ deep: '#8d3f77', mid: '#c9577c', air: '#f58d6b', haze: '#ffc07a', lit: '#ffe0a0', glow: '#fff3cf' }, ['#6a3a78', '#54306a'], ['#c8743f', '#96503c', '#6b3a3e', '#4a2b3c']],
    sea: [{ deep: '#5aa3c9', mid: '#8bc7dc', air: '#3aa2cf', haze: '#bfe6e6', lit: '#ffffff', glow: '#ffffff' }, ['#3a86a8', '#2d7196'], ['#54c6c0', '#2fa3b4', '#1f7fa4', '#175f8c']],
    forest: [{ deep: '#1c5a4a', mid: '#2b7a55', air: '#8fca72', haze: '#cfe58c', lit: '#eaf3a6', glow: '#fbffd2' }, ['#1b5c43', '#134a3a'], ['#8bc34a', '#4f9a3f', '#2b7538', '#165330']],
    night: [{ deep: '#353b92', mid: '#5b62d6', air: '#0d1233', haze: '#1b2358', lit: '#ff9f97', glow: '#ffc9b0' }, ['#232a63', '#1a204e'], ['#3a49b8', '#2c388f', '#212a6c', '#171d4d']] }[kind] || [SKY, LAND.far, LAND.hill];
  if (kind === 'network' || kind === 'exits') { // dots and links on a night field
    const r = pen(c), net = kind === 'network', R = rng(net ? 5 : 3), L = (a, b, col) => { const d = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 0; i <= d; i++) if (i % 4 < 3) r(mix(a[0], b[0], i / d), mix(a[1], b[1], i / d), 1, 1, col); };
    r(0, 0, w, h, net ? '#0d1a3a' : '#1c1440'); for (let y = 0; y < h; y += 8) for (let q = 0; q < w; q += 8) r(q, y, 1, 1, net ? '#1f3466' : '#372a6b');
    if (net) { const hub = [96, 40], P = [[24, 20], [48, 62], [22, 50], [70, 14], [128, 14], [168, 24], [146, 58], [176, 54]]; P.forEach((p, i) => L(p, hub, i === 6 ? '#ff5a7a' : '#58e08c')); P.forEach((p, i) => { r(p[0] - 6, p[1] - 5, 12, 10, '#7580ff'); r(p[0] - 5, p[1] - 4, 10, 5, '#0d1233'); r(p[0] - 3, p[1] - 2, 5, 1, i === 6 ? '#ff5a7a' : '#58e08c'); const f = .3 + R() * .5; r(mix(p[0], hub[0], f) - 1, mix(p[1], hub[1], f) - 1, 3, 3, '#ffe066'); }); r(82, 28, 28, 24, '#f4f0e6'); r(82, 28, 28, 5, '#1b4fa0'); r(86, 46, 20, 1, '#1b4fa0'); [3, 6, 4, 9, 5].forEach((q, i) => r(87 + i * 4, 46 - q, 2, q, '#dc1f45'));
      let y = 84; for (let i = 0; i < w; i++) { const p = i % 48, v = p === 20 ? -10 : p === 22 ? 7 : p === 24 ? -4 : 0; r(i, y + Math.min(v, 0), 1, Math.abs(v) + 2, i > 132 && i < 164 ? '#ff5a7a' : '#58e08c'); } }
    else { const cols = [3, 5, 5, 4, 3].map((n, i) => Array.from({ length: n }, (_, j) => [22 + i * 32, 40 + (j - (n - 1) / 2) * 14])); cols.forEach((q, i) => i && q.forEach(b => cols[i - 1].forEach(p => L(p, b, '#5a46a8')))); cols.forEach((q, i) => q.forEach(p => { r(p[0] - 3, p[1] - 4, 7, 9, '#0d0826'); r(p[0] - 4, p[1] - 3, 9, 7, '#0d0826'); r(p[0] - 3, p[1] - 3, 7, 7, ['#7fd3a4', '#8fdc62', '#ffe066', '#ff9f97', '#ff8ad0'][i]); r(p[0] - 2, p[1] - 2, 2, 2, '#fff'); }));
      [1, 2, 3].forEach(i => { const q = 22 + i * 32; for (let y = 76; y < 84; y += 2) r(q, y, 1, 1, '#ffe066'); r(q - 5, 83, 11, 13, '#7c3a2a'); r(q - 3, 85, 7, 11, i === 2 ? '#ffe066' : '#3a1d1c'); }); r(164, 38, 16, 4, '#ff8ad0'); r(174, 34, 3, 12, '#ff8ad0'); r(177, 36, 3, 8, '#ff8ad0'); r(180, 38, 3, 4, '#ff8ad0'); }
    return c; }
  if (kind === 'train') { v = [{ deep: '#8d3f77', mid: '#c9577c', air: '#f58d6b', haze: '#ffc07a', lit: '#ffe0a0', glow: '#fff3cf' }, ['#6a3a78', '#54306a'], ['#3f8fa8', '#357a96', '#2b6684', '#235470']]; }
  const s = kind.length * 13 + kind.charCodeAt(0); x.drawImage(sky(w, h, v[0], s, .54), 0, 0); const r = pen(c);
  if (kind === 'night') { const R = rng(4); for (let i = 0; i < 40; i++) r(R() * w, R() * 50, 1, 1, '#ffe066'); }
  if (kind === 'sunset' || kind === 'night') paint(c, (i, j) => (i - 140) ** 2 + (j - 34) ** 2 < 170 && '#fff1b8');
  x.drawImage(ridge(w, h, 74, 34, 5, s, v[1]), 0, 0); x.drawImage(ridge(w, h, 84, 20, 3, s + 9, v[2]), 0, 0);
  if (kind === 'train') { paint(c, (i, j) => (i - 146) ** 2 + (j - 30) ** 2 < 150 && '#fff1b8'); for (let i = 0; i < 30; i++) r(i * 37 % w, 80 + i * 5 % 16, 8, 1, '#ffc07a');
    r(0, 66, w, 4, '#5b3a4e'); r(0, 66, w, 1, '#c98a7a'); for (let q = 10; q < w; q += 34) { r(q, 70, 6, 26, '#5b3a4e'); r(q, 70, 2, 26, '#8a5a68'); for (let i = 0; i < 9; i++) { r(q - 9 + i, 70, 1, 9 - i, '#5b3a4e'); } for (let i = 0; i < 9; i++) r(q + 6 + i, 70, 1, 9 - i, '#5b3a4e'); }
    for (let q = 0; q < 3; q++) { const o = 14 + q * 47; r(o, 44, 45, 20, '#f2ead6'); r(o, 42, 45, 2, '#a9a493'); r(o, 56, 45, 5, '#1b4fa0'); r(o + 4, 63, 9, 3, '#22242c'); r(o + 31, 63, 9, 3, '#22242c'); for (const i of [3, 17, 31]) { r(o + i, 47, 11, 7, '#274a6e'); r(o + i, 47, 11, 2, '#ffe0a0'); } } r(154, 57, 3, 3, '#ffd23f'); }
  else if (kind === 'sea') { for (let i = 0; i < 24; i++) r(i * 41 % w, 74 + i * 7 % 20, 9, 1, '#d6fbf5'); r(118, 60, 2, 16, '#5b3a24'); for (let i = 0; i < 13; i++) r(121, 60 + i, i, 1, '#fff'); r(108, 76, 26, 3, '#dc1f45'); r(111, 79, 20, 2, '#8f1631'); }
  else { grass(c, h, 260, 4, 14, [v[2][3], v[2][2]], [v[2][0]], s); if (kind === 'forest') [20, 52, 150, 176].forEach((t, i) => tree(c, t, 82, 26 + i * 3, ['#a5d85c', '#4f9a3f', '#20683a'], '#4a3527')); }
  return c;
}
function tree(c, x, y, size, cols, bark) { const r = pen(c); r(x - 2, y - size, 5, size, bark); r(x - 4, y - 2, 9, 2, bark);
  [[0, -1.25, .62], [-.5, -.95, .45], [.52, -.98, .45]].forEach(([a, b, m], k) => { const R = size * m, cx = x + a * size, cy = y + b * size; for (let j = -R; j < R; j++) for (let i = -R * 1.2; i < R * 1.2; i++) { const d = (i / 1.2) ** 2 + j * j, n = noise(i / 3 + 50, j / 3 + 50, k + 3, 1e6); if (d < R * R * (.6 + n * .5)) { const l = (i + j * 1.5) / R + n * 1.4; r(cx + i, cy + j, 1, 1, l < .1 ? cols[0] : l < 1.1 ? cols[1] : cols[2]); } } }); }

/* section backdrops */
function meadow(c, spot, end) { // spot: where the light lands, end: where it goes dark
  const w = c.width, h = c.height, G = ['#0a8a66', '#0c7a52', '#0c6d3a', '#0a5a34', '#064a30', '#04382a', '#03291f'], lv = (x, y) => Math.max(0, Math.min(6, Math.floor(fbm(x / 60, y / 17, 21) * 7 - .9 + y / h * 2.6)));
  paint(c, (x, y) => y > 9 && G[lv(x, y)]);
  const R = rng(5), r = pen(c);
  for (let i = 0; i < w * h / 34; i++) { const x = R() * w, y = 11 + R() * (h - 10), l = lv(x | 0, y | 0); blades(c, x, y, 3 + R() * 7, R() - .5, G[Math.max(0, Math.min(6, l + (R() < .5 ? -1 : 1)))]); }
  for (let i = 0; i < w * 1.3; i++) blades(c, R() * w, 13, 4 + R() * 9, R() - .5, G[1 + R() * 4 | 0]);
  const { x: cx, y: cy, r: rw } = spot, x0 = w * .72, x1 = w * .97, g = c.getContext('2d');
  for (let y = 10; y < cy; y++) { const t = y / cy, a = mix(x0, cx - rw, t), b = mix(x1, cx + rw, t), n = b - a; g.globalAlpha = .5; r(a, y, n, 1, '#8fc43a'); g.globalAlpha = .2; [[0, .3], [.42, .12], [.66, .26]].forEach(([p, q]) => r(a + n * p, y, n * q, 1, '#f2ffb0')); g.globalAlpha = .75; r(a, y, 1, 1, '#d9f58e'); r(b, y, 1, 1, '#d9f58e'); }
  g.globalAlpha = 1;
  for (let i = 0; i < rw * 26; i++) { const a = R() * 6.28, d = Math.sqrt(R()), x = cx + Math.cos(a) * d * rw * 1.12, y = cy + 2 + Math.sin(a) * d * rw * .3; blades(c, x, y + 3, 4 + R() * 9, R() - .5, ['#9aa81e', '#b9bd2c', '#d3d044', '#7f971c'][R() * 4 | 0], R() < .25 ? '#fbf6a4' : 0); }
  for (let i = 0; i < 46; i++) { const t = R(), y = 12 + t * (cy - 14), x = mix(mix(x0, cx - rw, t), mix(x1, cx + rw, t), R()); if (i % 5) r(x, y, 1 + i % 2, 1 + i % 2, '#f7ffd8'); else { r(x - 2, y, 5, 1, '#f7ffd8'); r(x, y - 2, 1, 5, '#f7ffd8'); } }
  for (let i = 0; i < h / 14; i++) { const x = R() * w, y = 24 + R() * (h - 40); [[0, 0], [4, 1], [2, 4]].forEach(([a, b]) => r(x + a, y + b, 3, 2, i % 3 ? '#f3ecc4' : '#f3a9bd')); }
  for (let i = 0; i < h / 60; i++) g.drawImage(rock(13 + R() * 8, 9 + R() * 4, i + 2), (i === 1 && w > 200 ? .04 : .93 + R() * .03) * w | 0, 50 + i * 60);
}
const LEAF = ['.a.b.', 'aabbb', 'abbbb', '.bbb.', '..b..'];
const leafs = [['#16362f', '#122c29'], ['#245a3c', '#1b4833'], ['#46a86f', '#2f8a5c'], ['#8fdc62', '#58b03e'], ['#7fd3a4', '#4fae83']].map(([a, b]) => map(LEAF, { a, b }));
function ivy(c, dens, seed) { // dens(x,y) is 0..1; dark leaves go down first
  const g = c.getContext('2d'), R = rng(seed), n = c.width * c.height / 9;
  for (let k = 0; k < 5; k++) for (let i = 0; i < n / (k + 1.6); i++) { const x = R() * c.width, y = R() * c.height, d = dens(x, y) + (fbm(x / 26, y / 26, seed + 2) - .5) * 1.5; if (d > .42 + k * .1) g.drawImage(leafs[k], (x | 0) - 3, (y | 0) - 3); }
}
function shop(c, edge) {
  const w = c.width, h = c.height, r = pen(c); r(0, 0, w, h, '#0b1619');
  for (let x = 0; x < w; x += 22) { r(x, 0, 1, h, '#071013'); r(x + 1, 0, 1, h, '#13242a'); }
  const R = rng(8); for (let i = 0; i < h * 2; i++) r(R() * w, R() * h, 1, 3 + R() * 10, '#0f1e23');
  ivy(c, (x, y) => Math.max(1.05 - y / 26, 1 - Math.min(x, w - x) / edge * (1 + .35 * Math.sin(y / 34))), 3);
}
function night(c) {
  const w = c.width, h = c.height, r = pen(c), g = c.getContext('2d'), R = rng(12);
  paint(c, (x, y) => (x + y) % 4 === 0 && y % 2 === 0 ? '#121936' : '#080c1c');
  for (let i = 0; i < w * h / 420; i++) { const x = R() * w, y = R() * (h - 50); if (i % 9) r(x, y, 1, 1, '#c9d0ff'); else { r(x - 1, y, 3, 1, '#ffe066'); r(x, y - 1, 1, 3, '#ffe066'); } }
  const cloud = (cx, cy, s) => { for (let j = -s; j < s * .35; j++) for (let i = -s * 2.4; i < s * 2.4; i++) { const n = noise((i + 90) / 6, (j + 60) / 6, s, 1e6); if ((i / 2.4) ** 2 + (j < 0 ? j * j * 1.4 : j * j * 9) < s * s * (.45 + n * .7)) { const l = j / s + n * .9; r(cx + i, cy + j, 1, 1, l < -.1 ? '#ffc9b0' : l < .25 ? '#ff9f97' : l < .6 ? '#8a7df0' : '#5b62d6'); } } };
  cloud(w * .9, 34, 13); cloud(w * .07, h * .36, 11); cloud(w * .93, h * .6, 15);
  const y = h - 26; r(0, y, w, 26, '#5560e8'); r(0, y, w, 3, '#58e08c'); for (let x = 0; x < w; x += 3) r(x, y + 3, 1 + x % 2, 1 + (x * 7) % 3, '#2f9d62');
  for (let j = 0; j < 4; j++) for (let x = -(j % 2) * 5; x < w; x += 10) { r(x, y + 7 + j * 5, 9, 4, '#7580ff'); r(x, y + 10 + j * 5, 9, 1, '#3f49c4'); }
  tree(c, w * .86 | 0, y, 42, ['#7df0b4', '#35b98a', '#2a6f9c'], '#4a55d8');
  const l = w * .1 | 0; r(l, y - 58, 3, 58, '#7580ff'); r(l - 2, y - 4, 7, 4, '#5560e8'); r(l, y - 60, 18, 2, '#7580ff'); r(l + 13, y - 58, 9, 3, '#ffe066'); g.globalAlpha = .13; for (let j = 0; j < 55; j++) r(l + 13 - j * .35, y - 55 + j, 9 + j * .7, 1, '#ffe066'); g.globalAlpha = 1;
}
function plant(k) { return sprite(56, 60, r => {
  const g = [['#a8dc5c', '#5aa744', '#2f7a3c'], ['#7fd3a4', '#3c9a72', '#1f6552'], ['#d8e86c', '#86b93a', '#46802f']][k], R = rng(k + 31);
  for (let i = 0; i < 13; i++) { const a = -Math.PI * (.08 + .84 * i / 12), L = 20 + R() * 12; for (let t = 0; t < L; t++) { const x = 28 + Math.cos(a) * t * .85, y = 40 + Math.sin(a) * t + (t * t) / 95, f = Math.sin(t / L * 3.1) * 3 + 1; r(x - f, y - f / 2, f * 2, Math.max(1, f), t % 4 < 2 && k !== 1 ? g[0] : i % 2 ? g[1] : g[2]); } }
  for (let i = 0; i < 9; i++) { const x = 14 + R() * 26, y = 18 + R() * 16; if (k === 1) { r(x, y, 4, 4, '#8a4aa8'); r(x, y, 2, 1, '#d59be8'); } if (k === 2) { r(x - 1, y, 5, 3, '#f3a9bd'); r(x, y - 1, 3, 5, '#f3a9bd'); r(x + 1, y + 1, 1, 1, '#ffd23f'); } }
  r(14, 39, 28, 6, '#c2446a'); r(14, 39, 28, 2, '#e8789a'); r(17, 45, 22, 14, '#a5325a'); r(17, 45, 5, 14, '#c2446a'); r(33, 45, 6, 14, '#7d2348'); }); }
