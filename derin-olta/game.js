(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "derin-olta";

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
    splash() { noise(.5, .2, 900, .6); }, bump() { tone(180, .2, "sine", .08, 0, 90); noise(.15, .1, 400, 1); }, turn() { const t = now(); tone(440, .12, "triangle", .06, t); tone(330, .2, "triangle", .06, t + .1); },
    catch(i) { tone(660 + Math.min(i, 12) * 60, .08, "square", .04); }, sting() { noise(.25, .2, 2800, 3); tone(1400, .15, "sawtooth", .03, 0, 300); }, shield() { tone(880, .15, "sine", .07, 0, 1600); },
    coin() { tone(1319, .06, "square", .035); tone(1760, .1, "square", .035, now() + .05); }, buy() { const t = now(); [523, 784, 1047].forEach((f, i) => tone(f, .14, "triangle", .07, t + i * .07)); }, no() { tone(200, .14, "square", .05); },
    newsp() { const t = now(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .16, "triangle", .07, t + i * .08)); },
    legend() { const t = now(); [[523, 0], [659, .14], [784, .28], [1047, .44], [988, .6], [1047, .72], [1319, .9], [1568, 1.1]].forEach(([f, d]) => { tone(f, .35, "triangle", .08, t + d); tone(f / 2, .35, "sine", .05, t + d); }); }
  };
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  const PXM = 3, MAXD = 1000;
  const SP = [
    { n: "Hamsi", v: 3, d: [5, 90], s: "fish", c: "#9AB8D0", r: 9, sp: 70, cnt: 8, school: 5 },
    { n: "Sardalya", v: 5, d: [10, 100], s: "fish", c: "#B8C8E0", r: 11, sp: 60, cnt: 7 },
    { n: "İstavrit", v: 7, d: [20, 110], s: "fish", c: "#7AB8C8", r: 13, sp: 80, cnt: 6 },
    { n: "Lüfer", v: 12, d: [40, 140], s: "fish", c: "#5A8AB8", r: 16, sp: 100, cnt: 4 },
    { n: "Çipura", v: 15, d: [100, 230], s: "fish", c: "#C8C8B8", r: 17, sp: 60, cnt: 6, stripe: "#E8C040" },
    { n: "Levrek", v: 19, d: [110, 250], s: "fish", c: "#8A9AA8", r: 18, sp: 70, cnt: 6 },
    { n: "Uskumru", v: 17, d: [120, 250], s: "fish", c: "#4A8A9A", r: 15, sp: 110, cnt: 6, stripe: "#1E4A5A" },
    { n: "Kalkan", v: 26, d: [150, 260], s: "flat", c: "#A88A6A", r: 22, sp: 30, cnt: 4 },
    { n: "Orkinos", v: 41, d: [250, 450], s: "fish", c: "#2A4A7A", r: 26, sp: 90, cnt: 5, stripe: "#F2C230" },
    { n: "Kılıç Balığı", v: 51, d: [260, 450], s: "sword", c: "#4A6A9A", r: 22, sp: 170, cnt: 4 },
    { n: "Balon Balığı", v: 34, d: [270, 440], s: "puffer", c: "#E8C870", r: 18, sp: 35, cnt: 5 },
    { n: "Vatoz", v: 46, d: [300, 450], s: "ray", c: "#7A6A8A", r: 28, sp: 50, cnt: 4 },
    { n: "Fener Balığı", v: 71, d: [450, 700], s: "angler", c: "#5A3A4A", r: 24, sp: 40, cnt: 5, glow: 1 },
    { n: "Mürekkep Balığı", v: 61, d: [460, 700], s: "squid", c: "#C86A8A", r: 22, sp: 70, cnt: 5 },
    { n: "Kurdele Balığı", v: 82, d: [500, 700], s: "eel", c: "#D8D8E8", r: 16, sp: 60, cnt: 4, stripe: "#E8403A" },
    { n: "Ay Balığı", v: 68, d: [480, 690], s: "sun", c: "#B8B8C8", r: 30, sp: 25, cnt: 4 },
    { n: "Dev Kalamar", v: 128, d: [700, 990], s: "squid", c: "#E8503A", r: 34, sp: 60, cnt: 4 },
    { n: "Kristal Balık", v: 105, d: [700, 990], s: "fish", c: "#9AF0FF", r: 16, sp: 90, cnt: 6, glow: 1 },
    { n: "Hayalet Köpekbalığı", v: 162, d: [740, 990], s: "shark", c: "#C8D8E8", r: 34, sp: 110, cnt: 3 },
    { n: "Engerek Balığı", v: 99, d: [720, 990], s: "angler", c: "#3A3A5A", r: 20, sp: 80, cnt: 5, glow: 1 },
    { n: "Altın Leviathan", v: 500, d: [985, 995], s: "levi", c: "#F2C230", r: 58, sp: 30, cnt: 1, glow: 1, legend: 1 }
  ];
  const HZ = [{ n: "Denizanası", s: "jelly", c: "#F8A8D8", r: 16, sp: 20, d: [30, 450], cnt: 14, hz: 1 }, { n: "Elektrikli Yılan", s: "eeel", c: "#C8E840", r: 18, sp: 70, d: [450, 990], cnt: 10, hz: 1 }];
  const UPG = {
    line: { n: "Misina", ic: "🧵", vals: [60, 120, 200, 300, 450, 600, 800, 1000], cost: [0, 20, 55, 110, 200, 320, 480, 700], u: "m" },
    cap: { n: "Kanca", ic: "🪝", vals: [3, 5, 7, 10, 14, 18], cost: [0, 20, 50, 100, 180, 300], u: " balık" },
    shield: { n: "Kalkan", ic: "🛡️", vals: [0, 1, 2, 3], cost: [0, 40, 120, 260], u: " çarpma" },
    light: { n: "Fener", ic: "🔦", vals: [90, 140, 200, 280], cost: [0, 50, 140, 280], u: " ışık" },
    speed: { n: "Motor", ic: "⚙️", vals: [150, 200, 260, 330], cost: [0, 35, 110, 240], u: " hız" }
  };
  let save = { coins: 0, lv: { line: 0, cap: 0, shield: 0, light: 0, speed: 0 }, seen: {}, best: 0, dives: 0, legend: 0 };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  const val = k => UPG[k].vals[save.lv[k]];

  // ---------- dalış ----------
  let D = null;
  function makeDive() {
    const maxM = val("line"), fish = [];
    const add = (T, kind) => { for (let k = 0; k < T.cnt; k++) { const dm = T.d[0] + Math.random() * (T.d[1] - T.d[0]); if (dm > maxM + 40) continue; const n = T.school || 1, x0 = 60 + Math.random() * 840, dir = Math.random() < .5 ? -1 : 1; for (let q = 0; q < n; q++) fish.push({ T, kind, x: x0 + q * 22 * dir, y: dm * PXM + (Math.random() - .5) * 30, vx: T.sp * dir * (.7 + Math.random() * .5), ph: Math.random() * 6, caught: false }); } };
    // her dalış her türden biraz fazla olsun
    SP.forEach(T => add(T, "fish")); HZ.forEach(T => add(T, "hz"));
    D = { phase: "down", hx: 480, hy: -40, tx: 480, maxY: maxM * PXM, fish, caught: [], shield: val("shield"), t: 0, camY: -200, bubbles: [], fx: [], stun: 0, deepest: 0, legend: false };
    sfx.splash();
  }
  function step(dt) {
    const d = D; d.t += dt;
    // kanca yatay
    const sp = 620; d.hx += Math.max(-sp * dt, Math.min(sp * dt, d.tx - d.hx)); d.hx = Math.max(20, Math.min(W - 20, d.hx));
    if (d.stun > 0) d.stun -= dt;
    if (d.phase === "down") { d.hy += val("speed") * dt * Math.min(1, d.t * 1.5); if (d.hy >= d.maxY) { d.hy = d.maxY; startUp("dip"); } }
    else if (d.phase === "up") { d.hy -= (200 + val("speed") * .4) * dt * (d.stun > 0 ? .3 : 1); if (d.hy <= -30) { finishDive(); return; } }
    d.deepest = Math.max(d.deepest, d.hy / PXM);
    // balıklar
    for (const f of d.fish) {
      if (f.caught) continue;
      f.ph += dt; f.x += f.vx * dt; if (f.x < 20 || f.x > W - 20) { f.vx *= -1; f.x = Math.max(20, Math.min(W - 20, f.x)); }
      if (Math.abs(f.y - d.hy) > 300) continue;
      const r = f.T.r * (f.T.s === "puffer" && Math.abs(f.y - d.hy) < 80 ? 1.6 : 1);
      if (Math.hypot(f.x - d.hx, f.y - d.hy) < r * .85 + 8) hit(f);
    }
    // kamera
    const ty = d.phase === "down" ? d.hy - 200 : d.hy - 380; d.camY += (ty - d.camY) * Math.min(1, dt * 6);
    if (Math.random() < .3) d.bubbles.push({ x: Math.random() * W, y: d.camY + H + 10, r: 2 + Math.random() * 4, v: 40 + Math.random() * 60 });
    d.bubbles = d.bubbles.filter(b => (b.y -= b.v * dt) > d.camY - 20);
    d.fx = d.fx.filter(f => { f.t += dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; } return f.t < (f.life || 1); });
  }
  function hit(f) {
    const d = D;
    if (d.phase === "down") {
      if (d.shield > 0) { d.shield--; sfx.shield(); f.vx *= -1.5; f.x += Math.sign(f.vx) * 40; d.fx.push({ x: d.hx, y: d.hy, t: 0, life: .6, k: "ring" }); return; }
      sfx.bump(); if (f.kind === "fish") grab(f); else sting(f); startUp("hit"); return;
    }
    if (f.kind === "hz") { sting(f); return; }
    if (d.caught.length >= val("cap")) return;
    grab(f);
  }
  function grab(f) { const d = D; f.caught = true; d.caught.push(f); sfx.catch(d.caught.length); d.fx.push({ x: f.x, y: f.y - 20, t: 0, life: 1, k: "txt", m: "+" + f.T.v }); if (f.T.legend) { d.legend = true; sfx.legend(); } }
  function sting(f) { const d = D; if (d.stun > 0) return; sfx.sting(); d.stun = .6; f.vx *= -1; d.fx.push({ x: d.hx, y: d.hy, t: 0, life: .5, k: "zap" }); const lost = d.caught.pop(); if (lost) { lost.caught = false; lost.x = d.hx; lost.y = d.hy + 30; lost.vx = (Math.random() < .5 ? -1 : 1) * 160; d.fx.push({ x: d.hx, y: d.hy - 20, t: 0, life: 1, k: "txt", m: "Kaçtı!", bad: 1 }); } }
  function startUp(why) { D.phase = "up"; sfx.turn(); if (why === "dip") D.fx.push({ x: D.hx, y: D.hy - 30, t: 0, life: 1.2, k: "txt", m: "Dip! Şimdi topla" }); }
  function finishDive() {
    const d = D, newS = []; let sum = 0;
    for (const f of d.caught) { sum += f.T.v; const n = f.T.n; if (!save.seen[n]) newS.push(n); save.seen[n] = (save.seen[n] || 0) + 1; }
    save.coins += sum; save.dives++; save.best = Math.max(save.best, Math.round(d.deepest)); const firstLegend = d.legend && !save.legend; if (d.legend) save.legend = (save.legend || 0) + 1; persist();
    result = { fish: d.caught.slice(), sum, newS, t: 0, depth: Math.round(d.deepest), firstLegend };
    state = "result"; if (newS.length) setTimeout(() => sfx.newsp(), 400);
  }

  // ---------- bot (test) ----------
  function botSteer() {
    const d = D; let best = d.hx, bs = -1e9;
    for (let x = 30; x <= 930; x += 30) {
      let s = -Math.abs(x - d.hx) * .02;
      for (const f of d.fish) {
        if (f.caught) continue; const dy = d.phase === "down" ? f.y - d.hy : d.hy - f.y; if (dy < -20 || dy > 260) continue;
        const t = Math.max(0, dy) / (d.phase === "down" ? val("speed") : 240), fx = f.x + f.vx * t, near = Math.abs(fx - x) < f.T.r + 26;
        if (d.phase === "down" || f.kind === "hz") { if (near) s -= 100 / (1 + dy * .02); }
        else if (near && d.caught.length < val("cap")) s += f.T.v / (1 + dy * .01);
      }
      if (s > bs) { bs = s; best = x; }
    }
    d.tx = best;
  }
  function botBuy() { const order = ["line", "cap", "light", "line", "shield", "speed", "cap"]; let bought = true; while (bought) { bought = false; for (const k of order) { const U = UPG[k], l = save.lv[k]; if (l + 1 < U.vals.length && save.coins >= U.cost[l + 1]) { save.coins -= U.cost[l + 1]; save.lv[k]++; bought = true; break; } } } }

  // ---------- durum ----------
  let state = "boat", paused = false, clock = 0, acc = 0, result = null, shopMsg = null;
  const DT = 1 / 60;
  function dive() { makeDive(); state = "dive"; paused = false; setPauseIcon(); acc = 0; }
  function update(dt) {
    clock += dt; if (result) result.t += dt; if (shopMsg && (shopMsg.t += dt) > 2) shopMsg = null;
    if (state !== "dive" || paused) return;
    readKeys();
    acc += dt; let n = 0; while (acc >= DT && n++ < 5 && state === "dive") { acc -= DT; step(DT); } if (acc > DT * 5) acc = 0;
  }

  // ---------- giriş ----------
  const keys = {};
  addEventListener("keydown", e => { audio(); keys[e.code] = true; if (["ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault(); if (e.code === "Space" && state === "boat") dive(); else if (e.code === "Space" && state === "result" && result.t > .8) { state = "boat"; } if (e.code === "KeyP" || e.code === "Escape") togglePause(); });
  addEventListener("keyup", e => { keys[e.code] = false; });
  function readKeys() { if (keys.ArrowLeft || keys.KeyA) D.tx = D.hx - 80; else if (keys.ArrowRight || keys.KeyD) D.tx = D.hx + 80; }
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const B = { dive: { x: 360, y: 430, w: 240, h: 74 }, shop: { x: 120, y: 450, w: 200, h: 56 }, book: { x: 640, y: 450, w: 200, h: 56 }, back: { x: 24, y: 528, w: 150, h: 52 }, ok: { x: 390, y: 500, w: 180, h: 60 } };
  const shopRow = i => ({ x: 120, y: 110 + i * 78, w: 720, h: 68 });
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (state === "boat") { if (inR(x, y, B.dive)) dive(); else if (inR(x, y, B.shop)) { state = "shop"; sfx.coin(); } else if (inR(x, y, B.book)) { state = "book"; sfx.coin(); } return; }
    if (state === "shop") { if (inR(x, y, B.back)) { state = "boat"; return; } Object.keys(UPG).forEach((k, i) => { const r = shopRow(i); if (inR(x, y, { x: r.x + r.w - 170, y: r.y + 8, w: 160, h: 52 })) buy(k); }); return; }
    if (state === "book") { if (inR(x, y, B.back)) state = "boat"; return; }
    if (state === "result") { if (result.t > .8 && inR(x, y, B.ok)) state = "boat"; return; }
    if (state === "dive") { if (paused) { togglePause(); return; } D.tx = x; }
  });
  cv.addEventListener("pointermove", e => { if (state !== "dive" || !D) return; const [x] = toC(e); if (e.pointerType === "mouse" || e.buttons) D.tx = x; });
  function buy(k) { const U = UPG[k], l = save.lv[k]; if (l + 1 >= U.vals.length) return; if (save.coins < U.cost[l + 1]) { sfx.no(); shopMsg = { t: 0, m: "Altın yetmiyor: " + U.cost[l + 1] + " 🪙 gerekli" }; return; } save.coins -= U.cost[l + 1]; save.lv[k]++; persist(); sfx.buy(); shopMsg = { t: 0, m: U.n + " geliştirildi!" }; }
  function setPauseIcon() { const b = document.getElementById("pauseBtn"); b.textContent = paused ? "▶" : "❚❚"; b.setAttribute("aria-label", paused ? "Devam et" : "Duraklat"); }
  function togglePause() { if (state !== "dive") return; paused = !paused; setPauseIcon(); }
  document.getElementById("pauseBtn").onclick = () => { audio(); togglePause(); };
  document.getElementById("mapBtn").onclick = () => { audio(); if (state === "dive") { D.phase = "up"; } else state = "boat"; };

  // ---------- çizim ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function drawFish(T, x, y, dir, ph, scale, sil) {
    const r = T.r * (scale || 1), c = sil ? "#1A2A3A" : T.c; ctx.save(); ctx.translate(x, y); ctx.scale(dir < 0 ? -1 : 1, 1);
    const wig = Math.sin(ph * 8) * .25, s = T.s;
    if (T.glow && !sil) { const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.2); g.addColorStop(0, "rgba(160,240,255,.35)"); g.addColorStop(1, "rgba(160,240,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, 7); ctx.fill(); }
    if (s === "jelly") { ctx.globalAlpha = sil ? 1 : .85; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.quadraticCurveTo(0, r * .5, -r, 0); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * r * .35, r * .2); ctx.quadraticCurveTo(k * r * .35 + Math.sin(ph * 4 + k) * 6, r * 1.2, k * r * .3, r * 2); ctx.stroke(); } ctx.globalAlpha = 1; ctx.restore(); return; }
    if (s === "eel" || s === "eeel") { ctx.strokeStyle = c; ctx.lineWidth = r * .7; ctx.lineCap = "round"; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const xx = -r * 2.5 + k * r * .5, yy = Math.sin(ph * 6 + k * .7) * r * .4; if (!k) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); } ctx.stroke(); if (!sil) { if (T.stripe) { ctx.strokeStyle = T.stripe; ctx.lineWidth = 2; ctx.stroke(); } if (s === "eeel") { ctx.strokeStyle = "rgba(255,255,140," + (.5 + .5 * Math.sin(ph * 20)) + ")"; ctx.lineWidth = 1.5; ctx.stroke(); } circ(r * 2.3, Math.sin(ph * 6 + 7) * r * .4 - 2, 2, "#111"); } ctx.restore(); return; }
    if (s === "squid") { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(-r * .2, 0, r * 1.1, r * .55, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * 1.2, 0); ctx.lineTo(-r * 1.6, -r * .5); ctx.lineTo(-r * 1.6, r * .5); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(r * .8, k * r * .12); ctx.quadraticCurveTo(r * 1.5, k * r * .3 + Math.sin(ph * 5 + k) * 5, r * 2, k * r * .35); ctx.stroke(); } if (!sil) { circ(r * .55, -r * .15, 4, "#fff"); circ(r * .6, -r * .15, 2, "#111"); } ctx.restore(); return; }
    if (s === "ray") { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(r, 0); ctx.quadraticCurveTo(0, -r * (1 + wig * .3), -r * .6, 0); ctx.quadraticCurveTo(0, r * (1 - wig * .3), r, 0); ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * .6, 0); ctx.lineTo(-r * 1.8, Math.sin(ph * 3) * 4); ctx.stroke(); if (!sil) { circ(r * .4, -3, 2, "#111"); circ(r * .4, 3, 2, "#111"); } ctx.restore(); return; }
    if (s === "puffer") { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.strokeStyle = sil ? c : "#A88A3A"; ctx.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k * .52; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3); ctx.stroke(); } if (!sil) { circ(r * .4, -r * .25, r * .25, "#fff"); circ(r * .45, -r * .25, r * .12, "#111"); } ctx.restore(); return; }
    if (s === "flat") { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, r, r * .8, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * .9, 0); ctx.lineTo(-r * 1.4, -r * .4 + wig * 4); ctx.lineTo(-r * 1.4, r * .4 + wig * 4); ctx.fill(); if (!sil) { ctx.fillStyle = "rgba(0,0,0,.2)"; for (let k = 0; k < 6; k++) circ(Math.cos(k) * r * .5, Math.sin(k * 2) * r * .4, 3, "rgba(60,40,20,.35)"); circ(r * .5, -r * .3, 3, "#111"); circ(r * .55, -r * .05, 3, "#111"); } ctx.restore(); return; }
    if (s === "sun") { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, r * .9, r, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * .2, -r * .9); ctx.lineTo(-r * .4, -r * 1.6); ctx.lineTo(r * .1, -r * .9); ctx.moveTo(-r * .2, r * .9); ctx.lineTo(-r * .4, r * 1.6); ctx.lineTo(r * .1, r * .9); ctx.fill(); if (!sil) circ(r * .5, -r * .2, 4, "#111"); ctx.restore(); return; }
    // standart balık gövdesi
    const len = s === "shark" ? 1.6 : s === "levi" ? 1.8 : 1.25;
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, r * len, r * .62, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-r * len * .85, 0); ctx.lineTo(-r * len * 1.45, -r * (.6 + wig)); ctx.lineTo(-r * len * 1.35, 0); ctx.lineTo(-r * len * 1.45, r * (.6 - wig)); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-r * .2, -r * .55); ctx.lineTo(s === "shark" ? r * .1 : -r * .5, s === "shark" ? -r * 1.3 : -r * .95); ctx.lineTo(r * .4, -r * .5); ctx.fill();
    if (s === "sword") { ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r * 1.1, -2); ctx.lineTo(r * 2.4, -4); ctx.stroke(); }
    if (s === "angler") { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * .6, -r * .5); ctx.quadraticCurveTo(r * 1.2, -r * 1.6, r * 1.7, -r * 1); ctx.stroke(); if (!sil) { circ(r * 1.7, -r * 1, 5, "#FFF6A0"); ctx.globalAlpha = .4; circ(r * 1.7, -r, 12, "#FFF6A0"); ctx.globalAlpha = 1; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); for (let k = 0; k < 5; k++) { ctx.moveTo(r * .9 + k * 3, r * .1); ctx.lineTo(r * .9 + k * 3 + 1.5, r * .3); } ctx.stroke(); } }
    if (!sil) {
      if (T.stripe) { ctx.strokeStyle = T.stripe; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-r * len * .7, 0); ctx.lineTo(r * len * .6, 0); ctx.stroke(); }
      ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.ellipse(0, r * .25, r * len * .7, r * .18, 0, 0, 7); ctx.fill();
      circ(r * len * .6, -r * .15, Math.max(2, r * .14), "#fff"); circ(r * len * .63, -r * .15, Math.max(1.2, r * .08), "#111");
      if (s === "levi") { ctx.fillStyle = "#FFF6C0"; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(-r + k * r * .32, -r * .1 + (k % 2) * 8, 4, 0, 7); ctx.fill(); } ctx.fillStyle = "#C89A10"; ctx.beginPath(); ctx.moveTo(-r * .4, -r * .6); for (let k = 0; k < 4; k++) { ctx.lineTo(-r * .2 + k * r * .2, -r * 1.05); ctx.lineTo(k * r * .2, -r * .6); } ctx.fill(); }
    }
    ctx.restore();
  }
  function depthColor(m) { const stops = [[0, [74, 170, 220]], [120, [34, 110, 170]], [350, [16, 60, 110]], [600, [8, 28, 60]], [1000, [3, 8, 20]]]; for (let i = 1; i < stops.length; i++) if (m <= stops[i][0]) { const [a, ca] = stops[i - 1], [b, cb] = stops[i], t = (m - a) / (b - a); return ca.map((v, k) => Math.round(v + (cb[k] - v) * t)); } return stops[stops.length - 1][1]; }
  function drawSea(camY, light, hx, hy) {
    // dikey degrade (derinliğe göre)
    for (let y = 0; y < H; y += 20) { const m = Math.max(0, (camY + y) / PXM), c = depthColor(m); ctx.fillStyle = "rgb(" + c.join(",") + ")"; ctx.fillRect(0, y, W, 21); }
    // gökyüzü ve yüzey
    if (camY < 0) { const sy = -camY; const g = ctx.createLinearGradient(0, 0, 0, sy); g.addColorStop(0, "#7EC8F0"); g.addColorStop(1, "#D8F0FC"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, sy); ctx.fillStyle = "#5ABAE8"; ctx.beginPath(); ctx.moveTo(0, sy); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, sy + Math.sin(x * .03 + clock * 2) * 4); ctx.lineTo(W, sy + 20); ctx.lineTo(0, sy + 20); ctx.fill(); drawBoat(480, sy, true); }
    // ışık huzmeleri
    if (camY < 400) { ctx.save(); ctx.globalAlpha = Math.max(0, .12 - camY / 4000); ctx.fillStyle = "#fff"; for (let k = 0; k < 5; k++) { const x = (k * 230 + clock * 10) % 1100 - 60; ctx.beginPath(); ctx.moveTo(x, -camY); ctx.lineTo(x + 60, -camY); ctx.lineTo(x + 200, H); ctx.lineTo(x + 120, H); ctx.fill(); } ctx.restore(); }
    // yan kayalar ve yosun
    for (let k = Math.floor(camY / 140) - 1; k < Math.floor(camY / 140) + 6; k++) { if (k < 1) continue; const y = k * 140 - camY, h = (k * 73) % 5; for (const side of [0, 1]) { const x = side ? W - 18 - h * 6 : 18 + h * 6; ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(side ? W : 0, y, 50 + h * 8, 60, 0, 0, 7); ctx.fill(); if (k * PXM * 47 < 450 * PXM * 47 / 1) { ctx.strokeStyle = "rgba(60,140,80,.5)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y + 40); ctx.quadraticCurveTo(x + Math.sin(clock + k) * 14, y, x, y - 50); ctx.stroke(); } } }
    // dip
    const by = MAXD * PXM + 40 - camY; if (by < H + 40) { ctx.fillStyle = "#2A2418"; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, by); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, by + Math.sin(x * .02) * 14); ctx.lineTo(W, H); ctx.fill(); }
  }
  function drawBoat(x, sy, small) {
    const b = Math.sin(clock * 1.5) * 3; ctx.save(); ctx.translate(x, sy + b);
    ctx.fillStyle = "#A8483A"; ctx.beginPath(); ctx.moveTo(-90, -10); ctx.lineTo(90, -10); ctx.lineTo(70, 18); ctx.lineTo(-70, 18); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(-90, -14, 180, 6);
    ctx.fillStyle = "#F2EEE4"; ctx.fillRect(-40, -50, 50, 40); ctx.fillStyle = "#3A86E0"; ctx.fillRect(-34, -44, 16, 14); ctx.fillStyle = "#E8503A"; ctx.beginPath(); ctx.moveTo(-46, -50); ctx.lineTo(-15, -64); ctx.lineTo(16, -50); ctx.fill();
    circ(40, -24, 9, "#F2C6A0"); ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.arc(40, -27, 10, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#3A86E0"; ctx.fillRect(32, -16, 16, 8);
    ctx.strokeStyle = "#6A4A2A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(46, -18); ctx.lineTo(80, -60); ctx.stroke();
    ctx.restore();
  }
  let darkC = null;
  function drawDive() {
    const d = D, camY = d.camY, light = val("light");
    drawSea(camY);
    // misina
    ctx.strokeStyle = "rgba(240,240,250,.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(560, -camY - 60); ctx.quadraticCurveTo(560, (d.hy - camY) * .5 - camY * .2, d.hx, d.hy - camY - 10); ctx.stroke();
    // balıklar
    for (const f of d.fish) { if (f.caught) continue; const y = f.y - camY; if (y < -80 || y > H + 80) continue; drawFish(f.T, f.x, y + Math.sin(f.ph * 2) * 4, f.vx, f.ph, f.T.s === "puffer" && Math.abs(f.y - d.hy) < 80 ? 1.6 : 1); }
    // kanca + yakalananlar
    const hy = d.hy - camY;
    d.caught.forEach((f, k) => { ctx.save(); ctx.translate(d.hx + Math.sin(clock * 6 + k) * 6, hy + 14 + k * 9); ctx.rotate(Math.PI / 2 * .9); drawFish(f.T, 0, 0, 1, clock + k, Math.min(1, 22 / f.T.r) * .9); ctx.restore(); });
    ctx.strokeStyle = "#D8D8E0"; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(d.hx, hy - 12); ctx.lineTo(d.hx, hy + 4); ctx.arc(d.hx - 6, hy + 4, 6, 0, Math.PI); ctx.stroke(); circ(d.hx, hy - 14, 5, "#E8403A");
    if (d.shield > 0 && d.phase === "down") { ctx.strokeStyle = "rgba(140,220,255,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(d.hx, hy, 22 + Math.sin(clock * 6) * 2, 0, 7); ctx.stroke(); }
    // karanlık ve fener
    const m = d.hy / PXM, dark = Math.max(0, Math.min(.93, (m - 120) / 520));
    if (dark > 0) {
      if (!darkC) { darkC = document.createElement("canvas"); darkC.width = W; darkC.height = H; }
      const dc = darkC.getContext("2d"); dc.globalCompositeOperation = "source-over"; dc.clearRect(0, 0, W, H); dc.fillStyle = "rgba(0,0,10," + dark + ")"; dc.fillRect(0, 0, W, H);
      dc.globalCompositeOperation = "destination-out"; const g = dc.createRadialGradient(d.hx, hy, light * .3, d.hx, hy, light); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); dc.fillStyle = g; dc.beginPath(); dc.arc(d.hx, hy, light, 0, 7); dc.fill();
      ctx.drawImage(darkC, 0, 0);
      for (const f of d.fish) if (!f.caught && f.T.glow) { const y = f.y - camY; if (y > -60 && y < H + 60 && Math.hypot(f.x - d.hx, y - hy) > light * .8) { ctx.globalAlpha = .55; drawFish(f.T, f.x, y, f.vx, f.ph, 1); ctx.globalAlpha = 1; } }
      for (const f of d.fish) if (!f.caught && f.kind === "hz") { const y = f.y - camY; if (y > -40 && y < H + 40) { ctx.globalAlpha = .25 + .15 * Math.sin(clock * 4 + f.ph); circ(f.x, y, 6, f.T.c); ctx.globalAlpha = 1; } }
    }
    for (const b of d.bubbles) { ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(b.x, b.y - camY, b.r, 0, 7); ctx.stroke(); }
    for (const f of d.fx) { const a = Math.max(0, 1 - f.t / (f.life || 1)), y = f.y - camY; ctx.globalAlpha = a; if (f.k === "txt") { ctx.font = "900 18px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,10,30,.8)"; ctx.strokeText(f.m, f.x, y - f.t * 40); ctx.fillStyle = f.bad ? "#FF8A8A" : "#FFE27A"; ctx.fillText(f.m, f.x, y - f.t * 40); } else if (f.k === "ring") { ctx.strokeStyle = "#8AE0FF"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, y, 20 + f.t * 60, 0, 7); ctx.stroke(); } else if (f.k === "zap") { ctx.strokeStyle = "#FFF680"; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { const a2 = k * 1.05; ctx.beginPath(); ctx.moveTo(f.x, y); ctx.lineTo(f.x + Math.cos(a2) * 30, y + Math.sin(a2) * 30); ctx.stroke(); } } }
    ctx.globalAlpha = 1;
    // HUD
    ctx.fillStyle = "rgba(0,10,30,.55)"; rr(10, 10, 300, 50, 14); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "900 24px Rubik,sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(Math.max(0, Math.round(m)) + " m", 24, 35);
    ctx.font = "500 13px Rubik,sans-serif"; ctx.fillStyle = "#9AD0FF"; ctx.fillText(d.phase === "down" ? "↓ iniyor · balıklara çarpma!" : "↑ çıkıyor · balık topla!", 112, 35);
    ctx.fillStyle = "rgba(0,10,30,.55)"; rr(650, 10, 300, 50, 14); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 18px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("🪝 " + d.caught.length + "/" + val("cap") + "   🛡️ " + d.shield + "   🪙 " + d.caught.reduce((a, f) => a + f.T.v, 0), 800, 35);
    // derinlik çubuğu
    const bx = 940, top = 80, hh = 440; ctx.fillStyle = "rgba(0,10,30,.5)"; rr(bx - 6, top, 12, hh, 6); ctx.fill(); ctx.fillStyle = "#3A86E0"; rr(bx - 6, top, 12, hh * d.maxY / (MAXD * PXM), 6); ctx.fill(); circ(bx, top + hh * Math.max(0, d.hy) / (MAXD * PXM), 8, "#F2C230");
    if (paused) { ctx.fillStyle = "rgba(0,10,30,.6)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.font = "900 42px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Duraklatıldı", 480, 290); }
    if (d.t < 3 && save.dives < 3) { ctx.fillStyle = "rgba(242,162,58,.95)"; rr(220, 470, 520, 44, 22); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 17px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Parmağını / fareni sağa sola kaydır: kanca peşinden gelir", 480, 492); }
  }
  function drawBoatScreen() {
    const g = ctx.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, "#7EC8F0"); g.addColorStop(1, "#D8F0FC"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 280);
    circ(820, 80, 40, "#FFF2A0"); ctx.fillStyle = "rgba(255,255,255,.85)"; for (let k = 0; k < 3; k++) { const x = (k * 360 + clock * 10) % 1200 - 120; ctx.beginPath(); ctx.ellipse(x, 70 + k * 30, 60, 18, 0, 0, 7); ctx.fill(); }
    const sg = ctx.createLinearGradient(0, 280, 0, H); sg.addColorStop(0, "#4AAADC"); sg.addColorStop(1, "#103A6A"); ctx.fillStyle = sg; ctx.fillRect(0, 280, W, H - 280);
    ctx.fillStyle = "#5ABAE8"; ctx.beginPath(); ctx.moveTo(0, 280); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 280 + Math.sin(x * .03 + clock * 2) * 5); ctx.lineTo(W, 300); ctx.lineTo(0, 300); ctx.fill();
    ctx.save(); ctx.translate(0, 0); ctx.scale(1, 1); drawBoat(480, 280); ctx.restore();
    ctx.fillStyle = "#fff"; ctx.font = "italic 900 44px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 6; ctx.strokeStyle = "#0E2A4A"; ctx.strokeText("DERİN OLTA", 480, 140); ctx.fillText("DERİN OLTA", 480, 140);
    ctx.fillStyle = "rgba(0,10,30,.5)"; rr(20, 16, 230, 54, 16); ctx.fill(); ctx.fillStyle = "#FFD23F"; ctx.font = "900 26px Rubik,sans-serif"; ctx.textAlign = "left"; ctx.fillText("🪙 " + save.coins, 36, 44);
    ctx.fillStyle = "rgba(0,10,30,.5)"; rr(700, 16, 240, 54, 16); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "600 14px Rubik,sans-serif"; ctx.textAlign = "right"; ctx.fillText("Rekor derinlik " + save.best + " m", 926, 34); ctx.fillText("Misina " + val("line") + " m · Kanca " + val("cap"), 926, 54);
    // alt sualtı önizleme
    for (let k = 0; k < 6; k++) { const T = SP[(k * 3) % 20]; drawFish(T, (k * 190 + clock * 30 * (k % 2 ? 1 : -1) % 960 + 960) % 960, 340 + k * 14, k % 2 ? 1 : -1, clock + k, .9, !save.seen[T.n]); }
    const btn = (b, t, c, big) => { ctx.fillStyle = "rgba(0,0,0,.25)"; rr(b.x, b.y + 5, b.w, b.h, 18); ctx.fill(); ctx.fillStyle = c; rr(b.x, b.y, b.w, b.h, 18); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "900 " + (big ? 30 : 20) + "px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText(t, b.x + b.w / 2, b.y + b.h / 2 + 1); };
    btn(B.dive, "🎣 DAL", "#E8803A", true); btn(B.shop, "🛒 Dükkân", "#3A86E0"); btn(B.book, "📖 Günlük " + Object.keys(save.seen).length + "/21", "#3DAE5A");
    if (save.legend) { ctx.fillStyle = "#FFD23F"; ctx.font = "700 15px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("👑 Altın Leviathan avcısı! (" + save.legend + ")", 480, 540); }
    else { ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = "500 14px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Hedef: 1000 metrede yaşayan efsanevi Altın Leviathan", 480, 540); }
  }
  function drawShop() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1E4A7A"); g.addColorStop(1, "#0A1E3A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.font = "italic 900 34px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("DÜKKÂN", 480, 52); ctx.fillStyle = "#FFD23F"; ctx.font = "900 24px Rubik,sans-serif"; ctx.textAlign = "right"; ctx.fillText("🪙 " + save.coins, 930, 52);
    Object.keys(UPG).forEach((k, i) => {
      const U = UPG[k], l = save.lv[k], r = shopRow(i), max = l + 1 >= U.vals.length, cost = max ? 0 : U.cost[l + 1], ok = !max && save.coins >= cost;
      ctx.fillStyle = "rgba(255,255,255,.08)"; rr(r.x, r.y, r.w, r.h, 16); ctx.fill();
      ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#000"; ctx.fillText(U.ic, r.x + 36, r.y + 35);
      ctx.fillStyle = "#fff"; ctx.font = "700 20px Rubik,sans-serif"; ctx.textAlign = "left"; ctx.fillText(U.n, r.x + 70, r.y + 24);
      ctx.font = "500 14px Rubik,sans-serif"; ctx.fillStyle = "#9AD0FF"; ctx.fillText(U.vals[l] + U.u + (max ? "  (en üst)" : "  →  " + U.vals[l + 1] + U.u), r.x + 70, r.y + 48);
      for (let q = 1; q < U.vals.length; q++) { ctx.fillStyle = q <= l ? "#FFD23F" : "rgba(255,255,255,.2)"; rr(r.x + 330 + q * 26, r.y + 26, 20, 16, 4); ctx.fill(); }
      const b = { x: r.x + r.w - 170, y: r.y + 8, w: 160, h: 52 }; ctx.fillStyle = max ? "#555" : ok ? "#3DAE5A" : "#7A5A3A"; rr(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 18px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText(max ? "TAMAM" : "🪙 " + cost, b.x + b.w / 2, b.y + 27);
    });
    if (shopMsg) { ctx.fillStyle = "rgba(242,162,58,.95)"; rr(320, 504, 320, 40, 20); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 16px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.fillText(shopMsg.m, 480, 525); }
    backBtn();
  }
  function backBtn() { ctx.fillStyle = "#3A86E0"; rr(B.back.x, B.back.y, B.back.w, B.back.h, 16); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "900 18px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("⚓ Tekne", B.back.x + B.back.w / 2, B.back.y + 27); }
  function drawBook() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#F2E8D0"); g.addColorStop(1, "#D8C8A0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#5A3A1A"; ctx.font = "italic 900 32px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("BALIK GÜNLÜĞÜ  " + Object.keys(save.seen).length + "/21", 480, 40);
    SP.forEach((T, i) => {
      const col = i % 7, row = Math.floor(i / 7), x = 30 + col * 130, y = 72 + row * 148, seen = save.seen[T.n];
      ctx.fillStyle = seen ? "rgba(255,255,255,.7)" : "rgba(0,0,0,.08)"; rr(x, y, 120, 138, 14); ctx.fill();
      ctx.save(); ctx.beginPath(); rr(x, y, 120, 92, 14); ctx.clip(); drawFish(T, x + 60, y + 50, 1, clock + i, Math.min(1.2, 26 / T.r), !seen); ctx.restore();
      ctx.fillStyle = seen ? "#3A2A1A" : "#8A7A6A"; ctx.font = "700 12px Rubik,sans-serif"; ctx.fillText(seen ? T.n : "???", x + 60, y + 102);
      ctx.font = "500 11px Rubik,sans-serif"; ctx.fillStyle = "#7A5A3A"; ctx.fillText(T.d[0] + "-" + T.d[1] + " m" + (seen ? " · 🪙" + T.v + " · ×" + seen : ""), x + 60, y + 122);
    });
    backBtn();
  }
  function drawResult() {
    drawBoatScreen(); const t = result.t, a = Math.min(1, t / .3);
    ctx.fillStyle = "rgba(0,10,30," + .65 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#F4F8FF"; rr(150, 60, 660, 500, 26); ctx.fill(); ctx.strokeStyle = "#3A86E0"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#0E2A4A"; ctx.font = "900 30px Rubik,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(result.firstLegend ? "👑 ALTIN LEVİATHAN!" : "Av dönüşü", 480, 100);
    ctx.font = "500 16px Rubik,sans-serif"; ctx.fillStyle = "#5A6A7A"; ctx.fillText("En derin: " + result.depth + " m · " + result.fish.length + " balık", 480, 132);
    const n = result.fish.length; result.fish.forEach((f, k) => { const tt = t - .3 - k * .12; if (tt < 0) return; if (!result["c" + k]) { result["c" + k] = 1; sfx.coin(); } const col = k % 6, row = Math.floor(k / 6), x = 220 + col * 104, y = 190 + row * 84; ctx.fillStyle = result.newS.includes(f.T.n) ? "#FFF2C0" : "#E4ECF8"; rr(x - 46, y - 34, 92, 74, 12); ctx.fill(); drawFish(f.T, x, y - 6, 1, clock + k, Math.min(1, 20 / f.T.r)); ctx.fillStyle = "#3A2A1A"; ctx.font = "700 12px Rubik,sans-serif"; ctx.fillText("🪙 " + f.T.v, x, y + 28); if (result.newS.includes(f.T.n)) { ctx.fillStyle = "#E8803A"; ctx.font = "900 10px Rubik,sans-serif"; ctx.fillText("YENİ!", x + 28, y - 26); } });
    if (!n) { ctx.fillStyle = "#7A8A9A"; ctx.font = "600 18px Rubik,sans-serif"; ctx.fillText("Bu sefer balık yok… Dönüşte balıklara doğru git!", 480, 260); }
    if (t > .3 + n * .12) { ctx.fillStyle = "#B07A10"; ctx.font = "900 34px Rubik,sans-serif"; ctx.fillText("+" + result.sum + " 🪙", 480, 455); }
    if (t > .8) { ctx.fillStyle = "#3DAE5A"; rr(B.ok.x, B.ok.y, B.ok.w, B.ok.h, 18); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 22px Rubik,sans-serif"; ctx.fillText("Tamam ✓", 480, B.ok.y + 31); }
  }
  function render() { if (state === "boat") drawBoatScreen(); else if (state === "shop") drawShop(); else if (state === "book") drawBook(); else if (state === "result") drawResult(); else drawDive(); }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__do = {
    get D() { return D; }, get state() { return state; }, get result() { return result; }, save: () => save, SP, UPG, dive, step, update, render,
    botFrames(n) { for (let k = 0; k < n && state === "dive"; k++) { botSteer(); step(DT); } },
    reset() { save = { coins: 0, lv: { line: 0, cap: 0, shield: 0, light: 0, speed: 0 }, seen: {}, best: 0, dives: 0, legend: 0 }; },
    // bot ile ilerleme: kaç dalışta efsaneye ulaşılır?
    campaign(maxDives) { fast = true; const log = []; for (let n = 0; n < (maxDives || 200); n++) { makeDive(); state = "dive"; let g = 0; while (state === "dive" && g++ < 20000) { botSteer(); step(DT); } log.push(result.depth + ":" + result.sum); botBuy(); if (save.legend) break; } fast = false; state = "boat"; return { dives: save.dives, legend: save.legend, coins: save.coins, lv: JSON.stringify(save.lv), seen: Object.keys(save.seen).length, log: log.slice(0, 12).join(" ") + " … " + log.slice(-5).join(" ") }; }
  };
})();
