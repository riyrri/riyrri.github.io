// The timetable and the route finder behind the game.
// The router is a small RAPTOR: each round allows one more flight, and keeps the earliest arrival at every
// city, so one search gives both the fastest route and the route with the fewest changes.
// The airlines and times are made up for the game. Every time is Eastern.
const STOPS = { // x and y on the 975 by 610 map in usa.js, nudged a little in the northeast and Texas to fit the labels
  Boston: [917, 153],
  'New York': [870, 228],
  Atlanta: [714, 408],
  Miami: [821, 572],
  Chicago: [634, 224],
  Minneapolis: [543, 163],
  Dallas: [482, 426],
  Austin: [461, 514],
  Denver: [349, 272],
  Seattle: [97, 50],
  'San Francisco': [35, 265],
  'Los Angeles': [83, 365]
};
const CODES = { Boston: 'BOS', 'New York': 'JFK', Atlanta: 'ATL', Miami: 'MIA', Chicago: 'ORD', Minneapolis: 'MSP', Dallas: 'DFW', Austin: 'AUS', Denver: 'DEN', Seattle: 'SEA', 'San Francisco': 'SFO', 'Los Angeles': 'LAX' };
const LINES = [ // ride: minutes between stops; every: minutes between flights; out/back: first departure each way
  { id: 'C', name: 'Coastal', color: '#ff6a5c', stops: ['Boston', 'New York', 'Atlanta', 'Miami'], ride: [75, 140, 110], every: 165, out: 135, back: 115 },
  { id: 'N', name: 'Northern', color: '#7fd0ff', stops: ['Boston', 'Chicago', 'Minneapolis', 'Seattle'], ride: [165, 85, 225], every: 140, out: 95, back: 5 },
  { id: 'S', name: 'Summit', color: '#ffd23f', stops: ['New York', 'Chicago', 'Denver', 'San Francisco'], ride: [145, 160, 160], every: 180, out: 30, back: 105 },
  { id: 'B', name: 'Sunbelt', color: '#ffa24a', stops: ['Atlanta', 'Dallas', 'Los Angeles'], ride: [135, 195], every: 115, out: 30, back: 105 },
  { id: 'P', name: 'Pacific', color: '#7df0b4', stops: ['Seattle', 'San Francisco', 'Los Angeles'], ride: [130, 85], every: 180, out: 5, back: 10 },
  { id: 'R', name: 'Prairie', color: '#d3a6ff', stops: ['Minneapolis', 'Denver', 'Austin'], ride: [120, 130], every: 70, out: 55, back: 35 },
  { id: 'L', name: 'Lakes', color: '#ff9ad5', stops: ['Chicago', 'Dallas', 'Austin'], ride: [150, 60], every: 170, out: 90, back: 30 }
];
const CHANGE = 40; // minutes needed to change planes
const ROUTES = LINES.flatMap(l => [0, 1].map(back => {
  const stops = back ? [...l.stops].reverse() : l.stops, ride = back ? [...l.ride].reverse() : l.ride, at = [0];
  ride.forEach(m => at.push(at.at(-1) + m)); return { line: l, stops, at, first: back ? l.back : l.out, key: l.id + back };
}));
const departs = (r, n, i) => r.first + n * r.line.every + r.at[i]; // minute that flight n leaves stop i
const nextFlight = (r, i, ready) => Math.ceil((ready - r.first - r.at[i]) / r.line.every);

function raptor(from, start, closed = []) {
  let prev = { [from]: { at: start, legs: [] } }, best = { [from]: start }, checked = 0; const rounds = [];
  for (let k = 0; k < 6; k++) {
    const now = {};
    for (const r of ROUTES) { if (closed.includes(r.line.id)) continue; let n = null, i0;
      r.stops.forEach((s, i) => {
        if (n !== null) { const at = departs(r, n, i); checked++; if (at < (best[s] ?? Infinity)) { best[s] = at; now[s] = { at, legs: [...prev[r.stops[i0]].legs, { route: r, n, from: r.stops[i0], to: s, leave: departs(r, n, i0), at }] }; } }
        if (prev[s]) { const m = nextFlight(r, i, prev[s].at + (k ? CHANGE : 0)); if (n === null || m < n) { n = m; i0 = i; } }
      }); }
    if (!Object.keys(now).length) break; rounds.push(now); prev = now;
  }
  return { checked, to: s => rounds.filter(r => r[s]).map(r => r[s]) }; // fewest changes first, fastest last
}
// every city you can fly to without changing, with the earliest arrival; `on` is the plane you just got off
function direct(from, now, on, closed = []) {
  const out = {};
  for (const r of ROUTES) { const i = r.stops.indexOf(from); if (i < 0 || closed.includes(r.line.id)) continue;
    const stay = on && on.route === r && departs(r, on.n, i) === now, n = stay ? on.n : nextFlight(r, i, now + (on ? CHANGE : 0));
    for (let j = i + 1; j < r.stops.length; j++) { const at = departs(r, n, j), s = r.stops[j]; if (!out[s] || at < out[s].at) out[s] = { route: r, n, from, to: s, leave: departs(r, n, i), at, stay }; } }
  return out;
}
