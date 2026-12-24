(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], C = CONTENT;
const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const put = (el, src, k) => { el.width = src.width; el.height = src.height; el.getContext('2d').drawImage(src, 0, 0); if (k) { el.style.width = src.width * k + 'px'; el.style.height = src.height * k + 'px'; } };

/* ---------- words ---------- */
$('#role').textContent = C.role; $('h1').textContent = C.name; $('#note').hidden = !C.placeholder;
$('#aboutIn').innerHTML = `<h3>Hi, I'm ${esc(C.name.split(' ')[0])}</h3>` + C.about.map(p => `<p>${esc(p)}</p>`).join('') + `<dl>${C.facts.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
$('#jobs').innerHTML = C.work.map((j, i) => `<li><div class="post"><span>${esc(j.when)}</span></div><div class="win"><div class="bar"><span>Quest_${C.work.length - i}.log</span></div><div class="in"><div><h3>${esc(j.role)}</h3><p>${esc(j.where)}<br>${esc(j.dates)}</p>${j.stat ? `<p class="stat"><b>${esc(j.stat[0])}</b>${esc(j.stat[1])}</p>` : ''}</div><ul>${j.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div></div></li>`).join('');
$('#cards').innerHTML = C.projects.map(p => `<article class="win"><div class="bar"><span>${esc(p.name.replace(/ /g, '_'))}.exe</span></div><canvas data-art="${esc(p.art)}"></canvas><div class="in"><h3>${esc(p.name)}</h3><p>${esc(p.what)}</p><ul>${p.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul><div class="tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>${p.link ? `<div class="row"><a class="btn" href="${esc(p.link)}">${esc(p.linkText || 'Open project')}</a></div>` : ''}</div></article>`).join('');
$('#pots').innerHTML = C.skills.map((s, i) => `<div class="pot"><canvas data-pot="${i % 3}"></canvas><div class="shelf"></div><div class="drawer"><h3>${esc(s.group)}</h3><ul>${s.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></div>`).join('');
$('#saves').innerHTML = C.school.map(s => `<div><b>${esc(s.when)}</b><h3>${esc(s.what)}</h3><p>${esc(s.where)}</p>${s.more ? `<small>${esc(s.more)}</small>` : ''}</div>`).join('');
$('#hello').innerHTML = C.email ? `Say hello at <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>.` : 'Your email address goes here, so people can reach you in one step.';
$('#links').innerHTML = C.links.map(([n, u]) => `<a class="btn" href="${esc(u)}">${esc(n)}</a>`).join('');
$('#paper').innerHTML = `<h1>${esc(C.name)}</h1><p>${esc(C.role)}</p><p>${C.email ? esc(C.email) + '<br>' : ''}${C.links.map(l => `<a href="${esc(l[1])}">${esc(l[1])}</a>`).join('<br>')}</p><h2>About</h2>${C.about.map(p => `<p>${esc(p)}</p>`).join('')}
<h2>Experience</h2>${C.work.map(j => `<h3>${esc(j.role)}, ${esc(j.where)} (${esc(j.dates)})</h3><ul>${j.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`).join('')}
<h2>Projects</h2>${C.projects.map(p => `<h3>${esc(p.name)} (${esc(p.dates)})</h3><p>${esc(p.what)} ${esc(p.tags.join(', '))}.</p><ul>${p.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`).join('')}
<h2>Skills</h2>${C.skills.map(s => `<p><b>${esc(s.group)}:</b> ${s.list.map(esc).join(', ')}</p>`).join('')}<h2>Education</h2>${C.school.map(s => `<p><b>${esc(s.what)}</b>, ${esc(s.where)} (${esc(s.when)})${s.more ? '<br>Coursework: ' + esc(s.more) : ''}</p>`).join('')}`;
const plain = $('#plain'); $$('[data-plain]').forEach(b => b.onclick = () => { plain.showModal(); plain.scrollTop = 0; }); $('#shut').onclick = () => plain.close(); plain.onclick = e => e.target === plain && plain.close();

/* ---------- pictures ---------- */
const size = { cursor: 5, pad: 4, folder: 5, sit: 6, expand: 3, run: 2 };
$$('[data-s]').forEach(c => put(c, S[c.dataset.s](), size[c.dataset.s])); put($('.c2'), S.cursor(), 3);
$$('[data-art]').forEach(c => put(c, postcard(c.dataset.art))); $$('[data-pot]').forEach(c => put(c, plant(+c.dataset.pot), 4));
function backdrops() {
  const k = innerWidth < 700 ? 3 : 4;
  for (const id of ['meadow', 'shop', 'night']) { const box = $('#' + id), c = box.querySelector('.bg'), b = c.getBoundingClientRect(); c.width = Math.ceil(b.width / k); c.height = Math.ceil(b.height / k);
    if (id === 'meadow') { const s = $('#cat').getBoundingClientRect(); meadow(c, { x: (s.left + s.width / 2 - b.left) / k, y: (s.bottom - b.top) / k, r: Math.min(c.width * .2, 62) }); }
    if (id === 'shop') shop(c, innerWidth < 700 ? 9 : c.width * .075); if (id === 'night') night(c); }
}
const sits = [catSit(0), catSit(1)], cat = $('#cat');
if (!still) setInterval(() => { put(cat.firstChild, sits[1], 6); setTimeout(() => put(cat.firstChild, sits[0], 6), 160); }, 3400);
cat.onclick = () => { for (let i = 0; i < 3; i++) { const b = document.createElement('b'), c = cv(1, 1); put(c, S.heart(), 4); b.style.setProperty('--dx', (i - 1) * 46 + 'px'); b.append(c); cat.append(b); setTimeout(() => b.remove(), 1000); } };

/* ---------- the cat walks the nav bar ---------- */
const links = $$('nav a'), stops = links.map(a => $(a.getAttribute('href'))), walker = $('#walker'), runs = [0, 1, 2].map(catRun);
let lastY = scrollY, facing = 1;
function walk() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight, tops = stops.map((s, i) => i ? Math.min(max, s.getBoundingClientRect().top + y) : 0);
  let i = 0; while (i < tops.length - 1 && y >= tops[i + 1] - 4) i++;
  const f = i < tops.length - 1 ? Math.max(0, Math.min(1, (y - tops[i]) / (tops[i + 1] - tops[i] || 1))) : 0, step = innerWidth / links.length;
  if (Math.abs(y - lastY) > 1) facing = y > lastY ? 1 : -1; lastY = y;
  put(walker, runs[still ? 0 : (y / 40 | 0) % 2]); walker.style.transform = `translateX(${(i + f + .5) * step - 31}px) scaleX(${facing})`;
  const now = f > .6 ? i + 1 : i; links.forEach((a, n) => n === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', () => requestAnimationFrame(walk), { passive: true });

let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { backdrops(); walk(); }, 180); });
backdrops(); walk(); document.fonts?.ready.then(() => { backdrops(); walk(); });
})();
