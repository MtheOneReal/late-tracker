import * as R from './rules.js';
import { openStore, COLS } from './store.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = (s, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(R.parse(s));
const dayShort = (s) => fmt(s, { day: 'numeric', month: 'short' });
const dayLong = (s) => fmt(s, { weekday: 'long', day: 'numeric', month: 'long' });
const times = (n) => `${n} ${n === 1 ? 'time' : 'times'}`;
const uid = () => crypto.randomUUID().slice(0, 12);

// Ready-made gradients: main colour -> second colour. Any other colour gets its second colour from autoTo().
const PRESETS = { '#F2569B': '#FFA47C', '#6C9BFA': '#A78BFA', '#9B7BF0': '#F09AD8', '#FF9A62': '#FFD36E', '#2FB79A': '#8ADF8E', '#E9B824': '#FFE889', '#EF5B5B': '#FF9FB2', '#38B6E0': '#7FE3D4', '#7DB83A': '#D6E26A', '#C86BDB': '#FF8FB8', '#B07D5B': '#F0C49A', '#5B6B95': '#9DB8E8', '#44D62C': '#B4F461' };
const COLORS = Object.keys(PRESETS);
function autoTo(hex) { // same colour family, moved round the colour wheel and lighter
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = (d ? (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0) + 38, L = Math.min(.82, l + .14), a = sat * Math.min(L, 1 - L);
  return '#' + [0, 8, 4].map((n) => { const k = (n + h / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
}
const safe = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c.toUpperCase() : '#999999');
const ends = (c) => { c = safe(c); return [c, PRESETS[c] || autoTo(c)]; };
const grad = (c, deg = 135) => `linear-gradient(${deg}deg, ${ends(c).join(', ')})`;
const I = {
  home: '<path d="M3 11 12 4l9 7v8a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  stats: '<path d="M6 20v-7M12 20V4M18 20v-11"/>',
  pie: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M16 3.5A9 9 0 0 1 20.5 8H16z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', next: '<path d="m9 6 6 6-6 6"/>', prev: '<path d="m15 6-6 6 6 6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  bank: '<path d="M3 10 12 4l9 6M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 20h18"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
  wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  food: '<path d="M4 11h16a8 8 0 0 1-16 0zM9 21h6M8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  sunset: '<path d="M4 16a8 8 0 0 1 16 0M2 20h20M12 4v2M4 8l1.5 1.5M20 8l-1.5 1.5"/>',
  crown: '<path d="m3 8 4 4 5-7 5 7 4-4-2 11H5z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  down: '<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>', up: '<path d="M12 16V5M7 9l5-5 5 5M4 20h16"/>',
  check: '<path d="m5 12 5 5L20 7"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>'
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- state ---------- */
const S = { people: null, entries: null, rounds: null, config: null, owner: false, error: null, tab: 'home', day: R.today(), month: R.today().slice(0, 7), range: 'round', openRound: null, hist: { view: 'lates', period: 'all', who: null, from: R.today().slice(0, 8) + '01', to: R.today() } };
let store = null;
const cfg = () => ({ workdays: [1, 2, 3, 4, 5], daysOff: [], team: 'Production Team', accent: '#6B4DE0', ...((S.config || []).find((c) => c.id === 'app') || {}) });
const strip = ({ id, ...d }) => d;
const person = (id) => S.people.find((p) => p.id === id) || { id, name: 'Unknown', color: '#999999' };
const current = () => S.rounds.filter((r) => !r.endDate).sort((a, b) => b.no - a.no)[0]
  || { id: 'r' + (S.rounds.length + 1), no: S.rounds.length + 1, startDate: R.today(), virtual: true };
const roundOf = (e) => S.rounds.find((r) => r.id === e.roundId);
const inRound = (id) => S.entries.filter((e) => e.roundId === id);
const amt = (e) => R.amountOf(e, roundOf(e), cfg());
const sum = (list) => R.totals(list, roundOf, cfg());
const newest = (a, b) => b.date.localeCompare(a.date) || (b.half > a.half ? 1 : b.half < a.half ? -1 : 0);
const firstName = (p) => p.name.split(' ')[0];

function ranking(list) {
  const m = {};
  list.forEach((e) => { const r = (m[e.personId] ||= { p: person(e.personId), n: 0, paid: 0, owed: 0, pot: 0 }); r.n++; const a = amt(e); if (e.status === 'paid') { r.paid += a; if (!e.used) r.pot += a; } else r.owed += a; });
  return Object.values(m).sort((a, b) => b.n - a.n || b.paid + b.owed - a.paid - a.owed);
}
const topNames = (rank) => { const t = rank.filter((r) => r.n === rank[0]?.n); return { n: t[0]?.n || 0, list: t.map((r) => r.p), names: t.map((r) => firstName(r.p)).join(' & ') }; };

/* ---------- small parts ---------- */
const lum = (h) => { const c = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const inkOn = (c) => { const L = ends(c).map(lum); return 1.05 / (Math.max(...L) + .05) > (Math.min(...L) + .05) / .057 ? '#FFFFFF' : '#15131F'; }; // readable on both ends
const initials = (n) => n.trim().split(/\s+/).map((w) => [...w][0]).slice(0, 2).join('').toUpperCase();
const avatar = (p, cls = '') => (p.photo
  ? `<span class="av ph ${cls}" style="background:${grad(p.color)}"><img src="${esc(p.photo)}" alt="" draggable="false"></span>`
  : `<span class="av ${cls}" style="background:${grad(p.color)};color:${inkOn(p.color)}">${esc(initials(p.name))}</span>`);
// Staff photo: centre-cropped square, small enough to live inside the person's database record.
async function shrinkPhoto(file, size = 320) {
  let src; try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(file); }); }
  const w = src.width || src.naturalWidth, h = src.height || src.naturalHeight, side = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = size;
  c.getContext('2d').drawImage(src, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
  return c.toDataURL('image/jpeg', .82);
}

function payTag(e) {
  if (e.status !== 'paid') return `<span class="tag owe">${ic('wait')}Not paid</span>`;
  if (e.used) return `<span class="tag used">${ic('food')}Used for food</span>`;
  if (!e.method) return `<span class="tag">${ic('check')}Paid</span>`;
  return `<span class="tag ${e.method}">${ic(e.method)}${e.method === 'bank' ? 'Bank' : 'Cash'}</span>`;
}
function row(e, withDate = true) {
  const p = person(e.personId);
  const dbl = e.status !== 'paid' && e.custom == null && amt(e) > R.fineFor(e.step);
  const inner = `${avatar(p)}<span class="row-main"><b>${esc(p.name)}</b><small>${withDate ? dayShort(e.date) + ' · ' : ''}${e.half === 'am' ? 'Morning' : 'Afternoon'} ${R.bandLabel(e.half, e.step)}</small>${e.note ? `<small class="note">${esc(e.note)}</small>` : ''}</span><span class="row-end"><b>${money(amt(e))}</b>${payTag(e)}${dbl ? `<small>${money(R.fineFor(e.step))} × ${amt(e) / R.fineFor(e.step)} days</small>` : ''}</span>`;
  return S.owner ? `<button class="row" data-act="edit" data-id="${e.id}" aria-label="Edit ${esc(p.name)}, ${dayShort(e.date)}">${inner}</button>` : `<div class="row">${inner}</div>`;
}
const rows = (list, empty, d) => (list.length ? `<div class="list">${list.map((e) => row(e, d)).join('')}</div>` : `<p class="empty">${empty}</p>`);

function ring(rank, t, round) {
  const C = 150, r = 112, w = 25, full = 2 * Math.PI * r;
  const parts = rank.filter((x) => x.pot > 0), total = parts.reduce((s, x) => s + x.pot, 0);
  let at = 0, arcs = '', defs = ''; const spots = [];
  const gap = parts.length > 1 ? w + 7 : 0, room = full - gap * parts.length;
  parts.forEach((x, i) => {
    const len = Math.max(1, room * x.pot / total), mid = (at + len / 2) / full * 2 * Math.PI - Math.PI / 2;
    defs += `<linearGradient id="g${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ends(x.p.color)[0]}"/><stop offset="1" stop-color="${ends(x.p.color)[1]}"/></linearGradient>`;
    arcs += parts.length === 1 ? `<circle cx="${C}" cy="${C}" r="${r}" stroke="url(#g${i})"/>`
      : `<circle cx="${C}" cy="${C}" r="${r}" stroke="url(#g${i})" stroke-linecap="round" stroke-dasharray="${len} ${full - len}" stroke-dashoffset="${-at}" transform="rotate(-90 ${C} ${C})"/>`;
    spots.push({ x, mid });
    at += len + gap;
  });
  // Keep name labels from covering each other when some shares are small.
  const n = spots.length, min = Math.min(.62, 2 * Math.PI / n);
  for (let k = 0; n > 1 && k < 60; k++) spots.forEach((a, i) => { const b = spots[(i + 1) % n], d = b.mid + (i === n - 1 ? 2 * Math.PI : 0) - a.mid; if (d < min) { a.mid -= (min - d) / 2; b.mid += (min - d) / 2; } });
  const marks = spots.map(({ x, mid }) => `<button class="bubble" data-act="who" data-id="${esc(x.p.id)}" aria-label="All lates by ${esc(x.p.name)}" style="left:${(C + r * Math.cos(mid)) / 3}%;top:${(C + r * Math.sin(mid)) / 3}%"><b>${esc(firstName(x.p))}</b><small>${money(x.pot).replace('.00', '')}</small></button>`).join('');
  let dots = ''; for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * Math.PI; dots += `<circle cx="${C + 91 * Math.cos(a)}" cy="${C + 91 * Math.sin(a)}" r="1.3"/>`; }
  return `<div class="ring"><svg viewBox="0 0 300 300" role="img" aria-label="${money(t.pot)} in the pot, split by person"><defs>${defs}</defs><g fill="#DCDCE4">${dots}</g><g fill="none" stroke-width="${w}"><circle cx="${C}" cy="${C}" r="${r}" stroke="#F1F1F4"/>${arcs}</g></svg>${marks}
  <div class="ring-mid"><span>In the pot</span><strong>${money(t.pot)}</strong><em>Round ${round.no} · ${times(t.lates)} late</em></div></div>`;
}

function bars(rank, t, round) {
  const parts = rank.filter((x) => x.pot > 0).sort((a, b) => b.pot - a.pot), max = parts[0]?.pot || 1;
  return `<div class="colchart"><div class="col-head"><span>In the pot</span><strong>${money(t.pot)}</strong><em>Round ${round.no} · ${times(t.lates)} late</em></div>
  ${parts.length ? `<div class="colwrap" tabindex="0" role="group" aria-label="Money in the pot by person">${parts.map((x) => `<button class="colx" data-act="who" data-id="${esc(x.p.id)}" aria-label="All lates by ${esc(x.p.name)}"><div><b>${money(x.pot).replace('.00', '')}</b><u style="height:calc((100% - 26px) * ${x.pot / max});background:${grad(x.p.color, 0)}"></u></div><span>${esc(firstName(x.p))}</span></button>`).join('')}</div>` : '<div class="colwrap none"><p>No money in the pot yet.</p></div>'}</div>`;
}
// Ring or bars: each viewer's own choice, kept on their device.
let chart = 'ring'; try { chart = localStorage.getItem('lt-chart') === 'bars' ? 'bars' : 'ring'; } catch { /* storage off: start with the ring */ }
const chartSwitch = () => `<div class="chart-top"><h2>Who paid</h2><div class="switch" role="group" aria-label="Chart type">${[['ring', 'pie', 'Ring chart'], ['bars', 'stats', 'Bar chart']].map(([k, i, l]) => `<button data-act="chart" data-k="${k}" aria-pressed="${chart === k}" aria-label="${l}" title="${l}">${ic(i)}</button>`).join('')}</div></div>`;


const tiles = (t) => `<div class="tiles">${[['cash', 'ok', 'Collected', money(t.earned), ''], ['food', 'used', 'Used for food', money(t.used), ''], ['wait', 'owe', 'Not paid', money(t.unpaid), t.unpaid ? 'red' : '']].map(([i, k, l, v, c]) => `<span class="tile ${k}"><i>${ic(i)}</i><small>${l}</small><b class="${c}">${v}</b></span>`).join('')}</div>`;
const medal = (i) => `<span class="pos p${i + 1}">${i + 1}</span>`;
function board(rank, limit = 99) {
  const max = rank[0]?.n || 1;
  return rank.length ? `<div class="board">${rank.slice(0, limit).map((r, i) => `<button class="lb" data-act="who" data-id="${esc(r.p.id)}" aria-label="All lates by ${esc(r.p.name)}">${medal(i)}${avatar(r.p, 'md')}<div class="lb-main"><span class="lb-top"><b>${esc(r.p.name)}</b><em>${times(r.n)}</em></span><span class="bar"><u style="width:${r.n / max * 100}%;background:${grad(r.p.color, 90)}"></u></span><small>${money(r.paid)} paid${r.owed ? ` · <em class="red">${money(r.owed)} not paid</em>` : ''}</small></div>${ic('next')}</button>`).join('')}</div>` : '<p class="empty">No lates recorded.</p>';
}
function podium(rank) {
  if (rank.length < 2) return '';
  const order = rank.length >= 3 ? [1, 0, 2] : [1, 0];
  return `<div class="podium">${order.map((i) => { const r = rank[i]; return `<button class="pod p${i + 1}" data-act="who" data-id="${esc(r.p.id)}" aria-label="All lates by ${esc(r.p.name)}">${i === 0 ? `<span class="crown">${ic('crown')}</span>` : ''}${avatar(r.p, i === 0 ? 'xl' : 'lg2')}<b>${esc(firstName(r.p))}</b><span class="stand" style="background:${grad(r.p.color, 180)};color:${inkOn(r.p.color)}">${medal(i)}<strong>${r.n}×</strong></span></button>`; }).join('')}</div>`;
}
function weekdays(list) {
  const days = [1, 2, 3, 4, 5, 6, 0].filter((d) => cfg().workdays.includes(d)), n = days.map((d) => list.filter((e) => R.parse(e.date).getUTCDay() === d).length), mx = Math.max(...n, 1);
  return `<div class="wk">${days.map((d, i) => `<div class="wkc ${n[i] === mx && mx > 0 ? 'max' : ''}"><b>${n[i]}</b><span class="wkbar"><u style="height:${Math.max(n[i] / mx * 100, 6)}%"></u></span><small>${DAYN[d]}</small></div>`).join('')}</div>`;
}

/* ---------- app colour ---------- */
const ACCENTS = { '#6B4DE0': '#9A4FDE', '#C22E73': '#E0487F', '#3D5BC9': '#6B4DE0', '#0F7FA8': '#3D5BC9', '#12806A': '#2E8F4E', '#4B7F1E': '#12806A', '#B4540F': '#C22E73', '#C73A3A': '#C2410C', '#8A3DB8': '#C22E73', '#4C5B7A': '#6C7BA3' };
// Dark and middle colours get white text, light colours get dark text, so buttons stay readable.
function accentSet(hex) {
  const a = safe(hex), light = lum(a) > .4;
  const tune = (c) => { while (!light && lum(c) > .183) c = '#' + [1, 3, 5].map((i) => Math.floor(parseInt(c.slice(i, i + 2), 16) * .96).toString(16).padStart(2, '0')).join(''); return c; };
  return { from: tune(a), to: tune(ACCENTS[a] || autoTo(a)), ink: light ? '#15131F' : '#FFFFFF' };
}
const accentGrad = (hex) => { const x = accentSet(hex); return `linear-gradient(120deg, ${x.from}, ${x.to})`; };
function applyAccent(hex) {
  const x = accentSet(hex), st = document.documentElement.style;
  st.setProperty('--accent', x.from); st.setProperty('--accent-grad', accentGrad(hex)); st.setProperty('--on-accent', x.ink);
  let ink = safe(hex); while (lum(ink) > .09) ink = '#' + [1, 3, 5].map((i) => Math.floor(parseInt(ink.slice(i, i + 2), 16) * .95).toString(16).padStart(2, '0')).join('');
  st.setProperty('--sel-ink', ink); // text on softly tinted, selected choices
  st.setProperty('--accent-deep', `color-mix(in srgb, ${x.from} 85%, ${x.ink === '#FFFFFF' ? 'black' : 'white'})`);
  try { localStorage.setItem('lt-accent', hex); } catch { /* storage off: the colour still comes from the database */ }
}
try { const c = localStorage.getItem('lt-accent'); if (c) applyAccent(c); } catch { /* same */ }
function accentPanel() {
  const cur = safe(cfg().accent), own = !ACCENTS[cur];
  return `<section class="panel"><h2>App colour</h2><div class="swatches">${Object.keys(ACCENTS).map((c) => `<button data-act="accent" data-v="${c}" style="background:${accentGrad(c)};color:${accentSet(c).ink}" aria-pressed="${c === cur}" aria-label="App colour ${c}">${c === cur ? ic('check') : ''}</button>`).join('')}<label class="anyc ${own ? 'on' : ''}" ${own ? `style="background:${accentGrad(cur)};color:${accentSet(cur).ink}"` : ''}><span class="vh">Pick any app colour</span><input type="color" data-in="accent" value="${cur}">${ic(own ? 'check' : 'plus')}</label></div><p class="hint">${ic('info')}Changes the buttons and selected items for everyone. The last circle picks any colour.</p></section>`;
}

/* ---------- screens ---------- */
const greet = () => { const m = R.nowMinutes(); return m < 720 ? 'Good morning!' : m < 1020 ? 'Good afternoon!' : 'Good evening!'; };
const head = (title) => `<header class="top"><button class="round-btn" data-act="tab" data-tab="home" aria-label="Back to Home">${ic('back')}</button><h1>${title}</h1><span class="round-space"></span></header>`;

function week() {
  const t = R.today();
  return `<div class="week">${[-5, -4, -3, -2, -1, 0, 1].map((n) => {
    const d = R.addDays(t, n), ppl = [...new Set(S.entries.filter((e) => e.date === d).map((e) => e.personId))];
    return `<button class="wd ${n === 0 ? 'now' : ''}" data-act="goday" data-day="${d}" aria-label="${dayLong(d)}, ${ppl.length} late"><b>${+d.slice(8)}</b><span>${n === 0 ? 'Today' : fmt(d, { weekday: 'short' })}</span><i>${ppl.slice(0, 3).map((id) => `<u style="background:${esc(person(id).color)}"></u>`).join('')}</i></button>`;
  }).join('')}</div>`;
}

function hero(top, t, round) {
  if (!top.n) return `<section class="hero calm"><div class="hero-text"><span class="hero-k">${ic('crown')}Late the most</span><strong class="hero-big">Nobody yet</strong><small>Keep it up, Round ${round.no} is clean</small></div></section>`;
  return `<button class="hero" ${top.list.length === 1 ? `data-act="who" data-id="${esc(top.list[0].id)}"` : 'data-act="tab" data-tab="stats"'}><div class="hero-text"><span class="hero-k">${ic('crown')}Late the most</span><strong class="hero-big">${top.n}<em>${top.n === 1 ? 'time' : 'times'}</em></strong><b>${esc(top.names)}</b><small>Round ${round.no} · ${times(t.lates)} late in total</small></div><span class="hero-faces n${Math.min(top.list.length, 3)}">${top.list.slice(0, 3).map((p) => avatar(p, 'xl')).join('')}</span></button>`;
}
function home() {
  const r = current(), list = inRound(r.id), t = sum(list), rank = ranking(list), top = topNames(rank);
  const owe = list.filter((e) => e.status !== 'paid').sort(newest);
  return `<header class="top home-top"><span class="logo">${ic('wait')}</span><span class="hello"><small>${greet()}</small><b>${esc(cfg().team)}</b></span><button class="round-btn" data-act="tab" data-tab="settings" aria-label="Settings">${ic('gear')}</button></header>
  ${week()}
  <div class="cols"><div>
    ${hero(top, t, r)}${tiles(t)}
    <div class="chart-top"><h2>Late ranking</h2><button class="link" data-act="tab" data-tab="stats">See all</button></div>${board(rank, 5)}
    <button class="today" data-act="tab" data-tab="calendar"><i>${ic('sun')}</i><span><small>Late today · ${dayShort(R.today())}</small><b>${S.entries.filter((e) => e.date === R.today()).length || 'Nobody'}</b></span>${ic('next')}</button>
  </div><div>
    ${S.owner ? `<button class="banner" data-act="meal"><span><b>Time to eat together?</b><small>Use the ${money(t.pot)} and start a new round</small></span><i>${ic('food')}</i></button>` : ''}
    ${chartSwitch()}${chart === 'bars' ? bars(rank, t, r) : ring(rank, t, r)}
    ${owe.length ? `<h2>Not paid yet</h2><p class="hint">${ic('info')}The same fine is added every working day until paid</p>${rows(owe)}` : ''}
    <h2>Latest</h2>${rows(list.filter((e) => e.status === 'paid').sort(newest).slice(0, 5), 'No paid fines in this round yet.')}
  </div></div>`;
}

// A small pie for a day with several people: one wedge each, sized by their lates, pulled slightly apart.
const lighten = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k + 255 * (1 - k)).toString(16).padStart(2, '0')).join('');
function pie(parts) {
  const total = parts.reduce((n, [, v]) => n + v, 0), R0 = 47, pt = (a, r, dx, dy) => `${(50 + dx + r * Math.cos(a)).toFixed(2)} ${(50 + dy + r * Math.sin(a)).toFixed(2)}`;
  let at = -Math.PI * .75; // first cut runs diagonally, so two people never look like a flat stripe
  const paths = parts.map(([c, v]) => {
    const a = at, b = (at += v / total * 2 * Math.PI), m = (a + b) / 2, dx = 2.6 * Math.cos(m), dy = 2.6 * Math.sin(m);
    return `<path d='M${pt(0, 0, dx, dy)} L${pt(a, R0, dx, dy)} A${R0} ${R0} 0 ${b - a > Math.PI ? 1 : 0} 1 ${pt(b, R0, dx, dy)} Z' fill='${c}'/>`;
  }).join('');
  return `#fff url(&quot;data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${paths}</svg>`)}&quot;) center / 100% no-repeat`;
}
function calendar() {
  const [y, m] = S.month.split('-').map(Number), first = `${S.month}-01`, lead = R.parse(first).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), c = cfg(), t = R.today();
  let cells = '<span></span>'.repeat(lead); const ppl = new Set();
  for (let i = 1; i <= days; i++) {
    const d = `${S.month}-${String(i).padStart(2, '0')}`, es = S.entries.filter((e) => e.date === d), ids = [...new Set(es.map((e) => e.personId))];
    ids.forEach((x) => ppl.add(x));
    const tint = (x) => `color-mix(in srgb, ${esc(person(x).color)} 45%, white)`;
    const bg = ids.length === 1 ? `background:linear-gradient(135deg, ${ends(person(ids[0]).color).map((x) => `color-mix(in srgb, ${x} 55%, white)`).join(', ')})` : ids.length ? `background:${pie(ids.map((x) => [lighten(safe(person(x).color), .5), es.filter((e) => e.personId === x).length]))}` : '';
    cells += `<button class="cd ${ids.length ? 'has' : ''} ${d === S.day ? 'sel' : ''} ${d === t ? 'today' : ''} ${R.isWorkday(d, c) ? '' : 'off'} ${c.daysOff.includes(d) ? 'holiday' : ''}" data-act="day" data-day="${d}" aria-pressed="${d === S.day}" aria-label="${dayLong(d)}, ${es.length} late" style="${bg}">${i}${es.length > 1 ? `<sup>${es.length}</sup>` : ''}</button>`;
  }
  const list = S.entries.filter((e) => e.date === S.day).sort(newest), off = c.daysOff.includes(S.day), weekday = c.workdays.includes(R.parse(S.day).getUTCDay());
  return `${head('Calendar')}<div class="cols"><div><section class="panel"><div class="cal-head"><button class="round-btn sm" data-act="month" data-n="-1" aria-label="Previous month">${ic('prev')}</button><b>${fmt(first, { month: 'long', year: 'numeric' })}</b><button class="round-btn sm" data-act="month" data-n="1" aria-label="Next month">${ic('next')}</button></div>
  <div class="grid">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<span class="dn">${d}</span>`).join('')}${cells}</div></section>
  <div class="legend">${[...ppl].map((id) => `<span><u style="background:${esc(person(id).color)}"></u>${esc(firstName(person(id)))}</span>`).join('')}<span><u class="dash"></u>Day off</span></div></div>
  <div><h2>${dayLong(S.day)}</h2>${off ? '<p class="hint">Day off: nothing is added to unpaid fines on this day.</p>' : ''}${rows(list, S.day > t ? 'This day hasn’t happened yet.' : 'Nobody was late.', false)}
  ${S.owner ? `<div class="btns">${S.day <= t ? `<button class="btn dark" data-act="add" data-day="${S.day}">${ic('plus')}Add late</button>` : ''}${weekday ? `<button class="btn" data-act="dayoff">${off ? 'Make it a working day' : 'Mark as day off'}</button>` : ''}</div>` : ''}</div></div>`;
}

const split = (a, b) => { const t = a.v + b.v, p = t ? a.v / t * 100 : 50; return `<div class="split">${[[a, p], [b, 100 - p]].map(([x, pc]) => `<span style="flex:${Math.max(pc, t ? 0 : 50)} 0 0;background:${t ? x.c : '#EDEDF1'}"></span>`).join('')}</div><div class="split-key">${[a, b].map((x) => `<span><i style="background:${x.c}">${ic(x.i)}</i><span><small>${x.l}</small><b>${x.t}</b></span></span>`).join('')}</div>`; };

function statBlocks(list) {
  const rank = ranking(list), t = sum(list), am = list.filter((e) => e.half === 'am').length;
  return `<div class="cols"><div><section class="panel"><h2>Who is late the most</h2>${podium(rank)}${board(rank)}</section></div>
  <div><section class="panel"><h2>Money</h2>${tiles(t)}</section>
  <section class="panel"><h2>Which day is worst</h2>${list.length ? weekdays(list) : '<p class="empty">No lates recorded.</p>'}</section>
  <section class="panel"><h2>Bank or cash</h2>${split({ l: 'Bank', v: t.bank, t: money(t.bank), c: '#BBD3FF', i: 'bank' }, { l: 'Cash', v: t.cash, t: money(t.cash), c: '#BFE8CF', i: 'cash' })}${t.unknown ? `<p class="hint">${ic('info')}${money(t.unknown)} was paid without noting bank or cash</p>` : ''}</section>
  <section class="panel"><h2>Morning or afternoon</h2>${split({ l: 'Morning', v: am, t: times(am), c: '#FFD3B5', i: 'sun' }, { l: 'Afternoon', v: list.length - am, t: times(list.length - am), c: '#E0C8FB', i: 'sunset' })}</section></div></div>`;
}
const stats = () => `${head('Stats')}<div class="seg" role="group" aria-label="Period">${[['round', `Round ${current().no}`], ['all', 'All time']].map(([k, l]) => `<button data-act="range" data-k="${k}" aria-pressed="${S.range === k}">${l}</button>`).join('')}</div>${statBlocks(S.range === 'round' ? inRound(current().id) : S.entries)}`;

// History: every late, filtered by period, dates and person, newest first and grouped by month.
const PERIODS = [['all', 'All time'], ['year', 'This year'], ['month', 'This month'], ['week', 'This week'], ['custom', 'Pick dates']];
function histRange() {
  const h = S.hist, t = R.today(), dow = (R.parse(t).getUTCDay() + 6) % 7; // weeks start on Monday
  return { all: ['', ''], year: [t.slice(0, 5) + '01-01', t], month: [t.slice(0, 8) + '01', t], week: [R.addDays(t, -dow), t], custom: [h.from <= h.to ? h.from : h.to, h.from <= h.to ? h.to : h.from] }[h.period];
}
function history() {
  const h = S.hist, tabs = `<div class="seg" role="group" aria-label="Show">${[['lates', 'All lates'], ['rounds', 'Team meals']].map(([k, l]) => `<button data-act="hview" data-k="${k}" aria-pressed="${h.view === k}">${l}</button>`).join('')}</div>`;
  if (S.openRound || h.view === 'rounds') return S.openRound ? rounds() : `${head('History')}${tabs}${rounds()}`;
  const [a, b] = histRange(), who = h.who && S.people.find((p) => p.id === h.who);
  const inDates = S.entries.filter((e) => !a || (e.date >= a && e.date <= b));
  const list = inDates.filter((e) => !who || e.personId === who.id).sort(newest), t = sum(list);
  const ppl = [...S.people].filter((p) => !p.hidden || S.entries.some((e) => e.personId === p.id)).sort((x, y) => x.name.localeCompare(y.name));
  const groups = []; list.forEach((e) => { const k = e.date.slice(0, 7); (groups.at(-1)?.k === k ? groups.at(-1).l : (groups.push({ k, l: [] }), groups.at(-1).l)).push(e); });
  const label = { all: 'all time', year: 'this year', month: 'this month', week: 'this week', custom: null }[h.period] ?? `from ${dayShort(a)} to ${dayShort(b)}`;
  return `${head('History')}${tabs}
  <div class="filters"><div class="scrollx" role="group" aria-label="Period">${PERIODS.map(([k, l]) => `<button class="chip" data-act="hperiod" data-k="${k}" aria-pressed="${h.period === k}">${l}</button>`).join('')}</div>
  ${h.period === 'custom' ? `<div class="two dates"><label>From<input type="date" data-in="hfrom" max="${R.today()}" value="${h.from}"></label><label>To<input type="date" data-in="hto" max="${R.today()}" value="${h.to}"></label></div>` : ''}
  <div class="scrollx" role="group" aria-label="Person"><button class="chip" data-act="hwho" data-id="" aria-pressed="${!who}">Everyone</button>${ppl.map((p) => `<button class="chip who" data-act="hwho" data-id="${esc(p.id)}" aria-pressed="${who?.id === p.id}">${avatar(p, 'sm')}${esc(firstName(p))}</button>`).join('')}</div></div>
  ${who ? `<section class="pcard">${avatar(who, 'lg2')}<span><b>${esc(who.name)}</b><small>${times(list.length)} late · ${label}</small></span><button class="round-btn sm" data-act="hwho" data-id="" aria-label="Show everyone">${ic('close')}</button></section>` : ''}
  <div class="tiles">${[['wait', 'n', 'Lates', String(list.length), ''], ['cash', 'ok', 'Paid', money(t.earned), ''], ['wait', 'owe', 'Not paid', money(t.unpaid), t.unpaid ? 'red' : '']].map(([i, k, l, v, c]) => `<span class="tile ${k}"><i>${ic(i)}</i><small>${l}</small><b class="${c}">${v}</b></span>`).join('')}</div>
  ${list.length ? groups.map((g) => { const gt = sum(g.l); return `<div class="mhead"><h2>${fmt(g.k + '-01', { month: 'long', year: 'numeric' })}</h2><small>${times(g.l.length)} · ${money(gt.earned + gt.unpaid)}</small></div>${rows(g.l)}`; }).join('') : `<p class="empty">${who ? `${esc(firstName(who))} wasn’t late ${label}.` : `Nobody was late ${label}.`}</p>`}`;
}
function rounds() {
  const done = S.rounds.filter((r) => r.endDate).sort((a, b) => b.no - a.no), cur = current();
  if (S.openRound) {
    const r = S.rounds.find((x) => x.id === S.openRound), list = inRound(r.id).sort(newest);
    return `<header class="top"><button class="round-btn" data-act="round" data-id="" aria-label="Back to History">${ic('back')}</button><h1>Round ${r.no}</h1><span class="round-space"></span></header>
    <section class="banner still"><span><b>${esc(r.meal || 'Team meal')}</b><small>${dayShort(r.startDate)} – ${dayShort(r.endDate)}${r.mealCost != null ? ` · meal cost ${money(r.mealCost)}` : ''}</small></span><i>${ic('food')}</i></section>
    ${statBlocks(list)}<h2>All ${list.length} lates</h2>${rows(list, 'No lates in this round.')}
    ${S.owner && r === done[0] && !inRound(cur.id).length ? `<div class="btns"><button class="btn" data-act="reopen" data-id="${r.id}">Reopen this round</button></div>` : ''}`;
  }
  return `<div class="rounds">
  <button class="rcard live" data-act="tab" data-tab="home"><span class="rno">Round ${cur.no}<em>Now</em></span><b>${money(sum(inRound(cur.id)).pot)}</b><small>${times(inRound(cur.id).length)} late since ${dayShort(cur.startDate)}</small></button>
  ${done.map((r) => { const l = inRound(r.id), t = sum(l), top = topNames(ranking(l)); return `<button class="rcard" data-act="round" data-id="${r.id}"><span class="rno">Round ${r.no}<span class="avs">${top.list.slice(0, 3).map((p) => avatar(p, 'sm')).join('')}</span></span><b>${money(t.earned)}</b><small>${esc(r.meal || 'Team meal')} · ${dayShort(r.endDate)}</small><small>${top.n ? `${esc(top.names)} late the most (${times(top.n)})` : 'Nobody was late'}</small></button>`; }).join('')}</div>
  ${done.length ? '' : '<p class="empty">After your first team meal, the finished round is kept here.</p>'}`;
}

const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function settings() {
  const c = cfg(), item = (act, icon, bg, fg, t, s) => `<button class="set" data-act="${act}"><i style="background:${bg};color:${fg}">${ic(icon)}</i><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></button>`;
  const rules = `<section class="panel"><h2>Fine rules</h2><table><thead><tr><th>Morning</th><th>Afternoon</th><th>Fine</th></tr></thead><tbody>${[0, 1, 2, 3, 4, 5, 6].map((s) => `<tr><td>${R.bandLabel('am', s)}</td><td>${R.bandLabel('pm', s)}</td><td><b>${money(R.fineFor(s))}</b></td></tr>`).join('')}</tbody></table><p class="hint">${ic('info')}Not paid the same day? The same fine is added every working day. For example, $4 becomes $8, then $12.</p></section>`;
  if (!S.owner) return `${head('Settings')}<div class="cols"><div>${rules}</div><div><section class="panel"><h2>Owner</h2>${item('signin', 'lock', '#E3E9FF', '#3D5BC9', 'Owner sign in', 'Only the owner can add or change lates')}</section></div></div>`;
  return `${head('Settings')}<div class="cols"><div><section class="panel"><h2>Team</h2>${[...S.people].sort((a, b) => !!a.hidden - !!b.hidden || a.name.localeCompare(b.name)).map((p) => `<button class="set ${p.hidden ? 'dim' : ''}" data-act="person" data-id="${p.id}">${avatar(p)}<span><b>${esc(p.name)}</b>${p.hidden ? '<small>Not on the team now</small>' : ''}</span>${ic('edit')}</button>`).join('')}${item('person', 'plus', '#FFE1EE', '#C22E73', 'Add a person')}</section>
  <section class="panel"><h2>Working days</h2><div class="chips seven">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button class="chip" data-act="workday" data-d="${d}" aria-pressed="${c.workdays.includes(d)}">${DAYN[d]}</button>`).join('')}</div><p class="hint">${ic('info')}Unpaid fines grow only on these days. For a holiday, open the Calendar, tap the day and choose “Mark as day off”.</p></section>${accentPanel()}</div>
  <div>${rules}<section class="panel"><h2>Data</h2>${item('backup', 'down', '#DDF3E6', '#1F7A4C', 'Download backup', 'Everything, in one file')}${item('restore', 'up', '#E3E9FF', '#3D5BC9', 'Load a backup', 'Adds the file’s data to the app')}${item('signout', 'lock', '#F0F0F3', '#555', 'Sign out')}</section></div></div>`;
}

function render() {
  const el = $('#app');
  if (S.error && !COLS.every((c) => S[c])) {
    el.innerHTML = `<p class="loading">${S.error === 'setup' ? 'Almost ready. The database isn’t connected yet.' : 'Can’t reach the database. Check your internet, then open the app again.'}</p>`; return;
  }
  if (!COLS.every((c) => S[c])) return;
  applyAccent(cfg().accent);
  const nav = (k, i, l) => `<button data-act="tab" data-tab="${k}" ${S.tab === k ? 'aria-current="page"' : ''}><i class="nav-${k}">${ic(i)}</i><span>${l}</span></button>`;
  el.className = S.owner ? 'is-owner' : '';
  el.innerHTML = `<main>${{ home, calendar, stats, history, settings }[S.tab]()}</main><nav>${nav('home', 'home', 'Home')}${nav('calendar', 'cal', 'Calendar')}${S.owner ? `<button class="fab" data-act="add" aria-label="Add late">${ic('plus')}<span>Add late</span></button>` : ''}${nav('stats', 'stats', 'Stats')}${nav('history', 'history', 'History')}</nav>`;
}

/* ---------- sheets ---------- */
let F = null, lastFocus = null;
function openSheet(f) { if (!F) lastFocus = document.activeElement; F = f; drawSheet(); $('#sheet [data-first]')?.focus({ preventScroll: true }); }
function closeSheet() { F = null; $('#sheet').innerHTML = ''; document.body.classList.remove('lock'); lastFocus?.focus?.(); }
function drawSheet() {
  const keep = $('#sheet .sheet')?.scrollTop || 0, animate = !$('#sheet .sheet');
  document.body.classList.add('lock');
  $('#sheet').innerHTML = `<div class="veil" data-act="close"></div><section class="sheet ${animate ? 'in' : ''}" role="dialog" aria-modal="true" aria-label="${esc(F.title)}"><header><h2>${esc(F.title)}</h2><button class="round-btn sm" data-act="close" aria-label="Close" data-first>${ic('close')}</button></header>${{ entry: entrySheet, person: personSheet, meal: mealSheet, signin: signSheet, confirm: confirmSheet }[F.kind]()}${F.err ? `<p class="err" role="alert">${esc(F.err)}</p>` : ''}</section>`;
  $('#sheet .sheet').scrollTop = keep;
}
const chip = (act, v, on, html, cls = '') => `<button class="chip ${cls}" data-act="${act}" data-v="${esc(v)}" aria-pressed="${on}">${html}</button>`;

const entryRound = () => (F.id ? roundOf(F.e) : current());
const entryAmount = () => { const e = F.e; if (e.custom != null) return e.custom; if (e.status === 'paid') return R.amountOn(e, e.paidDate, cfg()); return R.amountOf({ ...e, status: 'unpaid' }, entryRound(), cfg()); };
function entrySheet() {
  const e = F.e, t = R.today(), ppl = S.people.filter((p) => !p.hidden || p.id === e.personId).sort((a, b) => a.name.localeCompare(b.name)), ready = e.personId && e.step != null;
  const base = e.step != null ? R.fineFor(e.step) : 0, a = ready ? entryAmount() : 0;
  return `<h3>Who</h3><div class="chips">${ppl.map((p) => chip('f-person', p.id, e.personId === p.id, avatar(p, 'sm') + esc(p.name), 'who')).join('')}${ppl.length ? '' : '<p class="empty">Add your team in Settings first.</p>'}</div>
  <h3>Day</h3><div class="chips">${chip('f-date', t, e.date === t, 'Today')}${chip('f-date', R.addDays(t, -1), e.date === R.addDays(t, -1), 'Yesterday')}<label class="chip pick"><span class="vh">Another day</span><input type="date" data-in="date" max="${t}" value="${e.date}"></label></div>
  <h3>Arrived</h3><div class="seg" role="group" aria-label="Morning or afternoon">${[['am', 'Morning', 'sun'], ['pm', 'Afternoon', 'sunset']].map(([k, l, i]) => `<button data-act="f-half" data-v="${k}" aria-pressed="${e.half === k}">${ic(i)}${l}</button>`).join('')}</div>
  <div class="bands">${Array.from({ length: R.STEPS }, (_, s) => chip('f-step', s, e.step === s, `<span>${R.bandLabel(e.half, s)}</span><b>${money(R.fineFor(s))}</b>`)).join('')}</div>
  <h3>Payment</h3><div class="chips three">${[['bank', 'Bank', 'bank'], ['cash', 'Cash', 'cash'], ['unpaid', 'Not paid', 'wait']].map(([k, l, i]) => chip('f-pay', k, k === 'unpaid' ? e.status !== 'paid' : e.status === 'paid' && e.method === k, ic(i) + l, k)).join('')}</div>
  ${e.status === 'paid' ? `${e.method ? '' : '<p class="hint">Paid, but bank or cash wasn’t noted. Tap one to add it.</p>'}<div class="two"><label>Paid on<input type="date" data-in="paidDate" min="${e.date}" max="${t}" value="${e.paidDate}"></label><button class="chip" data-act="f-used" aria-pressed="${!!e.used}">${ic('food')}Already used for food</button></div>` : ''}
  <label>Note (optional)<input type="text" data-in="note" maxlength="140" value="${esc(e.note)}" placeholder="Anything to remember"></label>
  <div class="due"><span><small>${e.status === 'paid' ? 'Fine paid' : 'Fine to pay'}</small>${F.editAmt ? `<input type="number" inputmode="decimal" min="0" step="0.5" data-in="custom" aria-label="Fine amount in dollars" value="${a}">` : `<strong>${money(a)}</strong>`}${ready && e.custom == null && a > base ? `<small>${money(base)} × ${a / base} working days</small>` : ''}${e.custom != null ? '<small>Amount set by you</small>' : ''}</span>${F.editAmt || e.custom != null ? '<button class="link" data-act="f-auto">Use the rule</button>' : ready ? '<button class="link" data-act="f-amt">Change amount</button>' : ''}</div>
  <div class="btns">${F.id ? `<button class="btn danger" data-act="del-entry">${ic('trash')}Delete</button>` : ''}<button class="btn dark wide" data-act="save-entry">${F.id ? 'Save changes' : 'Save late'}</button></div>`;
}
function personSheet() {
  const p = F.p;
  return `<div class="pv">${avatar({ name: p.name || '?', color: p.color, photo: p.photo }, 'lg')}<div class="pv-btns"><label class="chip pickph">${ic('cam')}${p.photo ? 'Change photo' : 'Add photo'}<input class="vh" type="file" accept="image/*" data-in="photo"></label>${p.photo ? `<button class="chip" data-act="p-nophoto">Remove</button>` : ''}</div></div><label>Name<input type="text" data-in="name" maxlength="40" value="${esc(p.name)}" placeholder="Full name"></label>
  <h3>Colour gradient</h3><div class="swatches">${COLORS.map((c) => { const by = S.people.find((x) => x.id !== F.id && x.color.toLowerCase() === c.toLowerCase()); return `<button data-act="p-color" data-v="${c}" style="background:${grad(c)};color:${inkOn(c)}" aria-pressed="${p.color.toLowerCase() === c.toLowerCase()}" aria-label="${c}${by ? ', used by ' + esc(by.name) : ''}">${p.color.toLowerCase() === c.toLowerCase() ? ic('check') : by ? esc(initials(by.name)) : ''}</button>`; }).join('')}<label class="anyc ${PRESETS[safe(p.color)] ? '' : 'on'}" ${PRESETS[safe(p.color)] ? '' : `style="background:${grad(p.color)};color:${inkOn(p.color)}"`}><span class="vh">Pick any colour</span><input type="color" data-in="color" value="${esc(p.color)}">${ic(PRESETS[safe(p.color)] ? 'plus' : 'check')}</label></div><p class="hint">The last circle picks any colour, and the app makes a matching gradient. Letters show who already uses a gradient.</p>
  ${F.id ? `<button class="chip" data-act="p-hide" aria-pressed="${!!p.hidden}">Not on the team now</button>` : ''}
  <div class="btns">${F.id && !S.entries.some((e) => e.personId === F.id) ? `<button class="btn danger" data-act="del-person">${ic('trash')}Delete</button>` : ''}<button class="btn dark wide" data-act="save-person">${F.id ? 'Save changes' : 'Add person'}</button></div>`;
}
function mealSheet() {
  const r = current(), t = sum(inRound(r.id));
  return `<div class="due"><span><small>In the pot</small><strong>${money(t.pot)}</strong></span>${t.unpaid ? `<span><small>Not paid</small><strong class="red">${money(t.unpaid)}</strong></span>` : ''}</div>
  <label>What will you eat?<input type="text" data-in="meal" maxlength="60" value="${esc(F.meal)}" placeholder="For example, BBQ"></label>
  <div class="two"><label>Day<input type="date" data-in="endDate" min="${r.startDate}" max="${R.today()}" value="${F.endDate}"></label><label>Meal cost (optional)<input type="number" inputmode="decimal" min="0" step="0.01" data-in="cost" value="${esc(F.cost)}" placeholder="0.00"></label></div>
  <p class="hint">${ic('info')}Round ${r.no} moves to History with all its lates. Round ${r.no + 1} starts at $0 for everyone.</p>${t.unpaid ? `<p class="err">${money(t.unpaid)} is still not paid. It will stay in Round ${r.no} and stop growing.</p>` : ''}
  <div class="btns"><button class="btn dark wide" data-act="end-round">Finish Round ${r.no}</button></div>`;
}
const signSheet = () => `<form data-form="signin"><label>Email<input type="email" name="email" autocomplete="username" required></label><label>Password<input type="password" name="pw" autocomplete="current-password" required></label><div class="btns"><button type="button" class="btn" data-act="reset-pw">Forgot password</button><button class="btn dark wide">Sign in</button></div></form>`;
const confirmSheet = () => `<p>${esc(F.text)}</p><div class="btns"><button class="btn" data-act="close">Keep</button><button class="btn danger wide" data-act="yes">${esc(F.yes)}</button></div>`;
const ask = (title, text, yes, fn) => openSheet({ kind: 'confirm', title, text, yes, fn });

/* ---------- actions ---------- */
let toastT; function toast(m) { const el = $('#toast'); el.textContent = m; el.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => { el.className = ''; }, 3200); }
function commit(ops, msg) {
  store.commit(ops).catch((e) => { console.error(e); toast('Not saved. Check that you’re signed in as the owner.'); });
  if (msg) toast(navigator.onLine ? msg : 'Saved on this device. It will sync when you’re online.');
}
const roundOps = () => { const r = current(); if (!r.virtual) return []; const { virtual, id, ...d } = r; return [{ col: 'rounds', id, data: d }]; };
const saveCfg = (p) => commit([{ col: 'config', id: 'app', data: { ...strip({ id: 0, ...cfg() }), ...p } }]);
const fail = (m) => { F.err = m; drawSheet(); $('#sheet .err')?.scrollIntoView({ block: 'nearest' }); };

const A = {
  tab: (d) => { S.tab = d.tab; S.openRound = null; render(); scrollTo(0, 0); },
  goday: (d) => { S.day = d.day; S.month = d.day.slice(0, 7); A.tab({ tab: 'calendar' }); },
  day: (d) => { S.day = d.day; render(); },
  month: (d) => { const x = R.parse(S.month + '-01'); x.setUTCMonth(x.getUTCMonth() + +d.n); S.month = R.iso(x).slice(0, 7); render(); },
  chart: (d) => { chart = d.k; try { localStorage.setItem('lt-chart', chart); } catch { /* not remembered */ } render(); $(`[data-act=chart][data-k=${chart}]`)?.focus({ preventScroll: true }); },
  range: (d) => { S.range = d.k; render(); },
  who: (d) => { Object.assign(S.hist, { view: 'lates', period: 'all', who: d.id }); S.tab = 'history'; S.openRound = null; render(); scrollTo(0, 0); },
  hview: (d) => { S.hist.view = d.k; S.openRound = null; render(); },
  hperiod: (d) => { S.hist.period = d.k; render(); },
  hwho: (d) => { S.hist.who = d.id || null; render(); },
  round: (d) => { S.openRound = d.id || null; render(); scrollTo(0, 0); },
  close: closeSheet,
  yes: () => { const f = F.fn; closeSheet(); f(); },
  add: (d) => { const t = R.today(), date = d.day || t, b = date === t ? R.bandAt(R.nowMinutes()) : null; openSheet({ kind: 'entry', title: 'Add late', id: null, e: { personId: null, date, half: b?.half || (date === t && R.nowMinutes() >= 720 ? 'pm' : 'am'), step: b ? b.step : null, status: 'unpaid', method: null, paidDate: null, used: false, custom: null, note: '' } }); },
  edit: (d) => { const e = S.entries.find((x) => x.id === d.id); openSheet({ kind: 'entry', title: 'Edit late', id: e.id, e: { ...e } }); },
  'f-person': (d) => { F.e.personId = d.v; drawSheet(); },
  'f-date': (d) => { const e = F.e, same = e.paidDate === e.date; e.date = d.v; if (e.status === 'paid' && (same || e.paidDate < e.date)) e.paidDate = e.date; drawSheet(); },
  'f-half': (d) => { F.e.half = d.v; drawSheet(); },
  'f-step': (d) => { F.e.step = +d.v; drawSheet(); },
  'f-pay': (d) => { const e = F.e; if (d.v === 'unpaid') Object.assign(e, { status: 'unpaid', method: null, paidDate: null, used: false }); else { if (e.status !== 'paid') e.paidDate = F.id ? R.today() : e.date; e.status = 'paid'; e.method = d.v; } drawSheet(); },
  'f-used': () => { F.e.used = !F.e.used; drawSheet(); },
  'f-amt': () => { F.e.custom = entryAmount(); F.editAmt = true; drawSheet(); $('#sheet [data-in=custom]').select(); },
  'f-auto': () => { F.e.custom = null; F.editAmt = false; drawSheet(); },
  'save-entry': () => {
    const e = F.e;
    if (!e.personId) return fail('Choose who was late.');
    if (e.step == null) return fail('Choose the time they arrived.');
    if (!e.date || e.date > R.today()) return fail('Choose a day up to today.');
    if (e.status === 'paid' && (!e.paidDate || e.paidDate < e.date || e.paidDate > R.today())) return fail('Check the day it was paid.');
    if (e.custom != null && !(e.custom >= 0)) return fail('Enter an amount of $0 or more.');
    if (S.entries.some((x) => x.id !== F.id && x.personId === e.personId && x.date === e.date && x.half === e.half)) return fail(`${person(e.personId).name} already has a ${e.half === 'am' ? 'morning' : 'afternoon'} late on ${dayShort(e.date)}.`);
    const ops = F.id ? [] : roundOps(), data = { personId: e.personId, date: e.date, half: e.half, step: e.step, status: e.status, method: e.method || null, paidDate: e.paidDate || null, paidAmount: e.status === 'paid' ? entryAmount() : null, used: !!e.used, custom: e.custom ?? null, note: (e.note || '').trim(), roundId: F.id ? e.roundId : current().id };
    ops.push({ col: 'entries', id: F.id || uid(), data });
    const msg = `${firstName(person(e.personId))} · ${money(entryAmount())} saved`; closeSheet(); commit(ops, msg);
  },
  'del-entry': () => { const id = F.id, e = F.e; ask('Delete this late?', `${person(e.personId).name}, ${dayLong(e.date)}. You can’t get it back.`, 'Delete', () => commit([{ col: 'entries', id, data: null }], 'Deleted')); },
  person: (d) => { const p = S.people.find((x) => x.id === d.id); const free = COLORS.find((c) => !S.people.some((x) => x.color.toLowerCase() === c.toLowerCase())) || COLORS[0]; openSheet({ kind: 'person', title: p ? 'Edit person' : 'Add a person', id: p?.id, p: p ? { ...p } : { name: '', color: free } }); },
  'p-color': (d) => { F.p.color = d.v; drawSheet(); },
  'p-nophoto': () => { delete F.p.photo; drawSheet(); },
  'p-hide': () => { F.p.hidden = !F.p.hidden; drawSheet(); },
  'save-person': () => { const n = F.p.name.trim(); if (!n) return fail('Enter a name.'); if (S.people.some((x) => x.id !== F.id && x.name.toLowerCase() === n.toLowerCase())) return fail('That name is already on the team.'); const op = { col: 'people', id: F.id || uid(), data: { name: n, color: F.p.color, hidden: !!F.p.hidden, photo: F.p.photo || null } }; closeSheet(); commit([op], `${n} saved`); },
  'del-person': () => { const id = F.id; ask('Delete this person?', `${F.p.name} has no lates recorded.`, 'Delete', () => commit([{ col: 'people', id, data: null }], 'Deleted')); },
  workday: (d) => { const w = cfg().workdays, n = +d.d; saveCfg({ workdays: w.includes(n) ? w.filter((x) => x !== n) : [...w, n] }); },
  accent: (d) => { if (safe(d.v) !== safe(cfg().accent)) saveCfg({ accent: safe(d.v) }); },
  dayoff: () => { const o = cfg().daysOff; saveCfg({ daysOff: o.includes(S.day) ? o.filter((x) => x !== S.day) : [...o, S.day].sort() }); },
  meal: () => { if (!inRound(current().id).length) return toast('No lates in this round yet.'); openSheet({ kind: 'meal', title: 'Eat together', meal: '', endDate: R.today(), cost: '' }); },
  'end-round': () => {
    const r = current();
    if (!F.endDate || F.endDate > R.today() || F.endDate < r.startDate) return fail('Check the day of the meal.');
    const n = r.no + 1;
    const ops = [{ col: 'rounds', id: r.id, data: { no: r.no, startDate: r.startDate, endDate: F.endDate, meal: F.meal.trim(), mealCost: F.cost === '' ? null : +F.cost } }, { col: 'rounds', id: 'r' + n, data: { no: n, startDate: R.today() } }];
    closeSheet(); commit(ops, `Round ${n} started. Enjoy the meal!`);
  },
  reopen: (d) => { const r = S.rounds.find((x) => x.id === d.id), cur = current(); ask(`Reopen Round ${r.no}?`, `Its lates and money come back to Home. Round ${cur.no} is empty and will be removed.`, 'Reopen', () => { S.openRound = null; S.tab = 'home'; commit([{ col: 'rounds', id: r.id, data: { no: r.no, startDate: r.startDate } }, ...(cur.virtual ? [] : [{ col: 'rounds', id: cur.id, data: null }])], `Round ${r.no} is open again`); }); },
  signin: () => openSheet({ kind: 'signin', title: 'Owner sign in' }),
  signout: () => { store.signOut(); S.tab = 'home'; render(); },
  'reset-pw': async () => { const em = $('#sheet [name=email]').value.trim(); if (!em) return toast('Type your email first.'); try { await store.reset(em); toast('Check your email for a reset link.'); } catch { toast('Couldn’t send the email. Check the address.'); } },
  backup: () => { if (store.demo) return toast('Backups work in the live app.'); const out = {}; COLS.forEach((c) => { out[c] = Object.fromEntries(S[c].map((x) => [x.id, strip(x)])); }); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'late-tracker', ...out }, null, 1)], { type: 'application/json' })); a.download = `late-tracker-${R.today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
  restore: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (j.app !== 'late-tracker') throw 0; const ops = COLS.flatMap((c) => Object.entries(j[c] || {}).map(([id, data]) => ({ col: c, id, data }))); ask('Load this backup?', `${Object.keys(j.entries || {}).length} lates and ${Object.keys(j.people || {}).length} people. Records that are already in the app are replaced by the file’s version.`, 'Load', () => { for (let k = 0; k < ops.length; k += 400) commit(ops.slice(k, k + 400), 'Backup loaded'); }); } catch { toast('That isn’t a Late Tracker backup file.'); } }; i.click(); }
};

document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-act]'); if (b && A[b.dataset.act]) A[b.dataset.act](b.dataset); });
document.addEventListener('input', (ev) => {
  const k = ev.target.dataset.in, v = ev.target.value; if (!k || !F) return;
  if (k === 'note') F.e.note = v;
  else if (k === 'custom') F.e.custom = v === '' ? NaN : +v;
  else if (k === 'name') { F.p.name = v; const a = $('.pv .av'); if (a && !F.p.photo) a.textContent = initials(v || '?'); }
  else if (k === 'meal' || k === 'cost' || k === 'endDate') F[k] = v;
});
document.addEventListener('change', (ev) => {
  const k = ev.target.dataset.in, v = ev.target.value;
  if (k === 'accent') return A.accent({ v });
  if ((k === 'hfrom' || k === 'hto') && v) { S.hist[k === 'hfrom' ? 'from' : 'to'] = v; return render(); }
  if (!F) return;
  if (k === 'date' && v) A['f-date']({ v });
  if (k === 'paidDate') { F.e.paidDate = v || F.e.date; drawSheet(); }
  if (k === 'color') { F.p.color = v.toUpperCase(); drawSheet(); }
  if (k === 'photo' && ev.target.files[0]) shrinkPhoto(ev.target.files[0]).then((u) => { F.p.photo = u; drawSheet(); }).catch(() => fail('That picture can’t be opened. Try another one.'));
});
document.addEventListener('submit', async (ev) => {
  if (ev.target.dataset.form !== 'signin') return; ev.preventDefault();
  const fd = new FormData(ev.target);
  try { await store.signIn(fd.get('email').trim(), fd.get('pw')); closeSheet(); S.tab = 'home'; render(); toast('Signed in. You can edit now.'); }
  catch (e) {
    const m = e.message === 'not-owner' ? 'This account isn’t the owner.' : e.code === 'auth/network-request-failed' ? 'Can’t connect. Check your internet.' : e.code === 'auth/too-many-requests' ? 'Too many tries. Wait a few minutes, then try again.' : /invalid|wrong|not-found/.test(e.code) ? 'Wrong email or password.' : `Couldn’t sign in (${e.code || e.message}).`;
    const box = $('#sheet .err') || ev.target.insertBefore(Object.assign(document.createElement('p'), { className: 'err' }), $('.btns', ev.target));
    box.setAttribute('role', 'alert'); box.textContent = m;
  }
});
document.addEventListener('keydown', (ev) => {
  if (!F) return; if (ev.key === 'Escape') return closeSheet();
  if (ev.key === 'Tab') { const f = [...document.querySelectorAll('#sheet .sheet button, #sheet .sheet input')]; if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f.at(-1).focus(); } else if (!ev.shiftKey && document.activeElement === f.at(-1)) { ev.preventDefault(); f[0].focus(); } }
});
let shownDay = R.today(); // unpaid fines grow overnight, so refresh when the day changes
document.addEventListener('visibilitychange', () => { if (!document.hidden && R.today() !== shownDay) { shownDay = S.day = R.today(); S.month = shownDay.slice(0, 7); render(); } });

const slow = setTimeout(() => { if (!COLS.every((c) => S[c])) { S.error ||= 'read'; render(); } }, 12000);
openStore({
  onData: (c, list) => { S[c] = list; if (COLS.every((x) => S[x])) { clearTimeout(slow); S.error = null; } render(); },
  onOwner: (o) => { S.owner = o; render(); },
  onError: (e) => { S.error = e; render(); }
}).then((s) => { store = s; });
if ('serviceWorker' in navigator && !window.__DEMO && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
