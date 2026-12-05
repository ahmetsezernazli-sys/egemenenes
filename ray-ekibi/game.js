(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "ray-ekibi";

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  let nb = null;
  function noiseBuf() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } return nb; }
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf(); f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    chop() { noise(.07, .1, 650, 2); tone(200, .06, "square", .025); },
    mine() { tone(1500, .05, "square", .025); noise(.06, .08, 2600, 3); },
    pick() { const t = now(); tone(660, .06, "triangle", .06, t); tone(880, .07, "triangle", .05, t + .05); },
    drop() { tone(300, .08, "triangle", .06); },
    dep() { const t = now(); tone(523, .08, "triangle", .07, t); tone(784, .1, "triangle", .06, t + .07); },
    craft() { const t = now(); tone(1047, .06, "square", .03, t); tone(1319, .1, "triangle", .05, t + .06); },
    lay() { noise(.05, .14, 1900, 4); tone(170, .08, "square", .04); },
    bridge() { noise(.1, .1, 500, 1); tone(260, .14, "triangle", .07); },
    whistle() { const t = now(); tone(880, .45, "sine", .06, t); tone(1109, .45, "sine", .05, t); tone(880, .3, "sine", .05, t + .5); tone(1109, .3, "sine", .04, t + .5); },
    chug() { noise(.06, .03, 320, 1); },
    warn() { const t = now(); tone(660, .1, "square", .045, t); tone(660, .1, "square", .045, t + .18); },
    crash() { noise(.9, .28, 220, .7); tone(130, .7, "sawtooth", .08, 0, 40); },
    gem() { const t = now(); [1319, 1568, 2093, 2637].forEach((f, k) => tone(f, .2, "triangle", .06, t + k * .07)); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); }, tap() { tone(700, .05, "triangle", .05); },
    buy() { const t = now(); tone(880, .08, "square", .04, t); tone(1320, .14, "triangle", .06, t + .08); },
    connect() { const t = now(); [523, 659, 784, 1047].forEach((f, k) => tone(f, .18, "triangle", .07, t + k * .08)); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); }
  };
  function say(t) { if (muted || fast || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(t); u.lang = "tr-TR"; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  let store = { stars: [], best: [], bolts: 0, up: { craft: 0, carry: 0, tool: 0, brake: 0, start: 0 }, solo: false, relax: false };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "{}"); store = Object.assign(store, s); store.up = Object.assign({ craft: 0, carry: 0, tool: 0, brake: 0, start: 0 }, s.up || {}); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  const UPG = [
    { k: "craft", n: "Hızlı Atölye", ic: "⚙️", v: [2.4, 1.9, 1.5, 1.15], c: [0, 15, 30, 50], d: "Raylar daha çabuk yapılır" },
    { k: "carry", n: "Güçlü Kollar", ic: "💪", v: [4, 5, 6, 8], c: [0, 12, 25, 45], d: "Bir seferde daha çok taşı" },
    { k: "tool", n: "Keskin Balta", ic: "🪓", v: [0, 1, 2], c: [0, 20, 40], d: "Ağaç ve kaya çabuk kırılır" },
    { k: "brake", n: "Yavaş Tren", ic: "🐢", v: [1, .92, .85], c: [0, 25, 50], d: "Tren biraz daha yavaş gider" },
    { k: "start", n: "Yedek Ray", ic: "🛤️", v: [3, 5, 8], c: [0, 10, 25], d: "Atölye hazır raylarla başlar" }
  ];
  const upv = k => { const u = UPG.find(x => x.k === k); return u.v[Math.min(store.up[k] || 0, u.v.length - 1)]; };
  const BIO = [
    { n: "Yeşil Vadi", g1: "#92D16C", g2: "#86C762", tr: "round", rk: "#A2A8B0", rk2: "#7E848C", wa: "#4AA8E0", wa2: "#7CC8F0", sky: "#BFE8FF", deco: "flower" },
    { n: "Çam Ormanı", g1: "#6DB653", g2: "#62AA4A", tr: "pine", rk: "#9AA096", rk2: "#747A70", wa: "#3A98C8", wa2: "#6AB8E0", sky: "#A8D8C8", deco: "mush" },
    { n: "Kızıl Kanyon", g1: "#EBCB8F", g2: "#E0BE80", tr: "cactus", rk: "#CC7A4E", rk2: "#9A5434", wa: "#38C0C4", wa2: "#80E0E0", sky: "#FFD8A8", deco: "pebble" },
    { n: "Karlı Dağ", g1: "#F0F5FB", g2: "#E2EAF4", tr: "snow", rk: "#8E9CB2", rk2: "#66748A", wa: "#4A80C0", wa2: "#9AC4EC", sky: "#D8E8F8", deco: "snow" }
  ];
  const LEVELS = [
    { n: "İlk Sefer", w: 32, tree: .13, rock: .10, river: 0 },
    { n: "Papatya Tepesi", w: 38, tree: .15, rock: .12, river: 0 },
    { n: "Değirmen Deresi", w: 42, tree: .15, rock: .12, river: 1 },
    { n: "Çam Ormanı", w: 42, tree: .30, rock: .08, river: 0 },
    { n: "Sisli Patika", w: 46, tree: .28, rock: .10, river: 1 },
    { n: "Kunduz Gölü", w: 50, tree: .24, rock: .10, river: 2 },
    { n: "Kızıl Kanyon", w: 46, tree: .10, rock: .30, river: 0 },
    { n: "Kaktüs Ovası", w: 50, tree: .12, rock: .26, river: 1 },
    { n: "Vaha", w: 54, tree: .13, rock: .24, river: 2 },
    { n: "Karlı Geçit", w: 50, tree: .20, rock: .20, river: 1 },
    { n: "Buzlu Göl", w: 54, tree: .18, rock: .20, river: 2 },
    { n: "Zirve İstasyonu", w: 60, tree: .20, rock: .22, river: 2 }
  ];
  LEVELS.forEach((L, i) => { L.v0 = .11 + i * .007; L.acc = .001; L.vm = .2 + i * .012; });
  const TS = 40, ROWS = 13, OY = 64, MAPH = ROWS * TS;
  const GR = 0, TR = 1, RK = 2, WA = 3, CR = 4, BR = 5, ST = 6;
  const SOLID = [false, true, true, true, true, false, true];
  const PCOL = [{ h: "#F2A23A", s: "#E8603A", n: "Enes" }, { h: "#4AA8F0", s: "#3A6AD8", n: "Egemen" }];

  function mul(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- harita üretimi ----------
  let G = null;
  const id = (c, r) => c * ROWS + r;
  function gen(i) {
    const L = LEVELS[i], w = L.w, rnd = mul(i * 7919 + 101), grid = new Uint8Array(w * ROWS), hp = new Uint8Array(w * ROWS), seed = new Float32Array(w * ROWS);
    for (let k = 0; k < seed.length; k++) seed[k] = rnd();
    const r0 = 3 + Math.floor(rnd() * (ROWS - 6)), rs = 3 + Math.floor(rnd() * (ROWS - 6));
    const set = (c, r, v) => { if (c >= 8 && c < w - 6 && r >= 0 && r < ROWS && grid[id(c, r)] === GR) grid[id(c, r)] = v; };
    for (const [code, dens] of [[TR, L.tree], [RK, L.rock]]) {
      const blobs = Math.round(w * ROWS * dens / 9);
      for (let k = 0; k < blobs; k++) { const cx = 8 + rnd() * (w - 14), cy = rnd() * ROWS, rad = 1 + rnd() * 1.6; for (let c = Math.floor(cx - 3); c <= cx + 3; c++) for (let r = Math.floor(cy - 3); r <= cy + 3; r++) if (Math.hypot(c + .5 - cx, r + .5 - cy) < rad + rnd() * .7) set(c, r, code); }
      const singles = Math.round(w * ROWS * dens * .2); for (let k = 0; k < singles; k++) set(8 + Math.floor(rnd() * (w - 14)), Math.floor(rnd() * ROWS), code);
    }
    for (let k = 0; k < L.river; k++) {
      const cx = Math.floor(w * (k + 1) / (L.river + 1) + (rnd() - .5) * 4), ph = rnd() * 6, wide = rnd() < .4 + i * .03;
      for (let r = 0; r < ROWS; r++) { const c = cx + Math.round(Math.sin(r * .55 + ph) * 1.2); for (let d = 0; d < (wide ? 2 : 1); d++) if (c + d >= 11 && c + d < w - 7) grid[id(c + d, r)] = WA; }
    }
    // başlangıçta yakın malzeme
    for (let k = 0; k < 4; k++) { set(8 + Math.floor(rnd() * 4), (r0 + 2 + Math.floor(rnd() * 4)) % ROWS, TR); set(8 + Math.floor(rnd() * 4), (r0 + ROWS - 2 - Math.floor(rnd() * 4)) % ROWS, RK); }
    // kristaller
    const cr = [];
    for (const f of [.4, .72]) {
      let c = Math.floor(w * f + rnd() * 4), r = rnd() < .5 ? Math.floor(rnd() * 2) : ROWS - 1 - Math.floor(rnd() * 2);
      if (Math.abs(r - r0) < 3 && Math.abs(r - rs) < 3) r = r < 6 ? ROWS - 1 : 0;
      if (grid[id(c, r)] === WA) c += 3;
      grid[id(c, r)] = CR; cr.push([c, r]);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (rnd() < .6) set(c + dc, r + dr, RK);
    }
    // istasyon binası
    for (let c = w - 3; c < w; c++) grid[id(c, rs - 1)] = ST;
    for (let k = 0; k < grid.length; k++) hp[k] = grid[k] === TR ? 3 : grid[k] === RK ? 4 : grid[k] === CR ? 5 : 0;
    return { w, grid, hp, seed, r0, rs, cr };
  }

  // ---------- seviye ----------
  function build(i) {
    const m = gen(i), L = LEVELS[i];
    G = { i, L, b: BIO[Math.floor(i / 3)], w: m.w, grid: m.grid, hp: m.hp, seed: m.seed, r0: m.r0, rs: m.rs, items: new Map(), rail: new Int16Array(m.w * ROWS).fill(-1), path: [], pre: 8,
      st: [], connected: false, train: { s: 2.4, v: 0, stopT: 0, crash: 0, chugT: 0, arr: 0 }, depo: { wood: 0, stone: 0 }, shop: { rails: upv("start"), prog: 0 },
      t: 0, cd: 4.5, crystals: 0, parts: [], texts: [], smoke: [], shake: {}, done: false, fail: false, endT: 0, cam: 0, route: [], routeT: 0, routeDirty: true, warned: false, railsLaid: 0, bridges: 0 };
    for (let c = 0; c < G.pre; c++) addRail(c, m.r0);
    for (let c = m.w - 4; c < m.w; c++) { G.st.push({ c, r: m.rs }); G.rail[id(c, m.rs)] = -2; }
    G.p = [mkPlayer(2.5 * TS, OY + (m.r0 - 1) * TS + TS / 2, 0), mkPlayer(2.5 * TS, OY + (m.r0 + 1) * TS + TS / 2, 1)];
    G.cam = 0; G.cd0 = G.cd; G.minLead = 99; mkBg();
  }
  function mkPlayer(x, y, k) { return { x, y, k, ix: 0, iy: 0, dx: 1, dy: 0, fa: 0, walk: 0, carry: null, hitT: 0, noPick: -1, act: false, nav: null, bump: 0 }; }
  function addRail(c, r) { G.rail[id(c, r)] = G.path.length; G.path.push({ c, r }); G.routeDirty = true; }
  const cap = () => upv("carry");
  const inMap = (c, r) => c >= 0 && c < G.w && r >= 0 && r < ROWS;
  const code = (c, r) => inMap(c, r) ? G.grid[id(c, r)] : -1;
  const solidT = (c, r) => !inMap(c, r) || SOLID[G.grid[id(c, r)]];
  const tx = c => c * TS + TS / 2, ty = r => OY + r * TS + TS / 2;
  const tc = x => Math.floor(x / TS), tr = y => Math.floor((y - OY) / TS);
  function solidAt(x, y) { return solidT(tc(x), tr(y)); }
  function solidCircle(x, y) { const r = 12, d = 8.5; return solidAt(x - r, y) || solidAt(x + r, y) || solidAt(x, y - r) || solidAt(x, y + r) || solidAt(x - d, y - d) || solidAt(x + d, y - d) || solidAt(x - d, y + d) || solidAt(x + d, y + d); }

  // ---------- ray geometrisi ----------
  function tileDirs(arr, i) {
    const a = arr[i], p = arr[i - 1], n = arr[i + 1];
    let pd = p ? [p.c - a.c, p.r - a.r] : null, nd = n ? [n.c - a.c, n.r - a.r] : null;
    if (!pd && !nd) { pd = [-1, 0]; nd = [1, 0]; } else if (!pd) pd = [-nd[0], -nd[1]]; else if (!nd) nd = [-pd[0], -pd[1]];
    return [pd, nd];
  }
  function onTile(arr, i, u) {
    const a = arr[i], [pd, nd] = tileDirs(arr, i), cx = tx(a.c), cy = ty(a.r), h = TS / 2;
    if (pd[0] === -nd[0] && pd[1] === -nd[1]) { const ax = cx + pd[0] * h, ay = cy + pd[1] * h, bx = cx + nd[0] * h, by = cy + nd[1] * h; return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, a: Math.atan2(nd[1], nd[0]) }; }
    const kx = cx + (pd[0] + nd[0]) * h, ky = cy + (pd[1] + nd[1]) * h;
    const a0 = Math.atan2(cy + pd[1] * h - ky, cx + pd[0] * h - kx); let a1 = Math.atan2(cy + nd[1] * h - ky, cx + nd[0] * h - kx), da = a1 - a0;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const an = a0 + da * u; return { x: kx + Math.cos(an) * h, y: ky + Math.sin(an) * h, a: an + Math.sign(da) * Math.PI / 2 };
  }
  function posAt(s) { const n = G.path.length; s = Math.max(0, Math.min(n - 1, s)); const i = Math.min(n - 1, Math.round(s)); return onTile(G.path, i, Math.max(0, Math.min(1, s - i + .5))); }
  const endT = () => G.path[G.path.length - 1];

  // ---------- yol arama ----------
  function heapPush(h, v, k) { h.push([v, k]); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
  function heapPop(h) { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; }
  function dijkstra(starts, cost) {
    const n = G.w * ROWS, dist = new Float64Array(n).fill(1e9), prev = new Int32Array(n).fill(-1), h = [];
    for (const s of starts) { dist[s] = 0; heapPush(h, 0, s); }
    while (h.length) { const [d, k] = heapPop(h); if (d > dist[k]) continue; const c = Math.floor(k / ROWS), r = k % ROWS;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dc, nr = r + dr; if (!inMap(nc, nr)) continue; const nk = id(nc, nr), w = cost(nk, nc, nr); if (w >= 1e8) continue; const nd = d + w; if (nd < dist[nk]) { dist[nk] = nd; prev[nk] = k; heapPush(h, nd, nk); } } }
    return { dist, prev };
  }
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  function planRoute() { // yön durumlu arama: gereksiz dönüşlere ceza
    const e = endT(), goal = G.st[0], gk = id(goal.c, goal.r), n = G.w * ROWS, ek = id(e.c, e.r);
    const tcost = k => { if (k === gk) return 1; if (G.rail[k] !== -1) return 1e9; const g = G.grid[k]; return g === GR || g === BR ? 1 : g === TR || g === RK ? 3.2 : g === WA ? 3.5 : g === CR ? 40 : 1e9; };
    const pv = G.path[G.path.length - 2]; let d0 = 0; if (pv) d0 = DIRS.findIndex(d => d[0] === e.c - pv.c && d[1] === e.r - pv.r);
    const dist = new Float64Array(n * 4).fill(1e9), prev = new Int32Array(n * 4).fill(-1), h = [], s0 = ek * 4 + Math.max(0, d0);
    dist[s0] = 0; heapPush(h, 0, s0); let found = -1;
    while (h.length) { const [d, s] = heapPop(h); if (d > dist[s]) continue; const k = s >> 2, dir = s & 3; if (k === gk) { found = s; break; }
      const c = Math.floor(k / ROWS), r = k % ROWS;
      for (let nd = 0; nd < 4; nd++) { if (nd === (dir + 2) % 4) continue; const nc = c + DIRS[nd][0], nr = r + DIRS[nd][1]; if (!inMap(nc, nr)) continue; const nk = id(nc, nr), w = tcost(nk); if (w >= 1e8) continue;
        const ns = nk * 4 + nd, dd = d + w + (nd !== dir ? .7 : 0) + (nr === 0 || nr === ROWS - 1 ? .3 : 0); if (dd < dist[ns]) { dist[ns] = dd; prev[ns] = s; heapPush(h, dd, ns); } } }
    if (found < 0) { G.route = []; return; }
    const out = []; let s = prev[found]; while (s !== -1 && (s >> 2) !== ek) { out.push(s >> 2); s = prev[s]; }
    G.route = out.reverse().map(k => ({ c: Math.floor(k / ROWS), r: k % ROWS }));
  }

  // ---------- oyun adımı ----------
  const DT = 1 / 60;
  const keys = {}; let joys = {}, bot = 0;
  function trainSpeed() { const L = G.L; return Math.min(L.vm, L.v0 + L.acc * Math.max(0, G.t - G.cd0)) * upv("brake") * (store.relax ? .85 : 1); }
  function step(dt) {
    G.t += dt;
    if (G.cd > 0) { const pc = Math.ceil(G.cd); G.cd -= dt; if (Math.ceil(G.cd) !== pc && !fast) { if (G.cd > 0) tone(660, .12, "square", .04); else sfx.whistle(); } }
    if (G.routeDirty || (G.routeT -= dt) < 0) { planRoute(); G.routeDirty = false; G.routeT = .5; }
    // tren
    const tn = G.train, n = G.path.length;
    if (G.cd <= 0 && !G.done && !G.fail) {
      tn.v = G.connected ? Math.max(trainSpeed(), Math.min(1.6, tn.v + dt * .5)) : trainSpeed();
      const left = n - 1 - tn.s;
      if (!G.connected && left < 2.6 && !G.warned) { G.warned = true; sfx.warn(); say("Ray bitiyor!"); }
      if (left > 3.5) G.warned = false;
      if (!G.connected) G.minLead = Math.min(G.minLead, left);
      if (left > 0.001) { tn.s = Math.min(n - 1, tn.s + tn.v * dt); tn.stopT = 0; }
      else if (G.connected) { G.done = true; G.endT = 0; sfx.whistle(); sfx.win(); say("İstasyona vardık!"); confetti(); }
      else { tn.stopT += dt; if (!store.relax && tn.stopT > 5) { G.fail = true; G.endT = 0; sfx.crash(); const p = posAt(tn.s); burst(p.x, p.y, "#555", 30); burst(p.x, p.y, "#F2A23A", 16); } }
      tn.chugT -= dt * tn.v * (left > 0.001 ? 1 : 0); if (tn.chugT < 0) { tn.chugT = .45; sfx.chug(); const p = posAt(tn.s); G.smoke.push({ x: p.x + Math.cos(p.a) * 8, y: p.y + Math.sin(p.a) * 8 - 6, t: 0, r: 6 }); }
    }
    if (G.done || G.fail) G.endT += dt;
    // atölye
    const ct = upv("craft");
    if (G.shop.rails < 12 && G.depo.wood > 0 && G.depo.stone > 0) { G.shop.prog += dt / ct; if (G.shop.prog >= 1) { G.shop.prog = 0; G.depo.wood--; G.depo.stone--; G.shop.rails++; sfx.craft(); const p = wagonPos(2); G.texts.push({ x: p.x, y: p.y - 24, s: "+1 🛤️", t: 0 }); } } else G.shop.prog = Math.max(0, G.shop.prog - dt * .2);
    // oyuncular
    if (bot === 2) { botAI(G.p[0], "lay"); botAI(G.p[1], "gather"); } else if (bot === 1) botAI(G.p[0], "lay");
    else if (store.solo) botAI(G.p[1], "gather");
    for (const p of G.p) movePlayer(p, dt);
    if (bot === 1) { G.p[1].x = G.p[0].x; G.p[1].y = G.p[0].y; }
    // kamera
    const mx = (G.p[0].x + G.p[1].x) / 2, maxC = G.w * TS - W, tg = Math.max(0, Math.min(maxC, mx - W / 2));
    G.cam += (tg - G.cam) * Math.min(1, dt * 5);
    for (const p of G.p) { p.x = Math.max(G.cam + 14, Math.min(G.cam + W - 14, p.x)); }
    // efektler
    for (const q of G.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 300) * dt; }
    G.parts = G.parts.filter(q => q.t < q.life);
    for (const s of G.smoke) { s.t += dt; s.y -= 22 * dt; s.x -= 6 * dt; s.r += 9 * dt; } G.smoke = G.smoke.filter(s => s.t < 1.6);
    for (const t of G.texts) t.t += dt; G.texts = G.texts.filter(t => t.t < 1.2);
    for (const k in G.shake) { G.shake[k] -= dt; if (G.shake[k] <= 0) delete G.shake[k]; }
  }
  function wagonPos(k) { return posAt(G.train.s - k * 1.18); }
  function burst(x, y, c, n, sp) { if (fast) return; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = (sp || 1) * (50 + Math.random() * 130); G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, t: 0, life: .5 + Math.random() * .4, c, s: 2 + Math.random() * 3 }); } }
  function confetti() { if (fast) return; const p = posAt(G.path.length - 1); for (let k = 0; k < 70; k++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2, v = 150 + Math.random() * 250; G.parts.push({ x: p.x, y: p.y - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 1.4 + Math.random(), c: ["#E8503A", "#F2C230", "#3DAE5A", "#3A86E0", "#C86AE0"][k % 5], s: 3 + Math.random() * 3, g: 260 }); } }
  function addItem(k, t, n) { const it = G.items.get(k); if (it && it.t === t) it.n += n; else if (!it) G.items.set(k, { t, n }); else { // başka tür: yan kareye
      const c = Math.floor(k / ROWS), r = k % ROWS; for (const [dc, dr] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const nc = c + dc, nr = r + dr; if (!inMap(nc, nr) || solidT(nc, nr)) continue; const nk = id(nc, nr), o = G.items.get(nk); if (!o || o.t === t) { addItem(nk, t, n); return; } } } }
  function movePlayer(p, dt) {
    let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    const sp = 165, moving = m > .15;
    if (moving) { if (Math.abs(ix) >= Math.abs(iy)) { p.dx = Math.sign(ix); p.dy = 0; } else { p.dx = 0; p.dy = Math.sign(iy); } p.walk += dt * 10; let da = Math.atan2(iy, ix) - p.fa; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; p.fa += da * Math.min(1, dt * 14); }
    const ox = p.x, oy = p.y;
    let nx = p.x + ix * sp * dt; if (!solidCircle(nx, p.y)) p.x = nx; else if (Math.abs(ix) > Math.abs(iy) * 1.2) { const cy = ty(tr(p.y)); p.y += Math.sign(cy - p.y) * Math.min(Math.abs(cy - p.y), sp * dt * .8); if (solidCircle(p.x, p.y)) p.y = oy; }
    let ny = p.y + iy * sp * dt; if (!solidCircle(p.x, ny)) p.y = ny; else if (Math.abs(iy) > Math.abs(ix) * 1.2) { const cx = tx(tc(p.x)); const x2 = p.x + Math.sign(cx - p.x) * Math.min(Math.abs(cx - p.x), sp * dt * .8); if (!solidCircle(x2, p.y)) p.x = x2; }
    p.x = Math.max(14, Math.min(G.w * TS - 14, p.x)); p.y = Math.max(OY + 14, Math.min(OY + MAPH - 14, p.y));
    const c = tc(p.x), r = tr(p.y), k = id(c, r);
    if (p.noPick !== k) p.noPick = -1;
    // yerden al
    const it = G.items.get(k);
    if (it && p.noPick !== k && (!p.carry || (p.carry.t === it.t && p.carry.n < cap()))) {
      const room = cap() - (p.carry ? p.carry.n : 0), take = Math.min(room, it.n);
      if (take > 0) { p.carry = { t: it.t, n: (p.carry ? p.carry.n : 0) + take }; it.n -= take; if (!it.n) G.items.delete(k); sfx.pick(); p.bump = .15; }
    }
    // ray döşe
    if (p.carry && p.carry.t === "rail" && !G.connected && G.rail[k] === -1 && (G.grid[k] === GR || G.grid[k] === BR)) {
      const e = endT(); if (e.c + p.dx === c && e.r + p.dy === r) layRail(p, c, r);
    }
    // vagonlar
    if (!G.done && !G.fail) {
      const dp = wagonPos(1), wp = wagonPos(2), d1 = Math.hypot(p.x - dp.x, p.y - dp.y), d2 = Math.hypot(p.x - wp.x, p.y - wp.y);
      if (p.carry && (p.carry.t === "wood" || p.carry.t === "stone") && Math.min(d1, d2) < 34) { G.depo[p.carry.t] += p.carry.n; G.texts.push({ x: dp.x, y: dp.y - 26, s: "+" + p.carry.n + (p.carry.t === "wood" ? " 🪵" : " 🪨"), t: 0 }); p.carry = null; sfx.dep(); }
      else if (d2 < 34 && !p.gatherer && G.shop.rails > 0 && (!p.carry || (p.carry.t === "rail" && p.carry.n < cap()))) { const take = Math.min(G.shop.rails, cap() - (p.carry ? p.carry.n : 0)); G.shop.rails -= take; p.carry = { t: "rail", n: (p.carry ? p.carry.n : 0) + take }; sfx.pick(); }
    }
    // kes / kır / köprü
    let hitting = false;
    if (moving) {
      const pc = tc(p.x + p.dx * 18), pr = tr(p.y + p.dy * 18), g = code(pc, pr), pk = id(pc, pr);
      if (g === TR || g === RK || g === CR || (g === WA && p.carry && p.carry.t === "wood")) {
        hitting = true; p.hitT += dt;
        const need = g === WA ? .35 : .26;
        if (p.hitT >= need) {
          p.hitT = 0;
          if (g === WA) { p.carry.n--; if (!p.carry.n) p.carry = null; G.grid[pk] = BR; G.routeDirty = true; G.bridges++; sfx.bridge(); burst(tx(pc), ty(pr), "#9AD8F8", 10); }
          else {
            G.hp[pk] -= 1 + (g !== CR ? upv("tool") : 0); G.shake[pk] = .12;
            if (g === TR) { sfx.chop(); burst(tx(pc), ty(pr), "#C89A5A", 5); } else { sfx.mine(); burst(tx(pc), ty(pr), g === CR ? "#D8A8FF" : "#C8C8C8", 5); }
            if (G.hp[pk] <= 0 || G.hp[pk] > 200) { G.hp[pk] = 0; G.grid[pk] = GR; G.routeDirty = true;
              if (g === TR) { addItem(pk, "wood", 2); burst(tx(pc), ty(pr), "#5A9A3A", 12); }
              else if (g === RK) { addItem(pk, "stone", 2); burst(tx(pc), ty(pr), "#8A8A8A", 12); }
              else { G.crystals++; sfx.gem(); burst(tx(pc), ty(pr), "#E0A0FF", 26, 1.4); G.texts.push({ x: tx(pc), y: ty(pr) - 20, s: "⭐ Kristal!", t: 0 }); }
            }
          }
        }
      }
    }
    if (!hitting) p.hitT = Math.max(0, p.hitT - dt);
    // eylem: bırak / son rayı geri al
    if (p.act) { p.act = false;
      if (p.carry) { const o = G.items.get(k); if (!o || o.t === p.carry.t) { addItem(k, p.carry.t, p.carry.n); p.carry = null; p.noPick = k; sfx.drop(); } }
      else { const e = endT(); if (e.c === c && e.r === r && G.path.length > G.pre && !G.connected && G.train.s < G.path.length - 2.2) { G.rail[k] = -1; G.path.pop(); G.routeDirty = true; p.carry = { t: "rail", n: 1 }; p.noPick = k; sfx.pick(); } }
    }
    if (p.bump > 0) p.bump -= dt;
    if (Math.hypot(p.x - ox, p.y - oy) < .1) p.walk = 0;
  }
  function layRail(p, c, r) {
    addRail(c, r); G.railsLaid++; p.carry.n--; if (!p.carry.n) p.carry = null; sfx.lay(); burst(tx(c), ty(r), "#B08050", 6);
    const j = G.st.findIndex(s => Math.abs(s.c - c) + Math.abs(s.r - r) === 1); if (j >= 0) { G.connected = true; for (const q of G.st.slice(j)) { G.rail[id(q.c, q.r)] = G.path.length; G.path.push(q); } sfx.connect(); G.texts.push({ x: tx(c), y: ty(r) - 30, s: "Bağlandı! 🎉", t: 0, big: 1 }); say("Bağlandı!"); }
  }

  // ---------- yardımcı robot / test botu ----------
  function walkCost(p, goalK) { return (k) => { if (k === goalK) return 1; const g = G.grid[k]; if (g === GR || g === BR) return 1; if (g === TR || g === RK) return 1 + G.hp[k] * 1.4; if (g === CR) return 60; return 1e9; }; }
  function navTo(p, gk, dt) {
    const k = id(tc(p.x), tr(p.y));
    if (k === gk) return true;
    if (!p.nav || p.nav.g !== gk || p.nav.t <= 0 || p.nav.path[0] !== k && !p.nav.path.includes(k)) {
      const { prev, dist } = dijkstra([k], walkCost(p, gk)); const path = [];
      if (dist[gk] < 1e9) { let q = gk; while (q !== -1) { path.push(q); q = prev[q]; } path.reverse(); }
      p.nav = { g: gk, path, t: .5 };
    }
    p.nav.t -= dt;
    const path = p.nav.path, at = path.indexOf(k);
    if (!path.length) { p.ix = p.iy = 0; return false; }
    const nk = path[Math.max(0, at) + 1]; if (nk === undefined) return true;
    const nc = Math.floor(nk / ROWS), nr = nk % ROWS, cc = tc(p.x), cr = tr(p.y);
    if (SOLID[G.grid[nk]]) { // it: kes / kır / köprü
      const dx = nc - cc, dy = nr - cr, ax = tx(cc), ay = ty(cr);
      p.ix = dx + (dx === 0 ? (ax - p.x) / 20 : 0); p.iy = dy + (dy === 0 ? (ay - p.y) / 20 : 0);
      return false;
    }
    const gx = tx(nc), gy = ty(nr); let dx = gx - p.x, dy = gy - p.y;
    // eksene hizalan: önce aynı sıra/sütuna gel
    if (nc !== cc) dy = (ty(cr) - p.y) * 1.5 + (nr - cr) * 40; if (nr !== cr) dx = (tx(cc) - p.x) * 1.5 + (nc - cc) * 40;
    const m = Math.hypot(dx, dy) || 1; p.ix = dx / m; p.iy = dy / m; return false;
  }
  function nearTileOf(pos) { let c = tc(pos.x), r = tr(pos.y); return id(c, r); }
  function botAI(p, role) {
    p.ix = 0; p.iy = 0; p.gatherer = role === "gather"; if (G.done || G.fail) return;
    const dt = DT, cr = p.carry, route = G.route, solo = bot === 1;
    const goWagon = (n) => { const wp = wagonPos(n); if (Math.hypot(p.x - wp.x, p.y - wp.y) < 30 || navTo(p, nearTileOf(wp), dt)) { const dx = wp.x - p.x, dy = wp.y - p.y, m = Math.hypot(dx, dy) || 1; p.ix = dx / m; p.iy = dy / m; } };
    const water = route.slice(0, 10).find(t => G.grid[id(t.c, t.r)] === WA);
    if (role === "lay") {
      if (cr && cr.t === "rail") {
        const nx = route[0]; if (!nx) return;
        const e = endT(), ek = id(e.c, e.r), g = G.grid[id(nx.c, nx.r)], k = id(tc(p.x), tr(p.y));
        if (g === WA) { if (solo) { if (k === ek) p.act = true; else navTo(p, ek, dt); return; } if (k !== ek) navTo(p, ek, dt); return; }
        if (k !== ek) { navTo(p, ek, dt); return; }
        const dx = nx.c - e.c, dy = nx.r - e.r; p.ix = dx + (dx === 0 ? (tx(e.c) - p.x) / 15 : 0); p.iy = dy + (dy === 0 ? (ty(e.r) - p.y) / 15 : 0); return;
      }
      if (!cr && !(solo && water)) {
        let rk = -1, rd = 1e9; for (const [k, it] of G.items) if (it.t === "rail") { const d = Math.abs(Math.floor(k / ROWS) * TS + 20 - p.x) + Math.abs(ty(k % ROWS) - p.y); if (d < rd) { rd = d; rk = k; } }
        if (rk >= 0 && rd < 600) { navTo(p, rk, dt); return; }
        const sp = wagonPos(2), near = Math.hypot(p.x - sp.x, p.y - sp.y) < 140;
        if (G.shop.rails > 0 || (G.shop.prog > .45 && near)) { goWagon(2); return; }
      }
    }
    // toplayıcı
    const want = water ? "wood" : G.depo.wood <= G.depo.stone ? "wood" : "stone";
    if (cr) {
      if (cr.t === "rail") { p.act = true; return; }
      if (water && cr.t === "wood" && (role === "gather" || solo)) { navTo(p, id(water.c, water.r), dt); return; }
      if (cr.t !== want || cr.n >= cap()) { goWagon(1); return; }
    }
    if (p.tg == null || p.tgT <= 0 || !validTarget(p.tg, want)) { p.tg = pickTarget(p, want); p.tgT = 1.2; }
    p.tgT -= dt;
    if (p.tg == null) { if (cr) goWagon(1); return; }
    const k0 = id(tc(p.x), tr(p.y));
    if (k0 === p.tg && G.items.get(k0)) { p.tg = null; if (cr) goWagon(1); return; }
    navTo(p, p.tg, dt);
  }
  function validTarget(k, want) { const it = G.items.get(k); if (it && it.t === want) return true; const g = G.grid[k]; return (want === "wood" && g === TR) || (want === "stone" && g === RK) || g === CR; }
  function pickTarget(p, want) {
    const k0 = id(tc(p.x), tr(p.y)); const { dist } = dijkstra([k0], walkCost(p, -1));
    const dp = wagonPos(1), onRoute = new Set(G.route.slice(0, 14).map(t => id(t.c, t.r)));
    const richer = G.shop.rails + Math.min(G.depo.wood, G.depo.stone) > 3 + (G.i > 5 ? 2 : 0);
    let best = null, bs = 1e9;
    for (let k = 0; k < G.grid.length; k++) {
      const g = G.grid[k], it = G.items.get(k); let ok = false, extra = 0;
      if (it && it.t === want) { ok = true; extra = -2; }
      else if ((want === "wood" && g === TR) || (want === "stone" && g === RK)) { ok = true; extra = G.hp[k] * .8; }
      else if (g === CR && richer) { ok = true; extra = -6; }
      if (!ok) continue;
      const c = Math.floor(k / ROWS), r = k % ROWS; if (tx(c) < G.cam - 200 || tx(c) > G.cam + W + 200) continue;
      let d = 1e9; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) { if (!inMap(c + dc, r + dr)) continue; d = Math.min(d, dist[id(c + dc, r + dr)]); }
      if (d >= 1e8) continue;
      const s = d + Math.hypot(tx(c) - dp.x, ty(r) - dp.y) / TS * .5 + extra - (onRoute.has(k) ? 4 : 0);
      if (s < bs) { bs = s; best = k; }
    }
    return best;
  }

  // ---------- akış ----------
  let state = "menu", paused = false, acc = 0, clock = 0, brief = null, result = null, garage = false;
  function start(i) { build(i); state = "brief"; brief = { t: 0 }; result = null; paused = false; setPauseIcon(); }
  function go() { state = "play"; acc = 0; sfx.tap(); }
  function finish() {
    if (G.done) {
      const st = 1 + G.crystals, spare = G.shop.rails + G.p.reduce((a, p) => a + (p.carry && p.carry.t === "rail" ? p.carry.n : 0), 0);
      const bolts = 6 + G.crystals * 4 + Math.min(6, spare) + ((store.stars[G.i] || 0) ? 0 : 5);
      const first = !(store.stars[G.i] || 0);
      store.stars[G.i] = Math.max(store.stars[G.i] || 0, st); store.best[G.i] = store.best[G.i] ? Math.min(store.best[G.i], G.t) : G.t; store.bolts += bolts; persist();
      result = { win: true, st, bolts, spare, first, t: G.t, tt: 0 };
    } else result = { win: false, tt: 0 };
    state = "result";
  }
  function update(dt) {
    clock += dt; if (brief) brief.t += dt; if (result) result.tt += dt;
    if (state !== "play" || paused) return;
    if (!bot) readInput();
    acc += dt; let n = 0; while (acc >= DT && n++ < 5) { acc -= DT; step(DT); } if (acc > DT * 5) acc = 0;
    if ((G.done && G.endT > 2.2) || (G.fail && G.endT > 1.8)) finish();
  }

  // ---------- giriş ----------
  addEventListener("keydown", e => {
    audio(); if (keys[e.code]) { if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault(); return; }
    keys[e.code] = true; if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "KeyP" || e.code === "Escape") { if (garage) { garage = false; return; } togglePause(); }
    if (state === "brief" && (e.code === "Space" || e.code === "Enter") && brief.t > .3) { go(); return; }
    if (state === "play" && !paused && G) {
      if (["Space", "KeyE", "KeyQ"].includes(e.code)) G.p[0].act = true;
      if (["Enter", "NumpadEnter", "ShiftRight", "Numpad0", "Slash"].includes(e.code)) G.p[store.solo ? 0 : 1].act = true;
    }
  });
  addEventListener("keyup", e => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  function readInput() {
    const k1 = [(keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0)];
    const k2 = [(keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)];
    let a = k1, b = k2;
    if (store.solo) a = [Math.max(-1, Math.min(1, k1[0] + k2[0])), Math.max(-1, Math.min(1, k1[1] + k2[1]))];
    for (const pid in joys) { const j = joys[pid]; const dx = j.x - j.x0, dy = j.y - j.y0, m = Math.hypot(dx, dy); if (m < 10) continue; const s = Math.min(1, m / 50) / m; if (j.side === 0 || store.solo) a = [dx * s, dy * s]; else b = [dx * s, dy * s]; }
    G.p[0].ix = a[0]; G.p[0].iy = a[1];
    if (!store.solo) { G.p[1].ix = b[0]; G.p[1].iy = b[1]; }
  }
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const NODE = i => { const b = Math.floor(i / 3), j = i % 3, jj = b % 2 ? 2 - j : j; return { x: 140 + b * 230, y: 160 + jj * 98 }; };
  const MB = [{ k: "solo", x: 40, y: 486, w: 260, h: 54 }, { k: "relax", x: 320, y: 486, w: 260, h: 54 }, { k: "garage", x: 600, y: 486, w: 320, h: 54 }];
  const RB = [{ k: "menu", x: 262, y: 432, w: 136, h: 58 }, { k: "again", x: 412, y: 432, w: 136, h: 58 }, { k: "next", x: 562, y: 432, w: 136, h: 58 }];
  const rbR = b => !result || result.win ? b : { k: b.k, x: b.x + 75, y: b.y, w: b.w, h: b.h };
  const GB = i => ({ x: 690, y: 132 + i * 76, w: 150, h: 54 });
  const GX = { x: 820, y: 62, w: 46, h: 46 };
  const unlocked = i => i === 0 || (store.stars[i - 1] || 0) > 0;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (state === "menu") {
      if (garage) {
        if (inR(x, y, GX) || x < 90 || x > 870 || y < 40 || y > 560) { garage = false; sfx.tap(); return; }
        UPG.forEach((u, i) => { if (!inR(x, y, GB(i))) return; const lv = store.up[u.k] || 0; if (lv >= u.v.length - 1) return; const c = u.c[lv + 1]; if (store.bolts >= c) { store.bolts -= c; store.up[u.k] = lv + 1; persist(); sfx.buy(); } else tone(200, .12, "square", .05); });
        return;
      }
      for (let i = 0; i < 12; i++) { const n = NODE(i); if (Math.hypot(x - n.x, y - n.y) < 38) { if (unlocked(i)) { sfx.tap(); start(i); } else tone(200, .12, "square", .05); return; } }
      for (const b of MB) if (inR(x, y, b)) { sfx.tap(); if (b.k === "solo") store.solo = !store.solo; else if (b.k === "relax") store.relax = !store.relax; else garage = true; persist(); }
      return;
    }
    if (state === "brief") { if (brief.t > .4) go(); return; }
    if (state === "result") { if (result.tt < .9) return; for (const b0 of RB) { const b = rbR(b0); if (b.k === "next" && !result.win) continue; if (!inR(x, y, b)) continue; sfx.tap(); if (b.k === "menu") state = "menu"; else if (b.k === "again" || !result.win) start(G.i); else if (G.i < 11) start(G.i + 1); else state = "menu"; return; } return; }
    if (state !== "play") return;
    if (paused) { togglePause(); return; }
    joys[e.pointerId] = { x0: x, y0: y, x, y, side: x < 480 ? 0 : 1, t: performance.now(), mv: 0 };
  });
  cv.addEventListener("pointermove", e => { const j = joys[e.pointerId]; if (j) { const [x, y] = toC(e); j.x = x; j.y = y; j.mv = Math.max(j.mv, Math.hypot(x - j.x0, y - j.y0)); } });
  const rel = e => { const j = joys[e.pointerId]; if (j && state === "play" && G && j.mv < 12 && performance.now() - j.t < 300) G.p[j.side === 0 || store.solo ? 0 : 1].act = true; delete joys[e.pointerId]; };
  cv.addEventListener("pointerup", rel); cv.addEventListener("pointercancel", e => { delete joys[e.pointerId]; });
  function setPauseIcon() { const b = document.getElementById("pauseBtn"); b.textContent = paused ? "▶" : "❚❚"; b.setAttribute("aria-label", paused ? "Devam et" : "Duraklat"); }
  function togglePause() { if (state !== "play") return; paused = !paused; setPauseIcon(); }
  document.getElementById("pauseBtn").onclick = () => { audio(); togglePause(); };
  document.getElementById("mapBtn").onclick = () => { audio(); state = "menu"; garage = false; paused = false; setPauseIcon(); };

  // ---------- çizim yardımcıları ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function ell(x, y, a, b, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, 0, 7); ctx.fill(); }
  function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
  const F = (w, s) => w + " " + s + "px Fredoka,Rubik,sans-serif";
  function txt(s, x, y, font, col, al) { ctx.font = font; ctx.fillStyle = col; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); }
  function emo(s, x, y, size) { ctx.font = size + "px sans-serif"; ctx.fillStyle = "#000"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); }
  const fmt = t => { t = Math.round(t); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };

  // ---------- zemin ----------
  let bg = null;
  function mkBg() {
    bg = document.createElement("canvas"); bg.width = G.w * TS; bg.height = MAPH; const c = bg.getContext("2d"), B = G.b;
    for (let x = 0; x < G.w; x++) for (let y = 0; y < ROWS; y++) {
      const s = G.seed[id(x, y)]; c.fillStyle = (x + y) % 2 ? B.g1 : B.g2; c.fillRect(x * TS, y * TS, TS, TS);
      const px = x * TS + 6 + s * 26, py = y * TS + 8 + ((s * 7) % 1) * 24;
      if (B.deco === "flower" && s < .18) { c.fillStyle = ["#FFFFFF", "#FFD84A", "#F890C0"][Math.floor(s * 17) % 3]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(px + Math.cos(k * 1.26) * 3, py + Math.sin(k * 1.26) * 3, 2, 0, 7); c.fill(); } c.fillStyle = "#F2A23A"; c.beginPath(); c.arc(px, py, 1.6, 0, 7); c.fill(); }
      else if (B.deco === "mush" && s < .07) { c.fillStyle = "#F4ECDC"; c.fillRect(px - 1.5, py, 3, 5); c.fillStyle = "#D8403A"; c.beginPath(); c.arc(px, py, 5, Math.PI, 0); c.fill(); c.fillStyle = "#fff"; c.fillRect(px - 2, py - 3, 1.5, 1.5); }
      else if (B.deco === "pebble" && s < .2) { c.fillStyle = "rgba(150,100,60,.35)"; c.beginPath(); c.ellipse(px, py, 3, 2, 0, 0, 7); c.fill(); }
      else if (B.deco === "snow" && s < .15) { c.fillStyle = "rgba(160,190,220,.4)"; c.beginPath(); c.ellipse(px, py, 7, 2.5, 0, 0, 7); c.fill(); }
      if (s > .7 && B.deco !== "snow" && B.deco !== "pebble") { c.strokeStyle = "rgba(40,90,30,.35)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px - 3, py + 4); c.lineTo(px - 4, py - 2); c.moveTo(px, py + 4); c.lineTo(px, py - 4); c.moveTo(px + 3, py + 4); c.lineTo(px + 4, py - 2); c.stroke(); }
    }
    // istasyon peronu
    c.fillStyle = "#C8B49A"; c.fillRect((G.w - 4) * TS, (G.rs + .5) * TS + 12, 4 * TS, TS / 2 - 4); c.fillStyle = "#B09A7E"; for (let x = G.w - 4; x < G.w; x++) c.fillRect(x * TS + 2, (G.rs + 1) * TS - 6, TS - 4, 3);
  }

  // ---------- nesneler ----------
  function drawRailTile(arr, i, ghost) {
    const a = arr[i], [pd, nd] = tileDirs(arr, i);
    const fake = [{ c: a.c + pd[0], r: a.r + pd[1] }, a, { c: a.c + nd[0], r: a.r + nd[1] }];
    ctx.globalAlpha = ghost ? .35 + .2 * Math.sin(clock * 6) : 1;
    ctx.strokeStyle = "#8A5A30"; ctx.lineWidth = 5; ctx.lineCap = "butt";
    for (const u of [.17, .5, .83]) { const p = onTile(fake, 1, u), nx = -Math.sin(p.a), ny = Math.cos(p.a); ctx.beginPath(); ctx.moveTo(p.x + nx * 13, p.y + ny * 13); ctx.lineTo(p.x - nx * 13, p.y - ny * 13); ctx.stroke(); }
    for (const off of [-8, 8]) { ctx.strokeStyle = "#5E6470"; ctx.lineWidth = 3.4; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const p = onTile(fake, 1, k / 8), nx = -Math.sin(p.a), ny = Math.cos(p.a); ctx.lineTo(p.x + nx * off, p.y + ny * off); } ctx.stroke();
      ctx.strokeStyle = "#C8CED8"; ctx.lineWidth = 1.2; ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  function drawTree(c, r, k) {
    const s = G.seed[k], sh = G.shake[k] ? Math.sin(clock * 80) * 3 : 0, x = tx(c) + sh + (s - .5) * 6, y = ty(r) + ((s * 5) % 1 - .5) * 4, B = G.b, dmg = 3 - G.hp[k];
    ell(x + 4, y + 13, 16, 6, "rgba(0,0,0,.18)");
    if (B.tr === "cactus") {
      ctx.fillStyle = "#4A9A4A"; rr(x - 7, y - 22, 14, 36, 7); ctx.fill(); rr(x - 18, y - 12, 8, 16, 4); ctx.fill(); rr(x + 10, y - 16, 8, 14, 4); ctx.fill();
      ctx.fillRect(x - 12, y - 1, 6, 5); ctx.fillRect(x + 6, y - 4, 6, 5); ctx.fillStyle = "#6ABA5A"; ctx.fillRect(x - 3, y - 18, 3, 28);
      if (s < .3) circ(x, y - 23, 3.5, "#F870A0");
    } else if (B.tr === "round") {
      ctx.fillStyle = "#8A5A30"; ctx.fillRect(x - 4, y - 2, 8, 14);
      circ(x, y - 10, 17, "#3E8E36"); circ(x - 7, y - 14, 10, "#4EA444"); circ(x + 6, y - 6, 10, "#45983C"); circ(x - 4, y - 18, 6, "#62B858");
      if (s < .25) { circ(x + 7, y - 14, 2.6, "#E8403A"); circ(x - 8, y - 4, 2.6, "#E8403A"); }
    } else {
      ctx.fillStyle = "#7A4E2A"; ctx.fillRect(x - 3, y + 2, 6, 10);
      const cols = B.tr === "snow" ? ["#2E6A4A", "#3A7A56", "#468A62"] : ["#2A6A32", "#357A3C", "#3F8A46"];
      for (let l = 0; l < 3; l++) { const yy = y + 4 - l * 10, wd = 18 - l * 4; ctx.fillStyle = cols[l]; ctx.beginPath(); ctx.moveTo(x - wd, yy); ctx.lineTo(x + wd, yy); ctx.lineTo(x, yy - 16); ctx.closePath(); ctx.fill();
        if (B.tr === "snow") { ctx.fillStyle = "#F4F8FC"; ctx.beginPath(); ctx.moveTo(x - wd * .45, yy - 9); ctx.lineTo(x + wd * .45, yy - 9); ctx.lineTo(x, yy - 16); ctx.closePath(); ctx.fill(); } }
    }
    if (dmg > 0) { ctx.strokeStyle = "#F4E0B0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, y + 6); ctx.lineTo(x + 2, y + 3); if (dmg > 1) { ctx.moveTo(x - 3, y + 10); ctx.lineTo(x + 3, y + 8); } ctx.stroke(); }
  }
  function drawRock(c, r, k, crystal) {
    const s = G.seed[k], sh = G.shake[k] ? Math.sin(clock * 80) * 2.5 : 0, x = tx(c) + sh, y = ty(r) + 2, B = G.b;
    ell(x + 3, y + 12, 18, 6, "rgba(0,0,0,.18)");
    ctx.fillStyle = B.rk2; ctx.beginPath(); for (let a = 0; a < 8; a++) { const an = a / 8 * 6.28, rad = 16 + Math.sin(a * 2.3 + s * 9) * 3; ctx.lineTo(x + Math.cos(an) * rad, y + Math.sin(an) * rad * .78); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = B.rk; ctx.beginPath(); for (let a = 0; a < 8; a++) { const an = a / 8 * 6.28, rad = 13 + Math.sin(a * 2.3 + s * 9) * 3; ctx.lineTo(x - 2 + Math.cos(an) * rad, y - 4 + Math.sin(an) * rad * .72); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.ellipse(x - 6, y - 9, 5, 3, -.4, 0, 7); ctx.fill();
    const full = crystal ? 5 : 4, dmg = full - G.hp[k];
    if (dmg > 0) { ctx.strokeStyle = "rgba(40,30,30,.6)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 2, y - 12); ctx.lineTo(x + 2, y - 4); ctx.lineTo(x - 1, y + 2); if (dmg > 1) { ctx.moveTo(x + 2, y - 4); ctx.lineTo(x + 9, y - 2); } if (dmg > 2) { ctx.moveTo(x - 1, y + 2); ctx.lineTo(x - 8, y + 6); } ctx.stroke(); }
    if (crystal) {
      const gl = .5 + .3 * Math.sin(clock * 3 + s * 6);
      ctx.globalAlpha = gl * .5; circ(x, y - 10, 22, "#E0A8FF"); ctx.globalAlpha = 1;
      for (const [ox, h, w] of [[-7, 16, 5], [0, 22, 6], [7, 14, 5]]) { ctx.fillStyle = "#B060E8"; ctx.beginPath(); ctx.moveTo(x + ox - w, y - 4); ctx.lineTo(x + ox, y - 4 - h); ctx.lineTo(x + ox + w, y - 4); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#E8C0FF"; ctx.beginPath(); ctx.moveTo(x + ox - w * .3, y - 6); ctx.lineTo(x + ox, y - 4 - h); ctx.lineTo(x + ox + w * .2, y - 6); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = "#FFE85A"; star(x + 10, y - 26 + Math.sin(clock * 4) * 2, 5); ctx.fill();
    }
  }
  function drawItems(k, it) {
    const c = Math.floor(k / ROWS), r = k % ROWS, x = tx(c), y = ty(r) + 4, n = Math.min(it.n, 6);
    for (let j = 0; j < n; j++) drawUnit(it.t, x + ((j % 3) - 1) * 8, y - Math.floor(j / 3) * 7 + (j % 2) * 3);
    if (it.n > 1) { ctx.fillStyle = "rgba(0,0,0,.55)"; rr(x + 8, y + 4, 16, 14, 6); ctx.fill(); txt(it.n, x + 16, y + 11.5, F(700, 11), "#fff"); }
  }
  function drawUnit(t, x, y) {
    if (t === "wood") { ctx.fillStyle = "#8A5A30"; rr(x - 9, y - 4, 18, 8, 4); ctx.fill(); circ(x + 8, y, 4, "#D8A868"); circ(x + 8, y, 1.6, "#A87838"); }
    else if (t === "stone") { ctx.fillStyle = "#8A9098"; ctx.beginPath(); ctx.ellipse(x, y, 8, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#B8BEC6"; ctx.beginPath(); ctx.ellipse(x - 2, y - 2, 4, 2.5, 0, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = "#8A5A30"; ctx.fillRect(x - 7, y - 6, 4, 12); ctx.fillRect(x + 3, y - 6, 4, 12); ctx.fillStyle = "#9AA2AE"; ctx.fillRect(x - 10, y - 4, 20, 3); ctx.fillRect(x - 10, y + 1, 20, 3); }
  }
  function drawCar(k) {
    const p = k === 0 ? posAt(G.train.s) : wagonPos(k); if (p.x < G.cam - 60 || p.x > G.cam + W + 60) return;
    let tilt = 0; if (G.fail) tilt = Math.min(.5, G.endT * .8);
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a + tilt);
    ctx.fillStyle = "rgba(0,0,0,.2)"; rr(-19, -12, 40, 28, 6); ctx.fill();
    ctx.fillStyle = "#2A2A30"; for (const wx of [-11, 9]) { ctx.fillRect(wx - 5, -15, 10, 5); ctx.fillRect(wx - 5, 10, 10, 5); }
    if (k === 0) {
      ctx.fillStyle = "#C8302A"; rr(-19, -12, 38, 24, 5); ctx.fill();
      ctx.fillStyle = "#E8503A"; rr(-4, -9, 24, 18, 8); ctx.fill(); ctx.fillStyle = "#F2C230"; ctx.fillRect(2, -9, 2.5, 18); ctx.fillRect(10, -9, 2.5, 18);
      ctx.fillStyle = "#8A1E1A"; rr(-19, -12, 15, 24, 4); ctx.fill(); ctx.fillStyle = "#3A2A2A"; rr(-17, -10, 11, 20, 3); ctx.fill(); ctx.fillStyle = "#9AD0F0"; ctx.fillRect(-15, -8, 7, 4); ctx.fillRect(-15, 4, 7, 4);
      circ(12, 0, 5.5, "#2A2A30"); circ(12, 0, 3, "#555");
      ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.moveTo(20, -10); ctx.lineTo(26, 0); ctx.lineTo(20, 10); ctx.closePath(); ctx.fill();
      circ(21, 0, 2.6, "#FFF6B0");
    } else if (k === 1) {
      ctx.fillStyle = "#8A5A30"; rr(-18, -12, 36, 24, 4); ctx.fill(); ctx.fillStyle = "#6A4020"; rr(-15, -9, 30, 18, 3); ctx.fill();
      const wd = Math.min(G.depo.wood, 6), sn = Math.min(G.depo.stone, 6);
      ctx.restore(); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(.72, .72);
      for (let j = 0; j < wd; j++) drawUnit("wood", -8 + (j % 2) * 3, -6 + Math.floor(j / 2) * -4 + (j % 2) * 2);
      for (let j = 0; j < sn; j++) drawUnit("stone", 8 - (j % 2) * 3, 4 - Math.floor(j / 2) * 4);
    } else {
      ctx.fillStyle = "#3A6AA8"; rr(-18, -12, 36, 24, 4); ctx.fill(); ctx.fillStyle = "#2A4A78"; rr(-15, -9, 30, 18, 3); ctx.fill();
      ctx.restore(); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(.72, .72);
      const ra = Math.min(G.shop.rails, 8); for (let j = 0; j < ra; j++) drawUnit("rail", -5 + (j % 2) * 4, 2 - j * 3);
      ctx.save(); ctx.translate(10, -6); ctx.rotate(G.shop.prog > 0 ? clock * 5 : 0); ctx.fillStyle = "#C8CED8"; for (let a = 0; a < 6; a++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-2, -8, 4, 5); } circ(0, 0, 5.5, "#C8CED8"); circ(0, 0, 2.2, "#2A4A78"); ctx.restore();
      if (G.shop.prog > 0) { ctx.strokeStyle = "#7AF07A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(10, -6, 11, -Math.PI / 2, -Math.PI / 2 + G.shop.prog * 6.283); ctx.stroke(); }
    }
    ctx.restore();
  }
  function drawStation() {
    const x0 = (G.w - 3) * TS, y0 = OY + (G.rs - 1) * TS; if (x0 > G.cam + W) return;
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(x0 + 4, y0 + 8, 3 * TS, TS);
    ctx.fillStyle = "#F2E4C8"; ctx.fillRect(x0, y0 - 6, 3 * TS, TS + 4); ctx.fillStyle = "#C85A3A"; ctx.beginPath(); ctx.moveTo(x0 - 6, y0 - 4); ctx.lineTo(x0 + 1.5 * TS, y0 - 30); ctx.lineTo(x0 + 3 * TS + 6, y0 - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6A4A3A"; ctx.fillRect(x0 + 50, y0 + 6, 20, 32); ctx.fillStyle = "#8AC8F0"; ctx.fillRect(x0 + 12, y0 + 8, 22, 16); ctx.fillRect(x0 + 86, y0 + 8, 22, 16);
    ctx.fillStyle = "#fff"; rr(x0 + 24, y0 - 24, 72, 16, 6); ctx.fill(); txt("İSTASYON", x0 + 60, y0 - 15.5, F(700, 10), "#C85A3A");
    ctx.strokeStyle = "#555"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 110, y0 - 8); ctx.lineTo(x0 + 110, y0 - 40); ctx.stroke(); ctx.fillStyle = ["#E8503A", "#F2C230", "#3DAE5A"][Math.floor(clock * 2) % 3]; ctx.beginPath(); ctx.moveTo(x0 + 110, y0 - 40); ctx.lineTo(x0 + 110 + 14 + Math.sin(clock * 6) * 2, y0 - 35); ctx.lineTo(x0 + 110, y0 - 30); ctx.fill();
    // bekleyen yolcular
    for (let k = 0; k < 3; k++) { const px = x0 + 22 + k * 36, py = OY + (G.rs + 1) * TS - 8 + (G.done ? -Math.abs(Math.sin(clock * 8 + k)) * 6 : 0); circ(px, py, 6, ["#E8A0C0", "#A0C8E8", "#F2D27A"][k]); circ(px, py - 8, 4.5, "#F2C6A0"); }
  }
  function drawPlayer(p) {
    const C = PCOL[p.k], robot = store.solo && p.k === 1 || bot, x = p.x, y = p.y, bob = Math.abs(Math.sin(p.walk)) * 2;
    ell(x, y + 12, 12, 5, "rgba(0,0,0,.22)");
    ctx.fillStyle = "#3A3A4A"; const lg = Math.sin(p.walk) * 4; ctx.beginPath(); ctx.ellipse(x - 5, y + 9 + lg * .3, 3.5, 4, 0, 0, 7); ctx.ellipse(x + 5, y + 9 - lg * .3, 3.5, 4, 0, 0, 7); ctx.fill();
    const yy = y - bob;
    if (robot && p.k === 1) { ctx.fillStyle = "#A8B4C4"; rr(x - 10, yy - 8, 20, 18, 6); ctx.fill(); ctx.fillStyle = "#C8D4E4"; rr(x - 9, yy - 24, 18, 16, 5); ctx.fill(); ctx.fillStyle = "#2A3A4A"; rr(x - 6, yy - 20, 12, 7, 3); ctx.fill(); const ex = Math.cos(p.fa) * 2; circ(x - 3 + ex, yy - 16.5, 1.8, "#7AF0FF"); circ(x + 3 + ex, yy - 16.5, 1.8, "#7AF0FF"); ctx.strokeStyle = "#556"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, yy - 24); ctx.lineTo(x, yy - 30); ctx.stroke(); circ(x, yy - 31, 2.5, "#E8503A"); }
    else {
      ctx.fillStyle = C.s; rr(x - 10, yy - 7, 20, 17, 7); ctx.fill(); ctx.fillStyle = "#3A5AA8"; ctx.fillRect(x - 10, yy + 4, 20, 4);
      circ(x, yy - 15, 10, "#F2C6A0"); const ex = Math.cos(p.fa) * 3, ey = Math.sin(p.fa) * 1.5;
      if (Math.sin(p.fa) > -.6) { circ(x - 3.5 + ex, yy - 14 + ey, 1.7, "#2A2A2A"); circ(x + 3.5 + ex, yy - 14 + ey, 1.7, "#2A2A2A"); }
      ctx.fillStyle = C.h; ctx.beginPath(); ctx.arc(x, yy - 18, 11, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(x + 11, yy - 17); ctx.lineTo(x - 11, yy - 17); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(x - 2, yy - 28, 4, 9);
      ctx.fillStyle = C.h; ctx.beginPath(); ctx.ellipse(x + Math.cos(p.fa) * 7, yy - 17 + Math.sin(p.fa) * 2, 7, 2.6, 0, 0, 7); ctx.fill();
    }
    // tutulan alet çarpması
    if (p.hitT > 0) { const ang = p.hitT * 30; ctx.save(); ctx.translate(x + p.dx * 12, yy - 4 + p.dy * 8); ctx.rotate(Math.atan2(p.dy, p.dx) - .8 + Math.sin(ang) * .9); ctx.fillStyle = "#8A5A30"; ctx.fillRect(0, -1.5, 14, 3); ctx.fillStyle = "#B8C0CC"; ctx.fillRect(10, -5, 5, 10); ctx.restore(); }
    // taşınan yük
    if (p.carry) { const n = Math.min(p.carry.n, 6), sc = 1 + (p.bump > 0 ? p.bump * 2 : 0); ctx.save(); ctx.translate(x, yy - 34); ctx.scale(sc * .9, sc * .9); for (let j = 0; j < n; j++) drawUnit(p.carry.t, 0, -j * 6); ctx.restore(); if (p.carry.n >= cap()) { ctx.fillStyle = "rgba(0,0,0,.5)"; rr(x + 10, yy - 44, 26, 13, 6); ctx.fill(); txt("dolu", x + 23, yy - 37.5, F(700, 9), "#FFE07A"); } }
    if (G.t < 6 && !bot) { const a = Math.min(1, 6 - G.t); ctx.globalAlpha = a; ctx.fillStyle = C.s; rr(x - 26, y + 18, 52, 16, 8); ctx.fill(); txt(robot && p.k === 1 ? "Robot" : C.n, x, y + 26.5, F(700, 11), "#fff"); ctx.globalAlpha = 1; }
  }
  function drawWater(c, r, k) {
    const x = c * TS, y = OY + r * TS, B = G.b; ctx.fillStyle = B.wa; ctx.fillRect(x, y, TS, TS);
    ctx.strokeStyle = B.wa2; ctx.lineWidth = 2; ctx.beginPath(); for (let j = 0; j < 2; j++) { const yy = y + 12 + j * 16 + Math.sin(clock * 2 + c + j) * 2; ctx.moveTo(x + 6 + j * 8, yy); ctx.quadraticCurveTo(x + 12 + j * 8, yy - 4, x + 18 + j * 8, yy); } ctx.stroke();
    // kıyı
    ctx.fillStyle = "rgba(255,255,255,.25)"; if (code(c - 1, r) !== WA && code(c - 1, r) !== BR) ctx.fillRect(x, y, 3, TS); if (code(c + 1, r) !== WA && code(c + 1, r) !== BR) ctx.fillRect(x + TS - 3, y, 3, TS);
  }
  function drawBridge(c, r) {
    const x = c * TS, y = OY + r * TS; ctx.fillStyle = G.b.wa; ctx.fillRect(x, y, TS, TS);
    ctx.fillStyle = "#A8784A"; for (let j = 0; j < 5; j++) { ctx.fillRect(x + 1, y + 1 + j * 8, TS - 2, 6.5); } ctx.fillStyle = "#7A5230"; ctx.fillRect(x + 2, y, 3, TS); ctx.fillRect(x + TS - 5, y, 3, TS);
  }
  function drawPlay() {
    const cam = Math.round(G.cam), c0 = Math.max(0, Math.floor(cam / TS) - 1), c1 = Math.min(G.w - 1, Math.ceil((cam + W) / TS) + 1);
    ctx.fillStyle = G.b.g2; ctx.fillRect(0, OY, W, MAPH);
    ctx.save(); ctx.translate(-cam, 0);
    ctx.drawImage(bg, cam, 0, W, MAPH, cam, OY, W, MAPH);
    for (let c = c0; c <= c1; c++) for (let r = 0; r < ROWS; r++) { const g = G.grid[id(c, r)]; if (g === WA) drawWater(c, r); else if (g === BR) drawBridge(c, r); }
    // raylar
    for (let i = 0; i < G.path.length; i++) { const a = G.path[i]; if (a.c >= c0 && a.c <= c1) drawRailTile(G.path, i); }
    if (!G.connected) for (let i = 0; i < G.st.length; i++) drawRailTile(G.st, i);
    // öneri: sıradaki kare
    if (!G.connected && G.route.length && (G.p.some(p => p.carry && p.carry.t === "rail") || G.train.s > G.path.length - 4)) { const nx = G.route[0], g = G.grid[id(nx.c, nx.r)]; if (g === GR || g === BR) { const arr = G.path.slice(-1).concat([nx]); if (G.route[1]) arr.push(G.route[1]); drawRailTile(arr, 1, true); } else { ctx.strokeStyle = "rgba(255,255,255," + (.4 + .3 * Math.sin(clock * 6)) + ")"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.strokeRect(nx.c * TS + 3, OY + nx.r * TS + 3, TS - 6, TS - 6); ctx.setLineDash([]); } }
    // yerdeki eşyalar
    for (const [k, it] of G.items) { const c = Math.floor(k / ROWS); if (c >= c0 && c <= c1) drawItems(k, it); }
    // sıralı çizim
    const L = [];
    for (let c = c0; c <= c1; c++) for (let r = 0; r < ROWS; r++) { const k = id(c, r), g = G.grid[k]; if (g === TR) L.push([ty(r) + 10, () => drawTree(c, r, k)]); else if (g === RK || g === CR) L.push([ty(r) + 10, () => drawRock(c, r, k, g === CR)]); }
    for (let k = 2; k >= 0; k--) { const p = k ? wagonPos(k) : posAt(G.train.s); L.push([p.y + 8, () => drawCar(k)]); }
    for (const p of G.p) L.push([p.y + 12, () => drawPlayer(p)]);
    L.push([OY + G.rs * TS, drawStation]);
    L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
    for (const s of G.smoke) { ctx.globalAlpha = Math.max(0, .55 * (1 - s.t / 1.6)); circ(s.x, s.y, s.r, "#E8E8EC"); } ctx.globalAlpha = 1;
    for (const q of G.parts) { ctx.globalAlpha = Math.max(0, 1 - q.t / q.life); ctx.fillStyle = q.c; ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); } ctx.globalAlpha = 1;
    for (const t of G.texts) { ctx.globalAlpha = Math.max(0, 1 - t.t / 1.2); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.font = F(700, t.big ? 26 : 16); ctx.textAlign = "center"; ctx.strokeText(t.s, t.x, t.y - t.t * 30); ctx.fillStyle = "#fff"; ctx.fillText(t.s, t.x, t.y - t.t * 30); } ctx.globalAlpha = 1;
    ctx.restore();
    // ekran dışı tren
    const ep = posAt(G.train.s); if (ep.x < cam - 10 || ep.x > cam + W + 10) { const left = ep.x < cam, ax = left ? 30 : W - 30, ay = Math.max(OY + 30, Math.min(OY + MAPH - 30, ep.y)); ctx.fillStyle = "rgba(200,48,42,.9)"; ctx.beginPath(); ctx.arc(ax, ay, 22, 0, 7); ctx.fill(); emo("🚂", ax, ay + 1, 20); ctx.fillStyle = "rgba(200,48,42,.9)"; ctx.beginPath(); const d = left ? -1 : 1; ctx.moveTo(ax + d * 30, ay); ctx.lineTo(ax + d * 20, ay - 8); ctx.lineTo(ax + d * 20, ay + 8); ctx.fill(); }
    // uyarı
    const left = G.path.length - 1 - G.train.s;
    if (!G.connected && G.cd <= 0 && left < 2.6 && !G.fail) { const a = .25 + .2 * Math.sin(clock * 10); const gr = ctx.createRadialGradient(W / 2, OY + MAPH / 2, 200, W / 2, OY + MAPH / 2, 620); gr.addColorStop(0, "rgba(232,64,58,0)"); gr.addColorStop(1, "rgba(232,64,58," + a + ")"); ctx.fillStyle = gr; ctx.fillRect(0, OY, W, MAPH);
      ctx.fillStyle = "rgba(160,30,30,.9)"; rr(W / 2 - 150, OY + 12, 300, 40, 14); ctx.fill(); txt(G.train.stopT > 0 ? (store.relax ? "Tren bekliyor: ray getir! 🛤️" : "Tren bekliyor! " + Math.max(0, Math.ceil(5 - G.train.stopT))) : "Ray bitiyor! 🛤️", W / 2, OY + 32, F(700, 19), "#fff"); }
    if (G.cd > 0) { ctx.fillStyle = "rgba(0,0,0,.45)"; rr(W / 2 - 170, OY + 14, 340, 48, 16); ctx.fill(); txt(G.cd > 1 ? "Tren " + Math.ceil(G.cd - 1) + " saniyede kalkıyor!" : "Haydi! 🚂", W / 2, OY + 38, F(700, 21), "#fff"); }
    if (G.done) { ctx.fillStyle = "rgba(255,255,255,.9)"; rr(W / 2 - 160, OY + 14, 320, 48, 16); ctx.fill(); txt("İstasyona vardık! 🎉", W / 2, OY + 38, F(700, 22), "#2A7A3A"); }
    if (G.fail) { ctx.fillStyle = "rgba(0,0,0," + Math.min(.4, G.endT * .4) + ")"; ctx.fillRect(0, OY, W, MAPH); }
    drawHud();
    for (const pid in joys) { const j = joys[pid]; if (j.mv < 10) continue; ctx.globalAlpha = .4; circ(j.x0, j.y0, 50, "rgba(255,255,255,.35)"); const dx = j.x - j.x0, dy = j.y - j.y0, m = Math.hypot(dx, dy), k = m > 50 ? 50 / m : 1; circ(j.x0 + dx * k, j.y0 + dy * k, 22, PCOL[j.side === 0 || store.solo ? 0 : 1].h); ctx.globalAlpha = 1; }
    if (paused) { ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(0, 0, W, H); txt("Duraklatıldı", W / 2, H / 2 - 10, F(700, 40), "#fff"); txt("Devam için dokun", W / 2, H / 2 + 34, F(600, 18), "#ddd"); }
  }
  function drawHud() {
    const g = ctx.createLinearGradient(0, 0, 0, OY); g.addColorStop(0, "#3A2A1E"); g.addColorStop(1, "#2A1E14"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, OY);
    ctx.fillStyle = "#1E140C"; ctx.fillRect(0, OY + MAPH, W, H - OY - MAPH);
    txt((G.i + 1) + ". " + G.L.n, 16, 21, F(700, 18), "#FFE8C0", "left"); txt(G.b.n + (store.relax ? " · rahat tren" : "") + (store.solo ? " · robot yardımcı" : ""), 16, 44, F(500, 12), "rgba(255,232,192,.7)", "left");
    // ilerleme
    const x0 = 250, x1 = 560, yy = 32, ep = posAt(G.train.s), f = Math.max(0, Math.min(1, ep.x / ((G.w - 1) * TS)));
    const ef = Math.max(0, Math.min(1, tx(endT().c) / ((G.w - 1) * TS)));
    ctx.fillStyle = "#4A3A2A"; rr(x0, yy - 5, x1 - x0, 10, 5); ctx.fill(); ctx.fillStyle = "#8A7A6A"; rr(x0, yy - 5, (x1 - x0) * ef, 10, 5); ctx.fill();
    ctx.fillStyle = "#F2C230"; rr(x0, yy - 5, (x1 - x0) * f, 10, 5); ctx.fill();
    emo("🏁", x1 + 14, yy, 18); emo("🚂", x0 + (x1 - x0) * f, yy - 2, 20);
    // sayaçlar
    const chip = (x, w, ic, v, col) => { ctx.fillStyle = "rgba(255,255,255,.1)"; rr(x, 12, w, 40, 12); ctx.fill(); emo(ic, x + 18, 32, 18); txt(v, x + 36, 33, F(700, 17), col || "#fff", "left"); };
    chip(610, 74, "🪵", G.depo.wood); chip(690, 74, "🪨", G.depo.stone); chip(770, 82, "🛤️", G.shop.rails, "#B8F0A0");
    if (G.shop.prog > 0) { ctx.fillStyle = "#7AF07A"; ctx.fillRect(776, 47, 70 * G.shop.prog, 3); }
    ctx.fillStyle = "rgba(255,255,255,.1)"; rr(858, 12, 90, 40, 12); ctx.fill();
    for (let k = 0; k < 3; k++) { ctx.fillStyle = k < 1 + G.crystals ? (k === 0 ? "rgba(255,210,63,.45)" : "#FFD23F") : "rgba(255,255,255,.2)"; star(876 + k * 27, 32, 10); ctx.fill(); }
    // alt ipucu
    txt(store.solo ? "WASD/oklar ya da parmakla yürü · Boşluk ya da dokun: yükü bırak" : "Enes: WASD + Boşluk   ·   Egemen: oklar + Enter   ·   Dokunmatik: ekranın iki yarısı", W / 2, OY + MAPH + 8, F(500, 11), "rgba(255,232,192,.6)");
  }

  // ---------- ekranlar ----------
  function drawMenu() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9AD8F8"); g.addColorStop(1, "#E8F6FF"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let k = 0; k < 4; k++) { const x = (k * 290 + clock * 12) % (W + 200) - 100; ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.ellipse(x, 60 + k * 14, 50, 14, 0, 0, 7); ctx.ellipse(x + 30, 52 + k * 14, 30, 14, 0, 0, 7); ctx.fill(); }
    txt("🚂 Ray Ekibi", W / 2, 44, F(700, 40), "#2A4A1A"); txt("Tren geliyor: önüne ray döşeyin!", W / 2, 80, F(600, 16), "#3A6A2A");
    // bölge bantları
    for (let b = 0; b < 4; b++) { const B = BIO[b]; ctx.fillStyle = B.g1; rr(30 + b * 230, 104, 220, 350, 22); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.07)"; rr(30 + b * 230, 412, 220, 42, 22); ctx.fill(); txt(B.n, 140 + b * 230, 433, F(700, 16), "#3A3A2A"); }
    // hat
    ctx.strokeStyle = "#8A5A30"; ctx.lineWidth = 12; ctx.setLineDash([4, 6]); ctx.beginPath(); for (let i = 0; i < 12; i++) { const n = NODE(i); ctx.lineTo(n.x, n.y); } ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#6A707A"; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 12; i++) { const n = NODE(i); ctx.lineTo(n.x, n.y); } ctx.stroke();
    let cur = 0; for (let i = 0; i < 12; i++) if (unlocked(i)) cur = i;
    for (let i = 0; i < 12; i++) {
      const n = NODE(i), ok = unlocked(i), st = store.stars[i] || 0;
      circ(n.x, n.y + 3, 27, "rgba(0,0,0,.15)"); circ(n.x, n.y, 27, ok ? (st ? "#FFF6D8" : "#FFFFFF") : "#B8B8B8"); ctx.strokeStyle = ok ? "#C85A3A" : "#888"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(n.x, n.y, 27, 0, 7); ctx.stroke();
      if (ok) txt(i + 1, n.x, n.y + 1, F(700, 22), "#C85A3A"); else emo("🔒", n.x, n.y + 1, 20);
      for (let k = 0; k < 3; k++) { ctx.fillStyle = k < st ? "#FFD23F" : "rgba(0,0,0,.15)"; star(n.x - 20 + k * 20, n.y + 37, 8); ctx.fill(); }
      ctx.font = F(700, 12); const nw = ctx.measureText(LEVELS[i].n).width + 14; ctx.fillStyle = "rgba(255,255,255,.8)"; rr(n.x - nw / 2, n.y - 47, nw, 18, 9); ctx.fill();
      txt(LEVELS[i].n, n.x, n.y - 38, F(700, 12), ok ? "#2A3A2A" : "rgba(0,0,0,.35)");
    }
    const cn = NODE(cur); emo("🚂", cn.x + 38, cn.y - 10 + Math.sin(clock * 4) * 2, 26);
    for (const b of MB) {
      const on = b.k === "solo" ? store.solo : b.k === "relax" ? store.relax : false;
      ctx.fillStyle = b.k === "garage" ? "#C85A3A" : on ? "#7A5AD8" : "#3DAE5A"; rr(b.x, b.y, b.w, b.h, 16); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      const s = b.k === "solo" ? (store.solo ? "🤖 Tek kişi + robot" : "👥 İki kişi") : b.k === "relax" ? (store.relax ? "🐢 Rahat: tren bekler" : "🚂 Normal tren") : "🔧 Garaj  ·  🔩 " + store.bolts + " civata";
      txt(s, b.x + b.w / 2, b.y + b.h / 2 + 1, F(700, 18), "#fff");
    }
    txt("Rahat modda ray bitince tren kaza yapmaz, bekler. Tek kişide robot malzeme taşır.", W / 2, 566, F(500, 13), "#3A5A3A");
    if (garage) drawGarage();
  }
  function drawGarage() {
    ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8EC"; rr(90, 40, 780, 520, 26); ctx.fill(); ctx.strokeStyle = "#C85A3A"; ctx.lineWidth = 4; ctx.stroke();
    txt("🔧 Garaj", 130, 86, F(700, 30), "#C85A3A", "left"); txt("🔩 " + store.bolts + " civata", 520, 86, F(700, 20), "#6A4A2A");
    ctx.fillStyle = "#C85A3A"; rr(GX.x, GX.y, GX.w, GX.h, 14); ctx.fill(); txt("✕", GX.x + 23, GX.y + 24, F(700, 22), "#fff");
    UPG.forEach((u, i) => {
      const y = 132 + i * 76, lv = store.up[u.k] || 0, max = u.v.length - 1;
      ctx.fillStyle = i % 2 ? "#FFF0DC" : "#FFF6E8"; rr(120, y, 720, 62, 14); ctx.fill();
      emo(u.ic, 154, y + 31, 30); txt(u.n, 190, y + 20, F(700, 18), "#4A3A2A", "left"); txt(u.d, 190, y + 43, F(500, 13), "#7A6A5A", "left");
      for (let k = 0; k < max; k++) { ctx.fillStyle = k < lv ? "#3DAE5A" : "#E0D4C4"; rr(470 + k * 30, y + 22, 24, 18, 6); ctx.fill(); }
      const b = GB(i);
      if (lv >= max) { txt("En iyi ✓", b.x + b.w / 2, b.y + b.h / 2, F(700, 17), "#3DAE5A"); }
      else { const c = u.c[lv + 1], can = store.bolts >= c; ctx.fillStyle = can ? "#3DAE5A" : "#BDB4A8"; rr(b.x, b.y + 4, b.w, b.h - 8, 14); ctx.fill(); txt("🔩 " + c + "  Al", b.x + b.w / 2, b.y + b.h / 2, F(700, 17), "#fff"); }
    });
    txt("Civata: her hatta kazanılır; kristaller ve artan raylar fazladan verir.", 480, 530, F(500, 13), "#7A6A5A");
  }
  function drawBrief() {
    const a = Math.min(1, brief.t / .3); ctx.fillStyle = "rgba(10,20,10," + .6 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8EC"; rr(150, 76, 660, 460, 26); ctx.fill(); ctx.strokeStyle = "#C85A3A"; ctx.lineWidth = 4; ctx.stroke();
    txt((G.i + 1) + ". " + G.L.n, W / 2, 116, F(700, 30), "#C85A3A"); txt(G.b.n + " · " + G.w + " kare uzunluk" + (G.L.river ? " · " + G.L.river + " nehir" : ""), W / 2, 148, F(500, 15), "#7A6A5A");
    const steps = [["🪓", "Ağacı kes, kayayı kır", "içine doğru yürü"], ["🚃", "Depo vagonuna götür", "odun + taş"], ["⚙️", "Atölye ray yapar", "boş elle al"], ["🛤️", "Rayın ucundan yürü", "ray döşenir"]];
    steps.forEach((s, k) => { const x = 200 + k * 150; ctx.fillStyle = "#FFEFD8"; rr(x - 8, 172, 134, 112, 16); ctx.fill(); emo(s[0], x + 59, 204, 34); txt(s[1], x + 59, 242, F(700, 13), "#4A3A2A"); txt(s[2], x + 59, 264, F(500, 12), "#8A7A6A"); if (k < 3) txt("→", x + 133, 228, F(700, 18), "#C85A3A"); });
    const tips = [];
    if (G.L.river) tips.push("🌊 Nehir var! Elinde odun varken suya yürü: köprü kurarsın.");
    tips.push("💎 Mor kristalleri kır: her biri bir yıldız daha!");
    if (G.i === 0) tips.push("📦 Yükü bırakmak için Boşluk/Enter ya da ekrana kısa dokun.");
    else if (G.i === 1) tips.push("↩️ Yanlış ray mı? Son rayın üstünde boş elle eylem tuşu: geri alır.");
    else tips.push(store.relax ? "🐢 Rahat mod: ray bitince tren bekler." : "⚠️ Ray biterse tren 5 saniye bekler, sonra devrilir!");
    tips.forEach((t, k) => txt(t, W / 2, 312 + k * 28, F(600, 15), "#4A5A3A"));
    ctx.fillStyle = "#FFF0D8"; rr(190, 400, 280, 70, 16); ctx.fill(); ctx.fillStyle = "#E4F0FF"; rr(490, 400, 280, 70, 16); ctx.fill();
    txt("🟠 Enes", 330, 420, F(700, 16), "#C8602A"); txt("WASD + Boşluk · sol yarı", 330, 446, F(500, 13), "#6A5A4A");
    txt(store.solo ? "🤖 Robot" : "🔵 Egemen", 630, 420, F(700, 16), "#3A6AD8"); txt(store.solo ? "Malzeme toplar, depoya taşır" : "Oklar + Enter · sağ yarı", 630, 446, F(500, 13), "#4A5A6A");
    ctx.fillStyle = "#3DAE5A"; rr(380, 484, 200, 42, 16); ctx.fill(); txt("Başla ▶", W / 2, 506, F(700, 20), "#fff");
  }
  function drawResult() {
    const t = result.tt, a = Math.min(1, t / .3); ctx.fillStyle = "rgba(10,20,10," + .6 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8EC"; rr(220, 96, 520, 420, 26); ctx.fill(); ctx.strokeStyle = result.win ? "#3DAE5A" : "#C85A3A"; ctx.lineWidth = 4; ctx.stroke();
    if (result.win) {
      txt("İstasyona vardınız! 🎉", W / 2, 140, F(700, 30), "#2A7A3A");
      for (let k = 0; k < 3; k++) { const tt = t - .3 - k * .25; if (tt < 0) continue; if (!result["s" + k]) { result["s" + k] = 1; if (k < result.st) sfx.star(k); } const s = Math.min(1, tt * 4) * (1 + Math.max(0, .3 - tt)); ctx.save(); ctx.translate(380 + k * 100, 218 - (k === 1 ? 12 : 0)); ctx.scale(s, s); ctx.fillStyle = k < result.st ? "#FFD23F" : "#E0D8CC"; star(0, 0, 36); ctx.fill(); ctx.restore(); }
      txt("⭐ varış  +  💎 " + G.crystals + "/2 kristal", W / 2, 288, F(600, 17), "#4A3A2A");
      txt("🔩 +" + result.bolts + " civata" + (result.first ? " (ilk varış +5)" : "") + "  ·  artan ray: " + result.spare, W / 2, 322, F(600, 16), "#6A4A2A");
      txt("Süre " + fmt(result.t) + " · " + G.railsLaid + " ray döşendi" + (G.bridges ? " · " + G.bridges + " köprü" : ""), W / 2, 354, F(500, 14), "#7A6A5A");
      if (store.bolts >= 12) txt("Garajda yeni geliştirme alabilirsiniz! 🔧", W / 2, 390, F(600, 14), "#C85A3A");
    } else {
      txt("Tren raydan çıktı! 💥", W / 2, 150, F(700, 30), "#C85A3A");
      emo("🚂", W / 2, 230, 70);
      txt("Ray bitmeden yenisini döşeyin.", W / 2, 300, F(600, 17), "#4A3A2A");
      txt("İpucu: biri malzeme taşısın, diğeri ray döşesin!", W / 2, 334, F(500, 15), "#7A6A5A");
      txt("Menüden \"Rahat tren\" seçilirse tren devrilmez.", W / 2, 364, F(500, 14), "#7A6A5A");
    }
    if (t > .9) RB.forEach(b => { if (b.k === "next" && !result.win) return; const dis = b.k === "next" && G.i >= 11; ctx.fillStyle = dis ? "#AAA" : b.k === "next" ? "#3DAE5A" : b.k === "again" ? "#F28A3A" : "#7A5AD8"; const bx = rbR(b).x; rr(bx, b.y, b.w, b.h, 16); ctx.fill(); txt(b.k === "next" ? "Sonraki ▶" : b.k === "again" ? "↺ Tekrar" : "☰ Hat", bx + b.w / 2, b.y + b.h / 2 + 1, F(700, 17), "#fff"); });
  }
  function render() { if (state === "menu") { drawMenu(); return; } drawPlay(); if (state === "brief") drawBrief(); if (state === "result") drawResult(); }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__re = {
    get G() { return G; }, get state() { return state; }, get result() { return result; }, store: () => store, build, start, go, step, update, render, LEVELS, planRoute, posAt,
    setGarage(v) { garage = v; },
    // mode: 2 = iki bot (biri döşer, biri toplar), 1 = tek bot hepsini yapar
    botRun(i, opt) { opt = opt || {}; fast = true; build(i); const sr = store.relax; store.relax = !!opt.relax; bot = opt.mode || 2; let t = 0;
      while (!G.done && !G.fail && t < (opt.limit || 400)) { step(DT); t += DT; }
      const r = { i, done: G.done, fail: G.fail, t: Math.round(G.t), crystals: G.crystals, laid: G.railsLaid, bridges: G.bridges, minLead: G.minLead }; bot = 0; fast = false; store.relax = sr; return r; }
  };
})();
