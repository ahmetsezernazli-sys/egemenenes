(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "hayalet-avcilari";

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false, vac = null;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  let nb = null;
  function noiseBuf() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } return nb; }
  function audio() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(); s.loop = true; f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 1.2; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); vac = { g, f }; }
    if (ac.state === "suspended") ac.resume();
  }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf(); f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    stun() { tone(1200, .12, "sine", .05, 0, 1800); }, catch() { const t = now(); tone(300, .25, "sawtooth", .04, t, 1400); tone(1568, .15, "triangle", .07, t + .22); tone(2093, .2, "triangle", .06, t + .3); },
    boo() { tone(180, .5, "sine", .1, 0, 90); noise(.3, .1, 400, 1); }, wooo() { tone(420, .7, "sine", .04, 0, 300); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); }, tap() { tone(700, .05, "triangle", .05); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); }
  };
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  let store = { stars: [], best: [], solo: false };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  const ROOM = { x: 40, y: 92, w: 880, h: 478 };
  const FLOORS = [
    { n: "Bodrum", floor: "#5A4A3E", plank: "#4E4034", wall: "#3A3440", dark: .8, furn: [[180, 180, 70, 60, "crate"], [700, 170, 90, 60, "crate"], [410, 300, 130, 64, "table"], [200, 440, 60, 60, "barrel"], [740, 430, 60, 60, "barrel"], [560, 480, 90, 50, "crate"]] },
    { n: "Salon", floor: "#7A4E36", plank: "#6A4230", wall: "#4A2E48", dark: .82, furn: [[150, 140, 170, 60, "sofa"], [650, 140, 160, 64, "piano"], [400, 290, 160, 90, "table"], [140, 420, 60, 110, "shelf"], [760, 410, 60, 120, "shelf"]] },
    { n: "Çatı katı", floor: "#8A7458", plank: "#7A664C", wall: "#3A3A4A", dark: .87, furn: [[120, 200, 80, 70, "box"], [300, 140, 100, 60, "trunk"], [620, 150, 80, 80, "box"], [790, 290, 70, 110, "box"], [400, 390, 150, 60, "trunk"], [150, 450, 90, 60, "box"], [650, 470, 80, 60, "box"]] }
  ];
  const GT = {
    normal: { sp: 70, need: .45, suck: 1.0, r: 20, col: "#F4F4FF", n: "Hayalet" },
    fast: { sp: 140, need: .6, suck: 1.0, r: 18, col: "#9AD0FF", n: "Hızlı" },
    shy: { sp: 85, need: .55, suck: 1.1, r: 19, col: "#FFB8D8", n: "Utangaç" },
    mini: { sp: 105, need: .3, suck: .6, r: 13, col: "#D8FFD0", n: "Minik" },
    boss: { sp: 52, need: 2.0, suck: 4.0, r: 46, col: "#C8A8FF", n: "Dev" }
  };
  const LEVELS = [
    { n: "Gıcırtılı Merdiven", g: ["normal", "normal", "normal"] },
    { n: "Fıçı Odası", g: ["normal", "normal", "normal", "fast"] },
    { n: "Örümcek Köşesi", g: ["normal", "normal", "fast", "fast", "normal"] },
    { n: "Bodrum Kralı", g: ["boss", "normal", "normal"] },
    { n: "Toz Perdeleri", g: ["normal", "normal", "shy", "normal"] },
    { n: "Piyano Sesleri", g: ["shy", "shy", "fast", "normal", "fast"] },
    { n: "Büyük Salon", g: ["normal", "shy", "fast", "normal", "shy", "fast"] },
    { n: "Salon Hayaleti", g: ["boss", "shy", "shy"] },
    { n: "Eski Sandıklar", g: ["fast", "fast", "normal", "normal", "fast"] },
    { n: "Ay Işığı", g: ["shy", "shy", "shy", "fast", "fast", "normal"] },
    { n: "Rüzgârlı Çatı", g: ["normal", "fast", "shy", "normal", "fast", "shy", "normal", "fast"] },
    { n: "Hayalet Kraliçe", g: ["boss", "fast", "shy", "normal"] }
  ];
  const PAR = [30, 30, 38, 46, 34, 38, 42, 50, 34, 38, 42, 54];

  // ---------- seviye ----------
  let G = null;
  function rndIn(r) { return { x: r.x + 40 + Math.random() * (r.w - 80), y: r.y + 40 + Math.random() * (r.h - 80) }; }
  function blocked(x, y, rad) { if (x < ROOM.x + rad || x > ROOM.x + ROOM.w - rad || y < ROOM.y + rad || y > ROOM.y + ROOM.h - rad) return true; for (const f of G.furn) if (f[4] !== "rug" && x > f[0] - rad && x < f[0] + f[2] + rad && y > f[1] - rad && y < f[1] + f[3] + rad) return true; return false; }
  function build(i) {
    const fl = FLOORS[Math.floor(i / 4)], lv = LEVELS[i];
    G = { i, fl, lv, furn: fl.furn, t: 0, ghosts: [], caught: 0, total: 0, parts: [], texts: [], done: false, doneT: 0, spawnT: 0 };
    const free = (x, y) => { for (let r = 0; r < 300; r += 10) for (let a = 0; a < 6.28; a += .5) { const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!blocked(px, py, 18)) return [px, py]; } return [x, y]; };
    const s1 = free(100, 530), s2 = free(s1[0] + 70, s1[1]);
    G.p = [mkPlayer(s1[0], s1[1], 0), mkPlayer(s2[0], s2[1], 1)];
    for (const k of lv.g) addGhost(k);
    G.total = G.ghosts.length;
  }
  function mkPlayer(x, y, role) { return { x, y, dir: -Math.PI / 4, vx: 0, vy: 0, role, scared: 0, ix: 0, iy: 0, walk: 0 }; }
  function addGhost(k, x, y) {
    let p = { x, y }; if (x === undefined) { let g = 0; do { p = rndIn(ROOM); } while (g++ < 50 && (Math.hypot(p.x - 140, p.y - 520) < 260)); }
    const T = GT[k]; const gh = { k, T, x: p.x, y: p.y, tx: p.x, ty: p.y, ch: 0, light: 0, stun: 0, suck: 0, ph: Math.random() * 6, dead: false, hp: 1, flee: 0, spawnCD: 5 };
    G.ghosts.push(gh); return gh;
  }

  // ---------- kontrol ----------
  const keys = {}; let joys = {}, bot = false;
  addEventListener("keydown", e => { audio(); keys[e.code] = true; if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault(); if (e.code === "KeyP" || e.code === "Escape") togglePause(); if ((e.code === "Space" || e.code === "Enter") && state === "brief") go(); });
  addEventListener("keyup", e => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  function readInput() {
    const k1 = [(keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0)];
    const k2 = [(keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)];
    let a = k1, b = k2;
    if (store.solo) { a = [Math.max(-1, Math.min(1, k1[0] + k2[0])), Math.max(-1, Math.min(1, k1[1] + k2[1]))]; }
    for (const id in joys) { const j = joys[id]; const dx = j.x - j.x0, dy = j.y - j.y0, m = Math.hypot(dx, dy); if (m < 8) continue; const s = Math.min(1, m / 60) / m; if (j.side === 0 || store.solo) a = [dx * s, dy * s]; else b = [dx * s, dy * s]; }
    G.p[0].ix = a[0]; G.p[0].iy = a[1];
    if (!store.solo) { G.p[1].ix = b[0]; G.p[1].iy = b[1]; }
  }
  // bilgisayar süpürgeci (ve test için fenerci)
  function approach(g, rad, p) { let best = null, bd = 1e9; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, x = g.x + Math.cos(a) * rad, y = g.y + Math.sin(a) * rad; if (blocked(x, y, 18)) continue; const d = Math.hypot(x - p.x, y - p.y) * (clearLine(p.x, p.y, x, y) ? 1 : 1.8); if (d < bd) { bd = d; best = [x, y]; } } return best || [g.x, g.y]; }
  function aiVac() {
    const p = G.p[1], f = G.p[0]; let tx, ty, face = null;
    const st = G.ghosts.filter(g => !g.dead && g.stun > 0).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (st) { [tx, ty] = approach(st, 90 + st.T.r, p); face = Math.atan2(st.y - p.y, st.x - p.x); }
    else { tx = f.x - Math.cos(f.dir) * 70 + Math.cos(f.dir + 1.6) * 40; ty = f.y - Math.sin(f.dir) * 70 + Math.sin(f.dir + 1.6) * 40; }
    steer(p, tx, ty, face);
  }
  function aiLight() {
    const p = G.p[0], g = G.ghosts.filter(g => !g.dead).sort((a, b) => (a.stun > 0) - (b.stun > 0) || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!g) { p.ix = p.iy = 0; return; }
    const [ax, ay] = approach(g, 130, p); steer(p, ax, ay, Math.atan2(g.y - p.y, g.x - p.x));
  }
  function segHit(ax, ay, bx, by, f, pad) { const x0 = f[0] - pad, y0 = f[1] - pad, x1 = f[0] + f[2] + pad, y1 = f[1] + f[3] + pad; let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay; for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) { if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } } return true; }
  function clearLine(ax, ay, bx, by) { return G.furn.every(f => f[4] === "rug" || !segHit(ax, ay, bx, by, f, 18)); }
  function waypoint(p, tx, ty) {
    if (clearLine(p.x, p.y, tx, ty)) return [tx, ty];
    let best = null, bd = 1e9;
    for (const f of G.furn) { const pad = 30; for (const [cx, cy] of [[f[0] - pad, f[1] - pad], [f[0] + f[2] + pad, f[1] - pad], [f[0] - pad, f[1] + f[3] + pad], [f[0] + f[2] + pad, f[1] + f[3] + pad]]) { if (blocked(cx, cy, 16) || Math.hypot(cx - p.x, cy - p.y) < 8 || !clearLine(p.x, p.y, cx, cy)) continue; const d = Math.hypot(cx - p.x, cy - p.y) + Math.hypot(tx - cx, ty - cy) * (clearLine(cx, cy, tx, ty) ? 1 : 1.6); if (d < bd) { bd = d; best = [cx, cy]; } } }
    return best || [tx, ty];
  }
  function steer(p, tx, ty, face) {
    tx = Math.max(ROOM.x + 22, Math.min(ROOM.x + ROOM.w - 22, tx)); ty = Math.max(ROOM.y + 22, Math.min(ROOM.y + ROOM.h - 22, ty));
    if (blocked(tx, ty, 16)) { for (let r = 10; r < 200; r += 10) { let ok = false; for (let a = 0; a < 6.28; a += .4) { const qx = tx + Math.cos(a) * r, qy = ty + Math.sin(a) * r; if (!blocked(qx, qy, 16)) { tx = qx; ty = qy; ok = true; break; } } if (ok) break; } }
    [tx, ty] = waypoint(p, tx, ty);
    const dx = tx - p.x, dy = ty - p.y, m = Math.hypot(dx, dy);
    if (m < 12) { p.ix = p.iy = 0; } else { p.ix = dx / m; p.iy = dy / m; }
    if (p.stuck > .5) { const s = p.side || 1, tx = -p.iy * s, ty = p.ix * s; p.ix = tx; p.iy = ty; }
    p.face = face;
  }

  // ---------- güncelleme ----------
  let state = "menu", paused = false, clock = 0, acc = 0, shake = 0, result = null, brief = null;
  const DT = 1 / 60;
  function inCone(p, g, range, half) { const dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy); if (d > range + g.T.r) return false; let a = Math.atan2(dy, dx) - p.dir; while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return Math.abs(a) < half + Math.atan2(g.T.r, Math.max(1, d)); }
  function step(dt) {
    G.t += dt;
    if (store.solo || bot) aiVac(); if (bot) aiLight();
    for (const p of G.p) {
      if (p.scared > 0) { p.scared -= dt; p.vx *= .8; p.vy *= .8; continue; }
      const sp = 210; let ix = p.ix, iy = p.iy; const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
      p.vx += (ix * sp - p.vx) * Math.min(1, dt * 12); p.vy += (iy * sp - p.vy) * Math.min(1, dt * 12);
      const ox = p.x, oy = p.y, nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
      if (!blocked(nx, p.y, 16)) p.x = nx; if (!blocked(p.x, ny, 16)) p.y = ny;
      const moved = Math.hypot(p.x - ox, p.y - oy); if (m > .3 && moved < .5) { p.stuck = (p.stuck || 0) + dt; if (p.stuck > 1.2) { p.stuck = 0; p.side = -(p.side || 1); } } else if (moved > 1) p.stuck = 0;
      p.walk += moved * .08;
      const want = p.face !== undefined && p.face !== null ? p.face : m > .2 ? Math.atan2(iy, ix) : null;
      if (want !== null) { let d = want - p.dir; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; p.dir += d * Math.min(1, dt * 10); }
    }
    const F = G.p[0], V = G.p[1]; let sucking = false;
    for (const g of G.ghosts) {
      if (g.dead) continue; const T = g.T; g.ph += dt;
      const lit = F.scared <= 0 && inCone(F, g, 240, .42);
      if (lit) { g.light += dt; if (g.light >= T.need && g.stun <= 0) { g.stun = 1; sfx.stun(); burst(g.x, g.y - 10, "#FFF6A0", 8); } if (g.stun > 0) g.stun = Math.max(g.stun, 1); }
      else { g.light = Math.max(0, g.light - dt * .6); }
      if (g.stun > 0) { g.stun -= dt / (g.k === "boss" ? 4.5 : 3.2); if (g.stun <= 0) { g.stun = 0; g.light = 0; } }
      // emme
      if (g.stun > 0 && V.scared <= 0 && inCone(V, g, 175, .6)) {
        sucking = true; g.suck += dt / T.suck; const a = Math.atan2(V.y - g.y, V.x - g.x), pull = 45 * dt; g.x += Math.cos(a) * pull; g.y += Math.sin(a) * pull;
        if (Math.random() < .5) G.parts.push({ x: g.x + (Math.random() - .5) * 30, y: g.y + (Math.random() - .5) * 30, tx: V.x + Math.cos(V.dir) * 24, ty: V.y + Math.sin(V.dir) * 24, t: 0, life: .4, k: "suck", c: T.col });
        if (g.suck >= 1) { g.dead = true; G.caught++; sfx.catch(); burst(V.x + Math.cos(V.dir) * 24, V.y + Math.sin(V.dir) * 24, "#B8FFB8", 16); G.texts.push({ x: g.x, y: g.y - 30, t: 0, m: g.k === "boss" ? "Dev yakalandı! 🎉" : "Yakalandı!" }); }
      } else g.suck = Math.max(0, g.suck - dt * .4);
      if (g.stun > 0) continue;
      // hareket
      g.ch -= dt;
      const fd = Math.hypot(F.x - g.x, F.y - g.y);
      if (g.k === "shy" && fd < 230) { const a = Math.atan2(g.y - F.y, g.x - F.x); g.tx = g.x + Math.cos(a) * 120; g.ty = g.y + Math.sin(a) * 120; g.flee = 1; }
      else if (g.ch <= 0 || Math.hypot(g.tx - g.x, g.ty - g.y) < 10) { const p = rndIn(ROOM); g.tx = p.x; g.ty = p.y; g.ch = g.k === "fast" ? 1 + Math.random() : 2 + Math.random() * 2; g.flee = 0; }
      g.tx = Math.max(ROOM.x + 30, Math.min(ROOM.x + ROOM.w - 30, g.tx)); g.ty = Math.max(ROOM.y + 30, Math.min(ROOM.y + ROOM.h - 30, g.ty));
      const a = Math.atan2(g.ty - g.y, g.tx - g.x), sp = T.sp * (g.flee ? 1.6 : 1) * (g.light > 0 ? .55 : 1);
      g.x += Math.cos(a) * sp * dt; g.y += Math.sin(a) * sp * dt;
      g.x = Math.max(ROOM.x + 20, Math.min(ROOM.x + ROOM.w - 20, g.x)); g.y = Math.max(ROOM.y + 20, Math.min(ROOM.y + ROOM.h - 20, g.y));
      // korkutma
      for (const p of G.p) if (p.scared <= 0 && !p.inv && Math.hypot(p.x - g.x, p.y - g.y) < T.r + 14) { p.scared = 1.1; p.inv = 1; setTimeout(() => p.inv = 0, 2500); sfx.boo(); shake = .25; G.texts.push({ x: p.x, y: p.y - 40, t: 0, m: "Böö!" }); const b = Math.atan2(g.y - p.y, g.x - p.x); g.tx = g.x + Math.cos(b) * 200; g.ty = g.y + Math.sin(b) * 200; g.ch = 1.5; }
      // dev: minik çağırır
      if (g.k === "boss") { g.spawnCD -= dt; if (g.spawnCD <= 0 && G.ghosts.filter(q => !q.dead && q.k === "mini").length < 3) { g.spawnCD = 7; const m2 = addGhost("mini", g.x + 30, g.y); G.total++; m2.tx = m2.x + 100; sfx.wooo(); } }
    }
    if (vac) vac.g.gain.setTargetAtTime(sucking && !muted && !fast ? .08 : 0, ac.currentTime, .05);
    G.parts = G.parts.filter(p => { p.t += dt; if (p.k === "suck") { p.x += (p.tx - p.x) * Math.min(1, dt * 8); p.y += (p.ty - p.y) * Math.min(1, dt * 8); } else { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; } return p.t < p.life; });
    G.texts = G.texts.filter(t => (t.t += dt) < 1.2);
    if (!G.done && G.ghosts.every(g => g.dead)) { G.done = true; G.doneT = 0; }
    if (G.done) G.doneT += dt;
  }
  function burst(x, y, c, n) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 140; G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, t: 0, life: .7, c }); } }
  function start(i) { build(i); state = "brief"; brief = { t: 0 }; result = null; paused = false; setPauseIcon(); }
  function go() { state = "play"; acc = 0; }
  function finish() {
    const t = G.t, p = PAR[G.i], st = t <= p ? 3 : t <= p * 1.6 ? 2 : 1;
    store.stars[G.i] = Math.max(store.stars[G.i] || 0, st); store.best[G.i] = store.best[G.i] ? Math.min(store.best[G.i], t) : t; persist();
    result = { st, t, p, tt: 0 }; state = "result"; sfx.win(); if (vac) vac.g.gain.setTargetAtTime(0, ac.currentTime, .05);
  }
  function update(dt) {
    clock += dt; if (shake > 0) shake -= dt; if (brief) brief.t += dt; if (result) result.tt += dt;
    if (state !== "play" || paused) return;
    if (!bot) readInput();
    acc += dt; let n = 0; while (acc >= DT && n++ < 5) { acc -= DT; step(DT); } if (acc > DT * 5) acc = 0;
    if (G.done && G.doneT > 1.4) finish();
  }

  // ---------- giriş ----------
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const winRect = i => { const f = Math.floor(i / 4), k = i % 4; return { x: 236 + k * 128, y: 398 - f * 130, w: 104, h: 98 }; };
  const SOLOB = { x: 30, y: 530, w: 280, h: 50 };
  const RB = [{ k: "menu", x: 270, y: 420, w: 130, h: 60 }, { k: "again", x: 415, y: 420, w: 130, h: 60 }, { k: "next", x: 560, y: 420, w: 130, h: 60 }];
  const unlocked = i => i === 0 || (store.stars[i - 1] || 0) > 0;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (state === "menu") { for (let i = 0; i < 12; i++) if (inR(x, y, winRect(i))) { if (unlocked(i)) { sfx.tap(); start(i); } else tone(200, .12, "square", .05); return; } if (inR(x, y, SOLOB)) { store.solo = !store.solo; persist(); sfx.tap(); } return; }
    if (state === "brief") { if (brief.t > .4) go(); return; }
    if (state === "result") { if (result.tt < .8) return; for (const b of RB) if (inR(x, y, b)) { sfx.tap(); if (b.k === "menu") state = "menu"; else if (b.k === "again") start(G.i); else if (G.i < 11 && unlocked(G.i + 1)) start(G.i + 1); else state = "menu"; } return; }
    if (state !== "play") return;
    if (paused) { togglePause(); return; }
    joys[e.pointerId] = { x0: x, y0: y, x, y, side: x < 480 ? 0 : 1 };
  });
  cv.addEventListener("pointermove", e => { const j = joys[e.pointerId]; if (j) { const [x, y] = toC(e); j.x = x; j.y = y; } });
  const rel = e => { delete joys[e.pointerId]; };
  cv.addEventListener("pointerup", rel); cv.addEventListener("pointercancel", rel);
  function setPauseIcon() { const b = document.getElementById("pauseBtn"); b.textContent = paused ? "▶" : "❚❚"; b.setAttribute("aria-label", paused ? "Devam et" : "Duraklat"); }
  function togglePause() { if (state !== "play") return; paused = !paused; setPauseIcon(); }
  document.getElementById("pauseBtn").onclick = () => { audio(); togglePause(); };
  document.getElementById("mapBtn").onclick = () => { audio(); state = "menu"; paused = false; setPauseIcon(); if (vac) vac.g.gain.setTargetAtTime(0, ac.currentTime, .05); };

  // ---------- çizim ----------
  function rr(x, y, w, h, r, c) { c = c || ctx; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
  let roomCache = null;
  function drawRoom() {
    if (!roomCache || roomCache.fl !== G.fl) {
      const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), F = G.fl; roomCache = { fl: F, c };
      g.fillStyle = F.wall; g.fillRect(0, 0, W, H);
      // duvar kâğıdı
      g.fillStyle = "rgba(255,255,255,.05)"; for (let x = 0; x < W; x += 40) g.fillRect(x, 50, 18, ROOM.y - 50);
      g.fillStyle = F.floor; g.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
      g.strokeStyle = F.plank; g.lineWidth = 2; for (let y = ROOM.y; y < ROOM.y + ROOM.h; y += 34) { g.beginPath(); g.moveTo(ROOM.x, y); g.lineTo(ROOM.x + ROOM.w, y); g.stroke(); for (let x = ROOM.x + ((y / 34) % 2) * 60; x < ROOM.x + ROOM.w; x += 120) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 34); g.stroke(); } }
      // halı
      g.fillStyle = "rgba(160,40,60,.45)"; rr(330, 230, 300, 210, 20, g); g.fill(); g.strokeStyle = "rgba(240,200,120,.5)"; g.lineWidth = 4; rr(342, 242, 276, 186, 14, g); g.stroke();
      // pencere ve tablolar
      for (const wx of [200, 480, 760]) { g.fillStyle = "#1A2448"; g.fillRect(wx - 34, 56, 68, 32); g.fillStyle = "#F4F0C8"; g.beginPath(); g.arc(wx + 14, 68, 6, 0, 7); g.fill(); g.strokeStyle = "#8A6A4A"; g.lineWidth = 4; g.strokeRect(wx - 34, 56, 68, 32); g.beginPath(); g.moveTo(wx, 56); g.lineTo(wx, 88); g.stroke(); }
      g.strokeStyle = "rgba(0,0,0,.4)"; g.lineWidth = 8; g.strokeRect(ROOM.x - 4, ROOM.y - 4, ROOM.w + 8, ROOM.h + 8);
      // örümcek ağları
      g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 1; for (const [cx, cy, sx, sy] of [[ROOM.x, ROOM.y, 1, 1], [ROOM.x + ROOM.w, ROOM.y, -1, 1]]) { for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * 70 * Math.cos(k * .39), cy + sy * 70 * Math.sin(k * .39)); g.stroke(); } for (let r = 20; r <= 60; r += 20) { g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(cx + sx * r * Math.cos(k * .39), cy + sy * r * Math.sin(k * .39)); g.stroke(); } }
      // mobilyalar
      for (const [x, y, w, h, k] of G.furn) {
        g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + 6, y + 8, w, h);
        if (k === "crate" || k === "box") { g.fillStyle = k === "crate" ? "#A87A4A" : "#C8A070"; g.fillRect(x, y, w, h); g.strokeStyle = "#6A4A2A"; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h); g.moveTo(x + w, y); g.lineTo(x, y + h); g.stroke(); }
        else if (k === "barrel") { g.fillStyle = "#8A5A30"; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = "#4A4A50"; g.lineWidth = 4; g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2 - 6, h / 2 - 6, 0, 0, 7); g.stroke(); }
        else if (k === "table") { g.fillStyle = "#6A3A20"; rr(x, y, w, h, 10, g); g.fill(); g.fillStyle = "#F2EEE4"; g.fillRect(x + 10, y + 10, w - 20, h - 20); g.fillStyle = "#F2C230"; g.fillRect(x + w / 2 - 4, y + h / 2 - 14, 8, 20); g.fillStyle = "#FFA030"; g.beginPath(); g.ellipse(x + w / 2, y + h / 2 - 18, 4, 7, 0, 0, 7); g.fill(); }
        else if (k === "sofa") { g.fillStyle = "#6A2A4A"; rr(x, y, w, h, 14, g); g.fill(); g.fillStyle = "#8A3A5E"; rr(x + 12, y + 14, w - 24, h - 22, 10, g); g.fill(); }
        else if (k === "piano") { g.fillStyle = "#1A1418"; rr(x, y, w, h, 8, g); g.fill(); g.fillStyle = "#F2F2F2"; g.fillRect(x + 8, y + h - 18, w - 16, 12); g.fillStyle = "#1A1418"; for (let q = x + 14; q < x + w - 14; q += 12) g.fillRect(q, y + h - 18, 5, 7); }
        else if (k === "shelf") { g.fillStyle = "#5A3A22"; g.fillRect(x, y, w, h); for (let q = y + 8; q < y + h - 10; q += 26) { for (let b = 0; b < 4; b++) { g.fillStyle = ["#C8483A", "#3A6AB8", "#3A8A4A", "#D8A83A"][(b + q) % 4]; g.fillRect(x + 6 + b * 12, q, 9, 20); } } }
        else if (k === "trunk") { g.fillStyle = "#7A4A2A"; rr(x, y, w, h, 10, g); g.fill(); g.fillStyle = "#C8A040"; g.fillRect(x + 12, y, 8, h); g.fillRect(x + w - 20, y, 8, h); g.fillRect(x + w / 2 - 6, y + h / 2 - 6, 12, 12); }
      }
    }
    ctx.drawImage(roomCache.c, 0, 0);
  }
  function drawGhost(g, alpha) {
    const T = g.T, r = T.r, sx = g.x, sy = g.y + Math.sin(g.ph * 3) * 4, s = g.suck > 0 ? 1 - g.suck * .4 : 1;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(sx, sy);
    if (g.suck > 0) { const V = G.p[1], a = Math.atan2(V.y - g.y, V.x - g.x); ctx.rotate(a); ctx.scale(1 + g.suck * .5, s); ctx.rotate(-a); }
    const col = g.stun > 0 ? "#FFF6B0" : T.col;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -r * .2, r, Math.PI, 0); ctx.lineTo(r, r * .8);
    for (let k = 0; k < 4; k++) { const x1 = r - (k + .5) * r / 2, y1 = r * .8 + Math.sin(g.ph * 8 + k) * 3 + 6; ctx.quadraticCurveTo(x1 + r / 8, y1, r - (k + 1) * r / 2, r * .8); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-r * .35, -r * .55, r * .25, r * .15, -.5, 0, 7); ctx.fill();
    if (g.stun > 0) { ctx.strokeStyle = "#2A1A30"; ctx.lineWidth = Math.max(2, r * .1); for (const ex of [-.35, .35]) { ctx.beginPath(); ctx.moveTo(ex * r - r * .12, -r * .32); ctx.lineTo(ex * r + r * .12, -r * .08); ctx.moveTo(ex * r + r * .12, -r * .32); ctx.lineTo(ex * r - r * .12, -r * .08); ctx.stroke(); } ctx.fillStyle = "#2A1A30"; ctx.beginPath(); ctx.ellipse(0, r * .25, r * .14, r * .2, 0, 0, 7); ctx.fill();
      for (let k = 0; k < 3; k++) { const a = clock * 4 + k * 2.1; ctx.fillStyle = "#FFD23F"; star(Math.cos(a) * r * .8, -r * 1.25 + Math.sin(a) * 5, 5); ctx.fill(); } }
    else { for (const ex of [-.35, .35]) { circ(ex * r, -r * .2, r * .17, "#2A1A30"); circ(ex * r + r * .05, -r * .25, r * .06, "#fff"); } ctx.fillStyle = "#2A1A30"; ctx.beginPath(); ctx.arc(0, r * .2, r * .2, 0, Math.PI); ctx.fill(); if (g.k === "boss") { ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.moveTo(-r * .5, -r * 1.05); for (let k = 0; k < 5; k++) { ctx.lineTo(-r * .5 + k * r * .25 + r * .125, -r * 1.45); ctx.lineTo(-r * .5 + (k + 1) * r * .25, -r * 1.05); } ctx.fill(); } }
    if (g.suck > 0) { ctx.fillStyle = "rgba(0,0,0,.4)"; rr(-r, -r * 1.6, r * 2, 6, 3); ctx.fill(); ctx.fillStyle = "#7AF07A"; rr(-r, -r * 1.6, r * 2 * g.suck, 6, 3); ctx.fill(); }
    ctx.restore();
  }
  function drawPlayer(p) {
    const x = p.x, y = p.y, bob = Math.sin(p.walk) * 2, sc = p.scared > 0 ? Math.sin(clock * 40) * 3 : 0;
    ctx.save(); ctx.translate(x + sc, y);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 18, 16, 6, 0, 0, 7); ctx.fill();
    const body = p.role === 0 ? "#F2C230" : "#3DAE5A", dark = p.role === 0 ? "#B08A10" : "#1E6A34";
    if (p.role === 1) { ctx.fillStyle = "#5A6A7A"; rr(-14, -6 + bob, 12, 20, 4); ctx.fill(); ctx.fillStyle = "#9AD0FF"; ctx.fillRect(-12, -2 + bob, 8, 6); }
    ctx.fillStyle = dark; rr(-11, -4 + bob, 22, 22, 7); ctx.fill(); ctx.fillStyle = body; rr(-10, -5 + bob, 20, 20, 7); ctx.fill();
    circ(0, -14 + bob, 10, "#F2C6A0"); ctx.fillStyle = p.role === 0 ? "#F2C230" : "#3A2A20"; ctx.beginPath(); ctx.arc(0, -16 + bob, 10.5, Math.PI, 0); ctx.fill();
    if (p.scared > 0) { circ(-3.5, -14 + bob, 2.6, "#fff"); circ(3.5, -14 + bob, 2.6, "#fff"); circ(-3.5, -14 + bob, 1.2, "#222"); circ(3.5, -14 + bob, 1.2, "#222"); ctx.fillStyle = "#222"; ctx.beginPath(); ctx.ellipse(0, -8 + bob, 2.5, 3, 0, 0, 7); ctx.fill(); }
    else { circ(-3.5 + Math.cos(p.dir) * 1.5, -14 + bob + Math.sin(p.dir), 1.5, "#222"); circ(3.5 + Math.cos(p.dir) * 1.5, -14 + bob + Math.sin(p.dir), 1.5, "#222"); }
    // alet
    ctx.rotate(p.dir); if (p.role === 0) { ctx.fillStyle = "#4A4A5A"; rr(8, 0, 18, 8, 3); ctx.fill(); ctx.fillStyle = "#FFF6A0"; ctx.fillRect(24, -1, 5, 10); } else { ctx.strokeStyle = "#5A6A7A"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(12, 14, 22, 4); ctx.stroke(); ctx.fillStyle = "#7A8A9A"; ctx.beginPath(); ctx.moveTo(20, -2); ctx.lineTo(32, -8); ctx.lineTo(32, 14); ctx.lineTo(20, 9); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = p.role === 0 ? "#F2C230" : "#7AF07A"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(p.role === 0 ? "🔦 Fener" : "🌀 Süpürge", x, y + 32);
  }
  let dark = null;
  function drawDark() {
    if (!dark) { dark = document.createElement("canvas"); dark.width = W; dark.height = H; }
    const d = dark.getContext("2d"); d.globalCompositeOperation = "source-over"; d.clearRect(0, 0, W, H);
    d.fillStyle = "rgba(8,6,24," + G.fl.dark + ")"; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = "destination-out";
    for (const p of G.p) { const g = d.createRadialGradient(p.x, p.y, 10, p.x, p.y, 90); g.addColorStop(0, "rgba(0,0,0,.9)"); g.addColorStop(1, "rgba(0,0,0,0)"); d.fillStyle = g; d.beginPath(); d.arc(p.x, p.y, 90, 0, 7); d.fill(); }
    const F = G.p[0];
    if (F.scared <= 0) { const g = d.createRadialGradient(F.x, F.y, 20, F.x, F.y, 260); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(.8, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)"); d.fillStyle = g; d.beginPath(); d.moveTo(F.x, F.y); d.arc(F.x, F.y, 260, F.dir - .42, F.dir + .42); d.closePath(); d.fill(); }
    for (const g2 of G.ghosts) if (!g2.dead && g2.stun > 0) { const g = d.createRadialGradient(g2.x, g2.y, 5, g2.x, g2.y, g2.T.r * 2.2); g.addColorStop(0, "rgba(0,0,0,.8)"); g.addColorStop(1, "rgba(0,0,0,0)"); d.fillStyle = g; d.beginPath(); d.arc(g2.x, g2.y, g2.T.r * 2.2, 0, 7); d.fill(); }
    ctx.drawImage(dark, 0, 0);
    if (F.scared <= 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(F.x, F.y, 20, F.x, F.y, 250); g.addColorStop(0, "rgba(255,240,160,.22)"); g.addColorStop(1, "rgba(255,240,160,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(F.x, F.y); ctx.arc(F.x, F.y, 250, F.dir - .42, F.dir + .42); ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  function drawPlay() {
    ctx.save(); if (shake > 0) ctx.translate((Math.random() - .5) * 12 * shake, (Math.random() - .5) * 12 * shake);
    drawRoom();
    for (const g of G.ghosts) if (!g.dead && g.stun <= 0) drawGhost(g, 1);
    drawDark();
    // karanlıktaki hayaletlerin silik izi
    for (const g of G.ghosts) if (!g.dead && g.stun <= 0) drawGhost(g, .16 + .08 * Math.sin(clock * 3 + g.ph));
    for (const g of G.ghosts) if (!g.dead && g.stun > 0) drawGhost(g, 1);
    // emme hortumu
    const V = G.p[1]; if (G.ghosts.some(g => !g.dead && g.suck > 0)) { ctx.strokeStyle = "rgba(160,255,160,.35)"; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = V.dir + (k - 1.5) * .25, r = 40 + ((clock * 200 + k * 30) % 130); ctx.beginPath(); ctx.arc(V.x, V.y, r, a - .08, a + .08); ctx.stroke(); } }
    for (const p of G.p) drawPlayer(p);
    for (const p of G.parts) { const a = Math.max(0, 1 - p.t / p.life); ctx.globalAlpha = a; circ(p.x, p.y, p.k === "suck" ? 4 : 3, p.c); }
    ctx.globalAlpha = 1;
    for (const t of G.texts) { const a = Math.max(0, 1 - t.t / 1.2); ctx.globalAlpha = a; ctx.font = "700 22px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,10,40,.8)"; ctx.strokeText(t.m, t.x, t.y - t.t * 30); ctx.fillStyle = "#FFF6A0"; ctx.fillText(t.m, t.x, t.y - t.t * 30); }
    ctx.globalAlpha = 1; ctx.restore();
    // HUD
    ctx.fillStyle = "rgba(20,14,40,.85)"; ctx.fillRect(0, 0, W, 50);
    ctx.fillStyle = "#E8F0FF"; ctx.font = "700 17px Fredoka,sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText((G.i + 1) + ". " + G.lv.n, 16, 25);
    const left = G.ghosts.filter(g => !g.dead).length; ctx.textAlign = "center"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText("👻 " + G.caught + " / " + G.total, 420, 26);
    const t = G.t, p = PAR[G.i]; ctx.font = "600 15px Fredoka,sans-serif"; ctx.fillStyle = t <= p ? "#FFE27A" : t <= p * 1.6 ? "#FFC07A" : "#FFAAAA"; ctx.fillText("⏱ " + fmt(t) + "  ⭐⭐⭐ " + fmt(p), 600, 26);
    ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "500 12px Fredoka,sans-serif"; ctx.textAlign = "right"; ctx.fillText(store.solo ? "Tek kişi: bilgisayar süpürüyor" : "🔦 WASD  ·  🌀 Ok tuşları", 944, 26);
    if (!left) {}
    if (paused) { ctx.fillStyle = "rgba(10,8,25,.6)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.font = "700 42px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Duraklatıldı", 480, 290); ctx.font = "500 18px Fredoka,sans-serif"; ctx.fillText("Devam etmek için dokun", 480, 330); }
    for (const id in joys) { const j = joys[id]; ctx.globalAlpha = .4; circ(j.x0, j.y0, 60, "rgba(255,255,255,.35)"); const dx = j.x - j.x0, dy = j.y - j.y0, m = Math.hypot(dx, dy), k = m > 60 ? 60 / m : 1; circ(j.x0 + dx * k, j.y0 + dy * k, 24, j.side === 0 || store.solo ? "#F2C230" : "#7AF07A"); ctx.globalAlpha = 1; }
  }
  const fmt = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function drawMenu() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#16122A"); g.addColorStop(1, "#3A2A5A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; for (let k = 0; k < 50; k++) { ctx.globalAlpha = .3 + .5 * Math.abs(Math.sin(clock + k)); ctx.fillRect((k * 191) % W, (k * 73) % 260, 2, 2); } ctx.globalAlpha = 1;
    circ(820, 90, 44, "#F4F0C8"); circ(806, 80, 8, "rgba(0,0,0,.08)");
    ctx.fillStyle = "#E8F0FF"; ctx.font = "700 38px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("👻 Hayalet Avcıları", 480, 44);
    // konak
    ctx.fillStyle = "#2A2238"; ctx.fillRect(200, 140, 560, 380); ctx.fillStyle = "#1E1830"; ctx.beginPath(); ctx.moveTo(180, 140); ctx.lineTo(480, 70); ctx.lineTo(780, 140); ctx.fill(); ctx.fillRect(640, 60, 30, 70);
    for (let i = 0; i < 12; i++) {
      const r = winRect(i), ok = unlocked(i), st = store.stars[i] || 0;
      ctx.fillStyle = "#14101E"; ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
      ctx.fillStyle = st ? "#F2D27A" : ok ? "#5A4A8A" : "#2A2438"; ctx.fillRect(r.x, r.y, r.w, r.h);
      if (ok && !st) { ctx.globalAlpha = .5 + .4 * Math.sin(clock * 3 + i); ctx.font = "34px sans-serif"; ctx.fillText("👻", r.x + r.w / 2, r.y + 40 + Math.sin(clock * 2 + i) * 4); ctx.globalAlpha = 1; }
      ctx.strokeStyle = "#14101E"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, r.y); ctx.lineTo(r.x + r.w / 2, r.y + r.h - 26); ctx.stroke();
      ctx.fillStyle = "rgba(20,14,40,.85)"; ctx.fillRect(r.x, r.y + r.h - 26, r.w, 26);
      if (!ok) { ctx.font = "22px sans-serif"; ctx.fillText("🔒", r.x + r.w / 2, r.y + 38); }
      ctx.fillStyle = "#fff"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.fillText((i + 1) + "", r.x + 12, r.y + r.h - 13);
      for (let k = 0; k < 3; k++) { ctx.fillStyle = k < st ? "#FFD23F" : "rgba(255,255,255,.25)"; star(r.x + 44 + k * 20, r.y + r.h - 13, 7); ctx.fill(); }
    }
    ctx.fillStyle = "rgba(232,240,255,.8)"; ctx.font = "700 14px Fredoka,sans-serif"; ctx.textAlign = "right"; FLOORS.forEach((f, k) => ctx.fillText(f.n, 222, 447 - k * 130));
    ctx.fillStyle = "#14101E"; ctx.fillRect(0, 520, W, 80);
    ctx.fillStyle = store.solo ? "#9A6AD8" : "#3DAE5A"; rr(SOLOB.x, SOLOB.y, SOLOB.w, SOLOB.h, 16); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "700 17px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText(store.solo ? "👤 Tek kişi (bilgisayar süpürür)" : "👥 İki kişi", SOLOB.x + SOLOB.w / 2, SOLOB.y + 26);
    ctx.textAlign = "left"; ctx.font = "500 14px Fredoka,sans-serif"; ctx.fillStyle = "rgba(232,240,255,.8)"; ctx.fillText("🔦 Fener ışığıyla hayaleti dondurur  ·  🌀 Süpürge donmuş hayaleti çeker", 340, 556);
  }
  function drawBrief() {
    const a = Math.min(1, brief.t / .3); ctx.fillStyle = "rgba(10,8,25," + .7 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#F4F0FF"; rr(170, 100, 620, 400, 26); ctx.fill(); ctx.strokeStyle = "#7A5AD8"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#4A2A98"; ctx.font = "700 30px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText((G.i + 1) + ". " + G.lv.n, 480, 142);
    const kinds = {}; G.lv.g.forEach(k => kinds[k] = (kinds[k] || 0) + 1);
    let x = 480 - Object.keys(kinds).length * 60 + 60; for (const k in kinds) { const g = { T: GT[k], k, x, y: 214, ph: clock, stun: 0, suck: 0 }; const sc = k === "boss" ? .7 : 1; ctx.save(); ctx.translate(x, 214); ctx.scale(sc, sc); ctx.translate(-x, -214); drawGhost(g, 1); ctx.restore(); ctx.fillStyle = "#3A2A5A"; ctx.font = "600 14px Fredoka,sans-serif"; ctx.fillText(GT[k].n + " ×" + kinds[k], x, 262); x += 120; }
    const tip = { shy: "Utangaç hayaletler fenerden kaçar: köşeye sıkıştırın!", fast: "Hızlı hayaletler zikzak yapar.", boss: "Dev hayaleti uzun süre ışıkta tutun; minikler çağırır!" };
    const tk = Object.keys(kinds).find(k => tip[k]); ctx.fillStyle = "#6A4A9A"; ctx.font = "600 16px Fredoka,sans-serif"; ctx.fillText(tk ? tip[tk] : "Fener hayaleti dondursun, süpürge çeksin!", 480, 300);
    ctx.fillStyle = "#FFF6D0"; rr(200, 326, 270, 96, 16); ctx.fill(); ctx.fillStyle = "#E4FFE8"; rr(490, 326, 270, 96, 16); ctx.fill();
    ctx.fillStyle = "#6A4A10"; ctx.font = "700 18px Fredoka,sans-serif"; ctx.fillText("🔦 Fener", 335, 348); ctx.fillStyle = "#1E6A34"; ctx.fillText("🌀 Süpürge", 625, 348);
    ctx.font = "500 14px Fredoka,sans-serif"; ctx.fillStyle = "#4A3A2A";
    ctx.fillText("WASD ya da ekranın sol yarısı", 335, 376); ctx.fillText("Işığı hayalete tut: donar!", 335, 398);
    ctx.fillText(store.solo ? "Bilgisayar kullanıyor" : "Ok tuşları ya da sağ yarı", 625, 376); ctx.fillText("Donmuş hayalete yaklaş: çeker!", 625, 398);
    ctx.fillStyle = "#7A5AD8"; rr(380, 440, 200, 46, 16); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.fillText("Başla ▶", 480, 464);
  }
  function drawResult() {
    const t = result.tt, a = Math.min(1, t / .3); ctx.fillStyle = "rgba(10,8,25," + .65 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#F4F0FF"; rr(230, 110, 500, 400, 26); ctx.fill(); ctx.strokeStyle = "#3DAE5A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#2A6A3A"; ctx.font = "700 32px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Oda temizlendi! 🎉", 480, 156);
    for (let k = 0; k < 3; k++) { const tt = t - .3 - k * .25; if (tt < 0) continue; if (!result["s" + k]) { result["s" + k] = 1; if (k < result.st) sfx.star(k); } const s = Math.min(1, tt * 4) * (1 + Math.max(0, .3 - tt)); ctx.save(); ctx.translate(380 + k * 100, 240 - (k === 1 ? 12 : 0)); ctx.scale(s, s); ctx.fillStyle = k < result.st ? "#FFD23F" : "#DCD4E8"; star(0, 0, 38); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = "#3A2A5A"; ctx.font = "600 19px Fredoka,sans-serif"; ctx.fillText("Süre " + fmt(result.t) + "   (3 yıldız: " + fmt(result.p) + ")", 480, 320);
    ctx.font = "500 15px Fredoka,sans-serif"; ctx.fillStyle = "#6A5A7A"; ctx.fillText(G.total + " hayalet yakalandı · En iyi " + fmt(store.best[G.i]), 480, 352);
    if (t > .8) RB.forEach(b => { const dis = b.k === "next" && !(G.i < 11); ctx.fillStyle = dis ? "#AAA" : b.k === "next" ? "#3DAE5A" : b.k === "again" ? "#F28A3A" : "#7A5AD8"; rr(b.x, b.y, b.w, b.h, 16); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 17px Fredoka,sans-serif"; ctx.fillText(b.k === "next" ? "Sonraki ▶" : b.k === "again" ? "↺ Tekrar" : "☰ Konak", b.x + b.w / 2, b.y + b.h / 2 + 1); });
  }
  function render() { if (state === "menu") { drawMenu(); return; } drawPlay(); if (state === "brief") drawBrief(); if (state === "result") drawResult(); }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__ha = {
    get G() { return G; }, get state() { return state; }, get result() { return result; }, store: () => store, build, start, go, step, update, render, PAR,
    botRun(i, limit) { fast = true; build(i); bot = true; let t = 0; while (!G.done && t < (limit || 300)) { step(DT); t += DT; } bot = false; fast = false; return { i, done: G.done, t: Math.round(G.t), caught: G.caught, total: G.total }; },
    setBot(v) { bot = v; }
  };
})();
