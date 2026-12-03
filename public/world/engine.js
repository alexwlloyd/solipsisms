/* The Agora engine: isometric rooms, movement, puzzles, and multiplayer over Firebase Realtime Database.
   Content (rooms, puzzles, characters) lives in content.js; this file should rarely need changing.

   Database layout (rules in the repo's database.rules.json), all under agora/{session}/:
     rooms/{room}/players/{uid}  {n name, x, y destination tile, k look, t team}  removed on disconnect
     rooms/{room}/chat/{push}    {u uid, n name, m text, ts}                       last 30 are shown
     online/{uid}                {n, r room, k, t}                                 removed on disconnect
     teams/{teamId}              {name, w wing, start, end, best, hints, pen, miss, solved{}, notes{}, hinted{}}
     mod/                        announce{m,ts}, cleared{room:ts}, kicked{uid:true} (leader only)
     modauth/{uid}               the leader key; the rules compare it with secret/leaderKey
   Players sign in anonymously (invisible: no account, no password). Each client only listens to its own
   room, the online list, the teams and mod, so traffic grows with room size, not with the whole club.
   Positions are written once per click (the destination); every client walks the avatar there itself. */
import { LOOKS, START, WINGS, ROOMS } from './content.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
const FB = { apiKey: 'AIzaSyB5uYvuoebpDncKQ07gFfKaG8GBHKQ7Kf8', authDomain: 'mvateacher.firebaseapp.com', databaseURL: 'https://mvateacher-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'mvateacher', storageBucket: 'mvateacher.firebasestorage.app', messagingSenderId: '370175866071', appId: '1:370175866071:web:6b5d765e294a12478cec92' };

const TW = 64, TH = 32, WH = 118, INK = '#1d1410';
const $ = id => document.getElementById(id);
const cv = $('cv');
let ctx = cv.getContext('2d');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const fmt = s => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), ms))]);

/* ---------- player looks: k = "robe.skin.hair.extra" ---------- */
const ROBES = ['#2bb3a3', '#b3312a', '#2d5fa8', '#e7b041', '#5d8a3a', '#8e3b6e', '#d9733b', '#f1ece0', '#6a5acd', '#3a332d'];
const SKINS = ['#f0c9a5', '#e0a77a', '#c98c5f', '#a86e46', '#8d5a3b', '#6b4530'];
const HAIRS = ['#1d1410', '#3a2616', '#6b4a2a', '#a0522d', '#e0c070', '#d9d4c7', '#b3312a'];
const EXTRAS = ['None', 'Beard', 'Laurel', 'Beard + laurel', 'Tonsure', 'Helmet'];
const lookCache = new Map();
function lookOf(k) {
  k = String(k || '0.0.0.0').slice(0, 15);
  if (lookCache.has(k)) return lookCache.get(k);
  const [r, s, h, e] = k.split('.').map(n => Math.abs(parseInt(n, 10)) || 0);
  const robe = ROBES[r % ROBES.length], hair = HAIRS[h % HAIRS.length], x = e % EXTRAS.length;
  const L = { skin: SKINS[s % SKINS.length], hair, robe, trim: robe === '#f1ece0' ? '#2d5fa8' : '#f3e2bf' };
  if (x === 1 || x === 3) L.beard = hair;
  if (x === 2 || x === 3) L.laurel = 1;
  if (x === 4) L.tonsure = 1;
  if (x === 5) L.helmet = 1;
  lookCache.set(k, L);
  return L;
}

/* ---------- content prep ---------- */
for (const [id, r] of Object.entries(ROOMS)) {
  r.id = id;
  r.block = new Set();
  r.objects.forEach(o => { for (let i = 0; i < (o.fw || 1); i++) for (let j = 0; j < (o.fh || 1); j++) r.block.add((o.x + i) + ',' + (o.y + j)); });
  r.objects.concat(r.doors).forEach(o => {
    const p = o.p; if (!p || p.type !== 'choice') return;
    const idx = p.opts.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    p.order = idx;
  });
  r.doors.forEach(d => { if (d.to && d.to !== 'trap' && d.to !== 'win' && !ROOMS[d.to]) console.warn('agora: door', id + '/' + d.id, 'leads to unknown room', d.to); });
}

/* ---------- state ---------- */
const MEKEY = 'agora-me-v1', SEENKEY = 'agora-seen-v1', SOLOKEY = 'agora-solo-teams-v1';
const ME = Object.assign({ name: '', k: '0.2.1.0', code: '', tid: '', team: '', rid: START }, load(MEKEY) || {});
const SEEN = new Set(load(SEENKEY) || []);
const saveMe = () => store(MEKEY, ME);
let TEAMS = {}, ONLINE = {}, MOD = {}, MSGS = [];
let RID = START;
const room = () => ROOMS[RID];
const inWing = () => !!room().wing;
const team = () => (ME.tid && TEAMS[ME.tid]) || null;
const blankTeam = () => ({ name: '', w: '', solved: {}, notes: {}, hinted: {}, hints: 0, pen: 0, miss: 0, start: 0, end: 0, best: 0 });
const normTeam = t => { const o = Object.assign(blankTeam(), t || {}); ['solved', 'notes', 'hinted'].forEach(k => { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; }); return o; };
const saveSolo = () => { if (!NET.on) store(SOLOKEY, TEAMS); };
const others = new Map();

const solved = id => inWing() ? !!(team() && team().solved[id]) : SEEN.has(id);
const needsMet = o => !o.needs || o.needs.every(solved);
const doorOpen = d => d.to !== null && d.to !== undefined && needsMet(d) && (!d.p || solved(d.id));
const doorTile = d => d.wall === 'L' ? [0, d.at] : [d.at, 0];
const doorstep = d => d.wall === 'L' ? [1, d.at] : [d.at, 1];
const interactive = o => !!o.p;
const teamTime = t => t && t.start ? ((t.end || now()) - t.start) / 1000 + (t.pen || 0) : 0;

/* ---------- network ---------- */
const NET = { on: false, f: null, db: null, uid: '', code: '', sess: [], roomSubs: [], meRef: null, meRoom: null, skew: 0, lastPush: 0, pushT: 0, leader: false, lastSay: 0, annSeen: 0, endSeen: {}, warned: false };
const now = () => Date.now() + NET.skew;
const r = path => NET.f.ref(NET.db, 'agora/' + NET.code + '/' + path);
function setStatus(t, ok) { const s = $('hNet'); s.textContent = t; s.style.color = ok ? '#7fe0a0' : '#e9b3a8'; }
function netFail(e) {
  console.warn('agora net', e);
  if (!NET.on || NET.warned) return;
  NET.warned = true; setStatus('error', false);
  toast('Something went wrong talking to the other players. If things stop updating, reload the page.', 4200);
}
async function netAuth() {
  if (NET.f) return true;
  try {
    const [A, Au, D] = await withTimeout(Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-database.js')]), 10000);
    const app = A.getApps().length ? A.getApp() : A.initializeApp(FB);
    const auth = Au.getAuth(app);
    // per-tab identity: two tabs are two players, and a reload keeps the same one
    await Au.setPersistence(auth, Au.browserSessionPersistence).catch(() => {});
    const cred = await withTimeout(Au.signInAnonymously(auth), 10000);
    NET.uid = cred.user.uid; NET.f = D; NET.db = D.getDatabase(app);
    D.onValue(D.ref(NET.db, '.info/serverTimeOffset'), s => { NET.skew = s.val() || 0; });
    D.onValue(D.ref(NET.db, '.info/connected'), s => {
      if (!NET.on) return;
      const c = !!s.val();
      setStatus(c ? 'online' : 'reconnecting', c);
      if (c) presence(); // the server may have run our onDisconnect while we were away
    });
    return true;
  } catch (e) { console.warn('agora: playing solo', e); return false; }
}
async function netSession(code) {
  netStop();
  NET.code = code;
  const { get, onValue } = NET.f;
  const [kicked, teams] = await withTimeout(Promise.all([get(r('mod/kicked/' + NET.uid)), get(r('teams'))]), 9000);
  if (kicked.val()) throw new Error('kicked');
  TEAMS = {}; for (const [id, t] of Object.entries(teams.val() || {})) TEAMS[id] = normTeam(t);
  NET.on = true; NET.warned = false; setStatus('online', true);
  NET.leader = sessionStorage.getItem('agora-leader') === code;
  NET.sess.push(onValue(r('online'), s => { ONLINE = s.val() || {}; renderOnline(); }, netFail));
  NET.sess.push(onValue(r('teams'), s => {
    TEAMS = {}; for (const [id, t] of Object.entries(s.val() || {})) TEAMS[id] = normTeam(t);
    afterTeam();
  }, netFail));
  NET.sess.push(onValue(r('mod'), s => onMod(s.val() || {}), netFail));
}
function netStop() {
  NET.roomSubs.forEach(u => u()); NET.sess.forEach(u => u()); NET.roomSubs = []; NET.sess = [];
  if (NET.on && NET.f) {
    const { onDisconnect, remove } = NET.f;
    [NET.meRef, r('online/' + NET.uid)].forEach(x => { if (x) { onDisconnect(x).cancel().catch(() => {}); remove(x).catch(() => {}); } });
  }
  clearTimeout(NET.pushT); NET.pushT = 0;
  NET.meRef = null; NET.meRoom = null; NET.on = false; others.clear(); MSGS = []; ONLINE = {}; MOD = {};
}
function presence() {
  if (!NET.on) return;
  const { set, remove, onDisconnect } = NET.f;
  if (NET.meRef && NET.meRoom !== RID) { onDisconnect(NET.meRef).cancel().catch(() => {}); remove(NET.meRef).catch(() => {}); }
  NET.meRef = r('rooms/' + RID + '/players/' + NET.uid); NET.meRoom = RID;
  onDisconnect(NET.meRef).remove().catch(netFail);
  writeMe();
  const o = r('online/' + NET.uid);
  onDisconnect(o).remove().catch(netFail);
  set(o, { n: ME.name, r: RID, k: ME.k, t: ME.tid || '' }).catch(netFail);
}
function writeMe() {
  if (!NET.on || !NET.meRef) return;
  NET.lastPush = Date.now();
  NET.f.set(NET.meRef, { n: ME.name, x: P.gx, y: P.gy, k: ME.k, t: ME.tid || '' }).catch(netFail);
}
function pushPos(x, y) {
  P.gx = x; P.gy = y;
  if (!NET.on) return;
  const wait = 250 - (Date.now() - NET.lastPush);
  if (wait <= 0) writeMe(); else if (!NET.pushT) NET.pushT = setTimeout(() => { NET.pushT = 0; writeMe(); }, wait);
}
function watchRoom() {
  NET.roomSubs.forEach(u => u()); NET.roomSubs = []; others.clear(); MSGS = [];
  hereCount(); renderChat();
  if (!NET.on) return;
  const { onChildAdded, onChildChanged, onChildRemoved, query, limitToLast } = NET.f;
  const rid = RID, pr = r('rooms/' + rid + '/players');
  const up = s => {
    if (s.key === NET.uid || RID !== rid) return;
    const d = s.val(), rm = room();
    if (!d || typeof d.n !== 'string' || !Number.isInteger(d.x) || !Number.isInteger(d.y) || d.x < 0 || d.y < 0 || d.x >= rm.w || d.y >= rm.h) return;
    let a = others.get(s.key);
    if (!a) { a = { id: s.key, x: d.x, y: d.y, tx: d.x, ty: d.y, gx: d.x, gy: d.y, path: [], face: 1, back: false, ph: 0 }; others.set(s.key, a); }
    a.name = d.n.slice(0, 16); a.look = lookOf(d.k); a.tid = typeof d.t === 'string' ? d.t : '';
    if (d.x !== a.gx || d.y !== a.gy) {
      a.gx = d.x; a.gy = d.y;
      const p = bfs(a.tx, a.ty, [[d.x, d.y]]);
      if (p) a.path = p; else { a.x = a.tx = d.x; a.y = a.ty = d.y; a.path = []; }
    }
    hereCount();
  };
  NET.roomSubs.push(
    onChildAdded(pr, up, netFail), onChildChanged(pr, up, netFail),
    onChildRemoved(pr, s => { others.delete(s.key); hereCount(); }, netFail),
    onChildAdded(query(r('rooms/' + rid + '/chat'), limitToLast(30)), s => {
      if (RID !== rid) return;
      const m = s.val(); if (!m || typeof m.m !== 'string') return;
      MSGS.push({ u: String(m.u), n: String(m.n || '?').slice(0, 16), m: m.m.slice(0, 120), ts: Number(m.ts) || 0 });
      if (MSGS.length > 30) MSGS.shift();
      renderChat();
    }, netFail));
  presence();
}
function onMod(m) {
  MOD = m;
  if (m.kicked && m.kicked[NET.uid]) { kickedOut(); return; }
  const a = m.announce;
  if (a && typeof a.m === 'string' && a.ts > NET.annSeen) {
    if (now() - a.ts < 120000) showAnn(a.m.slice(0, 200));
    NET.annSeen = a.ts;
  }
  renderChat();
  if (!$('dlg').hidden && $('dlg').dataset.kind === 'lead') leaderDialog();
}
function hereCount() { $('hHere').textContent = String(others.size + 1); }

/* ---------- teams ---------- */
function afterTeam() {
  const t = team();
  if (ME.tid && !t && NET.on) { ME.tid = ''; ME.team = ''; saveMe(); } // team gone (new session code)
  $('hTeam').textContent = t ? t.name : '-';
  $('bTeam').textContent = t ? 'Change team' : 'Pick a team';
  renderTeams(); renderList();
  if (t && t.end && !NET.endSeen[ME.tid]) {
    NET.endSeen[ME.tid] = 1;
    if (inWing() && $('win').hidden) showWin();
  }
  if (inWing() && !t) { toast('You need a team for this room. Back to the Agora.'); toHub(); }
}
/* Apply a change to my team locally at once, then send the same change to the database. */
function tAct(local, remote) {
  const t = team(); if (!t) return;
  local(t); afterTeam();
  if (NET.on) NET.f.update(r('teams/' + ME.tid), remote(NET.f)).catch(netFail); else saveSolo();
}
function tMax(key, val) {
  const t = team(); if (!t) return;
  if (key === 'best' && (t.best || 0) >= val) return;
  if (key === 'end' && t.end) return;
  t[key] = val; afterTeam();
  if (NET.on) NET.f.runTransaction(r('teams/' + ME.tid + '/' + key), c => key === 'end' ? (c || val) : Math.max(c || 0, val)).catch(netFail); else saveSolo();
}
async function joinTeam(name, wing) {
  name = name.trim().slice(0, 24);
  const tid = slug(name) || ('team-' + hash(name));
  const fresh = { name, w: wing || '', start: now(), end: 0, best: 0, hints: 0, pen: 0, miss: 0 };
  if (NET.on) {
    try { await withTimeout(NET.f.runTransaction(r('teams/' + tid), c => c ? undefined : fresh), 8000); } catch (e) { netFail(e); }
  }
  if (!TEAMS[tid]) TEAMS[tid] = normTeam(fresh);
  ME.tid = tid; ME.team = TEAMS[tid].name || name; saveMe(); saveSolo();
  NET.endSeen[tid] = TEAMS[tid].end ? 1 : 0;
  presence(); afterTeam();
}
function teamDialog(wing, then) {
  const body = openDlg('Pick your team', 'team');
  body.append(el('p', null, 'An escape room is played in teams. Everyone on a team shares its progress and its clock, so stick together and talk it through.'));
  body.append(el('p', null, 'Teammates must type <b>exactly the same team name</b>. To join a team that already exists, pick it from the list.'));
  const inp = el('input', 'code fld'); inp.maxLength = 24; inp.setAttribute('aria-label', 'Team name'); inp.placeholder = 'The Stoics'; inp.value = ME.team || '';
  const dl = el('datalist'); dl.id = 'teamOpts'; Object.values(TEAMS).forEach(t => { const o = el('option'); o.value = t.name; dl.append(o); }); inp.setAttribute('list', 'teamOpts');
  const fb = el('p', 'hint'), row = el('div', 'row'), b = el('button', 'btn sea', 'Join team'); b.type = 'button';
  const go = async () => {
    const v = inp.value.trim(); if (!v) { fb.textContent = 'Type a team name first.'; return; }
    b.disabled = true; await joinTeam(v, wing); closeDlg(); then && then();
  };
  b.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  row.append(inp, b); body.append(dl, row, fb);
  const list = Object.values(TEAMS);
  if (list.length) { const p = el('p', 'hint'); p.textContent = 'Teams so far: ' + list.map(t => t.name).join(', '); body.append(p); }
  setTimeout(() => inp.focus(), 30);
}

/* ---------- geometry ---------- */
const iso = (a, b) => [(a - b) * TW / 2, (a + b) * TH / 2];
const pt = (a, b, z) => { const q = iso(a, b); return [q[0], q[1] - z]; };
let view = { s: 1, ox: 0, oy: 0, d: 1 };
function fit() {
  const rm = room(), d = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  const x0 = -rm.h * TW / 2 - 20, x1 = rm.w * TW / 2 + 20, y0 = -WH - 40, y1 = (rm.w + rm.h) * TH / 2 + 24;
  const s = Math.min(cv.width / (x1 - x0), cv.height / (y1 - y0)) * 0.96;
  view = { s, d, ox: (cv.width - (x1 - x0) * s) / 2 - x0 * s, oy: (cv.height - (y1 - y0) * s) / 2 - y0 * s };
}
const toWorld = e => { const b = cv.getBoundingClientRect(); return [((e.clientX - b.left) * view.d - view.ox) / view.s, ((e.clientY - b.top) * view.d - view.oy) / view.s]; };
const toTile = (wx, wy) => { const a = (wx / (TW / 2) + wy / (TH / 2)) / 2, b = (wy / (TH / 2) - wx / (TW / 2)) / 2; return [Math.floor(a), Math.floor(b)]; };

/* ---------- drawing helpers ---------- */
function Rf(x, y, w, h, f, s = INK) { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); if (s) { ctx.strokeStyle = s; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h); } }
function Pf(pts, f, s = INK, lw = 1.5) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } }
function Ef(x, y, rx, ry, f, s = INK) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.strokeStyle = s; ctx.lineWidth = 1.5; ctx.stroke(); } }
function Ln(a, b, c, w = 1.5) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
function prism(ax, ay, bx, by, z, h, top, left, right) {
  Pf([pt(ax, by, z), pt(bx, by, z), pt(bx, by, z + h), pt(ax, by, z + h)], left);
  Pf([pt(bx, ay, z), pt(bx, by, z), pt(bx, by, z + h), pt(bx, ay, z + h)], right);
  Pf([pt(ax, ay, z + h), pt(bx, ay, z + h), pt(bx, by, z + h), pt(ax, by, z + h)], top);
}
function person(cx, cy, K, ph, face, back) {
  ctx.save(); ctx.translate(Math.round(cx), Math.round(cy));
  Ef(0, 0, 15, 6, 'rgba(0,0,0,.28)', null);
  ctx.scale(face, 1);
  const sw = Math.sin(ph) * 3.5, lift = Math.abs(Math.sin(ph)) * 1.5;
  Rf(-7, -16 - (sw > 0 ? 2 : 0), 5, 14, K.skin); Rf(2, -16 - (sw < 0 ? 2 : 0), 5, 14, K.skin);
  Rf(-8, -4 - (sw > 0 ? 2 : 0), 7, 3, '#4a2c18'); Rf(2, -4 - (sw < 0 ? 2 : 0), 7, 3, '#4a2c18');
  ctx.translate(0, -lift);
  if (K.spear) { Ln([16, -8], [16, -100], INK, 3); Pf([[12, -98], [20, -98], [16, -110]], '#d8d8d8'); }
  Rf(-15, -46 - sw, 5, 20, K.skin);
  Pf([[-11, -49], [11, -49], [14, -14], [-14, -14]], K.robe);
  Rf(-14, -18, 28, 4, K.trim);
  Pf([[-10, -48], [-5, -48], [11, -30], [11, -25]], K.trim);
  Rf(10, -46 + sw, 5, 20, K.skin);
  Rf(-8, -67, 16, 18, K.skin);
  if (back) { Rf(-9, -70, 18, 17, K.hair); }
  else { Rf(-9, -70, 18, 6, K.hair); Rf(-9, -66, 4, 9, K.hair); Rf(1, -61, 2, 3, INK, null); Rf(5, -61, 2, 3, INK, null); if (K.beard) Rf(-3, -56, 12, 8, K.beard); }
  if (K.tonsure) Ef(0, -70, 6, 2.5, K.skin, null);
  if (K.wig) { Rf(-12, -66, 5, 10, K.hair); Rf(7, -66, 5, 10, K.hair); }
  if (K.laurel) for (let i = -8; i <= 6; i += 4) Rf(i, -72, 3, 3, '#5d8a3a', null);
  if (K.helmet) { Rf(-10, -75, 20, 9, '#c9a23f'); Rf(-2, -84, 4, 10, '#b3312a'); }
  ctx.restore();
}
function chicken(cx, cy, t) {
  ctx.save(); ctx.translate(cx, cy); const b = RM ? 0 : Math.abs(Math.sin(t / 260)) * 2;
  Ef(0, 0, 12, 5, 'rgba(0,0,0,.28)', null); Ln([-3, -7], [-3, 0], '#d9921f', 2.5); Ln([3, -7], [3, 0], '#d9921f', 2.5);
  ctx.translate(0, -b);
  Pf([[-10, -18], [-20, -32], [-8, -24]], '#f4f1ea'); Ef(0, -16, 13, 10, '#f4f1ea'); Ef(9, -31, 6, 6, '#f4f1ea');
  Pf([[6, -37], [9, -42], [12, -37]], '#c8322b'); Pf([[14, -32], [20, -30], [14, -28]], '#e7b041'); Rf(10, -33, 2, 2, INK, null); Pf([[-7, -18], [4, -21], [0, -12]], '#e6e1d6');
  ctx.restore();
}
function bubble(x, y, kind, t) {
  y += RM ? 0 : Math.sin(t / 320) * 2.5;
  const c = kind === 'done' ? '#3f9b4f' : kind === 'lock' ? '#b9ad97' : kind === 'bonus' ? '#2bb3a3' : '#fffaf0';
  Pf([[x - 11, y - 22], [x + 11, y - 22], [x + 11, y - 4], [x + 3, y - 4], [x, y + 2], [x - 3, y - 4], [x - 11, y - 4]], c);
  if (kind === 'done') { Ln([x - 5, y - 13], [x - 1, y - 9], '#fff', 3); Ln([x - 1, y - 9], [x + 6, y - 17], '#fff', 3); }
  else { ctx.fillStyle = INK; ctx.font = '10px "Press Start 2P",monospace'; ctx.textAlign = 'center'; ctx.fillText(kind === 'lock' ? '…' : '?', x + 1, y - 8); }
}

/* ---------- scene ---------- */
let hover = null, hb = [];
function drawRoom(t) {
  const rm = room();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
  const wallQuad = (a, b, c, z0, z1, f, s = INK) => { const A = c === 'L' ? pt(0, a, 0) : pt(a, 0, 0), B = c === 'L' ? pt(0, b, 0) : pt(b, 0, 0); Pf([[A[0], A[1] - z0], [B[0], B[1] - z0], [B[0], B[1] - z1], [A[0], A[1] - z1]], f, s); };
  wallQuad(0, rm.h, 'L', 0, WH, rm.wl); wallQuad(0, rm.w, 'R', 0, WH, rm.wr);
  if (rm.clouds) {
    const drift = RM ? 0 : (t / 9000) % 1;
    for (let i = 0; i < 7; i++) {
      const side = i % 2, u = ((i * 0.29 + drift * (side ? 1 : -1)) % 1 + 1) % 1, z = 40 + ((i * 23) % 46);
      const q = side ? pt(u * rm.w, 0, z) : pt(0, u * rm.h, z);
      [[0, 0, 16], [-13, 4, 10], [13, 4, 11], [5, -6, 10]].forEach(c => Ef(q[0] + c[0], q[1] + c[1], c[2], c[2] * .62, 'rgba(255,255,255,.85)', null));
    }
  }
  wallQuad(0, rm.h, 'L', 0, 9, rm.base); wallQuad(0, rm.w, 'R', 0, 9, rm.base);
  wallQuad(0, rm.h, 'L', WH - 26, WH - 12, rm.trim); wallQuad(0, rm.w, 'R', WH - 26, WH - 12, rm.trim);
  for (let i = 0; i < rm.h * 3; i++) { const q = pt(0, (i + .5) / 3, WH - 19); Rf(q[0] - 2, q[1] - 2, 4, 4, rm.mark, null); }
  for (let i = 0; i < rm.w * 3; i++) { const q = pt((i + .5) / 3, 0, WH - 19); Rf(q[0] - 2, q[1] - 2, 4, 4, rm.mark, null); }
  if (rm.stars) { ctx.fillStyle = '#e7d9a8'; for (let i = 0; i < 40; i++) { const side = i % 2, u = ((i * 37) % 97) / 97, z = 20 + ((i * 53) % 61); const q = side ? pt(u * rm.w, 0, z) : pt(0, u * rm.h, z); ctx.fillRect(q[0], q[1], 2, 2); } }
  const tl = pt(0, 0, WH); Ln(pt(0, 0, 0), tl, INK, 2); Ln(pt(0, rm.h, 0), pt(0, rm.h, WH), INK, 2); Ln(pt(rm.w, 0, 0), pt(rm.w, 0, WH), INK, 2);
  Ln(pt(0, rm.h, WH), tl, '#fff3', 3); Ln(tl, pt(rm.w, 0, WH), '#fff3', 3);
  (rm.windows || []).forEach(w => {
    const seg = (u, z) => w.wall === 'L' ? pt(0, w.at + u, z) : pt(w.at + u, 0, z);
    Pf([seg(.2, 44), seg(.8, 44), seg(.8, 88), seg(.2, 88)], rm.stars ? '#1a1730' : '#253a5c');
    const m = seg(.5, 44), m2 = seg(.5, 88); Ln(m, m2, INK, 2); Ln(seg(.2, 66), seg(.8, 66), INK, 2);
    Ef(seg(.35, 76)[0], seg(.35, 76)[1], 2, 2, '#f4ecd0', null);
    if (w.broken) { const c = seg(.45, 60); Pf([[c[0] - 7, c[1] - 9], [c[0] + 5, c[1] - 12], [c[0] + 9, c[1] + 2], [c[0] - 2, c[1] + 9], [c[0] - 9, c[1] + 3]], '#0d1320'); Ln([c[0], c[1]], seg(.75, 82), '#cfe3f0', 1); Ln([c[0], c[1]], seg(.25, 50), '#cfe3f0', 1); }
  });
  for (let x = 0; x < rm.w; x++) for (let y = 0; y < rm.h; y++) Pf([pt(x, y, 0), pt(x + 1, y, 0), pt(x + 1, y + 1, 0), pt(x, y + 1, 0)], rm.floor[(x + y) % 2], 'rgba(0,0,0,.18)', 1);
  rm.doors.forEach(d => {
    const seg = (u, z) => d.wall === 'L' ? pt(0, d.at + u, z) : pt(d.at + u, 0, z);
    const open = doorOpen(d);
    Pf([seg(.12, 0), seg(.88, 0), seg(.88, 82), seg(.12, 82)], rm.trim);
    Pf([seg(.2, 0), seg(.8, 0), seg(.8, 74), seg(.2, 74)], open ? '#0e0906' : '#6e4325');
    if (open) { const [tx, ty] = doorTile(d); Pf([pt(tx, ty, 0), pt(tx + 1, ty, 0), pt(tx + 1, ty + 1, 0), pt(tx, ty + 1, 0)], 'rgba(255,214,120,.28)', null); }
    else { for (let u = .32; u < .8; u += .16) Ln(seg(u, 4), seg(u, 70), '#4a2c18', 1.5); const k = seg(.7, 38); Ef(k[0], k[1], 3, 3, '#e7b041'); }
    if (d.sign) {
      const c = seg(.5, 96); ctx.font = '7px "Press Start 2P",monospace'; ctx.textAlign = 'center';
      const w = ctx.measureText(d.sign).width + 10; Rf(c[0] - w / 2, c[1] - 9, w, 13, '#f3e2bf'); ctx.fillStyle = INK; ctx.fillText(d.sign, c[0], c[1] + 1);
    }
    d._hb = (() => { const a = seg(.12, 0), b = seg(.88, 82); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]) - 10, Math.max(a[0], b[0]), Math.max(a[1], b[1])]; })();
  });
  if (hover && !modal()) { const [x, y] = hover; if (x >= 0 && y >= 0 && x < rm.w && y < rm.h) Pf([pt(x, y, 0), pt(x + 1, y, 0), pt(x + 1, y + 1, 0), pt(x, y + 1, 0)], 'rgba(255,255,255,.12)', '#fff8', 2); }

  // sprites, back to front
  const list = rm.objects.map(o => ({ d: o.x + o.y + ((o.fw || 1) - 1 + (o.fh || 1) - 1) / 2, o }))
    .concat([{ d: P.x + P.y + .01, p: 1 }], [...others.values()].map(a => ({ d: a.x + a.y + .005, a })))
    .sort((a, b) => a.d - b.d);
  hb = []; const bubbles = [], tags = [], anchor = {};
  list.forEach(e => {
    if (e.p) { const [cx, cy] = iso(P.x + .5, P.y + .5); person(cx, cy, lookOf(ME.k), P.ph, P.face, P.back); tags.push([cx, cy - 78, ME.name, 1]); anchor[NET.uid || 'me'] = [cx, cy - 92]; return; }
    if (e.a) { const a = e.a, [cx, cy] = iso(a.x + .5, a.y + .5); person(cx, cy, a.look, a.ph, a.face, a.back); tags.push([cx, cy - 78, a.name, 0]); anchor[a.id] = [cx, cy - 92]; return; }
    const o = e.o, [cx, cy] = iso(o.x + (o.fw || 1) / 2, o.y + (o.fh || 1) / 2); let top = cy - 60;
    switch (o.type) {
      case 'npc': { const [px] = iso(P.x + .5, P.y + .5), K = LOOKS[o.look] || LOOKS.statue; person(cx, cy, K, 0, px >= cx ? 1 : -1, false); top = cy - (K.spear ? 112 : 86); break; }
      case 'statue': { prism(o.x + .14, o.y + .14, o.x + .86, o.y + .86, 0, 28, '#e6dfcf', '#cfc8b8', '#b5ad9c');
        const pl = pt(o.x + .5, o.y + .86, 12); Rf(pl[0] - 9, pl[1] - 4, 14, 7, '#c9a23f');
        person(cx, cy - 28, LOOKS[o.look] || LOOKS.statue, 0, 1, false); top = cy - 116; break; }
      case 'chicken': chicken(cx, cy, t); top = cy - 50; break;
      case 'tablet': prism(o.x + .15, o.y + .15, o.x + .85, o.y + .85, 0, 8, '#b5ad9c', '#9a9283', '#857e70');
        prism(o.x + .28, o.y + .45, o.x + .72, o.y + .6, 8, 52, '#d6cfbf', '#c7bfae', '#a9a191');
        for (let f = .25; f < .9; f += .15) Ln(pt(o.x + .33, o.y + .6, 8 + 52 * f), pt(o.x + .67, o.y + .6, 8 + 52 * f), '#6f6758', 1.5);
        top = cy - 72; break;
      case 'shelf': { const fx = o.face === 'x'; const ax = fx ? o.x + .25 : o.x + .04, ay = fx ? o.y + .04 : o.y + .25, bx = fx ? o.x + .75 : o.x + .96, by = fx ? o.y + .96 : o.y + .75;
        prism(ax, ay, bx, by, 0, 96, '#7a4e2e', '#5e3a20', '#4c2f19');
        const cols = ['#b3312a', '#2d5fa8', '#e7b041', '#5d8a3a', '#f1ece0', '#8e3b6e'];
        for (let s = 0; s < 4; s++) { const z = 8 + s * 22; for (let i = 0; i < 9; i++) { const u = .08 + i * .095; const a = fx ? pt(bx, ay + u * (by - ay), z) : pt(ax + u * (bx - ax), by, z); Ln(a, [a[0], a[1] - 15 - (i * 7 % 5)], cols[(i + s * 2 + o.x) % 6], 5); }
          Ln(fx ? pt(bx, ay, z - 2) : pt(ax, by, z - 2), pt(bx, by, z - 2), '#3a2414', 2); }
        top = cy - 118; break; }
      case 'desk': prism(o.x + .1, o.y + .2, o.x + .9, o.y + .8, 0, 26, '#9c6a3e', '#7a4e2e', '#5e3a20');
        { const l = pt(o.x + .3, o.y + .4, 26); Rf(l[0] - 2, l[1] - 18, 4, 18, '#c9a23f'); Ef(l[0], l[1] - 20, 9, 5, '#e7b041'); Ef(l[0], l[1] - 14, 16, 8, 'rgba(255,220,120,.18)', null);
          const m = pt(o.x + .62, o.y + .55, 26); Ef(m[0], m[1] - 3, 7, 4, '#cfe3f0'); Ln([m[0] + 6, m[1] - 1], [m[0] + 14, m[1] + 3], INK, 3);
          const pp = pt(o.x + .5, o.y + .7, 26); Pf([[pp[0] - 10, pp[1] - 2], [pp[0] + 2, pp[1] - 7], [pp[0] + 12, pp[1] - 2], [pp[0], pp[1] + 3]], '#f3e2bf'); }
        top = cy - 62; break;
      case 'plinth': prism(o.x + .22, o.y + .22, o.x + .78, o.y + .78, 0, 30, '#f1ece0', '#d9d2c3', '#bdb6a6');
        { const c = pt(o.x + .5, o.y + .5, 30);
          if (o.item === 'ball') { Ef(c[0], c[1] - 9, 9, 9, '#f4f1ea'); Pf([[c[0] - 3, c[1] - 12], [c[0] + 3, c[1] - 12], [c[0] + 4, c[1] - 7], [c[0], c[1] - 4], [c[0] - 4, c[1] - 7]], INK, null); ctx.fillStyle = '#cfe3f0'; [[-16, 4], [14, 2], [-8, 8], [10, 8]].forEach(q => ctx.fillRect(cx + q[0], cy + q[1], 4, 2)); }
          else { Pf([[c[0] - 14, c[1] - 2], [c[0], c[1] - 9], [c[0] + 14, c[1] - 2], [c[0], c[1] + 5]], '#8f2d2a'); Ln([c[0] - 8, c[1] - 1], [c[0] + 8, c[1] - 5], '#e6e6e6', 3); Ln([c[0] + 2, c[1] - 3], [c[0] + 8, c[1] + 1], INK, 3); } }
        top = cy - 66; break;
      case 'easel': Ln([cx - 12, cy - 2], [cx - 6, cy - 58], '#5e3a20', 3); Ln([cx + 12, cy - 2], [cx + 6, cy - 58], '#5e3a20', 3); Ln([cx, cy + 2], [cx, cy - 40], '#5e3a20', 3);
        Pf([[cx - 20, cy - 72], [cx + 20, cy - 72], [cx + 18, cy - 40], [cx - 18, cy - 40]], o.sign ? '#f1ece0' : '#7a3b2a');
        if (o.sign) { ctx.fillStyle = INK; ctx.font = '5px "Press Start 2P",monospace'; ctx.textAlign = 'center'; ctx.fillText('THIS', cx, cy - 62); ctx.fillText('SENTENCE', cx, cy - 54); ctx.fillText('IS FALSE', cx, cy - 46); }
        else { Rf(cx - 14, cy - 68, 28, 24, '#f3e2bf'); for (let i = 0; i < 4; i++) Ln([cx - 10, cy - 62 + i * 5], [cx + 10, cy - 62 + i * 5], '#9a8660', 1); }
        top = cy - 84; break;
      case 'column': case 'pole': { Ef(cx, cy - 2, 15, 7, '#d9d2c3'); ctx.fillStyle = o.type === 'pole' ? '#f4f1ea' : '#ece5d6'; ctx.fillRect(cx - 11, cy - 112, 22, 110);
        if (o.type === 'pole') { ctx.save(); ctx.beginPath(); ctx.rect(cx - 11, cy - 112, 22, 110); ctx.clip(); for (let i = -4; i < 12; i++) Pf([[cx - 11, cy - 112 + i * 16], [cx + 11, cy - 124 + i * 16], [cx + 11, cy - 116 + i * 16], [cx - 11, cy - 104 + i * 16]], '#c8322b', null); ctx.restore(); }
        else { for (let i = -6; i <= 6; i += 4) Ln([cx + i, cy - 108], [cx + i, cy - 4], '#c9c1b0', 1); }
        ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(cx + 4, cy - 112, 7, 110); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 11, cy - 112, 22, 110);
        Rf(cx - 16, cy - 120, 32, 8, o.type === 'pole' ? '#c9a23f' : '#e6dfcf'); break; }
      case 'amphora': { ctx.save(); ctx.translate(cx, cy); Ef(0, 0, 12, 5, 'rgba(0,0,0,.25)', null);
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-9, -38, 6, Math.PI * .5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(9, -38, 6, -Math.PI * .5, Math.PI * .5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-5, -46); ctx.bezierCurveTo(-6, -38, -17, -36, -15, -20); ctx.bezierCurveTo(-13, -8, -6, -3, -4, 0); ctx.lineTo(4, 0); ctx.bezierCurveTo(6, -3, 13, -8, 15, -20); ctx.bezierCurveTo(17, -36, 6, -38, 5, -46); ctx.closePath();
        ctx.fillStyle = '#c4612f'; ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = INK; ctx.fillRect(-20, -30, 40, 10); ctx.fillStyle = '#c4612f'; for (let i = -14; i < 14; i += 6) ctx.fillRect(i, -27, 3, 4); ctx.restore();
        Rf(-7, -50, 14, 4, INK, null); ctx.restore(); break; }
      case 'plant': prism(o.x + .32, o.y + .32, o.x + .68, o.y + .68, 0, 16, '#a84d22', '#c4612f', '#a84d22');
        { const c = pt(o.x + .5, o.y + .5, 16); Ln(c, [c[0], c[1] - 26], '#5e3a20', 3); [[0, -38, 11], [-9, -30, 8], [9, -31, 8], [-3, -46, 7], [6, -44, 6]].forEach(q => Ef(c[0] + q[0], c[1] + q[1], q[2], q[2] * .8, '#6f8f3a')); ctx.fillStyle = '#3d4a1f'; [[-4, -36], [5, -40], [-8, -29]].forEach(q => ctx.fillRect(c[0] + q[0], c[1] + q[1], 3, 3)); }
        break;
      case 'bench': prism(o.x + .12, o.y + .3, o.x + .88, o.y + .7, 0, 10, '#d9d2c3', '#bdb6a6', '#a69f90');
        prism(o.x + .08, o.y + .26, o.x + .92, o.y + .74, 10, 5, '#ece5d6', '#cfc8b8', '#b5ad9c'); break;
      case 'fountain': { const x0 = o.x + .12, y0 = o.y + .12, x1 = o.x + (o.fw || 1) - .12, y1 = o.y + (o.fh || 1) - .12;
        prism(x0, y0, x1, y1, 0, 18, '#e6dfcf', '#cfc8b8', '#b5ad9c');
        Pf([pt(x0 + .14, y0 + .14, 18), pt(x1 - .14, y0 + .14, 18), pt(x1 - .14, y1 - .14, 18), pt(x0 + .14, y1 - .14, 18)], '#5fa8c8', '#2f6f8a');
        const c = pt(o.x + (o.fw || 1) / 2, o.y + (o.fh || 1) / 2, 18);
        Rf(c[0] - 5, c[1] - 38, 10, 38, '#ece5d6'); Ef(c[0], c[1] - 40, 20, 7, '#d9d2c3'); Ef(c[0], c[1] - 41, 15, 4, '#7cc0dc', null);
        ctx.fillStyle = '#cfeaf5';
        for (let i = 0; i < 10; i++) { const ph = ((t / 900) + i / 10) % 1, side = i % 2 ? 1 : -1, ang = (i % 5) / 5;
          const dx = side * (8 + ph * (22 + ang * 10)), dy = -46 - Math.sin(ph * Math.PI) * 16 + ph * 26;
          ctx.fillRect(c[0] + dx - 1.5, c[1] + dy, 3, 3); }
        top = cy - 80; break; }
    }
    if (interactive(o)) {
      hb.push({ o, box: [cx - 26, top + 6, cx + 26, cy + 12], d: e.d });
      bubbles.push([cx, top, !needsMet(o) ? 'lock' : solved(o.id) ? 'done' : o.bonus ? 'bonus' : 'todo']);
    }
  });
  bubbles.forEach(b => bubble(b[0], b[1], b[2], t));
  ctx.font = '7px "Press Start 2P",monospace'; ctx.textAlign = 'center';
  tags.forEach(([x, y, name, mine]) => { const w = ctx.measureText(name).width + 8; ctx.fillStyle = mine ? 'rgba(231,176,65,.92)' : 'rgba(29,20,16,.78)'; ctx.fillRect(x - w / 2, y - 9, w, 12); ctx.fillStyle = mine ? INK : '#f3e2bf'; ctx.fillText(name, x, y); });
  // speech bubbles: each speaker's latest line, for 8 seconds
  const said = {}, tnow = now(), cut = clearedAt();
  MSGS.forEach(m => { if (m.ts > cut && tnow - m.ts < 8000 && anchor[m.u]) said[m.u] = m; });
  ctx.font = '15px "VT323",monospace';
  Object.values(said).forEach(m => {
    const [x, y] = anchor[m.u]; const words = m.m.split(/\s+/), lines = []; let cur = '';
    words.forEach(w => { if ((cur + ' ' + w).trim().length > 24) { if (cur) lines.push(cur); cur = w.slice(0, 24); } else cur = (cur + ' ' + w).trim(); }); if (cur) lines.push(cur);
    const ls = lines.slice(0, 3); if (lines.length > 3) ls[2] = ls[2].slice(0, 21) + '...';
    const w = Math.max(...ls.map(l => ctx.measureText(l).width)) + 14, h = ls.length * 14 + 8, top = y - h - 6;
    Pf([[x - w / 2, top], [x + w / 2, top], [x + w / 2, top + h], [x + 5, top + h], [x, top + h + 6], [x - 5, top + h], [x - w / 2, top + h]], '#fffaf0');
    ctx.fillStyle = INK; ls.forEach((l, i) => ctx.fillText(l, x, top + 15 + i * 14));
  });
}
const clearedAt = () => Number(MOD.cleared && MOD.cleared[RID]) || 0;

/* ---------- movement ---------- */
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const free = (x, y) => { const rm = room(); return x >= 0 && y >= 0 && x < rm.w && y < rm.h && !rm.block.has(x + ',' + y); };
function bfs(sx, sy, targets) {
  const k = (x, y) => x + ',' + y, T = new Set(targets.map(t => k(t[0], t[1]))), prev = {}, q = [[sx, sy]]; prev[k(sx, sy)] = null;
  while (q.length) {
    const [x, y] = q.shift();
    if (T.has(k(x, y))) { const out = []; let c = k(x, y); while (c !== null) { out.unshift(c.split(',').map(Number)); c = prev[c]; } return out.slice(1); }
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy, nk = k(nx, ny);
      if (nk in prev || !free(nx, ny)) continue;
      if (dx && dy && (!free(x + dx, y) || !free(x, y + dy))) continue;
      prev[nk] = k(x, y); q.push([nx, ny]);
    }
  }
  return null;
}
const P = { x: 0, y: 0, tx: 0, ty: 0, gx: 0, gy: 0, path: [], arrive: null, pending: null, face: 1, back: false, ph: 0, moving: false };
function go(goal) { if (P.moving) { P.pending = goal; return; } plan(goal); }
function plan(goal) {
  if (goal.tiles.some(t => t[0] === P.tx && t[1] === P.ty)) { goal.arrive && goal.arrive(); return; }
  const path = bfs(P.tx, P.ty, goal.tiles.filter(t => free(t[0], t[1])));
  if (!path) { toast('You can\'t get there from here.'); return; }
  P.path = path; P.arrive = goal.arrive; P.moving = true;
  if (path.length) { const e = path[path.length - 1]; pushPos(e[0], e[1]); }
}
function step(dt) {
  if (!P.moving) return;
  const n = P.path[0]; if (!n) { P.moving = false; return; }
  const dx = n[0] - P.x, dy = n[1] - P.y, dist = Math.hypot(dx, dy), sp = 3.6 * dt;
  const sx = dx - dy, sy = dx + dy; if (Math.abs(sx) > .01) P.face = sx > 0 ? 1 : -1; P.back = sy < -.01;
  P.ph += dt * 14;
  if (dist <= sp) {
    P.x = P.tx = n[0]; P.y = P.ty = n[1]; P.path.shift();
    if (P.pending) { const g = P.pending; P.pending = null; P.moving = false; P.path = []; plan(g); return; }
    if (!P.path.length) { P.moving = false; P.ph = 0; const a = P.arrive; P.arrive = null; a && a(); }
  } else { P.x += dx / dist * sp; P.y += dy / dist * sp; }
}
function stepOthers(dt) {
  others.forEach(a => {
    const n = a.path[0]; if (!n) { a.ph = 0; return; }
    const dx = n[0] - a.x, dy = n[1] - a.y, dist = Math.hypot(dx, dy), sp = 3.6 * dt, sx = dx - dy, sy = dx + dy;
    if (Math.abs(sx) > .01) a.face = sx > 0 ? 1 : -1; a.back = sy < -.01; a.ph += dt * 14;
    if (dist <= sp) { a.x = a.tx = n[0]; a.y = a.ty = n[1]; a.path.shift(); } else { a.x += dx / dist * sp; a.y += dy / dist * sp; }
  });
}
const adj = o => { const four = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [o.x + d[0], o.y + d[1]]).filter(t => free(t[0], t[1])); return four.length ? four : DIRS.map(d => [o.x + d[0], o.y + d[1]]).filter(t => free(t[0], t[1])); };
function faceTo(x, y) { const sx = (x - P.tx) - (y - P.ty), sy = (x - P.tx) + (y - P.ty); if (sx) P.face = sx > 0 ? 1 : -1; P.back = sy < 0; }
function useObj(o) { go({ tiles: adj(o), arrive: () => { faceTo(o.x, o.y); openObj(o); } }); }
function useDoor(d) { go({ tiles: [doorTile(d)], arrive: () => doorOpen(d) ? enter(d) : openObj(d) }); }
function arriveFloor(x, y) { const d = room().doors.find(d => { const t = doorTile(d); return t[0] === x && t[1] === y; }); if (d && doorOpen(d)) enter(d); }

/* ---------- rooms ---------- */
let cardT = 0;
function goRoom(id, at, card = true) {
  if (!ROOMS[id]) id = START;
  const target = ROOMS[id];
  if (target.wing && WINGS[target.wing] && WINGS[target.wing].team && !team()) id = START;
  RID = id;
  const rm = room();
  let [sx, sy] = at && free(at[0], at[1]) ? at : rm.spawn;
  Object.assign(P, { x: sx, y: sy, tx: sx, ty: sy, gx: sx, gy: sy, path: [], moving: false, pending: null, arrive: null, back: true, face: -1 });
  ME.rid = RID; saveMe();
  fit();
  $('rName').textContent = rm.name; $('rSub').textContent = rm.sub || '';
  const w = rm.wing && WINGS[rm.wing];
  $('hRoom').textContent = w ? (rm.order + 1) + '/' + w.rooms : rm.name.replace(/^The /, '');
  $('wingBox').hidden = !rm.wing;
  renderList(); watchRoom();
  if (card) {
    $('cardN').textContent = w ? w.name + ': room ' + (rm.order + 1) + ' of ' + w.rooms : 'Athens';
    $('cardT').textContent = rm.name; $('card').classList.add('show');
    clearTimeout(cardT); cardT = setTimeout(() => $('card').classList.remove('show'), 1800);
  }
}
function toHub() {
  const wing = room().wing;
  const d = ROOMS[START].doors.find(d => d.to && ROOMS[d.to] && ROOMS[d.to].wing === wing);
  goRoom(START, d ? (d.arrive || doorstep(d)) : null);
}
function enter(d) {
  const target = d.to && ROOMS[d.to];
  if (target && target.wing && WINGS[target.wing] && WINGS[target.wing].team && !team()) { teamDialog(target.wing, () => enter(d)); return; }
  if (d.to === 'trap') {
    penalty(60, 'Wrong door! You followed the guard\'s words instead of reasoning about them. +60 seconds for your team. Back to the middle of the room.', 4200);
    goRoom(RID, null, false); return;
  }
  if (d.to === 'win') { tMax('end', now()); NET.endSeen[ME.tid] = 1; showWin(); return; }
  if (!target) return;
  if (target.wing && !room().wing) {
    // entering a wing from the hub: rejoin the team where it got to
    const t = team(), best = Math.min(t ? t.best || 0 : 0, (WINGS[target.wing].rooms || 1) - 1);
    const far = Object.values(ROOMS).find(x => x.wing === target.wing && x.order === best);
    if (far && far !== target) { goRoom(far.id); toast('Your team has got as far as ' + far.name + '.'); return; }
    goRoom(d.to, d.arrive); return;
  }
  if (target.wing && typeof target.order === 'number') tMax('best', target.order);
  goRoom(d.to, d.arrive);
}

/* ---------- side panel ---------- */
function renderList() {
  const rm = room(), ul = $('objList'); ul.innerHTML = '';
  const row = (label, tag, cls, fn) => { const li = el('li'), b = el('button'); b.type = 'button'; const s = el('span'); s.textContent = label; const t = el('span', 'tag ' + cls); t.textContent = tag; b.append(s, t); b.onclick = fn; li.append(b); ul.append(li); };
  rm.objects.filter(interactive).forEach(o => row(o.title,
    !needsMet(o) ? 'later' : solved(o.id) ? (o.p.type === 'info' ? 'read' : 'done') : o.bonus ? 'bonus' : o.p.type === 'info' ? 'talk' : 'to do',
    !needsMet(o) ? 'lock' : solved(o.id) ? 'done' : o.bonus ? 'bonus' : 'todo', () => useObj(o)));
  rm.doors.forEach(d => row(d.title, doorOpen(d) ? 'open' : needsMet(d) && d.to ? 'lock' : 'locked', doorOpen(d) ? 'open' : needsMet(d) && d.to ? 'todo' : 'lock', () => useDoor(d)));
}
function renderTeams() {
  const ol = $('teamList'); ol.innerHTML = '';
  const list = Object.entries(TEAMS).map(([id, t]) => Object.assign({ id }, t));
  if (!list.length) { const li = el('li', 'empty'); li.textContent = 'No teams yet. You pick one at an escape-room door.'; ol.append(li); return; }
  list.sort((a, b) => (b.end ? 1 : 0) - (a.end ? 1 : 0) || (a.end && b.end ? teamTime(a) - teamTime(b) : 0) || (b.best || 0) - (a.best || 0) || Object.keys(b.solved).length - Object.keys(a.solved).length);
  list.slice(0, 12).forEach((t, i) => {
    const li = el('li'); if (t.id === ME.tid) li.className = 'me';
    const a = el('span'), b = el('span'), n = (WINGS[t.w] && WINGS[t.w].rooms) || '?';
    a.textContent = (i + 1) + '. ' + String(t.name || t.id).slice(0, 24);
    b.textContent = (t.end ? 'escaped ' : 'room ' + ((t.best || 0) + 1) + '/' + n + ' ') + fmt(teamTime(t));
    li.append(a, b); ol.append(li);
  });
}
function renderChat() {
  const ul = $('chatLog'); ul.innerHTML = '';
  const cut = clearedAt(), mine = MSGS.filter(m => m.ts > cut).slice(-12);
  if (!mine.length) { const li = el('li', 'empty'); li.textContent = NET.on ? 'Nobody has said anything in this room yet.' : 'Chat works when you\'re online.'; ul.append(li); return; }
  mine.forEach(m => { const li = el('li'), b = el('b'); b.textContent = m.n + ': '; li.append(b, document.createTextNode(m.m)); ul.append(li); });
}
function renderOnline() {
  const ul = $('onList'); ul.innerHTML = '';
  const people = Object.entries(ONLINE).filter(([, v]) => v && typeof v.n === 'string');
  $('hOnline').textContent = NET.on ? String(people.length) : '-';
  if (!people.length) { const li = el('li', 'empty'); li.textContent = NET.on ? 'Just you.' : 'You\'re exploring solo.'; ul.append(li); return; }
  const by = {};
  people.forEach(([uid, v]) => { const rid = ROOMS[v.r] ? v.r : '?'; (by[rid] = by[rid] || []).push(uid === NET.uid ? v.n + ' (you)' : v.n); });
  Object.entries(by).sort((a, b) => b[1].length - a[1].length).forEach(([rid, names]) => {
    const li = el('li'), s = el('span'), b = el('b');
    b.textContent = (ROOMS[rid] ? ROOMS[rid].name : 'Somewhere') + ' (' + names.length + '): ';
    s.append(b, document.createTextNode(names.slice(0, 20).join(', ') + (names.length > 20 ? '...' : '')));
    li.append(s); ul.append(li);
  });
}

/* ---------- dialogs ---------- */
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const modal = () => !$('dlg').hidden || !$('nb').hidden || !$('win').hidden || !$('intro').hidden;
function openDlg(title, kind) { $('dlg').hidden = false; $('dlg').dataset.kind = kind || ''; $('dName').textContent = title; const b = $('dBody'); b.innerHTML = ''; return b; }
function closeDlg() { $('dlg').hidden = true; $('dlg').dataset.kind = ''; renderList(); }
function markSolved(o) {
  if (solved(o.id)) return;
  if (inWing()) {
    const note = o.p.note;
    tAct(t => { t.solved[o.id] = true; if (note) t.notes[o.id] = note; }, () => { const u = { ['solved/' + o.id]: true }; if (note) u['notes/' + o.id] = note; return u; });
  } else { SEEN.add(o.id); store(SEENKEY, [...SEEN]); }
  renderList();
}
function penalty(sec, msg, ms) {
  if (inWing()) tAct(t => { t.pen += sec; t.miss++; }, f => ({ pen: f.increment(sec), miss: f.increment(1) }));
  toast(msg, ms);
}
function openObj(o) {
  const body = openDlg(o.title, 'obj');
  if (!needsMet(o)) { body.append(el('p', null, esc(o.locked || 'Not yet.'))); return; }
  const p = o.p;
  if (!p) { body.append(el('p', null, o.to === null ? esc(o.locked || 'Locked.') : 'It\'s open. Walk through.')); return; }
  body.append(el('div', null, p.texts ? p.texts[Math.floor(Math.random() * p.texts.length)] : p.text));
  if (p.type === 'info') { markSolved(o); if (p.note && inWing()) body.append(el('p', 'hint', 'Added to your team\'s Notebook.')); return; }
  const fb = el('div', 'fb'); fb.hidden = true;
  const win = () => {
    markSolved(o); fb.hidden = false; fb.className = 'fb good'; fb.innerHTML = '<b>Correct.</b> ' + p.why + (p.reward ? '<br><br>' + p.reward : '');
    if (o.wall) fb.innerHTML += '<br><br>The door swings open. Walk through it.';
  };
  if (solved(o.id)) { fb.hidden = false; fb.className = 'fb good'; fb.innerHTML = '<b>Solved.</b> ' + p.why + (p.reward ? '<br><br>' + p.reward : ''); }
  if (p.type === 'choice') {
    body.append(el('p', 'q', esc(p.q))); const box = el('div', 'opts');
    p.order.forEach(i => {
      const b = el('button', 'opt'); b.type = 'button'; b.textContent = p.opts[i];
      if (solved(o.id)) { b.disabled = true; if (i === p.ans) b.classList.add('yes'); }
      b.onclick = () => { if (solved(o.id)) return; if (i === p.ans) { b.classList.add('yes'); box.querySelectorAll('button').forEach(x => x.disabled = true); win(); } else { b.classList.add('no'); b.disabled = true; penalty(15, 'Not quite. +15 seconds.'); } };
      box.append(b);
    });
    body.append(box);
  } else if (p.type === 'sort') {
    const picks = p.items.map(it => solved(o.id) ? it[1] : -1), wrap = el('div');
    p.items.forEach((it, i) => {
      const rw = el('div', 'sortrow'); rw.append(el('span', null, esc(it[0]))); const seg = el('div', 'seg');
      p.cats.forEach((c, ci) => { const b = el('button'); b.type = 'button'; b.textContent = c; if (picks[i] === ci) b.classList.add('on'); b.disabled = solved(o.id);
        b.onclick = () => { picks[i] = ci; seg.querySelectorAll('button').forEach((x, xi) => x.classList.toggle('on', xi === ci)); }; seg.append(b); });
      rw.append(seg); wrap.append(rw);
    });
    body.append(wrap);
    if (!solved(o.id)) {
      const rw = el('div', 'row'), chk = el('button', 'btn sea', 'Check'); chk.type = 'button';
      chk.onclick = () => {
        if (picks.includes(-1)) { fb.hidden = false; fb.className = 'fb bad'; fb.textContent = 'Sort every item first.'; return; }
        const wrong = p.items.filter((it, i) => picks[i] !== it[1]).length;
        if (!wrong) { wrap.querySelectorAll('button').forEach(x => x.disabled = true); chk.remove(); win(); }
        else { fb.hidden = false; fb.className = 'fb bad'; fb.textContent = wrong + (wrong === 1 ? ' item is' : ' items are') + ' on the wrong side. Talk it through and try again. (+15 seconds)'; penalty(15, '+15 seconds.'); }
      };
      rw.append(chk); body.append(rw);
    }
  } else if (p.type === 'code') {
    if (!solved(o.id)) {
      const rw = el('div', 'row'), inp = el('input', 'code'); inp.setAttribute('aria-label', 'Answer'); inp.autocomplete = 'off';
      const b = el('button', 'btn sea', 'Try it'); b.type = 'button';
      const tryIt = () => {
        const v = inp.value.trim().toUpperCase().replace(/\s+/g, ' '); if (!v) return;
        if (p.accept.includes(v) || p.accept.includes(v.replace(/ /g, ''))) { inp.disabled = true; b.remove(); win(); }
        else { fb.hidden = false; fb.className = 'fb bad'; fb.textContent = 'The lock doesn\'t budge. (+15 seconds)'; penalty(15, '+15 seconds.'); }
      };
      b.onclick = tryIt; inp.onkeydown = e => { if (e.key === 'Enter') tryIt(); }; rw.append(inp, b); body.append(rw); setTimeout(() => inp.focus(), 30);
    }
  }
  body.append(fb);
  if (p.hint && !solved(o.id)) {
    const t = team(), h = el('p', 'hint');
    if (t && t.hinted[o.id]) { h.innerHTML = '<b>Hint:</b> ' + esc(p.hint); body.append(h); }
    else {
      const rw = el('div', 'row'), b = el('button', 'btn alt', inWing() ? 'Hint (+30s)' : 'Hint'); b.type = 'button';
      b.onclick = () => {
        if (inWing()) tAct(t => { t.hints++; t.pen += 30; t.hinted[o.id] = true; }, f => ({ hints: f.increment(1), pen: f.increment(30), ['hinted/' + o.id]: true }));
        h.innerHTML = '<b>Hint:</b> ' + esc(p.hint); rw.replaceWith(h);
      };
      rw.append(b); body.append(rw);
    }
  }
}
function showNotes() {
  const ul = $('notes'); ul.innerHTML = ''; const t = team(), notes = t ? Object.values(t.notes) : [];
  if (!notes.length) ul.append(el('li', null, t ? 'Nothing yet. Clues your team finds in an escape room appear here.' : 'Pick a team at an escape-room door. Clues your team finds appear here.'));
  notes.forEach(n => { const li = el('li'); li.textContent = String(n); ul.append(li); });
  $('nb').hidden = false;
}
let toastT = 0;
function toast(m, ms = 2600) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
let annT = 0;
function showAnn(m) { $('annT').textContent = m; $('ann').hidden = false; clearTimeout(annT); annT = setTimeout(() => { $('ann').hidden = true; }, 12000); }
function showWin() {
  const t = team() || blankTeam();
  $('dlg').hidden = true; $('nb').hidden = true; $('win').hidden = false;
  $('wTeam').textContent = (t.name || 'Your team') + ' reasoned their way out.';
  $('wTime').textContent = fmt(teamTime(t)); const st = $('wStats'); st.innerHTML = '';
  [['Wrong answers', t.miss || 0], ['Hints used', t.hints || 0], ['Penalty time', fmt(t.pen || 0)], ['Bonus paradox', t.solved.liar ? 'solved' : 'missed']]
    .forEach(([a, b]) => { const d = el('div'); d.append(el('span', null, esc(a)), el('b', null, esc(b))); st.append(d); });
}

/* ---------- club leader tools ---------- */
function leaderDialog() {
  const body = openDlg('Club leader', 'lead');
  if (!NET.on) { body.append(el('p', null, 'Leader tools need a connection to the club database.')); return; }
  if (!NET.leader) {
    body.append(el('p', null, 'Type the leader key you set in the Firebase console (secret/leaderKey). Club members can\'t see it.'));
    const rw = el('div', 'row'), inp = el('input', 'code fld'); inp.type = 'password'; inp.setAttribute('aria-label', 'Leader key'); inp.autocomplete = 'off';
    const b = el('button', 'btn sea', 'Unlock'); b.type = 'button'; const fb = el('p', 'hint');
    const go = async () => {
      if (!inp.value) return; b.disabled = true;
      // the rules compare with ===, and a key typed into the console as 1234 is stored as a number
      const tries = [inp.value]; if (/^\d{1,15}$/.test(inp.value)) tries.push(Number(inp.value));
      for (const k of tries) {
        try { await withTimeout(NET.f.set(r('modauth/' + NET.uid), k), 8000); NET.leader = true; sessionStorage.setItem('agora-leader', NET.code); leaderDialog(); return; }
        catch (e) { /* try the next form */ }
      }
      b.disabled = false; fb.textContent = 'That key didn\'t work.';
    };
    b.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    rw.append(inp, b); body.append(rw, fb); setTimeout(() => inp.focus(), 30); return;
  }
  const { set, remove, serverTimestamp } = NET.f;
  const fail = () => toast('The database refused that. Unlock again with the leader key.');
  body.append(el('p', 'q', 'Announce to everyone'));
  const r1 = el('div', 'row'), ai = el('input', 'code fld'); ai.maxLength = 200; ai.setAttribute('aria-label', 'Announcement'); ai.placeholder = 'Five minutes left!';
  const ab = el('button', 'btn sea', 'Send'); ab.type = 'button';
  ab.onclick = () => { const m = ai.value.trim(); if (!m) return; set(r('mod/announce'), { m, ts: serverTimestamp() }).then(() => { ai.value = ''; toast('Sent.'); }, fail); };
  r1.append(ai, ab); body.append(r1);
  body.append(el('p', 'q', 'This room'));
  const r2 = el('div', 'row'), cb = el('button', 'btn alt', 'Clear the chat in ' + esc(room().name)); cb.type = 'button';
  cb.onclick = () => set(r('mod/cleared/' + RID), serverTimestamp()).then(() => toast('Chat cleared for everyone.'), fail);
  r2.append(cb); body.append(r2);
  body.append(el('p', 'q', 'Who\'s online'));
  const ul = el('ul', 'ol');
  Object.entries(ONLINE).filter(([uid, v]) => uid !== NET.uid && v && typeof v.n === 'string').forEach(([uid, v]) => {
    const li = el('li'), s = el('span'); s.textContent = v.n + ' (' + (ROOMS[v.r] ? ROOMS[v.r].name : '?') + ')';
    const b = el('button', 'btn alt sm', 'Remove'); b.type = 'button';
    b.onclick = () => set(r('mod/kicked/' + uid), { n: v.n }).then(() => toast(v.n + ' was removed from this session.'), fail);
    li.append(s, b); ul.append(li);
  });
  if (!ul.children.length) ul.append(el('li', 'empty', 'Nobody else is online.'));
  body.append(ul);
  const kicked = Object.entries(MOD.kicked || {});
  if (kicked.length) {
    body.append(el('p', 'q', 'Removed'));
    const kl = el('ul', 'ol');
    kicked.forEach(([uid, v]) => { const li = el('li'), s = el('span'); s.textContent = (v && v.n) || uid.slice(0, 6);
      const b = el('button', 'btn alt sm', 'Let back in'); b.type = 'button'; b.onclick = () => remove(r('mod/kicked/' + uid)).catch(fail);
      li.append(s, b); kl.append(li); });
    body.append(kl);
  }
  body.append(el('p', 'hint', 'Removing someone sends them back to the start screen and stops them rejoining this session. It\'s a club tool, not a security wall.'));
}
function kickedOut() { netStop(); setStatus('removed', false); showIntro('The club leader has removed you from this session.'); }

/* ---------- join screen ---------- */
function drawPreview() {
  const c = $('pv'), saved = ctx; ctx = c.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height);
  ctx.setTransform(2.2, 0, 0, 2.2, c.width / 2, c.height - 34);
  person(0, 0, lookOf(ME.k), 0, 1, false);
  ctx = saved;
}
function buildMaker() {
  const parts = () => ME.k.split('.').map(n => parseInt(n, 10) || 0);
  const setPart = (i, v) => { const p = parts(); while (p.length < 4) p.push(0); p[i] = v; ME.k = p.join('.'); saveMe(); buildMaker(); };
  [['swR', ROBES, 'Robe'], ['swS', SKINS, 'Skin'], ['swH', HAIRS, 'Hair']].forEach(([id, cols, lab], i) => {
    const box = $(id); box.innerHTML = '';
    cols.forEach((c, j) => { const b = el('button'); b.type = 'button'; b.style.background = c; b.setAttribute('aria-label', lab + ' ' + (j + 1)); b.setAttribute('aria-pressed', String(parts()[i] === j)); if (parts()[i] === j) b.classList.add('on'); b.onclick = () => setPart(i, j); box.append(b); });
  });
  const ex = $('swE'); ex.innerHTML = '';
  EXTRAS.forEach((n, j) => { const b = el('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', String((parts()[3] || 0) === j)); if ((parts()[3] || 0) === j) b.classList.add('on'); b.onclick = () => setPart(3, j); ex.append(b); });
  drawPreview();
}
function showIntro(note) {
  $('intro').hidden = false; $('dlg').hidden = true; $('nb').hidden = true; $('win').hidden = true;
  $('pname').value = ME.name || ''; $('scode').value = ME.code && ME.code !== today() && load('agora-code-day') === today() ? ME.code : today();
  $('introNote').textContent = note || ''; $('bJoin').disabled = false;
  buildMaker();
}
async function join() {
  const name = $('pname').value.trim().slice(0, 16), code = (slug($('scode').value) || today()).slice(0, 30);
  if (!name) { $('introNote').textContent = 'Type your name first.'; $('pname').focus(); return; }
  if (code !== today()) store('agora-code-day', today());
  if (code !== ME.code) { ME.tid = ''; ME.team = ''; ME.rid = START; }
  ME.name = name; ME.code = code; saveMe();
  $('bJoin').disabled = true; $('introNote').textContent = 'Connecting...'; setStatus('...', true);
  let online = false;
  if (await netAuth()) {
    try { await netSession(code); online = true; }
    catch (e) {
      if (e.message === 'kicked') { $('introNote').textContent = 'The club leader has removed you from this session.'; $('bJoin').disabled = false; setStatus('removed', false); return; }
      console.warn('agora session', e); netStop();
    }
  }
  if (!online) {
    TEAMS = {}; for (const [id, t] of Object.entries(load(SOLOKEY) || {})) TEAMS[id] = normTeam(t);
    setStatus('solo', false);
    toast('Couldn\'t reach the other players, so you\'re exploring solo.', 4200);
  }
  if (ME.tid && !TEAMS[ME.tid]) { ME.tid = ''; ME.team = ''; }
  Object.keys(TEAMS).forEach(id => { NET.endSeen[id] = TEAMS[id].end ? 1 : 0; });
  $('intro').hidden = true;
  renderOnline(); afterTeam();
  goRoom(ME.rid || START);
}

/* ---------- input ---------- */
cv.addEventListener('pointermove', e => { const [wx, wy] = toWorld(e); hover = toTile(wx, wy); const over = hb.some(h => wx >= h.box[0] && wx <= h.box[2] && wy >= h.box[1] && wy <= h.box[3]); cv.style.cursor = over ? 'pointer' : 'default'; });
cv.addEventListener('pointerleave', () => { hover = null; });
cv.addEventListener('click', e => {
  if (modal()) return; const [wx, wy] = toWorld(e);
  const hit = hb.filter(h => wx >= h.box[0] && wx <= h.box[2] && wy >= h.box[1] && wy <= h.box[3]).sort((a, b) => b.d - a.d)[0];
  if (hit) { useObj(hit.o); return; }
  const d = room().doors.find(d => d._hb && wx >= d._hb[0] && wx <= d._hb[2] && wy >= d._hb[1] && wy <= d._hb[3]);
  if (d) { useDoor(d); return; }
  const [x, y] = toTile(wx, wy); if (free(x, y)) go({ tiles: [[x, y]], arrive: () => arriveFloor(x, y) });
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('dlg').hidden) closeDlg(); $('nb').hidden = true; return; }
  if (modal() || e.target.tagName === 'INPUT') return;
  const m = { ArrowUp: [-1, -1], ArrowDown: [1, 1], ArrowLeft: [-1, 1], ArrowRight: [1, -1], w: [-1, -1], s: [1, 1], a: [-1, 1], d: [1, -1] }[e.key];
  if (m) { e.preventDefault(); let nx = P.tx + m[0], ny = P.ty + m[1]; if (!free(nx, ny)) { if (free(P.tx + m[0], P.ty)) ny = P.ty; else if (free(P.tx, P.ty + m[1])) nx = P.tx; else return; } go({ tiles: [[nx, ny]], arrive: () => arriveFloor(nx, ny) }); return; }
  if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
    const rm = room(), o = rm.objects.filter(interactive).find(o => Math.abs(o.x - P.tx) <= 1 && Math.abs(o.y - P.ty) <= 1);
    if (o) { faceTo(o.x, o.y); openObj(o); return; }
    const d = rm.doors.find(d => { const t = doorTile(d); return t[0] === P.tx && t[1] === P.ty; }); if (d) doorOpen(d) ? enter(d) : openObj(d);
  }
});
$('dX').onclick = closeDlg; $('dlg').addEventListener('click', e => { if (e.target.id === 'dlg') closeDlg(); });
$('bNotes').onclick = showNotes; $('nbX').onclick = () => { $('nb').hidden = true; };
$('bJoin').onclick = join; $('pname').onkeydown = e => { if (e.key === 'Enter') join(); };
$('bHub').onclick = toHub;
$('bWinHub').onclick = () => { $('win').hidden = true; toHub(); };
$('bTeam').onclick = () => { if (inWing()) { toast('Go back to the Agora to change team.'); return; } teamDialog(Object.keys(WINGS)[0], null); };
$('bLead').onclick = leaderDialog;
let armed = 0;
$('bLeave').onclick = () => {
  const b = $('bLeave');
  if (!armed) { armed = 1; b.textContent = 'Tap again'; setTimeout(() => { armed = 0; b.textContent = 'Leave'; }, 3000); return; }
  armed = 0; b.textContent = 'Leave'; netStop(); setStatus('...', true); showIntro();
};
$('chatF').onsubmit = e => {
  e.preventDefault(); const v = $('chatI').value.trim().slice(0, 120); if (!v) return;
  if (!NET.on) { toast('Chat only works when you\'re connected to the other players.'); return; }
  if (Date.now() - NET.lastSay < 1000) { toast('Slow down a little.'); return; }
  NET.lastSay = Date.now(); $('chatI').value = '';
  NET.f.push(r('rooms/' + RID + '/chat'), { u: NET.uid, n: ME.name, m: v, ts: NET.f.serverTimestamp() }).catch(netFail);
};

/* ---------- loop ---------- */
new ResizeObserver(() => fit()).observe(cv);
let last = performance.now(), lastSec = -1;
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  step(dt); stepOthers(dt); drawRoom(t);
  const sec = Math.floor(t / 1000);
  if (sec !== lastSec) { lastSec = sec; const tm = team(); $('hTime').textContent = tm ? fmt(teamTime(tm)) : '--:--'; renderTeams(); }
  requestAnimationFrame(frame);
}
renderTeams(); renderChat(); renderOnline(); showIntro(); goRoom(START, null, false); requestAnimationFrame(frame);
