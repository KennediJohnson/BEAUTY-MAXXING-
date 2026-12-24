{
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PWA = !!window.BM_PWA;
const still = matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- dates: always local 'YYYY-MM-DD' strings ---------- */
const p2 = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const add = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
const num = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const dow = s => D(s).getDay();
const today = () => iso(new Date());
const fmt = (s, o) => D(s).toLocaleDateString('en-US', o);
const long = s => fmt(s, { weekday: 'long', month: 'long', day: 'numeric' });
const short = s => fmt(s, { weekday: 'short', month: 'short', day: 'numeric' });
const clock = t => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${p2(m)} ${h < 12 ? 'AM' : 'PM'}`; };
const lastDay = (y, m) => new Date(y, m + 1, 0).getDate();
const addMonth = (ym, n) => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m - 1 + n, 1, 12); return iso(d).slice(0, 7); };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* ---------- icons ---------- */
const I = {
  skin: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M9.5 15a2.6 2.6 0 0 0 2.5 2.3"/>',
  exf: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/><path d="M10 13h.01M13.500 12h.01M12 16h.01M14.500 15.500h.01"/>',
  hair: '<path d="M4 6h16v4H4zM6 10v9M9 10v7M12 10v9M15 10v7M18 10v9"/>',
  nails: '<path d="M10 3h4l.6 7H9.400zM8 10h8l1.500 3v6a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-6z"/>',
  shave: '<path d="M5 4h14v5H5zM5 6.500h14M12 9v12M10.500 13h3"/>',
  teeth: '<path d="M7 3.500c2 0 3 1.200 5 1.200s3-1.200 5-1.200 3.500 2 3 5c-.4 2.500-1.500 4-2 7-.4 2.500-.8 5-2.200 5-1.800 0-1.300-6-3.800-6s-2 6-3.800 6C6.800 20.500 6.400 18 6 15.500c-.5-3-1.600-4.500-2-7-.5-3 1-5 3-5z"/>',
  brows: '<path d="M3 13s3.500-5 9-5 9 5 9 5-3.500 5-9 5-9-5-9-5zM5.500 8 4 5.500M9.500 6.500 9 3.500M14.500 6.500l.5-3M18.500 8 20 5.500"/><circle cx="12" cy="13" r="2.300"/>',
  body: '<path d="M8 3c0 5-3 6-3 10 0 5 3 8 7 8s7-3 7-8c0-4-3-5-3-10M8 12c2 2 6 2 8 0"/>',
  other: '<path d="M12 3l1.800 6.200L20 11l-6.200 1.800L12 19l-1.800-6.200L4 11l6.200-1.800zM19 17v4M17 19h4"/>',
  guasha: '<path d="M5 6c3-3 6 1 7 1s4-4 7-1 1 8-1 11-4 4-6 2c-3-3 1-5-3-7S2 9 5 6z"/>',
  am: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>',
  pm: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>',
  bed: '<path d="M3 19V8M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11.500" r="1.800"/>',
  clock: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>', chart: '<path d="M4 20h16M7 16v-5M12 16V5M17 16V9"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  edit: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', up: '<path d="M6 14l6-6 6 6"/>', down: '<path d="M6 10l6 6 6-6"/>', left: '<path d="M14 6l-6 6 6 6"/>', right: '<path d="M10 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  winter: '<path d="M12 2v20M3.400 7l17.200 10M20.600 7 3.400 17M9.500 3.500 12 6l2.500-2.500M9.500 20.500 12 18l2.500 2.500"/>',
  spring: '<circle cx="12" cy="12" r="2"/><path d="M12 10c-3-4-2-7 0-7s3 3 0 7zM14 11.400c3-3.800 6.500-3.400 7-1.500s-2.500 3.500-7 1.500zM13.200 13.700c4.600 1.700 5.200 5 3.600 6.100s-4.300-1.300-3.600-6.100zM10.800 13.700c.7 4.800-2 7.200-3.600 6.100s-1-4.400 3.600-6.100zM10 11.400c-4.500 2-7.500.4-7-1.500s4-2.300 7 1.500z"/>',
  summer: '<circle cx="12" cy="12" r="5"/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2 2M17.400 17.400l2 2M19.400 4.600l-2 2M6.600 17.400l-2 2"/>',
  fall: '<path d="M12 22v-9M12 17l-6 1 1-3-4-3 3-1-1-4 3.500 1L12 2l3.500 6L19 7l-1 4 3 1-4 3 1 3z"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.other}</svg>`;
const CATS = { skin: 'Skincare', exf: 'Exfoliation', hair: 'Hair', nails: 'Nails', shave: 'Shaving', teeth: 'Teeth', brows: 'Brows and lashes', body: 'Body', other: 'Other' };
const SLOTS = { am: 'Morning', pm: 'Evening', bed: 'Bedtime', any: 'Any time' };

/* ---------- the routine she starts with ---------- */
const daily = { freq: 'daily', interval: 1 }, wk = (days, interval = 1) => ({ freq: 'weekly', interval, days }), mo = (dom, interval = 1) => ({ freq: 'monthly', interval, dom });
const DEF = [
  ['gentle', 'Gentle cleanser', 'skin', 'am', 10, daily, 'Every morning that isn’t a turmeric day', { hide: 'turmeric' }],
  ['turmeric', 'Turmeric foaming soap', 'skin', 'am', 11, wk([2, 4, 6]), 'In place of the gentle cleanser'],
  ['clinda', 'Clindamycin lotion', 'skin', 'am', 20, wk([1, 3, 5]), 'Follow your prescribed directions'],
  ['azelaic', 'Azelaic acid', 'skin', 'am', 30, daily, ''],
  ['toner-am', 'Toner', 'skin', 'am', 40, daily, ''],
  ['moist-am', 'Moisturizer', 'skin', 'am', 50, daily, ''],
  ['spf', 'Sunscreen', 'skin', 'am', 60, daily, '', { lock: 1 }],
  ['guasha', 'Gua sha', 'guasha', 'am', 70, daily, '', { timer: 5 }],
  ['clean-pm', 'Cleanser', 'skin', 'pm', 10, daily, ''],
  ['bha', 'Paula’s Choice 2% BHA exfoliant', 'exf', 'pm', 20, wk([3]), 'Salicylic acid night', { tag: 'exf' }],
  ['exf2', 'Second exfoliant', 'exf', 'pm', 21, wk([0]), 'Rename this to your other product', { tag: 'exf' }],
  ['toner-pm', 'Toner', 'skin', 'pm', 30, daily, ''],
  ['tret', 'Tretinoin', 'skin', 'pm', 40, daily, '', { hide: '@exf' }],
  ['hydro', 'Hydroquinone spot treatment', 'skin', 'pm', 50, daily, 'Spots only'],
  ['moist-pm', 'Moisturizer', 'skin', 'pm', 60, daily, ''],
  ['patches', 'Under-eye patches', 'brows', 'bed', 10, daily, '', { timer: 15 }],
  ['lash', 'Eyelash serum', 'brows', 'bed', 20, daily, ''],
  ['wash', 'Hair wash day', 'hair', 'any', 10, wk([0]), ''],
  ['shave', 'Shave', 'shave', 'any', 20, wk([6]), ''],
  ['mani', 'Manicure', 'nails', 'any', 30, wk([5], 2), ''],
  ['pedi', 'Pedicure', 'nails', 'any', 31, mo(15), ''],
  ['whiten', 'Teeth whitening', 'teeth', 'any', 40, wk([4], 2), ''],
  ['brushhead', 'New toothbrush head', 'teeth', 'any', 41, mo(1, 3), ''],
  ['brow', 'Brow tidy', 'brows', 'any', 50, mo(8), ''],
  ['tools', 'Wash makeup brushes', 'other', 'any', 60, mo(20), '']
].map(([key, title, cat, slot, order, rep, note, x]) => ({ id: key, key, title, cat, slot, order, note, ...rep, ...x }));

/* ---------- store: small documents, saved here and to her private space ---------- */
const LS = 'beauty-max-v1';
let S = { docs: {}, dirty: {} };
try { const j = JSON.parse(localStorage.getItem(LS)); if (j && j.docs) S = j; } catch {}
const keep = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch {} };
let col = null, pushing = false, saveState = PWA ? 'Saved on this device. Works without internet.' : 'Saved in this browser', track = null, cache = {}, rcache = null;
const setDoc = (id, v) => { if (track && !(id in track)) track[id] = S.docs[id] ?? null; if (v == null) delete S.docs[id]; else S.docs[id] = v; S.dirty[id] = (S.dirty[id] || 0) + 1; cache = {}; rcache = null; };
const act = (label, fn) => { track = {}; fn(); const undo = track; track = null; keep(); render(); push(); if (label) toast(label, () => { act('', () => { for (const k in undo) setDoc(k, undo[k]); }); }); };
async function push() {
  if (!col || pushing) return; pushing = true;
  try {
    for (let id; (id = Object.keys(S.dirty)[0]);) {
      const n = S.dirty[id], v = S.docs[id];
      if (v == null) await col.doc(id).delete(); else await col.doc(id).set(JSON.parse(JSON.stringify(v)));
      if (S.dirty[id] === n) delete S.dirty[id];
      keep();
    }
    status('Saved to your private planner, on every device you sign in to');
  } catch (e) {
    if (e && e.code === 'invalid_argument') { col = null; status('This view can’t save to your account, so changes stay in this browser'); }
    else { status('Saved in this browser. Your account copy will catch up'); setTimeout(push, 15000 + Math.random() * 5000); }
  }
  pushing = false;
}
const status = t => { saveState = t; const el = $('#sync'); if (el) el.textContent = t; };
async function connect() {
  const c = window.claude; if (!c || !c.use) return;
  c.use('downloads').then(d => { dl = d; if (view === 'settings') render(); }).catch(() => {});
  try {
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const uid = await user.id(); if (!uid) return;
    if (S.uid && S.uid !== uid) { S = { docs: {}, dirty: {} }; cache = {}; rcache = null; }
    S.uid = uid; keep();
    const cc = db.collection('data/users/' + uid);
    cc.onSnapshot(q => {
      if (q.metadata.fromCache) return;
      const seen = new Set(); let ch = false;
      for (const d of q.docs) { seen.add(d.id); if (S.dirty[d.id]) continue; const v = d.data(); if (JSON.stringify(v) !== JSON.stringify(S.docs[d.id])) { S.docs[d.id] = JSON.parse(JSON.stringify(v)); ch = true; } }
      for (const id in S.docs) if (!seen.has(id) && !S.dirty[id]) { delete S.docs[id]; ch = true; }
      if (!col) { col = cc; status('Saved to your private planner, on every device you sign in to'); push(); }
      if (ch) { cache = {}; rcache = null; keep(); if (!$('#ed').open) render(); }
    }, () => { col = null; status('Saved in this browser only for now'); });
  } catch {}
}
let dl = PWA ? { save: async ({ filename, data }) => {
  const f = new File([data], filename, { type: filename.endsWith('ics') ? 'text/calendar' : 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') throw { code: 'declined' }; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
} } : null;

/* ---------- settings, rules, items ---------- */
const SET0 = { start: '2027-01-01', am: '07:00', pm: '21:00', bed: '21:30', hemi: 'N', look: 'auto', city: '', fx: true, rest: true, cover: true, calls: true };
const set = () => ({ ...SET0, ...S.docs.settings });
const rules = () => rcache || (rcache = [...DEF.map(r => ({ ...r, ...S.docs['rule-' + r.id] })), ...Object.keys(S.docs).filter(k => k.startsWith('rule-') && !DEF.some(r => 'rule-' + r.id === k)).map(k => S.docs[k])].filter(r => !r.deleted));
const startOf = r => { const s = set().start; return r.start && r.start > s ? r.start : r.start && r.own ? r.start : s; };
function occurs(r, d) {
  if (r.off) return false; const s = startOf(r); if (d < s || (r.end && d > r.end)) return false;
  const a = r.anchor || s, n = r.interval || 1;
  if (r.freq === 'daily') return (num(d) - num(a)) % n === 0;
  if (r.freq === 'weekly') return r.days.includes(dow(d)) && ((num(d) - dow(d) - num(a) + dow(a)) / 7) % n === 0;
  const [y, m, dd] = d.split('-').map(Number), [ay, am] = a.split('-').map(Number);
  return dd === Math.min(r.dom, lastDay(y, m - 1)) && ((y - ay) * 12 + m - am) % n === 0;
}
function items(d) {
  if (cache[d]) return cache[d];
  const done = S.docs['done-' + d]?.ids || {};
  let L = rules().filter(r => occurs(r, d) && !S.docs[`x-${r.key}-${d}`]).map(r => ({ ...r, rid: r.id, id: r.key, ev: false }));
  for (const k in S.docs) if (k.startsWith('ev-') && S.docs[k].date === d) L.push({ ...S.docs[k], key: S.docs[k].from || S.docs[k].id, ev: true });
  const ex = L.some(i => i.tag === 'exf') && set().rest, tur = L.some(i => i.key === 'turmeric');
  const rest = ex ? L.filter(i => i.hide === '@exf') : [];
  L = L.filter(i => !(i.hide === '@exf' && ex) && !(i.hide === 'turmeric' && tur)).map(i => ({ ...i, done: !!done[i.id] }));
  L.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.time || '99').localeCompare(b.time || '99'));
  L.rest = rest; return cache[d] = L;
}
const stat = L => ({ n: L.length, k: L.filter(i => i.done).length, p: L.length ? L.filter(i => i.done).length / L.length : 0 });
const slot = (d, s) => items(d).filter(i => i.slot === s);
function tick(d, id, on) { act('', () => { const ids = { ...S.docs['done-' + d]?.ids }; if (on) ids[id] = 1; else delete ids[id]; setDoc('done-' + d, Object.keys(ids).length ? { ids } : null); });
  const st = stat(items(d)); if (on && st.p === 1) toast('Every last thing, done. That’s a cover-worthy day.'); }
function streak() {
  const t = nowFrom(), hit = d => items(d).some(i => i.key === 'guasha' && i.done); let d = hit(t) ? t : add(t, -1), n = 0; while (hit(d)) { n++; d = add(d, -1); }
  let best = 0, run = 0, prev = null; for (const k of Object.keys(S.docs).filter(k => k.startsWith('done-')).sort()) { const x = k.slice(5); if (!hit(x)) continue; run = prev && add(prev, 1) === x ? run + 1 : 1; prev = x; best = Math.max(best, run); }
  return { n, best };
}
function monthStat(ym) { const [y, m] = ym.split('-').map(Number), t = today(); let k = 0, n = 0, full = 0, ds = 0; for (let i = 1; i <= lastDay(y, m - 1); i++) { const d = `${ym}-${p2(i)}`, s = stat(items(d)); k += s.k; if (d <= t || s.k) { n += s.n; if (s.n) { ds++; if (s.p === 1) full++; } } } return { k, n, full, ds, p: n ? k / n : 0 }; }
function next(test, from, max = 400) { for (let i = 0, d = from; i < max; i++, d = add(d, 1)) { const h = items(d).find(test); if (h) return { d, h }; } }
function season(d) { const s = set(); if (s.look !== 'auto') return s.look; const m = +d.slice(5, 7) % 12; const q = Math.floor(m / 3); return ['winter', 'spring', 'summer', 'fall'][s.hemi === 'S' ? (q + 2) % 4 : q]; }

/* ---------- changes ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function changeRule(id, patch, from) {
  const r = rules().find(r => r.id === id), s = startOf(r), rep = ['freq', 'interval', 'days', 'dom'].some(k => k in patch && JSON.stringify(patch[k]) !== JSON.stringify(r[k]));
  if (from <= s) return setDoc('rule-' + id, { ...S.docs['rule-' + id], ...(DEF.some(x => x.id === id) ? { id, key: r.key } : r), ...patch });
  setDoc('rule-' + id, { ...(S.docs['rule-' + id] || { id, key: r.key }), end: add(from, -1) });
  if (patch.deleted) return;
  const nid = `${r.key}.${from.replace(/-/g, '')}`, n = { ...r, id: nid, start: from, anchor: rep ? from : r.anchor || s, ...patch }; if (!r.end) delete n.end; setDoc('rule-' + nid, n);
}
const nowFrom = () => today() > set().start ? today() : set().start;
function moveOne(it, d, patch) {
  if (it.ev) { const o = { ...S.docs['ev-' + it.id], ...patch }; setDoc('ev-' + it.id, o); if (o.date !== d) carry(d, it.id, o.date, it.id); return; }
  const id = uid(); setDoc(`x-${it.key}-${d}`, { skip: true });
  const o = { id, from: it.key, title: it.title, cat: it.cat, slot: it.slot, order: it.order, note: it.note || '', date: d, ...(it.tag && { tag: it.tag }), ...(it.hide && { hide: it.hide }), ...(it.lock && { lock: it.lock }), ...(it.timer && { timer: it.timer }), ...patch };
  setDoc('ev-' + id, o); carry(d, it.id, o.date, id);
}
function carry(d1, a, d2, b) { const x = { ...S.docs['done-' + d1]?.ids }; if (!x[a]) return; delete x[a]; setDoc('done-' + d1, Object.keys(x).length ? { ids: x } : null); setDoc('done-' + d2, { ids: { ...S.docs['done-' + d2]?.ids, [b]: 1 } }); }
function create(o) {
  const id = uid();
  if (o.freq) { const { date, ...r } = o; setDoc('rule-' + id, { ...r, id, key: id, start: date, own: 1, order: 80 }); }
  else setDoc('ev-' + id, { ...o, id, order: 80 });
}

/* ---------- typing in plain English ---------- */
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const guess = t => { t = t.toLowerCase(); const m = [['exf', /exfoliat|\bbha\b|\baha\b|peel/], ['brows', /brow|lash/], ['hair', /hair|braid|wash day|silk press|blow ?out|trim|loc|wig|sew|weave|twist|scalp/], ['nails', /nail|mani|pedi|gel|acrylic/], ['shave', /shav|wax|laser|bikini/], ['teeth', /teeth|tooth|dent|whiten|floss/], ['skin', /facial|derm|skin|serum|mask|esthetic/], ['body', /massage|spa|body|tan|scrub/]].find(m => m[1].test(t)); return m ? m[0] : 'other'; };
function parse(text, fallback) {
  let t = ' ' + text.trim() + ' ', date = null, time = '', rep = null, m; const T = today(), base = T > set().start ? T : set().start;
  const cut = re => { const m = t.match(re); if (m) t = t.replace(m[0], ' '); return m; };
  if ((m = cut(/\bevery\s+(other\s+|\d+\s+)?(day|week|month)s?\b/i))) { const n = m[1] ? (/other/i.test(m[1]) ? 2 : +m[1]) : 1; rep = { freq: { day: 'daily', week: 'weekly', month: 'monthly' }[m[2].toLowerCase()], interval: Math.max(1, n) }; }
  else if ((m = cut(/\bevery\s+(other\s+)?(sun|mon|tues?|wed(?:nes)?|thur?s?|fri|sat(?:ur)?)(?:day)?s?\b/i))) { rep = { freq: 'weekly', interval: m[1] ? 2 : 1, wd: DAYS.findIndex(d => d.toLowerCase().startsWith(m[2].toLowerCase().slice(0, 3))) }; }
  else if ((m = cut(/\b(daily|weekly|monthly)\b/i))) rep = { freq: m[1].toLowerCase(), interval: 1 };
  if ((m = cut(/(?:\bat\s+|@\s*)?\b(\d{1,2})(?::(\d\d))?\s*([ap])\.?m\b\.?/i)) && +m[1] <= 12) time = `${p2(+m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0))}:${m[2] || '00'}`;
  else if ((m = cut(/(?:\bat\s+)?\b([01]?\d|2[0-3]):([0-5]\d)\b/i))) time = `${p2(m[1])}:${m[2]}`;
  else if (cut(/\b(at\s+)?noon\b/i)) time = '12:00';
  const mk = (y, mm, d) => { if (mm < 1 || mm > 12 || d < 1 || d > lastDay(+y || +T.slice(0, 4), mm - 1)) return null; if (y) return `${y < 100 ? 2000 + +y : y}-${p2(mm)}-${p2(d)}`; const a = `${T.slice(0, 4)}-${p2(mm)}-${p2(d)}`; return a >= T ? a : `${+T.slice(0, 4) + 1}-${p2(mm)}-${p2(d)}`; };
  if ((m = cut(/(?:\bon\s+)?\b(20\d\d)-(\d\d)-(\d\d)\b/i))) date = mk(+m[1], +m[2], +m[3]);
  else if ((m = cut(new RegExp(`(?:\\bon\\s+)?\\b(${MON.join('|')})[a-z]*\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s*(20\\d\\d))?`, 'i')))) date = mk(+m[3], MON.indexOf(m[1].toLowerCase()) + 1, +m[2]);
  else if ((m = cut(/(?:\bon\s+)?\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/i))) date = mk(+m[3], +m[1], +m[2]);
  else if ((m = cut(/\b(today|tonight|tomorrow)\b/i))) date = /tomorrow/i.test(m[1]) ? add(T, 1) : T;
  else if ((m = cut(/\bin\s+(\d+)\s+(day|week)s?\b/i))) date = add(T, +m[1] * (/week/i.test(m[2]) ? 7 : 1));
  else if ((m = cut(/(?:\bon\s+)?(?:\b(next|this)\s+)?\b(sun|mon|tues?|wed(?:nes)?|thurs?|fri|satur|sat)(?:day)?\b/i))) { const w = DAYS.findIndex(d => d.toLowerCase().startsWith(m[2].toLowerCase().slice(0, 3))), f = fallback || T; date = add(f, (w - dow(f) + 7) % 7 || 7); }
  let title = t.replace(/\s+/g, ' ').trim().replace(/\s+(on|at|for|by)$/i, '').replace(/^[,\-–:]\s*|\s*[,\-–:]$/g, '').trim();
  title = title ? title[0].toUpperCase() + title.slice(1) : '';
  date = date || fallback || base;
  if (rep) { if (rep.wd != null) { date = add(date, (rep.wd - dow(date) + 7) % 7); rep.days = [rep.wd]; delete rep.wd; } else if (rep.freq === 'weekly') rep.days = [dow(date)]; else if (rep.freq === 'monthly') rep.dom = +date.slice(8); }
  const appt = !rep && (!!time || /appoint|appt|facial|salon|derm|dentist|consult|book|spa\b/i.test(text));
  return { title, date, time, cat: guess(text), slot: 'any', note: '', ...(appt && { appt: 1 }), ...rep };
}
const repText = r => { const n = r.interval || 1; if (r.freq === 'daily') return n === 1 ? 'Every day' : `Every ${n} days`; if (r.freq === 'weekly') { const d = r.days.length === 7 ? 'every day' : [...r.days].sort().map(x => DAYS[x].slice(0, 3)).join(', '); return n === 1 ? (r.days.length === 1 ? `Every ${DAYS[r.days[0]]}` : d || 'No days chosen') : `Every ${n === 2 ? 'other week' : n + ' weeks'}, ${d}`; } if (r.freq === 'monthly') { const o = r.dom + (['th', 'st', 'nd', 'rd'][r.dom % 10 > 3 || (r.dom > 10 && r.dom < 14) ? 0 : r.dom % 10]); return n === 1 ? `Monthly, on the ${o}` : `Every ${n} months, on the ${o}`; } return ''; };
const say = o => o.title ? `Adds “${o.title}” on ${short(o.date)}${o.time ? ' at ' + clock(o.time) : ''}${o.freq ? ', repeating: ' + repText(o).toLowerCase() : ''}, under ${CATS[o.cat]}` : '';

/* ---------- daily message ---------- */
const MSG = ['Your skin has a call time. Be early.', 'Discipline is the best accessory you own.', 'Soft face, sharp calendar.', 'Nobody has to know how long it took.', 'Glow is just consistency with good lighting.', 'Dress the face first. The rest will follow.', 'You are the feature, not the footnote.', 'Be expensive in the ways that cost nothing.', 'Take up the whole page.', 'Slow hands, clean lines, no apologies.', 'Polish is a decision you make every morning.', 'The mirror takes notes. Give it something good.', 'Walk in like the lighting was arranged for you.', 'Small rituals. Enormous presence.', 'Rest is part of the look.', 'Today’s mood: composed, moisturized, unavailable.', 'You don’t chase the moment. You arrive in it.', 'Take care of it like it’s couture. It is.', 'There is power in a finished routine.', 'Good skin, good posture, good boundaries.', 'Make the ordinary part of the day beautiful.', 'Edit ruthlessly. Keep what makes you shine.', 'Seven steps. One entrance.', 'Quiet confidence, loud lashes.', 'Romance the routine and it will love you back.', 'Finish what you started on your face.', 'The standard is you, on a good day. Have one.', 'Your future self just sent flowers.', 'Lead with your cheekbones.', 'Be the woman the room rearranges for.', 'Calm is the most flattering thing you can wear.'];

/* ---------- views ---------- */
let range = 'd14', view = 'today', ym = '', sel = '', dayOpen = false, qv = '', shown = {}, fxRun = true;
const chk = (i, d, pre, edit = true) => `<li class="chk ${i.lock ? 'must' : ''}"><label for="${pre}-${E(i.id)}"><input type="checkbox" id="${pre}-${E(i.id)}" data-tick="${E(i.id)}" data-d="${d}" ${i.done ? 'checked' : ''}><span><b>${E(i.title)}</b>${i.time || i.note ? `<small>${E([clock(i.time), i.note].filter(Boolean).join(' · '))}</small>` : ''}</span></label><span class="act">${i.timer && !i.done ? `<button class="tb" id="${pre}-t-${E(i.id)}" data-a="timer" data-id="${E(i.id)}" data-d="${d}" aria-label="Start ${+i.timer} minute timer for ${E(i.title)}">${ic('clock')}${+i.timer} min</button>` : ''}${edit ? `<button class="ib" id="${pre}-e-${E(i.id)}" data-a="edit" data-id="${E(i.id)}" data-d="${d}" aria-label="Edit ${E(i.title)}">${ic('edit')}</button>` : ''}</span></li>`;
const restRow = L => L.rest.map(i => `<li class="chk rest">${ic('pm')}<span><b>${E(i.title)} rests tonight</b><small>It’s an exfoliation night. Change this in Settings.</small></span></li>`).join('');
const list = (d, s, pre, edit) => { const L = slot(d, s); let h = L.map(i => chk(i, d, pre, edit)); if (s === 'pm') { const at = L.findIndex(i => i.order >= 40); h.splice(at < 0 ? h.length : at, 0, restRow(items(d))); } return `<ul>${h.join('')}</ul>`; };
const slotCard = (d, s) => { const st = stat(slot(d, s)), L = slot(d, s), spf = L.find(i => i.lock); return `<section class="card"><div class="row"><h2>${SLOTS[s]}</h2><span class="mut">${clock(set()[s])}</span></div><div class="pg"><i style="width:${st.p * 100}%"></i></div><p class="mut">${st.k} of ${st.n} done</p>${list(d, s, 't')}${spf && !spf.done && L.filter(i => !i.done && i !== spf).length === 0 ? '<p class="warn">Everything but the sunscreen. Put it on before you leave.</p>' : ''}</section>`; };

const V = {
  today() {
    const t = today(), st0 = set().start, pre = t < st0, d = pre ? st0 : t, L = items(d), st = stat(L), sk = streak(), ms = monthStat(d.slice(0, 7)), se = season(d), any = slot(d, 'any'), gs = L.find(i => i.key === 'guasha');
    const wash = next(i => i.key === 'wash' || (i.cat === 'hair' && /wash/i.test(i.title)), d), C = 2 * Math.PI * 108, was = shown.ring ?? 0; shown.ring = st.p;
    const ups = []; for (let i = 1, x = add(d, 1); i <= 60 && ups.length < 7; i++, x = add(x, 1)) for (const k of items(x)) if (k.slot === 'any' || k.appt || k.tag) ups.push([x, k]);
    const ap = ups.filter(u => u[1].appt); let far = null; if (!ap.length) far = next(i => i.appt, add(d, 1), 365);
    const left = num(st0) - num(t), wk7 = [...Array(7)].map((_, i) => add(d, i - (pre ? 0 : 6)));
    const hint = !Object.keys(S.docs).some(k => k.startsWith('done-')) ? '<p class="hint">Tap a box when a step is done. The pencil changes or moves it.</p>' : '';
    return `${installCard()}${pre ? `<div class="pre"><p>${left} day${left === 1 ? '' : 's'} until your first issue. This is day one, laid out for you.</p><button class="btn" data-a="startnow">Start today instead</button></div>` : ''}
    <section class="hero"><div><p class="mut">${ic(se)} ${se[0].toUpperCase() + se.slice(1)}${set().city ? ', ' + E(set().city) + ' edition' : ''}</p><h1>${fmt(d, { weekday: 'long' })}, ${fmt(d, { month: 'long', day: 'numeric' })}</h1><p class="q">${MSG[num(d) % MSG.length]}</p></div>
    <div class="ring" role="img" aria-label="${Math.round(st.p * 100)} percent of today done"><svg viewBox="0 0 250 250"><defs><pattern id="lp" width="250" height="250" patternUnits="userSpaceOnUse"><rect width="250" height="250" fill="#b98a45"/><image href="${leoUrl}" width="250" height="250"/></pattern></defs><circle cx="125" cy="125" r="108" stroke="#0007"/><circle class="v" cx="125" cy="125" r="108" stroke="url(#lp)" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - was)}" data-to="${C * (1 - st.p)}"/></svg><div><b>${Math.round(st.p * 100)}%</b><span class="mut">${st.k} of ${st.n} done</span></div></div></section>
    ${hint}<div class="today"><div>${slotCard(d, 'am')}</div><div>${slotCard(d, 'pm')}${slotCard(d, 'bed')}</div>
    <div><section class="card"><div class="row"><h2>Gua sha</h2>${ic('guasha')}</div>${gs ? `<ul>${chk({ ...gs, title: gs.done ? 'Done this morning' : 'Sculpted this morning', note: '' }, d, 'g', false)}</ul>` : '<p class="mut">Not scheduled today</p>'}<p><span class="big">${sk.n}</span> day streak <span class="mut">(best ${sk.best})</span></p><div class="week">${wk7.map(x => `<span><i class="${items(x).some(i => i.key === 'guasha' && i.done) ? 'on' : ''}"></i>${fmt(x, { weekday: 'narrow' })}</span>`).join('')}</div></section>
    <section class="card"><h2>Also today</h2>${any.length ? `<ul style="margin-top:8px">${any.map(i => chk(i, d, 't')).join('')}</ul>` : '<p class="mut" style="margin-top:8px">Nothing else on the books. Enjoy it.</p>'}</section>
    <section class="card"><h2>Coming up</h2><ul class="up" style="margin-top:8px">${(far ? [[far.d, far.h], ...ups] : ups).slice(0, 7).map(([x, k]) => `<li><button data-a="goto" data-d="${x}">${ic(k.cat)}<span>${E(k.title)}${k.time ? ' <span class="mut">' + clock(k.time) + '</span>' : ''}</span><span>${short(x)}</span></button></li>`).join('')}</ul></section>
    <section class="card"><div class="row"><div><h2>Next wash day</h2><p class="mut" style="margin-top:6px">${wash ? long(wash.d) : 'Not scheduled'}</p></div>${wash ? `<span class="big">${num(wash.d) === num(t) ? 'Today' : num(wash.d) - num(t) + 'd'}</span>` : ''}</div></section>
    <section class="card"><h2>${fmt(d, { month: 'long' })} so far</h2><div class="pg"><i style="width:${ms.p * 100}%"></i></div><p>${Math.round(ms.p * 100)}% of tasks done <span class="mut">(${ms.full} perfect day${ms.full === 1 ? '' : 's'})</span></p></section></div></div>`;
  },
  calendar() {
    const [y, m] = ym.split('-').map(Number), first = `${ym}-01`, a = add(first, -dow(first)), n = Math.ceil((dow(first) + lastDay(y, m - 1)) / 7) * 7, t = today(), se = season(first), q = parse(qv, sel), tone = ['#2c090f', '#310a10', '#270810', '#340b10', '#2a0a0d'];
    const cells = [...Array(n)].map((_, i) => { const d = add(a, i), L = items(d), st = stat(L), am = stat(slot(d, 'am')), pm = stat([...slot(d, 'pm'), ...slot(d, 'bed')]), x = L.filter(i => i.slot === 'any' || i.tag || i.appt || (i.ev && i.slot === 'any')).sort((a, b) => (b.appt || 0) - (a.appt || 0)), h = num(d) * 7919 % 97;
      const mark = (s, k) => s.n ? `<span class="${s.p === 1 ? 'f' : ''}" title="${k === 'am' ? 'Morning' : 'Evening'} ${s.k} of ${s.n}">${ic(k)}<b style="font-weight:400">${s.k}/${s.n}</b></span>` : '';
      return `<button class="d ${d.slice(0, 7) !== ym ? 'o' : ''} ${d === sel ? 's' : ''} ${d === t ? 't' : ''}" id="d-${d}" data-a="day" data-d="${d}" style="--p:${Math.round(st.p * 100)}%;--t:${tone[h % 5]};--an:${100 + h}deg" aria-label="${long(d)}, ${st.k} of ${st.n} done${x.length ? ', ' + E(x.map(i => i.title).join(', ')) : ''}"><span class="n"><span>${+d.slice(8)}</span>${S.docs['note-' + d] ? ic('edit').replace('class="i"', 'class="i" style="width:16px;height:16px"') : ''}</span><span class="ap">${mark(am, 'am')}${mark(pm, 'pm')}</span><span class="cs">${x.slice(0, 3).map(i => `<span class="c ${i.appt ? 'a' : ''} ${i.done ? 'x' : ''}" draggable="${!i.lock}" data-drag="${E(i.id)}" title="${E(i.title)}">${ic(i.cat)}<em>${i.time ? clock(i.time).replace(':00', '') + ' ' : ''}${E(i.title.replace('Paula’s Choice ', ''))}</em></span>`).join('')}${x.length > 3 ? `<span class="more">${x.length - 3} more</span>` : ''}</span></button>`; }).join('');
    return `<div class="ch"><p class="sea">${ic(se)}${ic(se)}${ic(se)}</p><h1>${fmt(first, { month: 'long' })} <span>${y}</span></h1><button class="btn" data-a="mon" data-n="-12" aria-label="Previous year">${y - 1}</button><button class="btn" data-a="mon" data-n="-1" aria-label="Previous month">${ic('left')}</button><button class="btn" data-a="now">Today</button><button class="btn" data-a="mon" data-n="1" aria-label="Next month">${ic('right')}</button><button class="btn" data-a="mon" data-n="12" aria-label="Next year">${y + 1}</button></div>
    <form class="quick" id="quickf"><input id="quick" autocomplete="off" aria-label="Type something to add" placeholder="Type it in: Hair appointment Jan 15 2pm" value="${E(qv)}"><button class="btn go">Add</button><p id="quickp" aria-live="polite">${qv ? E(say(q)) : 'Try “facial next Friday 3pm” or “lash fill every 3 weeks”'}</p></form>
    <div class="cal"><div><div class="grid">${DAYS.map(d => `<div class="dw">${d.slice(0, 3)}</div>`).join('')}${cells}</div><div class="key">${['exf', 'hair', 'nails', 'shave', 'teeth', 'brows'].map(k => `<span>${ic(k)}${CATS[k]}</span>`).join('')}<span>${ic('am')}Morning steps</span><span>${ic('pm')}Evening and bedtime steps</span></div><p class="mut" style="margin-top:12px;font-size:15px">Tiles turn from oxblood to red as you finish the day. On a computer, drag a task to another date to move it.</p></div>${V.day()}</div>`;
  },
  day() {
    const d = sel, L = items(d), st = stat(L); const sec = s => { const l = slot(d, s); return l.length ? `<h3>${s === 'any' ? 'Maintenance and appointments' : SLOTS[s]}<span>${s === 'any' ? '' : clock(set()[s])}</span></h3>${s === 'any' ? `<ul>${l.map(i => chk(i, d, 'y')).join('')}</ul>` : list(d, s, 'y')}` : ''; };
    return `<aside id="day" class="card ${dayOpen ? 'open' : ''}" aria-label="${long(d)}"><div class="row" style="flex-wrap:nowrap"><h2>${long(d)}</h2><button class="ib close" data-a="closeday" aria-label="Close">${ic('x')}</button></div><p class="mut" style="margin-top:6px">${st.n ? `${st.k} of ${st.n} done` : 'Nothing scheduled yet'}</p>
    <form id="dayf"><input id="dayin" autocomplete="off" aria-label="Add to this day" placeholder="Add to this day"><button class="btn go">Add</button></form>${sec('any')}${sec('am')}${sec('pm')}${sec('bed')}
    <h3><label for="note">Notes</label></h3><textarea id="note" data-d="${d}" placeholder="Stylist, inspo, how your skin felt">${E(S.docs['note-' + d]?.text)}</textarea>
    <div class="row" style="margin-top:14px;justify-content:start"><button class="btn" data-a="new" data-d="${d}">More options</button>${st.k ? `<button class="btn" data-a="clearday" data-d="${d}">Untick all</button>` : ''}</div></aside>`;
  },
  routine() {
    const f = nowFrom(), R = rules().filter(r => !r.end || r.end >= f);
    const card = s => { const l = R.filter(r => r.slot === s).sort((a, b) => a.order - b.order); return `<section class="card"><div class="row"><h2>${s === 'any' ? 'Hair, nails and maintenance' : SLOTS[s]}</h2><span class="mut">${clock(set()[s])}</span></div><div style="margin-top:12px">${l.map((r, i) => `<div class="rr ${r.off ? 'off' : ''}"><div class="t">${ic(r.cat)}<div>${E(r.title)}<small>${r.off ? 'Paused' : repText(r)}${r.hide === '@exf' && set().rest ? ', resting on exfoliation nights' : r.hide === 'turmeric' ? ', except turmeric days' : ''}</small></div><div>${i ? `<button class="ib" id="u-${E(r.id)}" data-a="ord" data-id="${E(r.id)}" data-n="-1" aria-label="Move ${E(r.title)} up">${ic('up')}</button>` : ''}<button class="ib" id="re-${E(r.id)}" data-a="erule" data-id="${E(r.id)}" aria-label="Edit ${E(r.title)}">${ic('edit')}</button></div></div>${r.freq === 'weekly' && !r.off ? `<div class="wd">${DAYS.map((d, k) => `<button id="w-${E(r.id)}-${k}" data-a="wd" data-id="${E(r.id)}" data-n="${k}" aria-pressed="${r.days.includes(k)}" aria-label="${d}">${d[0]}</button>`).join('')}</div>` : ''}</div>`).join('')}</div><button class="btn" data-a="new" data-slot="${s}" data-rep="daily" style="margin-top:12px">Add ${s === 'any' ? 'maintenance' : 'a step'}</button></section>`; };
    return `<h1 class="pt">Your routine</h1><p class="lead">Tap the weekdays to change them. Edits apply from ${f === today() ? 'today' : short(f)} on, and every future month follows.</p><div class="rt"><div style="display:grid;gap:20px">${card('am')}${card('any')}</div><div style="display:grid;gap:20px">${card('pm')}${card('bed')}</div></div>`;
  },
  progress() {
    const t = today(), s0 = set().start, N = { d14: 14, d30: 30, m6: 6 }[range], head = `<h1 class="pt">Your progress</h1>`;
    if (t < s0) return `${head}<p class="lead">Your chart starts with your routine, on ${long(s0)}. Every day you tick off becomes a bar.</p><button class="btn go" data-a="startnow">Start today instead</button>`;
    const sum = ds => { const L = ds.filter(d => d >= s0 && d <= t).flatMap(d => items(d)); return stat(L); }, B = [], all = [];
    if (range === 'm6') for (let i = 5; i >= 0; i--) { const m = addMonth(t.slice(0, 7), -i), ds = [...Array(lastDay(+m.slice(0, 4), +m.slice(5) - 1))].map((_, k) => `${m}-${p2(k + 1)}`); all.push(...ds); B.push({ l: fmt(m + '-01', { month: 'short' }), f: fmt(m + '-01', { month: 'long', year: 'numeric' }), ...sum(ds) }); }
    else for (let i = N - 1; i >= 0; i--) { const d = add(t, -i); all.push(d); B.push({ l: N === 14 ? (i % 2 ? '' : fmt(d, { month: 'numeric', day: 'numeric' })) : i % 7 ? '' : fmt(d, { month: 'numeric', day: 'numeric' }), f: short(d), ...sum([d]) }); }
    const live = all.filter(d => d >= s0 && d <= t), tot = sum(all), per = live.map(d => stat(items(d))).filter(x => x.n), sk = streak(), C = {};
    for (const i of live.flatMap(d => items(d))) { const k = i.cat in C ? i.cat : i.cat; (C[k] ||= []).push(i); }
    const pc = x => Math.round(x * 100) + '%';
    return `${head}<div class="seg rng" role="radiogroup" aria-label="Time range">${[['d14', '2 weeks'], ['d30', '30 days'], ['m6', '6 months']].map(([k, n]) => `<label><input type="radio" name="rng" id="r-${k}" data-rng="${k}" ${range === k ? 'checked' : ''}>${n}</label>`).join('')}</div>
    <div class="kp">${[[pc(tot.p), 'of your routine done'], [per.filter(x => x.p === 1).length, 'perfect days'], [sk.n, 'day gua sha streak'], [tot.k, 'steps ticked off']].map(([a, b]) => `<p><b>${a}</b>${b}</p>`).join('')}</div>
    <section class="card"><h2>${range === 'm6' ? 'Routine done each month' : 'Routine done each day'}</h2><p class="mut" id="tip" aria-live="polite">Tap a bar for the details</p>
    <div class="ct" style="--n:${B.length}"><i style="bottom:100%"><span>100%</span></i><i style="bottom:50%"><span>50%</span></i>${B.map((b, i) => `<button id="b-${i}" data-tip="${b.f}: ${b.n ? `${pc(b.p)}, ${b.k} of ${b.n} steps` : 'before your routine started'}" aria-label="${b.f}: ${b.n ? pc(b.p) : 'no routine'}"><s style="height:${b.p * 100}%"></s><em>${b.l}</em></button>`).join('')}</div>
    <details><summary>Show as a table</summary><div class="tw2"><table><tr><th>${range === 'm6' ? 'Month' : 'Day'}</th><th>Done</th><th>Steps</th></tr>${[...B].reverse().filter(b => b.n).map(b => `<tr><td>${b.f}</td><td>${pc(b.p)}</td><td>${b.k} of ${b.n}</td></tr>`).join('')}</table></div></details></section>
    <section class="card" style="margin-top:20px"><h2>By type</h2><div class="by">${Object.entries(C).map(([k, L]) => [k, stat(L)]).sort((a, b) => b[1].n - a[1].n).map(([k, x]) => `<div>${ic(k)}<span>${k === 'guasha' ? 'Gua sha' : CATS[k] || 'Other'}</span><span class="pg"><i style="width:${x.p * 100}%"></i></span><b>${pc(x.p)}</b></div>`).join('')}</div></section>`;
  },
  settings() {
    const s = set(), sw = (k, t, h) => `<label class="sw" for="s-${k}"><span>${t}${h ? `<br><span class="mut" style="font-size:15px">${h}</span>` : ''}</span><input type="checkbox" id="s-${k}" data-set="${k}" ${s[k] ? 'checked' : ''}></label>`, o = (k, L) => L.map(([v, t]) => `<option value="${v}" ${s[k] === v ? 'selected' : ''}>${t}</option>`).join('');
    return `<h1 class="pt">Settings</h1><p class="lead" id="sync">${E(saveState)}</p><div class="set">
    <section class="card"><h2>Reminders</h2><div class="three">${['am', 'pm', 'bed'].map(k => `<label for="s-${k}">${SLOTS[k]}<input type="time" id="s-${k}" data-set="${k}" value="${s[k]}"></label>`).join('')}</div>${sw('calls', 'Pop-up reminders in the app', 'They show your steps, in order, while this page is open')}
      <p>For alerts on your phone, add your reminders to Google, Apple or Outlook calendar. The file carries every step, your maintenance and your appointments for the next 12 months.</p>${dl ? '<button class="btn go" data-a="ics">Get calendar file</button>' : '<p class="mut">The calendar file is available when you open this planner in Claude.</p>'}</section>
    <section class="card"><h2>Season and place</h2><label for="s-city">Your city<input id="s-city" data-set="city" value="${E(s.city)}" placeholder="Optional, shown on your daily page"></label><label for="s-hemi">Hemisphere<select id="s-hemi" data-set="hemi">${o('hemi', [['N', 'Northern (US, Europe, West Africa)'], ['S', 'Southern (Australia, Brazil, South Africa)']])}</select></label><label for="s-look">Season look<select id="s-look" data-set="look">${o('look', [['auto', 'Follow the date'], ['winter', 'Always winter'], ['spring', 'Always spring'], ['summer', 'Always summer'], ['fall', 'Always fall']])}</select></label>${sw('fx', 'Seasonal animation', 'Snow, petals, sunshine and leaves')}</section>
    <section class="card"><h2>Exfoliation nights</h2>${sw('rest', 'Rest tretinoin on those nights', 'Using both on one night can irritate skin. If your prescriber wants tretinoin nightly, turn this off.')}</section>
    <section class="card"><h2>Backup</h2><p>Save a copy of your routine and history, or bring one in from another device.</p><div class="row" style="justify-content:start">${dl ? '<button class="btn" data-a="backup">Save a backup</button>' : ''}<label class="btn" for="s-file" style="display:inline-flex;cursor:pointer">Restore a backup<input type="file" id="s-file" accept=".json,application/json" class="sr"></label></div></section>
    ${PWA && !installed() ? `<section class="card"><h2>On your phone</h2>${installHow()}</section>` : ''}
    <section class="card"><h2>The planner</h2><label for="s-start">Routine starts on<input type="date" id="s-start" data-set="start" value="${s.start}"></label>${sw('cover', 'Show the cover when I open the app')}<button class="btn" data-a="reset" style="justify-self:start">${shown.reset ? 'Tap again to erase everything' : 'Start over'}</button></section></div>`;
  }
};
function render() {
  const el = $('#view'), ae = document.activeElement, id = ae && ae.id, txt = ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && !/checkbox|radio/.test(ae.type) && el.contains(ae) ? { v: ae.value, s: ae.type === 'text' || ae.tagName === 'TEXTAREA' ? ae.selectionStart : null } : null, sc = $('#day')?.scrollTop;
  document.body.dataset.season = season(view === 'calendar' ? ym + '-01' : today() < set().start ? set().start : today());
  $('#nav').innerHTML = [['today', 'Today', 'am'], ['calendar', 'Calendar', 'cal'], ['routine', 'Routine', 'list'], ['progress', 'Progress', 'chart'], ['settings', 'Settings', 'gear']].map(([k, t, i]) => `<button id="n-${k}" data-a="nav" data-v="${k}" ${view === k ? 'aria-current="page"' : ''}>${ic(i)}${t}</button>`).join('');
  el.innerHTML = V[view]();
  if (sc && $('#day')) $('#day').scrollTop = sc;
  if (id && $('#cover').hidden) { const n = document.getElementById(id); if (n && n !== document.activeElement && !$('dialog[open]')) { n.focus({ preventScroll: true }); if (txt) { n.value = txt.v; if (txt.s != null) n.setSelectionRange(txt.s, txt.s); } } }
  requestAnimationFrame(() => requestAnimationFrame(() => { const v = $('.ring .v'); if (v) v.style.strokeDashoffset = v.dataset.to; }));
  fxSync();
}
function go(v) { view = v; dayOpen = false; $('#cover').hidden = true; $('#app').hidden = false; drawT(); if (location.hash.slice(1) !== v) { try { history.replaceState(null, '', '#' + v); } catch {} } scrollTo(0, 0); render(); }
function cover() { $('#tim').hidden = true; $('#app').hidden = true; $('#cover').hidden = false; scrollTo(0, 0); drawCover(); fxSync(); }

/* ---------- install (home-screen version only) ---------- */
let bip = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; if (!$('#app').hidden && !$('dialog[open]')) render(); });
addEventListener('appinstalled', () => { bip = null; if (!$('#app').hidden) render(); toast('Beauty Max is on your home screen'); });
const installed = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installHow = () => bip ? '<button class="btn go" data-a="install">Add to home screen</button>' : `<p>${ios ? 'Tap the Share button in Safari, then “Add to Home Screen”.' : 'Open your browser’s menu, then choose “Add to Home screen” or “Install app”.'}</p>`;
function installCard() { let no; try { no = localStorage.getItem('bm-noinstall'); } catch {} return PWA && !installed() && !no ? `<div class="pre inst"><p><b>Put Beauty Max on your home screen</b></p>${installHow()}<button class="btn" data-a="noinstall">Not now</button></div>` : ''; }

/* ---------- step timer: keeps its end time, so locking the phone or closing the app doesn't lose it ---------- */
let T = null, ti = 0, ac = null, wl = null;
try { T = JSON.parse(localStorage.getItem('bm-timer')); } catch {}
const keepT = () => { try { T ? localStorage.setItem('bm-timer', JSON.stringify(T)) : localStorage.removeItem('bm-timer'); } catch {} };
const left = () => T.paused ? T.left : Math.max(0, Math.ceil((T.end - Date.now()) / 1000)), buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const wake = async on => { try { if (on && !wl) { wl = await navigator.wakeLock?.request('screen'); wl?.addEventListener('release', () => wl = null); } else if (!on && wl) { wl.release(); wl = null; } } catch {} };
function chime() { try { [0, .35, .7].forEach((d, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + d; o.frequency.value = [659, 784, 988][i]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.2); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.3); }); } catch {} }
function startT(b) { const it = find(b.dataset.d, b.dataset.id), s = it.timer * 60; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} T = { id: it.id, d: b.dataset.d, title: it.title, total: s, end: Date.now() + s * 1000 }; keepT(); buzz(30); wake(true); drawT(); }
function drawT() {
  const b = $('#tim'); clearInterval(ti); b.hidden = !T; if (!T) { wake(false); return; } const up = () => {
    const l = left(), done = l === 0; b.classList.toggle('done', done);
    if (done && !T.rang) { T.rang = 1; keepT(); chime(); buzz([250, 120, 250, 120, 500]); drawT(); return; }
    $('#tleft').textContent = done ? 'Time’s up' : `${Math.floor(l / 60)}:${p2(l % 60)}`; $('#tbar').style.width = (1 - l / T.total) * 100 + '%';
  };
  b.innerHTML = `<div class="tb1"><i id="tbar"></i></div><p><b id="tleft" role="timer"></b><span>${E(T.title)}</span></p>${T.rang ? '<button class="btn go" data-a="tdone">Tick it off</button>' : `<button class="btn" data-a="tpause">${T.paused ? 'Resume' : 'Pause'}</button>`}<button class="ib" data-a="tstop" aria-label="Stop the timer">${ic('x')}</button>`;
  up(); if (T && !T.rang && !T.paused) ti = setInterval(up, 500);
}

/* ---------- toast ---------- */
let tt; function toast(t, undo) { const b = $('#toast'); clearTimeout(tt); b.innerHTML = `<span>${E(t)}</span>${undo ? '<button>Undo</button>' : '<span></span>'}`; b.hidden = false; if (undo) b.querySelector('button').onclick = () => { b.hidden = true; undo(); }; tt = setTimeout(() => b.hidden = true, 6000); }

/* ---------- editor ---------- */
let ctx = null;
function openEd(c, vals) {
  ctx = c; const o = c.it || c.rule || c.seed || {}, lock = o.lock, d = c.d, rep = o.freq && (!c.it || !c.it.ev) ? o : null, isRule = !!(c.rule || (c.it && !c.it.ev)), f = o.freq || 'none', days = o.days || [dow(d)];
  $('#edf').innerHTML = `<div class="row" style="flex-wrap:nowrap"><h2 id="edh">${c.it || c.rule ? 'Edit' : 'Add to the calendar'}</h2><button type="button" class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div>
  ${c.it && isRule ? `<div class="seg" role="radiogroup" aria-label="Apply to"><label><input type="radio" name="scope" id="sc1" value="one" checked>Just ${fmt(d, { month: 'short', day: 'numeric' })}</label><label><input type="radio" name="scope" id="sc2" value="future">This and every one after</label></div>` : ''}
  <label class="f" for="e-title">What<input id="e-title" required maxlength="120" value="${E(o.title)}" placeholder="Silk press with Dani"></label>
  <div class="two"><label class="f" for="e-cat">Type<select id="e-cat">${Object.entries({ ...CATS, ...(o.cat === 'guasha' && { guasha: 'Gua sha' }) }).map(([k, t]) => `<option value="${k}" ${k === (o.cat || 'hair') ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="f" for="e-slot">When<select id="e-slot">${Object.entries(SLOTS).map(([k, t]) => `<option value="${k}" ${k === (o.slot || 'any') ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
  <div class="two">${lock ? '' : `<label class="f" for="e-date" data-one>Date<input type="date" id="e-date" value="${d}" required></label>`}<label class="f" for="e-time">Time<input type="time" id="e-time" value="${E(o.time)}"></label></div>
  ${lock ? '<p class="mut">Sunscreen stays on every morning. You can rename it or add the product you use.</p>' : `<div data-rep class="dl" style="padding:0"><div class="two"><label class="f" for="e-freq">Repeats<select id="e-freq">${[...(isRule ? [] : [['none', 'Never']]), ['daily', 'By the day'], ['weekly', 'By the week'], ['monthly', 'By the month']].map(([k, t]) => `<option value="${k}" ${k === f ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label class="f" for="e-int"><span id="e-intl">Every</span><input type="number" id="e-int" min="1" max="52" value="${o.interval || 1}"></label></div><div class="wd" id="e-wd">${DAYS.map((n, k) => `<button type="button" data-a="ewd" aria-pressed="${days.includes(k)}" aria-label="${n}">${n[0]}</button>`).join('')}</div><label class="f" for="e-dom" id="e-doml">Day of the month<input type="number" id="e-dom" min="1" max="31" value="${o.dom || +d.slice(8)}"></label></div>`}
  <label class="sw" for="e-appt" data-one><span>It’s a booked appointment</span><input type="checkbox" id="e-appt" ${o.appt ? 'checked' : ''}></label>
  <label class="f" for="e-tim">Timer in minutes<input type="number" id="e-tim" min="0" max="240" value="${o.timer || ''}" placeholder="No timer"></label>
  <label class="f" for="e-note">Note<textarea id="e-note" rows="2" maxlength="600" placeholder="Address, product, reference photo to bring">${E(o.note)}</textarea></label>
  <div class="row"><button class="btn go" value="save">Save</button>${(c.it || c.rule) && !lock ? `<span class="row"><button type="button" class="btn" data-a="del">${c.rule ? 'Delete from now on' : 'Delete'}</button>${c.rule ? `<button type="button" class="btn" data-a="pause">${o.off ? 'Resume' : 'Pause'}</button>` : ''}</span>` : ''}</div>`;
  if (vals) for (const k in vals) { const e = document.getElementById(k); if (e) e.type === 'checkbox' || e.type === 'radio' ? e.checked = vals[k] : e.value = vals[k]; }
  edSync(); if (!$('#ed').open) $('#ed').showModal(); if (!c.it && !c.rule) $('#e-title').focus();
}
const scope = () => ctx.rule ? 'future' : ctx.it && !ctx.it.ev ? $('[name=scope]:checked').value : 'one';
function edSync() {
  const one = scope() === 'one', isRule = ctx.it && !ctx.it.ev; $$('#edf [data-one]').forEach(e => e.hidden = !one); const r = $('#edf [data-rep]');
  if (r) { r.hidden = !!(isRule && one); const f = $('#e-freq').value; $('#e-int').parentElement.hidden = f === 'none'; $('#e-wd').hidden = f !== 'weekly'; $('#e-doml').hidden = f !== 'monthly'; $('#e-intl').textContent = { daily: 'Every how many days', weekly: 'Every how many weeks', monthly: 'Every how many months' }[f] || ''; }
  const de = $('#e-date'); if (de) de.required = one;
}
function saveEd() {
  const v = id => $(id)?.value, title = v('#e-title').trim(); if (!title) return; const base = { title, cat: v('#e-cat'), slot: v('#e-slot'), time: v('#e-time') || '', note: v('#e-note').trim(), timer: Math.max(0, Math.min(240, +v('#e-tim') || 0)) }, date = v('#e-date') || ctx.d, one = scope() === 'one', f = v('#e-freq');
  const rep = () => f && f !== 'none' ? { freq: f, interval: Math.max(1, +v('#e-int') || 1), ...(f === 'weekly' && { days: $$('#e-wd button').map((b, i) => b.getAttribute('aria-pressed') === 'true' ? i : -1).filter(i => i >= 0) }), ...(f === 'monthly' && { dom: Math.min(31, Math.max(1, +v('#e-dom') || 1)) }) } : {};
  const appt = $('#e-appt').checked, it = ctx.it, c = ctx, R = rep(); if (R.days && !R.days.length) R.days = [dow(date)];
  act(it || c.rule ? 'Updated' : `Added to ${short(date)}`, () => {
    if (c.rule || (it && !one)) changeRule(c.rule ? c.rule.id : it.rid, { ...base, ...R }, c.rule ? nowFrom() : c.d);
    else if (it && it.ev && R.freq) { setDoc('ev-' + it.id, null); create({ ...base, ...R, date }); }
    else if (it) moveOne(it, c.d, { ...base, date, appt: appt ? 1 : 0 });
    else create({ ...base, date, ...R, ...(appt && !R.freq && { appt: 1 }) });
    if (one && view === 'calendar') { sel = date; ym = date.slice(0, 7); }
  });
}
function delEd() {
  const { it, rule, d } = ctx, one = scope() === 'one'; $('#ed').close();
  act(`Deleted ${(it || rule).title}`, () => { if (rule) changeRule(rule.id, { deleted: true }, nowFrom()); else if (it.ev) setDoc('ev-' + it.id, null); else if (one) setDoc(`x-${it.key}-${d}`, { skip: true }); else changeRule(it.rid, { deleted: true }, d); });
}

/* ---------- reminders ---------- */
let callSlot = null; const snooze = {};
function drawCall() { const d = today(), s = callSlot; $('#callb').innerHTML = `<div class="row"><h2 id="callh">${s === 'bed' ? 'Before bed' : SLOTS[s] + ' call'}</h2><span class="mut">${clock(set()[s])}</span></div>${list(d, s, 'k', false)}<div class="row"><button class="btn go" data-a="calldone">Close</button><button class="btn" data-a="snooze">Remind me in 15 minutes</button></div>`; }
let lastT = today();
function beat() {
  const t = today(); if (t !== lastT) { lastT = t; cache = {}; if (!$('#app').hidden) render(); }
  if (!set().calls || $('#app').hidden || document.hidden || T || $('dialog[open]') || t < set().start) return;
  const n = new Date(), mins = n.getHours() * 60 + n.getMinutes();
  for (const s of ['bed', 'pm', 'am']) { const [h, m] = set()[s].split(':').map(Number), late = mins - h * 60 - m, k = `${LS}-call-${t}-${s}`; let seen; try { seen = localStorage.getItem(k); } catch {} if (late < 0 || late > 180 || (seen || shown[k]) && !(snooze[s] && Date.now() > snooze[s])) continue; if ((stat(slot(t, s)).k && !snooze[s]) || stat(slot(t, s)).p === 1 || !slot(t, s).length) continue; if (snooze[s] && Date.now() < snooze[s]) continue; delete snooze[s]; shown[k] = 1; try { localStorage.setItem(k, '1'); } catch {} callSlot = s; drawCall(); $('#call').showModal(); break; }
}

/* ---------- calendar file ---------- */
function ics() {
  const f = nowFrom(), z = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), out = [], stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), dt = (d, t) => `${d.replace(/-/g, '')}T${t.replace(':', '')}00`;
  const plus = (t, n) => { const [h, m] = t.split(':').map(Number), x = Math.min(1439, h * 60 + m + n); return `${p2(Math.floor(x / 60))}:${p2(x % 60)}`; };
  const ev = (u, d, t, len, title, desc, extra = '', al = 0) => out.push('BEGIN:VEVENT', `UID:${u}@beautymax`, `DTSTAMP:${stamp}`, ...(t ? [`DTSTART:${dt(d, t)}`, `DTEND:${dt(d, plus(t, len))}`] : [`DTSTART;VALUE=DATE:${d.replace(/-/g, '')}`]), `SUMMARY:${z(title)}`, ...(desc ? [`DESCRIPTION:${z(desc)}`] : []), ...(extra ? [extra] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${z(title)}`, `TRIGGER:${t ? `-PT${al}M` : 'PT9H'}`, 'END:VALARM', 'END:VEVENT');
  // Skincare: one weekly event per weekday, each listing that day's own steps.
  for (let i = 0; i < 7; i++) { const d = add(f, i), L = rules().filter(r => occurs(r, d)); const ex = set().rest && L.some(r => r.tag === 'exf'), tu = L.some(r => r.key === 'turmeric');
    for (const s of ['am', 'pm', 'bed']) { const l = L.filter(r => r.slot === s && !(r.hide === '@exf' && ex) && !(r.hide === 'turmeric' && tu)).sort((a, b) => a.order - b.order); if (l.length) ev(`${s}-${dow(d)}`, d, set()[s], 20, { am: 'Morning skincare', pm: 'Evening skincare', bed: 'Eye patches and lash serum' }[s], l.map((r, i) => `${i + 1}. ${r.title}`).join('\n'), 'RRULE:FREQ=WEEKLY;COUNT=52'); } }
  for (let i = 0; i < 365; i++) { const d = add(f, i); for (const it of items(d)) if (it.slot === 'any' || it.appt) ev(`${it.id}-${d}`, d, it.time, 60, it.title, it.note, '', it.appt ? 60 : 0); }
  for (const k in S.docs) if (k.startsWith('ev-') && S.docs[k].date >= today() && S.docs[k].date < f) { const o = S.docs[k]; ev(`${o.id}-${o.date}`, o.date, o.time, 60, o.title, o.note, '', 60); }
  const fold = l => { let r = '', b = 0; for (const c of l) { const n = new TextEncoder().encode(c).length; if (b + n > 73) { r += '\r\n '; b = 1; } r += c; b += n; } return r; };
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Beauty Max//Planner//EN', 'X-WR-CALNAME:Beauty Max', ...out, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

/* ---------- events ---------- */
const find = (d, id) => items(d).find(i => i.id === id);
const A = {
  enter: () => go('today'), cover, nav: b => go(b.dataset.v), close: () => $('#ed').close(),
  mon: b => { ym = addMonth(ym, +b.dataset.n); const t = today(); sel = t.slice(0, 7) === ym ? t : ym + '-01'; render(); },
  now: () => { sel = today(); ym = sel.slice(0, 7); render(); },
  day: b => { sel = b.dataset.d; ym = sel.slice(0, 7); dayOpen = true; render(); const c = $('#day .close'); if (c && c.offsetParent) c.focus({ preventScroll: true }); $('#day').scrollTop = 0; },
  closeday: () => { dayOpen = false; render(); document.getElementById('d-' + sel)?.focus({ preventScroll: true }); },
  goto: b => { sel = b.dataset.d; ym = sel.slice(0, 7); go('calendar'); dayOpen = true; render(); },
  edit: b => openEd({ it: find(b.dataset.d, b.dataset.id), d: b.dataset.d }),
  erule: b => { const r = rules().find(r => r.id === b.dataset.id); openEd({ rule: r, d: nowFrom() }); },
  new: b => { const d = b.dataset.d || (view === 'calendar' ? sel : nowFrom()); openEd({ d, seed: { slot: b.dataset.slot, freq: b.dataset.rep, cat: b.dataset.slot && b.dataset.slot !== 'any' ? 'skin' : 'hair' } }); },
  del: delEd, pause: () => { const r = ctx.rule; $('#ed').close(); act(r.off ? `${r.title} is back` : `${r.title} paused`, () => changeRule(r.id, { off: !r.off }, nowFrom())); },
  ewd: b => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'),
  wd: b => { const r = rules().find(r => r.id === b.dataset.id), k = +b.dataset.n, days = r.days.includes(k) ? r.days.filter(x => x !== k) : [...r.days, k].sort(); act('', () => changeRule(r.id, { days }, nowFrom())); },
  ord: b => { const f = nowFrom(), r = rules().find(r => r.id === b.dataset.id), l = rules().filter(x => x.slot === r.slot && (!x.end || x.end >= f)).sort((a, b) => a.order - b.order), i = l.indexOf(r); [l[i - 1], l[i]] = [l[i], l[i - 1]]; act('', () => l.forEach((x, i) => { if (x.order !== i * 10 + 10) setDoc('rule-' + x.id, { ...(S.docs['rule-' + x.id] || { id: x.id, key: x.key }), order: i * 10 + 10 }); })); },
  clearday: b => act('Unticked', () => setDoc('done-' + b.dataset.d, null)),
  startnow: () => act('Your first issue starts today', () => setDoc('settings', { ...S.docs.settings, start: today() })),
  reset: () => { if (!shown.reset) { shown.reset = 1; render(); setTimeout(() => { shown.reset = 0; if (view === 'settings') render(); }, 4000); } else { shown.reset = 0; act('Everything is back to the beginning', () => Object.keys(S.docs).forEach(k => setDoc(k, null))); } },
  calldone: () => $('#call').close(), snooze: () => { snooze[callSlot] = Date.now() + 9e5; $('#call').close(); },
  timer: startT, tstop: () => { T = null; keepT(); drawT(); }, tdone: () => { const { d, id } = T; T = null; keepT(); drawT(); if (find(d, id)) tick(d, id, true); buzz(40); },
  tpause: () => { if (T.paused) { T.end = Date.now() + T.left * 1000; T.paused = 0; } else { T.left = left(); T.paused = 1; } keepT(); drawT(); },
  install: async () => { const p = bip; bip = null; await p?.prompt(); render(); }, noinstall: () => { try { localStorage.setItem('bm-noinstall', '1'); } catch {} render(); },
  backup: async () => { try { await dl.save({ filename: 'beauty-max-backup.json', data: JSON.stringify({ app: 'beauty-max', saved: today(), docs: S.docs }) }); } catch (e) { if (e?.code !== 'declined') toast('That file couldn’t be saved here'); } },
  ics: async () => { try { await dl.save({ filename: 'beauty-max.ics', data: ics() }); toast('Open the file to add your reminders to your calendar'); } catch (e) { if (e?.code !== 'declined') toast('That file couldn’t be saved here. Try opening the planner in a browser.'); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { A[b.dataset.a]?.(b); return; } if (e.target === $('#ed') || e.target === $('#call')) e.target.close(); else if (dayOpen && view === 'calendar' && !e.target.closest('#day,dialog,#toast,form') && e.target.isConnected && $('#day .close')?.offsetParent) A.closeday(); });
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.rng) { range = t.dataset.rng; render(); }
  else if (t.id === 's-file') { const f = t.files[0]; t.value = ''; if (f) f.text().then(x => { const j = JSON.parse(x), ok = Object.entries(j.docs).filter(([k, v]) => /^(settings|(rule|ev|x|done|note)-[\w.~-]+)$/.test(k) && v && typeof v === 'object'); if (j.app !== 'beauty-max') throw 0; act('Backup restored', () => { Object.keys(S.docs).forEach(k => setDoc(k, null)); ok.forEach(([k, v]) => setDoc(k, v)); }); }).catch(() => toast('That isn’t a Beauty Max backup file')); }
  else if (t.dataset.tick) { buzz(20); tick(t.dataset.d, t.dataset.tick, t.checked); if ($('#call').open) { const id = t.id; drawCall(); document.getElementById(id)?.focus(); } }
  else if (t.dataset.set) { const v = t.type === 'checkbox' ? t.checked : t.value; if (v === '' && t.dataset.set !== 'city') return render(); act('', () => setDoc('settings', { ...S.docs.settings, [t.dataset.set]: v })); }
  else if (t.closest('#edf')) edSync();
});
let nt; const saveNote = el => { const d = el.dataset.d, v = el.value; if ((S.docs['note-' + d]?.text || '') === v) return; setDoc('note-' + d, v.trim() ? { text: v } : null); keep(); push(); };
document.addEventListener('input', e => { const t = e.target; if (t.id === 'quick') { qv = t.value; $('#quickp').textContent = qv ? say(parse(qv, sel)) : ''; } if (t.id === 'note') { clearTimeout(nt); nt = setTimeout(() => saveNote(t), 600); } });
document.addEventListener('focusout', e => { if (e.target.id === 'note') { clearTimeout(nt); saveNote(e.target); } });
for (const n of ['click', 'pointerover', 'focusin']) document.addEventListener(n, e => { const b = e.target.closest?.('[data-tip]'); if (b) $('#tip').textContent = b.dataset.tip; });
document.addEventListener('submit', e => {
  const f = e.target; if (f.id === 'edf') { saveEd(); return; } e.preventDefault();
  const inp = f.querySelector('input'), o = parse(inp.value, sel); if (!o.title) return toast('Type what it is first, like “Hair appointment Friday 2pm”');
  inp.value = ''; if (f.id === 'quickf') qv = ''; sel = o.date; ym = o.date.slice(0, 7); act(`Added “${o.title}” to ${short(o.date)}`, () => create(o));
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dayOpen && !$('dialog[open]')) A.closeday(); if (view === 'calendar' && e.target.classList?.contains('d')) { const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (n) { e.preventDefault(); sel = add(e.target.dataset.d, n); ym = sel.slice(0, 7); dayOpen = false; render(); document.getElementById('d-' + sel).focus(); } } });
let drag = null;
document.addEventListener('dragstart', e => { const c = e.target.closest?.('[data-drag]'); if (!c) return; drag = { id: c.dataset.drag, d: c.closest('.d').dataset.d }; e.dataTransfer.setData('text/plain', drag.id); e.dataTransfer.effectAllowed = 'move'; });
document.addEventListener('dragover', e => { const c = drag && e.target.closest?.('.d'); $$('.d.dr').forEach(x => x !== c && x.classList.remove('dr')); if (c) { e.preventDefault(); c.classList.add('dr'); } });
document.addEventListener('drop', e => { const c = drag && e.target.closest?.('.d'); if (!c) return; e.preventDefault(); const d = c.dataset.d, it = find(drag.d, drag.id), from = drag.d; drag = null; if (d === from || !it) return render(); sel = d; act(`Moved ${it.title} to ${short(d)}`, () => moveOne(it, from, { date: d })); });
document.addEventListener('dragend', () => { drag = null; $$('.d.dr').forEach(x => x.classList.remove('dr')); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (V[h] && h !== 'day' && h !== view) go(h); });

/* ---------- leopard, drawn pixel by pixel ---------- */
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let leoUrl = '';
function leopard() {
  const N = 420, G = 9, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), P = [];
  for (let i = 0; i < G * G; i++) P.push([(i % G + .12 + rnd() * .76) / G * N, (Math.floor(i / G) + .12 + rnd() * .76) / G * N, .25 + rnd() * .4, rnd()]);
  const W = N / G, tau = Math.PI * 2 / N;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i + 6 * Math.sin(j * tau * 7) + 4 * Math.sin(i * tau * 11 + j * tau * 5), v = j + 6 * Math.sin(i * tau * 6 + 1) + 4 * Math.cos(j * tau * 12), gi = Math.floor(i / W), gj = Math.floor(j / W); let a = 1e9, b = 1e9, q;
    for (let dj = -2; dj < 3; dj++) for (let di = -2; di < 3; di++) { const gx = gi + di, gy = gj + dj, p = P[((gy + G) % G) * G + (gx + G) % G], dx = p[0] + Math.floor(gx / G) * N - u, dy = p[1] + Math.floor(gy / G) * N - v, r = Math.hypot(dx, dy); if (r < a) { b = a; a = r; q = p; } else if (r < b) b = r; }
    const e = b - a, g = rnd(), k = (j * N + i) * 4; let R, Gc, B;
    if (e < 9) { const s = .55 + g * .6, h = g > .985 ? 1 : 0; R = 196 * s + 90 * h; Gc = 144 * s + 90 * h; B = 72 * s + 120 * h; }
    else if (q[3] > .3 && a < W * q[2] * .62) { const s = .8 + g * .4; R = 96 * s; Gc = 14 * s; B = 18 * s; }
    else { const s = g > .993 ? 170 : 8 + g * 8; R = s; Gc = s * .8; B = s * .8; }
    im.data[k] = R; im.data[k + 1] = Gc; im.data[k + 2] = B; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); leoUrl = c.toDataURL('image/jpeg', .85); document.documentElement.style.setProperty('--leo', `url(${leoUrl})`);
}

/* ---------- cover ---------- */
function stone(r, tone) { const c = document.createElement('canvas'), n = Math.ceil(r * 2 + 2); c.width = c.height = n; const x = c.getContext('2d'), m = n / 2, g = x.createRadialGradient(m - r * .3, m - r * .35, 0, m, m, r); g.addColorStop(0, '#fffdf6'); g.addColorStop(.35, tone[0]); g.addColorStop(.75, tone[1]); g.addColorStop(1, '#2b1a10'); x.fillStyle = g; x.beginPath(); x.arc(m, m, r, 0, 7); x.fill(); x.strokeStyle = '#fff9'; x.lineWidth = r * .1; for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3 + .3; x.beginPath(); x.moveTo(m + Math.cos(t) * r * .38, m + Math.sin(t) * r * .38); x.lineTo(m + Math.cos(t) * r * .9, m + Math.sin(t) * r * .9); x.stroke(); } x.fillStyle = '#fffc'; x.beginPath(); x.arc(m - r * .15, m - r * .18, r * .3, 0, 7); x.fill(); return c; }
function star(x, cx, cy, r) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, '#fff'); g.addColorStop(.12, '#ffe6b4cc'); g.addColorStop(.4, '#ffc97022'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = '#fff4dc'; for (const [a, b] of [[r, r * .045], [r * .045, r]]) { x.beginPath(); x.ellipse(cx, cy, a, b, 0, 0, 7); x.fill(); } }
let cw = 0;
async function drawCover() {
  const cv = $('#cover'); if (cv.hidden || cv.clientWidth === cw) return; const w0 = cw = cv.clientWidth; seed = 11;
  const dpr = Math.min(2, devicePixelRatio || 1), g = $('#glit'), H = cv.clientHeight; g.width = w0 * dpr; g.height = H * dpr; let x = g.getContext('2d'); x.scale(dpr, dpr);
  for (let i = 0, n = Math.min(9000, w0 * H / 110); i < n; i++) { const a = rnd() ** 3; x.fillStyle = rnd() > .3 ? `rgba(255,240,222,${.12 + a * .8})` : `rgba(226,176,104,${.2 + a * .8})`; const r = .35 + a * 1.2; x.fillRect(rnd() * w0, rnd() * H, r, r); }
  for (let i = 0; i < 16; i++) star(x, rnd() * w0, rnd() * H, 3 + rnd() * 7);
  try { await Promise.race([document.fonts.load('800 80px Cinzel', 'BEAUTY MAX'), new Promise(r => setTimeout(r, 2500))]); } catch {}
  const c = $('#mast canvas'), w = c.parentElement.clientWidth, L = w < 700 ? ['BEAUTY', 'MAX'] : ['BEAUTY MAX'], M = document.createElement('canvas'), mx = M.getContext('2d', { willReadFrequently: true }); mx.font = '800 100px Cinzel,Georgia,serif';
  const fs = Math.min(230, (w - 24) / Math.max(...L.map(t => mx.measureText(t).width)) * 100), lh = fs * .88, h = Math.ceil(lh * L.length + fs * .16);
  c.width = w * dpr; c.height = h * dpr; c.style.height = h + 'px'; M.width = w; M.height = h; mx.font = `800 ${fs}px Cinzel,Georgia,serif`; mx.textAlign = 'center'; mx.textBaseline = 'alphabetic'; mx.lineWidth = fs * .014; L.forEach((t, i) => { mx.fillText(t, w / 2, fs * .82 + i * lh); mx.strokeText(t, w / 2, fs * .82 + i * lh); });
  const dat = mx.getImageData(0, 0, w, h).data, pitch = Math.max(2.7, Math.min(6.4, fs / 27)), R = pitch * .56 * dpr, st = [['#f3dfc2', '#a37a4e'], ['#e4c497', '#7d5a37'], ['#fffaf0', '#c0a07a']].map(t => stone(R, t)), pts = []; x = c.getContext('2d');
  x.globalAlpha = .9; x.drawImage(M, 0, 0, w * dpr, h * dpr); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#4a2f1c'; x.fillRect(0, 0, w * dpr, h * dpr); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  for (let j = 0, k = 0; j < h; j += pitch * .87, k++) for (let i = k % 2 ? pitch / 2 : 0; i < w; i += pitch) if (dat[((j | 0) * w + (i | 0)) * 4 + 3] > 110) { x.drawImage(st[rnd() * 3 | 0], i * dpr - R, j * dpr - R); pts.push([i, j]); }
  for (let i = 0; i < 26 && pts.length; i++) { const p = pts[rnd() * pts.length | 0]; star(x, p[0] * dpr, p[1] * dpr, (fs * (.05 + rnd() * .12)) * dpr); }
  $$('.tw').forEach(e => e.remove()); for (let i = 0; i < 7 && pts.length; i++) { const p = pts[rnd() * pts.length | 0], s = document.createElement('i'); s.className = 'tw'; s.style.cssText = `left:${p[0] - 23}px;top:${p[1] - 23}px;animation-delay:${-rnd() * 3.4}s`; $('#mast').append(s); }
  $('#mast').style.position = 'relative';
}
function lips() {
  seed = 5; let u = '', l = '', g = '';
  for (let i = 0; i < 26; i++) { const x = 90 + i * 18 + rnd() * 10, o = (x - 320) / 230; u += `<path d="M${x} 206q${-8 * o} -40 ${-o * 34} ${-70 - rnd() * 34}" opacity="${(.3 + rnd() * .6).toFixed(2)}"/>`; l += `<path d="M${x} ${238 + (1 - o * o) * 34}q${10 * o} 40 ${-o * 44} ${70 + rnd() * 44}" opacity="${(.3 + rnd() * .6).toFixed(2)}"/>`; }
  for (let i = 0; i < 620; i++) { const a = rnd() * 7, q = Math.sqrt(rnd()) * (rnd() > .3 ? 1 : 1.5), x = 330 + Math.cos(a) * 120 * q, y = 334 + Math.sin(a) * 38 * q; g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.7 + rnd() * 1.9).toFixed(1)}" fill="${['#f6d79a', '#c98f3f', '#fff6dc', '#8d5a22'][rnd() * 4 | 0]}"/>`; }
  $('#cru').innerHTML = u; $('#crl').innerHTML = l; $('#glt').innerHTML = g;
  $('#gem').innerHTML = '<g transform="translate(309 218) scale(1.25)"><path d="M0-9 7-3 4 8H-4L-7-3Z" fill="#e0a743" stroke="#7d4a12" stroke-width="1.500"/><path d="M0-9V8M-7-3H7M0-9-3-3l3 11M0-9l3 6-3 11" stroke="#fff" stroke-width=".8" fill="none"/><path d="M0-24 1.600-1.600 24 0 1.600 1.600 0 24-1.600 1.600-24 0-1.600-1.600Z" fill="#fff8e6"/></g>';
}

/* ---------- what falls: snow, petals, sparkles, leaves ---------- */
const fx = $('#fx'), fc = fx.getContext('2d'); let parts = [], spr = [], fse = '', raf = 0, lastF = 0, fw = 0, fh = 0;
const sprite = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); f(x, n / 2); return c; };
const SP = {
  winter: () => [sprite(24, (x, r) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#ffffffaa'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); }), sprite(52, (x, r) => { x.strokeStyle = '#d5e8f3'; x.lineWidth = 2.4; x.lineCap = 'round'; for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r + 3); x.moveTo(0, -r * .55); x.lineTo(6, -r * .8); x.moveTo(0, -r * .55); x.lineTo(-6, -r * .8); x.stroke(); } })],
  spring: () => ['#f9c6d3', '#f3a6bb', '#fde3e6'].map(c => sprite(44, (x, r) => { const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, c); g.addColorStop(1, '#e58ba4'); x.fillStyle = g; x.beginPath(); x.moveTo(0, r - 3); x.bezierCurveTo(-r, r * .2, -r * .8, -r, -3, -r + 5); x.lineTo(0, -r + 11); x.lineTo(3, -r + 5); x.bezierCurveTo(r * .8, -r, r, r * .2, 0, r - 3); x.fill(); })),
  summer: () => ['#ffe2a0', '#ffc58f'].map(c => sprite(48, (x, r) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .1 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); })),
  fall: () => [['#c9793a', '#8a3f1c'], ['#8e1f28', '#560d16'], ['#dd9a4e', '#a85a24']].map(([a, b]) => sprite(56, (x, r) => { const g = x.createLinearGradient(-r, -r, r, r); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); [[0, -26], [5, -15], [12, -19], [11, -9], [24, -8], [17, 1], [21, 7], [7, 10], [2, 14], [-2, 14], [-7, 10], [-21, 7], [-17, 1], [-24, -8], [-11, -9], [-12, -19], [-5, -15]].forEach(p => x.lineTo(...p)); x.fill(); x.strokeStyle = b; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -14); x.lineTo(0, 26); x.stroke(); }))
};
const mkP = (top) => { const z = .35 + Math.random() * .65; return { x: Math.random() * fw, y: top ? -40 : Math.random() * fh, z, s: Math.random() * spr.length | 0, a: Math.random() * 7, v: (Math.random() - .5) * 1.4, w: Math.random() * 7 }; };
function fxSync() {
  const on = set().fx && !$('#app').hidden, se = document.body.dataset.season; $('#sun').style.display = on ? '' : 'none'; if (!on) { cancelAnimationFrame(raf); raf = 0; fc.clearRect(0, 0, fx.width, fx.height); fse = ''; return; }
  if (innerWidth !== fw || innerHeight !== fh) { fw = innerWidth; fh = innerHeight; fx.width = fw; fx.height = fh; fse = ''; }
  if (fse !== se) { fse = se; spr = SP[se](); parts = [...Array(Math.min(46, Math.round(fw / 26) + 10))].map(() => mkP()); }
  if (still.matches) paint(0); else if (!raf) raf = requestAnimationFrame(loop);
}
function loop(t) { raf = requestAnimationFrame(loop); if (document.hidden || t - lastF < 32) return; paint(Math.min(.06, (t - lastF) / 1000)); lastF = t; }
function paint(dt) {
  fc.clearRect(0, 0, fw, fh);
  for (const p of parts) {
    const sum = fse === 'summer', win = fse === 'winter'; p.w += dt * (sum ? 1.4 : .9);
    if (!sum) { p.y += dt * (win ? 42 : 34) * p.z * (fse === 'fall' ? 1.3 : 1); p.x += Math.sin(p.w) * dt * 26 * p.z; p.a += p.v * dt; if (p.y > fh + 40) Object.assign(p, mkP(true)); }
    const im = spr[win ? (p.z > .82 ? 1 : 0) : p.s], k = p.z * (win && p.z <= .82 ? .55 : sum ? .5 + .5 * Math.sin(p.w) : .72); if (k <= 0) { if (sum) { p.x = Math.random() * fw; p.y = Math.random() * fh; } continue; }
    fc.globalAlpha = sum ? k : .22 + p.z * .42; fc.setTransform(k, 0, 0, k, p.x, p.y); fc.rotate(p.a); if (!sum && !win) fc.scale(1, .45 + .55 * Math.abs(Math.cos(p.w))); fc.drawImage(im, -im.width / 2, -im.height / 2);
  }
  fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalAlpha = 1;
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { drawCover(); fxSync(); }, 120); });

/* ---------- boot ---------- */
function start(h) {
  const t = nowFrom(); sel = h.sel || t; ym = h.ym || t.slice(0, 7); qv = h.qv || ''; leopard(); lips();
  const v = h.view || location.hash.slice(1), ok = V[v] && v !== 'day'; if (ok || !set().cover) go(ok ? v : 'today'); else drawCover();
  if (h.day && view === 'calendar') { dayOpen = true; render(); }
  if (h.ed) { const { c, vals } = h.ed; if (c.it) c.it = find(c.d, c.it); if (c.rule) c.rule = rules().find(r => r.id === c.rule); openEd({ d: c.d, seed: c.seed, ...(c.it && { it: c.it }), ...(c.rule && { rule: c.rule }) }, vals); }
  drawT(); connect(); beat(); if (PWA) navigator.storage?.persist?.(); setInterval(beat, 20000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { beat(); if (T) { drawT(); if (T && !T.rang) wake(true); } } });
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ view: $('#app').hidden ? '' : view, ym, sel, qv, day: dayOpen, ed: $('#ed').open ? { c: { d: ctx.d, seed: ctx.seed, it: ctx.it?.id, rule: ctx.rule?.id }, vals: Object.fromEntries($$('#edf input,#edf select,#edf textarea').map(e => [e.id, /checkbox|radio/.test(e.type) ? e.checked : e.value])) } : null }));
if (hot?.ready) hot.ready(d => start(d || {})); else start(hot?.data || {});
window.__bm = { parse, items, ics, stat, S: () => S, season };
}
