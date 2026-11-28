/* Minik İnşaat — Egemen için sesli inşaat oyunu */
(function () {
  "use strict";
  const W = 960, H = 600, GY = 470, TAU = Math.PI * 2, OL = "#2A1A10";
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"); let ctx = cv.getContext("2d");
  const SAVE = "minik-insaat";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t, dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const YEL = "#F2B530", YEL2 = "#D8961A";

  /* ---------- projeler ---------- */
  const HOUSE = [
    { k: "wall", x: 470, y: 380, w: 100, h: 90 }, { k: "door", x: 570, y: 380, w: 100, h: 90 }, { k: "wall", x: 670, y: 380, w: 100, h: 90 },
    { k: "win", x: 470, y: 290, w: 100, h: 90 }, { k: "win", x: 570, y: 290, w: 100, h: 90 }, { k: "win", x: 670, y: 290, w: 100, h: 90 },
    { k: "roof", x: 450, y: 200, w: 340, h: 90 }
  ];
  const BRIDGE = [
    { k: "pillar", x: 545, y: 350, w: 44, h: 120 }, { k: "pillar", x: 731, y: 350, w: 44, h: 120 },
    { k: "deck", x: 440, y: 324, w: 145, h: 26 }, { k: "deck", x: 585, y: 324, w: 150, h: 26 }, { k: "deck", x: 735, y: 324, w: 145, h: 26 },
    { k: "rail", x: 440, y: 280, w: 220, h: 44 }, { k: "rail", x: 660, y: 280, w: 220, h: 44 }
  ];
  const PARK = [
    { k: "ladder", x: 470, y: 330, w: 40, h: 140 }, { k: "slide", x: 510, y: 330, w: 140, h: 140 },
    { k: "swingf", x: 690, y: 310, w: 140, h: 160 }, { k: "swing", x: 730, y: 380, w: 60, h: 60 }, { k: "flag", x: 480, y: 250, w: 40, h: 80 }
  ];
  const TOWER = [0, 1, 2, 3, 4].map((i) => ({ k: "floor", x: 530, y: 410 - i * 60, w: 180, h: 60 })).concat([{ k: "spire", x: 560, y: 120, w: 120, h: 50 }]);
  const PROJECTS = [
    { id: "ev", n: "Ev", steps: ["dig", "drive", "concrete", "crane", "paint"], bp: HOUSE, intro: "İlk işimiz bir ev yapmak! Önce temel için toprak kazalım." },
    { id: "kopru", n: "Köprü", steps: ["drive", "crane", "roller", "paint"], bp: BRIDGE, intro: "Nehrin iki yakası birleşmek istiyor. Bir köprü yapalım! Önce kamyonla parçaları getir." },
    { id: "park", n: "Oyun Parkı", steps: ["dig", "crane", "roller", "paint"], bp: PARK, intro: "Çocuklar için bir oyun parkı yapalım! Önce kum havuzunu kazalım." },
    { id: "kule", n: "Kule", steps: ["concrete", "drive", "crane", "paint"], bp: TOWER, intro: "Şehrin en yüksek kulesini yapacağız! Önce sağlam bir beton temel dökelim." }
  ];
  const STEP_N = { dig: "Kepçe", drive: "Kamyon", concrete: "Beton", crane: "Vinç", roller: "Silindir", paint: "Boya" };
  const PAINTS = ["#E8463F", "#FF8A3D", "#F2B530", "#3FB34D", "#2E86DE", "#9B59D0", "#FF7AA2", "#FFFFFF"];

  /* ---------- kayıt ---------- */
  let S = { done: {}, last: -1 };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.done) S = s; } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} };

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .45; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 12) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    scoop() { noise(.3, .12, 500, 1); tone(120, .2, "square", .04); }, dump() { noise(.6, .12, 300, .7); }, clink() { tone(1400, .08, "square", .05); tone(1800, .1, "triangle", .04, now() + .05); },
    thud() { tone(90, .25, "square", .08, 0, 50); noise(.2, .12, 200, 1); }, pour() { noise(.15, .05, 600, 1.5); }, honk() { tone(370, .25, "square", .07); tone(440, .25, "square", .06); },
    ok() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, "triangle", .1, t + i * .08)); }, paint() { noise(.15, .06, 3000, 1); tone(700, .1, "sine", .05, 0, 900); }, bump() { tone(200, .06, "square", .04); },
    yay() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .4], [784, .6], [1047, .72]].forEach(([f, d]) => { tone(f, .28, "triangle", .11, t + d); tone(f / 2, .28, "sine", .05, t + d); }); }, click() { tone(1200, .04, "square", .03); }
  };
  let engOn = 0, eng = null;
  function engine(level) { if (!ac || muted || fast) { if (eng) eng.g.gain.value = 0; return; } if (!eng) { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 400; o.connect(f); f.connect(g); g.connect(master); g.gain.value = 0; o.start(); eng = { o, g }; } eng.g.gain.setTargetAtTime(level > 0 ? .03 : 0, ac.currentTime, .1); eng.o.frequency.setTargetAtTime(45 + level * 50, ac.currentTime, .1); }
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 112, lead: [72, 0, 74, 76, 0, 72, 79, 0, 77, 0, 76, 74, 72, 0, 0, 0, 72, 0, 74, 76, 0, 79, 81, 0, 79, 77, 76, 74, 72, 0, 0, 0], bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 60, 0, 48, 0, 55, 0, 45, 0, 52, 0, 43, 0, 50, 0, 48, 0, 55, 0] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || scene === "title") { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.4, "triangle", .025, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d * 1.2, "triangle", .05, mNext, 0, mus); mStep++; mNext += d; } }, 90);
  const canSpeak = "speechSynthesis" in window; let trVoice = null, lastSay = "";
  function pickVoice() { trVoice = speechSynthesis.getVoices().find((v) => /^tr(-|_|$)/i.test(v.lang)) || null; }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  function say(text, keep) { lastSay = text; $("tip").textContent = text; clearTimeout(say.t); if (!keep) say.t = setTimeout(() => { if ($("tip").textContent === text) $("tip").textContent = ""; }, 5500); if (!canSpeak || muted || !trVoice || fast) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .92; u.pitch = 1.15; speechSynthesis.speak(u); }
  document.addEventListener("visibilitychange", () => { if (document.hidden && canSpeak) speechSynthesis.cancel(); });

  /* ---------- çizim yardımcıları ---------- */
  function circle(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); } }
  function ell(c, x, y, rx, ry, rot, fill, lw) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); } }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function box(c, x, y, w, h, r, fill, lw) { rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill(); if (lw) { c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); } }
  function txt(s, x, y, size, col, al, stroke) { ctx.font = "700 " + size + "px Fredoka, sans-serif"; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; if (stroke !== false) { ctx.lineWidth = Math.max(3, size * .18); ctx.strokeStyle = "rgba(40,25,10,.85)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = clamp(Math.round(r * k), 0, 255); g = clamp(Math.round(g * k), 0, 255); b = clamp(Math.round(b * k), 0, 255); return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
  function drawHand(x, y) { const b = Math.sin(clock * 6) * 6; ctx.save(); ctx.translate(x + b * .4, y + b); ctx.rotate(-.5); ctx.fillStyle = "#FFE0C0"; ctx.strokeStyle = OL; ctx.lineWidth = 3; rr(ctx, -12, -40, 24, 50, 12); ctx.fill(); ctx.stroke(); rr(ctx, -22, 0, 44, 40, 16); ctx.fill(); ctx.stroke(); ctx.restore(); }

  /* ---------- sahne arka planı ---------- */
  let bgCv = null;
  function renderBg() {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, "#7EC8FF"); g.addColorStop(1, "#D6F1FF"); x.fillStyle = g; x.fillRect(0, 0, W, GY);
    x.fillStyle = "#A8D8A0"; x.beginPath(); x.moveTo(0, 400); for (let i = 0; i <= 12; i++) x.quadraticCurveTo(i * 80 + 40, 360 + Math.sin(i * 2) * 20, i * 80 + 80, 400); x.lineTo(W, GY); x.lineTo(0, GY); x.fill();
    x.fillStyle = "rgba(120,140,170,.45)"; for (const [bx, bw, bh] of [[40, 50, 120], [100, 40, 90], [860, 60, 140], [820, 34, 80], [910, 40, 100]]) x.fillRect(bx, GY - bh - 40, bw, bh + 40);
    const gg = x.createLinearGradient(0, GY, 0, H); gg.addColorStop(0, "#C8A060"); gg.addColorStop(1, "#8A5A2E"); x.fillStyle = gg; x.fillRect(0, GY, W, H - GY);
    x.fillStyle = "#6CBF4F"; x.fillRect(0, GY - 6, W, 8); x.fillStyle = "rgba(90,60,30,.25)"; for (let i = 0; i < 60; i++) x.fillRect(rnd(0, W), rnd(GY + 10, H), rnd(6, 20), 3);
    bgCv = c;
  }
  function drawSky() { ctx.drawImage(bgCv, 0, 0); circle(ctx, 860, 70, 34, "#FFE14A"); for (let i = 0; i < 3; i++) { const x = ((clock * (8 + i * 4) + i * 340) % (W + 200)) - 100, y = 60 + i * 40; ell(ctx, x, y, 44, 16, 0, "rgba(255,255,255,.9)"); ell(ctx, x + 26, y - 10, 30, 16, 0, "rgba(255,255,255,.9)"); ell(ctx, x - 24, y - 4, 24, 12, 0, "rgba(255,255,255,.9)"); } }
  function cone(x, y) { ctx.fillStyle = "#FF7A2A"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x - 4, y - 30); ctx.lineTo(x + 4, y - 30); ctx.lineTo(x + 12, y); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.fillRect(x - 7, y - 18, 14, 5); ctx.fillStyle = "#3A3A3A"; ctx.fillRect(x - 16, y - 3, 32, 5); }

  /* ---------- araçlar ---------- */
  function wheel(x, y, r, rot) { circle(ctx, x, y, r, "#2A2A33", 3); circle(ctx, x, y, r * .5, "#9AA0AE", 2); ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.strokeStyle = "#5A5F6E"; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * Math.PI / 2) * r * .45, Math.sin(k * Math.PI / 2) * r * .45); ctx.stroke(); } ctx.restore(); }
  function cab(x, y, w, h, col) { box(ctx, x, y, w, h, 10, col, 3); box(ctx, x + 8, y + 8, w - 16, h * .45, 6, "#BFE8FF", 2.5); ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(x + 12, y + 11, 6, h * .3); circle(ctx, x + w / 2, y + h * .3 + 4, 7, "#F3C49B", 2); ctx.beginPath(); ctx.arc(x + w / 2, y + h * .3, 8, Math.PI, TAU); ctx.fillStyle = YEL; ctx.fill(); ctx.stroke(); }
  function drawExcavator(bx, arm, load, rot) {
    // paletler
    box(ctx, bx - 70, GY - 34, 150, 34, 17, "#3A3A44", 3); for (let k = 0; k < 5; k++) wheel(bx - 52 + k * 29, GY - 17, 11, rot); ctx.fillStyle = "#2A2A30"; for (let k = 0; k < 16; k++) ctx.fillRect(bx - 68 + k * 9.2 + (rot * 3) % 9, GY - 36, 4, 4);
    box(ctx, bx - 60, GY - 70, 120, 38, 8, YEL, 3); ctx.fillStyle = YEL2; ctx.fillRect(bx - 56, GY - 44, 112, 8); cab(bx - 54, GY - 140, 64, 72, YEL); box(ctx, bx + 12, GY - 96, 36, 28, 6, "#4A4A55", 3);
    ctx.fillStyle = "#3A3A3A"; ctx.fillRect(bx + 18, GY - 118, 8, 24);
    // kol
    const { root, elbow, tip } = arm; ctx.lineCap = "round"; ctx.strokeStyle = OL; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(root.x, root.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(tip.x, tip.y); ctx.stroke(); ctx.strokeStyle = YEL; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = "#9AA0AE"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lerp(root.x, elbow.x, .25), lerp(root.y, elbow.y, .25) + 10); ctx.lineTo(lerp(root.x, elbow.x, .8), lerp(root.y, elbow.y, .8) + 10); ctx.stroke(); circle(ctx, root.x, root.y, 9, "#5A5F6E", 3); circle(ctx, elbow.x, elbow.y, 9, "#5A5F6E", 3);
    // kova
    ctx.save(); ctx.translate(tip.x, tip.y); ctx.rotate(arm.bucketAng || 0); ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(30, -10); ctx.quadraticCurveTo(34, 18, 8, 26); ctx.lineTo(-10, 14); ctx.closePath(); ctx.fillStyle = "#6A6F7E"; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#3A3A44"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(10 + k * 7, 24 - k * 2); ctx.lineTo(13 + k * 7, 32 - k * 2); ctx.lineTo(16 + k * 7, 23 - k * 2); ctx.fill(); }
    if (load) { ell(ctx, 12, -12, 20, 10, 0, "#9A6A3A", 2.5); circle(ctx, 4, -16, 5, "#B8864E"); circle(ctx, 18, -18, 4, "#B8864E"); } ctx.restore(); circle(ctx, tip.x, tip.y, 7, "#5A5F6E", 2.5);
  }
  function drawTruck(x, y, ang, load, tip, rot, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0);
    box(ctx, -110, -46, 220, 18, 6, "#4A4A55", 3);
    // kasa
    ctx.save(); ctx.translate(-104, -46); ctx.rotate(-(tip || 0) * .7); box(ctx, 0, -64, 150, 64, 8, col || "#E8463F", 3); ctx.fillStyle = "rgba(0,0,0,.12)"; for (let k = 1; k < 5; k++) ctx.fillRect(k * 30, -60, 3, 56);
    if (load > 0) { ctx.save(); rr(ctx, 4, -64, 142, 60, 6); ctx.clip(); const hgt = 10 + load * 48; ctx.fillStyle = "#9A6A3A"; ctx.beginPath(); ctx.moveTo(4, -4); ctx.lineTo(4, -hgt + 10); ctx.quadraticCurveTo(75, -hgt - 22, 146, -hgt + 10); ctx.lineTo(146, -4); ctx.fill(); ctx.fillStyle = "#B8864E"; for (let k = 0; k < 6; k++) circle(ctx, 20 + k * 22, -hgt + 4 - Math.sin(k) * 6, 6, "#B8864E"); ctx.restore(); }
    ctx.restore();
    cab(44, -112, 62, 68, col ? shade(col, 1.05) : "#E8463F"); box(ctx, 100, -66, 14, 24, 4, "#9AA0AE", 2.5); ctx.fillStyle = "#FFE14A"; circle(ctx, 108, -56, 4, "#FFE14A");
    wheel(-70, -18, 22, rot); wheel(-24, -18, 22, rot); wheel(76, -18, 22, rot);
    ctx.restore();
  }
  function drawMixer(x, y, drum) {
    ctx.save(); ctx.translate(x, y); box(ctx, -110, -46, 220, 18, 6, "#4A4A55", 3);
    ctx.save(); ctx.translate(-30, -86); ctx.rotate(-.18); ell(ctx, 0, 0, 82, 42, 0, "#E8E8EE", 3); ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 80, 40, 0, 0, TAU); ctx.clip(); ctx.strokeStyle = "#F2B530"; ctx.lineWidth = 10; for (let k = -3; k < 4; k++) { const o = ((drum * 40) % 40) + k * 40; ctx.beginPath(); ctx.moveTo(o - 30, -44); ctx.lineTo(o + 10, 44); ctx.stroke(); } ctx.restore(); ctx.restore();
    cab(44, -112, 62, 68, "#2E86DE"); wheel(-70, -18, 22, drum); wheel(-24, -18, 22, drum); wheel(76, -18, 22, drum); ctx.restore();
  }
  function drawRoller(x, y, rot) {
    ctx.save(); ctx.translate(x, y);
    ctx.save(); ctx.translate(70, -40); circle(ctx, 0, 0, 40, "#8A8F9E", 3.5); ctx.rotate(rot); ctx.strokeStyle = "#6A6F7E"; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 1.05) * 34, Math.sin(k * 1.05) * 34); ctx.stroke(); } circle(ctx, 0, 0, 10, YEL, 3); ctx.restore();
    box(ctx, 10, -86, 70, 22, 6, YEL, 3); box(ctx, -70, -70, 100, 40, 8, YEL, 3); cab(-66, -150, 64, 82, YEL); wheel(-40, -26, 26, rot); ctx.restore();
  }
  function drawCrane(tx, trolleyX, hookY, carry) {
    const top = 70; ctx.strokeStyle = "#E8A020"; ctx.lineWidth = 5; for (let y = GY; y > top; y -= 40) { ctx.beginPath(); ctx.moveTo(tx - 22, y); ctx.lineTo(tx + 22, y - 40); ctx.moveTo(tx + 22, y); ctx.lineTo(tx - 22, y - 40); ctx.stroke(); }
    ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.strokeRect(tx - 22, top, 44, GY - top); ctx.fillStyle = YEL; ctx.fillRect(tx - 22, top, 6, GY - top); ctx.fillRect(tx + 16, top, 6, GY - top); ctx.strokeRect(tx - 22, top, 6, GY - top); ctx.strokeRect(tx + 16, top, 6, GY - top);
    // kol
    ctx.fillStyle = YEL; ctx.fillRect(tx - 90, top - 22, 930, 22); ctx.strokeRect(tx - 90, top - 22, 930, 22); ctx.strokeStyle = "#C8861A"; ctx.lineWidth = 3; for (let x = tx - 80; x < tx + 830; x += 30) { ctx.beginPath(); ctx.moveTo(x, top - 20); ctx.lineTo(x + 15, top - 2); ctx.lineTo(x + 30, top - 20); ctx.stroke(); }
    box(ctx, tx - 110, top - 40, 60, 40, 4, "#8A8F9E", 3); box(ctx, tx - 30, top - 64, 60, 44, 8, YEL, 3); box(ctx, tx - 22, top - 58, 44, 22, 4, "#BFE8FF", 2);
    // araba ve kanca
    box(ctx, trolleyX - 22, top, 44, 14, 4, "#5A5F6E", 3); ctx.strokeStyle = "#3A3A3A"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(trolleyX - 6, top + 14); ctx.lineTo(trolleyX - 6 + (carry ? carry.sw * 30 : 0), hookY - 10); ctx.moveTo(trolleyX + 6, top + 14); ctx.lineTo(trolleyX + 6 + (carry ? carry.sw * 30 : 0), hookY - 10); ctx.stroke();
    const hx = trolleyX + (carry ? carry.sw * 30 : 0); box(ctx, hx - 14, hookY - 14, 28, 16, 4, "#E8463F", 2.5); ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx, hookY + 10, 9, -Math.PI * .1, Math.PI * 1.2); ctx.stroke();
    return hx;
  }

  /* ---------- parçalar ---------- */
  function drawPiece(c, p, col, alpha, ghost) {
    c.save(); c.globalAlpha = alpha == null ? 1 : alpha; const { x, y, w, h } = p; col = col || "#D8C8B0"; c.lineWidth = 3; c.strokeStyle = OL; c.lineJoin = "round";
    if (ghost) { c.setLineDash([10, 8]); c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 4; }
    const fillBox = () => { rr(c, x, y, w, h, 4); if (!ghost) { c.fillStyle = col; c.fill(); } c.stroke(); };
    if (p.k === "wall" || p.k === "win" || p.k === "door") { fillBox(); if (!ghost) { c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 2; for (let r = 1; r < 4; r++) { c.beginPath(); c.moveTo(x + 2, y + r * h / 4); c.lineTo(x + w - 2, y + r * h / 4); c.stroke(); for (let k = 0; k < 3; k++) { const bx = x + ((k + (r % 2) * .5) * w / 3); c.beginPath(); c.moveTo(bx, y + (r - 1) * h / 4); c.lineTo(bx, y + r * h / 4); c.stroke(); } } c.strokeStyle = OL; c.lineWidth = 3;
        if (p.k === "win") { box(c, x + w / 2 - 24, y + 18, 48, 44, 4, "#BFE8FF", 3); c.beginPath(); c.moveTo(x + w / 2, y + 18); c.lineTo(x + w / 2, y + 62); c.moveTo(x + w / 2 - 24, y + 40); c.lineTo(x + w / 2 + 24, y + 40); c.stroke(); }
        if (p.k === "door") { box(c, x + w / 2 - 22, y + 26, 44, h - 26, 6, "#8A5A2E", 3); circle(c, x + w / 2 + 12, y + 60, 3.5, "#FFD23F"); } } }
    else if (p.k === "roof") { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w / 2, y); c.lineTo(x + w, y + h); c.closePath(); if (!ghost) { c.fillStyle = col === "#D8C8B0" ? "#C8402A" : col; c.fill(); } c.stroke(); if (!ghost) { c.strokeStyle = "rgba(0,0,0,.15)"; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + k * w / 8, y + h - k * h / 4 + h / 4 - 2); c.lineTo(x + w - k * w / 8, y + h - k * h / 4 + h / 4 - 2); c.stroke(); } c.strokeStyle = OL; box(c, x + w * .7, y + 10, 26, 40, 3, "#8A5A3A", 3); } }
    else if (p.k === "pillar") { fillBox(); if (!ghost) { c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(x + w - 10, y + 2, 8, h - 4); } }
    else if (p.k === "deck") { fillBox(); if (!ghost) { c.fillStyle = "rgba(255,255,255,.35)"; for (let k = 0; k < w; k += 24) c.fillRect(x + k + 4, y + 10, 14, 4); } }
    else if (p.k === "rail") { c.lineWidth = 5; c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + w, y + 6); for (let k = 0; k <= w; k += 22) { c.moveTo(x + k, y + 6); c.lineTo(x + k, y + h); } if (!ghost) { c.strokeStyle = col; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = OL; } c.stroke(); }
    else if (p.k === "ladder") { c.lineWidth = 6; c.beginPath(); c.moveTo(x + 6, y); c.lineTo(x + 6, y + h); c.moveTo(x + w - 6, y); c.lineTo(x + w - 6, y + h); for (let k = 12; k < h; k += 22) { c.moveTo(x + 6, y + k); c.lineTo(x + w - 6, y + k); } if (!ghost) { c.strokeStyle = col; c.stroke(); c.strokeStyle = OL; c.lineWidth = 1.5; } c.stroke(); }
    else if (p.k === "slide") { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20, y); c.quadraticCurveTo(x + 60, y + 30, x + w - 20, y + h - 14); c.lineTo(x + w, y + h - 14); c.lineTo(x + w, y + h); c.lineTo(x + w - 26, y + h); c.quadraticCurveTo(x + 50, y + 50, x, y + 22); c.closePath(); if (!ghost) { c.fillStyle = col; c.fill(); } c.stroke(); }
    else if (p.k === "swingf") { c.lineWidth = 8; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 24, y); c.lineTo(x + w - 24, y); c.lineTo(x + w, y + h); if (!ghost) { c.strokeStyle = col; c.stroke(); c.strokeStyle = OL; c.lineWidth = 2; } c.stroke(); }
    else if (p.k === "swing") { c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 8, y - 70); c.lineTo(x + 8, y + h - 14); c.moveTo(x + w - 8, y - 70); c.lineTo(x + w - 8, y + h - 14); c.stroke(); rr(c, x, y + h - 16, w, 14, 5); if (!ghost) { c.fillStyle = col; c.fill(); } c.stroke(); }
    else if (p.k === "flag") { c.lineWidth = 4; c.beginPath(); c.moveTo(x + 6, y); c.lineTo(x + 6, y + h); c.stroke(); c.beginPath(); c.moveTo(x + 8, y + 4); c.lineTo(x + w + 10, y + 16); c.lineTo(x + 8, y + 30); c.closePath(); if (!ghost) { c.fillStyle = col; c.fill(); } c.lineWidth = 3; c.stroke(); }
    else if (p.k === "floor") { fillBox(); if (!ghost) for (let k = 0; k < 4; k++) box(c, x + 14 + k * 41, y + 14, 28, 30, 3, "#BFE8FF", 2.5); }
    else if (p.k === "spire") { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w / 2 - 14, y + 6); c.lineTo(x + w / 2 + 14, y + 6); c.lineTo(x + w, y + h); c.closePath(); if (!ghost) { c.fillStyle = col; c.fill(); } c.stroke(); c.beginPath(); c.moveTo(x + w / 2, y + 6); c.lineTo(x + w / 2, y - 40); c.stroke(); if (!ghost) circle(c, x + w / 2, y - 42, 6, "#E8463F", 2.5); }
    c.restore();
  }
  const pieceCol = (p) => p.k === "roof" ? "#C8402A" : p.k === "pillar" || p.k === "deck" || p.k === "floor" ? "#C8C8D0" : p.k === "rail" || p.k === "ladder" || p.k === "swingf" ? "#5A6A8A" : p.k === "slide" ? "#E8463F" : p.k === "swing" ? "#2E86DE" : p.k === "flag" ? "#FFD23F" : "#E8D8C0";
  function drawRiver(alpha) { ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; const g = ctx.createLinearGradient(0, GY, 0, H); g.addColorStop(0, "#4DA3E0"); g.addColorStop(1, "#2E6AB0"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(440, GY - 4); ctx.quadraticCurveTo(660, GY + 40, 880, GY - 4); ctx.lineTo(880, H); ctx.lineTo(440, H); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { const x = 470 + ((k * 70 + clock * 30) % 380); ctx.beginPath(); ctx.arc(x, GY + 40 + (k % 3) * 30, 10, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); } ctx.restore(); }

  /* ---------- görevler ---------- */
  let scene = "title", clock = 0, proj = null, stepI = 0, T = null, parts = [], floats = [], pdown = false, mouse = { x: 0, y: 0 }, idleT = 0, flash = 0, nextT = 0, btns = [], celebrate = 0;
  function burst(x, y, cols, n, g) { if (fast) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(60, 240); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rnd(.5, 1.1), c: pick(cols), s: rnd(3, 7), g: g == null ? 400 : g }); } }
  function dirt(x, y, n) { for (let i = 0; i < n; i++) parts.push({ x: x + rnd(-14, 14), y: y + rnd(-6, 6), vx: rnd(-40, 40), vy: rnd(-120, 20), life: rnd(.5, 1), c: pick(["#9A6A3A", "#B8864E", "#7A4A2A"]), s: rnd(3, 7), g: 500 }); }
  function floatTxt(x, y, s, col) { floats.push({ x, y, s, col: col || "#fff", t: 0 }); }
  function taskDone(msg) { if (T.done) return; T.done = true; flash = .5; sfx.ok(); burst(480, 260, ["#FFD23F", "#fff", "#FF7AA2", "#7FD0FF"], 40); say(msg || pick(["Harika iş çıkardın!", "Süpersin usta!", "Aferin, tam bir inşaatçı!"])); nextT = fast ? 0 : 2.6; }

  // KEPÇE
  function mkDig() {
    const need = proj.id === "park" ? 2 : 3; const mound = []; for (let i = 0; i <= 60; i++) { const x = i / 60; mound.push(Math.sin(x * Math.PI) * 120 * (1 - .15 * Math.cos(x * 9))); }
    const t = { type: "dig", need, loads: 0, mound, mx0: 290, mx1: 500, load: 0, tgt: { x: 330, y: 250 }, tip: { x: 330, y: 250 }, root: { x: 196, y: GY - 96 }, L1: 215, L2: 195, truckX: 660, truckLoad: 0, leave: 0, rot: 0, bAng: 0,
      moundH(x) { if (x < this.mx0 || x > this.mx1) return 0; const i = Math.round((x - this.mx0) / (this.mx1 - this.mx0) * 60); return this.mound[clamp(i, 0, 60)]; },
      init() { say(proj.id === "park" ? "Kum havuzu için toprak kazalım! Kepçenin kovasını toprak yığınına götür, sonra kamyona boşalt." : "Kepçenin kovasını parmağınla toprak yığınına götür. Kova dolunca kamyonun kasasına boşalt!", true); },
      down(x, y) { this.tgt = { x, y }; }, move(x, y) { if (pdown) this.tgt = { x, y }; },
      update(dt) {
        if (this.leave) { this.leave += dt; this.truckX += dt * 260 * Math.min(1, this.leave); engine(1); if (this.leave > 2.2) { engine(0); taskDone("Kamyon doldu! Toprak yola çıktı."); } return; }
        const k = Math.min(1, dt * 7); this.tip.x = lerp(this.tip.x, this.tgt.x, k); this.tip.y = lerp(this.tip.y, this.tgt.y, k);
        // erişim sınırı
        const R = this.root, dx = this.tip.x - R.x, dy = this.tip.y - R.y, d = Math.hypot(dx, dy), max = this.L1 + this.L2 - 4, min = 70; if (d > max) { this.tip.x = R.x + dx / d * max; this.tip.y = R.y + dy / d * max; } if (d < min) { this.tip.x = R.x + dx / d * min; this.tip.y = R.y + dy / d * min; }
        if (this.tip.y > GY - 6) this.tip.y = GY - 6; if (this.tip.x < R.x + 40) this.tip.x = R.x + 40;
        const surf = GY - this.moundH(this.tip.x);
        if (!this.load && this.tip.x > this.mx0 + 10 && this.tip.x < this.mx1 - 10 && this.tip.y > surf - 6) { this.load = 1; sfx.scoop(); dirt(this.tip.x, surf, 14); const ci = Math.round((this.tip.x - this.mx0) / (this.mx1 - this.mx0) * 60); for (let i = -9; i <= 9; i++) { const j = ci + i; if (j >= 0 && j <= 60) this.mound[j] = Math.max(0, this.mound[j] - (1 - Math.abs(i) / 10) * 120 / this.need * 1.05); } say(pick(["Kova doldu! Şimdi kamyona götür.", "Oley, toprak aldık! Kamyona!", "Doldu! Kamyonun kasasına boşalt."])); }
        const bedX0 = this.truckX - 104, bedX1 = this.truckX + 46, bedY = GY - 110;
        if (this.load && this.tip.x > bedX0 && this.tip.x < bedX1 && this.tip.y < bedY + 30) { this.load = 0; this.loads++; this.truckLoad = this.loads / this.need; sfx.dump(); dirt(this.tip.x, this.tip.y + 10, 20); floatTxt(this.truckX, GY - 210, this.loads + "/" + this.need, "#FFE14A"); if (this.loads >= this.need) { this.leave = .001; say("Kamyon doldu! Bip bip, yola çıkıyor!"); sfx.honk(); } else say(pick(["Süper! Bir kova daha.", "Güzel boşalttın! Yine toprağa.", "Kamyon doluyor! Devam!"])); }
        this.bAng = lerp(this.bAng, this.load ? -.6 : .5, dt * 6);
      },
      draw() {
        drawSky(); cone(60, GY); cone(920, GY);
        // yığın
        ctx.fillStyle = "#9A6A3A"; ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(this.mx0, GY); for (let i = 0; i <= 60; i++) ctx.lineTo(this.mx0 + i / 60 * (this.mx1 - this.mx0), GY - this.mound[i]); ctx.lineTo(this.mx1, GY); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.save(); ctx.clip(); for (let i = 0; i < 26; i++) circle(ctx, this.mx0 + ((i * 37) % 260), GY - ((i * 53) % 110), 5, "#B8864E"); ctx.restore();
        drawTruck(this.truckX, GY, 0, this.truckLoad, 0, this.leave * 6);
        const arm = ik(this.root, this.tip, this.L1, this.L2); arm.bucketAng = this.bAng; drawExcavator(150, arm, this.load, 0);
        progressDots(this.loads, this.need);
        if (idleT > 4 && !this.leave) { if (!this.load) drawHand(395, GY - this.moundH(395) + 20); else drawHand(this.truckX - 30, GY - 100); }
      },
      hintPt() { return this.load ? { x: this.truckX - 30, y: GY - 120 } : { x: 395, y: GY - this.moundH(395) + 5 }; }
    };
    return t;
  }
  function ik(root, tip, L1, L2) { const dx = tip.x - root.x, dy = tip.y - root.y, d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - 1), a = Math.atan2(dy, dx), b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)); const a1 = a - b; return { root, elbow: { x: root.x + Math.cos(a1) * L1, y: root.y + Math.sin(a1) * L1 }, tip }; }
  function progressDots(n, need) { for (let i = 0; i < need; i++) circle(ctx, 480 - (need - 1) * 22 + i * 44, 34, 15, i < n ? "#3FB34D" : "rgba(255,255,255,.7)", 3); }

  // KAMYON SÜRÜŞÜ
  function mkDrive() {
    const L = 2600, cargo = proj.id === "kopru" ? "beam" : proj.id === "kule" ? "block" : "dirt";
    const t = { type: "drive", x: 160, v: 0, cam: 0, tip: 0, arrived: false, dumped: 0, rot: 0, horn: 0, cows: [{ x: 900 }, { x: 1700 }],
      ground(x) { return GY - 18 * Math.sin(x / 210) - 10 * Math.sin(x / 90 + 1) * (x > 400 && x < L - 400 ? 1 : 0); },
      init() { say(cargo === "beam" ? "Köprü parçalarını kamyona yükledik. Sağ oka basılı tut ve inşaat alanına sür!" : cargo === "block" ? "Kule blokları kamyonda. Sağ oka basılı tut, inşaat alanına götür!" : "Kamyonu inşaat alanına sür! Sağ oka basılı tut.", true); },
      down(x, y) {}, move() {},
      update(dt) {
        const right = keys.ArrowRight || btnHeld === "R", left = keys.ArrowLeft || btnHeld === "L";
        if (!this.arrived) { const acc = right ? 260 : left ? -200 : 0; this.v += acc * dt; this.v *= Math.pow(right || left ? .7 : .25, dt); this.v = clamp(this.v, -140, 320); this.x = clamp(this.x + this.v * dt, 120, L - 120); engine(Math.abs(this.v) / 320 + (right || left ? .2 : 0)); this.rot += this.v * dt / 22; if (Math.abs(this.v) > 120 && Math.random() < dt * 8) sfx.bump();
          if (this.x > L - 520) this.v = Math.min(this.v, 110); if (this.x > L - 380) { this.arrived = true; this.v = 0; engine(0); say("Geldik! Kasayı kaldırmak için yükü boşalt düğmesine bas.", true); } }
        else if (this.dumped > 0) { this.dumped += dt; this.tip = Math.min(1, this.dumped * 1.2); if (this.dumped > .5 && this.dumped < 1.5 && Math.random() < .6) dirt(this.x - 120 - this.cam, GY - 30, 3); if (this.dumped > 2.2) taskDone(cargo === "dirt" ? "Toprak yerine ulaştı! Usta işi!" : "Parçalar yerinde! Şimdi sıra ötekinde."); }
        this.cam = clamp(this.x - 320, 0, L - W); this.horn = Math.max(0, this.horn - dt);
      },
      draw() {
        drawSkyScroll(this.cam);
        // yol
        ctx.fillStyle = "#6A6A74"; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, this.ground(x + this.cam) + 4); ctx.lineTo(W, H); ctx.fill(); ctx.fillStyle = "#C8A060"; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, this.ground(x + this.cam) + 26); ctx.lineTo(W, H); ctx.fill();
        ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 4; ctx.setLineDash([24, 20]); ctx.lineDashOffset = this.cam; ctx.beginPath(); for (let x = 0; x <= W; x += 10) { const y = this.ground(x + this.cam) + 14; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
        // tabelalar, inekler, varış
        for (const c of this.cows) { const sx = c.x - this.cam; if (sx > -80 && sx < W + 80) drawCow(sx, this.ground(c.x) - 8); }
        for (let k = 1; k < 6; k++) { const sx = k * 480 - this.cam; if (sx > -50 && sx < W + 50) { ctx.fillStyle = "#6A4A2A"; ctx.fillRect(sx - 3, this.ground(k * 480) - 70, 6, 66); box(ctx, sx - 34, this.ground(k * 480) - 100, 68, 34, 6, "#FFD23F", 3); txt(k < 5 ? "→" : "🏗️", sx, this.ground(k * 480) - 83, 20, "#3A2410", "center", false); } }
        const fx = L - 300 - this.cam; if (fx < W + 200) { box(ctx, fx - 40, GY - 160, 120, 40, 8, "#3FB34D", 3); txt("İNŞAAT", fx + 20, GY - 140, 16, "#fff"); ctx.fillStyle = "#6A4A2A"; ctx.fillRect(fx + 16, GY - 120, 8, 120); for (let k = 0; k < 4; k++) cone(fx - 120 + k * 60, GY + 8); if (this.dumped) { const h = 60 * this.tip; ctx.fillStyle = cargo === "dirt" ? "#9A6A3A" : cargo === "beam" ? "#C8C8D0" : "#E8D8C0"; ctx.beginPath(); ctx.moveTo(fx - 220, GY + 10); ctx.quadraticCurveTo(fx - 170, GY - h, fx - 120, GY + 10); ctx.fill(); } }
        const sx = this.x - this.cam, gy = this.ground(this.x), ang = Math.atan2(this.ground(this.x + 60) - this.ground(this.x - 60), 120);
        drawTruck(sx, gy + 8, ang, cargo === "dirt" && this.tip < .5 ? 1 : 0, this.tip, this.rot, cargo === "beam" ? "#2E86DE" : cargo === "block" ? "#9B59D0" : "#E8463F");
        if (cargo !== "dirt" && this.tip < .3) { ctx.save(); ctx.translate(sx, gy + 8); ctx.rotate(ang); for (let k = 0; k < 3; k++) box(ctx, -100 + k * 46, -122 + (k % 2) * 6, 42, 18, 3, cargo === "beam" ? "#C8C8D0" : "#E8D8C0", 2.5); ctx.restore(); }
        if (this.horn > 0) txt("Bip bip!", sx + 80, gy - 150, 22, "#FFE14A");
        // düğmeler
        btns = []; if (!this.arrived) { bigBtn(80, 520, 56, "◀", "L"); bigBtn(880, 520, 56, "▶", "R"); bigBtn(780, 530, 40, "📯", null, () => { sfx.honk(); this.horn = .8; }); if (idleT > 3) drawHand(880, 560); }
        else if (!this.dumped) { bigBtn(480, 520, 60, "⬆️", null, () => { this.dumped = .001; sfx.dump(); say("Boşaltılıyor!"); }); txt("Yükü boşalt", 480, 450, 20, "#fff"); if (idleT > 2) drawHand(500, 560); }
        // ilerleme çubuğu
        box(ctx, 300, 18, 360, 22, 11, "rgba(255,255,255,.8)", 3); box(ctx, 304, 22, Math.max(14, 352 * clamp((this.x - 160) / (L - 580), 0, 1)), 14, 7, "#3FB34D"); txt("🏗️", 668, 29, 18, "#fff", "center", false);
      }
    };
    return t;
  }
  function drawSkyScroll(cam) { const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, "#7EC8FF"); g.addColorStop(1, "#D6F1FF"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); circle(ctx, 860, 70, 34, "#FFE14A"); ctx.fillStyle = "#A8D8A0"; ctx.beginPath(); ctx.moveTo(0, GY); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 380 + Math.sin((x + cam * .3) / 120) * 30); ctx.lineTo(W, GY); ctx.fill(); for (let k = 0; k < 8; k++) { const tx = ((k * 300 - cam * .6) % 2400 + 2400) % 2400 - 100; if (tx > W + 50) continue; ctx.fillStyle = "#6A4A2A"; ctx.fillRect(tx - 5, 360, 10, 50); circle(ctx, tx, 346, 30, "#3FA34D", 3); circle(ctx, tx - 10, 336, 14, "#5DBF5A"); } }
  function drawCow(x, y) { ctx.save(); ctx.translate(x, y); ell(ctx, 0, -34, 40, 24, 0, "#fff", 3); ell(ctx, -12, -40, 12, 9, 0, "#2A2A2A"); ell(ctx, 16, -30, 9, 7, 0, "#2A2A2A"); for (const k of [-24, -10, 12, 26]) { ctx.fillStyle = "#fff"; ctx.fillRect(k - 4, -14, 8, 14); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.strokeRect(k - 4, -14, 8, 14); } ell(ctx, 44, -48, 18, 15, 0, "#fff", 3); ell(ctx, 52, -42, 10, 8, 0, "#FFB8C8", 2); circle(ctx, 42, -54, 3, OL); ctx.restore(); }
  let btnHeld = null; const keys = {};
  function bigBtn(x, y, r, label, hold, fn) { const on = btnHeld === hold && hold; circle(ctx, x, y + 5, r, "rgba(0,0,0,.25)"); circle(ctx, x, y + (on ? 3 : 0), r, on ? "#FFD23F" : "#fff", 4); txt(label, x, y + (on ? 3 : 0), r * .8, "#3A2410", "center", false); btns.push({ x, y, r, hold, fn }); }

  // BETON
  function mkConcrete() {
    const n = proj.id === "kule" ? 4 : 5, x0 = 360, w = 90 * n; const cells = []; for (let i = 0; i < n; i++) cells.push({ x: x0 + i * 90, w: 90, f: 0 });
    const t = { type: "concrete", cells, chute: x0 + 45, tgt: x0 + 45, drum: 0, pour: false, stream: [],
      init() { say("Beton mikseri hazır! Oluğu bir kalıbın üstüne getir ve basılı tutarak beton dök. Hepsini çizgiye kadar doldur!", true); },
      down(x, y) { this.tgt = clamp(x, x0 + 20, x0 + w - 20); }, move(x, y) { if (pdown) this.tgt = clamp(x, x0 + 20, x0 + w - 20); },
      update(dt) { this.drum += dt * 2; this.chute = lerp(this.chute, this.tgt, Math.min(1, dt * 6)); this.pour = pdown || keys.Space; if (keys.ArrowLeft) this.tgt = clamp(this.tgt - 260 * dt, x0 + 20, x0 + w - 20); if (keys.ArrowRight) this.tgt = clamp(this.tgt + 260 * dt, x0 + 20, x0 + w - 20);
        if (this.pour && !this.done) { const c = cells.find((q) => this.chute >= q.x && this.chute < q.x + q.w); if (c) { const was = c.f; c.f = Math.min(1, c.f + dt * .55); if (was < 1 && c.f >= 1) { sfx.ok(); floatTxt(c.x + 45, GY - 70, "Doldu!", "#FFE14A"); burst(c.x + 45, GY - 30, ["#fff", "#C8C8D0"], 10, 200); if (cells.every((q) => q.f >= 1)) taskDone("Temel bitti! Beton kuruyor, çok sağlam oldu."); else say("Bu kalıp doldu! Oluğu boş kalıba kaydır."); } } if (Math.random() < .5) sfx.pour(); for (let k = 0; k < 2; k++) this.stream.push({ x: this.chute + rnd(-6, 6), y: 260, vy: rnd(200, 260), life: 1 }); }
        for (const s of this.stream) { s.y += s.vy * dt; s.vy += 600 * dt; s.life -= dt; } this.stream = this.stream.filter((s) => s.y < GY - 10 && s.life > 0); },
      draw() {
        drawSky(); cone(40, GY);
        // kalıp
        for (const c of cells) { ctx.fillStyle = "#8A5A2E"; ctx.fillRect(c.x, GY - 64, c.w, 64); ctx.fillStyle = "#5A3A1E"; ctx.fillRect(c.x + 6, GY - 58, c.w - 12, 58); const h = 52 * c.f; ctx.fillStyle = "#B8B8C4"; ctx.fillRect(c.x + 6, GY - h, c.w - 12, h); if (c.f > 0 && c.f < 1) { ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(c.x + 6, GY - h, c.w - 12, 4); } ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(c.x + 6, GY - 52); ctx.lineTo(c.x + c.w - 6, GY - 52); ctx.stroke(); ctx.setLineDash([]); if (c.f >= 1) txt("✓", c.x + c.w / 2, GY - 84, 26, "#3FB34D"); }
        drawMixer(200, GY, this.drum);
        // oluk
        ctx.strokeStyle = OL; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(250, GY - 120); ctx.quadraticCurveTo((250 + this.chute) / 2, 200, this.chute, 250); ctx.stroke(); ctx.strokeStyle = "#9AA0AE"; ctx.lineWidth = 10; ctx.stroke(); circle(ctx, this.chute, 254, 10, "#6A6F7E", 3);
        for (const s of this.stream) circle(ctx, s.x, s.y, 6, "#A8A8B4");
        if (idleT > 3) drawHand(this.chute + 20, 300); txt(this.pour ? "Dökülüyor…" : "Basılı tut = dök", this.chute, 214, 16, "#fff");
      }
    };
    return t;
  }

  // VİNÇ
  function mkCrane() {
    const bp = proj.bp, t = { type: "crane", i: 0, placed: [], tx: 150, trolley: 300, hookY: 200, tgt: { x: 300, y: 200 }, carry: null, pileX: 270, sw: 0, swv: 0, bridge: proj.id === "kopru", dustT: 0,
      init() { say("Vinci parmağınla yönet! Kancayı parçaya götür, parça takılınca kesikli çizgili yerine taşı.", true); },
      down(x, y) { this.tgt = { x, y }; }, move(x, y) { if (pdown) this.tgt = { x, y }; },
      cur() { return bp[this.i]; },
      update(dt) {
        if (this.i >= bp.length) return; const p = this.cur();
        this.trolley = lerp(this.trolley, clamp(this.tgt.x, 220, 900), Math.min(1, dt * 4)); this.hookY = lerp(this.hookY, clamp(this.tgt.y, 110, GY - 20), Math.min(1, dt * 4));
        if (keys.ArrowLeft) this.tgt.x -= 300 * dt; if (keys.ArrowRight) this.tgt.x += 300 * dt; if (keys.ArrowUp) this.tgt.y -= 300 * dt; if (keys.ArrowDown) this.tgt.y += 300 * dt;
        const prevT = this.lastT == null ? this.trolley : this.lastT; this.swv += (-(this.sw) * 9 - (this.trolley - prevT) / Math.max(dt, .001) * .004) * dt; this.swv *= Math.pow(.4, dt); this.sw = clamp(this.sw + this.swv * dt, -.5, .5); this.lastT = this.trolley;
        const hx = this.trolley + this.sw * 30;
        if (!this.carry) { // parça yığında: alt ortası pileX, GY
          const ax = this.pileX, ay = GY - p.h - 6; if (dist(hx, this.hookY + 10, ax, ay) < 46) { this.carry = { sw: 0 }; sfx.clink(); say(pick(["Takıldı! Şimdi yerine götür.", "Klink! Parçayı kesikli çizgiye taşı.", "Kanca tuttu! Yerine götür."])); } }
        else { // taşıma
          const px = hx - p.w / 2, py = this.hookY + 20; if (Math.abs(px - p.x) < 34 && Math.abs(py - p.y) < 34) { this.placed.push(p); this.carry = null; this.i++; sfx.thud(); burst(p.x + p.w / 2, p.y + p.h, ["#D8C8B0", "#fff"], 14, 300); floatTxt(p.x + p.w / 2, p.y - 10, pick(["Tam yerine!", "Süper!", "Harika!"]), "#FFE14A"); if (this.i >= bp.length) taskDone(proj.id === "kopru" ? "Köprü tamam! Şimdi yolunu düzeltelim." : proj.id === "park" ? "Oyun parkı kuruldu!" : proj.id === "kule" ? "Kule göğe uzandı!" : "Ev kuruldu! Ne güzel oldu."); else say(pick(["Bir parça daha!", "Devam usta!", "Sıradaki parçayı al."])); } }
      },
      draw() {
        drawSky(); if (this.bridge) drawRiver();
        if (proj.id === "kule" || proj.id === "ev") { ctx.fillStyle = "#B8B8C4"; ctx.fillRect(proj.id === "kule" ? 510 : 450, GY - 8, proj.id === "kule" ? 220 : 340, 12); }
        if (proj.id === "park") { ell(ctx, 620, GY + 8, 90, 16, 0, "#F2D58A", 3); }
        for (const p of this.placed) drawPiece(ctx, p, pieceCol(p));
        const p = this.cur(); if (p) drawPiece(ctx, p, null, .7 + .3 * Math.sin(clock * 5), true);
        // yığın alanı
        box(ctx, this.pileX - 80, GY - 8, 160, 12, 4, "#8A5A2E", 2.5);
        const hx = drawCrane(this.tx, this.trolley, this.hookY, this.carry ? { sw: this.sw } : { sw: this.sw });
        if (p) { if (this.carry) { const pp = { k: p.k, x: hx - p.w / 2, y: this.hookY + 20, w: p.w, h: p.h }; ctx.strokeStyle = "#3A3A3A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, this.hookY + 18); ctx.lineTo(pp.x + 6, pp.y); ctx.moveTo(hx, this.hookY + 18); ctx.lineTo(pp.x + pp.w - 6, pp.y); ctx.stroke(); drawPiece(ctx, pp, pieceCol(p)); }
          else drawPiece(ctx, { k: p.k, x: this.pileX - p.w / 2, y: GY - p.h - 6, w: p.w, h: p.h }, pieceCol(p)); }
        txt((this.i) + "/" + bp.length, 480, 30, 24, "#fff");
        if (idleT > 4 && p) { if (!this.carry) drawHand(this.pileX + 10, GY - p.h - 10); else drawHand(p.x + p.w / 2 + 10, p.y + p.h / 2 + 10); }
      }
    };
    return t;
  }

  // SİLİNDİR
  function mkRoller() {
    const L = 1900, bumps = []; for (let i = 0; i < 40; i++) bumps.push({ x: 300 + i * 38 + rnd(-8, 8), h: rnd(10, 22) });
    const t = { type: "roller", x: 160, v: 0, cam: 0, rot: 0, bumps, total: bumps.reduce((a, b) => a + b.h, 0),
      init() { say(proj.id === "kopru" ? "Köprünün yolu tümsek tümsek! Silindirle üstünden geçip düzleştir." : "Parkın yolunu düzleyelim! Silindiri tümseklerin üstünden geçir.", true); },
      down() {}, move() {},
      update(dt) { const right = keys.ArrowRight || btnHeld === "R", left = keys.ArrowLeft || btnHeld === "L"; const acc = right ? 200 : left ? -200 : 0; this.v += acc * dt; this.v *= Math.pow(right || left ? .6 : .2, dt); this.v = clamp(this.v, -170, 200); this.x = clamp(this.x + this.v * dt, 120, L - 100); this.rot += this.v * dt / 40; engine(Math.abs(this.v) / 200 + (right || left ? .2 : 0));
        const dx = this.x + 70; for (const b of this.bumps) if (b.h > 0 && Math.abs(b.x - dx) < 30) { const was = b.h; b.h = Math.max(0, b.h - dt * 60); if (was > 0 && b.h === 0) { sfx.bump(); for (let k = 0; k < 4; k++) parts.push({ x: b.x - this.cam, y: GY - 6, vx: rnd(-40, 40), vy: rnd(-80, -20), life: .5, c: "#8A8A94", s: 3, g: 300 }); } }
        const left2 = this.bumps.reduce((a, b) => a + b.h, 0); if (left2 <= .5 && !this.done) { engine(0); taskDone("Yol pürüzsüz oldu! Arabalar artık rahat gider."); }
        this.cam = clamp(this.x - 300, 0, L - W); },
      draw() {
        drawSkyScroll(this.cam); if (proj.id === "kopru") { ctx.fillStyle = "rgba(77,163,224,.6)"; ctx.fillRect(0, GY + 30, W, H); }
        ctx.fillStyle = "#3A3A44"; ctx.fillRect(0, GY - 4, W, 30); ctx.fillStyle = "#C8A060"; ctx.fillRect(0, GY + 26, W, H);
        ctx.fillStyle = "#4A4A55"; for (const b of this.bumps) { const sx = b.x - this.cam; if (sx < -40 || sx > W + 40 || b.h <= 0) continue; ctx.beginPath(); ctx.moveTo(sx - 22, GY - 3); ctx.quadraticCurveTo(sx, GY - 3 - b.h * 2, sx + 22, GY - 3); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.setLineDash([24, 20]); ctx.lineDashOffset = this.cam; ctx.beginPath(); ctx.moveTo(0, GY + 12); ctx.lineTo(W, GY + 12); ctx.stroke(); ctx.setLineDash([]);
        drawRoller(this.x - this.cam, GY, this.rot);
        btns = []; bigBtn(80, 520, 56, "◀", "L"); bigBtn(880, 520, 56, "▶", "R"); if (idleT > 3) drawHand(880, 560);
        const left2 = this.bumps.reduce((a, b) => a + b.h, 0); box(ctx, 300, 18, 360, 22, 11, "rgba(255,255,255,.8)", 3); box(ctx, 304, 22, Math.max(14, 352 * (1 - left2 / this.total)), 14, 7, "#3FB34D");
      }
    };
    return t;
  }

  // BOYA
  function mkPaint() {
    const bp = proj.bp, cols = bp.map((p) => pieceCol(p)), t = { type: "paint", sel: 0, cols, painted: new Set(), anim: bp.map(() => 1), done2: false,
      init() { say("Şimdi en güzel kısım: boya! Aşağıdan bir renk seç, sonra binanın parçalarına dokun.", true); },
      down(x, y) {
        for (let i = 0; i < PAINTS.length; i++) { const px = 200 + i * 64; if (dist(x, y, px, 545) < 28) { this.sel = i; sfx.click(); say(["Kırmızı!", "Turuncu!", "Sarı!", "Yeşil!", "Mavi!", "Mor!", "Pembe!", "Beyaz!"][i]); return; } }
        if (this.painted.size >= 2 && dist(x, y, 870, 545) < 50) { this.finish(); return; }
        for (let i = bp.length - 1; i >= 0; i--) { const p = bp[i]; if (x > p.x - 6 && x < p.x + p.w + 6 && y > p.y - 6 && y < p.y + p.h + 6 && (p.k !== "swing" || y > p.y + p.h - 26)) { this.cols[i] = PAINTS[this.sel]; this.painted.add(i); this.anim[i] = 0; sfx.paint(); burst(x, y, [PAINTS[this.sel], "#fff"], 10, 200); if (this.painted.size === 2) say("Çok güzel! Bitince sağdaki tamam düğmesine bas."); return; } }
      },
      move() {}, finish() { if (this.done2) return; this.done2 = true; S.done[proj.id] = { cols: this.cols }; save(); taskDone("Bina tamamlandı! Şehrine eklendi."); },
      update(dt) { for (let i = 0; i < this.anim.length; i++) this.anim[i] = Math.min(1, this.anim[i] + dt * 3); },
      draw() {
        drawSky(); if (proj.id === "kopru") drawRiver(); if (proj.id === "park") ell(ctx, 620, GY + 8, 90, 16, 0, "#F2D58A", 3);
        bp.forEach((p, i) => { drawPiece(ctx, p, this.cols[i]); if (this.anim[i] < 1) { ctx.save(); ctx.globalAlpha = 1 - this.anim[i]; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h / 2, (1 - this.anim[i]) * 60, 0, TAU); ctx.fill(); ctx.restore(); } });
        box(ctx, 160, 512, 560, 66, 33, "rgba(255,255,255,.85)", 3);
        PAINTS.forEach((c, i) => { const px = 200 + i * 64, s = i === this.sel; circle(ctx, px, 545 - (s ? 6 : 0), s ? 26 : 22, c, 3); if (s) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, 539, 30, 0, TAU); ctx.stroke(); } });
        // fırça
        ctx.save(); ctx.translate(mouse.x, mouse.y); ctx.rotate(.6); ctx.fillStyle = "#8A5A2E"; ctx.fillRect(-4, 0, 8, 40); ctx.fillStyle = "#C8C8D0"; ctx.fillRect(-7, -8, 14, 10); ctx.fillStyle = PAINTS[this.sel]; rr(ctx, -9, -26, 18, 20, 6); ctx.fill(); ctx.restore();
        if (this.painted.size >= 2) { circle(ctx, 870, 545, 44, "#3FB34D", 4); txt("✓", 870, 546, 40, "#fff"); }
        if (idleT > 4) drawHand(bp[0].x + bp[0].w / 2, bp[0].y + bp[0].h / 2);
      }
    };
    return t;
  }

  const MAKERS = { dig: mkDig, drive: mkDrive, concrete: mkConcrete, crane: mkCrane, roller: mkRoller, paint: mkPaint };
  function startProject(i) { proj = PROJECTS[i]; stepI = 0; S.last = i; save(); scene = "task"; say(proj.intro, true); startStep(); }
  function startStep() { T = MAKERS[proj.steps[stepI]](); idleT = 0; parts = []; floats = []; btnHeld = null; setTimeout(() => { if (T && T.init) T.init(); }, fast ? 0 : (stepI === 0 ? 3500 : 300)); if (fast) T.init(); }
  function nextStep() { stepI++; if (stepI >= proj.steps.length) { scene = "celebrate"; celebrate = 0; sfx.yay(); say(proj.n + " bitti! Şehrine bak, ne kadar güzel!", true); return; } startStep(); }

  /* ---------- şehir ---------- */
  const PLOTS = [{ x: 40, y: 250, s: .42 }, { x: 260, y: 330, s: .38 }, { x: 520, y: 260, s: .4 }, { x: 740, y: 220, s: .45 }];
  function drawTown() {
    drawSky();
    ctx.fillStyle = "#5DAF45"; ctx.fillRect(0, GY - 6, W, 10);
    ctx.fillStyle = "#6A6A74"; ctx.fillRect(0, GY + 40, W, 40); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.setLineDash([24, 20]); ctx.beginPath(); ctx.moveTo(0, GY + 60); ctx.lineTo(W, GY + 60); ctx.stroke(); ctx.setLineDash([]);
    btns = [];
    PROJECTS.forEach((p, i) => {
      const done = S.done[p.id], unlocked = i === 0 || S.done[PROJECTS[i - 1].id], pl = PLOTS[i], cx = pl.x + 100;
      ctx.save(); ctx.translate(pl.x, 0); const s = pl.s; ctx.translate(0, GY); ctx.scale(s, s); ctx.translate(-430, -GY);
      if (done) { if (p.id === "kopru") { ctx.save(); ctx.translate(0, 0); drawRiver(); ctx.restore(); } if (p.id === "park") ell(ctx, 620, GY + 8, 90, 16, 0, "#F2D58A", 3); p.bp.forEach((q, k) => drawPiece(ctx, q, done.cols[k])); }
      ctx.restore();
      if (!done) { box(ctx, cx - 70, GY - 120, 140, 110, 12, unlocked ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.4)", 3); txt(unlocked ? "🏗️" : "🔒", cx, GY - 80, 38, "#fff", "center", false); txt(p.n, cx, GY - 34, 20, unlocked ? "#3A2410" : "#6A6A6A", "center", false); if (unlocked) { cone(cx - 80, GY); cone(cx + 80, GY); } }
      else txt(p.n, cx, GY + 20, 18, "#fff");
      if (unlocked) btns.push({ x: cx, y: GY - 80, r: 90, fn: () => { sfx.click(); startProject(i); } });
    });
    const n = Object.keys(S.done).length; box(ctx, 330, 16, 300, 44, 22, "rgba(255,255,255,.9)", 3); txt("Şehrim · " + n + "/4 yapı", 480, 38, 22, "#3A2410", "center", false);
    const nextI = PROJECTS.findIndex((p) => !S.done[p.id]); if (nextI >= 0 && idleT > 2) drawHand(PLOTS[nextI].x + 110, GY - 60);
  }

  /* ---------- döngü ---------- */
  function update(dt) {
    clock += dt; idleT += dt; flash = Math.max(0, flash - dt);
    for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; } parts = parts.filter((p) => p.life > 0 && p.y < H + 20);
    for (const f of floats) f.t += dt; floats = floats.filter((f) => f.t < 1.4);
    if (scene === "task" && T) { T.update(dt); if (T.done) { nextT -= dt; if (nextT <= 0) { T = null; engine(0); nextStep(); } } }
    if (scene === "celebrate") { celebrate += dt; if (Math.random() < dt * 8) burst(rnd(100, 860), rnd(80, 260), ["#FFD23F", "#FF7AA2", "#7FD0FF", "#7AE06A", "#fff"], 12, 120); if (celebrate > 4.5) { scene = "town"; idleT = 0; const n = Object.keys(S.done).length; say(n >= 4 ? "Bütün şehri sen kurdun! Bir binaya dokunup yeniden yapabilirsin." : "Şehrin büyüyor! Sıradaki yapı için şantiyeye dokun."); } }
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); if (!bgCv) renderBg();
    if (scene === "task" && T) { T.draw(); stepBar(); }
    else if (scene === "celebrate") { drawSky(); if (proj.id === "kopru") drawRiver(); if (proj.id === "park") ell(ctx, 620, GY + 8, 90, 16, 0, "#F2D58A", 3); const d = S.done[proj.id]; proj.bp.forEach((q, k) => drawPiece(ctx, q, d ? d.cols[k] : pieceCol(q))); txt(proj.n + " tamamlandı!", 480, 120, 52, "#FFD23F"); for (let k = 0; k < 3; k++) txt("⭐", 400 + k * 80, 180 + Math.sin(clock * 4 + k) * 6, 44, "#FFD23F", "center", false); }
    else drawTown();
    for (const p of parts) { ctx.globalAlpha = Math.min(1, p.life * 2); circle(ctx, p.x, p.y, p.s, p.c); } ctx.globalAlpha = 1;
    for (const f of floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4); txt(f.s, f.x, f.y - f.t * 40, 26, f.col); ctx.globalAlpha = 1; }
    if (flash > 0) { ctx.fillStyle = "rgba(255,255,255," + flash + ")"; ctx.fillRect(0, 0, W, H); }
  }
  function stepBar() {
    const n = proj.steps.length, x0 = 20; box(ctx, x0 - 6, 60, 58, n * 58 + 10, 14, "rgba(255,255,255,.75)", 3);
    proj.steps.forEach((s, i) => { const y = 92 + i * 58, on = i === stepI, dn = i < stepI; circle(ctx, x0 + 23, y, on ? 24 : 20, dn ? "#3FB34D" : on ? "#FFD23F" : "#E8E0D0", 3); txt(dn ? "✓" : { dig: "⛏", drive: "🚚", concrete: "🧱", crane: "🏗", roller: "🛞", paint: "🎨" }[s], x0 + 23, y + 1, dn ? 22 : 20, dn ? "#fff" : "#3A2410", "center", false); });
  }

  /* ---------- girdi ---------- */
  const toC = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); const p = toC(e); mouse = p; pdown = true; idleT = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    for (const b of btns) if (dist(p.x, p.y, b.x, b.y) < b.r + 6) { if (b.hold) btnHeld = b.hold; if (b.fn) b.fn(); return; }
    if (scene === "task" && T && !T.done) T.down(p.x, p.y); });
  cv.addEventListener("pointermove", (e) => { const p = toC(e); mouse = p; if (pdown) idleT = 0; if (scene === "task" && T && !T.done) T.move(p.x, p.y); });
  const up = () => { pdown = false; btnHeld = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  addEventListener("keydown", (e) => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(e.code)) { e.preventDefault(); keys[e.code] = true; idleT = 0; } });
  addEventListener("keyup", (e) => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; btnHeld = null; pdown = false; });

  /* ---------- menü ---------- */
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) speechSynthesis.cancel(); engine(0); try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };
  $("speak").onclick = () => { audio(); if (lastSay) say(lastSay); };
  $("homeBtn").onclick = () => { audio(); if (scene === "title") return; engine(0); T = null; scene = "town"; idleT = 0; say("Şehrine döndün. Bir şantiyeye dokun."); };
  $("play").onclick = () => { audio(); $("title").hidden = true; const n = Object.keys(S.done).length; if (n === 0) startProject(0); else { scene = "town"; say("Tekrar hoş geldin usta! Sıradaki yapı için şantiyeye dokun."); } };
  $("reset").onclick = () => { if (confirm("Bütün binalar silinsin mi?")) { S = { done: {}, last: -1 }; save(); $("reset").hidden = true; $("play").textContent = "▶ İşe başla"; } };
  if (Object.keys(S.done).length) { $("reset").hidden = false; $("play").textContent = "▶ Devam et"; }
  function drawLogo() { const c = $("logoCv"), x = c.getContext("2d"); x.clearRect(0, 0, 440, 180); const old = ctx; ctx = x; x.save(); x.translate(-40, -122); x.scale(.62, .62); const arm = ik({ x: 196, y: GY - 96 }, { x: 400, y: GY - 150 }, 170, 150); arm.bucketAng = -.4; drawExcavator(150, arm, 1, 0); x.restore(); x.save(); x.translate(150, -94); x.scale(.55, .55); drawTruck(240, GY, 0, 1, 0, 0); x.restore(); ctx = old; }

  /* ---------- ölçek ---------- */
  const stage = $("stage"), screen = $("screen");
  function fit() { const w = screen.clientWidth, h = screen.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screen); fit();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!fast) update(dt); draw(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame); renderBg();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLogo); drawLogo();

  window.__mi = { goStep(pi, si) { proj = PROJECTS[pi]; stepI = si; scene = "task"; startStep(); }, get T() { return T; }, get S() { return S; }, get scene() { return scene; }, get stepI() { return stepI; }, startProject, update, draw, setFast(v) { fast = v; }, keys, set btnHeld(v) { btnHeld = v; }, set pdown(v) { pdown = v; }, PROJECTS };
})();
