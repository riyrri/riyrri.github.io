// Catch the interview: fly across the US and get the cat to each city on time.
// Every plane on the map follows the timetable in router.js, and the same file works out the best possible answer.
(() => {
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const gc = $('#game'), g = gc.getContext('2d'), header = $('header'), say = $('#say'), hud = $('#hud'), tip = $('#tip'), board = $('#stops');
const ROUNDS = [ // one trip leads to the next, and back east to finish
  { job: 'Backend engineer', from: 'Boston', to: 'San Francisco', start: 420, by: 1230, closed: [] },
  { job: 'Machine learning engineer', from: 'San Francisco', to: 'Austin', start: 480, by: 990, closed: [] },
  { job: 'Data engineer', from: 'Austin', to: 'New York', start: 480, by: 1050, closed: ['R'], news: 'Snow has grounded Prairie.' }
];
const clock = m => { m = Math.floor(m) % 1440; return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}${m < 720 ? 'am' : 'pm'}`; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, span = m => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
const head = sprite(13, 11, r => { r(0, 3, 13, 7, FUR); r(1, 2, 11, 1, LIT); r(0, 0, 1, 3, FUR); r(1, 1, 2, 2, EAR); r(12, 0, 1, 3, FUR); r(10, 1, 2, 2, EAR); r(2, 5, 3, 3, '#fff'); r(8, 5, 3, 3, '#fff'); r(4, 6, 1, 2, '#1a1220'); r(8, 6, 1, 2, '#1a1220'); r(6, 8, 1, 1, EAR); r(1, 10, 11, 1, SCARF); });
const caseS = sprite(11, 8, r => { r(3, 0, 5, 1, '#5b3218'); r(3, 0, 1, 2, '#5b3218'); r(7, 0, 1, 2, '#5b3218'); r(0, 2, 11, 6, '#b06a34'); r(0, 2, 11, 1, '#dc9a58'); r(0, 5, 11, 1, '#7d4520'); r(5, 4, 1, 2, '#ffd23f'); });
const sits = [catSit(0), catSit(1)];
const big = sprite(92, 36, r => { // the airliner on the first screen, seen from the side
  r(8, 14, 74, 11, '#f7f2e4'); r(4, 15, 5, 7, '#f7f2e4'); r(1, 15, 4, 4, '#f7f2e4'); r(82, 15, 4, 9, '#f7f2e4'); r(86, 17, 3, 6, '#f7f2e4'); r(89, 19, 2, 3, '#f7f2e4');
  r(8, 13, 72, 1, '#fff'); r(6, 21, 82, 2, '#1b4fa0'); r(9, 24, 70, 1, '#b9b4a4'); for (let i = 0; i < 9; i++) r(1 + i, 1 + i * 1.5, 9, 2, i < 4 ? '#dc1f45' : '#1b4fa0');
  for (let i = 16; i < 74; i += 5) r(i, 16, 3, 3, '#274a6e'); r(81, 16, 5, 3, '#274a6e'); r(81, 16, 5, 1, '#7fc4dc'); r(76, 15, 3, 7, '#d8d0bc');
  for (let i = 0; i < 9; i++) r(30 - i * 1.4 + 6, 23 + i, 18 - i * .8, 1, i < 2 ? '#dfe3ea' : '#a9b1c0'); r(37, 26, 13, 6, '#1b4fa0'); r(37, 26, 13, 1, '#7da4de'); r(49, 27, 2, 4, '#22242c'); r(2, 14, 11, 2, '#a9b1c0');
});
const wheels = sprite(40, 5, r => { r(3, 0, 1, 3, '#7d8494'); r(0, 1, 4, 4, '#22242c'); r(5, 1, 4, 4, '#22242c'); r(37, 0, 1, 3, '#7d8494'); r(35, 1, 4, 4, '#22242c'); });
let W, H, k, small, mode = 'idle', L, land, t = 0, seen = true, round = 0, now, at, on, legs, drove, ride = null, trace = null, shown = null, prevFocus = null;

/* ---- title scene ---- */
const layer = ([c, v]) => { let x = -((still ? 0 : t * v) % c.width); for (; x < W; x += c.width) g.drawImage(c, Math.round(x), 0); };
function scenery() {
  const N = 540, floor = H - 20, near = cv(N, H), ground = cv(N, H), front = cv(N, H), R = rng(77);
  near.getContext('2d').drawImage(ridge(N, H, H * .74, 34, 8, 44, LAND.near), 0, 0);
  ground.getContext('2d').drawImage(ridge(N, H, H * .78, 26, 5, 90, LAND.hill), 0, 0);
  for (let i = 0; i < 70; i++) { const x = R() * N, y = H * .74 + R() * (floor - H * .74 - 4); for (let j = 0; j < 7; j++) blades(ground, x + R() * 14, y, 3 + R() * 5, R() - .5, LAND.blade[R() * 4 | 0], R() < .4 ? LAND.tip[R() * 3 | 0] : 0); }
  const r = pen(ground); r(0, floor - 3, N, 24, '#4c5060'); for (let i = 0; i < N * 2; i++) r(R() * N, floor - 2 + R() * 22, 2, 1, R() < .5 ? '#585d6e' : '#424655'); r(0, floor - 3, N, 1, '#e9e4d4'); for (let x = 0; x < N; x += 18) r(x, floor + 4, 10, 1, '#f4f0e6'); for (let x = 0; x < N; x += 30) { r(x, floor - 5, 2, 2, '#ffd23f'); }
  grass(front, H + 3, 560, 5, 15, LAND.blade, LAND.tip, 15); for (let i = 0; i < 15; i++) flower(front, 12 + R() * (N - 24), H, 5 + R() * 7, R() < .6 ? '#ef7f9a' : '#f7ecd0');
  L = { sky: [sky(N, H, SKY, 7, .47), .03], far: [ridge(N, H, H * .68, 44, 6, 30, LAND.far), 0], near: [near, 0], ground: [ground, 0], front: [front, 0] };
}
function title() {
  const floor = H - 20; for (const n of ['sky', 'far', 'near', 'ground']) layer(L[n]);
  // take-off run, then a climb out of the frame
  const q = still ? 40 : t % 760, x = -100 + q * q * .0016 + q * .7, up = still ? 0 : Math.max(0, q - 250), y = floor - 31 - up * up * .0024;
  if (!up) g.drawImage(wheels, x + 34 | 0, floor - 2); g.save(); g.translate(Math.round(x), Math.round(y)); if (up) { const n = Math.min(6, up / 12 | 0); for (let c = 0; c < 94; c += 8) g.drawImage(big, c, 0, 8, 38, c, -Math.round(c * n / 60), 8, 38); } else g.drawImage(big, 0, 0); g.restore();
  layer(L.front); const cx = W * (W < 200 ? .56 : .6) | 0, r = pen(gc); // the cat waits beside the runway with its case
  r(cx - 16, H - 11, 62, 11, '#8a8791'); r(cx - 16, H - 11, 62, 2, '#ffd23f'); r(cx - 16, H - 9, 62, 1, '#5b5863'); g.drawImage(sits[!still && t % 220 > 210 ? 1 : 0], cx, H - 38); g.drawImage(caseS, cx + 27, H - 20);
}

/* ---- map ---- */
let box; // where the 975 by 610 country sits between the clock and the message bar
const measure = () => { const side = innerWidth >= 1100 ? 372 / k : 0, top = ($('.top').offsetHeight + (small ? 24 : 34)) / k, low = ($('.foot').offsetHeight + 34) / k, w = (W - side) * (small ? .93 : .9), h = H - top - low, x = Math.min(w / 975, h / 610 * 1.4), y = Math.min(h / 610, x * 1.45); box = { x, y, l: (W - side - 975 * x) / 2, t: top + (h - 610 * y) / 2 }; };
const at2 = (x, y) => [box.l + x * box.x, box.t + y * box.y], pt = s => at2(...STOPS[s]);
const pairs = s => { const a = s.split(' ').map(Number), o = []; for (let i = 0; i < a.length; i += 2) o.push(at2(a[i], a[i + 1])); return o; };
function terrain() {
  land = cv(W, H); const m = cv(W, H), mx = m.getContext('2d'); for (const s of USA.land) { mx.beginPath(); pairs(s).forEach(p => mx.lineTo(...p)); mx.fill(); }
  const A = mx.getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && A[(y * W + x) * 4 + 3] > 120, near = (x, y, d) => on(x + d, y) || on(x - d, y) || on(x, y + d) || on(x, y - d) || on(x + d - 1, y + d - 1) || on(x - d + 1, y - d + 1);
  const EAST = ['#8fb04a', '#78a044', '#5f8d3f', '#4a7a3b', '#3c6a38'], PLAIN = ['#d6c766', '#bdbb58', '#a3ad50', '#86a048', '#6f9142'], WEST = ['#ecd09a', '#dfb67c', '#cc9c66', '#a98a5e', '#8b7a5a'], R = rng(9);
  const where3 = (x, y) => { const u = (x - box.l) / box.x / 975, v = (y - box.t) / box.y / 610, n = (fbm(x / 20, y / 20, 88) - .5) * .3; return u + n < .09 && v < .55 || u + n < .2 && v < .2 ? EAST : u + n + (v > .6 ? .03 : 0) < .4 ? WEST : u + n < .55 ? PLAIN : EAST; };
  paint(land, (x, y) => { if (on(x, y)) { if (!on(x, y + 1)) return '#8a7a4c'; if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1)) return '#f0dfae'; const n = fbm(x / 24, y / 13, 41); return where3(x, y)[Math.max(0, Math.min(4, Math.floor(n * 8 - 1.7)))]; }
    if (on(x, y - 1) || on(x, y - 2)) return '#5d5a4a'; if (near(x, y, 2)) return '#c5e6da'; if (near(x, y, 5)) return '#62bccf'; return fbm(x / 26, y / 6, 71) > .56 ? '#4aa9cb' : '#3f97c0'; });
  const r = pen(land); for (const s of USA.states) { const q = pairs(s); for (let i = 1; i < q.length; i++) { const d = Math.ceil(Math.max(Math.abs(q[i][0] - q[i - 1][0]), Math.abs(q[i][1] - q[i - 1][1]))) || 1; for (let j = 0; j < d; j++) { const x = Math.round(mix(q[i - 1][0], q[i][0], j / d)), y = Math.round(mix(q[i - 1][1], q[i][1], j / d)); if ((x + y) % 3) r(x, y, 1, 1, '#54603a'); } } }
  const far = (x, y) => Object.keys(STOPS).every(s => { const p = pt(s); return Math.hypot(p[0] - x, p[1] - y) > (small ? 9 : 13); });
  for (let i = 0; i < W * H / 90; i++) { const x = R() * W | 0, y = R() * H | 0; if (!on(x, y)) { if (!near(x, y, 7) && R() < .25) r(x, y, 4, 1, '#a9dbe2'); continue; } if (!on(x - 4, y) || !on(x + 6, y) || !on(x, y - 6) || !far(x, y)) continue; const z = where3(x, y);
    if (z === WEST) { if (R() < .5) for (let j = 0; j < 5; j++) { r(x - j, y - 4 + j, j + 1, 1, j < 2 ? '#fff' : '#b9a58c'); r(x + 1, y - 4 + j, j, 1, j < 2 ? '#d9dfe8' : '#7f6d5c'); } } else if (z === EAST && R() < .8) { r(x - 1, y - 4, 3, 4, '#2f5f34'); r(x - 1, y - 4, 2, 2, '#6fa348'); r(x, y, 1, 1, '#5b3a24'); } }
}
// flights bend north a little, the way they do on a real map
const arc = (a, b, f) => { const lift = Math.abs(b[0] - a[0]) * .11; return [mix(a[0], b[0], f), mix(a[1], b[1], f) - lift * 4 * f * (1 - f)]; };
function track(a, b, col, w, gap, off = 0) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.1), r = pen(gc); for (let i = 0; i <= n; i++) if (!gap || (i + 4000 - off) % gap < gap * .66) { const p = arc(a, b, i / n); r(Math.round(p[0]) - (w >> 1), Math.round(p[1]) - (w >> 1), w, w, col); } }
function drawMap() {
  g.drawImage(land, 0, 0); const shut = ROUNDS[round].closed;
  for (const l of LINES) for (let i = 1; i < l.stops.length; i++) { const a = pt(l.stops[i - 1]), b = pt(l.stops[i]), no = shut.includes(l.id); if (!no) track(a, b, '#1f2233', 3); track(a, b, no ? '#5b5668' : l.color, no ? 1 : small ? 1 : 2, no ? 6 : 0); }
  for (const leg of trace || []) { const s = leg.route.stops; for (let n = s.indexOf(leg.from); n < s.indexOf(leg.to); n++) { track(pt(s[n]), pt(s[n + 1]), '#1f2233', 5); track(pt(s[n]), pt(s[n + 1]), '#fff', 3, 9, t >> 2); } }
  let mine; for (const q of ROUTES) { if (shut.includes(q.line.id)) continue; const T = q.at.at(-1); for (let n = Math.ceil((now - T - q.first) / q.line.every); departs(q, n, 0) <= now; n++) { const p = where(q, n, now); if (!p) continue; if (ride && ride.route === q && ride.n === n && now >= ride.leave) mine = p; else plane(p, q.line.color, small ? .75 : 1); } }
  const r = pen(gc); for (const s in STOPS) { const [x, y] = pt(s).map(Math.round); r(x - 3, y - 3, 7, 7, '#1f2233'); r(x - 2, y - 2, 5, 5, s === ROUNDS[round].to ? '#ffd23f' : '#fff'); }
  const goal = pt(ROUNDS[round].to); g.drawImage(caseS, goal[0] - 6 | 0, (goal[1] - 15 + (still ? 0 : Math.sin(t / 12) * 1.5)) | 0);
  if (mine) plane(mine, ride.route.line.color, 1.7); const c = mine || pt(at); g.drawImage(head, c[0] - 7 | 0, c[1] - 14 | 0);
}
function where(q, n, m) { const T = m - departs(q, n, 0); if (T < 0 || T > q.at.at(-1)) return; let i = 0; while (i < q.at.length - 2 && T > q.at[i + 1]) i++; const f = (T - q.at[i]) / (q.at[i + 1] - q.at[i]), a = pt(q.stops[i]), b = pt(q.stops[i + 1]), p = arc(a, b, f), z = arc(a, b, f + .02), y = arc(a, b, f - .02); return [p[0], p[1], Math.atan2(z[1] - y[1], z[0] - y[0])]; }
const planes = {}; // seen from above, drawn once for each heading
function plane([x, y, a], col, size) {
  const turn = Math.round(a / Math.PI * 12), key = col + size + '/' + turn, c = planes[key] ||= sprite(21, 21, r => { const h = turn * Math.PI / 12, C = Math.cos(h), Z = Math.sin(h); for (let j = 0; j < 21; j++) for (let i = 0; i < 21; i++) { const u = ((i - 10) * C + (j - 10) * Z) / size, v = Math.abs((j - 10) * C - (i - 10) * Z) / size, body = v < .85 && u > -4.4 && u < 4.6, wing = v < 4.8 && u > .2 - v * .55 && u < 2.3 - v * .55, tail = v < 2.2 && u > -4.6 - v * .3 && u < -3 - v * .3; if (body || wing || tail) r(i, j, 1, 1, body ? '#fff' : col); } }, '#1f2233');
  g.drawImage(c, Math.round(x) - 11, Math.round(y) - 11);
}

/* ---- cities are real buttons, so keyboard and screen readers can play too ---- */
board.innerHTML = Object.keys(STOPS).map(s => `<button data-stop="${s}"><b></b><span><i>${s}</i><u>${CODES[s]}</u></span></button>`).join('');
const btns = [...board.children];
let can = {};
const hint = s => { const d = can[s]; tip.textContent = d ? `${d.route.line.name} to ${s}: ${d.stay ? 'stay on this plane' : 'leaves ' + clock(d.leave)}, arrives ${clock(d.at)}.` : s === at ? `The cat is at ${s}.` : `No direct flight from ${at} to ${s}. Change planes on the way.`; };
btns.forEach(b => { b.onclick = () => go(b.dataset.stop); b.onmouseenter = b.onfocus = () => mode === 'plan' && hint(b.dataset.stop); });
function panel() {
  const R = ROUNDS[round], ch = legs.length ? flights(legs) - 1 : 0; can = mode === 'plan' ? direct(at, now, on, R.closed) : {};
  btns.forEach(b => { const s = b.dataset.stop, d = can[s], [x, y] = pt(s); b.style.left = x * k + 'px'; b.style.top = y * k + 'px'; b.className = d ? 'ok' : ''; b.classList.toggle('goal', s === R.to); b.disabled = mode !== 'plan'; const chip = b.firstChild; chip.textContent = d ? clock(d.at) : ''; chip.style.background = d ? d.route.line.color : ''; b.setAttribute('aria-label', s + (s === R.to ? ', interview here' : '') + (d ? `, ${d.route.line.name}, arrive ${clock(d.at)}` : s === at ? ', the cat is here' : ', no direct flight')); });
  $('#time').textContent = clock(now); $('#time').classList.toggle('late', now > R.by); $('#goal').textContent = `${innerWidth < 1100 ? CODES[R.to] : R.to} by ${clock(R.by)}`; $('#swaps').textContent = plural(ch, 'change'); trip(legs); $('#back').disabled = !legs.length || mode !== 'plan';
}
const flights = a => new Set(a.map(l => l.route.key + l.n)).size;
const tell = (h, show = true) => { say.innerHTML = h; say.hidden = !show; };
// the airport board: one row per flight, and the wait wherever the cat changes planes
const wait = m => m < 60 ? m + 'm' : span(m);
function trip(list) {
  const f = []; for (const l of list) l.stay && f.length ? f[f.length - 1] = { ...f.at(-1), to: l.to, at: l.at } : f.push(l);
  const cells = f.map((l, i) => [l.route.line.name, `${CODES[l.from]} to ${CODES[l.to]}`, clock(l.leave), clock(l.at), f[i + 1] ? wait(f[i + 1].leave - l.at) : l.to === ROUNDS[round].to ? 'Done' : '']);
  while (cells.length < 3) cells.push(['-', '-', '-', '-', '-']);
  $('#rows').innerHTML = cells.map((c, i) => `<tr${f[i] ? ` class="${i === f.length - 1 ? 'new' : ''}" style="--c:${f[i].route.line.color}"` : ' class="none"'}>${c.map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
  $('#now').textContent = mode === 'ride' && ride ? `On ${ride.route.line.name} to ${ride.to}` : mode === 'over' ? `Landed in ${ROUNDS[round].to}` : f.length ? `Changing planes in ${at}` : `Waiting in ${at}`;
  $('#news').textContent = ROUNDS[round].closed.length ? 'Prairie is grounded by snow' : 'All airlines are flying';
}
function begin(n) {
  round = n; const R = ROUNDS[n]; mode = 'plan'; now = R.start; at = R.from; on = null; legs = []; drove = false; ride = trace = null; tell('', false); $('#lines').innerHTML = LINES.map(l => `<i style="--c:${l.color}">${l.name}${R.closed.includes(l.id) ? ' (grounded)' : ''}</i>`).join('') + '<i class="et">All times Eastern</i>';
  tip.textContent = `${R.news ? R.news + ' ' : ''}Interview ${n + 1} of 3: ${R.job}, be in ${R.to} by ${clock(R.by)}. Tap a city with a time to fly there.`; trip([]); size();
}
function play() { mode = 'plan'; header.classList.add('on'); $('#title').hidden = true; hud.hidden = $('#trip').hidden = tip.hidden = board.hidden = $('#lines').hidden = false; round = 0; now = 480; at = 'Boston'; legs = []; on = null; begin(0); btns.find(b => b.classList.contains('ok')).focus({ preventScroll: true }); tip.textContent = `Interview 1 of 3: ${ROUNDS[0].job}, be in San Francisco by ${clock(ROUNDS[0].by)}. Tap a city with a time to fly there.`; }
function stop() { mode = 'idle'; ride = trace = null; header.classList.remove('on'); $('#title').hidden = false; hud.hidden = $('#trip').hidden = tip.hidden = board.hidden = $('#lines').hidden = true; tell('', false); size(); }
function go(s) { if (mode !== 'plan') return; const d = can[s]; if (!d) return hint(s); depart(d); }
function depart(d) { prevFocus = document.activeElement?.dataset?.stop; mode = 'ride'; ride = d; d.t0 = now; d.clock = 0; d.len = still ? 1 : Math.max(60, Math.min(170, (d.at - now) * .45)); legs.push({ ...d, start: now, before: on }); tip.textContent = `${d.route.line.name}: ${d.stay ? 'staying on' : 'leaves ' + clock(d.leave)}, reaches ${d.to} at ${clock(d.at)}.`; panel(); }
function arrive() {
  now = ride.at; at = ride.to; on = { route: ride.route, n: ride.n }; ride = null; const R = ROUNDS[round];
  if (at === R.to) return finish(); if (drove && drove.length) { panel(); return depart(drove.shift()); }
  mode = 'plan'; panel(); if (prevFocus) btns.find(b => b.dataset.stop === prevFocus)?.focus({ preventScroll: true });
  if (now > R.by) tip.textContent = `It's ${clock(now)}, which is too late. Undo a flight or start the round again.`; else tip.textContent = `${at} at ${clock(now)}. Changing planes takes 40 minutes.`;
}
function undo() { if (mode !== 'plan' || !legs.length) return; const l = legs.pop(); now = l.start; at = l.from; on = l.before; panel(); tip.textContent = `Back at ${at}, ${clock(now)}.`; }
function solve() { if (mode !== 'plan') return; begin(round); drove = [...raptor(at, now, ROUNDS[round].closed).to(ROUNDS[round].to).at(-1).legs]; depart(drove.shift()); }
function finish() {
  mode = 'over'; panel(); const R = ROUNDS[round], ans = raptor(R.from, R.start, R.closed), P = ans.to(R.to), fast = P.at(-1), few = P[0], mine = now - R.start, ch = flights(legs) - 1, ok = now <= R.by, best = [fast, few].some(p => p.at === now && p.legs.length - 1 === ch), top = Math.max(mine, few.at - R.start);
  const via = a => a.length > 1 ? 'via ' + a.slice(0, -1).map(l => l.to).join(', ') : 'direct';
  const own = legs.filter((l, i) => !(legs[i + 1]?.stay)), rows = [[drove ? 'The router drove' : 'You', mine, ch, via(own), legs], ['Fastest', fast.at - R.start, fast.legs.length - 1, via(fast.legs), fast.legs], ['Fewest changes', few.at - R.start, few.legs.length - 1, via(few.legs), few.legs]];
  tell(`<h2>${drove ? 'That is the fastest way' : !ok ? `Late by ${span(now - R.by)}` : best ? 'You matched the router' : 'Made the interview'}</h2>
  <div class="cmp">${rows.map(([n, m, c, v], i) => `<button data-row="${i}"><span>${n}</span><em style="width:${m / top * 100}%"></em><strong>${span(m)}, ${plural(c, 'change')}</strong><small>${v}</small></button>`).join('')}</div>
  <p class="how">The router checked ${ans.checked} flight arrivals to find both answers. It uses the RAPTOR method from Riya's RailEase project, moved from trains to planes.</p>
  <div class="row"><button class="btn small" id="next">${ok || drove ? round < 2 ? 'Next interview' : 'Play again' : 'Try again'}</button>${ok && !drove ? '' : ''}<a class="btn grey small" href="#projects">See RailEase</a><a class="btn grey small" href="#about">See the resume</a></div>`);
  say.querySelectorAll('[data-row]').forEach(b => b.onclick = b.onmouseenter = b.onfocus = () => { trace = rows[b.dataset.row][4]; trip(trace); }); trace = rows[0][4];
  tip.textContent = ok ? `${R.job} interview: ${round < 2 ? plural(2 - round, 'interview') + ' to go.' : 'that was the last one. The cat needs a nap.'}` : 'Try again, or let the router show you.';
  $('#next').onclick = () => begin(ok || drove ? (round + 1) % 3 : round); $('#next').focus({ preventScroll: true });
}

/* ---- loop ---- */
function size() {
  const b = gc.parentElement.getBoundingClientRect(); if (!b.width) return; small = b.width < 600; k = mode === 'idle' ? Math.max(2, Math.round(b.height / 165)) : Math.max(2, Math.min(4, Math.round(b.width / 330)));
  W = gc.width = Math.ceil(b.width / k); H = gc.height = Math.ceil(b.height / k); g.imageSmoothingEnabled = false;
  if (mode === 'idle') scenery(); else { measure(); terrain(); panel(); } draw();
}
const draw = () => mode === 'idle' ? title() : drawMap();
function tick() { t++; if (mode === 'ride' && ride) { ride.clock++; now = Math.min(ride.at, mix(ride.t0, ride.at, ride.clock / ride.len)); $('#time').textContent = clock(now); if (ride.clock >= ride.len) arrive(); } }
let then = 0, owed = 0;
function loop(n) { requestAnimationFrame(loop); if (!seen || document.hidden) { then = n; return; } owed = Math.min(80, owed + n - then); then = n; let any = false; while (owed >= 16.6) { owed -= 16.6; tick(); any = true; } if (any && (mode !== 'idle' || !still)) draw(); }
const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); eye.observe(gc);
$('#play').onclick = play; $('#quit').onclick = stop; $('#back').onclick = undo; $('#auto').onclick = solve;
addEventListener('keydown', e => { if (e.key === 'Escape' && mode !== 'idle' && seen && !document.fullscreenElement && !$('dialog[open]')) stop(); });
$('#full').onclick = () => { const w = $('.game'); (document.fullscreenElement ? document.exitFullscreen() : w.requestFullscreen?.())?.catch?.(() => {}); };
let later; const watch = new ResizeObserver(() => { clearTimeout(later); later = setTimeout(size, 120); }); watch.observe(gc.parentElement);
size(); requestAnimationFrame(loop);
})();
