(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "makas-ustasi";

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    flip() { noise(.06, .2, 2400, 3); tone(320, .05, "square", .04); }, whistle() { const t = now(); tone(880, .18, "square", .03, t); tone(1100, .25, "square", .03, t + .02); },
    good(n) { const t = now(), b = 660 * Math.pow(1.06, Math.min(n, 10)); tone(b, .1, "triangle", .07, t); tone(b * 1.5, .16, "triangle", .06, t + .07); },
    bad() { noise(.35, .25, 300, .8); tone(150, .3, "square", .06, 0, 70); }, tap() { tone(700, .05, "triangle", .05); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); }, auto() { tone(500, .06, "sine", .04, 0, 700); },
    win() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, "triangle", .08, t + i * .1)); }, lose() { const t = now(); [392, 330, 262].forEach((f, i) => tone(f, .25, "triangle", .07, t + i * .14)); }
  };
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  let store = { stars: [], best: 0 };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  const COLS = [
    { n: "Kırmızı", c: "#E8403A", d: "#9A2418" }, { n: "Mavi", c: "#3A86E0", d: "#1E4E98" }, { n: "Sarı", c: "#F2C230", d: "#A8801A" }, { n: "Yeşil", c: "#3DAE5A", d: "#1E6A34" },
    { n: "Mor", c: "#9A5AD8", d: "#5E2E98" }, { n: "Turuncu", c: "#F28A2A", d: "#A85A10" }, { n: "Pembe", c: "#F27AB0", d: "#A83E70" }, { n: "Turkuaz", c: "#2AC8C8", d: "#147A7A" }
  ];
  const SEASONS = [
    { n: "Yaz", g1: "#8ACB5A", g2: "#6AAE4A", tree: "#3A8A3A", dot: "rgba(255,255,255,.18)" },
    { n: "Sonbahar", g1: "#C8B45A", g2: "#A8924A", tree: "#D8702A", dot: "rgba(255,230,180,.2)" },
    { n: "Kış", g1: "#E8F0F6", g2: "#C8D8E6", tree: "#3A6A5A", dot: "rgba(255,255,255,.6)" }
  ];
  const NL = 18;
  const LEAVES = [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 8];
  function lvParams(i) {
    if (i < 0) return { leaves: 6, trains: 1e9, gap: 3.0, speed: 90, autos: 1, season: 0, seed: 777 };
    return { leaves: LEAVES[i], trains: 8 + i, gap: Math.max(1.55, 3.3 - i * .1), speed: 84 + i * 4, autos: i >= 8 ? 1 + Math.floor((i - 8) / 4) : 0, season: Math.floor(i / 6), seed: 100 + i * 31 };
  }
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- harita ----------
  let L = null;
  function build(i) {
    const P = lvParams(i), rnd = mulberry(P.seed), nodes = [], edges = [];
    const mk = (n, depth) => {
      const node = { id: nodes.length, depth, kids: [], state: 0, leaf: n === 1, auto: false, flipT: 0 }; nodes.push(node);
      if (n > 1) { let k = Math.max(1, Math.min(n - 1, Math.round(n / 2 + (rnd() - .5) * (n > 3 ? 2 : 1)))); node.kids = [mk(k, depth + 1), mk(n - k, depth + 1)]; }
      return node;
    };
    const root = mk(P.leaves, 0);
    const leaves = nodes.filter(n => n.leaf), maxD = Math.max(...nodes.filter(n => !n.leaf).map(n => n.depth)) + 1;
    const top = 92, bot = 548, sp = (bot - top) / leaves.length;
    leaves.forEach((n, k) => { n.y = top + sp * (k + .5); n.x = 866; });
    const colW = (866 - 190 - 90) / Math.max(1, maxD);
    const setPos = n => { if (n.leaf) return; n.kids.forEach(setPos); n.x = 190 + n.depth * colW + (rnd() - .5) * 20; n.y = (n.kids[0].y + n.kids[1].y) / 2 + (rnd() - .5) * 16; };
    setPos(root);
    // istasyon renkleri
    const cols = [0, 1, 2, 3, 4, 5, 6, 7].slice(0, leaves.length).sort(() => rnd() - .5); leaves.forEach((n, k) => n.color = cols[k]);
    const colorsOf = n => n.leaf ? [n.color] : n.kids.flatMap(colorsOf); nodes.forEach(n => n.cols = new Set(colorsOf(n)));
    // kenarlar
    const tunnel = { x: 62, y: root.y };
    const mkEdge = (a, b, from, to) => { const pts = [], dx = b.x - a.x; let len = 0; for (let k = 0; k <= 40; k++) { const t = k / 40, u = 1 - t; const x = u * u * u * a.x + 3 * u * u * t * (a.x + dx * .5) + 3 * u * t * t * (b.x - dx * .5) + t * t * t * b.x, y = u * u * u * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * b.y; if (k) len += Math.hypot(x - pts[pts.length - 1][0], y - pts[pts.length - 1][1]); pts.push([x, y, len]); } const e = { from, to, pts, len }; edges.push(e); return e; };
    const entry = mkEdge(tunnel, root, null, root);
    nodes.forEach(n => { n.out = n.kids.map(k => mkEdge(n, k, n, k)); });
    // otomatik makaslar
    const inner = nodes.filter(n => !n.leaf && n !== root).sort(() => rnd() - .5); for (let k = 0; k < Math.min(P.autos, inner.length); k++) inner[k].auto = true;
    nodes.filter(n => !n.leaf).forEach((n, k) => { n.key = k + 1; n.state = rnd() < .5 ? 0 : 1; });
    // dekor
    const deco = []; for (let k = 0; k < 40; k++) { const x = rnd() * W, y = 70 + rnd() * 510; let ok = edges.every(e => e.pts.every(p => Math.hypot(p[0] - x, p[1] - y) > 34)) && Math.hypot(x - tunnel.x, y - tunnel.y) > 70 && leaves.every(l => Math.hypot(l.x + 30 - x, l.y - y) > 60) && x < 900; if (ok) deco.push({ x, y, k: rnd() < .7 ? "tree" : rnd() < .5 ? "rock" : "flower", s: .7 + rnd() * .5 }); }
    L = { i, P, nodes, edges, root, leaves, tunnel, entry, deco, trains: [], spawned: 0, done: 0, ok: 0, wrong: 0, hearts: 3, t: 0, next: 1.2, queue: [], over: false, combo: 0, score: 0, puffs: [], fx: [], endT: 0, endless: i < 0 };
    for (let k = 0; k < 3; k++) L.queue.push(pickColor());
    return L;
  }
  function pickColor() { const cs = L.leaves.map(l => l.color), last = L.queue.slice(-2); let c, g = 0; do { c = cs[Math.floor(Math.random() * cs.length)]; } while (g++ < 10 && last.length === 2 && last[0] === c && last[1] === c); return c; }
  function edgePos(e, s) { const P = e.pts; let lo = 0, hi = P.length - 1; s = Math.max(0, Math.min(e.len, s)); while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][2] <= s) lo = m; else hi = m; } const a = P[lo], b = P[hi], t = (s - a[2]) / ((b[2] - a[2]) || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; }

  // ---------- oyun ----------
  let state = "menu", paused = false, clock = 0, acc = 0, shake = 0, result = null, bot = false, help = 0;
  const DT = 1 / 60;
  function start(i) { build(i); state = "play"; paused = false; result = null; acc = 0; setPauseIcon(); help = i === 0 && !store.seenHelp ? 1 : 0; }
  function spawn() {
    const c = L.queue.shift(); L.queue.push(pickColor());
    L.trains.push({ e: L.entry, s: 0, c, v: L.P.speed * (L.endless ? 1 + Math.min(1.2, L.t / 160) : 1), trail: [], dead: false, smoke: 0 });
    L.spawned++; sfx.whistle();
  }
  function flip(n) { if (!n || n.leaf) return; n.state ^= 1; n.flipT = 1; sfx.flip(); }
  function step(dt) {
    L.t += dt;
    for (const n of L.nodes) if (n.flipT > 0) n.flipT = Math.max(0, n.flipT - dt * 5);
    // tren çıkışı
    const total = L.P.trains;
    if (L.spawned < total && !L.over) { L.next -= dt; const gap = L.endless ? Math.max(1.3, L.P.gap - L.t / 90) : L.P.gap; if (L.next <= 0) { const clear = L.trains.every(t => t.e !== L.entry || t.s > 70); if (clear) { spawn(); L.next = gap; } } }
    for (const t of L.trains) {
      if (t.dead) continue;
      t.s += t.v * dt;
      while (t.s >= t.e.len && !t.dead) {
        const n = t.e.to; t.s -= t.e.len;
        if (n.leaf) { arrive(t, n); break; }
        t.e = n.out[n.state];
        if (n.auto) { n.state ^= 1; n.flipT = 1; sfx.auto(); }
      }
      if (!t.dead) { const [x, y] = edgePos(t.e, t.s); t.trail.push([x, y]); if (t.trail.length > 90) t.trail.shift(); t.smoke -= dt; if (t.smoke <= 0) { t.smoke = .18; L.puffs.push({ x, y: y - 10, t: 0 }); } }
    }
    L.trains = L.trains.filter(t => !t.dead || (t.fade = (t.fade || 0) + dt) < .5);
    L.puffs = L.puffs.filter(p => (p.t += dt) < 1.2);
    L.fx = L.fx.filter(f => (f.t += dt) < (f.life || 1));
    if (!L.over && (L.hearts <= 0 || (L.spawned >= total && L.trains.every(t => t.dead)))) { L.over = true; L.endT = 0; }
    if (L.over) L.endT += dt;
  }
  function arrive(t, n) {
    t.dead = true; L.done++;
    if (t.c === n.color) { L.ok++; L.combo++; L.score += 10 * Math.min(5, L.combo); sfx.good(L.combo); for (let k = 0; k < 12; k++) L.fx.push({ k: "p", x: n.x + 20, y: n.y, vx: (Math.random() - .5) * 200, vy: -Math.random() * 200, t: 0, life: .8, c: COLS[t.c].c }); L.fx.push({ k: "txt", x: n.x - 10, y: n.y - 30, t: 0, life: 1, m: "+" + 10 * Math.min(5, L.combo) }); n.wave = 1; }
    else { L.wrong++; L.combo = 0; L.hearts--; sfx.bad(); shake = .35; L.fx.push({ k: "txt", x: n.x - 10, y: n.y - 30, t: 0, life: 1.2, m: "Yanlış istasyon!", bad: 1 }); for (let k = 0; k < 10; k++) L.puffs.push({ x: n.x + (Math.random() - .5) * 40, y: n.y - Math.random() * 20, t: Math.random() * .3, big: 1 }); }
  }
  function finish() {
    if (L.endless) { const sc = L.ok; const nb = sc > (store.best || 0); if (nb) store.best = sc; persist(); result = { endless: true, sc, nb, t: 0 }; sfx.lose(); }
    else { const won = L.hearts > 0, st = won ? L.hearts : 0; if (won) store.stars[L.i] = Math.max(store.stars[L.i] || 0, st); persist(); result = { won, st, t: 0 }; if (won) sfx.win(); else sfx.lose(); }
    state = "result";
  }

  // bot: her makas, ona en yakın gelen trenin istediği yöne
  function botThink() {
    const need = new Map();
    for (const t of L.trains) { if (t.dead) continue; const n = t.e.to; if (n.leaf) continue; const d = t.e.len - t.s; const cur = need.get(n); if (!cur || d < cur.d) need.set(n, { d, dir: n.kids[0].cols.has(t.c) ? 0 : 1 }); }
    // kuyruktaki ilk tren için kökü hazırla
    for (const [n, w] of need) if (n.state !== w.dir) flip(n);
  }

  // ---------- giriş ----------
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const lvRect = i => { const s = Math.floor(i / 6), k = i % 6; return { x: 60 + k * 142, y: 118 + s * 120, w: 126, h: 92 }; };
  const ENDB = { x: 330, y: 486, w: 300, h: 64 };
  const RB = [{ k: "menu", x: 270, y: 400, w: 130, h: 60 }, { k: "again", x: 415, y: 400, w: 130, h: 60 }, { k: "next", x: 560, y: 400, w: 130, h: 60 }];
  const unlocked = i => i === 0 || (store.stars[i - 1] || 0) > 0;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e);
    if (state === "menu") { for (let i = 0; i < NL; i++) if (inR(x, y, lvRect(i))) { if (unlocked(i)) { sfx.tap(); start(i); } else tone(200, .12, "square", .05); return; } if (inR(x, y, ENDB)) { if ((store.stars[5] || 0) > 0) { sfx.tap(); start(-1); } else tone(200, .12, "square", .05); } return; }
    if (state === "result") { if (result.t < .7) return; for (const b of RB) if (inR(x, y, b)) { sfx.tap(); if (b.k === "menu") state = "menu"; else if (b.k === "again") start(L.i); else { const n = L.i + 1; if (n < NL && unlocked(n)) start(n); else state = "menu"; } } return; }
    if (state !== "play") return;
    if (help) { help = 0; store.seenHelp = 1; persist(); return; }
    if (paused) { togglePause(); return; }
    let best = null, bd = 44; for (const n of L.nodes) { if (n.leaf) continue; const d = Math.hypot(x - n.x, y - n.y); if (d < bd) { bd = d; best = n; } }
    if (best) flip(best);
  });
  addEventListener("keydown", e => {
    if (state !== "play") return; audio();
    if (e.code === "KeyP" || e.code === "Escape") { togglePause(); return; }
    if (help) { help = 0; store.seenHelp = 1; persist(); return; }
    const m = /^(Digit|Numpad)(\d)$/.exec(e.code); if (m && !paused) { const n = L.nodes.find(q => !q.leaf && q.key === +m[2]); if (n) flip(n); }
  });
  function setPauseIcon() { const b = document.getElementById("pauseBtn"); b.textContent = paused ? "▶" : "❚❚"; b.setAttribute("aria-label", paused ? "Devam et" : "Duraklat"); }
  function togglePause() { if (state !== "play") return; paused = !paused; setPauseIcon(); }
  document.getElementById("pauseBtn").onclick = () => { audio(); togglePause(); };
  document.getElementById("mapBtn").onclick = () => { audio(); state = "menu"; paused = false; setPauseIcon(); };

  function update(dt) {
    clock += dt; if (shake > 0) shake -= dt; if (result) result.t += dt;
    if (state !== "play" || paused || help) return;
    acc += dt; let n = 0; while (acc >= DT && n++ < 5) { acc -= DT; if (bot) botThink(); step(DT); } if (acc > DT * 5) acc = 0;
    for (const nd of L.nodes) if (nd.wave) nd.wave = Math.max(0, nd.wave - dt);
    if (L.over && L.endT > 1) finish();
  }

  // ---------- çizim ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
  let trackCache = null;
  function drawTracks() {
    if (!trackCache || trackCache.L !== L) {
      const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); trackCache = { L, c };
      const S = SEASONS[L.P.season];
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, S.g1); gr.addColorStop(1, S.g2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = S.dot; for (let k = 0; k < 220; k++) { g.beginPath(); g.ellipse((k * 97) % W, (k * 61) % H, 5, 2, (k % 5) * .3, 0, 7); g.fill(); }
      for (const d of L.deco) { if (d.k === "tree") { g.fillStyle = "rgba(0,0,0,.15)"; g.beginPath(); g.ellipse(d.x + 4, d.y + 10, 18 * d.s, 6 * d.s, 0, 0, 7); g.fill(); g.fillStyle = "#6A4A2A"; g.fillRect(d.x - 3, d.y - 4, 6, 14); g.fillStyle = S.tree; g.beginPath(); g.arc(d.x, d.y - 14 * d.s, 16 * d.s, 0, 7); g.fill(); if (L.P.season === 2) { g.fillStyle = "#fff"; g.beginPath(); g.arc(d.x - 3, d.y - 22 * d.s, 8 * d.s, Math.PI, 0); g.fill(); } }
        else if (d.k === "rock") { g.fillStyle = "#8A8A90"; g.beginPath(); g.ellipse(d.x, d.y, 14 * d.s, 9 * d.s, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.ellipse(d.x - 4, d.y - 3, 5 * d.s, 3 * d.s, 0, 0, 7); g.fill(); }
        else { for (let p = 0; p < 5; p++) { g.fillStyle = ["#fff", "#F2C230", "#F27AB0"][p % 3]; g.beginPath(); g.arc(d.x + Math.cos(p * 1.3) * 6, d.y + Math.sin(p * 1.3) * 6, 3, 0, 7); g.fill(); } } }
      // balast
      g.lineCap = "round"; g.lineJoin = "round";
      for (const e of L.edges) { g.strokeStyle = "rgba(90,80,70,.35)"; g.lineWidth = 26; g.beginPath(); e.pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.strokeStyle = "#B8A890"; g.lineWidth = 20; g.stroke(); }
      // traversler
      g.strokeStyle = "#7A5A3A"; g.lineWidth = 4; g.lineCap = "butt";
      for (const e of L.edges) for (let s = 6; s < e.len; s += 14) { const [x, y, a] = edgePos(e, s), nx = -Math.sin(a), ny = Math.cos(a); g.beginPath(); g.moveTo(x + nx * 9, y + ny * 9); g.lineTo(x - nx * 9, y - ny * 9); g.stroke(); }
      // raylar
      g.strokeStyle = "#5A5A66"; g.lineWidth = 2.5;
      for (const e of L.edges) for (const o of [-5, 5]) { g.beginPath(); for (let s = 0; s <= e.len; s += 4) { const [x, y, a] = edgePos(e, s), nx = -Math.sin(a), ny = Math.cos(a); if (!s) g.moveTo(x + nx * o, y + ny * o); else g.lineTo(x + nx * o, y + ny * o); } g.stroke(); }
      // tünel dağı
      const T = L.tunnel; g.fillStyle = "#7A7A80"; g.beginPath(); g.moveTo(T.x - 70, T.y + 40); g.quadraticCurveTo(T.x - 50, T.y - 80, T.x + 10, T.y - 70); g.quadraticCurveTo(T.x + 40, T.y - 40, T.x + 30, T.y + 40); g.closePath(); g.fill();
      if (L.P.season === 2) { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(T.x - 50, T.y - 40); g.quadraticCurveTo(T.x - 30, T.y - 80, T.x + 10, T.y - 70); g.quadraticCurveTo(T.x + 20, T.y - 55, T.x + 20, T.y - 50); g.quadraticCurveTo(T.x - 10, T.y - 40, T.x - 50, T.y - 40); g.fill(); }
      g.fillStyle = "#2A2A2E"; g.beginPath(); g.moveTo(T.x - 8, T.y + 16); g.lineTo(T.x - 8, T.y - 6); g.arc(T.x + 6, T.y - 6, 14, Math.PI, 0); g.lineTo(T.x + 20, T.y + 16); g.closePath(); g.fill();
    }
    ctx.drawImage(trackCache.c, 0, 0);
  }
  function drawStation(n) {
    const C = COLS[n.color], x = n.x + 30, y = n.y, w = n.wave ? Math.sin(n.wave * 20) * .3 : 0;
    ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(x + 4, y + 18, 26, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#F2EEE4"; ctx.fillRect(x - 18, y - 12, 36, 28); ctx.fillStyle = C.c; ctx.beginPath(); ctx.moveTo(x - 24, y - 10); ctx.lineTo(x, y - 30); ctx.lineTo(x + 24, y - 10); ctx.fill();
    ctx.fillStyle = C.d; ctx.fillRect(x - 6, y + 2, 12, 14); ctx.fillStyle = "#BFE8FF"; ctx.fillRect(x - 15, y - 4, 7, 7); ctx.fillRect(x + 8, y - 4, 7, 7);
    ctx.save(); ctx.translate(x + 26, y - 18); ctx.fillStyle = "#4A4A5A"; ctx.fillRect(-1.5, 0, 3, 34); ctx.rotate(w); ctx.fillStyle = C.c; ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(18, 5); ctx.lineTo(1, 11); ctx.fill(); ctx.restore();
  }
  function drawSwitch(n) {
    const sel = n.out[n.state], other = n.out[n.state ^ 1];
    // aktif kolu vurgula
    ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,230,80,.85)"; ctx.lineWidth = 6; ctx.beginPath(); for (let s = 0; s <= 46; s += 4) { const [x, y] = edgePos(sel, s); if (!s) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
    ctx.strokeStyle = "rgba(60,40,40,.35)"; ctx.lineWidth = 4; ctx.setLineDash([4, 5]); ctx.beginPath(); for (let s = 0; s <= 30; s += 4) { const [x, y] = edgePos(other, s); if (!s) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
    const b = 1 + n.flipT * .25; ctx.save(); ctx.translate(n.x, n.y); ctx.scale(b, b);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(1, 3, 17, 0, 7); ctx.fill();
    ctx.fillStyle = n.auto ? "#9A5AD8" : "#2A3A4A"; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke();
    const [tx, ty] = edgePos(sel, 30), a = Math.atan2(ty - n.y, tx - n.x); ctx.rotate(a); ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-5, -8); ctx.lineTo(-2, 0); ctx.lineTo(-5, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#fff"; ctx.font = "700 11px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(20,30,40,.75)"; ctx.beginPath(); ctx.arc(n.x - 16, n.y - 16, 8, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(n.key, n.x - 16, n.y - 15.5);
    if (n.auto) { ctx.fillStyle = "#fff"; ctx.font = "700 12px Rubik,sans-serif"; ctx.fillText("↻", n.x + 16, n.y - 16); }
  }
  function trailAt(t, back) { const tr = t.trail; let d = 0; for (let k = tr.length - 1; k > 0; k--) { const a = tr[k], b = tr[k - 1], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d + l >= back) { const f = (back - d) / (l || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(a[1] - b[1], a[0] - b[0])]; } d += l; } return null; }
  function drawTrain(t) {
    const C = COLS[t.c]; ctx.globalAlpha = t.dead ? Math.max(0, 1 - (t.fade || 0) * 2) : 1;
    for (let w = 2; w >= 1; w--) { const p = trailAt(t, w * 30); if (!p) continue; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]); ctx.fillStyle = "rgba(0,0,0,.2)"; rr(-12, -8, 26, 18, 4); ctx.fill(); ctx.fillStyle = C.d; rr(-13, -10, 26, 20, 4); ctx.fill(); ctx.fillStyle = C.c; rr(-11, -8, 22, 16, 3); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-9, -6, 18, 3); ctx.restore(); }
    const p = t.dead ? t.last : trailAt(t, 0) || [0, 0, 0]; if (!t.dead) t.last = p; if (!p) { ctx.globalAlpha = 1; return; }
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(p[2]);
    ctx.fillStyle = "rgba(0,0,0,.2)"; rr(-14, -9, 34, 20, 5); ctx.fill();
    ctx.fillStyle = C.d; rr(-16, -11, 32, 22, 5); ctx.fill(); ctx.fillStyle = C.c; rr(-14, -9, 20, 18, 4); ctx.fill();
    ctx.fillStyle = "#2A2A2E"; ctx.beginPath(); ctx.arc(10, 0, 6, 0, 7); ctx.fill(); ctx.fillStyle = "#FFF6A0"; ctx.beginPath(); ctx.arc(16, 0, 3, 0, 7); ctx.fill();
    ctx.fillStyle = "#BFE8FF"; ctx.fillRect(-12, -6, 7, 12);
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawPlay() {
    ctx.save(); if (shake > 0) ctx.translate((Math.random() - .5) * 14 * shake, (Math.random() - .5) * 14 * shake);
    drawTracks();
    for (const n of L.leaves) drawStation(n);
    for (const t of L.trains) drawTrain(t);
    for (const p of L.puffs) { const a = Math.max(0, 1 - p.t / 1.2); ctx.fillStyle = p.big ? "rgba(80,70,70," + a * .5 + ")" : "rgba(255,255,255," + a * .55 + ")"; ctx.beginPath(); ctx.arc(p.x + p.t * 8, p.y - p.t * 20, (p.big ? 10 : 4) + p.t * 8, 0, 7); ctx.fill(); }
    for (const n of L.nodes) if (!n.leaf) drawSwitch(n);
    // tünel sinyali: sıradaki renkler
    const T = L.tunnel; ctx.fillStyle = "#2A2A2E"; rr(T.x - 26, T.y - 120, 52, 38, 8); ctx.fill(); L.queue.slice(0, 2).forEach((c, k) => { ctx.fillStyle = COLS[c].c; ctx.beginPath(); ctx.arc(T.x - 11 + k * 22, T.y - 101, k ? 7 : 9, 0, 7); ctx.fill(); });
    ctx.fillStyle = "#fff"; ctx.font = "500 10px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("sıradaki", T.x, T.y - 128);
    for (const f of L.fx) { const a = Math.max(0, 1 - f.t / (f.life || 1)); if (f.k === "p") { f.x += f.vx / 60; f.y += f.vy / 60; f.vy += 6; ctx.globalAlpha = a; circ(f.x, f.y, 3, f.c); } else { ctx.globalAlpha = a; ctx.font = "900 " + (f.bad ? 16 : 20) + "px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,30,20,.7)"; ctx.strokeText(f.m, f.x, f.y - f.t * 30); ctx.fillStyle = f.bad ? "#FF8A7A" : "#FFE27A"; ctx.fillText(f.m, f.x, f.y - f.t * 30); } }
    ctx.globalAlpha = 1; ctx.restore();
    // HUD
    ctx.fillStyle = "rgba(20,30,25,.6)"; rr(10, 8, 940, 48, 14); ctx.fill();
    ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = "900 18px Rubik,sans-serif";
    ctx.fillText(L.endless ? "Sonsuz mod" : "Bölüm " + (L.i + 1) + " · " + SEASONS[L.P.season].n, 24, 32);
    ctx.font = "22px sans-serif"; for (let k = 0; k < 3; k++) { ctx.globalAlpha = k < L.hearts ? 1 : .25; ctx.fillText("❤️", 280 + k * 30, 33); } ctx.globalAlpha = 1;
    ctx.fillStyle = "#FFD23F"; ctx.font = "900 20px Rubik,sans-serif"; ctx.textAlign = "center";
    ctx.fillText(L.endless ? "🚂 " + L.ok + "   rekor " + (store.best || 0) : "🚂 " + L.ok + " / " + L.P.trains, 520, 33);
    if (L.combo > 1) { ctx.fillStyle = "#9AFF5A"; ctx.fillText("seri ×" + Math.min(5, L.combo), 700, 33); }
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = "500 12px Rubik,sans-serif"; ctx.textAlign = "right"; ctx.fillText("Makasa dokun ya da 1-" + L.nodes.filter(n => !n.leaf).length + " tuşları", 940, 33);
    if (help) {
      ctx.fillStyle = "rgba(10,20,15,.7)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#FFF8E6"; rr(200, 130, 560, 320, 24); ctx.fill();
      ctx.fillStyle = "#2A4A3A"; ctx.font = "900 28px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Makas Ustası", 480, 172);
      ctx.font = "500 17px Rubik,sans-serif"; ["Tünelden renkli trenler çıkacak.", "Yuvarlak makaslara dokunup yönünü çevir:", "sarı ok trenin gideceği yolu gösterir.", "Her treni kendi rengindeki istasyona gönder!", "Yanlış istasyon = 1 can. 3 can bitince bölüm biter.", "Mor makaslar (↻) her trenden sonra kendiliğinden döner."].forEach((m, k) => ctx.fillText(m, 480, 214 + k * 30));
      ctx.fillStyle = "#3DAE5A"; rr(400, 396, 160, 40, 14); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 18px Rubik,sans-serif"; ctx.fillText("Başla ▶", 480, 417);
    }
    if (paused) { ctx.fillStyle = "rgba(10,20,15,.6)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.font = "900 42px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Duraklatıldı", 480, 290); ctx.font = "500 18px Rubik,sans-serif"; ctx.fillText("Devam etmek için dokun", 480, 330); }
  }
  function drawMenu() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#5A8A5A"); g.addColorStop(1, "#2A4A3A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.08)"; ctx.lineWidth = 3; for (let y = 90; y < H; y += 120) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = 0; x < W; x += 22) { ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke(); } }
    ctx.fillStyle = "#FFD23F"; ctx.font = "italic 900 38px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("MAKAS USTASI", 480, 46);
    const tot = store.stars.reduce((a, b) => a + (b || 0), 0); ctx.fillStyle = "#fff"; ctx.font = "700 17px Rubik,sans-serif"; ctx.textAlign = "right"; ctx.fillText("★ " + tot + " / " + NL * 3, 930, 46);
    for (let s = 0; s < 3; s++) { ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = "700 14px Rubik,sans-serif"; ctx.textAlign = "left"; ctx.fillText(SEASONS[s].n, 62, 106 + s * 120); }
    for (let i = 0; i < NL; i++) {
      const r = lvRect(i), ok = unlocked(i), st = store.stars[i] || 0, S = SEASONS[Math.floor(i / 6)];
      ctx.fillStyle = "rgba(0,0,0,.25)"; rr(r.x + 3, r.y + 5, r.w, r.h, 14); ctx.fill();
      ctx.fillStyle = ok ? S.g1 : "#6A7A70"; rr(r.x, r.y, r.w, r.h, 14); ctx.fill(); ctx.strokeStyle = ok ? "#fff" : "rgba(255,255,255,.3)"; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = ok ? "#1E3A2A" : "rgba(255,255,255,.5)"; ctx.font = "900 26px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText(ok ? i + 1 : "🔒", r.x + r.w / 2, r.y + 30);
      if (ok) { ctx.font = "500 11px Rubik,sans-serif"; ctx.fillText(LEAVES[i] + " istasyon" + (lvParams(i).autos ? " · ↻" + lvParams(i).autos : ""), r.x + r.w / 2, r.y + 54); }
      for (let k = 0; k < 3; k++) { ctx.fillStyle = k < st ? "#FFD23F" : "rgba(0,0,0,.2)"; star(r.x + r.w / 2 - 22 + k * 22, r.y + 75, 8); ctx.fill(); }
    }
    const eo = (store.stars[5] || 0) > 0; ctx.fillStyle = eo ? "#E8503A" : "#6A6A6A"; rr(ENDB.x, ENDB.y, ENDB.w, ENDB.h, 18); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "900 20px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText(eo ? "♾ Sonsuz mod" : "🔒 Sonsuz mod (6. bölüm)", 480, ENDB.y + 24); ctx.font = "500 13px Rubik,sans-serif"; ctx.fillText("Rekor: " + (store.best || 0) + " tren", 480, ENDB.y + 46);
  }
  function drawResult() {
    const t = result.t, a = Math.min(1, t / .3); ctx.fillStyle = "rgba(10,20,15," + .6 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8E6"; rr(240, 110, 480, 380, 26); ctx.fill(); ctx.strokeStyle = result.won || result.endless ? "#3DAE5A" : "#E8503A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (result.endless) {
      ctx.fillStyle = "#2A4A3A"; ctx.font = "900 30px Rubik,sans-serif"; ctx.fillText("Sonsuz mod bitti", 480, 160);
      ctx.font = "900 56px Rubik,sans-serif"; ctx.fillStyle = "#E8803A"; ctx.fillText("🚂 " + result.sc, 480, 250);
      ctx.font = "600 18px Rubik,sans-serif"; ctx.fillStyle = result.nb ? "#2E8A3A" : "#7A6A5A"; ctx.fillText(result.nb ? "Yeni rekor!" : "Rekor: " + store.best, 480, 315);
    } else {
      ctx.fillStyle = result.won ? "#2A6A3A" : "#A8301E"; ctx.font = "900 30px Rubik,sans-serif"; ctx.fillText(result.won ? "Bölüm tamam! 🎉" : "Canlar bitti!", 480, 160);
      for (let k = 0; k < 3; k++) { const tt = t - .3 - k * .25; if (tt < 0) continue; if (!result["s" + k]) { result["s" + k] = 1; if (k < result.st) sfx.star(k); } const s = Math.min(1, tt * 4); ctx.save(); ctx.translate(380 + k * 100, 240 - (k === 1 ? 12 : 0)); ctx.scale(s, s); ctx.fillStyle = k < result.st ? "#FFD23F" : "#E4DCD0"; star(0, 0, 38); ctx.fill(); ctx.restore(); }
      ctx.font = "600 17px Rubik,sans-serif"; ctx.fillStyle = "#5A4A3A"; ctx.fillText("Doğru " + L.ok + "  ·  Yanlış " + L.wrong + "  ·  Skor " + L.score, 480, 320);
      ctx.font = "500 14px Rubik,sans-serif"; ctx.fillText(result.won ? "Kalan can sayısı kadar yıldız" : "Tekrar dene: makasları erken çevir!", 480, 350);
    }
    if (t > .7) RB.forEach(b => { const dis = b.k === "next" && (result.endless || !(L.i + 1 < NL && unlocked(L.i + 1))); ctx.fillStyle = dis ? "#AAA" : b.k === "next" ? "#3DAE5A" : b.k === "again" ? "#E8803A" : "#3A6A8A"; rr(b.x, b.y, b.w, b.h, 16); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 17px Rubik,sans-serif"; ctx.fillText(b.k === "next" ? "Sonraki ▶" : b.k === "again" ? "↺ Tekrar" : "☰ Bölümler", b.x + b.w / 2, b.y + b.h / 2 + 1); });
  }
  function render() { if (state === "menu") { drawMenu(); return; } drawPlay(); if (state === "result") drawResult(); }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__mu = {
    get L() { return L; }, get state() { return state; }, get result() { return result; }, store: () => store, build, start, step, update, render, flip, lvParams,
    // bot ile bölümü oyna
    botRun(i) { fast = true; build(i); let g = 0; while (!L.over && g++ < 200000) { botThink(); step(DT); if (L.endless && L.t > 300) break; } fast = false; return { i, ok: L.ok, wrong: L.wrong, hearts: L.hearts, t: Math.round(L.t) }; },
    setBot(v) { bot = v; }
  };
})();
