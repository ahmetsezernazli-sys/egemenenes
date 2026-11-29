(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "zar-kralligi";
  const $ = id => document.getElementById(id);

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 16) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q, when) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when || ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    roll(n, dur) { const t = now(), k = Math.max(4, Math.round(dur / .05)); for (let i = 0; i < k; i++) noise(.035, .09 + Math.random() * .05, 1800 + Math.random() * 2200, 3, t + i * dur / k); },
    win() { const t = now(); [523, 659, 784].forEach((f, i) => tone(f, .18, "square", .05, t + i * .07)); },
    lose() { const t = now(); tone(330, .2, "square", .05, t); tone(220, .3, "square", .05, t + .12, 150); },
    pop(i) { tone(600 + (i % 8) * 70, .06, "triangle", .05); },
    tap() { tone(660, .06, "triangle", .05); }, no() { tone(200, .14, "square", .05); },
    fall() { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, .25, "triangle", .07, t + i * .12)); noise(.6, .08, 300, .8, t + .3); },
    turn() { tone(880, .1, "sine", .06); tone(1175, .14, "sine", .05, now() + .09); },
    fanfare() { const t = now(); [[523, 0], [659, .14], [784, .28], [1047, .44], [784, .62], [1047, .74], [1319, .92]].forEach(([f, d]) => { tone(f, .32, "triangle", .08, t + d); tone(f / 2, .32, "sine", .05, t + d); }); }
  };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- renkler ----------
  const COLS = [
    { n: "Kırmızı", e: "🦁", c: "#E5533D", d: "#A8301E", l: "#F7A08E" },
    { n: "Mavi", e: "🐬", c: "#3B82D9", d: "#1E5298", l: "#94C2F4" },
    { n: "Yeşil", e: "🐢", c: "#3DAE5A", d: "#237A3A", l: "#93DBA5" },
    { n: "Mor", e: "🦄", c: "#9B5BD4", d: "#663096", l: "#D0AAF0" }
  ];
  function hex2(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function shade(c, f) { const a = hex2(c).map(v => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))); return "rgb(" + a.join(",") + ")"; }

  // ---------- altıgen ızgara ----------
  const GW = 34, GH = 22, N = GW * GH, S = 15, SQ = Math.sqrt(3) * S;
  const OX = (W - SQ * (GW + .5)) / 2 + SQ / 2, OY = 21, MAPH = 512;
  const DIRS = [[[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]], [[1, 0], [1, 1], [0, 1], [-1, 0], [0, -1], [1, -1]]];
  const CX = new Float32Array(N), CY = new Float32Array(N), NB = [];
  for (let i = 0; i < N; i++) {
    const c = i % GW, r = (i / GW) | 0; CX[i] = OX + SQ * (c + .5 * (r & 1)); CY[i] = OY + 1.5 * S * r;
    NB[i] = DIRS[r & 1].map(([dc, dr]) => { const cc = c + dc, rr = r + dr; return cc < 0 || rr < 0 || cc >= GW || rr >= GH ? -1 : rr * GW + cc; });
  }
  const CORN = []; for (let k = 0; k < 6; k++) { const a = (60 * k - 30) * Math.PI / 180; CORN.push([Math.cos(a), Math.sin(a)]); }
  function hexTo(p, x, y, s) { p.moveTo(x + CORN[0][0] * s, y + CORN[0][1] * s); for (let k = 1; k < 6; k++) p.lineTo(x + CORN[k][0] * s, y + CORN[k][1] * s); p.closePath(); }
  const inner = i => { const c = i % GW, r = (i / GW) | 0; return c >= 1 && r >= 1 && c <= GW - 2 && r <= GH - 2; };
  const MCX = W / 2, MCY = OY + 1.5 * S * (GH - 1) / 2;
  const cdist = i => Math.hypot((CX[i] - MCX) / 430, (CY[i] - MCY) / 235);
  const rnd = n => Math.floor(Math.random() * n);

  function genMap(nT) {
    const avg = Math.max(10, Math.min(24, Math.round(440 / nT)));
    for (let tr = 0; tr < 300; tr++) {
      const cells = new Int16Array(N).fill(-1); let fail = false;
      for (let t = 0; t < nT && !fail; t++) {
        let seed = -1;
        if (t === 0) seed = (GH >> 1) * GW + (GW >> 1);
        else {
          const fr = [];
          for (let i = 0; i < N; i++) if (cells[i] < 0 && inner(i) && NB[i].some(j => j >= 0 && cells[j] >= 0)) fr.push(i);
          if (!fr.length) { fail = true; break; }
          let bd = 1e9; for (let k = 0; k < 6; k++) { const c = fr[rnd(fr.length)], d = cdist(c); if (d < bd) { bd = d; seed = c; } }
        }
        const mine = [seed]; cells[seed] = t; const target = avg + rnd(5) - 2;
        while (mine.length < target) {
          const cand = [], w = []; let tw = 0;
          for (const c of mine) for (const j of NB[c]) {
            if (j < 0 || cells[j] >= 0 || !inner(j) || cand.includes(j)) continue;
            let k = 0; for (const q of NB[j]) if (q >= 0 && cells[q] === t) k++;
            const ww = k * k * k / (.5 + cdist(j)); cand.push(j); w.push(ww); tw += ww;
          }
          if (!cand.length) break;
          let r = Math.random() * tw, pick = cand[cand.length - 1];
          for (let m = 0; m < cand.length; m++) { r -= w[m]; if (r <= 0) { pick = cand[m]; break; } }
          cells[pick] = t; mine.push(pick);
        }
        if (mine.length < Math.max(7, target * .7)) fail = true;
      }
      if (fail) continue;
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) {
        if (cells[i] >= 0) continue; const ns = NB[i]; if (ns.some(j => j < 0 || cells[j] < 0)) continue;
        const cnt = {}; let best = -1, bc = 0; for (const j of ns) { cnt[cells[j]] = (cnt[cells[j]] || 0) + 1; if (cnt[cells[j]] > bc) { bc = cnt[cells[j]]; best = cells[j]; } }
        cells[i] = best;
      }
      return Array.from(cells);
    }
    return null;
  }

  // bölgeler: hücrelerden komşuluk, merkez ve çizim yolları
  function buildTerr(cells, nT) {
    const T = []; for (let t = 0; t < nT; t++) T.push({ id: t, cells: [], adj: [], owner: -1, dice: 1 });
    for (let i = 0; i < N; i++) if (cells[i] >= 0) T[cells[i]].cells.push(i);
    for (const t of T) {
      const adj = new Set(), path = new Path2D(), out = new Path2D(); let sx = 0, sy = 0;
      for (const i of t.cells) {
        sx += CX[i]; sy += CY[i]; hexTo(path, CX[i], CY[i], S + .7);
        NB[i].forEach((j, k) => {
          const o = j >= 0 ? cells[j] : -1; if (o >= 0 && o !== t.id) adj.add(o);
          if (o !== t.id) { const a = CORN[k], b = CORN[(k + 1) % 6]; out.moveTo(CX[i] + a[0] * S, CY[i] + a[1] * S); out.lineTo(CX[i] + b[0] * S, CY[i] + b[1] * S); }
        });
      }
      const mx = sx / t.cells.length, my = sy / t.cells.length; let best = t.cells[0], bd = 1e9;
      for (const i of t.cells) { const edge = NB[i].some(j => j < 0 || cells[j] !== t.id); const d = Math.hypot(CX[i] - mx, CY[i] - my) + (edge ? 14 : 0); if (d < bd) { bd = d; best = i; } }
      t.adj = [...adj]; t.path = path; t.out = out; t.cx = CX[best]; t.cy = CY[best] + 7;
      t.coast = t.cells.some(i => NB[i].some(j => j < 0 || cells[j] < 0));
    }
    return T;
  }

  // ---------- olasılık tablosu ----------
  const DIST = [[1]];
  for (let n = 1; n <= 8; n++) { const p = DIST[n - 1], q = new Array(6 * n + 1).fill(0); p.forEach((v, s) => { if (v) for (let f = 1; f <= 6; f++) q[s + f] += v / 6; }); DIST.push(q); }
  const WIN = [];
  for (let a = 0; a <= 8; a++) { WIN.push([]); for (let d = 0; d <= 8; d++) { let p = 0; if (a && d) { const da = DIST[a], dd = DIST[d], cum = []; let c = 0; for (let s = 0; s < da.length; s++) { cum[s] = c; c += dd[s] || 0; } for (let s = 0; s < da.length; s++) p += da[s] * (cum[s] || 0); } WIN[a].push(p); } }

  // ---------- oyun durumu ----------
  let G = null, cfg = null, store = { wins: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  cfg = store.cfg || {
    seats: [{ name: "Egemen", type: "h" }, { name: "Enes", type: "h" }, { name: "Anne", type: "easy" }, { name: "Baba", type: "off" }],
    goal: "maj", size: 8, speed: 1
  };
  const pname = (s, i) => s.type === "h" ? ((s.name || "").trim() || COLS[i].n) : COLS[i].n + " Robot";

  let phase = "setup", sel = -1, hov = -1, B = null, lastB = null, rq = null, cpuT = 0, ver = 0;
  let floats = [], parts = [], toastM = null, turnBan = null, flash = {}, bump = {}, layerDirty = true, noMoveHint = false;

  const NEED = { 2: .8, 3: .65, 4: .55 };
  function newGame(c) {
    const seats = c.seats.map((s, i) => ({ s, i })).filter(o => o.s.type !== "off");
    const np = seats.length, nT = np * c.size;
    const cells = genMap(nT); const T = buildTerr(cells, nT);
    const P = seats.map(o => ({ ci: o.i, name: pname(o.s, o.i), type: o.s.type, alive: true, stock: 0, st: { att: 0, won: 0, took: 0, lost: 0, best: 0 } }));
    const ids = T.map(t => t.id).sort(() => Math.random() - .5);
    ids.forEach((id, k) => T[id].owner = k % np);
    P.forEach((p, pi) => {
      const mine = T.filter(t => t.owner === pi); let extra = Math.round(mine.length * 1.6 + pi * mine.length * AIP.bon[np]);
      while (extra > 0) { const cand = mine.filter(t => t.dice < 8); if (!cand.length) break; cand[rnd(cand.length)].dice++; extra--; }
    });
    G = { cells, T, P, cur: 0, round: 1, goal: c.goal, need: Math.ceil(nT * NEED[np]), speed: c.speed, size: c.size, humans0: P.some(p => p.type === "h"), over: false };
    sel = -1; hov = -1; B = lastB = rq = null; floats = []; parts = []; flash = {}; bump = {}; layerDirty = true; ver++;
    startTurn();
  }
  function save() {
    if (!G || G.over) return;
    store.save = { cells: G.cells, own: G.T.map(t => t.owner), dice: G.T.map(t => t.dice), P: G.P, cur: G.cur, round: G.round, goal: G.goal, need: G.need, speed: G.speed, size: G.size, humans0: G.humans0 };
    persist();
  }
  function load() {
    const s = store.save; if (!s) return false;
    try {
      const T = buildTerr(s.cells, s.own.length); T.forEach((t, k) => { t.owner = s.own[k]; t.dice = s.dice[k]; });
      G = { cells: s.cells, T, P: s.P, cur: s.cur, round: s.round, goal: s.goal, need: s.need, speed: s.speed || 1, size: s.size, humans0: s.humans0, over: false };
      sel = -1; hov = -1; B = lastB = rq = null; floats = []; parts = []; flash = {}; bump = {}; layerDirty = true; ver++;
      startTurn(); return true;
    } catch (e) { store.save = null; persist(); return false; }
  }

  // ---------- kurallar ----------
  const owned = pi => G.T.filter(t => t.owner === pi);
  const lgCache = { v: -1, r: [] };
  function largestOf(pi, T) {
    T = T || G.T; const seen = new Uint8Array(T.length); let best = 0;
    for (const t of T) {
      if (t.owner !== pi || seen[t.id]) continue; let n = 0; const st = [t.id]; seen[t.id] = 1;
      while (st.length) { const x = st.pop(); n++; for (const j of T[x].adj) if (!seen[j] && T[j].owner === pi) { seen[j] = 1; st.push(j); } }
      if (n > best) best = n;
    }
    return best;
  }
  function largest(pi) { if (lgCache.v !== ver) { lgCache.v = ver; lgCache.r = G.P.map((p, k) => largestOf(k)); } return lgCache.r[pi]; }
  const canAttack = (a, d) => a && d && a.owner === G.cur && a.dice > 1 && d.owner !== a.owner && a.adj.includes(d.id);
  const roll = n => { const r = []; for (let i = 0; i < n; i++) r.push(1 + rnd(6)); return r; };
  const sum = a => a.reduce((x, y) => x + y, 0);

  // saldırıyı uygula, olayları döndür
  function resolve(a, d, ra, rd) {
    const att = a.owner, def = d.owner, win = sum(ra) > sum(rd), P = G.P[att], ev = { win, fell: -1, over: -1 };
    P.st.att++;
    if (win) {
      P.st.won++; P.st.took++; G.P[def].st.lost++;
      d.owner = att; d.dice = a.dice - 1; a.dice = 1;
      if (!G.T.some(t => t.owner === def)) { G.P[def].alive = false; ev.fell = def; }
    } else a.dice = 1;
    ver++; layerDirty = true;
    const n = owned(att).length; if (n > P.st.best) P.st.best = n;
    const alive = G.P.filter(p => p.alive);
    if (alive.length === 1) ev.over = G.P.indexOf(alive[0]);
    else if (G.goal === "maj" && n >= G.need) ev.over = att;
    else if (G.humans0 && !G.P.some(p => p.alive && p.type === "h")) ev.over = leader();
    return ev;
  }
  function leader() { let b = -1, bn = -1; G.P.forEach((p, k) => { if (!p.alive) return; const n = owned(k).length; if (n > bn) { bn = n; b = k; } }); return b; }
  function reinforceList(pi) {
    const P = G.P[pi], L = largest(pi); let total = L + P.stock; const mine = owned(pi), add = {}, list = [];
    while (total > 0) { const cand = mine.filter(t => t.dice + (add[t.id] || 0) < 8); if (!cand.length) break; const t = cand[rnd(cand.length)]; add[t.id] = (add[t.id] || 0) + 1; list.push(t.id); total--; }
    P.stock = Math.min(64, total); return { list, L };
  }

  // ---------- bilgisayar ----------
  const AIP = { th: .6, lg: .07, ld: .08, thr: .035, bon: { 2: .45, 3: .25, 4: .17 } };
  function aiMove(pi) {
    const P = G.P[pi], hard = P.type === "hard", lead = leader(); let best = null, bs = -1; const cands = [];
    const L0 = hard ? largestOf(pi) : 0;
    for (const a of G.T) {
      if (a.owner !== pi || a.dice < 2) continue;
      for (const j of a.adj) {
        const d = G.T[j]; if (d.owner === pi) continue; const p = WIN[a.dice][d.dice];
        if (!hard) { if (a.dice > d.dice || a.dice === 8) cands.push([a, d]); continue; }
        if (p < .5 && a.dice < 8) continue;
        const oo = d.owner; d.owner = pi; const L1 = largestOf(pi); d.owner = oo;
        let threat = 0; for (const k of d.adj) { const e = G.T[k]; if (e.owner !== pi && e.id !== d.id && e.dice > a.dice - 1) threat++; }
        let s = p + AIP.lg * (L1 - L0) + (oo === lead && lead !== pi ? AIP.ld : 0) - AIP.thr * threat;
        if (d.dice >= 6) s += .04;
        if (a.dice === 8) s += P.stock > 0 ? .25 : .15;
        if (s > bs && s >= AIP.th) { bs = s; best = [a, d]; }
      }
    }
    if (!hard) { if (!cands.length || Math.random() < .1) return null; return cands[rnd(cands.length)]; }
    return best;
  }

  // ---------- akış ----------
  const isHuman = () => G && G.P[G.cur].type === "h";
  const spd = () => G.speed === 2 ? { think: .1, roll: .22, hold: .28, step: .025, rh: .25 } : { think: .5, roll: .5, hold: .6, step: .055, rh: .55 };
  function startTurn() {
    sel = -1; noMoveHint = false; const p = G.P[G.cur];
    if (p.type === "h") { phase = "human"; turnBan = { t: 0, p: G.cur }; sfx.turn(); }
    else { phase = "cpu"; cpuT = spd().think + .3; turnBan = { t: 0, p: G.cur }; }
    save();
  }
  function nextTurn() {
    let k = G.cur; for (let n = 0; n < G.P.length; n++) { k = (k + 1) % G.P.length; if (k === 0) G.round++; if (G.P[k].alive) break; }
    G.cur = k; startTurn();
  }
  function endTurn() {
    if (G.over) return; sel = -1;
    const r = reinforceList(G.cur); const human = isHuman();
    rq = { list: r.list, i: 0, t: 0, step: human ? .055 : spd().step, hold: human ? .55 : spd().rh, L: r.L };
    phase = "reinf"; const ch = chipRect(G.cur); floats.push({ x: ch.x + ch.w / 2, y: ch.y - 6, t: 0, txt: "+" + r.L + " 🎲", col: "#FFE27A", big: 1 });
  }
  function startBattle(a, d) {
    const human = isHuman(), sp = spd();
    const ra = roll(a.dice), rd = roll(d.dice);
    B = { a: a.id, d: d.id, ra, rd, t: 0, roll: human ? .6 : sp.roll, dur: human ? 1.15 : sp.roll + sp.hold, ret: phase, applied: false, att: a.owner, def: d.owner, na: a.dice, nd: d.dice };
    phase = "battle"; sel = -1; sfx.roll(a.dice + d.dice, B.roll);
  }
  function applyBattle() {
    if (B.applied) return; B.applied = true; const a = G.T[B.a], d = G.T[B.d];
    const ev = resolve(a, d, B.ra, B.rd); B.win = ev.win;
    if (ev.win) { flash[d.id] = 1; sfx.win(); burst(d.cx, d.cy - 20, COLS[G.P[B.att].ci].c, 14); }
    else { flash[a.id] = -1; sfx.lose(); }
    if (ev.fell >= 0) { const p = G.P[ev.fell]; toast(COLS[p.ci].e + " " + p.name + " krallığı düştü!", 2.6); setTimeout(() => sfx.fall(), 250); }
    save();
    if (ev.over >= 0) { B.overW = ev.over; }
  }
  function finishBattle() {
    if (!B.applied) applyBattle();
    lastB = Object.assign({}, B, { fade: 0 }); const ret = B.ret, ow = B.overW; B = null;
    if (ow !== undefined) { gameOver(ow); return; }
    phase = ret; if (phase === "cpu") cpuT = spd().think;
    if (phase === "human") checkNoMoves();
  }
  function checkNoMoves() {
    const any = G.T.some(a => a.owner === G.cur && a.dice > 1 && a.adj.some(j => G.T[j].owner !== G.cur));
    if (!any && !noMoveHint) { noMoveHint = true; toast("Saldıracak zar kalmadı. Turu bitir!", 2.4); }
  }
  function gameOver(w) {
    G.over = true; phase = "over"; const p = G.P[w];
    if (p.type === "h") { store.wins[p.name] = (store.wins[p.name] || 0) + 1; }
    store.games = (store.games || 0) + 1; store.save = null; persist();
    for (let k = 0; k < 6; k++) setTimeout(() => burst(120 + Math.random() * 720, 80 + Math.random() * 260, COLS[k % 4].c, 30), k * 220);
    sfx.fanfare();
    const g0 = G; setTimeout(() => { if (G === g0 && G.P[w]) showOver(w); }, fast ? 0 : 1400);
  }
  function showOver(w) {
    const p = G.P[w], h = p.type === "h";
    $("overT").textContent = (h ? "👑 " : "🤖 ") + p.name + " kazandı!";
    $("overS").textContent = h ? "Ada artık senin, " + p.name + "! " + G.round + ". turda zafer." : "Robotlar bu sefer kazandı. Bir dahaki sefere!";
    const rows = ['<div class="row h"><span></span><span>Krallık</span><span>Bölge</span><span>Kazanılan savaş</span><span>Kaybedilen bölge</span></div>'];
    G.P.map((q, k) => ({ q, k, n: owned(k).length })).sort((x, y) => (y.k === w) - (x.k === w) || y.n - x.n).forEach(({ q, n }) => {
      rows.push('<div class="row"><span class="dot" style="background:' + COLS[q.ci].c + '"></span><span>' + COLS[q.ci].e + " " + esc(q.name) + "</span><span>" + n + "</span><span>" + q.st.won + "/" + q.st.att + "</span><span>" + q.st.lost + "</span></div>");
    });
    $("overStats").innerHTML = rows.join(""); $("over").hidden = false;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function toast(m, d) { toastM = { m, t: 0, d: d || 2 }; }
  function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 180; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, col: Math.random() < .3 ? "#FFE27A" : col, r: 2 + Math.random() * 3 }); } }

  // ---------- güncelleme ----------
  let T0 = 0;
  function update(dt) {
    T0 += dt;
    for (const k in flash) { const v = flash[k]; flash[k] = v > 0 ? Math.max(0, v - dt * 1.6) : Math.min(0, v + dt * 1.6); if (!flash[k]) delete flash[k]; }
    for (const k in bump) { bump[k] -= dt * 4; if (bump[k] <= 0) delete bump[k]; }
    floats = floats.filter(f => (f.t += dt) < (f.big ? 1.6 : .9));
    parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; return p.t < 1.3; });
    if (toastM && (toastM.t += dt) > toastM.d) toastM = null;
    if (turnBan && (turnBan.t += dt) > 1.6) turnBan = null;
    if (lastB) { lastB.fade += dt; if (lastB.fade > 1.2) lastB = null; }
    if (!G || G.over) return;
    if (phase === "battle") { B.t += dt; if (!B.applied && B.t >= B.roll) applyBattle(); if (B.t >= B.dur) finishBattle(); }
    else if (phase === "cpu") {
      cpuT -= dt;
      if (cpuT <= 0) { const mv = aiMove(G.cur); if (mv) startBattle(mv[0], mv[1]); else endTurn(); }
    } else if (phase === "reinf") {
      rq.t += dt;
      while (rq.i < rq.list.length && rq.t >= rq.i * rq.step) { const t = G.T[rq.list[rq.i]]; t.dice++; bump[t.id] = 1; if (rq.i < 30) floats.push({ x: t.cx, y: t.cy - 30, t: 0, txt: "+1", col: "#fff" }); sfx.pop(rq.i); rq.i++; }
      if (rq.i >= rq.list.length && rq.t >= rq.list.length * rq.step + rq.hold) { rq = null; ver++; nextTurn(); }
    }
  }

  // ---------- çizim ----------
  const layer = document.createElement("canvas"); layer.width = W; layer.height = MAPH; const lc = layer.getContext("2d");
  function tintOf(t) { const c = COLS[G.P[t.owner].ci].c, h = ((t.id * 37) % 7 - 3) / 3; return shade(c, h > 0 ? h * .1 : h * .1); }
  function drawLayer() {
    layerDirty = false; lc.clearRect(0, 0, W, MAPH);
    const land = G.cells.map((v, i) => v >= 0 ? i : -1).filter(i => i >= 0);
    let p = new Path2D(); for (const i of land) hexTo(p, CX[i], CY[i] + 8, S + 4); lc.fillStyle = "rgba(8,40,70,.35)"; lc.fill(p);
    p = new Path2D(); for (const i of land) hexTo(p, CX[i], CY[i], S + 6.5); lc.fillStyle = "rgba(255,255,255,.28)"; lc.fill(p);
    p = new Path2D(); for (const i of land) hexTo(p, CX[i], CY[i], S + 4); lc.fillStyle = "#EFD9A0"; lc.fill(p);
    p = new Path2D(); for (const i of land) hexTo(p, CX[i], CY[i] + 2, S + 1.5); lc.fillStyle = "#D9BC7C"; lc.fill(p);
    for (const t of G.T) { lc.fillStyle = tintOf(t); lc.fill(t.path); }
    // hafif doku
    lc.save(); lc.globalAlpha = .1; lc.fillStyle = "#fff";
    for (const i of land) if ((i * 7919) % 5 === 0) { lc.beginPath(); lc.arc(CX[i] - 4, CY[i] - 3, 2.2, 0, 7); lc.fill(); }
    lc.restore();
    const thin = new Path2D(), thick = new Path2D();
    for (const i of land) NB[i].forEach((j, k) => {
      if (j < 0 || j < i || G.cells[j] < 0 || G.cells[j] === G.cells[i]) return;
      const a = CORN[k], b = CORN[(k + 1) % 6], pp = G.T[G.cells[i]].owner === G.T[G.cells[j]].owner ? thin : thick;
      pp.moveTo(CX[i] + a[0] * S, CY[i] + a[1] * S); pp.lineTo(CX[i] + b[0] * S, CY[i] + b[1] * S);
    });
    lc.lineCap = "round"; lc.strokeStyle = "rgba(40,20,10,.28)"; lc.lineWidth = 1.4; lc.stroke(thin);
    lc.strokeStyle = "rgba(40,22,30,.85)"; lc.lineWidth = 3; lc.stroke(thick);
    lc.strokeStyle = "rgba(255,255,255,.35)"; lc.lineWidth = 1; lc.stroke(thick);
  }
  const waterG = ctx.createLinearGradient(0, 0, 0, MAPH); waterG.addColorStop(0, "#3C9AD0"); waterG.addColorStop(1, "#24709F");
  function drawWater() {
    ctx.fillStyle = waterG; ctx.fillRect(0, 0, W, MAPH);
    ctx.strokeStyle = "rgba(255,255,255,.13)"; ctx.lineWidth = 2; ctx.beginPath();
    for (let r = 0; r < 15; r++) { const y = 14 + r * 35, off = ((T0 * 14 + r * 47) % 90); for (let x = -90 + off; x < W; x += 90) { const xx = x + (r % 2) * 45; ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + 9, y - 5, xx + 18, y); } }
    ctx.stroke();
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function cube(x, y, C, v) {
    ctx.fillStyle = C.l; ctx.beginPath(); ctx.moveTo(x - 8, y - 13); ctx.lineTo(x - 3, y - 18); ctx.lineTo(x + 13, y - 18); ctx.lineTo(x + 8, y - 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.d; ctx.beginPath(); ctx.moveTo(x + 8, y - 13); ctx.lineTo(x + 13, y - 18); ctx.lineTo(x + 13, y - 5); ctx.lineTo(x + 8, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.c; ctx.fillRect(x - 8, y - 13, 16, 13);
    ctx.strokeStyle = "rgba(30,15,10,.55)"; ctx.lineWidth = 1; ctx.strokeRect(x - 7.5, y - 12.5, 15, 12);
    ctx.fillStyle = "#fff"; for (const [px, py] of PIPS[v]) { ctx.beginPath(); ctx.arc(x + px * 4, y - 6.5 + py * 3.4, 1.4, 0, 7); ctx.fill(); }
  }
  function stackH(n) { return n <= 4 ? 13 * n + 5 : 13 * 4 + 12; }
  function drawStack(t) {
    const C = COLS[G.P[t.owner].ci], n = t.dice, b = bump[t.id] ? Math.sin(bump[t.id] * Math.PI) * 4 : 0, x = t.cx, y = t.cy - b;
    ctx.fillStyle = "rgba(20,10,0,.25)"; ctx.beginPath(); ctx.ellipse(x + 3, t.cy + 1, 15, 5, 0, 0, 7); ctx.fill();
    for (let k = 4; k < n; k++) cube(x + 5, y - 7 - (k - 4) * 13, C, ((t.id + k * 3) % 6) + 1);
    for (let k = 0; k < Math.min(4, n); k++) cube(x - 3, y - k * 13, C, ((t.id + k * 5) % 6) + 1);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = C.d; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - 15, y - 2, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3A2210"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(n, x - 15, y - 1.5);
  }
  function face(x, y, s, v, C, glow) {
    ctx.fillStyle = C.d; rr(x, y + 3, s, s, 6); ctx.fill();
    ctx.fillStyle = C.c; rr(x, y, s, s, 6); ctx.fill(); if (glow) { ctx.strokeStyle = "#FFE27A"; ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.fillStyle = "#fff"; for (const [px, py] of PIPS[v]) { ctx.beginPath(); ctx.arc(x + s / 2 + px * s * .26, y + s / 2 + py * s * .26, s * .09, 0, 7); ctx.fill(); }
  }
  function drawBanner(b, alpha) {
    const bw = 640, bh = 72, bx = (W - bw) / 2, by = 8; ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(40,24,14,.82)"; rr(bx, by, bw, bh, 18); ctx.fill(); ctx.strokeStyle = "#FFE7A0"; ctx.lineWidth = 2; ctx.stroke();
    const CA = COLS[G.P[b.att].ci], CD = COLS[G.P[b.def].ci], rolling = b.t !== undefined && b.t < b.roll && !b.applied;
    const fa = rolling ? b.ra.map(() => 1 + rnd(6)) : b.ra, fd = rolling ? b.rd.map(() => 1 + rnd(6)) : b.rd;
    const s = 26, g = 3, done = !rolling, wA = done && sum(b.ra) > sum(b.rd);
    fa.forEach((v, i) => face(bx + 14 + i * (s + g), by + 12 + (rolling ? rnd(5) - 2 : 0), s, v, CA, done && wA));
    fd.forEach((v, i) => face(bx + bw - 14 - s - i * (s + g), by + 12 + (rolling ? rnd(5) - 2 : 0), s, v, CD, done && !wA));
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 26px Fredoka,sans-serif";
    ctx.fillStyle = CA.l; ctx.fillText(done ? sum(b.ra) : "?", bx + bw / 2 - 42, by + 28);
    ctx.fillStyle = CD.l; ctx.fillText(done ? sum(b.rd) : "?", bx + bw / 2 + 42, by + 28);
    ctx.fillStyle = "#FFE7A0"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.fillText("⚔", bx + bw / 2, by + 28);
    ctx.font = "600 13px Fredoka,sans-serif"; ctx.fillStyle = "#fff";
    ctx.fillText(done ? (wA ? "Fethedildi! 🎉" : "Savunma kazandı 🛡") : "Zarlar atılıyor…", bx + bw / 2, by + 56);
    ctx.restore();
  }
  function chipRect(k) { const n = G.P.length, w = Math.min(170, (690 - (n - 1) * 8) / n); return { x: 10 + k * (w + 8), y: 524, w, h: 68 }; }
  const BTN = { x: 712, y: 524, w: 238, h: 68 };
  function drawHUD() {
    const g = ctx.createLinearGradient(0, MAPH, 0, H); g.addColorStop(0, "#6A4426"); g.addColorStop(1, "#3E2614");
    ctx.fillStyle = g; ctx.fillRect(0, MAPH, W, H - MAPH); ctx.fillStyle = "#E8C070"; ctx.fillRect(0, MAPH, W, 3);
    ctx.textBaseline = "middle";
    G.P.forEach((p, k) => {
      const r = chipRect(k), C = COLS[p.ci], cur = k === G.cur && !G.over;
      ctx.save(); if (!p.alive) ctx.globalAlpha = .45;
      ctx.fillStyle = p.alive ? (cur ? C.c : C.d) : "#666"; rr(r.x, r.y, r.w, r.h, 14); ctx.fill();
      if (cur) { ctx.strokeStyle = "#FFE27A"; ctx.lineWidth = 3 + Math.sin(T0 * 5); ctx.stroke(); }
      ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.fillText(C.e, r.x + 22, r.y + 24 + (cur ? Math.sin(T0 * 4) * 2 : 0));
      ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka,sans-serif";
      let nm = p.name; while (ctx.measureText(nm).width > r.w - 48 && nm.length > 2) nm = nm.slice(0, -1); if (nm !== p.name) nm += "…";
      ctx.fillText(nm, r.x + 42, r.y + 18);
      ctx.font = "600 13px Fredoka,sans-serif";
      if (p.alive) {
        ctx.fillText("🏰 " + owned(k).length + "   🎲 +" + largest(k), r.x + 42, r.y + 40);
        ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.font = "500 11px Fredoka,sans-serif";
        ctx.fillText([p.type === "h" ? "" : p.type === "hard" ? "Usta robot" : "Kolay robot", p.stock ? "yedek " + p.stock : ""].filter(Boolean).join(" · "), r.x + 42, r.y + 58);
      } else ctx.fillText("✖ düştü", r.x + 42, r.y + 42);
      ctx.restore();
    });
    const can = phase === "human", pulse = can && noMoveHint ? Math.sin(T0 * 6) * .5 + .5 : 0;
    ctx.fillStyle = can ? "#2F9A4C" : "#5A4A3A"; rr(BTN.x, BTN.y + 4, BTN.w, BTN.h, 16); ctx.fill();
    ctx.fillStyle = can ? (pulse ? shade("#3DAE5A", pulse * .25) : "#3DAE5A") : "#7A6A5A"; rr(BTN.x, BTN.y, BTN.w, BTN.h - 2, 16); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "700 22px Fredoka,sans-serif";
    const lbl = G.over ? "Oyun bitti" : can ? "Turu Bitir ➜" : phase === "reinf" ? "Zarlar geliyor…" : isHuman() ? "…" : "🤖 düşünüyor…";
    ctx.fillText(lbl, BTN.x + BTN.w / 2, BTN.y + 26);
    if (can) { ctx.font = "500 12px Fredoka,sans-serif"; ctx.fillText("+" + largest(G.cur) + " zar gelecek", BTN.x + BTN.w / 2, BTN.y + 50); }
  }
  function pill(x, y, txt, bg, fg) {
    ctx.font = "700 13px Fredoka,sans-serif"; const w = ctx.measureText(txt).width + 14;
    ctx.fillStyle = bg; rr(x - w / 2, y - 10, w, 20, 10); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = fg || "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, x, y + .5);
  }
  function render() {
    drawWater();
    if (!G) { ctx.fillStyle = "#3E2614"; ctx.fillRect(0, MAPH, W, H - MAPH); return; }
    if (layerDirty) drawLayer();
    ctx.drawImage(layer, 0, 0);
    for (const k in flash) { const t = G.T[k], v = flash[k]; ctx.fillStyle = v > 0 ? "rgba(255,255,255," + v * .6 + ")" : "rgba(20,0,0," + (-v * .45) + ")"; ctx.fill(t.path); }
    const human = phase === "human";
    if (human && sel < 0) {
      const a = .25 + .2 * Math.sin(T0 * 4); ctx.strokeStyle = "rgba(255,255,255," + a + ")"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
      for (const t of G.T) if (t.owner === G.cur && t.dice > 1 && t.adj.some(j => G.T[j].owner !== G.cur)) ctx.stroke(t.out);
      ctx.setLineDash([]);
    }
    const st = sel >= 0 ? G.T[sel] : null, targets = [];
    if (st) {
      ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fill(st.path);
      for (const j of st.adj) { const d = G.T[j]; if (d.owner !== G.cur) targets.push(d); }
      ctx.setLineDash([7, 5]); ctx.lineDashOffset = -T0 * 20; ctx.lineWidth = 3; ctx.strokeStyle = "#FFE27A";
      for (const d of targets) { if (d.id === hov) { ctx.fillStyle = "rgba(255,240,180,.3)"; ctx.fill(d.path); } ctx.stroke(d.out); }
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 4.5; ctx.stroke(st.out);
    } else if (human && hov >= 0 && G.T[hov].owner === G.cur && G.T[hov].dice > 1) { ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fill(G.T[hov].path); }
    if (B || lastB) { const b = B || lastB, al = B ? 1 : Math.max(0, 1 - lastB.fade / 1.2); ctx.globalAlpha = al; ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(G.T[b.a].out); ctx.strokeStyle = "#FFE27A"; ctx.stroke(G.T[b.d].out); ctx.globalAlpha = 1;
      if (B) { const a = G.T[B.a], d = G.T[B.d]; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 4; ctx.setLineDash([2, 8]); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(a.cx, a.cy - 20); ctx.lineTo(d.cx, d.cy - 20); ctx.stroke(); ctx.setLineDash([]); } }
    [...G.T].sort((a, b) => a.cy - b.cy).forEach(drawStack);
    for (const d of targets) {
      const p = WIN[st.dice][d.dice], pc = Math.round(p * 100);
      pill(d.cx + 2, d.cy - stackH(d.dice) - 12, "%" + pc, p >= .6 ? "#2F9A4C" : p >= .4 ? "#D9A21E" : "#C8392B");
    }
    for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.3); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    ctx.globalAlpha = 1;
    for (const f of floats) { const life = f.big ? 1.6 : .9; ctx.globalAlpha = Math.max(0, 1 - f.t / life); ctx.font = (f.big ? "700 22px" : "700 14px") + " Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(40,20,10,.8)"; const y = f.y - f.t * 26; ctx.strokeText(f.txt, f.x, y); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, y); }
    ctx.globalAlpha = 1;
    if (B) drawBanner(B, 1); else if (lastB) drawBanner(lastB, Math.max(0, 1 - Math.max(0, lastB.fade - .5) / .7));
    // durum
    if (!B && !lastB) {
      const p = G.P[G.cur], C = COLS[p.ci];
      ctx.font = "700 14px Fredoka,sans-serif"; const t1 = "Tur " + G.round + " · " + C.e + " " + p.name, t2 = G.goal === "maj" ? "Hedef: " + G.need + " bölge" : "Hedef: tüm ada";
      const w = Math.max(ctx.measureText(t1).width, 100) + 24; ctx.fillStyle = "rgba(30,20,10,.55)"; rr(8, 8, w, 42, 12); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(t1, 20, 22); ctx.font = "500 12px Fredoka,sans-serif"; ctx.fillStyle = "#FFE7A0"; ctx.fillText(t2, 20, 39);
    }
    drawHUD();
    if (turnBan && !G.over) {
      const p = G.P[turnBan.p], C = COLS[p.ci], t = turnBan.t, a = t < .2 ? t / .2 : t > 1.2 ? Math.max(0, 1 - (t - 1.2) / .4) : 1;
      ctx.globalAlpha = a; const y = 240 - (1 - Math.min(1, t / .25)) * 20;
      ctx.fillStyle = C.d; rr(W / 2 - 200, y - 32 + 5, 400, 64, 22); ctx.fill(); ctx.fillStyle = C.c; rr(W / 2 - 200, y - 32, 400, 64, 22); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "700 28px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(C.e + " Sıra: " + p.name, W / 2, y); ctx.globalAlpha = 1;
    }
    if (toastM) {
      const a = Math.min(1, toastM.t / .15, (toastM.d - toastM.t) / .3); ctx.globalAlpha = Math.max(0, a);
      ctx.font = "700 17px Fredoka,sans-serif"; const w = ctx.measureText(toastM.m).width + 34;
      ctx.fillStyle = "rgba(40,24,14,.9)"; rr(W / 2 - w / 2, 462, w, 38, 19); ctx.fill(); ctx.strokeStyle = "#FFE7A0"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(toastM.m, W / 2, 481.5); ctx.globalAlpha = 1;
    }
  }

  // ---------- giriş ----------
  function toCanvas(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  function hitTerr(x, y) {
    if (!G || y > MAPH) return -1;
    let best = -1, bd = 1e9;
    for (const t of G.T) { const h = stackH(t.dice); if (x > t.cx - 22 && x < t.cx + 18 && y > t.cy - h - 4 && y < t.cy + 6) { const d = Math.hypot(x - t.cx, y - (t.cy - h / 2)); if (d < bd) { bd = d; best = t.id; } } }
    if (best >= 0) return best;
    const r0 = Math.round((y - OY) / (1.5 * S)); let bi = -1; bd = 1e9;
    for (let r = r0 - 1; r <= r0 + 1; r++) { if (r < 0 || r >= GH) continue; const c0 = Math.round((x - OX) / SQ - .5 * (r & 1)); for (let c = c0 - 1; c <= c0 + 1; c++) { if (c < 0 || c >= GW) continue; const i = r * GW + c, d = Math.hypot(x - CX[i], y - CY[i]); if (d < bd) { bd = d; bi = i; } } }
    return bi >= 0 && bd < S * 1.05 ? G.cells[bi] : -1;
  }
  function tapTerr(id) {
    if (phase !== "human") return;
    if (id < 0) { sel = -1; return; }
    const t = G.T[id];
    if (t.owner === G.cur) {
      if (sel === id) { sel = -1; sfx.tap(); return; }
      if (t.dice < 2) { sel = -1; sfx.no(); toast("Bu bölgede tek zar var, saldıramaz.", 1.8); return; }
      if (!t.adj.some(j => G.T[j].owner !== G.cur)) { sel = -1; sfx.no(); toast("Bu bölgenin düşman komşusu yok.", 1.8); return; }
      sel = id; sfx.tap(); return;
    }
    if (sel >= 0) {
      const a = G.T[sel];
      if (canAttack(a, t)) { startBattle(a, t); return; }
      sfx.no(); toast("Sadece komşu bölgeye saldırabilirsin.", 1.8); return;
    }
    sfx.no(); toast("Önce kendi bölgene dokun " + COLS[G.P[G.cur].ci].e, 1.8);
  }
  function inR(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); if (!G) return; const [x, y] = toCanvas(e);
    if (phase === "battle" && B && B.ret === "human") { B.t = Math.max(B.t, B.dur); finishBattle(); return; }
    if (inR(x, y, BTN)) { if (phase === "human") { sfx.tap(); endTurn(); } return; }
    if (y < MAPH) tapTerr(hitTerr(x, y));
  });
  cv.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || !G) return; const [x, y] = toCanvas(e); hov = hitTerr(x, y); cv.style.cursor = inR(x, y, BTN) && phase === "human" || hov >= 0 && phase === "human" ? "pointer" : "default"; });
  cv.addEventListener("pointerleave", () => hov = -1);
  addEventListener("keydown", e => {
    if (!$("setup").hidden || !$("help").hidden || !$("over").hidden) { if (e.key === "Escape" && !$("help").hidden) $("help").hidden = true; return; }
    if (e.key === "Escape") sel = -1;
    if ((e.key === "Enter" || e.key === " ") && phase === "human") { e.preventDefault(); endTurn(); }
  });

  // ---------- menüler ----------
  const TYPES = [["h", "🙂 İnsan"], ["easy", "🤖 Kolay"], ["hard", "🤖 Usta"], ["off", "Yok"]];
  function saveCfg() { store.cfg = cfg; persist(); }
  function buildSetup() {
    const box = $("seats"); box.innerHTML = "";
    cfg.seats.forEach((s, i) => {
      const d = document.createElement("div"); d.className = "seat";
      d.innerHTML = '<div class="sw" style="background:' + COLS[i].c + '">' + COLS[i].e + '</div><input maxlength="12" aria-label="' + COLS[i].n + ' krallığın adı"><div class="seg">' + TYPES.map(([v, l]) => '<button type="button" data-v="' + v + '">' + l + "</button>").join("") + "</div>";
      const inp = d.querySelector("input"), bs = d.querySelectorAll(".seg button");
      const sync = () => { inp.disabled = s.type !== "h"; inp.value = s.type === "h" ? s.name : s.type === "off" ? "—" : COLS[i].n + " Robot"; d.classList.toggle("off", s.type === "off"); bs.forEach(b => b.classList.toggle("on", b.dataset.v === s.type)); };
      inp.oninput = () => { s.name = inp.value; saveCfg(); };
      bs.forEach(b => b.onclick = () => { s.type = b.dataset.v; sync(); saveCfg(); audio(); sfx.tap(); });
      sync(); box.appendChild(d);
    });
    document.querySelectorAll("#setup .opts .seg").forEach(sg => {
      const k = sg.dataset.k, bs = sg.querySelectorAll("button");
      const sync = () => bs.forEach(b => b.classList.toggle("on", String(cfg[k]) === b.dataset.v));
      bs.forEach(b => b.onclick = () => { cfg[k] = k === "goal" ? b.dataset.v : +b.dataset.v; sync(); saveCfg(); audio(); sfx.tap(); });
      sync();
    });
    $("contBtn").hidden = !store.save;
    const w = Object.entries(store.wins || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $("wins").textContent = w.length ? "📜 Krallık defteri: " + w.map(([n, c]) => n + " " + c + " 👑").join(" · ") : "";
  }
  function openSetup() { if (G && !G.over) save(); $("over").hidden = true; buildSetup(); $("setup").hidden = false; }
  $("startBtn").onclick = () => {
    audio(); const act = cfg.seats.filter(s => s.type !== "off");
    if (act.length < 2) { $("wins").textContent = "⚠ En az 2 krallık seçmelisin."; sfx.no(); return; }
    $("setup").hidden = true; saveCfg(); newGame(cfg);
    if (!store.seenHelp) { store.seenHelp = 1; persist(); $("help").hidden = false; }
  };
  $("contBtn").onclick = () => { audio(); $("setup").hidden = true; if (!load()) openSetup(); };
  $("menuBtn").onclick = () => { audio(); openSetup(); };
  $("helpBtn").onclick = () => { audio(); $("help").hidden = false; };
  $("helpOk").onclick = () => { $("help").hidden = true; };
  $("againBtn").onclick = () => { audio(); $("over").hidden = true; newGame(cfg); };
  $("setupBtn").onclick = () => { audio(); openSetup(); };

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  openSetup();

  // ---------- test kancası ----------
  window.__zk = {
    get G() { return G; }, get phase() { return phase; }, get sel() { return sel; }, get B() { return B; }, cfg: () => cfg, AIP, WIN, genMap, buildTerr, newGame, update, render, tapTerr, endTurn, aiMove, hitTerr, largestOf, setFast(v) { fast = v; },
    step(sec) { for (let t = 0; t < sec; t += 1 / 30) update(1 / 30); },
    // tamamen bilgisayarlarla anında oyna
    sim(types, size, goal, maxR) {
      fast = true; const c = { seats: types.map((t, i) => ({ name: "P" + i, type: t })), goal: goal || "all", size: size || 8, speed: 2 };
      newGame(c); let guard = 0;
      while (!G.over && G.round <= (maxR || 200) && guard++ < 200000) update(.1);
      fast = false; const r = { over: G.over, round: G.round, owned: G.P.map((p, k) => owned(k).length), alive: G.P.map(p => p.alive), att: G.P.map(p => p.st.att) };
      return r;
    }
  };
})();
