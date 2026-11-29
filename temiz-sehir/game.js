(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "temiz-sehir";

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q, when) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when || ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    horn() { const t = now(); tone(392, .25, "square", .08, t); tone(494, .25, "square", .06, t); tone(392, .3, "square", .08, t + .3); tone(494, .3, "square", .06, t + .3); },
    lift() { tone(180, .8, "sawtooth", .03, 0, 320); }, dump() { const t = now(); for (let i = 0; i < 5; i++) noise(.08, .15, 600 + Math.random() * 800, 1.5, t + i * .07); },
    pick() { tone(880, .08, "triangle", .07); tone(1320, .1, "triangle", .06, now() + .06); },
    good() { const t = now(); [784, 988, 1319].forEach((f, i) => tone(f, .14, "triangle", .08, t + i * .07)); }, bad() { tone(260, .18, "sine", .07, 0, 200); },
    meow() { tone(700, .3, "sine", .06, 0, 500); }, pop() { tone(520, .08, "sine", .08, 0, 1040); }, tap() { tone(700, .05, "triangle", .05); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); }
  };
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find(v => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let bubble = null;
  function say(t, quiet) { bubble = { t, time: 0 }; if (quiet || !canSpeak || muted || !trVoice || fast) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.15; speechSynthesis.speak(u); } catch (e) {} }
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  const CAT = [
    { n: "Plastik", c: "#F2C230", d: "#B88A10", say: "sarı" }, { n: "Kağıt", c: "#3A86E0", d: "#1E569E", say: "mavi" },
    { n: "Cam", c: "#3DAE5A", d: "#237A3A", say: "yeşil" }, { n: "Organik", c: "#A8724A", d: "#6A4426", say: "kahverengi" }
  ];
  const ITEMS = [
    { k: "pet", c: 0, n: "plastik şişe" }, { k: "cup", c: 0, n: "yoğurt kabı" }, { k: "bag", c: 0, n: "plastik poşet" },
    { k: "news", c: 1, n: "gazete" }, { k: "box", c: 1, n: "karton kutu" }, { k: "pbag", c: 1, n: "kağıt torba" },
    { k: "bottle", c: 2, n: "cam şişe" }, { k: "jar", c: 2, n: "cam kavanoz" },
    { k: "banana", c: 3, n: "muz kabuğu" }, { k: "apple", c: 3, n: "elma koçanı" }, { k: "egg", c: 3, n: "yumurta kabuğu" }
  ];
  const LEVELS = [
    { cats: [0, 1], bins: 3, litter: 2 }, { cats: [0, 1], bins: 3, litter: 2, cat: 1 }, { cats: [0, 1, 2], bins: 4, litter: 3 }, { cats: [0, 1, 2], bins: 4, litter: 3, cat: 1 },
    { cats: [0, 1, 2, 3], bins: 4, litter: 3 }, { cats: [0, 1, 2, 3], bins: 5, litter: 4, cat: 1 }, { cats: [0, 1, 2, 3], bins: 5, litter: 4 }, { cats: [0, 1, 2, 3], bins: 5, litter: 4, cat: 1 }
  ];
  const DECOS = [
    { k: "tree", n: "Ağaç" }, { k: "flowers", n: "Çiçekler" }, { k: "bench", n: "Bank" }, { k: "fountain", n: "Fıskiye" },
    { k: "swing", n: "Salıncak" }, { k: "slide", n: "Kaydırak" }, { k: "birdhouse", n: "Kuş evi" }, { k: "balloon", n: "Balonlar" }, { k: "lamp", n: "Fener" }, { k: "pond", n: "Gölet" }
  ];
  let store = { stars: [], decos: [] };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  const unlocked = i => i === 0 || (store.stars[i - 1] || 0) > 0;

  // ---------- çizim yardımcıları ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function ell(x, y, a, b, c, r) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, r || 0, 0, 7); ctx.fill(); }
  function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
  function recycle(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = 3 * s; ctx.lineCap = "round"; for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.arc(0, 0, 9 * s, -.3, .9); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); const a = .9, px = Math.cos(a) * 9 * s, py = Math.sin(a) * 9 * s; ctx.moveTo(px + 4 * s, py - 1 * s); ctx.lineTo(px - 3 * s, py + 4 * s); ctx.lineTo(px - 2 * s, py - 4 * s); ctx.fill(); } ctx.restore(); }
  function drawItem(k, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s); ctx.lineJoin = "round"; ctx.lineCap = "round";
    const out = () => { ctx.strokeStyle = "rgba(40,30,30,.55)"; ctx.lineWidth = 2; ctx.stroke(); };
    if (k === "pet") { ctx.fillStyle = "rgba(150,210,240,.9)"; rr(-11, -18, 22, 38, 8); ctx.fill(); out(); ctx.fillStyle = "#3A86E0"; ctx.fillRect(-6, -26, 12, 9); ctx.fillStyle = "#E8503A"; ctx.fillRect(-11, -4, 22, 10); ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(-7, -14, 4, 28); }
    else if (k === "cup") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(14, -14); ctx.lineTo(10, 16); ctx.lineTo(-10, 16); ctx.closePath(); ctx.fill(); out(); ctx.fillStyle = "#F27AB0"; ctx.fillRect(-12, -6, 24, 9); ctx.fillStyle = "#ddd"; rr(-16, -18, 32, 5, 2); ctx.fill(); }
    else if (k === "bag") { ctx.fillStyle = "#F2F2F2"; ctx.beginPath(); ctx.moveTo(-16, -8); ctx.quadraticCurveTo(-20, 18, 0, 18); ctx.quadraticCurveTo(20, 18, 16, -8); ctx.closePath(); ctx.fill(); out(); ctx.strokeStyle = "#ccc"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-8, -10, 6, Math.PI, 0); ctx.moveTo(14, -10); ctx.arc(8, -10, 6, 0, Math.PI, true); ctx.stroke(); ctx.fillStyle = "#3DAE5A"; ctx.font = "700 9px sans-serif"; ctx.textAlign = "center"; ctx.fillText("☺", 0, 8); }
    else if (k === "news") { ctx.fillStyle = "#F2EEE4"; rr(-18, -14, 36, 28, 2); ctx.fill(); out(); ctx.fillStyle = "#888"; ctx.fillRect(-14, -10, 28, 5); for (let i = 0; i < 4; i++) ctx.fillRect(-14, -1 + i * 4, i % 2 ? 12 : 28, 2); ctx.fillStyle = "#bbb"; ctx.fillRect(2, -1, 12, 10); }
    else if (k === "box") { ctx.fillStyle = "#D8A86A"; ctx.fillRect(-16, -10, 32, 24); out(); ctx.fillStyle = "#C8945A"; ctx.beginPath(); ctx.moveTo(-16, -10); ctx.lineTo(-10, -18); ctx.lineTo(22, -18); ctx.lineTo(16, -10); ctx.fill(); ctx.strokeStyle = "#A87A4A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 14); ctx.stroke(); }
    else if (k === "pbag") { ctx.fillStyle = "#C89A62"; ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(14, -16); ctx.lineTo(16, 18); ctx.lineTo(-16, 18); ctx.closePath(); ctx.fill(); out(); ctx.strokeStyle = "#A87A4A"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = -14; i <= 14; i += 4) ctx.lineTo(i, -16 + (i / 4 % 2 ? 3 : 0)); ctx.stroke(); }
    else if (k === "bottle") { ctx.fillStyle = "rgba(60,170,90,.85)"; ctx.beginPath(); ctx.moveTo(-5, -26); ctx.lineTo(5, -26); ctx.lineTo(5, -12); ctx.quadraticCurveTo(12, -8, 12, 0); ctx.lineTo(12, 20); ctx.lineTo(-12, 20); ctx.lineTo(-12, 0); ctx.quadraticCurveTo(-12, -8, -5, -12); ctx.closePath(); ctx.fill(); out(); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(-8, -2, 4, 18); ctx.fillStyle = "#F2EEE4"; ctx.fillRect(-12, 4, 24, 8); }
    else if (k === "jar") { ctx.fillStyle = "rgba(200,230,240,.85)"; rr(-14, -12, 28, 30, 7); ctx.fill(); out(); ctx.fillStyle = "#E8503A"; rr(-12, -20, 24, 9, 3); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(-9, -6, 4, 18); }
    else if (k === "banana") { ctx.fillStyle = "#F2D23A"; ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(-18, 0, -16, 16); ctx.lineTo(-10, 16); ctx.quadraticCurveTo(-8, 2, 0, -8); ctx.quadraticCurveTo(8, 2, 10, 16); ctx.lineTo(16, 16); ctx.quadraticCurveTo(18, 0, 0, -14); ctx.fill(); out(); ctx.fillStyle = "#8A6A2A"; ctx.fillRect(-2, -18, 4, 6); }
    else if (k === "apple") { ctx.fillStyle = "#F6EAC8"; ctx.beginPath(); ctx.moveTo(-8, -14); ctx.quadraticCurveTo(-2, 0, -8, 14); ctx.lineTo(8, 14); ctx.quadraticCurveTo(2, 0, 8, -14); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#D8303A"; ctx.beginPath(); ctx.ellipse(0, -15, 12, 5, 0, 0, 7); ctx.ellipse(0, 15, 12, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#6A4A2A"; ctx.fillRect(-1, -24, 2, 6); circ(-2, -2, 1.5, "#3A2A1A"); circ(2, 4, 1.5, "#3A2A1A"); }
    else if (k === "egg") { ctx.fillStyle = "#FBF4E8"; ctx.beginPath(); ctx.moveTo(-14, 4); ctx.quadraticCurveTo(-14, 18, 0, 18); ctx.quadraticCurveTo(14, 18, 14, 4); ctx.lineTo(9, 0); ctx.lineTo(5, 6); ctx.lineTo(0, -1); ctx.lineTo(-5, 6); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill(); out(); ctx.fillStyle = "#FBF4E8"; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(-4, -14); ctx.lineTo(2, -8); ctx.lineTo(6, -16); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  function drawBin(x, y, s, col, dcol, lid, glow) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow) { ctx.fillStyle = "rgba(255,240,120," + glow + ")"; ctx.beginPath(); ctx.ellipse(0, -10, 62, 72, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 40, 44, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-38, -30); ctx.lineTo(38, -30); ctx.lineTo(32, 40); ctx.lineTo(-32, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.12)"; for (let i = -2; i <= 2; i++) ctx.fillRect(i * 13 - 3, -22, 6, 54);
    ctx.save(); ctx.translate(-42, -30); ctx.rotate(-(lid || 0)); ctx.fillStyle = dcol; rr(0, -10, 84, 12, 5); ctx.fill(); ctx.fillRect(34, -16, 16, 7); ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(0, 6, 17, 0, 7); ctx.fill(); recycle(0, 6, 1, dcol);
    ctx.fillStyle = "#333"; circ(-26, 42, 6, "#333"); circ(26, 42, 6, "#333");
    ctx.restore();
  }
  function drawHouse(x, y, i) {
    const cols = ["#F2C6A0", "#A8D8F0", "#F8E08A", "#C8E8B0", "#F2B8C8", "#D8C8F0"], rf = ["#C8483A", "#3A6AB8", "#8A4A2A", "#4A8A4A"];
    const w = 170 + (i % 3) * 20, h = 130 + (i % 2) * 40;
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillStyle = rf[i % rf.length]; ctx.beginPath(); ctx.moveTo(x - w / 2 - 14, y - h); ctx.lineTo(x, y - h - 60); ctx.lineTo(x + w / 2 + 14, y - h); ctx.fill();
    ctx.fillStyle = "#7A4A2A"; rr(x - 18, y - 58, 36, 58, 6); ctx.fill(); circ(x + 10, y - 28, 3, "#F2C230");
    ctx.fillStyle = "#BFE8FF"; for (const dx of [-w / 2 + 22, w / 2 - 58]) { ctx.fillRect(x + dx, y - h + 26, 36, 32); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(x + dx, y - h + 26, 36, 32); ctx.beginPath(); ctx.moveTo(x + dx + 18, y - h + 26); ctx.lineTo(x + dx + 18, y - h + 58); ctx.stroke(); }
    ctx.fillStyle = "#E89AB8"; for (let k = 0; k < 4; k++) circ(x - w / 2 + 26 + k * 8, y - h + 64, 4, k % 2 ? "#F27AB0" : "#F2C230");
  }
  function drawTree(x, y, s) { ctx.fillStyle = "#7A5A3A"; ctx.fillRect(x - 6 * s, y - 50 * s, 12 * s, 50 * s); ctx.fillStyle = "#4CAE4A"; ctx.beginPath(); ctx.arc(x, y - 70 * s, 34 * s, 0, 7); ctx.arc(x - 24 * s, y - 52 * s, 24 * s, 0, 7); ctx.arc(x + 24 * s, y - 52 * s, 24 * s, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.beginPath(); ctx.arc(x - 10 * s, y - 82 * s, 12 * s, 0, 7); ctx.fill(); }
  function drawTruck(x, y, t, armA, lift) {
    ctx.save(); ctx.translate(x, y);
    // gövde
    ctx.fillStyle = "#2E8A4A"; rr(-120, -110, 150, 90, 12); ctx.fill(); ctx.fillStyle = "#3DAE5A"; rr(-116, -106, 142, 40, 10); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-45, -60, 22, 0, 7); ctx.fill(); recycle(-45, -60, 1.6, "#2E8A4A");
    // kabin
    ctx.fillStyle = "#F2C230"; rr(30, -92, 74, 72, 12); ctx.fill(); ctx.fillStyle = "#BFE8FF"; rr(52, -84, 44, 30, 8); ctx.fill();
    circ(72, -66, 9, "#F2C6A0"); ctx.fillStyle = "#E8503A"; ctx.beginPath(); ctx.arc(72, -70, 9.5, Math.PI, 0); ctx.fill(); ctx.fillRect(72, -72, 13, 3);
    ctx.fillStyle = "#FFF6C0"; rr(96, -40, 10, 10, 3); ctx.fill();
    ctx.fillStyle = "#555"; ctx.fillRect(-124, -24, 232, 10);
    // kol
    ctx.save(); ctx.translate(-130, -40); ctx.rotate(-armA); ctx.fillStyle = "#8A8A9A"; rr(-50, -6, 56, 12, 5); ctx.fill(); ctx.restore();
    // tekerlekler
    for (const wx of [-80, 60]) { ctx.save(); ctx.translate(wx, -8); ctx.rotate(t); circ(0, 0, 22, "#2A2A2A"); circ(0, 0, 10, "#BBB"); ctx.fillStyle = "#888"; ctx.fillRect(-2, -10, 4, 20); ctx.restore(); }
    ctx.restore();
  }
  function drawCat(x, y, t) { const b = Math.sin(t * 12) * 3; ell(x, y - 12, 16, 9, "#F29A3A"); circ(x + 14, y - 22, 9, "#F29A3A"); ctx.fillStyle = "#F29A3A"; ctx.beginPath(); ctx.moveTo(x + 8, y - 28); ctx.lineTo(x + 9, y - 36); ctx.lineTo(x + 14, y - 30); ctx.lineTo(x + 19, y - 36); ctx.lineTo(x + 21, y - 28); ctx.fill(); ctx.strokeStyle = "#F29A3A"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.quadraticCurveTo(x - 26, y - 26, x - 22, y - 34); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 8, y - 6); ctx.lineTo(x - 8 + b, y); ctx.moveTo(x + 8, y - 6); ctx.lineTo(x + 8 - b, y); ctx.stroke(); circ(x + 17, y - 23, 1.5, "#222"); }
  function drawDeco(k, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (k === "tree") drawTree(0, 0, 1);
    else if (k === "flowers") { ell(0, 0, 44, 10, "#6A9A3A"); for (let i = 0; i < 9; i++) { const fx = -36 + i * 9, fy = -8 - (i % 3) * 6; ctx.strokeStyle = "#3A8A3A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, 0); ctx.lineTo(fx, fy); ctx.stroke(); for (let p = 0; p < 5; p++) circ(fx + Math.cos(p * 1.26) * 4, fy + Math.sin(p * 1.26) * 4, 3, ["#F27AB0", "#F2C230", "#fff", "#9A5AD8"][i % 4]); circ(fx, fy, 2, "#F2A23A"); } }
    else if (k === "bench") { ctx.fillStyle = "#A8723A"; ctx.fillRect(-40, -30, 80, 8); ctx.fillRect(-40, -16, 80, 8); ctx.fillStyle = "#4A4A5A"; ctx.fillRect(-34, -16, 5, 16); ctx.fillRect(29, -16, 5, 16); }
    else if (k === "fountain") { ell(0, -6, 46, 14, "#8A8A9A"); ell(0, -10, 40, 10, "#7CC6EA"); ctx.fillStyle = "#9A9AAA"; ctx.fillRect(-5, -50, 10, 40); ell(0, -50, 16, 5, "#9A9AAA"); ctx.strokeStyle = "rgba(150,210,250,.9)"; ctx.lineWidth = 2.5; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -54); ctx.quadraticCurveTo(d * 20, -80 - Math.sin(t * 6) * 4, d * 30, -12); ctx.stroke(); } }
    else if (k === "swing") { ctx.strokeStyle = "#C8483A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-30, -80); ctx.lineTo(30, -80); ctx.lineTo(40, 0); ctx.stroke(); const a = Math.sin(t * 2) * .35; ctx.save(); ctx.translate(0, -80); ctx.rotate(a); ctx.strokeStyle = "#555"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-10, 56); ctx.moveTo(10, 0); ctx.lineTo(10, 56); ctx.stroke(); ctx.fillStyle = "#F2C230"; ctx.fillRect(-14, 54, 28, 6); ctx.restore(); }
    else if (k === "slide") { ctx.fillStyle = "#3A86E0"; ctx.fillRect(-40, -70, 8, 70); ctx.fillRect(-20, -70, 8, 70); ctx.fillStyle = "#F2C230"; ctx.fillRect(-42, -74, 32, 8); ctx.strokeStyle = "#E8503A"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-12, -70); ctx.quadraticCurveTo(10, -20, 44, -4); ctx.stroke(); }
    else if (k === "birdhouse") { ctx.fillStyle = "#7A5A3A"; ctx.fillRect(-3, -60, 6, 60); ctx.fillStyle = "#E8C870"; ctx.fillRect(-16, -90, 32, 30); ctx.fillStyle = "#C8483A"; ctx.beginPath(); ctx.moveTo(-22, -88); ctx.lineTo(0, -106); ctx.lineTo(22, -88); ctx.fill(); circ(0, -76, 6, "#3A2A1A"); const by = -110 + Math.sin(t * 3) * 6; ell(20, by, 7, 5, "#3A86E0"); circ(26, by - 4, 4, "#3A86E0"); ctx.fillStyle = "#F2A23A"; ctx.beginPath(); ctx.moveTo(30, by - 4); ctx.lineTo(35, by - 3); ctx.lineTo(30, by - 1); ctx.fill(); }
    else if (k === "balloon") { ["#E8503A", "#3A86E0", "#F2C230", "#9A5AD8"].forEach((c, i) => { const bx = -24 + i * 16, by = -80 - (i % 2) * 14 + Math.sin(t * 2 + i) * 3; ctx.strokeStyle = "#666"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bx, by + 14); ctx.stroke(); ell(bx, by, 11, 14, c); }); ctx.fillStyle = "#7A5A3A"; ctx.fillRect(-4, -4, 8, 6); }
    else if (k === "lamp") { ctx.fillStyle = "#3A3A4A"; ctx.fillRect(-3, -100, 6, 100); ctx.fillRect(-12, -104, 24, 6); ell(0, -112, 10, 12, "#FFF2A0"); ctx.fillStyle = "rgba(255,240,150,.25)"; ctx.beginPath(); ctx.arc(0, -112, 26, 0, 7); ctx.fill(); }
    else if (k === "pond") { ell(0, -4, 60, 16, "#5AAED8"); ell(-6, -6, 50, 11, "#7CC6EA"); ell(18, -8, 8, 4, "#4CAE4A"); const dx = Math.sin(t) * 20; ell(-10 + dx, -12, 8, 6, "#F2F2F2"); circ(-4 + dx, -18, 5, "#F2F2F2"); ctx.fillStyle = "#F2A23A"; ctx.beginPath(); ctx.moveTo(1 + dx, -18); ctx.lineTo(6 + dx, -17); ctx.lineTo(1 + dx, -15); ctx.fill(); }
    ctx.restore();
  }

  // ---------- durum ----------
  let state = "city", clock = 0, D = null, S = null, R = null, P = null, parts = [], floats = [], ptr = { x: 0, y: 0, down: false };
  const ROADY = 500;
  function startLevel(i) {
    const lv = LEVELS[i], bins = [], litter = [], houses = [];
    const len = 700 + lv.bins * 430 + 700;
    for (let k = 0; k < lv.bins; k++) { const items = []; const n = i < 2 ? 1 + (k % 2) : 2 + (k % 3 === 0 ? 1 : 0); for (let j = 0; j < n; j++) items.push(randItem(lv)); bins.push({ x: 700 + k * 430 + (k % 2) * 40, items, state: "wait", t: 0, c: lv.cats[k % lv.cats.length] }); }
    for (let k = 0; k < lv.litter; k++) litter.push({ x: 560 + Math.random() * (len - 1100), it: randItem(lv), got: false, fly: 0, rot: Math.random() * 3 });
    for (let x = 200; x < len + 400; x += 240) houses.push(x);
    D = { i, lv, len, bins, litter, houses, tx: 120, v: 0, wheel: 0, load: [], stopAt: null, arm: 0, lift: null, cat: lv.cat ? { x: 700 + Math.floor(lv.bins / 2) * 430 - 220, state: "idle", y: 0, t: 0 } : null, honk: 0, birds: [], hint: 0, end: false, endT: 0 };
    state = "drive"; parts = []; floats = [];
    say(i === 0 ? "Hadi şehri temizleyelim! Kamyon kutunun yanında durunca kutuya dokun." : "Hadi yola çıkalım!");
  }
  function randItem(lv) { const pool = ITEMS.filter(o => lv.cats.includes(o.c)); return pool[Math.floor(Math.random() * pool.length)].k; }
  const itemOf = k => ITEMS.find(o => o.k === k);
  function startSort() {
    const items = D.load.slice(); for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    S = { items, idx: 0, cur: null, drag: null, mist: 0, perMist: 0, done: 0, lids: {}, glow: -1, glowT: 0, cats: D.lv.cats, enter: 0, t: 0 };
    state = "sort"; nextItem(); say("Şimdi her çöpü doğru kutuya at!");
  }
  function nextItem() {
    if (S.idx >= S.items.length) { finishLevel(); return; }
    S.cur = { k: S.items[S.idx], x: 1060, y: 236, tx: 480, rot: 0, home: [480, 236], back: 0 }; S.perMist = 0; S.glow = -1; S.idx++;
    setTimeout(() => { if (state === "sort" && S.cur) say(itemOf(S.cur.k).n, false); }, 450);
  }
  const binPos = j => { const n = S.cats.length, gap = Math.min(220, 860 / n); return [480 + (j - (n - 1) / 2) * gap, 470]; };
  function finishLevel() {
    const st = S.mist <= 1 ? 3 : S.mist <= 4 ? 2 : 1, lit = D.litter.filter(l => l.got).length, tot = D.litter.length;
    const stars = lit < tot && st === 3 ? 2 : st;
    store.stars[D.i] = Math.max(store.stars[D.i] || 0, stars); persist();
    const pool = DECOS.map((d, i) => i).sort(() => Math.random() - .5).slice(0, 3);
    R = { stars, t: 0, mist: S.mist, lit, tot, opts: pool, chosen: -1 };
    state = "result"; sfx.win(); say(stars === 3 ? "Harika! Şehir pırıl pırıl oldu!" : "Aferin! Şehir daha temiz!");
    for (let k = 0; k < 40; k++) parts.push({ x: 480, y: 200, vx: (Math.random() - .5) * 500, vy: -Math.random() * 400, t: 0, life: 1.6, col: ["#F2C230", "#3A86E0", "#3DAE5A", "#E8503A"][k % 4], r: 4, g: 500, sq: 1 });
  }

  // ---------- giriş ----------
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const routeRect = i => ({ x: 40 + i * 112, y: 516, w: 96, h: 76 });
  const HORN = { x: 20, y: 520, w: 80, h: 70 };
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e); ptr.x = x; ptr.y = y; ptr.down = true;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (state === "city") { for (let i = 0; i < 8; i++) if (inR(x, y, routeRect(i))) { if (unlocked(i)) { sfx.tap(); startLevel(i); } else { sfx.bad(); say("Önce önceki turu bitir!"); } return; } return; }
    if (state === "drive") return driveTap(x, y);
    if (state === "sort") { const c = S.cur; if (c && !c.back && c.x > 300 && Math.hypot(x - c.x, y - c.y) < 70) { S.drag = { dx: c.x - x, dy: c.y - y }; sfx.pick(); } return; }
    if (state === "result") { if (R.t < 1.2) return; for (let j = 0; j < 3; j++) { const r = { x: 210 + j * 190, y: 330, w: 160, h: 150 }; if (inR(x, y, r)) { R.chosen = R.opts[j]; sfx.pop(); state = "place"; P = { k: DECOS[R.chosen].k, t: 0 }; say(DECOS[R.chosen].n + "! Şehirde bir yer seç."); return; } } return; }
    if (state === "place") { if (y > 330 && y < 500) { store.decos.push({ k: P.k, x, y: Math.max(380, Math.min(490, y)) }); persist(); sfx.good(); for (let k = 0; k < 16; k++) parts.push({ x, y: y - 30, vx: (Math.random() - .5) * 200, vy: -Math.random() * 200, t: 0, life: .9, col: "#F2C230", r: 3, g: 300 }); state = "city"; P = null; } return; }
  });
  cv.addEventListener("pointermove", e => { const [x, y] = toC(e); ptr.x = x; ptr.y = y; if (state === "sort" && S.drag && S.cur) { S.cur.x = x + S.drag.dx; S.cur.y = y + S.drag.dy; } });
  const up = () => { ptr.down = false; if (state === "sort" && S.drag) { S.drag = null; dropItem(); } };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  document.getElementById("homeBtn").onclick = () => { audio(); state = "city"; D = S = R = P = null; if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} };

  function driveTap(x, y) {
    if (inR(x, y, HORN)) { sfx.horn(); D.honk = 1; for (let k = 0; k < 5; k++) D.birds.push({ x: 300 + Math.random() * 500, y: 150 + Math.random() * 100, vx: 80 + Math.random() * 80, vy: -60 - Math.random() * 60, t: 0 }); if (D.cat && D.cat.state === "cross") { D.cat.state = "run"; sfx.meow(); } return; }
    const camX = D.tx - 300;
    for (const l of D.litter) { if (l.got) continue; const sx = l.x - camX; if (Math.hypot(x - sx, y - 432) < 44) { l.got = true; l.fly = .01; l.sx = sx; sfx.pick(); D.load.push(l.it); floats.push({ x: sx, y: 400, t: 0, m: "+1 ⭐" }); return; } }
    if (D.stopAt) { const b = D.stopAt, sx = b.x - camX; if (b.state === "wait" && Math.abs(x - sx) < 70 && y > 330 && y < 470) { b.state = "lift"; b.t = 0; sfx.lift(); D.hint = 0; } }
  }
  function dropItem() {
    const c = S.cur; let hit = -1, bd = 1e9;
    S.cats.forEach((cat, j) => { const [bx, by] = binPos(j), d = Math.hypot(c.x - bx, c.y - (by - 30)); if (d < bd) { bd = d; hit = j; } });
    if (bd > 150 || c.y < 300) { c.back = .01; return; }
    const ok = S.cats[hit] === itemOf(c.k).c;
    if (ok) {
      S.lids[hit] = 1; sfx.good(); S.done++; const [bx, by] = binPos(hit); c.fall = { x: bx, y: by - 40, t: 0 };
      for (let k = 0; k < 12; k++) parts.push({ x: bx, y: by - 50, vx: (Math.random() - .5) * 220, vy: -Math.random() * 220, t: 0, life: .7, col: CAT[S.cats[hit]].c, r: 3, g: 400 });
      floats.push({ x: bx, y: by - 110, t: 0, m: "⭐" });
      if (Math.random() < .5) setTimeout(() => say(["Aferin!", "Süper!", "Doğru!", "Harika!"][Math.floor(Math.random() * 4)]), 100);
    } else {
      S.mist++; S.perMist++; sfx.bad(); c.back = .01; const right = S.cats.indexOf(itemOf(c.k).c); S.glow = right; S.glowT = 3;
      say("Hımm, bu " + CAT[itemOf(c.k).c].n.toLowerCase() + ". " + CAT[itemOf(c.k).c].say[0].toUpperCase() + CAT[itemOf(c.k).c].say.slice(1) + " kutuya at!");
    }
  }

  // ---------- güncelleme ----------
  function update(dt) {
    clock += dt; if (bubble) bubble.time += dt;
    parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; return p.t < p.life; });
    floats = floats.filter(f => (f.t += dt) < 1.2);
    if (state === "drive") updDrive(dt);
    else if (state === "sort") updSort(dt);
    else if (state === "result") R.t += dt;
    else if (state === "place") P.t += dt;
  }
  function updDrive(dt) {
    const d = D;
    // durma noktası
    const next = d.bins.find(b => b.state !== "done");
    let target = 150;
    if (next && next.x - (d.tx - 130) < 260) { const gap = next.x - (d.tx - 130); target = Math.max(45, gap * 1.6); if (gap < 6) { target = 0; d.v = Math.min(d.v, 20); d.stopAt = next; } }
    else d.stopAt = null;
    if (d.cat) { const c = d.cat; c.t += dt; if (c.state === "idle" && c.x - (d.tx + 110) < 220) { c.state = "cross"; c.y = 0; sfx.meow(); say("Dur! Kedi geçiyor."); } if (c.state === "cross" || c.state === "run") { target = 0; c.y += dt * (c.state === "run" ? 160 : 55); if (c.y > 120) { c.state = "gone"; } } }
    if (d.end) target = 0;
    d.v += (target - d.v) * Math.min(1, dt * 3); d.tx += d.v * dt; d.wheel += d.v * dt / 22;
    if (d.stopAt && d.stopAt.state === "wait") { d.hint += dt; }
    // kutu kaldırma
    for (const b of d.bins) if (b.state === "lift") {
      b.t += dt; d.arm = Math.min(1, b.t / .6) * (b.t < 1.6 ? 1 : Math.max(0, 1 - (b.t - 1.6) / .5));
      if (b.t > .9 && !b.dumped) { b.dumped = true; sfx.dump(); b.items.forEach((k, i) => { d.load.push(k); parts.push({ x: b.x, y: 280, vx: -60 + i * 30, vy: -120, t: 0, life: .8, item: k, g: 600, world: 1 }); }); }
      if (b.t > 2.2) { b.state = "done"; d.arm = 0; floats.push({ x: b.x - (d.tx - 300), y: 330, t: 0, m: "+" + b.items.length + " ⭐" }); }
    }
    for (const l of d.litter) if (l.fly) l.fly += dt;
    for (const b of d.birds) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    d.birds = d.birds.filter(b => b.t < 3);
    if (!d.end && d.tx > d.len - 200) { d.end = true; d.endT = 0; }
    if (d.end) { d.endT += dt; if (d.endT > 1.4) startSort(); }
  }
  function updSort(dt) {
    S.t += dt; if (S.glowT > 0) S.glowT -= dt;
    for (const k in S.lids) { S.lids[k] -= dt * 2.5; if (S.lids[k] <= 0) delete S.lids[k]; }
    const c = S.cur; if (!c) return;
    if (c.fall) { c.fall.t += dt; const t = Math.min(1, c.fall.t / .35); c.x += (c.fall.x - c.x) * t; c.y += (c.fall.y - c.y) * t; if (c.fall.t > .4) { S.cur = null; setTimeout(() => { if (state === "sort") nextItem(); }, 250); } return; }
    if (!S.drag) {
      if (c.back) { c.back += dt; c.x += (c.home[0] - c.x) * Math.min(1, dt * 8); c.y += (c.home[1] - c.y) * Math.min(1, dt * 8); if (c.back > .5) c.back = 0; }
      else if (Math.abs(c.x - c.tx) > 1) { c.x += (c.tx - c.x) * Math.min(1, dt * 4); c.rot = Math.sin(clock * 3) * .08; }
    }
    if (S.perMist >= 2 && S.glow < 0) { S.glow = S.cats.indexOf(itemOf(c.k).c); S.glowT = 99; }
  }

  // ---------- çizim ----------
  function drawSky(dark) {
    const g = ctx.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, "#7EC8F0"); g.addColorStop(1, "#D8F0FC"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 440);
    ctx.fillStyle = "#FFF2A0"; circ(820, 80, 40, "#FFF2A0");
    ctx.fillStyle = "rgba(255,255,255,.85)"; for (let k = 0; k < 4; k++) { const x = ((k * 280 + clock * 10) % 1200) - 120, y = 60 + (k % 2) * 50; ctx.beginPath(); ctx.ellipse(x, y, 60, 18, 0, 0, 7); ctx.ellipse(x + 34, y - 12, 34, 18, 0, 0, 7); ctx.fill(); }
    if (dark > 0) { ctx.fillStyle = "rgba(120,110,90," + dark + ")"; ctx.fillRect(0, 0, W, 440); }
  }
  function drawDrive() {
    const d = D, camX = d.tx - 300;
    drawSky(0);
    ctx.fillStyle = "#9AD8F0"; for (let k = -1; k < 6; k++) { const x = k * 260 - (camX * .3) % 260; ctx.fillStyle = "#B8E0F0"; ctx.fillRect(x, 230, 120, 210); ctx.fillRect(x + 140, 280, 90, 160); }
    for (let i = 0; i < d.houses.length; i++) { const sx = d.houses[i] - camX; if (sx < -150 || sx > W + 150) continue; drawHouse(sx, 400, i); if (i % 2) drawTree(sx + 120, 400, .8); }
    // tesis
    { const sx = d.len - camX + 60; if (sx < W + 300) { ctx.fillStyle = "#E8E8F0"; ctx.fillRect(sx, 180, 320, 220); ctx.fillStyle = "#3DAE5A"; ctx.fillRect(sx, 160, 320, 30); ctx.fillStyle = "#4A4A5A"; ctx.fillRect(sx + 40, 260, 140, 140); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx + 250, 280, 40, 0, 7); ctx.fill(); recycle(sx + 250, 280, 3, "#3DAE5A"); } }
    // kaldırım ve yol
    ctx.fillStyle = "#C8C8D0"; ctx.fillRect(0, 400, W, 40); ctx.fillStyle = "#A8A8B4"; ctx.fillRect(0, 436, W, 6);
    ctx.fillStyle = "#5A5A66"; ctx.fillRect(0, 442, W, 110); ctx.fillStyle = "#fff"; for (let x = -((camX) % 80); x < W; x += 80) ctx.fillRect(x, 500, 44, 6);
    ctx.fillStyle = "#6AB84A"; ctx.fillRect(0, 552, W, 48);
    // çöpler
    for (const l of d.litter) {
      if (l.got && l.fly > .6) continue;
      let sx = l.x - camX, sy = 430; if (l.fly) { const t = Math.min(1, l.fly / .6); sx = l.sx + (180 - l.sx) * t; sy = 430 - Math.sin(t * Math.PI) * 120 - t * 60; }
      if (sx < -40 || sx > W + 40) continue;
      if (!l.got) { ctx.fillStyle = "rgba(255,240,120," + (.35 + .25 * Math.sin(clock * 5)) + ")"; ctx.beginPath(); ctx.ellipse(sx, 430, 30, 14, 0, 0, 7); ctx.fill(); }
      drawItem(l.it, sx, sy - 6, .8, l.rot);
    }
    // kutular
    for (const b of d.bins) {
      let sx = b.x - camX, sy = 430; if (sx < -80 || sx > W + 80) continue;
      if (b.state === "done") { ctx.globalAlpha = .9; drawBin(sx, sy - 40, .55, CAT[b.c].c, CAT[b.c].d, 0); ctx.globalAlpha = 1; continue; }
      let lid = 0, rot = 0;
      if (b.state === "lift") { const t = b.t; const up = t < .9 ? Math.min(1, t / .8) : t < 1.5 ? 1 : Math.max(0, 1 - (t - 1.5) / .6); sx += 60 * up; sy -= 150 * up; rot = up > .95 && t > .9 && t < 1.5 ? -2.2 : -up * 2; lid = up * 1.5; }
      ctx.save(); ctx.translate(sx, sy - 40); ctx.rotate(rot); drawBin(0, 0, .55, CAT[b.c].c, CAT[b.c].d, lid, b === d.stopAt && b.state === "wait" ? .4 + .3 * Math.sin(clock * 6) : 0); ctx.restore();
      if (b.state === "wait") b.items.slice(0, 2).forEach((k, i) => drawItem(k, sx - 10 + i * 18, sy - 66 - i * 4, .45, i));
    }
    // kedi
    if (d.cat && (d.cat.state === "cross" || d.cat.state === "run")) drawCat(d.cat.x - camX, 560 - d.cat.y, clock);
    drawTruck(300, 540, d.wheel, d.arm * 1.2, 0);
    // el ipucu
    if (d.stopAt && d.stopAt.state === "wait" && d.hint > 1.5) { const sx = d.stopAt.x - camX, b = Math.sin(clock * 6) * 8; ctx.font = "44px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("👆", sx + 10, 380 + b); }
    for (const b of d.birds) { ctx.strokeStyle = "#3A3A4A"; ctx.lineWidth = 2.5; const f = Math.sin(b.t * 14) * 6; ctx.beginPath(); ctx.moveTo(b.x - 10, b.y + f); ctx.quadraticCurveTo(b.x - 4, b.y - 4, b.x, b.y); ctx.quadraticCurveTo(b.x + 4, b.y - 4, b.x + 10, b.y + f); ctx.stroke(); }
    // HUD
    ctx.fillStyle = "#F2A23A"; rr(HORN.x, HORN.y, HORN.w, HORN.h, 18); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("📯", HORN.x + 40, HORN.y + 36);
    ctx.fillStyle = "rgba(255,255,255,.85)"; rr(12, 12, 200, 54, 18); ctx.fill(); ctx.font = "28px sans-serif"; ctx.fillText("🚛", 44, 39); ctx.fillStyle = "#2E8A4A"; ctx.font = "700 26px Fredoka,sans-serif"; ctx.fillText(d.load.length, 96, 40); ctx.font = "26px sans-serif"; ctx.fillText("⭐", 140, 38);
    const pr = Math.min(1, d.tx / d.len); ctx.fillStyle = "rgba(255,255,255,.7)"; rr(260, 26, 440, 14, 7); ctx.fill(); ctx.fillStyle = "#3DAE5A"; rr(260, 26, 440 * pr, 14, 7); ctx.fill(); ctx.font = "26px sans-serif"; ctx.fillText("🚛", 260 + 440 * pr, 20); ctx.fillText("♻️", 716, 32);
  }
  function drawSort() {
    // iç mekân
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#DFF2E4"); g.addColorStop(1, "#B8DCC4"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.4)"; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 0, 60, 380);
    ctx.fillStyle = "#3DAE5A"; ctx.fillRect(0, 0, W, 40); ctx.fillStyle = "#fff"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("♻️  Geri Dönüşüm Tesisi", 480, 21);
    // bant
    ctx.fillStyle = "#4A4A5A"; rr(380, 262, 600, 30, 12); ctx.fill(); ctx.fillStyle = "#6A6A7A"; for (let x = 380 + ((-clock * 60) % 40 + 40) % 40; x < 980; x += 40) ctx.fillRect(x, 268, 20, 18);
    for (let x = 400; x < 980; x += 80) circ(x, 296, 8, "#333");
    // kalan çöp sayısı
    ctx.fillStyle = "rgba(255,255,255,.8)"; rr(16, 56, 200, 50, 16); ctx.fill(); ctx.font = "26px sans-serif"; ctx.fillText("🚛", 46, 81); ctx.fillStyle = "#2E8A4A"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.fillText((S.items.length - S.done) + " çöp", 130, 82);
    // kutular
    S.cats.forEach((c, j) => { const [bx, by] = binPos(j), gl = S.glow === j && S.glowT > 0 ? .4 + .35 * Math.sin(clock * 7) : 0; drawBin(bx, by, 1.15, CAT[c].c, CAT[c].d, S.lids[j] ? S.lids[j] * 1.2 : 0, gl); ctx.fillStyle = "#fff"; ctx.font = "700 16px Fredoka,sans-serif"; ctx.fillText(CAT[c].n, bx, by + 70);
      // ikon örneği
      const ex = ITEMS.find(o => o.c === c); drawItem(ex.k, bx + 30, by - 74, .5, .3); });
    // işçi
    const wx = 150, wy = 300; ell(wx, wy + 60, 30, 6, "rgba(0,0,0,.15)"); ctx.fillStyle = "#F2A23A"; rr(wx - 22, wy - 10, 44, 60, 12); ctx.fill(); circ(wx, wy - 26, 18, "#F2C6A0"); ctx.fillStyle = "#3DAE5A"; ctx.beginPath(); ctx.arc(wx, wy - 30, 19, Math.PI, 0); ctx.fill(); ctx.fillRect(wx, wy - 34, 24, 5);
    circ(wx - 6, wy - 26, 2, "#222"); circ(wx + 6, wy - 26, 2, "#222"); ctx.strokeStyle = "#8A3A2A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(wx, wy - 20, 6, .2, 2.9); ctx.stroke();
    const wave = Math.sin(clock * 4) * .4; ctx.strokeStyle = "#F2A23A"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(wx + 18, wy); ctx.lineTo(wx + 34 + Math.cos(wave) * 6, wy - 26 + Math.sin(wave) * 6); ctx.stroke();
    // çöp
    const c = S.cur;
    if (c) { if (!S.drag && !c.fall && Math.abs(c.x - c.tx) < 3) { ctx.fillStyle = "rgba(255,240,120," + (.3 + .2 * Math.sin(clock * 5)) + ")"; ctx.beginPath(); ctx.arc(c.x, c.y, 54, 0, 7); ctx.fill(); }
      const s = c.fall ? Math.max(.2, 1.6 - c.fall.t * 3) : S.drag ? 1.9 : 1.6; drawItem(c.k, c.x, c.y, s, c.rot);
      if (!S.drag && !c.fall && S.t > 4 && S.done === 0 && S.idx === 1) { ctx.font = "44px sans-serif"; ctx.fillText("👆", c.x + 20, c.y + 60 + Math.sin(clock * 5) * 10); } }
  }
  function drawCity(placing) {
    const done = store.stars.filter(Boolean).length, dirt = Math.max(0, .28 * (1 - done / 8));
    drawSky(dirt);
    // binalar arka
    for (let k = 0; k < 9; k++) { ctx.fillStyle = ["#B8D8E8", "#C8E0EC", "#A8CCE0"][k % 3]; const h = 120 + (k * 53) % 120; ctx.fillRect(k * 110 - 10, 330 - h, 96, h + 40); ctx.fillStyle = "rgba(255,255,255,.5)"; for (let w = 0; w < 6; w++) ctx.fillRect(k * 110 + 6 + (w % 2) * 40, 340 - h + Math.floor(w / 2) * 34, 22, 18); }
    for (let k = 0; k < 4; k++) drawHouse(120 + k * 240, 380, k);
    // çimen
    ctx.fillStyle = "#7CC85A"; ctx.fillRect(0, 380, W, 130); ctx.fillStyle = "#6AB84A"; for (let x = 0; x < W; x += 30) ctx.fillRect(x, 380, 14, 4);
    ctx.fillStyle = "#D8CCA8"; ctx.fillRect(0, 500, W, 100);
    // kirli çöpler (bitmemiş tur kadar)
    const left = 8 - done; for (let k = 0; k < left; k++) drawItem(ITEMS[(k * 3) % ITEMS.length].k, 60 + k * 115, 470 + (k % 2) * 14, .7, k);
    // süsler
    const ds = store.decos.slice().sort((a, b) => a.y - b.y); for (const d of ds) drawDeco(d.k, d.x, d.y, 1, clock);
    if (dirt > 0) { ctx.fillStyle = "rgba(120,110,90," + dirt * .5 + ")"; ctx.fillRect(0, 0, W, 380); }
    if (placing) return;
    ctx.fillStyle = "rgba(255,255,255,.85)"; rr(300, 14, 360, 56, 20); ctx.fill(); ctx.fillStyle = "#2E8A4A"; ctx.font = "700 30px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("♻️ Temiz Şehir", 480, 43);
    ctx.fillStyle = "rgba(60,40,20,.35)"; ctx.fillRect(0, 506, W, 94);
    for (let i = 0; i < 8; i++) {
      const r = routeRect(i), ok = unlocked(i), st = store.stars[i] || 0, b = ok && !st ? Math.sin(clock * 4) * 3 : 0;
      ctx.fillStyle = ok ? "#3DAE5A" : "#8A8A8A"; rr(r.x, r.y + b, r.w, r.h - 6, 16); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "700 24px Fredoka,sans-serif"; ctx.fillText(ok ? (i + 1) : "🔒", r.x + r.w / 2, r.y + 24 + b);
      for (let s = 0; s < 3; s++) { ctx.fillStyle = s < st ? "#F2C230" : "rgba(255,255,255,.4)"; star(r.x + r.w / 2 - 22 + s * 22, r.y + 52 + b, 9); ctx.fill(); }
    }
  }
  function drawResult() {
    drawSort(); const t = R.t; ctx.fillStyle = "rgba(20,60,30," + Math.min(.6, t) + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8E6"; rr(150, 60, 660, 470, 28); ctx.fill(); ctx.strokeStyle = "#3DAE5A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#2E8A4A"; ctx.font = "700 32px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Şehir temizlendi! 🎉", 480, 104);
    for (let k = 0; k < 3; k++) { const tt = t - .3 - k * .25; if (tt < 0) continue; if (!R["s" + k]) { R["s" + k] = 1; if (k < R.stars) sfx.star(k); } const s = Math.min(1, tt * 4) * (1 + Math.max(0, .3 - tt)); ctx.save(); ctx.translate(380 + k * 100, 180 - (k === 1 ? 12 : 0)); ctx.scale(s, s); ctx.fillStyle = k < R.stars ? "#F2C230" : "#E4DCD0"; star(0, 0, 40); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = "#5A4A2A"; ctx.font = "600 20px Fredoka,sans-serif"; ctx.fillText("Şehre ne ekleyelim? Birini seç!", 480, 290);
    if (t > 1.2) R.opts.forEach((o, j) => { const x = 210 + j * 190, y = 330, b = Math.sin(clock * 3 + j) * 4; ctx.fillStyle = "#E4F4E8"; rr(x, y + b, 160, 150, 20); ctx.fill(); ctx.strokeStyle = "#3DAE5A"; ctx.lineWidth = 3; ctx.stroke(); ctx.save(); ctx.beginPath(); rr(x, y + b, 160, 150, 20); ctx.clip(); drawDeco(DECOS[o].k, x + 80, y + 132 + b, .72, clock); ctx.restore(); ctx.fillStyle = "#2E6A3A"; ctx.font = "700 16px Fredoka,sans-serif"; ctx.fillText(DECOS[o].n, x + 80, y + 20 + b); });
  }
  function drawPlace() {
    drawCity(true);
    ctx.fillStyle = "rgba(255,255,255,.9)"; rr(250, 14, 460, 56, 20); ctx.fill(); ctx.fillStyle = "#2E8A4A"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("👆 Çimende bir yere dokun", 480, 43);
    ctx.fillStyle = "rgba(255,255,200," + (.15 + .1 * Math.sin(clock * 5)) + ")"; ctx.fillRect(0, 380, W, 120);
    if (ptr.y > 330 && ptr.y < 500) { ctx.globalAlpha = .6; drawDeco(P.k, ptr.x, Math.max(380, Math.min(490, ptr.y)), 1, clock); ctx.globalAlpha = 1; }
  }
  function render() {
    if (state === "city") drawCity(false); else if (state === "drive") drawDrive(); else if (state === "sort") drawSort(); else if (state === "result") drawResult(); else if (state === "place") drawPlace();
    for (const p of parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      if (p.item) { const camX = D ? D.tx - 300 : 0; drawItem(p.item, p.x - camX + (p.t * -120), p.y, .5, p.t * 6); continue; }
      ctx.globalAlpha = a; ctx.fillStyle = p.col; if (p.sq) ctx.fillRect(p.x - 4, p.y - 3, 8, 6); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    for (const f of floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); ctx.font = "700 24px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(40,80,40,.7)"; ctx.strokeText(f.m, f.x, f.y - f.t * 40); ctx.fillStyle = "#FFE27A"; ctx.fillText(f.m, f.x, f.y - f.t * 40); }
    ctx.globalAlpha = 1;
    if (bubble && bubble.time < 4 && state !== "city") { const a = Math.min(1, bubble.time / .2, (4 - bubble.time) / .4); ctx.globalAlpha = a; ctx.font = "600 18px Fredoka,sans-serif"; const w = Math.min(700, ctx.measureText(bubble.t).width + 34); const y = state === "drive" ? 92 : state === "sort" ? 140 : 574; ctx.fillStyle = "rgba(30,70,40,.85)"; rr(480 - w / 2, y - 18, w, 36, 18); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(bubble.t, 480, y + 1, 680); ctx.globalAlpha = 1; }
  }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__ts = {
    get state() { return state; }, get D() { return D; }, get S() { return S; }, get R() { return R; }, store: () => store, ITEMS, CAT, LEVELS, startLevel, update, render, setFast(v) { fast = v; },
    step(sec) { for (let t = 0; t < sec; t += 1 / 30) update(1 / 30); },
    tapBin() { if (D.stopAt && D.stopAt.state === "wait") { D.stopAt.state = "lift"; D.stopAt.t = 0; return true; } return false; },
    // doğru (ya da yanlış) kutuya bırak
    sortCur(wrong) { const c = S.cur; if (!c || c.fall) return false; const want = itemOf(c.k).c; let j = S.cats.indexOf(want); if (wrong) j = (j + 1) % S.cats.length; const [bx, by] = binPos(j); c.x = bx; c.y = by - 30; dropItem(); return true; },
    choose(j) { R.chosen = R.opts[j]; state = "place"; P = { k: DECOS[R.chosen].k, t: 0 }; }, place(x, y) { store.decos.push({ k: P.k, x, y }); persist(); state = "city"; P = null; }
  };
})();
