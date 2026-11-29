(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "kaykay-ustasi";

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false, loops = null;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  let nb = null;
  function noiseBuf() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } return nb; }
  function mkLoop(freq, q) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(); s.loop = true; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); return g; }
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); loops = { roll: mkLoop(380, .8), grind: mkLoop(3200, 5) }; } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  function noise(d, vol, freq, q, when) { if (!ac || muted || fast) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when || ac.currentTime; s.buffer = noiseBuf(); f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    ollie() { noise(.06, .25, 1800, 1.5); tone(160, .08, "square", .05); }, land() { noise(.12, .25, 500, 1); tone(90, .1, "sine", .12); },
    flip() { noise(.15, .08, 2500, 2); }, bail() { noise(.4, .3, 300, .7); tone(140, .3, "square", .06, 0, 60); },
    letter() { const t = now(); tone(1175, .1, "square", .05, t); tone(1568, .16, "square", .05, t + .07); },
    bank(m) { const t = now(), b = 523 * Math.pow(1.06, Math.min(12, m)); [0, 4, 7].forEach((s, i) => tone(b * Math.pow(2, s / 12), .2, "triangle", .07, t + i * .06)); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); }, tap() { tone(700, .05, "triangle", .05); },
    finish() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .25, "triangle", .08, t + i * .1)); }
  };
  function setLoop(name, v) { if (!loops) return; loops[name].gain.setTargetAtTime(muted || fast ? 0 : v, ac.currentTime, .05); }
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- kayıt ----------
  let store = { stars: [], best: [], board: 0, shirt: 0, hints: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  const totalStars = () => store.stars.reduce((a, b) => a + (b ? b.filter(Boolean).length : 0), 0);
  const starCount = i => store.stars[i] ? store.stars[i].filter(Boolean).length : 0;

  const PARKS = [
    { n: "Mahalle Parkı", need: 0, sky: ["#7EC8F0", "#D8F0FC"], far: "#9CC8E0", mid: "#5AA05A", ground: "#9AA0AC", top: "#D8DCE4", dark: "#6A707C" },
    { n: "Liman", need: 5, sky: ["#F08A5A", "#FCD49A"], far: "#B86A6A", mid: "#5A4A6A", ground: "#8A7A6A", top: "#C8B8A0", dark: "#5A4A3E" },
    { n: "Neon Şehir", need: 12, sky: ["#141436", "#3A2A6A"], far: "#2A2458", mid: "#1A1A3A", ground: "#3A3A52", top: "#5AF0FF", dark: "#24243A" }
  ];
  const BOARDS = [
    { n: "Temel", c: "#FF6B3D", need: 0 }, { n: "Alev", c: "#E8303A", need: 4 }, { n: "Okyanus", c: "#2A9AE8", need: 9 },
    { n: "Orman", c: "#3DAE5A", need: 15 }, { n: "Neon", c: "#B04AF0", need: 22 }, { n: "Altın", c: "#F2C230", need: 30 }
  ];
  const SHIRTS = ["#2A9AE8", "#E8303A", "#3DAE5A", "#F2C230", "#B04AF0", "#2A2A3A"];
  const RUNNAMES = ["İlk Tur", "Rampa Sokağı", "Ray Yolu", "Mahalle Turu", "Konteyner Hattı", "İskele", "Vinç Altı", "Fener Turu", "Neon Cadde", "Işık Rayları", "Gökdelen Çatısı", "Gece Finali"];

  // ---------- pist üretimi ----------
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let L = null; // aktif pist
  function build(idx) {
    const park = Math.floor(idx / 4), rnd = mulberry(1000 + idx * 97), R = (a, b) => a + rnd() * (b - a);
    const pieces = [], rails = [], obs = [], deco = [];
    let cur = [], cx = 0, cy = 400;
    const pt = (x, y, m) => cur.push({ x, y, m: m || "c" });
    pt(-600, cy); pt(0, cy);
    const flat = l => { if (l > 300 && rnd() < .6) deco.push({ t: "lamp", x: cx + l / 2 }); else if (l > 220 && rnd() < .4) deco.push({ t: "bench", x: cx + l / 2 }); cx += l; pt(cx, cy); };
    const F = {
      kick(h) { h = h || R(34, 52); const l = h * 2.4; for (let k = 1; k <= 8; k++) { const t = k / 8; pt(cx + l * t, cy - h * Math.pow(t, 1.7), "w"); } cx += l; obs.push({ t: "kick", x: cx }); pt(cx + 2, cy, "w"); cx += 2; flat(R(260, 340)); },
      gap() { const w = R(130, 170) + idx * 6; flat(R(160, 220)); pieces.push(cur); obs.push({ t: "gap", x0: cx, x1: cx + w }); cur = []; cx += w; cy += 40; pt(cx, cy); flat(R(260, 340)); },
      rail() { const l = R(220, 340), h = R(40, 52), down = rnd() < .35 ? 34 : 0; flat(140); rails.push({ x1: cx + 40, y1: cy - h, x2: cx + 40 + l, y2: cy - h + down, k: "rail" }); obs.push({ t: "rail", x: cx + 40 }); flat(l + 240); },
      box() { const l = R(200, 280), h = 28; flat(200); pt(cx + 1, cy - h, "b"); cx += 1; rails.push({ x1: cx, y1: cy - h, x2: cx + l, y2: cy - h, k: "ledge" }); obs.push({ t: "box", x: cx }); cx += l; pt(cx, cy - h, "b"); pt(cx + 1, cy, "b"); cx += 1; flat(R(220, 300)); },
      stairs() { const n = 3 + Math.floor(R(0, 3 + park)), x0 = cx, y0 = cy; flat(80); for (let k = 0; k < n; k++) { pt(cx + 1, cy + 22, "s"); cx += 1; cy += 22; cx += 38; pt(cx, cy, "s"); } if (rnd() < .5 + park * .15) { rails.push({ x1: x0 + 70, y1: y0 - 40, x2: cx - 10, y2: cy - 40, k: "rail" }); obs.push({ t: "rail", x: x0 + 70 }); } flat(R(260, 320)); },
      bank() { const d = R(60, 110), l = d * 3.4; for (let k = 1; k <= 10; k++) { const t = k / 10; pt(cx + l * t, cy + d * (1 - Math.cos(Math.PI * t)) / 2); } cx += l; cy += d; flat(R(200, 280)); },
      up() { const d = R(40, 60), l = d * 6; for (let k = 1; k <= 10; k++) { const t = k / 10; pt(cx + l * t, cy - d * (1 - Math.cos(Math.PI * t)) / 2); } cx += l; cy -= d; flat(R(200, 260)); },
      fun() { const h = R(36, 48), l = h * 2.6; for (let k = 1; k <= 8; k++) { const t = k / 8; pt(cx + l * t, cy - h * (1 - Math.cos(Math.PI * t)) / 2, "w"); } cx += l; flat(R(140, 200)); for (let k = 1; k <= 8; k++) { const t = k / 8; pt(cx + l * t, cy - h + h * (1 - Math.cos(Math.PI * t)) / 2, "w"); } cx += l; cy += 0; flat(R(220, 300)); },
      drop() { const h = R(50, 80); flat(200); pt(cx + 1, cy + h); cx += 1; cy += h; obs.push({ t: "drop", x: cx }); flat(R(240, 300)); }
    };
    const pool = [["kick", "kick", "rail", "bank", "fun", "gap", "stairs", "up"], ["kick", "rail", "box", "gap", "stairs", "drop", "bank", "up", "fun"], ["kick", "rail", "box", "gap", "gap", "stairs", "drop", "rail", "up", "box"]][park];
    const n = 12 + idx;
    flat(520);
    const first = idx === 0 ? ["kick", "fun", "gap", "rail", "kick"] : [];
    let last = "";
    for (let k = 0; k < n; k++) {
      let f = first[k] || pool[Math.floor(rnd() * pool.length)];
      if (f === last && rnd() < .7) f = pool[Math.floor(rnd() * pool.length)];
      if (cy > 700 && rnd() < .6) f = "up"; if (cy < 200 && (f === "up")) f = "kick";
      F[f](); last = f;
    }
    flat(300); const finishX = cx + 60; flat(1400); pieces.push(cur);
    return { idx, park, pieces, rails, obs, deco, finishX, letters: [], target: 0, startY: 400 };
  }
  function groundAt(x) {
    const P = L.pieces;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; if (x < p[0].x || x > p[p.length - 1].x) continue;
      let lo = 0, hi = p.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m].x <= x) lo = m; else hi = m; }
      const a = p[lo], b = p[hi], t = (x - a.x) / ((b.x - a.x) || 1), m = (b.y - a.y) / ((b.x - a.x) || 1);
      return { y: a.y + (b.y - a.y) * t, m };
    }
    return null;
  }
  const railY = (r, x) => r.y1 + (r.y2 - r.y1) * (x - r.x1) / (r.x2 - r.x1);

  // ---------- binici fiziği ----------
  const G = 1100, CRUISE = 430, VMAX = 780, PUSH = 380, OLLIE = 480, DT = 1 / 120;
  const TRICKS = { kf: { n: "Kickflip", p: 100, d: .42 }, hf: { n: "Heelflip", p: 120, d: .42 }, tk: { n: "Takla", p: 450, d: .78 } };
  function newRider() { const g = groundAt(60); return { x: 60, y: g.y, v: CRUISE * .7, vx: 0, vy: 0, state: "ground", ang: 0, rail: null, safeX: 60, coyote: 0, buf: 0, trick: null, grabOn: false, grab: 0, airT: 0, chain: [], score: 0, got: 0, bails: 0, bt: 0, push: 0, gaps: {}, grindD: 0, sim: false, ev: [], best: 0, t: 0, fin: false, inv: 0 }; }
  function clone(r) { const c = Object.assign({}, r); c.chain = []; c.ev = []; c.sim = true; c.gaps = Object.assign({}, r.gaps); c.trick = r.trick ? Object.assign({}, r.trick) : null; return c; }
  function ev(r, e, a) { if (!r.sim) r.ev.push([e, a]); }
  function addChain(r, name, pts) {
    let same = 0; for (const c of r.chain) if (c.n === name) same++;
    r.chain.push({ n: name, p: Math.round(pts * Math.pow(.5, same)) });
  }
  const chainVal = r => { let s = 0; for (const c of r.chain) s += c.p; return s * r.chain.length; };
  function bank(r) {
    if (r.airT > .9) addChain(r, "Hava", Math.round(70 * r.airT));
    if (r.chain.length) { const v = chainVal(r); r.score += v; ev(r, "bank", { v, m: r.chain.length, names: r.chain.map(c => c.n) }); if (r.chain.length > r.best) r.best = r.chain.length; r.chain = []; }
  }
  function bail(r) { if (r.state === "bail") return; r.state = "bail"; r.bt = 1.3; r.chain = []; r.bails++; r.trick = null; r.grab = 0; r.rail = null; ev(r, "bail"); r.bvx = r.vx || r.v; r.bvy = (r.vy || 0) - 250; r.bx = r.x; r.by = r.y; r.brot = 0; }
  function ollie(r) {
    if (r.state === "ground" || r.state === "grind" || (r.state === "air" && r.coyote > 0)) {
      if (r.state === "ground") { const g = groundAt(r.x), th = Math.atan(g ? g.m : 0); r.vx = r.v * Math.cos(th); r.vy = r.v * Math.sin(th); }
      else if (r.state === "grind") { const rl = r.rail, th = Math.atan((rl.y2 - rl.y1) / (rl.x2 - rl.x1)); r.vx = r.v * Math.cos(th); r.vy = r.v * Math.sin(th); endGrind(r); }
      r.vy = Math.min(r.vy, 0) - OLLIE; r.state = "air"; r.coyote = 0; r.airT = 0; r.y -= 1; ev(r, "ollie"); return true;
    }
    if (r.state === "air") r.buf = .12;
    return false;
  }
  function endGrind(r) { if (r.grindD > 20) addChain(r, r.rail.k === "ledge" ? "Kenar Kayması" : "Ray Kayması", 80 + Math.round(r.grindD * 1.1)); r.rail = null; r.grindD = 0; }
  function trick(r, k) { if (r.state !== "air" || r.trick || r.airT < .04) return; r.trick = { k, t: 0, d: TRICKS[k].d }; ev(r, "trick"); }
  function landCheck(r, th) {
    if (r.trick && r.trick.t < r.trick.d * .88) return false;
    let d = r.ang - th; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    return Math.abs(d) < .9;
  }
  function step(r) {
    r.t += DT; if (r.inv > 0) r.inv -= DT;
    if (r.state === "bail") {
      r.bt -= DT; r.bvy += G * DT; r.bx += r.bvx * DT * .6; r.by += r.bvy * DT; r.brot += DT * 9; const g = groundAt(r.bx); if (g && r.by > g.y) { r.by = g.y; r.bvy *= -.3; r.bvx *= .8; }
      if (r.bt <= 0) respawn(r); return;
    }
    if (r.state === "done") { r.v = Math.max(0, r.v - 500 * DT); r.x += r.v * DT; const g = groundAt(r.x); if (g) r.y = g.y; return; }
    if (r.trick) { r.trick.t += DT; if (r.trick.t >= r.trick.d && !r.trick.ok) { r.trick.ok = true; addChain(r, TRICKS[r.trick.k].n, TRICKS[r.trick.k].p); } if (r.trick.t >= r.trick.d) r.trick = null; }
    if (r.state === "ground") {
      const g0 = groundAt(r.x); if (!g0) { r.state = "air"; r.vx = r.v; r.vy = 0; return; }
      const th = Math.atan(g0.m); let a = G * Math.sin(th) - 16 - .00022 * r.v * r.v;
      r.push = 0; if (r.v < CRUISE && th < .12) { a += PUSH; r.push = 1; }
      r.v = Math.max(60, Math.min(VMAX, r.v + a * DT));
      const nx = r.x + r.v * Math.cos(th) * DT, g1 = groundAt(nx);
      if (!g1) { r.vx = r.v * Math.cos(th); r.vy = r.v * Math.sin(th); r.x = nx; r.y = g0.y + g0.m * (nx - r.x); r.state = "air"; r.coyote = .1; r.airT = 0; return; }
      if (g1.y < r.y - 12) { bail(r); return; }
      const th1 = Math.atan(g1.m);
      if (th1 - th > .32 && r.v > 140) { r.vx = r.v * Math.cos(th); r.vy = r.v * Math.sin(th); r.x = nx; r.y = r.y + Math.tan(th) * (r.v * Math.cos(th) * DT); r.state = "air"; r.coyote = .1; r.airT = 0; return; }
      r.x = nx; r.y = g1.y; r.ang += (th1 - r.ang) * Math.min(1, DT * 18);
      if (Math.abs(g1.m) < .15) r.safeX = r.x;
      if (r.buf > 0) { r.buf = 0; ollie(r); }
    } else if (r.state === "grind") {
      const rl = r.rail, th = Math.atan((rl.y2 - rl.y1) / (rl.x2 - rl.x1));
      r.v = Math.max(120, Math.min(VMAX, r.v + (G * Math.sin(th) - 30) * DT));
      const dx = r.v * Math.cos(th) * DT; r.x += dx; r.grindD += dx; r.ang += (th - r.ang) * Math.min(1, DT * 18);
      if (r.x >= rl.x2) { r.vx = r.v * Math.cos(th); r.vy = r.v * Math.sin(th); endGrind(r); r.state = "air"; r.coyote = .08; r.airT = 0; r.y = rl.y2; return; }
      r.y = railY(rl, r.x);
      if (r.buf > 0) { r.buf = 0; ollie(r); }
    } else if (r.state === "air") {
      r.airT += DT; if (r.coyote > 0) r.coyote -= DT; if (r.buf > 0) r.buf -= DT;
      if (r.grabOn && !r.trick) r.grab += DT; else if (r.grab > 0 && !r.grabOn) { if (r.grab > .12) addChain(r, "Grab", 60 + Math.round(r.grab * 260)); r.grab = 0; }
      const px = r.x, py = r.y; r.vy += G * DT; r.x += r.vx * DT; r.y += r.vy * DT;
      r.ang += (0 - r.ang) * Math.min(1, DT * 2.2);
      for (const o of L.obs) if (o.t === "gap" && !r.gaps[o.x0] && px < o.x1 && r.x >= o.x1 && r.y < groundAt(o.x1 + 1).y + 5) { r.gaps[o.x0] = 1; addChain(r, "Boşluk", 150); }
      if (r.vy > 0) for (const rl of L.rails) {
        if (r.x < rl.x1 || r.x > rl.x2 - 8) continue; const ry = railY(rl, r.x), pry = railY(rl, Math.max(rl.x1, px));
        if (py <= pry + 3 && r.y >= ry) {
          if (!landCheck(r, Math.atan((rl.y2 - rl.y1) / (rl.x2 - rl.x1)))) { bail(r); return; }
          if (r.grab > .12) addChain(r, "Grab", 60 + Math.round(r.grab * 260)); r.grab = 0;
          r.state = "grind"; r.rail = rl; r.y = ry; r.grindD = 0; const th = Math.atan((rl.y2 - rl.y1) / (rl.x2 - rl.x1)); r.v = Math.max(200, r.vx * Math.cos(th) + r.vy * Math.sin(th)); ev(r, "grind"); return;
        }
      }
      const g = groundAt(r.x);
      if (g && r.y >= g.y) {
        if (r.y - g.y > 20) { const gp = groundAt(px); if (!gp || py < gp.y + 2) { bail(r); return; } }
        const th = Math.atan(g.m);
        if (!landCheck(r, th)) { r.y = g.y; bail(r); return; }
        if (r.grab > .12) addChain(r, "Grab", 60 + Math.round(r.grab * 260)); r.grab = 0;
        r.state = "ground"; r.y = g.y; r.v = Math.max(100, r.vx * Math.cos(th) + r.vy * Math.sin(th)); r.trick = null;
        ev(r, "land", r.airT); bank(r); r.airT = 0;
        if (r.buf > 0) { r.buf = 0; ollie(r); }
        return;
      }
      if (r.y > lowY() + 500) bail(r);
    }
    if (!r.fin && r.x >= L.finishX && r.state !== "bail") { r.fin = true; if (r.state === "air" || r.state === "grind") { } bank(r); ev(r, "finish"); }
    if (r.fin && r.state === "ground") r.state = "done";
  }
  let lowCache = null;
  function lowY() { if (lowCache === null || lowCache.L !== L) { let m = -1e9; for (const p of L.pieces) for (const q of p) m = Math.max(m, q.y); lowCache = { L, v: m }; } return lowCache.v; }
  function respawn(r) {
    let x = Math.min(r.safeX, r.bx - 120); let g = groundAt(x);
    for (let k = 0; k < 60 && (!g || Math.abs(g.m) > .15 || L.obs.some(o => o.t === "gap" && x > o.x0 - 60 && x < o.x1)); k++) { x -= 25; g = groundAt(x); }
    if (!g) { x = 60; g = groundAt(x); }
    r.x = x; r.y = g.y; r.v = CRUISE * .85; r.state = "ground"; r.ang = 0; r.inv = 1; r.trick = null; r.grab = 0; r.buf = 0; ev(r, "respawn");
  }

  // ---------- bot (ayar ve test için) ----------
  function simFuture(r, doOllie, T) {
    const c = clone(r); if (doOllie && !ollie(c)) return { crash: false, grind: false, air: 0, noop: true };
    let grind = false, air = 0, landed = false, landT = -1;
    for (let t = 0; t < T; t += DT) {
      const s0 = c.state; step(c);
      if (c.state === "bail") return { crash: true, grind, air, landT };
      if (c.state === "grind" && s0 === "air") grind = true;
      if (c.state === "air") air += DT;
      if (s0 === "air" && c.state !== "air" && landT < 0) landT = t;
    }
    return { crash: false, grind, air, landT };
  }
  function botControl(r, k, tick) {
    if (r.state === "ground" || r.state === "grind") {
      if (tick % 4) return;
      const A = simFuture(r, false, 1.2);
      let go = false;
      if (A.crash) { const B = simFuture(r, true, 1.8); go = !B.crash; }
      else {
        const nk = L.obs.find(o => o.t === "kick" && o.x - r.x >= 0 && o.x - r.x < 14);
        const nearEnd = r.state === "grind" && r.rail.x2 - r.x < 14;
        if (nk || nearEnd || (!A.grind && r.state === "ground")) {
          const B = simFuture(r, true, 1.8);
          if (!B.crash && (nk || nearEnd || (B.grind && !A.grind))) go = true;
        }
      }
      if (go) ollie(r);
    } else if (r.state === "air" && !r.trick) {
      if (tick % 3) return;
      const c = clone(r); c.grabOn = false; let T = 0; while (c.state === "air" && T < 3) { step(c); T += DT; }
      if (c.state === "bail") return;
      if (T > .9 && !r.grabOn) trick(r, "tk");
      else if (T > .5 && !r.grabOn) trick(r, k.alt ? "kf" : "hf"), k.alt = !k.alt;
      else if (T > .3) r.grabOn = true;
      if (r.grabOn && T < .12) r.grabOn = false;
    }
  }
  function runBot(idx, record) {
    L = build(idx); const r = newRider(); r.sim = true; const k = {}; let tick = 0; const path = [];
    while (!r.fin && r.t < 120) { botControl(r, k, tick++); step(r); if (record && r.state === "air" && tick % 6 === 0) path.push([r.x, r.y]); }
    return { L, r, path };
  }
  function prepare(idx) {
    const res = runBot(idx, true), Lv = res.L, path = res.path;
    // harfler: botun hava yolu üzerinde eşit aralıklarla
    const air = path.filter(p => p[0] > 300 && p[0] < Lv.finishX - 200), letters = [];
    const want = "KAYKAY";
    if (air.length >= 6) {
      const span = (air[air.length - 1][0] - air[0][0]) / 6; let lastX = -1e9, j = 0;
      for (const p of air) { if (j >= 6) break; if (p[0] - lastX >= span * .8) { const g = groundAt(p[0]); if (g && g.y - p[1] < 30) continue; letters.push({ x: p[0], y: p[1] - 36, ch: want[j], got: false }); lastX = p[0]; j++; } }
    }
    let x = 500; while (letters.length < 6) { const g = groundAt(x); if (g) letters.push({ x, y: g.y - 36, ch: want[letters.length], got: false }); x += 700; }
    letters.sort((a, b) => a.x - b.x); letters.forEach((l, i) => l.ch = want[i]);
    Lv.letters = letters; Lv.target = Math.max(600, Math.round(res.r.score * .45 / 50) * 50); Lv.botScore = res.r.score; Lv.botBails = res.r.bails;
    L = Lv; return Lv;
  }

  // ---------- oyun durumu ----------
  let state = "map", R1 = null, paused = false, acc = 0, clock = 0, camX = 0, camY = 0, shake = 0;
  let pops = [], parts = [], combo = null, res = null, hint = null, touchUI = false;
  const keys = {};
  function startRun(idx) {
    prepare(idx); R1 = newRider(); state = "play"; paused = false; acc = 0; pops = []; parts = []; combo = null; res = null; hint = null;
    camX = R1.x - 300; camY = R1.y - 380; setPauseIcon();
  }
  function finishRun() {
    const r = R1, got = L.letters.filter(l => l.got).length;
    const st = [true, r.score >= L.target, got === 6];
    const old = store.stars[L.idx] || [false, false, false];
    store.stars[L.idx] = st.map((v, i) => v || old[i]);
    store.best[L.idx] = Math.max(store.best[L.idx] || 0, r.score); persist();
    res = { st, got, t: 0, score: r.score, best: store.best[L.idx], newBest: r.score >= store.best[L.idx] && r.score > 0, combo: r.best, bails: r.bails };
    state = "result"; setLoop("roll", 0); setLoop("grind", 0);
  }
  const runUnlocked = i => { const p = Math.floor(i / 4); if (totalStars() < PARKS[p].need) return false; return i % 4 === 0 || starCount(i - 1) > 0; };

  // ---------- giriş ----------
  function doOllie() { if (state === "play" && !paused && R1) ollie(R1); }
  function doTrick(k) { if (state === "play" && !paused && R1) trick(R1, k); }
  const KMAP = { ArrowLeft: "kf", KeyA: "kf", ArrowRight: "hf", KeyD: "hf", ArrowDown: "tk", KeyS: "tk" };
  addEventListener("keydown", e => {
    if (e.repeat) return; audio();
    if (e.code === "Space" || e.code === "KeyW" && false) { e.preventDefault(); if (state === "play") { if (paused) togglePause(); else doOllie(); } else if (state === "result") { startRun(L.idx); } return; }
    if (KMAP[e.code]) { e.preventDefault(); doTrick(KMAP[e.code]); }
    if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); if (R1) R1.grabOn = true; }
    if (e.code === "KeyP" || e.code === "Escape") togglePause();
    if (e.code === "KeyR" && state === "play") startRun(L.idx);
  });
  addEventListener("keyup", e => { if ((e.code === "ArrowUp" || e.code === "KeyW") && R1) R1.grabOn = false; });
  const TB = { jump: { x: 92, y: 500, r: 64 }, kf: { x: 790, y: 490, r: 38 }, hf: { x: 900, y: 490, r: 38 }, grab: { x: 845, y: 430, r: 38 }, tk: { x: 845, y: 550, r: 38 } };
  const held = {};
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e); if (e.pointerType !== "mouse") touchUI = true;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (state === "map") return mapClick(x, y);
    if (state === "garage") return garageClick(x, y);
    if (state === "result") return resultClick(x, y);
    if (state !== "play") return;
    if (paused) { togglePause(); return; }
    if (touchUI) {
      for (const k in TB) { const b = TB[k]; if (Math.hypot(x - b.x, y - b.y) < b.r + 12) { held[e.pointerId] = k; if (k === "jump") doOllie(); else if (k === "grab") { if (R1) R1.grabOn = true; } else doTrick(k); return; } }
      if (x < 480) { held[e.pointerId] = "jump"; doOllie(); }
    } else doOllie();
  });
  const rel = e => { const k = held[e.pointerId]; if (k === "grab" && R1) R1.grabOn = false; delete held[e.pointerId]; };
  cv.addEventListener("pointerup", rel); cv.addEventListener("pointercancel", rel);
  function setPauseIcon() { const b = document.getElementById("pauseBtn"); b.textContent = paused ? "▶" : "❚❚"; b.setAttribute("aria-label", paused ? "Devam et" : "Duraklat"); }
  function togglePause() { if (state !== "play") return; paused = !paused; setPauseIcon(); if (paused) { setLoop("roll", 0); setLoop("grind", 0); } }
  document.getElementById("pauseBtn").onclick = () => { audio(); togglePause(); };
  document.getElementById("mapBtn").onclick = () => { audio(); state = "map"; paused = false; setPauseIcon(); setLoop("roll", 0); setLoop("grind", 0); };

  // harita / garaj / sonuç tıklamaları
  const parkRect = p => ({ x: 24 + p * 312, y: 84, w: 288, h: 392 });
  const runRect = i => { const p = Math.floor(i / 4), k = i % 4, pr = parkRect(p); return { x: pr.x + 14 + (k % 2) * 133, y: pr.y + 150 + Math.floor(k / 2) * 116, w: 126, h: 106 }; };
  const GAR = { x: 330, y: 500, w: 300, h: 60 };
  function mapClick(x, y) {
    for (let i = 0; i < 12; i++) if (inR(x, y, runRect(i))) { if (runUnlocked(i)) { sfx.tap(); startRun(i); } else { tone(200, .12, "square", .05); flashMsg = { t: 0, m: totalStars() < PARKS[Math.floor(i / 4)].need ? "Bu park için " + PARKS[Math.floor(i / 4)].need + " ★ gerekli" : "Önce önceki pisti bitir" }; } return; }
    if (inR(x, y, GAR)) { sfx.tap(); state = "garage"; }
  }
  let flashMsg = null;
  const boardRect = i => ({ x: 380 + (i % 3) * 186, y: 110 + Math.floor(i / 3) * 150, w: 172, h: 136 });
  const shirtRect = i => ({ x: 400 + i * 84, y: 430, w: 64, h: 52 });
  const BACKB = { x: 24, y: 520, w: 160, h: 56 };
  function garageClick(x, y) {
    for (let i = 0; i < BOARDS.length; i++) if (inR(x, y, boardRect(i))) { if (totalStars() >= BOARDS[i].need) { store.board = i; persist(); sfx.tap(); } else tone(200, .12, "square", .05); return; }
    for (let i = 0; i < SHIRTS.length; i++) if (inR(x, y, shirtRect(i))) { store.shirt = i; persist(); sfx.tap(); return; }
    if (inR(x, y, BACKB)) { sfx.tap(); state = "map"; }
  }
  const RB = [{ k: "map", x: 250, y: 470, w: 140, h: 70 }, { k: "again", x: 410, y: 470, w: 140, h: 70 }, { k: "next", x: 570, y: 470, w: 140, h: 70 }];
  function resultClick(x, y) {
    if (res.t < .8) return;
    for (const b of RB) if (inR(x, y, b)) {
      sfx.tap();
      if (b.k === "map") state = "map"; else if (b.k === "again") startRun(L.idx);
      else { const n = L.idx + 1; if (n < 12 && runUnlocked(n)) startRun(n); else state = "map"; }
    }
  }

  // ---------- güncelleme ----------
  function handleEvents(r) {
    for (const [e, a] of r.ev) {
      if (e === "ollie") { sfx.ollie(); dust(r.x, r.y, 6); }
      else if (e === "land") { sfx.land(); dust(r.x, r.y, a > .6 ? 14 : 6); if (a > 1) shake = .2; }
      else if (e === "trick") sfx.flip();
      else if (e === "grind") { noise(.08, .2, 3000, 2); }
      else if (e === "bail") { sfx.bail(); shake = .35; combo = null; pop("Düştün!", "#FF6B6B"); }
      else if (e === "bank") { sfx.bank(a.m); combo = { names: a.names, v: a.v, m: a.m, t: 0, banked: true }; pop("+" + a.v, "#FFD23F", a.m > 2); }
      else if (e === "finish") sfx.finish();
    }
    r.ev.length = 0;
  }
  function pop(t, col, big) { pops.push({ t: 0, m: t, col, big }); if (pops.length > 4) pops.shift(); }
  function dust(x, y, n) { for (let k = 0; k < n; k++) parts.push({ x: x + (Math.random() - .5) * 30, y, vx: (Math.random() - .5) * 120, vy: -Math.random() * 90, t: 0, life: .5, col: "rgba(220,220,230,.8)", r: 3 + Math.random() * 3 }); }
  function update(dt) {
    clock += dt; if (flashMsg && (flashMsg.t += dt) > 2) flashMsg = null;
    pops = pops.filter(p => (p.t += dt) < 1.3);
    parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; return p.t < p.life; });
    if (res) res.t += dt;
    if (state !== "play" || paused) return;
    acc += dt; let n = 0;
    while (acc >= DT && n++ < 12) {
      acc -= DT; step(R1); handleEvents(R1);
      for (const l of L.letters) if (!l.got && Math.hypot(l.x - R1.x, l.y - (R1.y - 36)) < 42 && R1.state !== "bail") { l.got = true; R1.got++; sfx.letter(); pop(l.ch + "!", "#5AF0FF"); for (let k = 0; k < 10; k++) parts.push({ x: l.x, y: l.y, vx: (Math.random() - .5) * 240, vy: (Math.random() - .5) * 240, t: 0, life: .6, col: "#5AF0FF", r: 3 }); }
      if (R1.state === "grind" && Math.random() < .5) parts.push({ x: R1.x - 10, y: R1.y, vx: -80 - Math.random() * 120, vy: -Math.random() * 120, t: 0, life: .35, col: Math.random() < .5 ? "#FFD23F" : "#FF8A3D", r: 2 });
    }
    if (acc > DT * 12) acc = 0;
    if (combo && (combo.t += dt) > 1.6) combo = null;
    if (R1.chain.length && R1.state !== "bail") combo = { names: R1.chain.map(c => c.n), v: chainVal(R1), m: R1.chain.length, t: 0, banked: false };
    setLoop("roll", R1.state === "ground" ? Math.min(.12, R1.v / 4000) : 0); setLoop("grind", R1.state === "grind" ? .07 : 0);
    // kamera
    const tx = (R1.state === "bail" ? R1.bx : R1.x) - 330 + Math.min(120, (R1.v || 0) * .12), ty = (R1.state === "bail" ? R1.by : R1.y) - 360;
    camX += (tx - camX) * Math.min(1, dt * 6); camY += (ty - camY) * Math.min(1, dt * 3.5);
    if (shake > 0) shake -= dt;
    // ipuçları
    for (const o of L.obs) { if (store.hints[o.t] || o.t === "drop") continue; const dx = (o.x !== undefined ? o.x : o.x0) - R1.x; if (dx > 0 && dx < 520) { store.hints[o.t] = 1; persist(); hint = { t: 0, m: { kick: "Rampanın ucunda ZIPLA: daha yükseğe uçarsın!", gap: "Boşluk geliyor! Kenarda ZIPLA", rail: "Raya zıpla ve üstüne in: kayarsın!", box: "Kutuya çarpma! Zıpla, kenarında kay" }[o.t] }; } }
    if (!store.hints.trick && R1.state === "air" && R1.airT > .25) { store.hints.trick = 1; persist(); hint = { t: 0, m: touchUI ? "Havadayken sağdaki tuşlarla numara at!" : "Havada: ← Kickflip · → Heelflip · ↑ Grab · ↓ Takla" }; }
    if (hint && (hint.t += dt) > 3.5) hint = null;
    if (R1.state === "done" && !res) { R1.doneT = (R1.doneT || 0) + dt; if (R1.doneT > 1.1) finishRun(); }
  }

  // ---------- çizim ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
  const hash = n => { n = (n * 374761393 + 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  function drawBG(P, cx, cy) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const pk = PARKS.indexOf(P);
    if (pk === 2) { ctx.fillStyle = "#fff"; for (let k = 0; k < 60; k++) { const x = (hash(k) * 1400 - cx * .05) % 1400; ctx.globalAlpha = .3 + hash(k + 99) * .6; ctx.fillRect((x + 1400) % 1400 - 200, hash(k + 7) * 300, 2, 2); } ctx.globalAlpha = 1; ctx.fillStyle = "#F4F0D0"; ctx.beginPath(); ctx.arc(780, 90, 34, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = pk === 1 ? "#FFE8A0" : "#FFF6C8"; ctx.globalAlpha = .9; ctx.beginPath(); ctx.arc(pk === 1 ? 700 : 800, pk === 1 ? 300 : 90, pk === 1 ? 60 : 44, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    const hy = 420 - cy * .08;
    // uzak katman
    ctx.fillStyle = P.far; const o1 = cx * .15;
    for (let k = Math.floor(o1 / 70) - 1; k < Math.floor(o1 / 70) + 16; k++) { const h = 80 + hash(k) * 160, x = k * 70 - o1; ctx.fillRect(x, hy - h, 62, h + 400); if (pk === 2) { ctx.fillStyle = ["#FF4AD8", "#5AF0FF", "#FFD23F"][k % 3]; ctx.globalAlpha = .55; for (let w = 0; w < 6; w++) if (hash(k * 9 + w) > .5) ctx.fillRect(x + 8 + (w % 3) * 18, hy - h + 14 + Math.floor(w / 3) * 26, 8, 12); ctx.globalAlpha = 1; ctx.fillStyle = P.far; } }
    // orta katman
    const o2 = cx * .4, my = hy + 60 - cy * .1;
    for (let k = Math.floor(o2 / 160) - 1; k < Math.floor(o2 / 160) + 8; k++) {
      const x = k * 160 - o2 + hash(k + 5) * 60, s = .8 + hash(k + 3) * .5;
      if (pk === 0) { ctx.fillStyle = "#7A5A3A"; ctx.fillRect(x - 6, my - 40 * s, 12, 80); ctx.fillStyle = hash(k) > .5 ? P.mid : "#6AB86A"; ctx.beginPath(); ctx.arc(x, my - 60 * s, 40 * s, 0, 7); ctx.arc(x - 26 * s, my - 40 * s, 28 * s, 0, 7); ctx.arc(x + 26 * s, my - 40 * s, 28 * s, 0, 7); ctx.fill(); }
      else if (pk === 1) { if (hash(k) > .6) { ctx.strokeStyle = P.mid; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, my + 60); ctx.lineTo(x, my - 200 * s); ctx.lineTo(x + 140 * s, my - 200 * s); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 120 * s, my - 200 * s); ctx.lineTo(x + 120 * s, my - 100 * s); ctx.stroke(); } else { ctx.fillStyle = ["#C84A3A", "#3A7AB8", "#E8A83A", "#4A9A6A"][k & 3]; ctx.fillRect(x - 50, my - 40, 100, 50); ctx.fillStyle = "rgba(0,0,0,.15)"; for (let j = 0; j < 8; j++) ctx.fillRect(x - 46 + j * 12, my - 36, 4, 42); } }
      else { ctx.fillStyle = P.mid; ctx.fillRect(x - 40, my - 120 * s, 80, 200); ctx.strokeStyle = ["#FF4AD8", "#5AF0FF", "#9AFF5A"][k % 3]; ctx.lineWidth = 3; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10; rr(x - 28, my - 100 * s, 56, 26, 6); ctx.stroke(); ctx.shadowBlur = 0; }
    }
  }
  function drawWorld(P) {
    const cx = camX, cy = camY;
    // dekor (zeminin arkasında)
    for (const d of L.deco) {
      const sx = d.x - cx; if (sx < -60 || sx > W + 60) continue; const g = groundAt(d.x); if (!g) continue; const sy = g.y - cy;
      if (d.t === "lamp") { ctx.fillStyle = "#4A4A5A"; ctx.fillRect(sx - 3, sy - 130, 6, 130); ctx.fillRect(sx - 3, sy - 130, 26, 5); ctx.fillStyle = PARKS.indexOf(P) === 2 ? "#FFF6A0" : "#FFF"; ctx.beginPath(); ctx.arc(sx + 22, sy - 122, 7, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = "#8A5A3A"; ctx.fillRect(sx - 30, sy - 22, 60, 6); ctx.fillRect(sx - 30, sy - 36, 60, 5); ctx.fillStyle = "#4A4A5A"; ctx.fillRect(sx - 26, sy - 22, 4, 22); ctx.fillRect(sx + 22, sy - 22, 4, 22); }
    }
    // boşluk çukurları
    for (const o of L.obs) if (o.t === "gap") { const a = groundAt(o.x0 - 1), b = groundAt(o.x1 + 1); if (!a || !b || o.x1 < cx - 20 || o.x0 > cx + W + 20) continue; const y = Math.max(a.y, b.y) + 70 - cy; const gp = ctx.createLinearGradient(0, y, 0, y + 200); gp.addColorStop(0, PARKS.indexOf(P) === 1 ? "#2A6A9A" : "#2A2A3A"); gp.addColorStop(1, "#101018"); ctx.fillStyle = gp; ctx.fillRect(o.x0 - cx - 2, y, o.x1 - o.x0 + 4, H + 600); }
    // zemin
    for (const p of L.pieces) {
      if (p[p.length - 1].x < cx - 50 || p[0].x > cx + W + 50) continue;
      ctx.beginPath(); let started = false, lastX = 0;
      for (const q of p) { if (q.x < cx - 200 && !started) { continue; } if (!started) { ctx.moveTo(q.x - cx, q.y - cy); started = true; } else ctx.lineTo(q.x - cx, q.y - cy); lastX = q.x; if (q.x > cx + W + 200) break; }
      if (!started) continue;
      ctx.lineTo(lastX - cx, H + 600); const fx = Math.max(p[0].x, cx - 200); ctx.lineTo(fx - cx, H + 600); ctx.closePath();
      const gg = ctx.createLinearGradient(0, 300 - cy * 0 + 0, 0, H); gg.addColorStop(0, P.ground); gg.addColorStop(1, P.dark); ctx.fillStyle = gg; ctx.fill();
      ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 14; ctx.beginPath(); let st2 = false;
      for (const q of p) { if (q.x < cx - 200 || q.x > cx + W + 200) continue; if (!st2) { ctx.moveTo(q.x - cx, q.y - cy + 12); st2 = true; } else ctx.lineTo(q.x - cx, q.y - cy + 12); } ctx.stroke();
      ctx.strokeStyle = "rgba(0,0,0,.07)"; ctx.lineWidth = 2; for (let x = Math.floor((cx - 100) / 140) * 140; x < cx + W + 100; x += 140) { const g = groundAt(x); if (g && x >= p[0].x && x <= p[p.length - 1].x) { ctx.beginPath(); ctx.moveTo(x - cx, g.y - cy + 20); ctx.lineTo(x - cx, g.y - cy + 60); ctx.stroke(); } }
      ctx.restore();
      // üst kenar malzemeye göre
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1], b = p[i]; if (b.x < cx - 20 || a.x > cx + W + 20) continue;
        const m = b.m; ctx.lineCap = "round";
        ctx.strokeStyle = m === "w" ? "#C8843A" : m === "b" ? "#F2C230" : m === "s" ? "#C8CCD6" : P.top; ctx.lineWidth = m === "c" ? 5 : 7;
        if (PARKS.indexOf(P) === 2 && m === "c") { ctx.shadowColor = P.top; ctx.shadowBlur = 8; }
        ctx.beginPath(); ctx.moveTo(a.x - cx, a.y - cy); ctx.lineTo(b.x - cx, b.y - cy); ctx.stroke(); ctx.shadowBlur = 0;
      }
    }
    // rampaların ahşap gövdesi çizgileri
    // raylar
    for (const rl of L.rails) {
      if (rl.x2 < cx - 20 || rl.x1 > cx + W + 20) continue;
      if (rl.k === "rail") {
        ctx.strokeStyle = "#5A5A6A"; ctx.lineWidth = 4;
        for (let x = rl.x1 + 10; x < rl.x2; x += 90) { const g = groundAt(x); if (g) { ctx.beginPath(); ctx.moveTo(x - cx, railY(rl, x) - cy); ctx.lineTo(x - cx, g.y - cy); ctx.stroke(); } }
        ctx.strokeStyle = PARKS.indexOf(P) === 2 ? "#FF4AD8" : "#E8E8F0"; ctx.lineWidth = 6; ctx.lineCap = "round"; if (PARKS.indexOf(P) === 2) { ctx.shadowColor = "#FF4AD8"; ctx.shadowBlur = 12; }
        ctx.beginPath(); ctx.moveTo(rl.x1 - cx, rl.y1 - cy); ctx.lineTo(rl.x2 - cx, rl.y2 - cy); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rl.x1 - cx, rl.y1 - cy - 2); ctx.lineTo(rl.x2 - cx, rl.y2 - cy - 2); ctx.stroke();
      } else {
        ctx.fillStyle = "#4A5A8A"; ctx.fillRect(rl.x1 - cx, rl.y1 - cy, rl.x2 - rl.x1, 28);
        ctx.fillStyle = "rgba(255,255,255,.12)"; for (let x = rl.x1 + 20; x < rl.x2 - 20; x += 50) ctx.fillRect(x - cx, rl.y1 - cy + 8, 30, 4);
        ctx.fillStyle = ["#FF4AD8", "#5AF0FF", "#FFD23F"][Math.floor(rl.x1) % 3]; ctx.font = "900 14px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = .7; ctx.fillText("KAY!", (rl.x1 + rl.x2) / 2 - cx, rl.y1 - cy + 17); ctx.globalAlpha = 1;
      }
    }
    // boşluk uyarıları
    for (const o of L.obs) if (o.t === "gap") { const sx = o.x0 - cx; if (sx < -40 || sx > W + 40) continue; const g = groundAt(o.x0 - 30); if (!g) continue; const sy = g.y - cy; ctx.fillStyle = "#FF8A1A"; ctx.beginPath(); ctx.moveTo(sx - 40, sy); ctx.lineTo(sx - 30, sy - 26); ctx.lineTo(sx - 20, sy); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(sx - 34, sy - 14, 8, 4); }
    // bitiş
    { const sx = L.finishX - cx, g = groundAt(L.finishX); if (g && sx > -100 && sx < W + 100) { const sy = g.y - cy; ctx.fillStyle = "#3A3A4A"; ctx.fillRect(sx - 4, sy - 170, 8, 170); ctx.fillRect(sx + 156, sy - 170, 8, 170); for (let j = 0; j < 16; j++) for (let q = 0; q < 3; q++) { ctx.fillStyle = (j + q) % 2 ? "#fff" : "#222"; ctx.fillRect(sx + j * 10, sy - 170 + q * 10, 10, 10); } } }
    // harfler
    for (const l of L.letters) {
      if (l.got) continue; const sx = l.x - cx, sy = l.y - cy + Math.sin(clock * 3 + l.x) * 4; if (sx < -40 || sx > W + 40) continue;
      ctx.fillStyle = "rgba(90,240,255,.25)"; ctx.beginPath(); ctx.arc(sx, sy, 24, 0, 7); ctx.fill();
      ctx.fillStyle = "#1E2136"; ctx.beginPath(); ctx.arc(sx, sy, 18, 0, 7); ctx.fill(); ctx.strokeStyle = "#5AF0FF"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#5AF0FF"; ctx.font = "900 20px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(l.ch, sx, sy + 1);
    }
  }
  function drawBoard(bc, flip, flipSign) {
    // flip: 0..1 (tahta kendi ekseninde döner)
    const ph = flip * Math.PI * 2, s = Math.cos(ph);
    ctx.save(); ctx.translate(0, -9); ctx.scale(1, Math.max(.12, Math.abs(s)) * (s < 0 ? -1 : 1));
    ctx.fillStyle = s >= 0 ? "#2A2A30" : bc; rr(-29, -3, 58, 6, 3); ctx.fill();
    if (s < 0) { ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(-14, -1, 28, 2); }
    ctx.fillStyle = bc; ctx.fillRect(-29, 2, 58, 2);
    ctx.restore();
    if (Math.abs(s) > .4) { ctx.fillStyle = "#F2F2E8"; ctx.beginPath(); ctx.arc(-17, -3 * Math.sign(s || 1) + (s < 0 ? -12 : 0), 4, 0, 7); ctx.arc(17, -3 * Math.sign(s || 1) + (s < 0 ? -12 : 0), 4, 0, 7); ctx.fill(); }
  }
  function limb(x1, y1, x2, y2, x3, y3, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke(); }
  function drawRider(r, sx, sy, scale) {
    const bc = BOARDS[store.board].c, shirt = SHIRTS[store.shirt];
    if (r.state === "bail") {
      ctx.save(); ctx.translate(r.bx - camX, r.by - camY); ctx.rotate(r.brot);
      limb(0, 0, -10, 16, -18, 28, 7, "#2A3A5A"); limb(0, 0, 12, 14, 14, 30, 7, "#2A3A5A"); ctx.fillStyle = shirt; rr(-9, -30, 18, 32, 7); ctx.fill(); limb(0, -24, -18, -14, -26, -4, 6, shirt);
      ctx.fillStyle = "#F2C6A0"; ctx.beginPath(); ctx.arc(2, -40, 11, 0, 7); ctx.fill(); ctx.fillStyle = bc; ctx.beginPath(); ctx.arc(2, -43, 12, Math.PI, 0); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(r.bx + 40 - camX, r.by - 20 - camY); ctx.rotate(-r.brot * 1.3); drawBoard(bc, 0); ctx.restore();
      return;
    }
    ctx.save(); ctx.translate(sx, sy); if (scale) ctx.scale(scale, scale);
    let ang = r.ang, flip = 0;
    if (r.trick) { const t = Math.min(1, r.trick.t / r.trick.d); if (r.trick.k === "tk") ang -= t * Math.PI * 2; else flip = r.trick.k === "kf" ? t : -t; }
    ctx.rotate(ang);
    if (r.inv > 0 && Math.floor(clock * 14) % 2) ctx.globalAlpha = .5;
    const air = r.state === "air", grab = air && r.grabOn && !r.trick, c = air ? (grab ? 1 : .7) : r.state === "grind" ? .5 : .25 + (r.push ? .1 : 0);
    ctx.save(); if (flip) ctx.translate(0, -16 * Math.sin(Math.abs(flip) * Math.PI)); drawBoard(bc, flip); ctx.restore();
    const hipY = -40 + 16 * c, shY = hipY - 30, pushK = r.push && !air ? Math.sin(clock * 9) : 0;
    const legC = "#2A3A5A";
    // arka bacak (itme)
    if (r.push && !air && r.state === "ground") limb(-4, hipY, -14 + pushK * 6, hipY + 20, -22 + pushK * 16, 2, 8, legC);
    else limb(-4, hipY, -18, hipY + 16 - c * 6, -13, -12, 8, legC);
    limb(4, hipY, 16, hipY + 14 - c * 6, 13, -12, 8, legC);
    // ayakkabılar
    ctx.fillStyle = "#F2F2F2"; if (!(r.push && !air && r.state === "ground")) { rr(-21, -16, 14, 6, 3); ctx.fill(); } rr(7, -16, 14, 6, 3); ctx.fill();
    // gövde
    ctx.fillStyle = shirt; rr(-9, shY, 20, hipY - shY + 4, 8); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-5, shY + 6, 4, hipY - shY - 8);
    // kollar
    if (grab) { limb(4, shY + 6, 16, hipY, 20, -10, 6, shirt); limb(-2, shY + 6, -22, shY - 4, -34, shY - 16, 6, shirt); }
    else if (air) { limb(4, shY + 6, 22, shY - 2, 32, shY - 16, 6, shirt); limb(-2, shY + 6, -20, shY - 2, -30, shY - 16, 6, shirt); }
    else { limb(4, shY + 6, 20, shY + 14, 30, shY + 8, 6, shirt); limb(-2, shY + 6, -18, shY + 14, -28, shY + 22, 6, shirt); }
    // kafa + kask
    const hx = 3, hy = shY - 12;
    ctx.fillStyle = "#F2C6A0"; ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 7); ctx.fill();
    ctx.fillStyle = bc; ctx.beginPath(); ctx.arc(hx, hy - 2, 12.5, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); ctx.fillRect(hx - 1, hy - 4, 15, 4);
    ctx.fillStyle = "#2A1A20"; ctx.beginPath(); ctx.arc(hx + 6, hy + 1, 1.8, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8A3A2A"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(hx + 5, hy + 5, 3, .2, 1.6); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawHUD() {
    const r = R1;
    ctx.fillStyle = "rgba(20,22,40,.55)"; rr(10, 10, 210, 56, 12); ctx.fill();
    ctx.fillStyle = "#FFD23F"; ctx.font = "900 30px Rubik,sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(r.score.toLocaleString("tr-TR"), 22, 32);
    ctx.fillStyle = "#fff"; ctx.font = "500 12px Rubik,sans-serif"; ctx.fillText("Hedef " + L.target.toLocaleString("tr-TR") + (r.score >= L.target ? " ✓" : ""), 22, 55);
    // harfler
    L.letters.forEach((l, i) => { const x = 700 + i * 40; ctx.fillStyle = l.got ? "#5AF0FF" : "rgba(20,22,40,.55)"; rr(x, 12, 34, 38, 8); ctx.fill(); ctx.fillStyle = l.got ? "#1E2136" : "rgba(255,255,255,.4)"; ctx.font = "900 22px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText(l.ch, x + 17, 32); });
    // ilerleme
    const pr = Math.max(0, Math.min(1, r.x / L.finishX)); ctx.fillStyle = "rgba(20,22,40,.5)"; rr(250, 22, 420, 10, 5); ctx.fill(); ctx.fillStyle = "#FF6B3D"; rr(250, 22, 420 * pr, 10, 5); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(250 + 420 * pr, 27, 7, 0, 7); ctx.fill();
    ctx.font = "700 12px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(RUNNAMES[L.idx], 460, 48);
    // kombo
    if (combo) {
      const a = combo.banked ? Math.max(0, 1 - combo.t / 1.6) : 1; ctx.globalAlpha = a;
      let txt = combo.names.join(" + "); ctx.font = "700 18px Rubik,sans-serif"; if (ctx.measureText(txt).width > 760) txt = "…" + txt.slice(-70);
      ctx.fillStyle = "rgba(20,22,40,.6)"; const w = Math.min(800, ctx.measureText(txt).width + 40); rr(480 - w / 2, 68, w, 62, 14); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(txt, 480, 86);
      ctx.font = "900 24px Rubik,sans-serif"; ctx.fillStyle = combo.banked ? "#9AFF5A" : "#FFD23F"; ctx.fillText((combo.banked ? "+" : "") + combo.v.toLocaleString("tr-TR") + (combo.m > 1 ? "  ×" + combo.m : ""), 480, 113);
      ctx.globalAlpha = 1;
    }
    pops.forEach((p, i) => { const a = Math.max(0, 1 - p.t / 1.3); ctx.globalAlpha = a; ctx.font = "900 " + (p.big ? 40 : 30) + "px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(20,22,40,.8)"; const y = 200 - p.t * 40 - i * 4; ctx.strokeText(p.m, 480, y); ctx.fillStyle = p.col; ctx.fillText(p.m, 480, y); });
    ctx.globalAlpha = 1;
    if (hint) { const a = Math.min(1, hint.t / .2, (3.5 - hint.t) / .4); ctx.globalAlpha = a; ctx.font = "700 19px Rubik,sans-serif"; const w = ctx.measureText(hint.m).width + 40; ctx.fillStyle = "rgba(255,107,61,.95)"; rr(480 - w / 2, 140, w, 40, 20); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(hint.m, 480, 161); ctx.globalAlpha = 1; }
    // dokunmatik tuşlar
    if (touchUI) {
      const lab = { jump: "ZIPLA", kf: "Kickflip", hf: "Heelflip", grab: "Grab", tk: "Takla" }, ic = { jump: "⤒", kf: "←", hf: "→", grab: "↑", tk: "↓" };
      const on = new Set(Object.values(held));
      for (const k in TB) { const b = TB[k]; ctx.globalAlpha = on.has(k) ? .95 : .6; ctx.fillStyle = k === "jump" ? "#FF6B3D" : "#3A4A8A"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "900 " + (k === "jump" ? 30 : 20) + "px Rubik,sans-serif"; ctx.fillText(ic[k], b.x, b.y - (k === "jump" ? 10 : 6)); ctx.font = "700 " + (k === "jump" ? 16 : 11) + "px Rubik,sans-serif"; ctx.fillText(lab[k], b.x, b.y + (k === "jump" ? 20 : 15)); }
      ctx.globalAlpha = 1;
    } else if (L.idx < 2 || clock < 4) {
      ctx.fillStyle = "rgba(20,22,40,.5)"; rr(180, 562, 600, 28, 14); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "500 13px Rubik,sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Boşluk: Zıpla  ·  ← Kickflip  ·  → Heelflip  ·  ↑ Grab (basılı tut)  ·  ↓ Takla  ·  R: Baştan", 480, 577);
    }
  }
  function drawMap() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2B2F4A"); g.addColorStop(1, "#15172A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFD23F"; ctx.font = "italic 900 40px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("KAYKAY USTASI", 480, 44);
    ctx.fillStyle = "#fff"; ctx.font = "700 18px Rubik,sans-serif"; ctx.textAlign = "right"; ctx.fillText("★ " + totalStars() + " / 36", 936, 44);
    PARKS.forEach((P, p) => {
      const r = parkRect(p), open = totalStars() >= P.need;
      ctx.save(); rr(r.x, r.y, r.w, r.h, 20); ctx.clip();
      const gg = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); gg.addColorStop(0, P.sky[0]); gg.addColorStop(.5, P.sky[1]); gg.addColorStop(.5, P.ground); gg.addColorStop(1, P.dark); ctx.fillStyle = gg; ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.fillStyle = P.far; for (let k = 0; k < 6; k++) { const h = 30 + hash(k + p * 10) * 60; ctx.fillRect(r.x + k * 50, r.y + 196 - h, 44, h); }
      if (!open) { ctx.fillStyle = "rgba(10,10,20,.7)"; ctx.fillRect(r.x, r.y, r.w, r.h); }
      ctx.restore();
      ctx.strokeStyle = open ? "#FFD23F" : "#555"; ctx.lineWidth = 3; rr(r.x, r.y, r.w, r.h, 20); ctx.stroke();
      ctx.fillStyle = "rgba(20,22,40,.7)"; rr(r.x + 14, r.y + 14, r.w - 28, 46, 12); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "900 22px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText(P.n, r.x + r.w / 2, r.y + 38);
      if (!open) { ctx.font = "700 18px Rubik,sans-serif"; ctx.fillStyle = "#FFD23F"; ctx.fillText("🔒 " + P.need + " ★ gerekli", r.x + r.w / 2, r.y + 100); }
      for (let k = 0; k < 4; k++) {
        const i = p * 4 + k, b = runRect(i), ok = runUnlocked(i), st = store.stars[i] || [];
        ctx.fillStyle = ok ? "rgba(20,22,40,.82)" : "rgba(20,22,40,.5)"; rr(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.strokeStyle = ok ? "#FF6B3D" : "rgba(255,255,255,.15)"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = ok ? "#fff" : "rgba(255,255,255,.35)"; ctx.font = "900 26px Rubik,sans-serif"; ctx.fillText(ok ? String(i + 1) : "🔒", b.x + b.w / 2, b.y + 28);
        ctx.font = "500 12px Rubik,sans-serif"; ctx.fillText(RUNNAMES[i], b.x + b.w / 2, b.y + 54);
        for (let s = 0; s < 3; s++) { ctx.fillStyle = st[s] ? "#FFD23F" : "rgba(255,255,255,.2)"; star(b.x + b.w / 2 - 24 + s * 24, b.y + 78, 9); ctx.fill(); }
        if (store.best[i]) { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "500 11px Rubik,sans-serif"; ctx.fillText(store.best[i].toLocaleString("tr-TR"), b.x + b.w / 2, b.y + 96); }
      }
    });
    ctx.fillStyle = "#FF6B3D"; rr(GAR.x, GAR.y, GAR.w, GAR.h, 18); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "900 22px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("🛹 Garaj", GAR.x + GAR.w / 2, GAR.y + 31);
    if (flashMsg) { ctx.fillStyle = "rgba(255,107,61,.95)"; rr(300, 440, 360, 40, 20); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 17px Rubik,sans-serif"; ctx.fillText(flashMsg.m, 480, 461); }
  }
  function drawGarage() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2B2F4A"); g.addColorStop(1, "#15172A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFD23F"; ctx.font = "italic 900 36px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("GARAJ", 480, 46);
    ctx.fillStyle = "rgba(255,255,255,.06)"; rr(24, 90, 330, 400, 20); ctx.fill();
    const dummy = { state: "ground", ang: 0, trick: null, push: 0, inv: 0, grabOn: false };
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(190, 420, 90, 12, 0, 0, 7); ctx.fill();
    drawRider(dummy, 190, 418, 2.6);
    BOARDS.forEach((b, i) => {
      const r = boardRect(i), open = totalStars() >= b.need, sel = store.board === i;
      ctx.fillStyle = sel ? "rgba(255,210,63,.18)" : "rgba(255,255,255,.06)"; rr(r.x, r.y, r.w, r.h, 16); ctx.fill(); ctx.strokeStyle = sel ? "#FFD23F" : "rgba(255,255,255,.15)"; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.translate(r.x + r.w / 2, r.y + 56); ctx.scale(2, 2); ctx.globalAlpha = open ? 1 : .3; drawBoard(b.c, .5); ctx.restore(); ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff"; ctx.font = "700 17px Rubik,sans-serif"; ctx.fillText(b.n, r.x + r.w / 2, r.y + 96);
      ctx.font = "500 13px Rubik,sans-serif"; ctx.fillStyle = open ? "#9AFF5A" : "#FFD23F"; ctx.fillText(open ? (sel ? "Seçili ✓" : "Seç") : "🔒 " + b.need + " ★", r.x + r.w / 2, r.y + 118);
    });
    ctx.fillStyle = "#fff"; ctx.font = "700 16px Rubik,sans-serif"; ctx.textAlign = "left"; ctx.fillText("Tişört rengi", 400, 414);
    SHIRTS.forEach((c, i) => { const r = shirtRect(i); ctx.fillStyle = c; rr(r.x, r.y, r.w, r.h, 12); ctx.fill(); if (store.shirt === i) { ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 4; ctx.stroke(); } });
    ctx.fillStyle = "#3A4A8A"; rr(BACKB.x, BACKB.y, BACKB.w, BACKB.h, 16); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "900 20px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("← Harita", BACKB.x + BACKB.w / 2, BACKB.y + 29);
  }
  function drawResult() {
    const t = res.t, a = Math.min(1, t / .3);
    ctx.fillStyle = "rgba(10,12,25," + (.65 * a) + ")"; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(0, (1 - a) * 40); ctx.globalAlpha = a;
    ctx.fillStyle = "#23263E"; rr(200, 60, 560, 500, 24); ctx.fill(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#FFD23F"; ctx.font = "italic 900 34px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(RUNNAMES[L.idx], 480, 104);
    ctx.fillStyle = "#fff"; ctx.font = "900 46px Rubik,sans-serif"; ctx.fillText(res.score.toLocaleString("tr-TR"), 480, 160);
    ctx.font = "500 15px Rubik,sans-serif"; ctx.fillStyle = res.newBest ? "#9AFF5A" : "rgba(255,255,255,.6)"; ctx.fillText(res.newBest ? "Yeni rekor!" : "Rekor: " + res.best.toLocaleString("tr-TR"), 480, 196);
    const rows = ["Bitiş çizgisine ulaş", "Skor " + L.target.toLocaleString("tr-TR") + " ve üstü", "K-A-Y-K-A-Y harfleri (" + res.got + "/6)"];
    rows.forEach((m, i) => {
      const y = 250 + i * 56, tt = t - .4 - i * .25, on = res.st[i] && tt > 0;
      if (tt > 0 && !res["s" + i]) { res["s" + i] = 1; if (res.st[i]) sfx.star(i); }
      ctx.fillStyle = "rgba(255,255,255,.06)"; rr(250, y - 22, 460, 44, 12); ctx.fill();
      ctx.fillStyle = on ? "#FFD23F" : "rgba(255,255,255,.18)"; const s = on ? 1 + Math.max(0, .4 - tt) : 1; star(282, y, 15 * s); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "700 18px Rubik,sans-serif"; ctx.textAlign = "left"; ctx.fillText(m, 312, y + 1); ctx.textAlign = "center";
    });
    ctx.font = "500 14px Rubik,sans-serif"; ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.fillText("En uzun kombo ×" + res.combo + "  ·  Düşme " + res.bails, 480, 430);
    if (t > .8) RB.forEach(b => {
      const nx = L.idx + 1, dis = b.k === "next" && !(nx < 12 && runUnlocked(nx));
      ctx.fillStyle = dis ? "#444" : b.k === "next" ? "#3DAE5A" : b.k === "again" ? "#FF6B3D" : "#3A4A8A"; rr(b.x, b.y, b.w, b.h, 16); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "900 20px Rubik,sans-serif"; ctx.fillText(b.k === "next" ? "Sonraki ▶" : b.k === "again" ? "↺ Tekrar" : "☰ Harita", b.x + b.w / 2, b.y + b.h / 2 + 1);
    });
    ctx.restore();
  }
  function render() {
    if (state === "map") { drawMap(); return; }
    if (state === "garage") { drawGarage(); return; }
    const P = PARKS[L.park];
    ctx.save(); if (shake > 0) ctx.translate((Math.random() - .5) * 10 * shake / .35, (Math.random() - .5) * 10 * shake / .35);
    drawBG(P, camX, camY); drawWorld(P);
    if (R1.state !== "bail") { ctx.fillStyle = "rgba(0,0,0,.22)"; const g = groundAt(R1.x); if (g) { const h = Math.min(1, Math.max(.2, 1 - (g.y - R1.y) / 300)); ctx.beginPath(); ctx.ellipse(R1.x - camX, g.y - camY, 30 * h, 5 * h, 0, 0, 7); ctx.fill(); } }
    drawRider(R1, R1.x - camX, R1.y - camY);
    for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x - camX, p.y - camY, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.restore();
    drawHUD();
    if (paused) { ctx.fillStyle = "rgba(10,12,25,.6)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.font = "900 44px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Duraklatıldı", 480, 280); ctx.font = "500 18px Rubik,sans-serif"; ctx.fillText("Devam etmek için dokun", 480, 326); }
    if (state === "result") drawResult();
  }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  if (matchMedia && matchMedia("(pointer:coarse)").matches) touchUI = true;
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__kk = {
    get R() { return R1; }, get L() { return L; }, get state() { return state; }, get res() { return res; }, store: () => store,
    build, prepare, runBot, startRun, update, render, step, ollie, trick, groundAt,
    // insan gibi bot: gerçek oyun döngüsünde oynar
    autoplay(sec) { const k = {}; let tick = 0; for (let t = 0; t < sec && state === "play"; t += DT) { botControl(R1, k, tick++); acc = 0; update(DT); } return { state, score: R1.score, x: Math.round(R1.x), fin: L.finishX, got: R1.got, bails: R1.bails }; }
  };
})();
