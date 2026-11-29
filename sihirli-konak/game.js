/* Sihirli Konak — ailece kaçış oyunu */
(function () {
  "use strict";
  const W = 960, H = 600, SH = 520, TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "sihirli-konak";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- kayıt ---------- */
  let sv = { stars: {}, state: {}, intro: false };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.stars) sv = Object.assign(sv, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch (e) {} };

  /* ---------- ses ---------- */
  let ac = null, master = null, muted = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    tap() { tone(660, .06, "triangle", .05); }, pick() { const t = now(); [784, 1047, 1319].forEach((f, i) => tone(f, .12, "triangle", .07, t + i * .06)); },
    no() { tone(200, .14, "square", .05); tone(160, .16, "square", .04, now() + .08); }, click() { tone(1200, .04, "square", .04); noise(.03, .05, 3000, 2); },
    unlock() { noise(.15, .1, 1500, 2); const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, "square", .05, t + .1 + i * .08)); },
    magic() { const t = now(); for (let i = 0; i < 8; i++) tone(800 + i * 140, .25, "sine", .05, t + i * .05); }, tick() { tone(1500, .03, "square", .03); },
    door() { noise(.6, .1, 300, 1); tone(110, .5, "sawtooth", .04, 0, 80); }, water() { noise(1, .08, 2500, .5); }, bloom() { const t = now(); [523, 659, 784, 988, 1175].forEach((f, i) => tone(f, .3, "sine", .06, t + i * .1)); },
    bird(i) { const f = [988, 1175, 1319, 1568][i]; tone(f, .18, "sine", .08, 0, f * 1.3); tone(f * 1.25, .12, "sine", .05, now() + .1); },
    slide() { noise(.08, .06, 1200, 2); }, win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); },
    meow() { tone(700, .35, "triangle", .08, 0, 450); tone(1050, .3, "sine", .03, 0, 700); }
  };
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find((v) => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let bubble = null;
  function say(t) { bubble = { t, time: clock }; if (!canSpeak || muted || !trVoice) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.05; speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- çizim yardımcıları ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, stroke, weight) { ctx.font = (weight || 700) + " " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = "rgba(20,10,30,.8)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  const OL = "#2A1A20";
  function box(x, y, w, h, col, r) { rr(x, y, w, h, r || 4); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); }
  function circ(x, y, r, col, st) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); if (st !== false) { ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); } }
  function wrapText(s, x, y, maxW, size, col, lh) { ctx.font = "600 " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = col; const words = s.split(" "), lines = []; let l = ""; for (const w of words) { const t = l ? l + " " + w : w; if (ctx.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; } if (l) lines.push(l); lines.forEach((ln, i) => ctx.fillText(ln, x, y + (i - (lines.length - 1) / 2) * (lh || size * 1.3))); }

  /* ---------- eşyalar ---------- */
  const ITEMS = {
    kristal: { n: "Kristal", draw: (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#8AE8FF"; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(10, -4); ctx.lineTo(6, 14); ctx.lineTo(-6, 14); ctx.lineTo(-10, -4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#2A7AA8"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.moveTo(-3, -10); ctx.lineTo(1, -4); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill(); ctx.restore(); } },
    buyutec: { n: "Büyüteç", draw: (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = "#6A4A2A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(6, 6); ctx.lineTo(16, 16); ctx.stroke(); circ(-3, -3, 12, "rgba(190,230,255,.8)"); ctx.strokeStyle = "#C8A040"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-3, -3, 12, 0, TAU); ctx.stroke(); ctx.restore(); } },
    anahtar: { n: "Altın anahtar", draw: (x, y, s) => key(x, y, s, "#F2C94C") },
    sulama: { n: "Sulama kabı", draw: (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); box(-12, -8, 22, 20, "#5AA8D8", 5); ctx.strokeStyle = "#3A7AA8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(20, -10); ctx.stroke(); ctx.beginPath(); ctx.arc(-1, -10, 8, Math.PI, 0); ctx.stroke(); ctx.restore(); } },
    bahce: { n: "Bahçe anahtarı", draw: (x, y, s) => key(x, y, s, "#9AD86A") },
    aytasi: { n: "Ay taşı", draw: (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 14); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#B8C8F8"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 13, 0, TAU); ctx.fill(); ctx.strokeStyle = "#6A7AC8"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "rgba(106,122,200,.4)"; ctx.beginPath(); ctx.arc(4, 3, 3, 0, TAU); ctx.arc(-4, 5, 2, 0, TAU); ctx.fill(); ctx.restore(); } }
  };
  function key(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-.6); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-10, 0, 7, 0, TAU); ctx.moveTo(-3, 0); ctx.lineTo(16, 0); ctx.moveTo(10, 0); ctx.lineTo(10, 6); ctx.moveTo(15, 0); ctx.lineTo(15, 5); ctx.stroke(); ctx.restore(); }

  /* ---------- oyun durumu ---------- */
  let S = null, ch = 0, clock = 0, closeup = null, flyers = [], fx = [], done = false;
  const F = () => S.f;
  function give(id, x, y) { if (S.inv.includes(id)) return; S.inv.push(id); flyers.push({ id, x, y, t: clock }); sfx.pick(); say(ITEMS[id].n + " çantaya girdi!"); persist(); }
  function useUp(id) { S.inv = S.inv.filter((i) => i !== id); if (S.sel === id) S.sel = null; persist(); }
  function persist() { sv.state[ch] = { inv: S.inv, f: S.f, hints: S.hints }; save(); }
  function sparkle(x, y, n, col) { for (let i = 0; i < (n || 20); i++) { const a = Math.random() * TAU, s = rnd(40, 200); fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: clock, d: rnd(.5, 1), col: col || pick2(["#FFE680", "#FFFFFF", "#C8A8FF"]) }); } }
  const pick2 = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- yakın plan bulmacalar ---------- */
  const CX = 160, CY = 30, CWD = 640, CHT = 470;
  function closeBtn() { return { x: CX + CWD - 52, y: CY + 10, w: 42, h: 42 }; }
  function frame(title) {
    ctx.fillStyle = "rgba(10,6,20,.65)"; ctx.fillRect(0, 0, W, H);
    rr(CX, CY, CWD, CHT, 20); ctx.fillStyle = "#3A2A4A"; ctx.fill(); ctx.strokeStyle = "#C8A8F0"; ctx.lineWidth = 4; ctx.stroke();
    if (title) txt(title, CX + CWD / 2, CY + 30, 20, "#F2C94C");
    const b = closeBtn(); rr(b.x, b.y, b.w, b.h, 12); ctx.fillStyle = "#E85A6A"; ctx.fill(); txt("✖", b.x + b.w / 2, b.y + b.h / 2 + 1, 20, "#fff");
  }
  function solved(cu, fn, msg) { cu.ok = clock; sfx.unlock(); sparkle(480, 260, 30); if (msg) say(msg); setTimeout(() => { if (closeup === cu) closeup = null; fn(); persist(); }, 1100); }

  // 1. saat
  function clockCU() {
    const cu = { h: 3, m: 6, drag: null, cx: 480, cy: 280, R: 165 };
    const ang = (i) => i / 12 * TAU - Math.PI / 2;
    cu.draw = () => {
      frame("Büyük saat");
      const { cx, cy, R } = cu;
      circ(cx, cy, R + 14, "#8A5A30"); circ(cx, cy, R, "#FFF6E0");
      for (let i = 0; i < 12; i++) { const a = ang(i); txt(String(i === 0 ? 12 : i), cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26), 24, "#3A2A1A"); }
      ctx.lineCap = "round";
      const ha = ang(cu.h + cu.m / 12), ma = ang(cu.m);
      ctx.strokeStyle = "#2A1A10"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 85, cy + Math.sin(ha) * 85); ctx.stroke();
      ctx.strokeStyle = "#C8302A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 135, cy + Math.sin(ma) * 135); ctx.stroke(); ctx.lineCap = "butt";
      circ(cx, cy, 10, "#F2C94C");
      txt("Kısa siyah akrep saati, uzun kırmızı yelkovan dakikayı gösterir. Sürükle!", 480, CY + CHT - 22, 14, "#E0D0FF", "center", 0, 600);
    };
    cu.down = (x, y) => { const d = Math.hypot(x - cu.cx, y - cu.cy); if (d > cu.R + 20) return; cu.drag = d > 105 ? "m" : "h"; cu.move(x, y); };
    cu.move = (x, y) => { if (!cu.drag || cu.ok) return; let a = Math.atan2(y - cu.cy, x - cu.cx) + Math.PI / 2; if (a < 0) a += TAU; const i = Math.round(a / TAU * 12) % 12; if (cu[cu.drag] !== i) { cu[cu.drag] = i; sfx.tick(); } };
    cu.up = () => { if (!cu.drag) return; cu.drag = null; if (cu.h === 7 && cu.m === 0 && !cu.ok) solved(cu, () => { F().clock = true; }, "Saat yediyi gösteriyor! Saatin kapağı açıldı."); };
    return cu;
  }
  function noteCU() { const cu = {}; cu.draw = () => { frame("Masadaki not"); ctx.save(); ctx.translate(480, 270); ctx.rotate(-.04); box(-200, -160, 400, 320, "#FFF6D8", 6); ctx.restore(); txt("Sevgili torunlarım,", 480, 150, 22, "#5A3A2A"); txt("Akşam yemeği saat", 480, 200, 26, "#5A3A2A"); txt("7'de! 🍽", 480, 250, 52, "#C8302A"); txt("Saate dikkat edin.", 480, 310, 20, "#5A3A2A"); txt("— Dede", 560, 360, 20, "#5A3A2A"); }; cu.down = () => {}; return cu; }
  function paintingCU() { const cu = {}; cu.draw = () => { frame("Tablo"); box(250, 110, 460, 300, "#C8A060", 8); box(270, 130, 420, 260, "#FFF0D8", 4); ctx.fillStyle = "#8AC8E8"; ctx.fillRect(272, 132, 416, 150); drawFruit("elma", 340, 290, 2.2); drawFruit("muz", 480, 290, 2.2); drawFruit("uzum", 620, 290, 2.2); txt("Meyve Bahçesi", 480, 370, 22, "#8A5A30"); }; cu.down = () => {}; return cu; }
  function drawFruit(k, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (k === "elma") { circ(-4, 0, 13, "#E8302A"); circ(4, 0, 13, "#E8302A", false); ctx.strokeStyle = "#5A3A1A"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(2, -20); ctx.stroke(); ctx.fillStyle = "#4CAF50"; ctx.beginPath(); ctx.ellipse(8, -18, 6, 3, -.4, 0, TAU); ctx.fill(); }
    else if (k === "muz") { ctx.fillStyle = "#F2D23A"; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(0, 22, 20, -12); ctx.quadraticCurveTo(0, 8, -18, -8); ctx.fill(); ctx.stroke(); }
    else { for (const [a, b] of [[-8, -8], [0, -8], [8, -8], [-4, 0], [4, 0], [0, 8]]) circ(a, b, 6, "#8A4AC8"); ctx.fillStyle = "#4CAF50"; ctx.beginPath(); ctx.ellipse(4, -16, 6, 3, .3, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  const COLS = [["#E8302A", "kırmızı"], ["#F28A2A", "turuncu"], ["#F2D23A", "sarı"], ["#4CAF50", "yeşil"], ["#3C82D8", "mavi"], ["#8A4AC8", "mor"]];
  function drawerCU() {
    const cu = { v: [3, 4, 1] };
    cu.draw = () => { frame("Çekmece kilidi"); box(300, 150, 360, 240, "#8A5A30", 14); cu.v.forEach((c, i) => { const x = 360 + i * 120; box(x - 40, 190, 80, 130, "#5A3A1E", 10); circ(x, 255, 34, COLS[c][0]); rr(x - 26, 330, 52, 36, 10); ctx.fillStyle = "#F2C94C"; ctx.fill(); txt("▲", x, 349, 20, "#3A2400"); }); txt("Her renge dokun ya da ▲ ile değiştir.", 480, CY + CHT - 22, 14, "#E0D0FF", "center", 0, 600); };
    cu.down = (x, y) => { if (cu.ok) return; for (let i = 0; i < 3; i++) { const bx = 360 + i * 120; if (Math.abs(x - bx) < 42 && y > 200 && y < 370) { cu.v[i] = (cu.v[i] + 1) % 6; sfx.click(); } } if (cu.v[0] === 0 && cu.v[1] === 2 && cu.v[2] === 5) solved(cu, () => { F().drawer = true; }, "Kilit açıldı! Çekmecede bir büyüteç var."); };
    return cu;
  }
  function rugCU() { const cu = {}; cu.draw = () => { frame("Halı (büyüteçle)"); box(220, 100, 520, 340, "#A8302A", 16); ctx.strokeStyle = "#F2C94C"; ctx.lineWidth = 4; rr(240, 120, 480, 300, 12); ctx.stroke(); for (let i = 0; i < 9; i++) { const x = 300 + (i % 3) * 180, y = 170 + Math.floor(i / 3) * 100; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; circ(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 9, "#F2A0B8", false); } circ(x, y, 10, "#F2C94C", false); } const nums = [[300, 270, "4"], [480, 170, "2"], [660, 370, "8"]]; nums.forEach(([x, y, n], i) => { circ(x, y, 26, "#FFF6E0"); txt(n, x, y + 2, 34, "#2A1A10"); txt((i + 1) + ".", x - 34, y - 26, 14, "#FFE680"); }); txt("Minik sayılar: 1. sırada 4, 2. sırada 2, 3. sırada 8!", 480, CY + CHT - 22, 15, "#FFE680"); }; cu.down = () => {}; return cu; }
  function safeCU() {
    const cu = { code: "", shake: 0 };
    const keyPos = (k) => { const i = k === 0 ? 10 : k - 1; return { x: 400 + (i % 3) * 80, y: 170 + Math.floor(i / 3) * 70 }; };
    cu.draw = () => {
      frame("Kasa");
      box(300, 70, 360, 400, "#5A5A6A", 18);
      const sx = cu.shake > clock ? (Math.random() - .5) * 10 : 0;
      box(360 + sx, 100, 240, 50, "#1A2A1A", 8); txt(cu.code.padEnd(3, "_").split("").join(" "), 480 + sx, 126, 30, "#7CF07A");
      for (let k = 0; k <= 9; k++) { const p = keyPos(k); box(p.x - 32, p.y - 26, 64, 52, "#D8D8E0", 10); txt(String(k), p.x, p.y + 1, 26, "#2A2A3A"); }
      const c = { x: 400, y: 380 }; box(c.x - 32, c.y - 26, 64, 52, "#E8A0A0", 10); txt("Sil", c.x, c.y, 18, "#5A1A1A");
    };
    cu.down = (x, y) => {
      if (cu.ok) return;
      if (Math.abs(x - 400) < 32 && Math.abs(y - 380) < 26) { cu.code = ""; sfx.click(); return; }
      for (let k = 0; k <= 9; k++) { const p = keyPos(k); if (Math.abs(x - p.x) < 32 && Math.abs(y - p.y) < 26) { cu.code += k; sfx.click(); if (cu.code.length === 3) { if (cu.code === "428") solved(cu, () => { F().safe = true; }, "Kasa açıldı! İçinde altın bir anahtar var."); else { cu.shake = clock + .4; sfx.no(); setTimeout(() => { cu.code = ""; }, 450); } } } }
    };
    return cu;
  }
  // 2. sera
  const TOOLS = [{ k: "kurek", n: "Kürek", sx: 300, sy: 170 }, { k: "makas", n: "Makas", sx: 420, sy: 170 }, { k: "tirmik", n: "Tırmık", sx: 540, sy: 170 }, { k: "cekic", n: "Çekiç", sx: 660, sy: 170 }];
  function toolDraw(k, x, y, s, shadow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const wood = shadow ? "rgba(20,20,30,.55)" : "#A8703A", metal = shadow ? "rgba(20,20,30,.55)" : "#B8C0D0";
    ctx.lineCap = "round";
    if (k === "kurek") { ctx.strokeStyle = wood; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, 20); ctx.stroke(); ctx.fillStyle = metal; ctx.beginPath(); ctx.moveTo(-18, 18); ctx.lineTo(18, 18); ctx.lineTo(12, 50); ctx.quadraticCurveTo(0, 60, -12, 50); ctx.closePath(); ctx.fill(); }
    else if (k === "makas") { ctx.strokeStyle = metal; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(12, -45); ctx.moveTo(6, 10); ctx.lineTo(-12, -45); ctx.stroke(); ctx.strokeStyle = shadow ? metal : "#E8463F"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-12, 25, 12, 0, TAU); ctx.moveTo(24, 25); ctx.arc(12, 25, 12, 0, TAU); ctx.stroke(); }
    else if (k === "tirmik") { ctx.strokeStyle = wood; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(0, -30); ctx.stroke(); ctx.strokeStyle = metal; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-24, -30); ctx.lineTo(24, -30); for (let i = -2; i <= 2; i++) { ctx.moveTo(i * 12, -30); ctx.lineTo(i * 12, -50); } ctx.stroke(); }
    else { ctx.strokeStyle = wood; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(0, -25); ctx.stroke(); ctx.fillStyle = metal; rr(-28, -45, 56, 22, 5); ctx.fill(); }
    ctx.lineCap = "butt"; ctx.restore();
  }
  function toolsCU() {
    const cu = { pos: TOOLS.map((t, i) => ({ k: t.k, x: [660, 300, 540, 420][i], y: 400, placed: false })), drag: null };
    cu.draw = () => {
      frame("Alet panosu"); box(240, 80, 480, 200, "#C8A070", 10);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = "rgba(90,60,30,.35)"; ctx.beginPath(); ctx.arc(260 + (i % 10) * 48, 100 + Math.floor(i / 10) * 48, 3, 0, TAU); ctx.fill(); }
      for (const t of TOOLS) toolDraw(t.k, t.sx, t.sy, 1, true);
      box(240, 330, 480, 140, "#6A4A3A", 10);
      for (const p of cu.pos) toolDraw(p.k, p.x, p.y, cu.drag === p ? 1.1 : 1, false);
      txt("Her aleti kendi gölgesine sürükle.", 480, 312, 15, "#E0D0FF", "center", 0, 600);
    };
    cu.down = (x, y) => { if (cu.ok) return; for (const p of cu.pos.slice().reverse()) if (!p.placed && Math.abs(x - p.x) < 40 && Math.abs(y - p.y) < 60) { cu.drag = p; p.ox = x - p.x; p.oy = y - p.y; sfx.tap(); return; } };
    cu.move = (x, y) => { if (cu.drag) { cu.drag.x = x - cu.drag.ox; cu.drag.y = y - cu.drag.oy; } };
    cu.up = () => { const p = cu.drag; if (!p) return; cu.drag = null; const t = TOOLS.find((q) => q.k === p.k); if (Math.hypot(p.x - t.sx, p.y - t.sy) < 50) { p.x = t.sx; p.y = t.sy; p.placed = true; sfx.click(); say(t.n + "!"); if (cu.pos.every((q) => q.placed)) solved(cu, () => { F().tools = true; }, "Bütün aletler yerinde! Panonun altındaki dolap açıldı."); } else { sfx.no(); p.y = 400; p.x = clamp(p.x, 280, 680); } };
    return cu;
  }
  const SEED = ["#E8302A", "#F2D23A", "#3C82D8"], SEEDN = ["kırmızı", "sarı", "mavi"];
  const PATTERN = [0, 1, 0, 2, 1, 2, 0, 1, 0];
  function seedCU() { const cu = {}; cu.draw = () => { frame("Tohum paketi"); box(330, 80, 300, 380, "#F8E8C8", 14); txt("Sihirli Çiçek Tohumu", 480, 115, 20, "#5A3A2A"); for (let i = 0; i < 9; i++) { const x = 400 + (i % 3) * 80, y = 190 + Math.floor(i / 3) * 80; box(x - 34, y - 34, 68, 68, "#8A6A4A", 8); flower(x, y, PATTERN[i], 1.3); } txt("Böyle ekersen açarlar!", 480, 430, 17, "#5A3A2A"); }; cu.down = () => {}; return cu; }
  function flower(x, y, c, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circ(Math.cos(a) * 9, Math.sin(a) * 9, 8, SEED[c], false); } circ(0, 0, 6, "#FFF0A0", false); ctx.restore(); }
  function birdCU() {
    const cu = { seq: [], inp: [], play: -1, pt: 0, lit: -1, litT: 0, round: 0 };
    const BC = ["#E8302A", "#F2D23A", "#4CAF50", "#3C82D8"];
    if (!S.f.birdSeq) { S.f.birdSeq = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4)); }
    cu.seq = S.f.birdSeq;
    const bp = (i) => ({ x: 300 + i * 120, y: 270 });
    const startPlay = () => { cu.inp = []; cu.play = 0; cu.pt = clock + .5; };
    cu.draw = () => {
      frame("Kuş evi");
      if (cu.play >= 0 && clock >= cu.pt) { if (cu.play < cu.seq.length) { const b = cu.seq[cu.play]; cu.lit = b; cu.litT = clock + .45; sfx.bird(b); cu.play++; cu.pt = clock + .7; } else cu.play = -1; }
      box(260, 140, 440, 40, "#8A5A30", 8);
      for (let i = 0; i < 4; i++) { const p = bp(i), on = cu.lit === i && clock < cu.litT, k = on ? 1.25 : 1; ctx.save(); ctx.translate(p.x, p.y - (on ? 12 : 0)); ctx.scale(k, k); bird(0, 0, BC[i], on); ctx.restore(); }
      box(400, 380, 160, 52, cu.play >= 0 ? "#8A7AA8" : "#F2C94C", 14); txt(cu.play >= 0 ? "Dinle…" : "▶ Şarkıyı dinle", 480, 406, 18, "#2A1A3A");
      txt("Kuşların şarkısını dinle, sonra aynı sırayla kuşlara dokun. (" + cu.inp.length + "/" + cu.seq.length + ")", 480, 350, 14, "#E0D0FF", "center", 0, 600);
    };
    cu.down = (x, y) => {
      if (cu.ok) return;
      if (Math.abs(x - 480) < 80 && Math.abs(y - 406) < 26 && cu.play < 0) { startPlay(); return; }
      if (cu.play >= 0) return;
      for (let i = 0; i < 4; i++) { const p = bp(i); if (Math.hypot(x - p.x, y - p.y) < 50) { cu.lit = i; cu.litT = clock + .3; sfx.bird(i); cu.inp.push(i); const k = cu.inp.length - 1; if (cu.inp[k] !== cu.seq[k]) { sfx.no(); say("Olmadı, şarkıyı bir daha dinleyelim."); cu.inp = []; } else if (cu.inp.length === cu.seq.length) solved(cu, () => { F().birds = true; }, "Kuşlar çok sevindi! Biri sana bir anahtar getirdi."); } }
    };
    setTimeout(startPlay, 400);
    return cu;
  }
  function bird(x, y, col, open) { circ(x, y, 26, col); circ(x + 16, y - 16, 14, col); ctx.fillStyle = "#F2A23A"; ctx.beginPath(); ctx.moveTo(x + 28, y - 18); ctx.lineTo(x + (open ? 46 : 42), y - 14); ctx.lineTo(x + 28, y - 10); ctx.fill(); if (open) { ctx.beginPath(); ctx.moveTo(x + 28, y - 10); ctx.lineTo(x + 42, y - 4); ctx.lineTo(x + 28, y - 6); ctx.fill(); } circ(x + 20, y - 19, 3, "#1A1010", false); ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(x - 6, y + 2, 14, 9, -.4, 0, TAU); ctx.fill(); }
  // 3. gözlemevi
  const STARS = [[250, 140], [320, 170], [390, 160], [450, 200], [470, 280], [560, 300], [580, 220], [300, 330], [380, 400], [520, 120], [640, 150], [660, 380], [700, 260], [250, 260], [600, 420]];
  const DIPPER = [0, 1, 2, 3, 4, 5, 6];
  function bookCU() { const cu = {}; cu.draw = () => { frame("Yıldız kitabı"); box(260, 80, 440, 360, "#F4E8C8", 10); ctx.strokeStyle = "#C8A870"; ctx.beginPath(); ctx.moveTo(480, 84); ctx.lineTo(480, 436); ctx.stroke(); txt("Büyük Kepçe", 370, 120, 20, "#5A3A2A"); const pts = DIPPER.map((i) => [300 + (STARS[i][0] - 250) * .32, 170 + (STARS[i][1] - 120) * .55]); ctx.strokeStyle = "#3A5AA8"; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); pts.forEach((p) => star(p[0], p[1], 7, "#F2C94C")); wrapText("Kepçenin sapından başla, yedi yıldızı sırayla birleştir.", 590, 250, 180, 16, "#5A3A2A", 22); }; cu.down = () => {}; return cu; }
  function star(x, y, r, col) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function scopeCU() {
    const cu = { path: [] };
    cu.draw = () => {
      frame("Teleskop");
      ctx.save(); ctx.beginPath(); ctx.arc(480, 270, 215, 0, TAU); ctx.clip(); ctx.fillStyle = "#0E1438"; ctx.fillRect(250, 50, 460, 440);
      ctx.fillStyle = "rgba(255,255,255,.4)"; for (let i = 0; i < 70; i++) ctx.fillRect(270 + (i * 97) % 420, 60 + (i * 53) % 420, 1.5, 1.5);
      ctx.strokeStyle = "#8AC8FF"; ctx.lineWidth = 3; ctx.beginPath(); cu.path.forEach((k, i) => { const s = STARS[k]; i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.stroke();
      STARS.forEach((s, i) => { const on = cu.path.includes(i); star(s[0], s[1], on ? 13 : 10, on ? "#FFE680" : "#FFFFFF"); });
      ctx.restore();
      ctx.strokeStyle = "#5A4A6A"; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(480, 270, 215, 0, TAU); ctx.stroke();
      box(700, 420, 90, 40, "#E8A0A0", 10); txt("Sil", 745, 440, 16, "#5A1A1A");
    };
    cu.down = (x, y) => {
      if (cu.ok) return;
      if (Math.abs(x - 745) < 45 && Math.abs(y - 440) < 20) { cu.path = []; sfx.click(); return; }
      STARS.forEach((s, i) => { if (Math.hypot(x - s[0], y - s[1]) < 22 && cu.path[cu.path.length - 1] !== i) { if (cu.path.includes(i)) return; cu.path.push(i); sfx.tick(); tone(600 + cu.path.length * 80, .15, "sine", .06); } });
      const p = cu.path, d = DIPPER;
      if (p.length === 7) { const ok = p.every((k, i) => k === d[i]) || p.every((k, i) => k === d[6 - i]); if (ok) solved(cu, () => { F().stars = true; }, "Büyük Kepçe parladı! Teleskobun ucundan bir ay taşı düştü."); else { sfx.no(); say("Bu şekil kitaptakine benzemiyor. Tekrar deneyelim."); setTimeout(() => { cu.path = []; }, 600); } }
    };
    return cu;
  }
  // aynalar: 6x4 ızgara
  const MG = { x0: 270, y0: 120, cs: 70, cols: 6, rows: 4, src: [0, 1], dst: [5, 3], mirrors: [[2, 1], [2, 3], [4, 1]] };
  function mirrorsCU() {
    const cu = { m: [0, 0, 0] }; // 0: "/", 1: "\"
    const trace = () => { let c = MG.src[0], r = MG.src[1], dx = 1, dy = 0; const pts = [[c, r]]; for (let k = 0; k < 40; k++) { c += dx; r += dy; if (c < 0 || r < 0 || c >= MG.cols || r >= MG.rows) break; pts.push([c, r]); if (c === MG.dst[0] && r === MG.dst[1]) return { pts, hit: true }; const mi = MG.mirrors.findIndex((q) => q[0] === c && q[1] === r); if (mi >= 0) { if (cu.m[mi] === 0) { [dx, dy] = [-dy, -dx]; } else { [dx, dy] = [dy, dx]; } } } return { pts, hit: false }; };
    const cpos = (c, r) => [MG.x0 + c * MG.cs + MG.cs / 2, MG.y0 + r * MG.cs + MG.cs / 2];
    cu.draw = () => {
      frame("Işık aynaları");
      for (let r = 0; r < MG.rows; r++) for (let c = 0; c < MG.cols; c++) { box(MG.x0 + c * MG.cs + 2, MG.y0 + r * MG.cs + 2, MG.cs - 4, MG.cs - 4, (c + r) % 2 ? "#4A3A5A" : "#54445E", 6); }
      const t = trace();
      ctx.strokeStyle = "rgba(255,240,150,.9)"; ctx.lineWidth = 8; ctx.beginPath(); const s0 = cpos(MG.src[0], MG.src[1]); ctx.moveTo(s0[0] - 40, s0[1]); t.pts.forEach(([c, r]) => { const p = cpos(c, r); ctx.lineTo(p[0], p[1]); }); ctx.stroke();
      ctx.fillStyle = "#F2C94C"; ctx.beginPath(); ctx.arc(s0[0] - 44, s0[1], 14, 0, TAU); ctx.fill(); txt("☀", s0[0] - 44, s0[1] + 1, 18, "#8A5A10");
      const d = cpos(MG.dst[0], MG.dst[1]); ctx.save(); ctx.translate(d[0], d[1]); ctx.scale(1.4, 1.4); ITEMS.kristal.draw(0, 0, 1); ctx.restore(); if (t.hit) { ctx.fillStyle = "rgba(150,230,255,.4)"; ctx.beginPath(); ctx.arc(d[0], d[1], 34 + Math.sin(clock * 8) * 4, 0, TAU); ctx.fill(); }
      MG.mirrors.forEach(([c, r], i) => { const p = cpos(c, r); ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(cu.m[i] === 0 ? -Math.PI / 4 : Math.PI / 4); box(-30, -6, 60, 12, "#C8E0F8", 4); ctx.restore(); circ(p[0], p[1], 5, "#F2C94C"); });
      txt("Aynalara dokunup çevir, ışığı kristale ulaştır.", 480, CY + CHT - 22, 15, "#E0D0FF", "center", 0, 600);
      if (t.hit && !cu.ok) solved(cu, () => { F().beam = true; }, "Işık kristale ulaştı! Sandığın kilidi parladı.");
    };
    cu.down = (x, y) => { if (cu.ok) return; MG.mirrors.forEach(([c, r], i) => { const p = cpos(c, r); if (Math.abs(x - p[0]) < 34 && Math.abs(y - p[1]) < 34) { cu.m[i] ^= 1; sfx.click(); } }); };
    return cu;
  }
  // kayan resim
  let catImg = null;
  function makeCat() {
    const c = document.createElement("canvas"); c.width = c.height = 300; const g = c.getContext("2d"), o = ctx;
    ctxSwap(g); const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, "#C8A8F0"); gr.addColorStop(1, "#8A6AC8"); g.fillStyle = gr; g.fillRect(0, 0, 300, 300);
    for (let i = 0; i < 20; i++) { g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect((i * 67) % 300, (i * 41) % 120, 3, 3); }
    catDraw(150, 190, 2.4); ctxSwap(o); return c;
  }
  let ctxReal = ctx; function ctxSwap(g) { ctxReal = g; }
  function catDraw(x, y, s) {
    const g = ctxReal; g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = "#FFFFFF"; g.strokeStyle = OL; g.lineWidth = 2;
    g.beginPath(); g.ellipse(0, 22, 34, 26, 0, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(26, 30); g.quadraticCurveTo(52, 20, 44, -6); g.lineWidth = 7; g.strokeStyle = "#FFFFFF"; g.stroke(); g.lineWidth = 2; g.strokeStyle = OL;
    g.beginPath(); g.arc(0, -18, 26, 0, TAU); g.fill(); g.stroke();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 24, -26); g.lineTo(sd * 20, -50); g.lineTo(sd * 6, -38); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#FFC0D0"; g.beginPath(); g.moveTo(sd * 20, -30); g.lineTo(sd * 18, -44); g.lineTo(sd * 10, -36); g.fill(); g.fillStyle = "#FFFFFF"; }
    g.fillStyle = "#4A8AE8"; g.beginPath(); g.arc(-10, -20, 5, 0, TAU); g.arc(10, -20, 5, 0, TAU); g.fill(); g.fillStyle = "#1A1A1A"; g.beginPath(); g.arc(-10, -20, 2.5, 0, TAU); g.arc(10, -20, 2.5, 0, TAU); g.fill();
    g.fillStyle = "#FF8AA8"; g.beginPath(); g.moveTo(-3, -11); g.lineTo(3, -11); g.lineTo(0, -8); g.fill();
    g.strokeStyle = "#5A3A2A"; g.lineWidth = 1.5; g.beginPath(); g.arc(-3, -6, 3, 0, Math.PI * .9); g.moveTo(6, -6); g.arc(3, -6, 3, 0, Math.PI * .9); g.stroke();
    g.fillStyle = "#E85A7A"; g.fillRect(-14, 2, 28, 6); g.fillStyle = "#F2C94C"; g.beginPath(); g.arc(0, 10, 5, 0, TAU); g.fill();
    g.restore();
  }
  function slideCU() {
    if (!catImg) catImg = makeCat();
    const cu = { t: [0, 1, 2, 3, 4, 5, 6, 7, 8], moves: 0 };
    if (S.f.slide) cu.t = S.f.slide.slice(); else { let e = 8; for (let k = 0; k < 60; k++) { const opts = [e - 3, e + 3, e % 3 ? e - 1 : -1, e % 3 < 2 ? e + 1 : -1].filter((v) => v >= 0 && v < 9); const n = opts[Math.floor(Math.random() * opts.length)]; [cu.t[e], cu.t[n]] = [cu.t[n], cu.t[e]]; e = n; } S.f.slide = cu.t.slice(); }
    const X0 = 330, Y0 = 85, TS = 100;
    cu.draw = () => {
      frame("Sandığın kapağı");
      box(X0 - 12, Y0 - 12, TS * 3 + 24, TS * 3 + 24, "#6A4A2A", 12);
      cu.t.forEach((v, i) => { if (v === 8 && !cu.ok) return; const sx = (v % 3) * 100, sy = Math.floor(v / 3) * 100, x = X0 + (i % 3) * TS, y = Y0 + Math.floor(i / 3) * TS; ctx.drawImage(catImg, sx, sy, 100, 100, x + 2, y + 2, TS - 4, TS - 4); ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, TS - 4, TS - 4); });
      txt("Parçaları boşluğa kaydır, resmi tamamla. Hamle: " + cu.moves, 480, CY + CHT - 22, 15, "#E0D0FF", "center", 0, 600);
      box(CX + 20, CY + CHT - 60, 110, 40, "#5A4A6A", 10); txt("Karıştır", CX + 75, CY + CHT - 40, 15, "#fff");
    };
    cu.down = (x, y) => {
      if (cu.ok) return;
      if (x > CX + 20 && x < CX + 130 && y > CY + CHT - 60 && y < CY + CHT - 20) { delete S.f.slide; const n = slideCU(); closeup = n; return; }
      const c = Math.floor((x - X0) / TS), r = Math.floor((y - Y0) / TS); if (c < 0 || r < 0 || c > 2 || r > 2) return;
      const i = r * 3 + c, e = cu.t.indexOf(8), ec = e % 3, er = Math.floor(e / 3);
      if (Math.abs(ec - c) + Math.abs(er - r) === 1) { [cu.t[i], cu.t[e]] = [cu.t[e], cu.t[i]]; cu.moves++; sfx.slide(); S.f.slide = cu.t.slice(); if (cu.t.every((v, k) => v === k)) solved(cu, () => { F().chest = true; finishChapter(); }, "Resim tamam! Sandık açılıyor…"); }
    };
    return cu;
  }

  /* ---------- bölümler ---------- */
  const CHAPTERS = [
    {
      n: "Kütüphane", col: "#8A3A3A", intro: "Dedemin sihirli konağındayız. Kedimiz Pamuk kaybolmuş! Dede her odaya bulmaca bırakmış. Önce kütüphaneden çıkalım.",
      spots: () => [
        { n: "Büyük saat", x: 70, y: 120, w: 110, h: 360, tap: () => { if (!F().clock) { closeup = clockCU(); } else if (!S.inv.includes("kristal") && !F().kristalUsed) { give("kristal", 125, 330); F().kristalTaken = true; } else say("Saat doğru zamanı gösteriyor."); } },
        { n: "Not", x: 420, y: 330, w: 70, h: 40, tap: () => { closeup = noteCU(); say("Akşam yemeği saat 7'de! Saate dikkat edin."); } },
        { n: "Tablo", x: 380, y: 90, w: 190, h: 140, tap: () => { closeup = paintingCU(); say("Bir meyve tablosu: elma, muz ve üzüm."); } },
        { n: "Çekmece", x: 400, y: 380, w: 150, h: 45, tap: () => { if (!F().drawer) closeup = drawerCU(); else if (!S.inv.includes("buyutec") && !F().rug) give("buyutec", 475, 400); else say("Çekmece boş."); } },
        { n: "Lamba", x: 620, y: 230, w: 60, h: 250, tap: () => say(F().lamp ? "Lamba parlıyor!" : "Lambanın içinde boş bir yuva var. Ampulü yok."), use: (it) => { if (it === "kristal") { F().lamp = true; F().kristalUsed = true; useUp("kristal"); sfx.magic(); sparkle(650, 260); say("Kristal lambada parladı! Köşe aydınlandı."); return true; } } },
        { n: "Halı", x: 690, y: 470, w: 240, h: 50, tap: () => say(!F().lamp ? "Bu köşe çok karanlık, hiçbir şey göremiyorum." : "Halıda minicik desenler var. Çok küçükler, göremiyorum."), use: (it) => { if (it === "buyutec") { if (!F().lamp) { say("Çok karanlık! Önce burayı aydınlatmalıyız."); return true; } F().rug = true; closeup = rugCU(); say("Büyüteçle bakınca minik sayılar görünüyor: dört, iki, sekiz."); return true; } } },
        { n: "Kasa", x: 760, y: 280, w: 140, h: 130, tap: () => { if (!F().safe) closeup = safeCU(); else if (!S.inv.includes("anahtar") && !F().doorOpen) give("anahtar", 830, 340); else say("Kasa boş."); } },
        { n: "Kapı", x: 250, y: 140, w: 110, h: 340, tap: () => say("Kapı kilitli. Bir anahtar lazım."), use: (it) => { if (it === "anahtar") { F().doorOpen = true; useUp("anahtar"); sfx.door(); finishChapter(); return true; } } }
      ],
      steps: [
        [() => F().clock, "Saat durmuş. Masadaki nota bak!", "Saati 7:00 yap: kısa akrep 7'yi, uzun kırmızı yelkovan 12'yi göstersin."],
        [() => F().kristalTaken, "Saatin içinde bir şey parlıyor.", "Saate tekrar dokun, kristali al."],
        [() => F().lamp, "Kristal bir lambaya uyabilir.", "Çantadan kristali seç, sonra lambaya dokun."],
        [() => F().drawer, "Masanın çekmecesinde renkli bir kilit var. Duvardaki tabloya bak.", "Kilit renkleri soldan sağa: kırmızı (elma), sarı (muz), mor (üzüm)."],
        [() => F().rug, "Aydınlanan köşedeki halıda minik bir şey var.", "Büyüteci seç, sonra halıya dokun."],
        [() => F().safe, "Halıdaki sayılar kasanın şifresi olabilir.", "Kasaya 4, 2, 8 yaz."],
        [() => F().doorOpen, "Kapı kilitli ama artık bir anahtarın var!", "Altın anahtarı seç, sonra kapıya dokun."]
      ],
      draw: drawLibrary
    },
    {
      n: "Sera", col: "#3A7A3A", intro: "Kütüphaneden çıktık ve dedemin serasına geldik. Pamuk'un ayak izleri bahçe kapısına gidiyor ama kapı kilitli.",
      spots: () => [
        { n: "Alet panosu", x: 60, y: 110, w: 240, h: 200, tap: () => { if (!F().tools) closeup = toolsCU(); else if (!S.inv.includes("sulama") && !F().watered) give("sulama", 180, 360); else say("Bütün aletler yerinde."); } },
        { n: "Tohum paketi", x: 380, y: 300, w: 70, h: 60, tap: () => { closeup = seedCU(); say("Tohum paketinde çiçeklerin nasıl ekileceği çizilmiş."); } },
        { n: "Çiçek tarhı", x: 330, y: 400, w: 300, h: 110, tap: (x, y) => { if (F().bloom) { say("Çiçekler rengârenk açtı!"); return; } const c = Math.floor((x - 345) / 90), r = Math.floor((y - 408) / 32); if (c < 0 || c > 2 || r < 0 || r > 2) return; const i = r * 3 + c; F().bed = F().bed || [-1, -1, -1, -1, -1, -1, -1, -1, -1]; F().bed[i] = (F().bed[i] + 2) % 4 - 1; sfx.click(); if (F().bed[i] >= 0) say(SEEDN[F().bed[i]] + " tohum"); persist(); }, use: (it) => { if (it === "sulama") { sfx.water(); const b = F().bed || []; if (PATTERN.every((v, i) => b[i] === v)) { F().bloom = true; F().watered = true; useUp("sulama"); sfx.bloom(); sparkle(480, 450, 40, "#FF8AA8"); say("Çiçekler açtı! Kuşlar bahçeye geldi."); } else say("Sulandı ama hiçbir şey olmadı. Tohumlar paketteki gibi mi?"); return true; } } },
        { n: "Kuş evi", x: 700, y: 140, w: 120, h: 170, tap: () => { if (!F().bloom) say("Kuş evi boş. Kuşlar çiçekleri sever."); else if (!F().birds) closeup = birdCU(); else if (!S.inv.includes("bahce") && !F().gate) give("bahce", 760, 330); else say("Kuşlar mutlu mutlu ötüyor."); } },
        { n: "Bahçe kapısı", x: 850, y: 170, w: 100, h: 330, tap: () => say("Bahçe kapısı kilitli."), use: (it) => { if (it === "bahce") { F().gate = true; useUp("bahce"); sfx.door(); finishChapter(); return true; } } }
      ],
      steps: [
        [() => F().tools, "Duvardaki alet panosu dağınık.", "Her aleti kendi gölgesine sürükle."],
        [() => S.inv.includes("sulama") || F().watered, "Panonun altında bir şey var.", "Alet panosuna tekrar dokun, sulama kabını al."],
        [() => F().bloom, "Tohum paketine bak, sonra çiçek tarhına aynısını ek.", "Tarhtaki karelere dokunup renk seç (kırmızı-sarı-kırmızı / mavi-sarı-mavi / kırmızı-sarı-kırmızı), sonra sulama kabını seçip tarha dokun."],
        [() => F().birds, "Kuşlar geldi! Kuş evine dokun.", "Şarkıyı dinle ve kuşlara aynı sırayla dokun. Unutursan tekrar dinleyebilirsin."],
        [() => F().gate, "Kuşların getirdiği anahtar kapıyı açar.", "Kuş evinden anahtarı al, seç ve bahçe kapısına dokun."]
      ],
      draw: drawGreenhouse
    },
    {
      n: "Gözlemevi", col: "#2A3A7A", intro: "Kapı bizi dedemin çatıdaki gözlemevine çıkardı. Bir miyav sesi geliyor… Pamuk kilitli sandığın içinde olmalı!",
      spots: () => [
        { n: "Yıldız kitabı", x: 340, y: 300, w: 90, h: 90, tap: () => { closeup = bookCU(); say("Kitapta Büyük Kepçe takımyıldızı çizilmiş."); } },
        { n: "Teleskop", x: 120, y: 150, w: 200, h: 330, tap: () => { if (!F().stars) closeup = scopeCU(); else if (!S.inv.includes("aytasi") && !F().stone) give("aytasi", 220, 300); else say("Yıldızlar çok güzel."); } },
        { n: "Kaide", x: 470, y: 320, w: 100, h: 170, tap: () => say(F().stone ? "Ay taşı kaidede parlıyor." : "Kaidenin üstünde yuvarlak bir boşluk var."), use: (it) => { if (it === "aytasi") { F().stone = true; useUp("aytasi"); sfx.magic(); sparkle(520, 320); say("Ay taşı yerine oturdu! Duvardaki aynalar çalıştı."); return true; } } },
        { n: "Aynalar", x: 600, y: 100, w: 200, h: 170, tap: () => { if (!F().stone) say("Garip aynalar. Henüz ışık yok."); else if (!F().beam) closeup = mirrorsCU(); else say("Işık kristalde parlıyor."); } },
        { n: "Sandık", x: 620, y: 360, w: 220, h: 130, tap: () => { if (!F().beam) say("Sandığın kilidi sihirli ışıkla açılıyor gibi."); else if (!F().chest) closeup = slideCU(); } }
      ],
      steps: [
        [() => F().stars, "Kitapta bir takımyıldız var. Teleskopla gökyüzüne bak.", "Teleskopta kepçenin sapının ucundaki yıldızdan başla, yedi yıldıza sırayla dokun."],
        [() => S.inv.includes("aytasi") || F().stone, "Teleskobun yanında bir şey parlıyor.", "Teleskoba tekrar dokun, ay taşını al."],
        [() => F().stone, "Ortadaki kaidede yuvarlak bir boşluk var.", "Ay taşını seç, sonra kaideye dokun."],
        [() => F().beam, "Duvardaki aynalara bak.", "Aynalara dokunarak eğimlerini değiştir; ışık kristale gitsin."],
        [() => F().chest, "Sandığın kapağında karışık bir resim var.", "Boşluğun yanındaki parçalara dokunarak kaydır, kedinin resmini tamamla."]
      ],
      draw: drawObservatory
    }
  ];

  /* ---------- sahneler ---------- */
  function room(wall, wall2, floor) {
    ctx.fillStyle = wall; ctx.fillRect(0, 0, W, SH);
    ctx.fillStyle = wall2; for (let x = 0; x < W; x += 48) ctx.fillRect(x, 0, 18, 380);
    ctx.fillStyle = floor; ctx.fillRect(0, 380, W, SH - 380);
    ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2; for (let y = 400; y < SH; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = "rgba(60,30,20,.5)"; ctx.fillRect(0, 372, W, 10);
  }
  function drawLibrary() {
    room("#7A2E2E", "#6A2626", "#8A5A36");
    // kitaplıklar
    for (const bx of [0, 590]) { box(bx === 0 ? 190 : 870, 40, 80, 340, "#5A3A1E"); for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) { const x = (bx === 0 ? 194 : 874) + k * 15, y = 50 + r * 66; ctx.fillStyle = ["#C84A3A", "#3A6AB8", "#4A9A4A", "#E8B830", "#8A4AC8"][(r + k) % 5]; ctx.fillRect(x, y + 8, 12, 50); } }
    // kapı
    const dOpen = F().doorOpen;
    box(250, 140, 110, 340, dOpen ? "#2A1A10" : "#6A3A1A", 6); if (!dOpen) { box(262, 160, 86, 130, "#7A4A2A", 4); box(262, 310, 86, 150, "#7A4A2A", 4); circ(342, 330, 7, "#F2C94C"); ctx.fillStyle = "#1A1010"; ctx.fillRect(339, 342, 6, 12); }
    // büyük saat
    box(70, 120, 110, 360, "#6A4020", 10); circ(125, 190, 42, "#FFF6E0");
    const ch = F().clock ? 7 : 3, cm = F().clock ? 0 : 6;
    ctx.strokeStyle = "#2A1A10"; ctx.lineWidth = 5; ctx.lineCap = "round"; let a = (ch + cm / 12) / 12 * TAU - Math.PI / 2; ctx.beginPath(); ctx.moveTo(125, 190); ctx.lineTo(125 + Math.cos(a) * 22, 190 + Math.sin(a) * 22); ctx.stroke(); a = cm / 12 * TAU - Math.PI / 2; ctx.strokeStyle = "#C8302A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(125, 190); ctx.lineTo(125 + Math.cos(a) * 34, 190 + Math.sin(a) * 34); ctx.stroke(); ctx.lineCap = "butt";
    box(92, 250, 66, 200, F().clock ? "#2A1A10" : "#8A5A30", 6);
    if (F().clock) { if (!F().kristalTaken) { ITEMS.kristal.draw(125, 330, 1.3); ctx.fillStyle = "rgba(150,230,255," + (.3 + .2 * Math.sin(clock * 4)) + ")"; ctx.beginPath(); ctx.arc(125, 330, 26, 0, TAU); ctx.fill(); } }
    else { ctx.strokeStyle = "#F2C94C"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(125, 260); ctx.lineTo(125 + Math.sin(clock * 0) * 0, 400); ctx.stroke(); circ(125, 405, 14, "#F2C94C"); }
    // tablo
    box(380, 90, 190, 140, "#C8A060", 6); box(392, 102, 166, 116, "#8AC8E8", 3); drawFruit("elma", 425, 170, .9); drawFruit("muz", 475, 172, .9); drawFruit("uzum", 525, 168, .9);
    // masa
    box(380, 360, 190, 24, "#8A5A30", 4); box(390, 384, 170, 50, "#7A4A28", 4); box(400, 388, 150, 36, F().drawer ? "#3A2010" : "#9A6A3A", 4); circ(475, 406, 5, "#F2C94C");
    ctx.fillStyle = "#5A3A1E"; ctx.fillRect(390, 434, 12, 46); ctx.fillRect(548, 434, 12, 46);
    if (F().drawer && !S.inv.includes("buyutec") && !F().rug) ITEMS.buyutec.draw(475, 400, 1);
    // not
    ctx.save(); ctx.translate(455, 348); ctx.rotate(-.12); box(-28, -12, 56, 26, "#FFF6D8", 2); ctx.restore(); txt("7", 455, 349, 14, "#C8302A");
    // lamba
    ctx.strokeStyle = "#3A2A1A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(650, 480); ctx.lineTo(650, 270); ctx.stroke(); box(626, 474, 48, 8, "#3A2A1A", 3);
    ctx.fillStyle = F().lamp ? "#FFE8A0" : "#C8B8A0"; ctx.beginPath(); ctx.moveTo(618, 270); ctx.lineTo(630, 230); ctx.lineTo(670, 230); ctx.lineTo(682, 270); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    if (F().lamp) ITEMS.kristal.draw(650, 262, .7);
    // kasa
    box(760, 280, 140, 130, "#5A5A6A", 10); circ(830, 345, 28, F().safe ? "#2A2A3A" : "#8A8A9A"); if (!F().safe) { for (let k = 0; k < 8; k++) { const aa = k / 8 * TAU; ctx.fillStyle = "#3A3A4A"; ctx.fillRect(830 + Math.cos(aa) * 20 - 2, 345 + Math.sin(aa) * 20 - 2, 4, 4); } } else if (!S.inv.includes("anahtar") && !F().doorOpen) ITEMS.anahtar.draw(830, 345, 1);
    box(780, 410, 100, 70, "#6A4A2A", 4);
    // halı ve karanlık köşe
    ctx.fillStyle = "#A8302A"; ctx.beginPath(); ctx.ellipse(810, 495, 120, 22, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "#F2C94C"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(810, 495, 100, 16, 0, 0, TAU); ctx.stroke();
    if (!F().lamp) { const g = ctx.createRadialGradient(800, 460, 40, 800, 460, 280); g.addColorStop(0, "rgba(10,5,15,.88)"); g.addColorStop(1, "rgba(10,5,15,0)"); ctx.fillStyle = g; ctx.fillRect(560, 200, 400, 320); }
    else { const g = ctx.createRadialGradient(650, 250, 10, 650, 300, 300); g.addColorStop(0, "rgba(255,240,170,.35)"); g.addColorStop(1, "rgba(255,240,170,0)"); ctx.fillStyle = g; ctx.fillRect(400, 200, 560, 320); }
  }
  function drawGreenhouse() {
    const g = ctx.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, "#BFE8F8"); g.addColorStop(1, "#E8F8E0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, SH);
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 5; for (let x = 0; x < W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 380); ctx.stroke(); } for (let y = 60; y < 380; y += 110) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = "#8AB860"; ctx.fillRect(0, 380, W, SH - 380); ctx.fillStyle = "#A8703A"; ctx.fillRect(0, 372, W, 10);
    for (let i = 0; i < 6; i++) { const x = 40 + i * 160; ctx.fillStyle = "#3E8E3A"; ctx.beginPath(); ctx.arc(x, 360, 30, Math.PI, 0); ctx.fill(); box(x - 22, 350, 44, 30, "#C8703A", 4); }
    // alet panosu
    box(60, 110, 240, 200, "#C8A070", 10); for (const t of TOOLS) toolDraw(t.k, 60 + (t.sx - 240) / 2, 210, .6, !F().tools);
    if (F().tools) for (const t of TOOLS) toolDraw(t.k, 60 + (t.sx - 240) / 2, 210, .6, false);
    box(100, 320, 160, 70, F().tools ? "#4A3020" : "#8A5A30", 6); if (F().tools && !S.inv.includes("sulama") && !F().watered) ITEMS.sulama.draw(180, 355, 1.3);
    // masa + tohum paketi
    box(350, 360, 140, 16, "#8A5A30", 4); ctx.fillStyle = "#6A4020"; ctx.fillRect(360, 376, 10, 30); ctx.fillRect(470, 376, 10, 30);
    box(390, 310, 50, 48, "#F8E8C8", 4); flower(415, 330, 0, .7);
    // tarh
    box(330, 400, 300, 110, "#6A4A2A", 12);
    const bed = F().bed || [];
    for (let i = 0; i < 9; i++) { const x = 390 + (i % 3) * 90, y = 424 + Math.floor(i / 3) * 32; if (F().bloom) { ctx.strokeStyle = "#3E8E3A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x, y - 4); ctx.stroke(); flower(x, y - 8, PATTERN[i], .7 + Math.sin(clock * 2 + i) * .03); } else if (bed[i] >= 0) { circ(x, y, 6, SEED[bed[i]]); ctx.strokeStyle = "#4CAF50"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x - 4, y - 12); ctx.moveTo(x, y - 6); ctx.lineTo(x + 4, y - 12); ctx.stroke(); } else { ctx.fillStyle = "#4A3020"; ctx.beginPath(); ctx.ellipse(x, y, 14, 6, 0, 0, TAU); ctx.fill(); } }
    // kuş evi
    ctx.fillStyle = "#8A5A30"; ctx.fillRect(754, 300, 12, 200); box(712, 200, 96, 100, "#E8B870", 8); ctx.fillStyle = "#C8503A"; ctx.beginPath(); ctx.moveTo(700, 205); ctx.lineTo(760, 150); ctx.lineTo(820, 205); ctx.closePath(); ctx.fill(); ctx.stroke(); circ(760, 245, 18, "#3A2010");
    if (F().bloom) { const BC = ["#E8302A", "#F2D23A", "#4CAF50", "#3C82D8"]; for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(716 + i * 30, 196 - Math.abs(Math.sin(clock * 3 + i)) * 4); ctx.scale(.35, .35); bird(0, 0, BC[i], false); ctx.restore(); } }
    if (F().birds && !S.inv.includes("bahce") && !F().gate) ITEMS.bahce.draw(760, 330, 1.2);
    // kapı
    box(850, 170, 100, 330, F().gate ? "#3E8E3A" : "#5A7A5A", 8); ctx.strokeStyle = "#2A3A2A"; ctx.lineWidth = 4; for (let x = 866; x < 950; x += 18) { ctx.beginPath(); ctx.moveTo(x, 180); ctx.lineTo(x, 490); ctx.stroke(); } if (!F().gate) { box(856, 320, 28, 34, "#C8A040", 4); }
    // pati izleri
    ctx.fillStyle = "rgba(90,60,40,.45)"; for (let k = 0; k < 6; k++) { const x = 660 + k * 32, y = 500 - (k % 2) * 10; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.arc(x - 5, y - 7, 2.5, 0, TAU); ctx.arc(x + 5, y - 7, 2.5, 0, TAU); ctx.fill(); }
  }
  function drawObservatory() {
    const g = ctx.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, "#1A1E4A"); g.addColorStop(1, "#3A2A5A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, SH);
    ctx.fillStyle = "#2A2050"; ctx.beginPath(); ctx.arc(480, 380, 520, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#0E1438"; ctx.beginPath(); ctx.moveTo(380, 0); ctx.lineTo(580, 0); ctx.lineTo(560, 260); ctx.lineTo(400, 260); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; for (let i = 0; i < 30; i++) { ctx.globalAlpha = .4 + .5 * Math.sin(clock * 2 + i); ctx.fillRect(400 + (i * 37) % 160, (i * 53) % 250, 2, 2); } ctx.globalAlpha = 1;
    ctx.fillStyle = "#5A4A3A"; ctx.fillRect(0, 380, W, SH - 380); ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 2; for (let y = 400; y < SH; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // teleskop
    ctx.strokeStyle = "#2A2A3A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(160, 480); ctx.lineTo(220, 360); ctx.lineTo(280, 480); ctx.stroke();
    ctx.save(); ctx.translate(220, 360); ctx.rotate(-.9); box(-18, -150, 36, 170, "#B88A3A", 10); box(-22, -160, 44, 22, "#8A6A2A", 6); ctx.restore();
    if (F().stars && !S.inv.includes("aytasi") && !F().stone) ITEMS.aytasi.draw(220, 300, 1.2);
    // kitap standı
    ctx.fillStyle = "#6A4A2A"; ctx.fillRect(380, 360, 10, 120); box(340, 310, 90, 56, "#F4E8C8", 4); ctx.strokeStyle = "#3A5AA8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(352, 330); ctx.lineTo(366, 336); ctx.lineTo(380, 332); ctx.lineTo(392, 344); ctx.stroke();
    // kaide
    box(490, 380, 60, 100, "#8A8AA8", 6); box(476, 366, 88, 18, "#A8A8C8", 6);
    if (F().stone) { ITEMS.aytasi.draw(520, 350, 1.2); ctx.fillStyle = "rgba(190,210,255," + (.25 + .15 * Math.sin(clock * 3)) + ")"; ctx.beginPath(); ctx.arc(520, 350, 30, 0, TAU); ctx.fill(); } else { ctx.fillStyle = "#4A4A6A"; ctx.beginPath(); ctx.ellipse(520, 366, 16, 6, 0, 0, TAU); ctx.fill(); }
    // aynalar
    box(600, 100, 200, 170, "#4A3A5A", 10); for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(650 + k * 50, 185); ctx.rotate(F().beam ? .6 : -.6); box(-18, -5, 36, 10, "#C8E0F8", 3); ctx.restore(); }
    if (F().stone) { ctx.strokeStyle = "rgba(255,240,150," + (F().beam ? .9 : .4) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(520, 340); ctx.lineTo(620, 185); ctx.lineTo(760, 185); if (F().beam) ctx.lineTo(730, 420); ctx.stroke(); }
    // sandık
    box(620, 380, 220, 110, "#8A5A30", 10); box(612, 360, 236, 40, "#A8703A", 10); box(715, 380, 30, 40, F().beam ? "#F2C94C" : "#8A8A9A", 5);
    if (F().beam && !F().chest) { ctx.fillStyle = "rgba(255,230,120," + (.25 + .2 * Math.sin(clock * 5)) + ")"; ctx.beginPath(); ctx.arc(730, 400, 40, 0, TAU); ctx.fill(); }
    if (F().chest) { ctx.save(); ctx.translate(730, 330); catDrawCtx(0, 0, 1); ctx.restore(); }
    else if (Math.sin(clock * 1.3) > .9) txt("miyav…", 730, 340, 16, "#E0D0FF", "center", 3);
  }
  function catDrawCtx(x, y, s) { ctxSwap(ctx); catDraw(x, y, s); }

  /* ---------- akış ---------- */
  let spots = [];
  function startChapter(i) {
    ch = i; const st = sv.state[i];
    S = st ? { inv: st.inv.slice(), f: JSON.parse(JSON.stringify(st.f)), hints: st.hints || 0, sel: null } : { inv: [], f: {}, hints: 0, sel: null };
    spots = CHAPTERS[i].spots(); closeup = null; done = false; flyers = []; fx = [];
    $("setup").hidden = true;
    const C = CHAPTERS[i];
    if (!st) showCard(`<h2>${i + 1}. ${C.n}</h2><p>${C.intro}</p><button class="btn go" id="b1" type="button">Başlayalım!</button>`, { b1: () => { hideCard(); say("Her şeye dokunun ve ipuçlarını arayın!"); } }), say(C.intro);
    persist();
  }
  function finishChapter() {
    done = true; sfx.win(); sparkle(480, 260, 60);
    const st = S.hints === 0 ? 3 : S.hints <= 3 ? 2 : 1;
    sv.stars[ch] = Math.max(sv.stars[ch] || 0, st); delete sv.state[ch]; save();
    const last = ch === CHAPTERS.length - 1;
    if (last) { sfx.meow(); }
    setTimeout(() => {
      const msg = last ? "Pamuk sandıktan fırladı ve hepinize sarıldı! Dedenin bütün bulmacalarını çözdünüz. Harika bir ailesiniz!" : "Bölüm tamam! Kapıdan bir sonraki odaya geçiyoruz.";
      say(msg);
      showCard(`<h2>${last ? "🐱 Pamuk bulundu!" : "Kapı açıldı!"}</h2><p class="stars">${"★".repeat(st)}${"☆".repeat(3 - st)}</p><p>${msg}</p><p>Kullanılan ipucu: ${S.hints}</p>${last ? "" : '<button class="btn go" id="b1" type="button">Sonraki oda ▶</button>'}<button class="btn ${last ? "go" : ""}" id="b2" type="button">Bölümler</button>`, { b1: () => { hideCard(); startChapter(ch + 1); }, b2: () => { hideCard(); openMenu(); } });
    }, last ? 1800 : 900);
  }
  function hint() {
    const C = CHAPTERS[ch], step = C.steps.find((s) => !s[0]());
    if (!step) return;
    const k = step.lv = (step.lv || 0) + 1; S.hints++; persist();
    say(k === 1 ? step[1] : step[2]); if (k >= 2) step.lv = 1;
  }

  /* ---------- çizim ---------- */
  function render() {
    btns.length = 0;
    if (!S) { ctx.fillStyle = "#2A1A44"; ctx.fillRect(0, 0, W, H); return; }
    CHAPTERS[ch].draw();
    // seçili eşyayla vurgula
    if (S.sel && !closeup) for (const s of spots) if (s.use) { ctx.strokeStyle = "rgba(255,230,120," + (.3 + .3 * Math.sin(clock * 5)) + ")"; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); rr(s.x, s.y, s.w, s.h, 10); ctx.stroke(); ctx.setLineDash([]); }
    // efektler
    for (const p of fx) { const a = (clock - p.t) / p.d; if (a > 1) continue; ctx.globalAlpha = 1 - a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x + p.vx * a, p.y + p.vy * a, 4, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    fx = fx.filter((p) => clock - p.t < p.d);
    // çanta
    rr(0, SH, W, H - SH, 0); ctx.fillStyle = "#2A1A3A"; ctx.fillRect(0, SH, W, H - SH); ctx.fillStyle = "#4A3A5A"; ctx.fillRect(0, SH, W, 4);
    txt("Çanta", 46, SH + 40, 15, "#C8A8F0");
    for (let i = 0; i < 6; i++) {
      const x = 90 + i * 78, y = SH + 8, id = S.inv[i], on = id && S.sel === id;
      rr(x, y, 66, 66, 12); ctx.fillStyle = on ? "#F2C94C" : "#3E2E50"; ctx.fill(); ctx.strokeStyle = on ? "#fff" : "#6A5A8A"; ctx.lineWidth = 2; ctx.stroke();
      if (id) { ITEMS[id].draw(x + 33, y + 30, 1.1); txt(ITEMS[id].n, x + 33, y + 58, 10, on ? "#3A2400" : "#E0D0FF"); btns.push({ x, y, w: 66, h: 66, fn: () => { S.sel = S.sel === id ? null : id; sfx.tap(); if (S.sel) say(ITEMS[id].n + " seçildi. Nerede kullanalım?"); } }); }
    }
    bt(W - 290, SH + 14, 130, 54, "💡 İpucu", hint, "#F2C94C");
    txt("Bölüm " + (ch + 1) + ": " + CHAPTERS[ch].n, W - 80, SH + 30, 14, "#E0D0FF"); txt("İpucu: " + S.hints, W - 80, SH + 54, 13, "#A898C8");
    // uçan eşyalar
    for (const fl of flyers) { const a = Math.min(1, (clock - fl.t) / .7), slot = S.inv.indexOf(fl.id); if (slot < 0) continue; const tx = 90 + slot * 78 + 33, ty = SH + 38; ITEMS[fl.id].draw(lerp(fl.x, tx, a), lerp(fl.y, ty, a) - Math.sin(a * Math.PI) * 80, 1.3 - a * .2); }
    flyers = flyers.filter((fl) => clock - fl.t < .7);
    if (closeup) closeup.draw();
    // konuşma balonu
    if (bubble && clock - bubble.time < 5) { const a = clock - bubble.time, al = Math.min(1, a / .2, (5 - a) / .5); ctx.globalAlpha = al; ctx.font = "600 17px Fredoka, Rubik, sans-serif"; const w = Math.min(820, ctx.measureText(bubble.t).width + 60); rr(W / 2 - w / 2, 8, w, closeup ? 0 : 0, 0); rr(W / 2 - w / 2, closeup ? H - 70 : 10, w, 44, 22); ctx.fillStyle = "rgba(255,248,236,.96)"; ctx.fill(); ctx.strokeStyle = "#9A7AD8"; ctx.lineWidth = 3; ctx.stroke(); txt(bubble.t.length > 95 ? bubble.t.slice(0, 92) + "…" : bubble.t, W / 2, (closeup ? H - 70 : 10) + 23, 16, "#3A2A4A", "center", 0, 600); ctx.globalAlpha = 1; }
  }
  const btns = [];
  function bt(x, y, w, h, label, fn, bg) { btns.push({ x, y, w, h, fn }); rr(x, y + 3, w, h, 14); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fill(); rr(x, y, w, h, 14); ctx.fillStyle = bg || "#EEE6F8"; ctx.fill(); txt(label, x + w / 2, y + h / 2 + 1, 18, "#3A2400"); }

  /* ---------- giriş ---------- */
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener("pointerdown", (e) => {
    audio(); if (!S || done || !card.hidden) return; const p = cpos(e);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (closeup) {
      const b = closeBtn(); if (p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h) { closeup = null; sfx.tap(); return; }
      if (p.x < CX || p.x > CX + CWD || p.y < CY || p.y > CY + CHT) { closeup = null; return; }
      closeup.down(p.x, p.y); return;
    }
    const b = btns.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) { b.fn(); return; }
    if (p.y > SH) return;
    for (const s of spots.slice().reverse()) {
      if (p.x < s.x || p.x > s.x + s.w || p.y < s.y || p.y > s.y + s.h) continue;
      if (S.sel) { const it = S.sel; const r = s.use && s.use(it); if (!r) { sfx.no(); say(ITEMS[it].n + " burada işe yaramadı."); } S.sel = null; persist(); return; }
      sfx.tap(); s.tap(p.x, p.y); persist(); return;
    }
    if (S.sel) { S.sel = null; }
  });
  cv.addEventListener("pointermove", (e) => { if (closeup && closeup.move) { const p = cpos(e); closeup.move(p.x, p.y); } });
  cv.addEventListener("pointerup", (e) => { if (closeup && closeup.up) { const p = cpos(e); closeup.up(p.x, p.y); } });

  /* ---------- menü ---------- */
  const card = $("card"), cin = $("cin");
  function showCard(html, binds) { cin.innerHTML = html; card.hidden = false; for (const id in binds) { const el = cin.querySelector("#" + id); if (el) el.onclick = () => { audio(); binds[id](); }; } const f = cin.querySelector(".go") || cin.querySelector("button"); if (f) f.focus(); }
  const hideCard = () => { card.hidden = true; };
  const unlocked = (i) => i === 0 || (sv.stars[i - 1] || 0) > 0;
  function openMenu() {
    S = null; closeup = null; hideCard(); $("setup").hidden = false; if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {}
    $("chapters").innerHTML = CHAPTERS.map((C, i) => `<button class="chp" type="button" data-i="${i}" style="--cc:${C.col}" ${unlocked(i) ? "" : "disabled"}><span>${unlocked(i) ? "" : "🔒 "}${i + 1}. ${C.n}</span><small>${sv.state[i] ? "Devam et" : sv.stars[i] ? "Çözüldü" : unlocked(i) ? "Yeni" : "Önceki odayı bitir"}</small><span class="st">${"★".repeat(sv.stars[i] || 0)}${"☆".repeat(3 - (sv.stars[i] || 0))}</span></button>`).join("");
    document.querySelectorAll(".chp").forEach((b) => b.onclick = () => { audio(); startChapter(+b.dataset.i); });
  }
  $("menuBtn").onclick = () => { audio(); openMenu(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  openMenu();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; clock += dt; render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__sk = { get S() { return S; }, get closeup() { return closeup; }, get spots() { return spots; }, startChapter, hint, CHAPTERS, sv: () => sv, tick(n) { for (let i = 0; i < (n || 1); i++) { clock += 1 / 60; } render(); } };
})();
