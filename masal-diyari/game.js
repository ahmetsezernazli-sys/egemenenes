/* Masal Diyarı — tüm aile için karo döşeme oyunu */
(function () {
  "use strict";
  const W = 960, H = 600, T = 72, TS = 144, TAU = Math.PI * 2, OL = "#2A2018";
  const VCX = 368, VCY = 318;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "masal-diyari";
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  const key = (x, y) => x + "," + y;
  const rotArr = (e, r) => { const o = []; for (let i = 0; i < 4; i++) o[(i + r) % 4] = e[i]; return o; };
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- veri ---------- */
  const TER = {
    G: { n: "Çayır", c: "#93CF5A", d: "#73B043" },
    F: { n: "Orman", c: "#4E9C3E", d: "#2F6E2A" },
    W: { n: "Tarla", c: "#EDCB5E", d: "#CDA43C" },
    S: { n: "Nehir", c: "#4AA6E0", d: "#2D7FB8" },
    V: { n: "Köy", c: "#DDBB8E", d: "#B89065" },
    M: { n: "Dağ", c: "#AFA79E", d: "#7E7670" }
  };
  const LANDS = [
    { n: "Yeşil Vadi", sub: "Çayır, orman, tarla", col: "#4F9E36", ter: { G: 4, F: 3, W: 2.5 }, river: 0, kale: 0, start: { e: ["G", "F", "G", "W"] },
      intro: "Büyük fırtına masal diyarını dağıttı! Ben Bilge Baykuş. Karoları birlikte yerleştirip diyarı yeniden kuralım. Çayırı çayıra, ormanı ormana ekleyin!" },
    { n: "Nehir Kıyısı", sub: "Nehirler akmalı", col: "#2E7FC0", ter: { G: 4, F: 3, W: 2 }, river: .3, kale: 0, start: { e: ["G", "S", "F", "S"] },
      intro: "Nehir perisi suyunu kaybetmiş! Nehir karoları yalnızca nehre bağlanır. Nehri uzatın, akışı kesmeyin." },
    { n: "Köy Yolu", sub: "Köyleri kapat", col: "#B8743A", ter: { G: 3.5, F: 2.5, W: 2, V: 2.6 }, river: .2, kale: 0, start: { e: ["V", "G", "S", "G"] },
      intro: "Köylüler evlerine dönmek istiyor. Bir köyün bütün kenarlarını kapatırsanız köy tamamlanır, büyük bonus kazanırsınız!" },
    { n: "Kale Tepesi", sub: "Kaleyi uyandır", col: "#7A5FB0", ter: { G: 3, F: 2.5, W: 1.6, V: 1.8, M: 2.2 }, river: .17, kale: .07, start: { e: ["G", "F", "V", "M"], c: "kale" },
      intro: "Dağların ardında eski kale uyuyor. Bir kalenin çevresindeki sekiz yerin hepsini doldurun, kale uyansın!" }
  ];
  const LEVELS = [
    { land: 0, n: "İlk Karolar", deck: 20, qp: .16, bias: null, thr: [35, 55, 75], owl: "Karoyu ⟳ ile çevir, yeşil parlayan bir yere koy. Uyan her kenar 1 puan!" },
    { land: 0, n: "Orman Yolu", deck: 25, qp: .22, bias: "F", thr: [50, 75, 100], owl: "Bayraklı karolar görev getirir: o alanı yazan sayıya kadar büyütün, karo hediye kazanın!" },
    { land: 0, n: "Hasat Şenliği", deck: 30, qp: .22, bias: "W", thr: [60, 95, 130], owl: "Üç ya da dört kenarı birden uyan bir yer bulursanız bir karo hediye gelir!" },
    { land: 1, n: "Nehir Doğuyor", deck: 24, qp: .18, bias: "S", thr: [40, 60, 85], owl: "Nehir kenarı sadece nehre değebilir. Nehirsiz kenar da nehre değemez." },
    { land: 1, n: "İki Kıyı", deck: 28, qp: .22, bias: null, thr: [50, 75, 100], owl: "Bir karo hiçbir yere uymazsa onu cebe koyup sonra kullanabilirsiniz." },
    { land: 1, n: "Büyük Şelale", deck: 32, qp: .24, bias: "S", thr: [55, 90, 130], owl: "Uzun bir nehir kurun! Nehir görevleri en çok puanı verir." },
    { land: 2, n: "İlk Ev", deck: 26, qp: .2, bias: "V", thr: [45, 70, 100], owl: "Köyün kenarlarını başka köy karolarıyla kapatın. Kapanan köy her karo için 2 puan verir!" },
    { land: 2, n: "Kasaba", deck: 30, qp: .22, bias: null, thr: [50, 85, 125], owl: "Büyük köyler daha çok puan verir ama kapatması zordur. Dikkatli seçin!" },
    { land: 2, n: "Panayır Günü", deck: 34, qp: .24, bias: "V", thr: [60, 95, 130], owl: "Panayır için bütün diyar burada! Görevleri tamamlayıp karo kazanın, oyunu uzatın." },
    { land: 3, n: "Dağ Eteği", deck: 28, qp: .2, bias: "M", thr: [40, 65, 92], owl: "Dağlar da birleşmeyi sever. Kalenin çevresini doldurursanız 8 puan!" },
    { land: 3, n: "Kale Kapısı", deck: 32, qp: .22, bias: null, thr: [45, 80, 120], owl: "Kale karoları da destede. Her kaleyi tamamen çevrelemeye çalışın." },
    { land: 3, n: "Taç Töreni", deck: 38, qp: .24, bias: null, thr: [60, 100, 140], owl: "Son bölüm! Diyarın bütün güzelliklerini birleştirin, taç sizin olsun." }
  ];
  const PCOL = ["#E8463F", "#2E86DE", "#F2A61E", "#8E5CC9"];
  const SEATS = [{ k: "h", n: "👤 İnsan" }, { k: "c", n: "🤖 Bilgisayar" }, { k: "u", n: "🧠 Usta" }, { k: "x", n: "✖ Kapalı" }];

  /* ---------- kayıt ---------- */
  let cfg = { names: ["Egemen", "Enes", "Annem", "Babam"], on: [true, true, true, true], help: [true, false, false, false], seats: ["h", "h", "c", "x"], rland: 0, rlen: 0, stars: {}, best: {}, seen: {} };
  try { const c = JSON.parse(localStorage.getItem(SAVE) || "null"); if (c && c.names) cfg = Object.assign(cfg, c); } catch (e) {}
  const saveCfg = () => { try { localStorage.setItem(SAVE, JSON.stringify(cfg)); } catch (e) {} };
  const unlocked = (i) => i === 0 || (cfg.stars[i - 1] || 0) >= 1;

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .35; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
  const sfx = {
    place() { noise(.08, .14, 700, 1.5); tone(150, .12, "sine", .12, 0, 90); },
    match(i) { tone(PENTA[Math.min(7, i)], .22, "triangle", .07, now() + .05 + i * .07); },
    perfect() { const t = now(); [784, 988, 1175, 1568].forEach((f, i) => { tone(f, .3, "triangle", .08, t + .1 + i * .07); tone(f * 2, .2, "sine", .03, t + .1 + i * .07); }); },
    quest() { const t = now(); [[523, 0], [659, .1], [784, .2], [1047, .32], [1319, .46]].forEach(([f, d]) => { tone(f, .35, "square", .045, t + d); tone(f / 2, .35, "triangle", .06, t + d); }); },
    village() { const t = now(); [1047, 1319, 1568, 1319, 1568, 2093].forEach((f, i) => tone(f, .5, "sine", .06, t + i * .09)); },
    kale() { const t = now(); [[392, 0], [392, .15], [523, .3], [659, .5], [784, .7]].forEach(([f, d]) => tone(f, .4, "sawtooth", .04, t + d)); noise(.6, .05, 200, .5); },
    rot() { tone(900, .05, "square", .03); noise(.04, .05, 3000, 2); },
    no() { tone(200, .14, "square", .05); tone(150, .16, "square", .04, now() + .08); },
    turn() { tone(660, .1, "triangle", .05); tone(990, .12, "triangle", .04, now() + .08); },
    swap() { noise(.15, .08, 1800, 1); tone(500, .1, "triangle", .05, 0, 800); },
    gift() { const t = now(); [1319, 1568, 2093].forEach((f, i) => tone(f, .2, "sine", .06, t + .3 + i * .06)); },
    star(i) { tone([784, 988, 1319][i], .4, "triangle", .1); tone([1568, 1976, 2637][i], .3, "sine", .04); },
    win() { const t = now(); [[523, 0], [659, .14], [784, .28], [1047, .44], [988, .62], [1047, .76], [1319, .92]].forEach(([f, d]) => { tone(f, .35, "triangle", .09, t + d); tone(f / 2, .35, "sine", .05, t + d); }); },
    wind() { noise(.7, .08, 600, .7); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // sakin 3/4 masal ezgisi
  const SONG = { bpm: 92, lead: [72, 0, 76, 79, 0, 76, 74, 0, 72, 74, 0, 0, 76, 0, 79, 81, 0, 79, 76, 0, 74, 72, 0, 0, 69, 0, 72, 74, 0, 72, 76, 0, 74, 72, 0, 0],
    bass: [48, 55, 60, 48, 55, 60, 43, 50, 55, 43, 50, 55, 45, 52, 57, 45, 52, 57, 41, 48, 53, 43, 50, 55, 45, 52, 57, 41, 48, 53, 43, 50, 55, 48, 55, 60] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || !G || G.over || document.hidden) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 36; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.8, "triangle", .025, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d * 1.4, "sine", .05, mNext, 0, mus); mStep++; mNext += d; } }, 90);
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find((v) => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  function speak(t) { if (!canSpeak || muted || !trVoice || fast) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/[⟳⟲★⭐]/g, "")); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.1; speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- karolar ---------- */
  function wpick(o) { let s = 0; for (const k in o) s += o[k]; let r = Math.random() * s; for (const k in o) { r -= o[k]; if (r <= 0) return k; } return Object.keys(o)[0]; }
  function groups(e) {
    const g = [0, 1, 2, 3], find = (i) => g[i] === i ? i : (g[i] = find(g[i])), uni = (a, b) => { g[find(a)] = find(b); };
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      if (e[i] !== e[j]) continue;
      if (e[i] === "S") { uni(i, j); continue; }
      let a1 = false, a2 = false;
      for (let k = i + 1; k < j; k++) if (e[k] === "S") a1 = true;
      for (let k = j + 1; k < i + 4; k++) if (e[k % 4] === "S") a2 = true;
      if (!a1 || !a2) uni(i, j);
    }
    return g.map((_, i) => find(i));
  }
  function makeTile(land) {
    const L = LANDS[land]; let e;
    const a = wpick(L.ter); let b = wpick(L.ter); if (b === a) b = wpick(L.ter);
    if (Math.random() < L.river) {
      const r = Math.random(), s = r < .42 ? [1, 0, 1, 0] : r < .84 ? [1, 1, 0, 0] : r < .95 ? [1, 0, 0, 0] : [1, 1, 1, 0];
      e = s.map((v) => v ? "S" : (Math.random() < .65 ? a : b));
    } else {
      const r = Math.random(), c = wpick(L.ter);
      e = r < .14 ? [a, a, a, a] : r < .46 ? [a, a, a, b] : r < .72 ? [a, a, b, b] : r < .8 ? [a, b, a, b] : [a, a, b, c];
    }
    e = rotArr(e, ri(0, 3));
    const t = { e, c: null, q: null, v: ri(0, 99999) };
    if (L.kale && Math.random() < L.kale) { t.c = "kale"; t.e = e.map((x) => x === "S" ? "G" : x); }
    return t;
  }
  function addQuest(t, bias, land) {
    const ter = [...new Set(t.e)];
    const qt = (bias && ter.includes(bias) && Math.random() < .7) ? bias : pick(ter);
    t.q = { t: qt, k: ri(2, 4) + (Math.random() < .3 ? 1 : 0) };
  }
  function buildDeck(land, n, qp, bias) {
    const d = []; for (let i = 0; i < n; i++) { const t = makeTile(land); if (!t.c && i > 1 && Math.random() < qp) addQuest(t, bias, land); d.push(t); }
    // ilk görev erken gelsin
    if (qp > 0 && !d.slice(0, 5).some((t) => t.q)) { const t = d[ri(2, 4)]; if (!t.c) addQuest(t, bias, land); }
    return d;
  }

  /* ---------- karo çizimi ---------- */
  const tcache = new Map();
  function tileCanvas(t) {
    const k = t.e.join("") + (t.c || "") + (t.v % 6);
    let c = tcache.get(k); if (c) return c;
    c = document.createElement("canvas"); c.width = c.height = TS; drawTileArt(c.getContext("2d"), t.e, t.c, t.v % 6); tcache.set(k, c); return c;
  }
  const CORN = [[0, 0], [TS, 0], [TS, TS], [0, TS]];
  const MID = [[TS / 2, 0], [TS, TS / 2], [TS / 2, TS], [0, TS / 2]];
  function tri(g, i, grow) { const a = CORN[i], b = CORN[(i + 1) % 4], m = TS / 2, k = grow || 0; g.beginPath(); g.moveTo(a[0] + (a[0] ? k : -k), a[1] + (a[1] ? k : -k)); g.lineTo(b[0] + (b[0] ? k : -k), b[1] + (b[1] ? k : -k)); g.lineTo(m, m); g.closePath(); }
  function segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
  function drawTileArt(g, e, center, variant) {
    const R = mulberry(variant * 7919 + e.join("").charCodeAt(0) * 13 + e.join("").charCodeAt(2)), m = TS / 2;
    const base = (t) => t === "S" ? TER.G.c : TER[t].c;
    // zemin üçgenleri
    for (let i = 0; i < 4; i++) { tri(g, i, 1); g.fillStyle = base(e[i]); g.fill(); }
    // farklı zeminler arasında yumuşak geçiş gölgesi
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (base(e[i]) !== base(e[j])) { const c = CORN[j]; g.strokeStyle = "rgba(40,30,10,.12)"; g.lineWidth = 3; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(m, m); g.stroke(); } }
    // doku
    for (let i = 0; i < 4; i++) {
      const t = e[i]; g.save(); tri(g, i); g.clip();
      if (t === "W") {
        const horiz = i % 2 === 0; g.strokeStyle = TER.W.d; g.lineWidth = 2.2;
        for (let s = 6; s < TS; s += 9) { g.beginPath(); if (horiz) { g.moveTo(0, s); g.lineTo(TS, s); } else { g.moveTo(s, 0); g.lineTo(s, TS); } g.stroke(); }
        g.strokeStyle = "rgba(255,245,190,.6)"; g.lineWidth = 1;
        for (let s = 9; s < TS; s += 9) { g.beginPath(); if (horiz) { g.moveTo(0, s); g.lineTo(TS, s); } else { g.moveTo(s, 0); g.lineTo(s, TS); } g.stroke(); }
      } else if (t === "F") {
        g.fillStyle = TER.F.d; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(R() * TS, R() * TS, 6 + R() * 8, 0, TAU); g.fill(); }
      } else if (t === "V") {
        g.fillStyle = "#C9A273"; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(R() * TS, R() * TS, 2 + R() * 3, 0, TAU); g.fill(); }
      } else if (t === "M") {
        g.fillStyle = "#9C948B"; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(R() * TS, R() * TS, 4 + R() * 6, 0, TAU); g.fill(); }
      } else {
        g.fillStyle = "#A6DB6C"; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(R() * TS, R() * TS, 10 + R() * 10, 5 + R() * 5, 0, 0, TAU); g.fill(); }
      }
      g.restore();
    }
    // nehir
    const sE = []; for (let i = 0; i < 4; i++) if (e[i] === "S") sE.push(i);
    const riverPath = () => {
      g.beginPath();
      if (sE.length === 2) { const a = MID[sE[0]], b = MID[sE[1]]; g.moveTo(a[0], a[1]); g.quadraticCurveTo(m, m, b[0], b[1]); }
      else for (const i of sE) { g.moveTo(MID[i][0], MID[i][1]); g.lineTo(m, m); }
    };
    if (sE.length) {
      g.lineCap = "butt"; g.lineJoin = "round";
      riverPath(); g.strokeStyle = "#E3D29A"; g.lineWidth = TS * .4; g.stroke();
      riverPath(); g.strokeStyle = "#3F95CF"; g.lineWidth = TS * .29; g.stroke();
      riverPath(); g.strokeStyle = "#5BB4EA"; g.lineWidth = TS * .2; g.stroke();
      if (sE.length !== 2) { g.fillStyle = "#E3D29A"; g.beginPath(); g.arc(m, m, TS * .25, 0, TAU); g.fill(); g.fillStyle = "#3F95CF"; g.beginPath(); g.arc(m, m, TS * .2, 0, TAU); g.fill(); g.fillStyle = "#5BB4EA"; g.beginPath(); g.arc(m, m, TS * .15, 0, TAU); g.fill(); }
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2; g.lineCap = "round";
      for (let k = 0; k < 4; k++) { const i = sE[k % sE.length], p = MID[i], f = .25 + R() * .45, x = lerp(p[0], m, f), y = lerp(p[1], m, f), hz = i % 2 === 1; g.beginPath(); if (hz) { g.moveTo(x - 5, y - 3 + R() * 6); g.lineTo(x + 5, y - 3 + R() * 6); } else { g.moveTo(x - 3 + R() * 6, y - 5); g.lineTo(x - 3 + R() * 6, y + 5); } g.stroke(); }
    }
    const nearRiver = (x, y) => { for (const i of sE) if (segDist(x, y, MID[i][0], MID[i][1], m, m) < TS * .24) return true; return sE.length && sE.length !== 2 ? Math.hypot(x - m, y - m) < TS * .3 : false; };
    // süsler
    const deco = [];
    for (let i = 0; i < 4; i++) {
      const t = e[i]; if (t === "S") continue;
      const A = CORN[i], B = CORN[(i + 1) % 4];
      const n = t === "F" ? 8 : t === "G" ? 7 : t === "V" ? 3 : t === "M" ? 2 : 2;
      for (let k = 0; k < n * 3 && deco.filter((d) => d.i === i).length < n; k++) {
        let r1 = R(), r2 = R(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
        let x = A[0] + r1 * (B[0] - A[0]) + r2 * (m - A[0]), y = A[1] + r1 * (B[1] - A[1]) + r2 * (m - A[1]);
        const cx = (A[0] + B[0] + m) / 3, cy = (A[1] + B[1] + m) / 3; x = lerp(cx, x, .82); y = lerp(cy, y, .82);
        if (nearRiver(x, y) || (center && Math.hypot(x - m, y - m) < TS * .3)) continue;
        const sep = t === "V" ? 26 : t === "M" ? 34 : 13;
        if (deco.some((d) => Math.hypot(d.x - x, d.y - y) < sep)) continue;
        deco.push({ i, t, x, y, r: R() });
      }
    }
    deco.sort((a, b) => a.y - b.y);
    for (const d of deco) {
      if (d.t === "F") { if (d.r < .35) pine(g, d.x, d.y, .9 + d.r * .4); else tree(g, d.x, d.y, .85 + d.r * .4, d.r); }
      else if (d.t === "G") { if (d.r < .3) flower(g, d.x, d.y, ["#FFFFFF", "#FFE066", "#FF8FB1", "#B98CFF"][Math.floor(d.r * 13) % 4]); else tuft(g, d.x, d.y); }
      else if (d.t === "W") { if (d.r < .45) hay(g, d.x, d.y); }
      else if (d.t === "V") house(g, d.x, d.y, .95 + d.r * .25, ["#D9534F", "#E8803A", "#B5523B", "#3E7CB1"][Math.floor(d.r * 17) % 4]);
      else if (d.t === "M") peak(g, d.x, d.y, 1 + d.r * .3);
    }
    if (center === "kale") castle(g, m, m + 4, 1);
    // kenar
    g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 3; g.beginPath(); g.moveTo(1.5, TS - 2); g.lineTo(1.5, 1.5); g.lineTo(TS - 2, 1.5); g.stroke();
    g.strokeStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.moveTo(TS - 1.5, 2); g.lineTo(TS - 1.5, TS - 1.5); g.lineTo(2, TS - 1.5); g.stroke();
  }
  function tree(g, x, y, k, r) {
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x + 2, y + 2, 9 * k, 4 * k, 0, 0, TAU); g.fill();
    g.fillStyle = "#6B4524"; g.fillRect(x - 1.5 * k, y - 6 * k, 3 * k, 7 * k);
    g.fillStyle = r > .7 ? "#2E7D32" : "#357F2E"; g.beginPath(); g.arc(x, y - 10 * k, 9 * k, 0, TAU); g.fill();
    g.fillStyle = r > .7 ? "#4CAF50" : "#5AA83A"; g.beginPath(); g.arc(x - 2.5 * k, y - 12.5 * k, 5.5 * k, 0, TAU); g.fill();
    g.strokeStyle = "rgba(20,40,10,.5)"; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 10 * k, 9 * k, 0, TAU); g.stroke();
  }
  function pine(g, x, y, k) {
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x + 2, y + 2, 7 * k, 3 * k, 0, 0, TAU); g.fill();
    g.fillStyle = "#5A3A1E"; g.fillRect(x - 1.5 * k, y - 4 * k, 3 * k, 5 * k);
    for (let i = 0; i < 3; i++) { const yy = y - 4 * k - i * 6 * k, w = (9 - i * 2.2) * k; g.fillStyle = i % 2 ? "#2E6B34" : "#24592B"; g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x + w, yy); g.lineTo(x, yy - 10 * k); g.closePath(); g.fill(); }
  }
  function tuft(g, x, y) { g.strokeStyle = "#5E9E36"; g.lineWidth = 1.6; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 4, y - 5); g.moveTo(x, y); g.lineTo(x, y - 6); g.moveTo(x + 3, y); g.lineTo(x + 4, y - 5); g.stroke(); }
  function flower(g, x, y, c) { g.strokeStyle = "#4E8E2E"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y + 3); g.lineTo(x, y - 2); g.stroke(); g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 2.6, y - 3 + Math.sin(a) * 2.6, 1.9, 0, TAU); g.fill(); } g.fillStyle = "#F5B400"; g.beginPath(); g.arc(x, y - 3, 1.5, 0, TAU); g.fill(); }
  function hay(g, x, y) { g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(x + 2, y + 2, 8, 3, 0, 0, TAU); g.fill(); g.fillStyle = "#D9A93A"; g.beginPath(); g.moveTo(x - 7, y + 1); g.quadraticCurveTo(x - 7, y - 11, x, y - 12); g.quadraticCurveTo(x + 7, y - 11, x + 7, y + 1); g.closePath(); g.fill(); g.strokeStyle = "#A8781F"; g.lineWidth = 1; g.stroke(); g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y - 5); g.stroke(); }
  function house(g, x, y, k, roof) {
    g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(x + 3, y + 2, 12 * k, 4 * k, 0, 0, TAU); g.fill();
    g.fillStyle = "#F6EAD2"; g.fillRect(x - 9 * k, y - 11 * k, 18 * k, 12 * k);
    g.fillStyle = "#E0CFAE"; g.fillRect(x + 3 * k, y - 11 * k, 6 * k, 12 * k);
    g.fillStyle = roof; g.beginPath(); g.moveTo(x - 11 * k, y - 10 * k); g.lineTo(x, y - 20 * k); g.lineTo(x + 11 * k, y - 10 * k); g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,20,10,.55)"; g.lineWidth = 1; g.stroke(); g.strokeRect(x - 9 * k, y - 11 * k, 18 * k, 12 * k);
    g.fillStyle = "#7A4A26"; g.fillRect(x - 2.5 * k, y - 6 * k, 5 * k, 7 * k);
    g.fillStyle = "#8FD0F0"; g.fillRect(x - 7.5 * k, y - 8 * k, 3.5 * k, 3.5 * k); g.fillRect(x + 4 * k, y - 8 * k, 3.5 * k, 3.5 * k);
  }
  function peak(g, x, y, k) {
    g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(x + 3, y + 1, 18 * k, 4 * k, 0, 0, TAU); g.fill();
    g.fillStyle = "#8C847C"; g.beginPath(); g.moveTo(x - 17 * k, y); g.lineTo(x, y - 26 * k); g.lineTo(x + 17 * k, y); g.closePath(); g.fill();
    g.fillStyle = "#6F6862"; g.beginPath(); g.moveTo(x, y - 26 * k); g.lineTo(x + 17 * k, y); g.lineTo(x + 3 * k, y); g.closePath(); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(x - 6.5 * k, y - 16 * k); g.lineTo(x, y - 26 * k); g.lineTo(x + 6.5 * k, y - 16 * k); g.lineTo(x + 3 * k, y - 18 * k); g.lineTo(x, y - 15 * k); g.lineTo(x - 3 * k, y - 18 * k); g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,30,20,.45)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 17 * k, y); g.lineTo(x, y - 26 * k); g.lineTo(x + 17 * k, y); g.stroke();
  }
  function castle(g, x, y, k, awake) {
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(x + 3, y + 6 * k, 30 * k, 9 * k, 0, 0, TAU); g.fill();
    g.fillStyle = "#93CF5A"; g.beginPath(); g.ellipse(x, y + 3 * k, 31 * k, 12 * k, 0, 0, TAU); g.fill();
    const wall = "#D8D2C8", sh = "#B5ADA2";
    g.fillStyle = wall; g.fillRect(x - 18 * k, y - 16 * k, 36 * k, 20 * k);
    for (let i = 0; i < 5; i++) g.fillRect(x - 18 * k + i * 8 * k, y - 20 * k, 4.5 * k, 4 * k);
    g.fillStyle = sh; g.fillRect(x + 6 * k, y - 16 * k, 12 * k, 20 * k);
    g.fillStyle = "#6B4524"; g.beginPath(); g.moveTo(x - 5 * k, y + 4 * k); g.lineTo(x - 5 * k, y - 5 * k); g.arc(x, y - 5 * k, 5 * k, Math.PI, 0); g.lineTo(x + 5 * k, y + 4 * k); g.closePath(); g.fill();
    for (const s of [-1, 1]) {
      const tx = x + s * 21 * k;
      g.fillStyle = s < 0 ? wall : sh; g.fillRect(tx - 6 * k, y - 26 * k, 12 * k, 30 * k);
      g.fillStyle = awake ? "#F2C230" : "#3E6FB0"; g.beginPath(); g.moveTo(tx - 8 * k, y - 25 * k); g.lineTo(tx, y - 38 * k); g.lineTo(tx + 8 * k, y - 25 * k); g.closePath(); g.fill();
      g.fillStyle = awake ? "#FFE27A" : "#5A4A3A"; g.fillRect(tx - 2 * k, y - 18 * k, 4 * k, 6 * k);
    }
    g.strokeStyle = "#5A3A1E"; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(x - 21 * k, y - 38 * k); g.lineTo(x - 21 * k, y - 47 * k); g.stroke();
    g.fillStyle = awake ? "#E8463F" : "#C9C2B8"; g.beginPath(); g.moveTo(x - 21 * k, y - 47 * k); g.lineTo(x - 12 * k, y - 44 * k); g.lineTo(x - 21 * k, y - 41 * k); g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,30,20,.5)"; g.lineWidth = 1; g.strokeRect(x - 18 * k, y - 16 * k, 36 * k, 20 * k);
  }
  function icon(g, t, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = TER[t].c; g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.fill(); g.stroke();
    if (t === "G") flower(g, 0, 3, "#FFFFFF");
    else if (t === "F") tree(g, 0, 8, .62, .5);
    else if (t === "W") { hay(g, 0, 6); }
    else if (t === "S") { g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.moveTo(-7, -1); g.quadraticCurveTo(-3.5, -5, 0, -1); g.quadraticCurveTo(3.5, 3, 7, -1); g.stroke(); g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(-2.5, 0, 1, 4); g.quadraticCurveTo(4, 7, 7, 4); g.stroke(); }
    else if (t === "V") house(g, 0, 7, .6, "#D9534F");
    else if (t === "M") peak(g, 0, 7, .48);
    g.restore();
  }
  function drawOwl(g, x, y, s, blink) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 30, 22, 5, 0, 0, TAU); g.fill();
    g.fillStyle = "#8A5A34"; g.beginPath(); g.moveTo(-14, -22); g.lineTo(-20, -36); g.lineTo(-4, -26); g.closePath(); g.fill(); g.beginPath(); g.moveTo(14, -22); g.lineTo(20, -36); g.lineTo(4, -26); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(0, 2, 22, 28, 0, 0, TAU); g.fill();
    g.fillStyle = "#F3DDB4"; g.beginPath(); g.ellipse(0, 10, 13, 17, 0, 0, TAU); g.fill();
    g.strokeStyle = "#D2B184"; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-4 + i * 4, 6 + i % 2 * 6, 3, .2, Math.PI - .2); g.stroke(); }
    g.fillStyle = "#6E4526"; g.beginPath(); g.ellipse(-20, 6, 7, 16, .25, 0, TAU); g.fill(); g.beginPath(); g.ellipse(20, 6, 7, 16, -.25, 0, TAU); g.fill();
    for (const sx of [-9, 9]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(sx, -12, 9, 0, TAU); g.fill(); g.strokeStyle = "#C9A26E"; g.lineWidth = 2; g.stroke(); if (blink) { g.strokeStyle = "#2A1A10"; g.beginPath(); g.moveTo(sx - 5, -12); g.lineTo(sx + 5, -12); g.stroke(); } else { g.fillStyle = "#2A1A10"; g.beginPath(); g.arc(sx + 1, -11, 4.5, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(sx + 2.5, -13, 1.6, 0, TAU); g.fill(); } }
    g.fillStyle = "#F2A23A"; g.beginPath(); g.moveTo(-4, -4); g.lineTo(4, -4); g.lineTo(0, 3); g.closePath(); g.fill();
    g.fillStyle = "#F2A23A"; for (const sx of [-7, 7]) { g.beginPath(); g.ellipse(sx, 29, 5, 2.5, 0, 0, TAU); g.fill(); }
    // küçük taç
    g.fillStyle = "#FFD23F"; g.strokeStyle = "#B07A10"; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, -26); g.lineTo(-8, -33); g.lineTo(-4, -29); g.lineTo(0, -35); g.lineTo(4, -29); g.lineTo(8, -33); g.lineTo(8, -26); g.closePath(); g.fill(); g.stroke();
    g.restore();
  }

  /* ---------- oyun durumu ---------- */
  let G = null;
  let B = new Map();
  const cur = () => G.players[G.pi];
  function region(x, y, e) {
    const seen = new Set(), tiles = new Set(); let open = 0; const ter = B.get(key(x, y)).e[e]; const st = [[x, y, e]];
    while (st.length) {
      const [cx, cy, ce] = st.pop(), nk = cx + "," + cy + "," + ce; if (seen.has(nk)) continue; seen.add(nk);
      const tk = key(cx, cy), t = B.get(tk); tiles.add(tk);
      for (let j = 0; j < 4; j++) if (j !== ce && t.grp[j] === t.grp[ce]) st.push([cx, cy, j]);
      const nx = cx + DX[ce], ny = cy + DY[ce], nt = B.get(key(nx, ny));
      if (!nt) open++; else if (nt.e[(ce + 2) % 4] === ter) st.push([nx, ny, (ce + 2) % 4]);
    }
    return { seen, size: tiles.size, open, ter };
  }
  const qPts = (q) => 4 + q.need * 2;
  function surrounded(x, y) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && !B.has(key(x + dx, y + dy))) return false; return true; }
  function filledAround(x, y) { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && B.has(key(x + dx, y + dy))) n++; return n; }
  function evalPlace(x, y, tl, rot, commit) {
    const k = key(x, y); if (B.has(k)) return null;
    const es = rotArr(tl.e, rot); let n = 0, m = 0;
    for (let d = 0; d < 4; d++) { const nb = B.get(key(x + DX[d], y + DY[d])); if (!nb) continue; n++; const a = es[d], b = nb.e[(d + 2) % 4]; if ((a === "S") !== (b === "S")) return null; if (a === b) m++; }
    if (!n) return null;
    const tmp = { x, y, e: es, grp: groups(es), c: tl.c, v: tl.v };
    B.set(k, tmp);
    const res = { x, y, rot, m, n, pts: m, bonus: 0, perfect: false, quests: [], newQuest: null, villages: [], kales: [], extra: 0, regs: null };
    if (n >= 2 && m === n) { res.bonus = n; res.pts += n; if (n >= 3) res.perfect = true; }
    const regs = [], gs = new Set();
    for (let e = 0; e < 4; e++) { if (gs.has(tmp.grp[e])) continue; gs.add(tmp.grp[e]); regs.push(region(x, y, e)); }
    for (const q of G.quests) { if (q.done || q.fail) continue; const r = regs.find((r) => r.seen.has(q.x + "," + q.y + "," + q.e)); if (r && r.size >= q.n) res.quests.push(q); }
    if (tl.q) { const e = es.indexOf(tl.q.t), r = regs.find((r) => r.seen.has(x + "," + y + "," + e)); res.newQuest = { x, y, e, t: tl.q.t, n: r.size + tl.q.k, need: tl.q.k, done: false, fail: false }; }
    for (const r of regs) if (r.ter === "V" && r.open === 0 && r.size >= 2) res.villages.push(r.size);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = B.get(key(x + dx, y + dy)); if (t && t.c === "kale" && !t.kd && surrounded(x + dx, y + dy)) res.kales.push(t); }
    for (const q of res.quests) res.pts += qPts(q);
    for (const s of res.villages) res.pts += s * 2;
    res.pts += res.kales.length * 8;
    if (G.mode === "story") res.extra = res.quests.length + res.villages.length + (res.perfect ? 1 : 0);
    res.regs = regs;
    if (!commit) B.delete(k); else res.tile = tmp;
    return res;
  }
  function allMoves(tl) {
    const out = [];
    for (const k of G.front) { const [x, y] = k.split(",").map(Number); for (let r = 0; r < 4; r++) { const res = evalPlace(x, y, tl, r, false); if (res) out.push(res); } }
    return out;
  }
  function heur(r, usta) {
    let h = r.pts + r.extra * 2.2;
    if (usta) {
      // açık görev alanını büyütmek
      for (const q of G.quests) { if (q.done || q.fail) continue; if (r.regs && r.regs.some((g) => g.seen.has(q.x + "," + q.y + "," + q.e))) h += .9; }
      // kale çevresine yakın
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = B.get(key(r.x + dx, r.y + dy)); if (t && t.c === "kale" && !t.kd) h += .6; }
      // köy kenarını açık bırakmak riskli
      if (r.regs) for (const g of r.regs) if (g.ter === "V" && g.open > 2) h -= .3 * (g.open - 2);
    }
    return h;
  }
  function refreshMoves() {
    G.moves = G.tile ? allMoves(G.tile) : [];
    G.moveMap = new Map(); for (const r of G.moves) G.moveMap.set(r.x + "," + r.y + "," + r.rot, r);
    const best = G.moves.slice().sort((a, b) => heur(b, true) - heur(a, true));
    G.best = best;
    const seen = new Set(); G.top = [];
    for (const r of best) { const k = key(r.x, r.y); if (seen.has(k)) continue; seen.add(k); G.top.push(r); if (G.top.length >= 3) break; }
  }
  function newGame(opt) {
    B = new Map();
    const land = opt.land, L = LANDS[land];
    G = { mode: opt.mode, lvl: opt.lvl, land, players: opt.players, pi: 0, deck: opt.deck, tile: null, rot: 0, sel: null, hover: null, quests: [], front: new Set(), score: 0,
      st: { edge: 0, bonus: 0, quest: 0, village: 0, kale: 0, perfect: 0, qdone: 0, vdone: 0, kdone: 0, gift: 0, lost: 0 }, time: 0, pops: [], parts: [], over: false, endT: -1,
      cam: { x: T / 2, y: T / 2, z: 1.2 }, camT: { x: T / 2, y: T / 2, z: 1.2 }, manual: false, tip: null, tipQ: [], banner: null, cpuT: 0, cpuMv: null, rotAnim: 0, tileIn: 0, turns: 0, total: opt.deck.length, flash: 0, seen: {} };
    const st = { e: L.start.e.slice(), c: L.start.c || null, v: 7, grp: groups(L.start.e), x: 0, y: 0, t0: -1, by: -1 };
    B.set("0,0", st); updFront(0, 0);
    startTurn(); autoCam(true);
  }
  function updFront(x, y) { G.front.delete(key(x, y)); for (let d = 0; d < 4; d++) { const k = key(x + DX[d], y + DY[d]); if (!B.has(k)) G.front.add(k); } }
  function startTurn() {
    const p = cur(); p.swapped = false;
    if (!G.tile) {
      if (G.deck.length) G.tile = G.deck.shift();
      else if (p.res) { G.tile = p.res; p.res = null; }
      else { endGame(); return; }
    }
    G.rot = 0; G.sel = null; G.tileIn = G.time; G.cpuMv = null;
    refreshMoves();
    if (!G.moves.length) {
      if (p.res) { const t = G.tile; G.tile = p.res; p.res = t; refreshMoves(); if (G.moves.length) { tip("Bu karo hiçbir yere uymadı, ceptekiyle değiştirdim."); p.swapped = true; } }
      if (!G.moves.length) { G.st.lost++; tip("Bu karo hiçbir yere uymadı, rüzgâr uçurdu!"); sfx.wind(); G.tile = null; startTurn(); return; }
    }
    if (p.help && !p.cpu && G.top[0]) G.rot = G.top[0].rot;
    if (p.cpu) G.cpuT = fast ? 0 : rnd(.75, 1.15);
  }
  function cpuChoose() {
    const p = cur(), usta = p.cpu === "u";
    const opts = [];
    const consider = (tl, useRes) => { const ms = tl === G.tile ? G.moves : allMoves(tl); for (const r of ms) opts.push({ r, h: heur(r, usta) + Math.random() * .05, useRes }); };
    consider(G.tile, false);
    if (usta && p.res && !p.swapped) consider(p.res, true);
    opts.sort((a, b) => b.h - a.h);
    if (!opts.length) return null;
    if (usta) return opts[0];
    const cut = Math.max(1, Math.ceil(opts.length * .35)); return opts[Math.floor(Math.random() * Math.random() * cut)];
  }
  function doSwap() {
    const p = cur(); if (!G.tile || p.swapped || G.over) return false;
    p.swapped = true; sfx.swap();
    if (p.res) { const t = G.tile; G.tile = p.res; p.res = t; }
    else { p.res = G.tile; G.tile = null; if (G.deck.length) G.tile = G.deck.shift(); else { G.tile = p.res; p.res = null; } }
    G.rot = 0; G.tileIn = G.time; refreshMoves();
    if (!G.moves.length && p.res) { const t = G.tile; G.tile = p.res; p.res = t; refreshMoves(); }
    if (p.help && G.top[0]) G.rot = G.top[0].rot;
    return true;
  }
  function wpos(x, y) { return { x: x * T + T / 2, y: y * T + T / 2 }; }
  function pop(x, y, txt, col, big, dl) { if (!fast) G.pops.push({ x, y, txt, col: col || "#fff", big: big || 1, t: G.time + (dl || 0) }); }
  function burst(x, y, n, cols) { if (fast) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(40, 160); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rnd(.6, 1.2), t: 0, col: pick(cols), s: rnd(2, 5) }); } }
  function place(x, y, rot) {
    if (G.over || !G.tile) return false;
    const r = evalPlace(x, y, G.tile, rot, true);
    if (!r) { sfx.no(); return false; }
    const p = cur(), tl = G.tile, t = r.tile;
    t.t0 = G.time; t.by = G.pi; t.q = null;
    updFront(x, y);
    const w = wpos(x, y);
    G.st.edge += r.m; G.st.bonus += r.bonus;
    sfx.place(); for (let i = 0; i < r.m; i++) sfx.match(i);
    if (r.m) pop(w.x, w.y - 10, "+" + (r.m + r.bonus), "#FFF6C8", 1);
    if (r.perfect) { G.st.perfect++; pop(w.x, w.y - 40, r.n === 4 ? "Mükemmel!" : "Harika uyum!", "#FFD23F", 1.4, .15); sfx.perfect(); burst(w.x, w.y, 24, ["#FFD23F", "#FFFFFF", "#FF8FB1"]); event("perfect"); }
    for (const q of r.quests) { q.done = true; q.doneT = G.time; G.st.quest += qPts(q); G.st.qdone++; const qp = wpos(q.x, q.y); pop(qp.x, qp.y - 30, "Görev! +" + qPts(q), "#7CF0A0", 1.3, .3); burst(qp.x, qp.y, 20, ["#7CF0A0", "#FFD23F", "#FFFFFF"]); }
    if (r.quests.length) { sfx.quest(); event("questDone"); }
    for (const s of r.villages) { G.st.village += s * 2; G.st.vdone++; pop(w.x, w.y - 56, "Köy tamam! +" + s * 2, "#FFB070", 1.3, .45); sfx.village(); event("village"); }
    for (const k of r.kales) { k.kd = true; k.kdT = G.time; G.st.kale += 8; G.st.kdone++; const kp = wpos(k.x, k.y); pop(kp.x, kp.y - 40, "Kale uyandı! +8", "#D9B8FF", 1.4, .5); sfx.kale(); burst(kp.x, kp.y, 30, ["#FFD23F", "#D9B8FF", "#FFFFFF"]); event("kale"); }
    if (r.newQuest) {
      G.quests.push(r.newQuest); event("quest");
      const rg = region(r.newQuest.x, r.newQuest.y, r.newQuest.e); if (rg.open === 0 && rg.size < r.newQuest.n) r.newQuest.fail = true;
    }
    // kapanan görevler
    for (const q of G.quests) { if (q.done || q.fail) continue; const rg = region(q.x, q.y, q.e); if (rg.open === 0 && rg.size < q.n) { q.fail = true; q.doneT = G.time; } }
    if (r.extra) { for (let i = 0; i < r.extra; i++) G.deck.push(makeGift()); G.st.gift += r.extra; G.total += r.extra; pop(w.x, w.y + 30, "+" + r.extra + " karo 🎁", "#BFE8FF", 1.1, .6); sfx.gift(); }
    if (G.mode === "story") { G.score += r.pts; p.pts = (p.pts || 0) + r.pts; } else p.score += r.pts;
    if (tl.c === "kale") event("kaleTile");
    if (tl.e.includes("S")) event("river");
    G.tile = null; G.turns++; G.flash = G.time;
    const prev = G.pi;
    G.pi = (G.pi + 1) % G.players.length;
    startTurn();
    if (!G.over && G.players.length > 1 && G.pi !== prev && !fast) { G.banner = { t: G.time, name: cur().name, col: cur().col }; sfx.turn(); }
    if (!G.manual) autoCam(false);
    return true;
  }
  function makeGift() { const t = makeTile(G.land); if (!t.c && Math.random() < .15) addQuest(t, LEVELS[G.lvl] ? LEVELS[G.lvl].bias : null, G.land); return t; }
  function event(k) {
    if (G.seen[k]) return; G.seen[k] = 1;
    const M = { perfect: "Harika! Üç ya da dört kenar birden uydu: bonus puan ve hediye karo.", questDone: "Görev tamam! Hikâyede her görev 1 karo hediye eder.", village: "Köy kapandı! Her köy karosu 2 puan.", kale: "Kale uyandı! Kalenin çevresi tamamen doldu.",
      quest: "Bayraklı karo geldi! O alanı bayraktaki sayıya kadar büyütün.", kaleTile: "Bir kale kurdunuz. Çevresindeki 8 yerin hepsini doldurun!", river: null };
    if (M[k] && G.mode === "story") tip(M[k]);
  }
  function tip(t) { if (fast) return; G.tip = { text: t, t: G.time }; speak(t); }
  function endGame() {
    if (G.over) return; G.over = true; G.endT = G.time + (fast ? 0 : 1.4); G.tile = null;
  }
  function starsFor(sc, thr) { return sc >= thr[2] ? 3 : sc >= thr[1] ? 2 : sc >= thr[0] ? 1 : 0; }

  /* ---------- kamera ---------- */
  function bbox() { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const t of B.values()) { a = Math.min(a, t.x); b = Math.max(b, t.x); c = Math.min(c, t.y); d = Math.max(d, t.y); } return { x0: a, x1: b, y0: c, y1: d }; }
  function autoCam(snap) {
    const bb = bbox(), wc = bb.x1 - bb.x0 + 3, hc = bb.y1 - bb.y0 + 3;
    const z = clamp(Math.min(700 / (wc * T), 500 / (hc * T)), .36, 1.25);
    G.camT = { x: (bb.x0 + bb.x1 + 1) / 2 * T, y: (bb.y0 + bb.y1 + 1) / 2 * T, z };
    if (snap) G.cam = Object.assign({}, G.camT);
  }
  const toScreen = (wx, wy) => ({ x: VCX + (wx - G.cam.x) * G.cam.z, y: VCY + (wy - G.cam.y) * G.cam.z });
  const toCell = (px, py) => ({ x: Math.floor(((px - VCX) / G.cam.z + G.cam.x) / T), y: Math.floor(((py - VCY) / G.cam.z + G.cam.y) / T) });
  function zoomAt(f, px, py) {
    const c = G.camT, wx = (px - VCX) / c.z + c.x, wy = (py - VCY) / c.z + c.y;
    const z = clamp(c.z * f, .3, 1.9); c.x = wx - (px - VCX) / z; c.y = wy - (py - VCY) / z; c.z = z; G.manual = true;
  }

  /* ---------- güncelleme ---------- */
  function update(dt) {
    if (!G) return;
    G.time += dt;
    const k = 1 - Math.pow(.0015, dt);
    G.cam.x = lerp(G.cam.x, G.camT.x, k); G.cam.y = lerp(G.cam.y, G.camT.y, k); G.cam.z = lerp(G.cam.z, G.camT.z, k);
    G.rotAnim *= Math.pow(.0005, dt);
    for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
    G.parts = G.parts.filter((p) => p.t < p.life);
    G.pops = G.pops.filter((p) => G.time - p.t < 1.6);
    if (G.over) { if (G.endT >= 0 && G.time >= G.endT) { G.endT = -1; showEnd(); } return; }
    if (cardOpen()) return;
    const p = cur();
    if (p.cpu && G.tile) {
      if (!G.cpuMv) { G.cpuMv = cpuChoose(); if (G.cpuMv && G.cpuMv.useRes) { doSwap(); G.cpuMv = cpuChoose(); } if (G.cpuMv) G.rot = G.cpuMv.r.rot; }
      G.cpuT -= dt;
      if (G.cpuT <= 0 && G.cpuMv) { const m = G.cpuMv.r; place(m.x, m.y, m.rot); }
    }
  }

  /* ---------- çizim ---------- */
  const btns = [];
  function btn(id, x, y, w, h, label, fn, opt) { opt = opt || {}; btns.push({ id, x, y, w, h, fn, dis: opt.dis }); const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h && !opt.dis;
    ctx.save(); ctx.globalAlpha = opt.dis ? .45 : 1;
    rr(x, y + 3, w, h, 10); ctx.fillStyle = opt.sh || "rgba(0,0,0,.25)"; ctx.fill();
    rr(x, y + (hov ? 1 : 0), w, h, 10); ctx.fillStyle = opt.bg || "#FFFFFF"; ctx.fill(); ctx.strokeStyle = opt.bd || "rgba(0,0,0,.2)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = opt.fg || "#24324A"; ctx.font = "700 " + (opt.fs || 18) + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(label, x + w / 2, y + h / 2 + 1 + (hov ? 1 : 0)); ctx.restore(); }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, weight) { ctx.font = (weight || 700) + " " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "left"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function wrap(s, maxW, size) { ctx.font = "600 " + size + "px Fredoka, Rubik, sans-serif"; const words = s.split(" "), lines = []; let l = ""; for (const w of words) { const t = l ? l + " " + w : w; if (ctx.measureText(t).width > maxW && l) { lines.push(l); l = w; } else l = t; } if (l) lines.push(l); return lines; }
  let clouds = []; for (let i = 0; i < 7; i++) clouds.push({ x: Math.random() * W, y: rnd(20, H - 40), s: rnd(.6, 1.4), v: rnd(4, 10) });
  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9AD3F5"); g.addColorStop(1, "#5D9FD6"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.5)";
    for (const c of clouds) { c.x += c.v * (1 / 60) * .3; if (c.x > W + 80) c.x = -80; const x = c.x, y = c.y, s = c.s; ctx.beginPath(); ctx.ellipse(x, y, 40 * s, 13 * s, 0, 0, TAU); ctx.ellipse(x - 20 * s, y + 3 * s, 22 * s, 10 * s, 0, 0, TAU); ctx.ellipse(x + 18 * s, y - 6 * s, 24 * s, 12 * s, 0, 0, TAU); ctx.fill(); }
  }
  function drawBoard() {
    const z = G.cam.z, ts = T * z;
    const vis = (sx, sy) => sx > -ts && sx < W && sy > -ts && sy < H + ts;
    const list = [...B.values()].sort((a, b) => a.y - b.y || a.x - b.x);
    // ada gölgesi ve yamaç
    ctx.fillStyle = "rgba(20,40,80,.18)";
    for (const t of list) { const s = toScreen(t.x * T, t.y * T); if (vis(s.x, s.y)) ctx.fillRect(s.x + 8 * z, s.y + 14 * z, ts, ts); }
    for (const t of list) {
      if (B.has(key(t.x, t.y + 1))) continue; const s = toScreen(t.x * T, t.y * T); if (!vis(s.x, s.y)) continue;
      const g = ctx.createLinearGradient(0, s.y + ts, 0, s.y + ts + 14 * z); g.addColorStop(0, "#8A5E3A"); g.addColorStop(1, "#5E3E26"); ctx.fillStyle = g; ctx.fillRect(s.x, s.y + ts - 1, ts + .5, 14 * z);
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(s.x, s.y + ts - 1, ts + .5, 2 * z);
    }
    // olası yerler
    const p = G.tile ? cur() : null, human = p && !p.cpu;
    if (G.tile && human) {
      const pulse = .5 + .5 * Math.sin(G.time * 4);
      for (const k of G.front) {
        const [x, y] = k.split(",").map(Number), r = G.moveMap.get(k + "," + G.rot); if (!r) continue;
        const s = toScreen(x * T, y * T); if (!vis(s.x, s.y)) continue;
        rr(s.x + 4 * z, s.y + 4 * z, ts - 8 * z, ts - 8 * z, 8 * z); ctx.fillStyle = "rgba(255,255,255," + (.16 + pulse * .1) + ")"; ctx.fill();
        ctx.setLineDash([6 * z, 5 * z]); ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
        if (r.pts > 0 && z > .45) txt("+" + r.pts, s.x + ts / 2, s.y + ts / 2, Math.max(11, 17 * z), "rgba(255,255,255,.95)", "center");
      }
      if (p.help) for (let i = 0; i < G.top.length; i++) {
        const r = G.top[i], s = toScreen(r.x * T, r.y * T); rr(s.x + 2, s.y + 2, ts - 4, ts - 4, 9 * z); ctx.strokeStyle = "rgba(255,210,63," + (.6 + pulse * .4) + ")"; ctx.lineWidth = i ? 3 : 5; ctx.stroke();
        if (i === 0) txt("⭐", s.x + ts - 10 * z, s.y + 10 * z, Math.max(12, 18 * z), "#FFD23F", "center");
      }
    }
    // karolar
    for (const t of list) {
      const s = toScreen(t.x * T, t.y * T); if (!vis(s.x, s.y)) continue;
      const age = t.t0 < 0 ? 9 : G.time - t.t0;
      if (age < .35) { const e = age / .35, b = 1 + Math.sin(e * Math.PI) * .12, oy = (1 - e) * (1 - e) * -40 * z; ctx.save(); ctx.translate(s.x + ts / 2, s.y + ts / 2 + oy); ctx.scale(b, b); ctx.drawImage(tileCanvas(t), -ts / 2, -ts / 2, ts + .5, ts + .5); ctx.restore(); }
      else ctx.drawImage(tileCanvas(t), s.x, s.y, ts + .5, ts + .5);
      if (t.c === "kale") {
        const cx = s.x + ts / 2, cy = s.y + ts / 2 + 4 * z * ts / T / z;
        if (t.kd) { ctx.save(); ctx.translate(s.x, s.y); ctx.scale(ts / TS, ts / TS); castle(ctx, TS / 2, TS / 2 + 4, 1, true); ctx.restore(); const a = G.time - (t.kdT || 0); if (a < 2) { ctx.strokeStyle = "rgba(255,230,120," + (1 - a / 2) + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, s.y + ts / 2, ts * (.4 + a * .6), 0, TAU); ctx.stroke(); } }
        else if (z > .4) { const n = filledAround(t.x, t.y); rr(cx - 17, s.y + ts - 20 * Math.max(z, .8), 34, 18, 8); ctx.fillStyle = "rgba(40,30,70,.78)"; ctx.fill(); txt(n + "/8", cx, s.y + ts - 11 * Math.max(z, .8), 12, "#E9DDFF", "center"); }
      }
      if (G.flash && t.t0 === G.flash && G.time - t.t0 < .5) { ctx.fillStyle = "rgba(255,255,255," + (.5 - (G.time - t.t0)) + ")"; ctx.fillRect(s.x, s.y, ts, ts); }
    }
    // görev bayrakları
    for (const q of G.quests) {
      const a = q.doneT ? G.time - q.doneT : 0; if ((q.done || q.fail) && a > 2.5) continue;
      const s = toScreen(q.x * T, q.y * T), k = Math.max(.75, Math.min(1.15, z)); if (!vis(s.x, s.y)) continue;
      const fx = s.x + ts * .5 + MIDOFF[q.e][0] * ts * .3, fy = s.y + ts * .5 + MIDOFF[q.e][1] * ts * .3;
      ctx.save(); ctx.globalAlpha = (q.done || q.fail) ? 1 - a / 2.5 : 1; ctx.translate(fx, fy - (q.done ? a * 20 : 0)); ctx.scale(k, k);
      ctx.strokeStyle = "#5A3A1E"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -30); ctx.stroke();
      const col = q.done ? "#FFD23F" : q.fail ? "#9A9A9A" : "#FFFFFF";
      rr(1, -31, 44, 22, 5); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 1.2; ctx.stroke();
      icon(ctx, q.t, 12, -20, .72);
      txt(q.done ? "✓" : q.fail ? "✗" : String(q.n), 32, -19.5, 14, "#24324A", "center");
      ctx.restore();
    }
    // hayalet karo
    if (G.tile && !G.over) {
      let c = null, rot = G.rot;
      if (p.cpu && G.cpuMv) { c = G.cpuMv.r; rot = G.cpuMv.r.rot; }
      else if (human) c = G.sel || G.hover;
      if (c && G.front.has(key(c.x, c.y))) {
        const s = toScreen(c.x * T, c.y * T), r = G.moveMap.get(key(c.x, c.y) + "," + rot), tl = { e: rotArr(G.tile.e, rot), c: G.tile.c, v: G.tile.v };
        ctx.save(); ctx.globalAlpha = r ? .9 : .55; ctx.drawImage(tileCanvas(tl), s.x, s.y - 4 * z, ts, ts); ctx.restore();
        if (G.tile.q) { ctx.save(); ctx.translate(s.x + ts * .5, s.y + ts * .5); icon(ctx, G.tile.q.t, 0, 0, .9 * Math.max(.8, z)); ctx.restore(); }
        rr(s.x + 1, s.y - 3 * z, ts - 2, ts - 2, 6 * z); ctx.strokeStyle = r ? (p.cpu ? p.col : "#7CF0A0") : "#FF5A4E"; ctx.lineWidth = 4; ctx.stroke();
        if (r) { rr(s.x + ts / 2 - 26, s.y - 30, 52, 24, 12); ctx.fillStyle = "rgba(20,60,30,.85)"; ctx.fill(); txt("+" + r.pts, s.x + ts / 2, s.y - 18, 16, "#BFFFC8", "center"); }
        else { txt("✗", s.x + ts / 2, s.y + ts / 2 - 4 * z, 34 * z + 8, "#FF5A4E", "center"); }
        if (G.sel && !p.cpu && r) { const pl = .5 + .5 * Math.sin(G.time * 6); ctx.strokeStyle = "rgba(255,255,255," + pl + ")"; ctx.lineWidth = 2; rr(s.x - 3, s.y - 7 * z, ts + 6, ts + 6, 8 * z); ctx.stroke(); }
      }
    }
    // parçacıklar ve yazılar
    for (const pa of G.parts) { const s = toScreen(pa.x, pa.y); ctx.globalAlpha = 1 - pa.t / pa.life; ctx.fillStyle = pa.col; ctx.beginPath(); ctx.arc(s.x, s.y, pa.s, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const po of G.pops) {
      const a = G.time - po.t; if (a < 0) continue; const s = toScreen(po.x, po.y), e = Math.min(1, a / .2), sz = 18 * po.big * (0.6 + .4 * e);
      ctx.save(); ctx.globalAlpha = a > 1.1 ? Math.max(0, 1 - (a - 1.1) / .5) : 1; ctx.font = "700 " + sz + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 5; ctx.strokeStyle = "rgba(20,30,50,.75)"; ctx.strokeText(po.txt, s.x, s.y - a * 30); ctx.fillStyle = po.col; ctx.fillText(po.txt, s.x, s.y - a * 30); ctx.restore();
    }
  }
  const MIDOFF = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function drawTileBox(tl, rot, x, y, s, anim) {
    const t = { e: rotArr(tl.e, rot), c: tl.c, v: tl.v };
    ctx.save(); ctx.translate(x + s / 2, y + s / 2); if (anim) ctx.rotate(anim);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(-s / 2 + 4, -s / 2 + 6, s, s);
    ctx.drawImage(tileCanvas(t), -s / 2, -s / 2, s, s);
    ctx.strokeStyle = "#5A4630"; ctx.lineWidth = 2; ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.restore();
    if (tl.q) { ctx.save(); ctx.translate(x + s - 12, y + 12); rr(-16, -13, 40, 26, 8); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#5A4630"; ctx.lineWidth = 1.5; ctx.stroke(); icon(ctx, tl.q.t, -3, 0, .75); txt("🚩", 14, 0, 12, "#000", "center"); ctx.restore(); }
  }
  function panel(x, y, w, h) { rr(x, y + 4, w, h, 14); ctx.fillStyle = "rgba(40,30,20,.25)"; ctx.fill(); rr(x, y, w, h, 14); ctx.fillStyle = "#FFF6E2"; ctx.fill(); ctx.strokeStyle = "#C9A66B"; ctx.lineWidth = 3; ctx.stroke(); }
  function drawHud() {
    btns.length = 0;
    const px = 740, pw = 212;
    panel(px, 8, pw, 584);
    const p = cur(), L = LEVELS[G.lvl];
    // üst: skor
    if (G.mode === "story") {
      txt(LANDS[G.land].n + " · " + (G.lvl % 3 + 1), px + 12, 26, 13, "#8A6A3A");
      txt(L.n, px + 12, 44, 17, "#3A2A14");
      txt(String(G.score), px + pw - 14, 40, 30, "#2E6AA8", "right");
      const bx = px + 14, bw = pw - 28, by = 70, mx = L.thr[2] * 1.12, f = Math.min(1, G.score / mx);
      rr(bx, by, bw, 14, 7); ctx.fillStyle = "#E7D8BA"; ctx.fill();
      if (f > 0) { rr(bx, by, Math.max(14, bw * f), 14, 7); ctx.fillStyle = "#F2B530"; ctx.fill(); }
      for (let i = 0; i < 3; i++) { const sx = bx + bw * L.thr[i] / mx, got = G.score >= L.thr[i]; txt("★", sx, by + 7, got ? 24 : 20, got ? "#FFB800" : "#BBA98A", "center"); txt(String(L.thr[i]), sx, by + 25, 10, "#8A6A3A", "center"); }
      // sıra
      if (G.players.length > 1 || p.help) {
        rr(px + 12, 108, pw - 24, 32, 10); ctx.fillStyle = p.col; ctx.fill();
        txt("Sıra: " + p.name + (p.help ? "  ⭐" : ""), px + pw / 2, 125, 16, "#fff", "center");
      } else txt("Karo kaldı: " + (G.deck.length + (G.tile ? 1 : 0)), px + pw / 2, 124, 14, "#6A5030", "center");
    } else {
      txt("Yarış · " + LANDS[G.land].n, px + 12, 24, 13, "#8A6A3A");
      G.players.forEach((q, i) => {
        const y = 38 + i * 26, on = i === G.pi;
        rr(px + 10, y, pw - 20, 23, 8); ctx.fillStyle = on ? q.col : "#F0E4CC"; ctx.fill();
        txt((q.cpu ? "🤖 " : "") + q.name, px + 18, y + 12, 14, on ? "#fff" : "#3A2A14");
        if (q.res) { ctx.save(); ctx.globalAlpha = .9; ctx.drawImage(tileCanvas(q.res), px + pw - 74, y + 3, 17, 17); ctx.restore(); }
        txt(String(q.score), px + pw - 18, y + 12, 16, on ? "#fff" : "#2E6AA8", "right");
      });
    }
    // görevler
    const qy = 150;
    ctx.strokeStyle = "#E2CFA8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 12, qy - 4); ctx.lineTo(px + pw - 12, qy - 4); ctx.stroke();
    txt("🚩 Görevler", px + 12, qy + 10, 14, "#6A5030");
    const act = G.quests.filter((q) => !q.done && !q.fail);
    if (!act.length) txt("Bayraklı karo bekleniyor", px + 14, qy + 34, 12, "#A08A6A", "left", 600);
    act.slice(0, 4).forEach((q, i) => {
      const y = qy + 24 + i * 30, rg = region(q.x, q.y, q.e), f = Math.min(1, rg.size / q.n);
      icon(ctx, q.t, px + 24, y + 12, .85);
      txt(TER[q.t].n, px + 40, y + 6, 12, "#3A2A14");
      rr(px + 40, y + 14, 110, 9, 4.5); ctx.fillStyle = "#E7D8BA"; ctx.fill(); rr(px + 40, y + 14, Math.max(9, 110 * f), 9, 4.5); ctx.fillStyle = TER[q.t].d; ctx.fill();
      txt(rg.size + "/" + q.n, px + pw - 14, y + 13, 14, "#3A2A14", "right");
    });
    if (act.length > 4) txt("+" + (act.length - 4) + " görev daha", px + pw / 2, qy + 146, 11, "#8A6A3A", "center");
    // karo bölümü
    const ty = 300;
    ctx.strokeStyle = "#E2CFA8"; ctx.beginPath(); ctx.moveTo(px + 12, ty - 4); ctx.lineTo(px + pw - 12, ty - 4); ctx.stroke();
    txt(p.cpu ? p.name + " düşünüyor…" : "Sıradaki karo", px + 12, ty + 12, 14, "#6A5030");
    // deste
    for (let i = Math.min(4, G.deck.length) - 1; i >= 0; i--) { rr(px + pw - 46 + i * 2, ty + 2 - i * 2, 30, 22, 4); ctx.fillStyle = "#8A6A3A"; ctx.fill(); ctx.strokeStyle = "#5A4630"; ctx.lineWidth = 1; ctx.stroke(); }
    txt(String(G.deck.length), px + pw - 31 + Math.min(4, G.deck.length) * 2 - 2, ty + 13 - Math.min(4, G.deck.length) * 2 + 2, 13, "#FFF6E2", "center");
    const hum = !p.cpu && G.tile && !G.over;
    if (G.tile) {
      const ina = Math.min(1, (G.time - G.tileIn) / .3);
      ctx.save(); ctx.globalAlpha = ina; drawTileBox(G.tile, G.rot, px + 47, ty + 36 + (1 - ina) * 20, 118, G.rotAnim); ctx.restore();
    }
    btn("rl", px + 8, ty + 70, 34, 52, "⟲", () => rotate(-1), { dis: !hum, fs: 22, bg: "#DCEBF8" });
    btn("rr", px + pw - 42, ty + 70, 34, 52, "⟳", () => rotate(1), { dis: !hum, fs: 22, bg: "#DCEBF8" });
    // cep
    const cy = ty + 166;
    rr(px + 12, cy, 62, 62, 8); ctx.fillStyle = "#EADCC0"; ctx.fill(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "#B89A66"; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    if (p.res) ctx.drawImage(tileCanvas(p.res), px + 16, cy + 4, 54, 54); else txt("Cep", px + 43, cy + 31, 13, "#A08A6A", "center");
    btn("sw", px + 82, cy + 6, 68, 50, p.res ? "⇄" : "Cebe", () => { if (doSwap()) G.sel = null; }, { dis: !hum || p.swapped, fs: p.res ? 24 : 16, bg: "#FFE9A8" });
    btn("hint", px + 156, cy + 6, 46, 50, "💡", hint, { dis: !hum, fs: 22, bg: "#E4F6D8" });
    const selR = G.sel && G.moveMap.get(key(G.sel.x, G.sel.y) + "," + G.rot);
    btn("ok", px + 12, ty + 240, pw - 24, 44, selR ? "✓ Buraya koy" : touchMode ? "Bir yere dokun" : "Bir yere tıkla", () => { if (selR) place(G.sel.x, G.sel.y, G.rot); }, { dis: !hum || !selR, fs: 17, bg: selR ? "#FFD23F" : "#EFE6D2", fg: "#4A2C00" });
    // yakınlaştırma
    btn("zi", 10, 10, 38, 38, "+", () => zoomAt(1.25, VCX, VCY), { fs: 22, bg: "rgba(255,255,255,.9)" });
    btn("zo", 52, 10, 38, 38, "−", () => zoomAt(.8, VCX, VCY), { fs: 22, bg: "rgba(255,255,255,.9)" });
    btn("zc", 94, 10, 38, 38, "⌖", () => { G.manual = false; autoCam(false); }, { fs: 20, bg: G.manual ? "#FFE9A8" : "rgba(255,255,255,.9)" });
    if (G.mode === "story" && G.players.length > 1) txt("Karo: " + (G.deck.length + (G.tile ? 1 : 0)), 142, 29, 15, "#fff", "left");
    // baykuş ipucu
    if (G.tip) {
      const a = G.time - G.tip.t, dur = 6.5; if (a > dur) G.tip = null; else {
        const al = Math.min(1, a / .25, (dur - a) / .4), lines = wrap(G.tip.text, 540, 16), bh = 18 + lines.length * 20;
        ctx.save(); ctx.globalAlpha = al;
        rr(90, H - 18 - bh, 600, bh, 14); ctx.fillStyle = "rgba(255,250,236,.96)"; ctx.fill(); ctx.strokeStyle = "#C9A66B"; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(92, H - 36); ctx.lineTo(74, H - 30); ctx.lineTo(92, H - 26); ctx.fillStyle = "rgba(255,250,236,.96)"; ctx.fill();
        lines.forEach((l, i) => txt(l, 106, H - 18 - bh + 19 + i * 20, 16, "#3A2A14", "left", 600));
        drawOwl(ctx, 44, H - 46, .95, Math.sin(G.time * 2.3) > .96);
        ctx.restore();
      }
    }
    // sıra afişi
    if (G.banner) {
      const a = G.time - G.banner.t; if (a > 1.3) G.banner = null; else {
        const al = Math.min(1, a / .15, (1.3 - a) / .3); ctx.save(); ctx.globalAlpha = al;
        rr(VCX - 120, 60, 240, 46, 23); ctx.fillStyle = G.banner.col; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
        txt("Sıra: " + G.banner.name, VCX, 84, 21, "#fff", "center"); ctx.restore();
      }
    }
  }
  function render() {
    drawBg();
    if (!G) return;
    drawBoard(); drawHud();
  }

  /* ---------- giriş ---------- */
  const mouse = { x: -1, y: -1 };
  let touchMode = false, drag = null; const ptrs = new Map(); let pinch = null;
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  const hitBtn = (p) => btns.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  function humanTurn() { return G && !G.over && G.tile && !cur().cpu && !cardOpen(); }
  function rotate(d) { if (!humanTurn()) return; G.rot = (G.rot + d + 4) % 4; G.rotAnim = -d * Math.PI / 2; sfx.rot(); }
  function hint() { if (!humanTurn() || !G.top[0]) return; const b = G.top[0]; G.rot = b.rot; G.sel = { x: b.x, y: b.y }; G.manual = false; autoCam(false); sfx.turn(); }
  function bestRotAt(c) { let b = null; for (let r = 0; r < 4; r++) { const m = G.moveMap.get(key(c.x, c.y) + "," + r); if (m && (!b || heur(m, true) > heur(b, true))) b = m; } return b; }
  cv.addEventListener("pointerdown", (e) => {
    audio(); const p = cpos(e); ptrs.set(e.pointerId, p); touchMode = e.pointerType !== "mouse"; mouse.x = p.x; mouse.y = p.y;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: G ? G.camT.z : 1 }; drag = null; return; }
    if (e.button === 2) return;
    const b = hitBtn(p); drag = { x: p.x, y: p.y, sx: p.x, sy: p.y, btn: b, moved: false };
  });
  cv.addEventListener("pointermove", (e) => {
    const p = cpos(e); mouse.x = p.x; mouse.y = p.y; if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, p);
    if (!G) return;
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); const f = d / pinch.d; G.camT.z = clamp(pinch.z * f, .3, 1.9); G.manual = true; return; }
    if (drag && !drag.btn) {
      if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > 9) drag.moved = true;
      if (drag.moved) { G.camT.x -= (p.x - drag.x) / G.cam.z; G.camT.y -= (p.y - drag.y) / G.cam.z; G.cam.x = G.camT.x; G.cam.y = G.camT.y; drag.x = p.x; drag.y = p.y; G.manual = true; }
    }
    if (e.pointerType === "mouse" && humanTurn() && p.x < 736) { const c = toCell(p.x, p.y), k = key(c.x, c.y); const nh = G.front.has(k) ? c : null; if ((nh && (!G.hover || G.hover.x !== nh.x || G.hover.y !== nh.y)) && cur().help) { const b = bestRotAt(nh); if (b) G.rot = b.rot; } G.hover = nh; }
    else if (e.pointerType === "mouse") G.hover = null;
  });
  function up(e) {
    const p = cpos(e); ptrs.delete(e.pointerId);
    if (pinch) { if (ptrs.size < 2) pinch = null; drag = null; return; }
    const d = drag; drag = null; if (!d || !G) return;
    if (d.btn) { const b = hitBtn(p); if (b && b.id === d.btn.id && !b.dis) b.fn(); return; }
    if (d.moved || !humanTurn() || p.x >= 736) return;
    const c = toCell(p.x, p.y), k = key(c.x, c.y);
    if (!G.front.has(k)) { if (G.sel) G.sel = null; return; }
    const pl = cur();
    if (e.pointerType === "mouse") {
      if (G.moveMap.get(k + "," + G.rot)) place(c.x, c.y, G.rot); else { sfx.no(); tip2("Bu yönde uymuyor. Karoyu çevir ⟳"); }
    } else {
      if (G.sel && G.sel.x === c.x && G.sel.y === c.y) {
        if (G.moveMap.get(k + "," + G.rot)) place(c.x, c.y, G.rot); else { rotate(1); }
      } else {
        G.sel = c;
        if (!G.moveMap.get(k + "," + G.rot) || pl.help) { const b = bestRotAt(c); if (b) G.rot = b.rot; }
        sfx.rot();
      }
    }
  }
  function tip2(t) { if (G.tip && G.tip.text === t && G.time - G.tip.t < 5) return; G.tip = { text: t, t: G.time }; }
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", (e) => { ptrs.delete(e.pointerId); drag = null; pinch = null; });
  cv.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && G) G.hover = null; });
  cv.addEventListener("contextmenu", (e) => { e.preventDefault(); rotate(1); });
  cv.addEventListener("wheel", (e) => { if (!G) return; e.preventDefault(); const p = cpos(e); zoomAt(e.deltaY < 0 ? 1.12 : 1 / 1.12, p.x, p.y); }, { passive: false });
  addEventListener("keydown", (e) => {
    if (!G || !$("setup").hidden || e.target.tagName === "INPUT") return;
    if (cardOpen()) { if (e.key === "Escape") { const b = $("cin").querySelector("[data-close]"); if (b) b.click(); } return; }
    const k = e.key.toLowerCase();
    if (k === "r" || k === "e" || k === " ") { e.preventDefault(); rotate(1); }
    else if (k === "q") rotate(-1);
    else if (k === "c" || k === "tab") { e.preventDefault(); if (humanTurn()) doSwap(); }
    else if (k === "h") hint();
    else if (k === "enter" && humanTurn() && G.sel && G.moveMap.get(key(G.sel.x, G.sel.y) + "," + G.rot)) place(G.sel.x, G.sel.y, G.rot);
    else if (k === "+" || k === "=") zoomAt(1.2, VCX, VCY);
    else if (k === "-") zoomAt(1 / 1.2, VCX, VCY);
    else if (k.startsWith("arrow")) { e.preventDefault(); const s = 40 / G.cam.z; if (k === "arrowleft") G.camT.x -= s; if (k === "arrowright") G.camT.x += s; if (k === "arrowup") G.camT.y -= s; if (k === "arrowdown") G.camT.y += s; G.manual = true; }
  });

  /* ---------- kartlar ---------- */
  const card = $("card"), cin = $("cin");
  const cardOpen = () => !card.hidden;
  function showCard(html, binds) { cin.innerHTML = html; card.hidden = false; for (const id in binds) { const el = cin.querySelector("#" + id); if (el) el.onclick = () => { audio(); binds[id](); }; } const f = cin.querySelector(".go") || cin.querySelector("button"); if (f) f.focus(); }
  const hideCard = () => { card.hidden = true; };
  function starsTxt(n) { return "★".repeat(n) + "☆".repeat(3 - n); }
  function startStory(lvl) {
    const L = LEVELS[lvl];
    const pls = [];
    cfg.names.forEach((n, i) => { if (cfg.on[i]) pls.push({ name: n || ("Oyuncu " + (i + 1)), col: PCOL[i], help: cfg.help[i], cpu: null, score: 0, res: null }); });
    if (!pls.length) pls.push({ name: "Oyuncu", col: PCOL[0], help: false, cpu: null, score: 0, res: null });
    $("setup").hidden = true;
    newGame({ mode: "story", lvl, land: L.land, players: pls, deck: buildDeck(L.land, L.deck, L.qp, L.bias) });
    const first = lvl % 3 === 0 && !cfg.seen["l" + L.land];
    const intro = (first ? `<div class="owl"><b>🦉</b><span>${esc(LANDS[L.land].intro)}</span></div>` : "") + `<div class="owl"><b>💬</b><span>${esc(L.owl)}</span></div>`;
    showCard(`<h2>${esc(LANDS[L.land].n)} · ${lvl % 3 + 1}: ${esc(L.n)}</h2>${intro}<p>${L.deck} karo ile puan toplayın.</p><p class="stars" style="font-size:1.3em">★ ${L.thr[0]} &nbsp; ★★ ${L.thr[1]} &nbsp; ★★★ ${L.thr[2]}</p><button class="btn go" id="b1" type="button">Başla ▶</button>`,
      { b1: () => { hideCard(); cfg.seen["l" + L.land] = 1; saveCfg(); tip(first ? LANDS[L.land].intro : L.owl); } });
    speak(first ? LANDS[L.land].intro : L.owl);
  }
  function startRace() {
    const pls = [];
    cfg.names.forEach((n, i) => { const s = cfg.seats[i]; if (s !== "x") pls.push({ name: n || ("Oyuncu " + (i + 1)), col: PCOL[i], help: s === "h" && cfg.help[i], cpu: s === "h" ? null : s, score: 0, res: null }); });
    if (pls.length < 2) { alert("Yarış için en az 2 oyuncu seçin."); return; }
    const len = cfg.rlen ? 46 : 30, n = Math.ceil(len / pls.length) * pls.length;
    $("setup").hidden = true;
    newGame({ mode: "race", lvl: -1, land: cfg.rland, players: pls, deck: buildDeck(cfg.rland, n, .17, null) });
    tip("Yarış başladı! Her oyuncu sırayla bir karo koyar. En çok puanı toplayan kazanır.");
  }
  function showEnd() {
    const S = G.st;
    const rows = [["Uyan kenarlar", S.edge], ["Uyum bonusu", S.bonus], ["Görevler (" + S.qdone + ")", S.quest], ["Köyler (" + S.vdone + ")", S.village], ["Kaleler (" + S.kdone + ")", S.kale]].filter((r) => r[1] > 0 || r[0].startsWith("Uyan"));
    const tbl = "<table>" + rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${r[1]}</td></tr>`).join("") + "</table>";
    if (G.mode === "story") {
      const L = LEVELS[G.lvl], st = starsFor(G.score, L.thr), old = cfg.stars[G.lvl] || 0, best = cfg.best[G.lvl] || 0;
      cfg.stars[G.lvl] = Math.max(old, st); cfg.best[G.lvl] = Math.max(best, G.score); saveCfg();
      const next = G.lvl + 1 < LEVELS.length && unlocked(G.lvl + 1);
      const msgs = ["Biraz daha uyum arayın, tekrar deneyelim!", "Güzel! Diyar yeşeriyor.", "Çok güzel! Baykuş gurur duyuyor.", "Muhteşem! Bu diyar masal gibi oldu!"];
      let who = "";
      if (G.players.length > 1) { const top = G.players.slice().sort((a, b) => (b.pts || 0) - (a.pts || 0)); who = `<p>Takım: ${G.players.map((p) => `<b style="color:${p.col}">${esc(p.name)}</b> ${p.pts || 0}`).join(" · ")}</p>`; void top; }
      const last = G.lvl === LEVELS.length - 1 && st > 0;
      showCard(`<h2>${st ? "Bölüm tamam!" : "Karolar bitti"}</h2><p class="stars" id="endStars">${starsTxt(0)}</p><p style="font-size:1.5em;margin:.1em 0"><b>${G.score}</b> puan${G.score > best && best ? " · yeni rekor!" : ""}</p>${tbl}${who}<div class="owl"><b>🦉</b><span>${esc(last ? "Taç sizin! Masal diyarı yeniden kuruldu. Bütün aileyi tebrik ederim!" : msgs[st])}</span></div>
        ${next ? '<button class="btn go" id="bn" type="button">Sonraki bölüm ▶</button>' : ""}<button class="btn ${next ? "" : "go"}" id="br" type="button">Tekrar</button><button class="btn" id="bm" type="button" data-close>Bölümler</button>`,
        { bn: () => { hideCard(); startStory(G.lvl + 1); }, br: () => { hideCard(); startStory(G.lvl); }, bm: () => { hideCard(); openMenu(); } });
      let i = 0; const el = $("endStars"); const tick = () => { if (i >= st) return; i++; el.textContent = starsTxt(i); sfx.star(i - 1); setTimeout(tick, 450); }; setTimeout(tick, 400);
      if (st) sfx.win();
      speak(st ? (last ? "Taç sizin!" : msgs[st]) : msgs[0]);
    } else {
      const rk = G.players.slice().sort((a, b) => b.score - a.score), med = ["🥇", "🥈", "🥉", "🎖️"];
      showCard(`<h2>${esc(rk[0].name)} kazandı!</h2><table>${rk.map((p, i) => `<tr><td>${med[i]} <b style="color:${p.col}">${esc(p.name)}</b></td><td>${p.score}</td></tr>`).join("")}</table><p>Diyar puanı: ${tbl}</p>
        <button class="btn go" id="br" type="button">Tekrar</button><button class="btn" id="bm" type="button" data-close>Menü</button>`,
        { br: () => { hideCard(); startRace(); }, bm: () => { hideCard(); openMenu(); } });
      sfx.win(); speak(rk[0].name + " kazandı!");
    }
  }
  function showHelp() {
    showCard(`<h2>Nasıl oynanır?</h2><ul class="rules">
      <li>Sıradaki karoyu <b>⟳</b> ile çevir ve haritada parlayan bir yere koy.</li>
      <li>Komşusuyla aynı olan her kenar <b>1 puan</b>. Bütün komşular uyarsa <b>uyum bonusu</b>, üç ya da dört kenar birden uyarsa <b>hediye karo</b> (hikâyede)</li>
      <li><b>Nehir</b> sadece nehre bağlanır.</li>
      <li><b>🚩 Görev:</b> bayraklı alanı yazan sayıda karoya büyüt, görev puanı al. Hikâyede +1 karo hediye.</li>
      <li><b>Köy:</b> köyün bütün kenarlarını kapat, her köy karosu 2 puan.</li>
      <li><b>Kale:</b> çevresindeki 8 yerin hepsini doldur, 8 puan.</li>
      <li><b>Cep:</b> karoyu cebe koyup sonra kullanabilirsin (her sırada bir kez).</li>
      <li><b>💡</b> en iyi yeri gösterir. ⭐ yardım açık oyuncuda en iyi yerler parlar ve karo kendiliğinden döner.</li>
      <li>Fare: tıkla koy, sağ tık / R çevir, sürükle kaydır, tekerlek yakınlaştır. Tablet: dokun seç, tekrar dokun koy.</li></ul>
      <button class="btn go" id="b1" type="button" data-close>Tamam</button>`, { b1: hideCard });
  }

  /* ---------- menü ---------- */
  let tab = "story";
  function openMenu() { if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} hideCard(); G = null; $("setup").hidden = false; buildMenu(); }
  function buildMenu() {
    $("tabStory").setAttribute("aria-selected", tab === "story"); $("tabRace").setAttribute("aria-selected", tab === "race");
    $("boxStory").hidden = tab !== "story"; $("boxRace").hidden = tab !== "race";
    // hikâye oyuncuları
    $("storyPlayers").innerHTML = cfg.names.map((n, i) => `<div class="pl ${cfg.on[i] ? "" : "off"}" style="--pc:${PCOL[i]}"><button class="tg" data-on="${i}" aria-pressed="${cfg.on[i]}" type="button" aria-label="Oyuncu ${i + 1} katılıyor">${cfg.on[i] ? "✓" : "✖"}</button><input data-n="${i}" maxlength="10" value="${esc(n)}" aria-label="${i + 1}. oyuncu adı"><button class="tg" data-help="${i}" aria-pressed="${cfg.help[i]}" type="button" title="Yardım: en iyi yerler parlar">⭐</button></div>`).join("");
    $("racePlayers").innerHTML = cfg.names.map((n, i) => { const s = SEATS.find((x) => x.k === cfg.seats[i]); return `<div class="pl ${cfg.seats[i] === "x" ? "off" : ""}" style="--pc:${PCOL[i]}"><input data-n="${i}" maxlength="10" value="${esc(n)}" aria-label="${i + 1}. oyuncu adı"><button class="tg" data-seat="${i}" type="button">${s.n}</button>${cfg.seats[i] === "h" ? `<button class="tg" data-help="${i}" aria-pressed="${cfg.help[i]}" type="button" title="Yardım">⭐</button>` : ""}</div>`; }).join("");
    $("lands").innerHTML = LANDS.map((L, li) => {
      const lock = !unlocked(li * 3);
      return `<div class="land ${lock ? "locked" : ""}" style="--lc:${L.col}"><h3>${esc(L.n)}</h3><div class="sub">${esc(L.sub)}</div>` + [0, 1, 2].map((j) => { const i = li * 3 + j, s = cfg.stars[i] || 0; return `<button class="lvl" data-l="${i}" type="button" ${unlocked(i) ? "" : "disabled"}><span>${j + 1}. ${esc(LEVELS[i].n)}</span><span class="st">${starsTxt(s)}</span></button>`; }).join("") + "</div>";
    }).join("");
    $("raceLand").innerHTML = LANDS.map((L, i) => `<button class="tg" data-rl="${i}" type="button" aria-pressed="${cfg.rland === i}" ${unlocked(i * 3) ? "" : "disabled"}>${unlocked(i * 3) ? "" : "🔒 "}${esc(L.n)}</button>`).join("");
    $("raceLen").innerHTML = ["Kısa (30)", "Uzun (46)"].map((t, i) => `<button class="tg" data-len="${i}" type="button" aria-pressed="${cfg.rlen === i}">${t}</button>`).join("");
    document.querySelectorAll("#setup [data-n]").forEach((el) => el.oninput = () => { cfg.names[+el.dataset.n] = el.value.trim().slice(0, 10); saveCfg(); });
    document.querySelectorAll("#setup [data-on]").forEach((el) => el.onclick = () => { const i = +el.dataset.on; cfg.on[i] = !cfg.on[i]; if (!cfg.on.some(Boolean)) cfg.on[i] = true; saveCfg(); buildMenu(); });
    document.querySelectorAll("#setup [data-help]").forEach((el) => el.onclick = () => { const i = +el.dataset.help; cfg.help[i] = !cfg.help[i]; saveCfg(); buildMenu(); });
    document.querySelectorAll("#setup [data-seat]").forEach((el) => el.onclick = () => { const i = +el.dataset.seat, k = SEATS.findIndex((x) => x.k === cfg.seats[i]); cfg.seats[i] = SEATS[(k + 1) % SEATS.length].k; saveCfg(); buildMenu(); });
    document.querySelectorAll("#setup [data-rl]").forEach((el) => el.onclick = () => { cfg.rland = +el.dataset.rl; saveCfg(); buildMenu(); });
    document.querySelectorAll("#setup [data-len]").forEach((el) => el.onclick = () => { cfg.rlen = +el.dataset.len; saveCfg(); buildMenu(); });
    document.querySelectorAll("#setup [data-l]").forEach((el) => el.onclick = () => { audio(); startStory(+el.dataset.l); });
    if (!unlocked(cfg.rland * 3)) cfg.rland = 0;
  }
  $("tabStory").onclick = () => { tab = "story"; buildMenu(); };
  $("tabRace").onclick = () => { tab = "race"; buildMenu(); };
  $("raceGo").onclick = () => { audio(); startRace(); };
  $("menuBtn").onclick = () => openMenu();
  $("helpBtn").onclick = () => { if (G) showHelp(); else { $("setup").hidden = true; G = null; showHelp(); const b = $("b1"); if (b) b.onclick = () => { hideCard(); $("setup").hidden = false; }; } };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);

  /* ---------- logo ---------- */
  (function logo() {
    const lc = $("logoCv"), g = lc.getContext("2d"), s = 56;
    const tiles = [["G", "F", "G", "W"], ["F", "F", "G", "G"], ["G", "S", "W", "S"], ["W", "G", "V", "S"], ["V", "V", "G", "G"], ["M", "G", "F", "F"]];
    tiles.forEach((e, i) => { const t = { e, c: i === 4 ? "kale" : null, v: i * 31 }; const x = 60 + i * (s + 4), y = 46 + (i % 2) * 10; g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + 4, y + 6, s, s); g.save(); g.translate(x + s / 2, y + s / 2); g.rotate((i - 2.5) * .05); g.drawImage(tileCanvas(t), -s / 2, -s / 2, s, s); g.restore(); });
    drawOwl(g, 412, 74, 1.15, false);
  })();

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  buildMenu();

  /* ---------- test kancası ---------- */
  window.__md = {
    get G() { return G; }, B: () => B, LEVELS, LANDS, cfg: () => cfg,
    step(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt || 1 / 60); render(); },
    setFast(v) { fast = v; },
    startStory, startRace, place, rotate, doSwap, hint, showHelp,
    sim(lvl, usta, nPlayers) {
      const L = LEVELS[lvl], pls = []; for (let i = 0; i < (nPlayers || 1); i++) pls.push({ name: "B" + i, col: PCOL[i], cpu: usta ? "u" : "c", score: 0, res: null });
      fast = true; newGame({ mode: "story", lvl, land: L.land, players: pls, deck: buildDeck(L.land, L.deck, L.qp, L.bias) });
      let guard = 0; while (!G.over && guard++ < 500) { const m = cpuChoose(); if (m && m.useRes) { doSwap(); continue; } if (!m) break; place(m.r.x, m.r.y, m.r.rot); }
      fast = false; const r = { score: G.score, st: Object.assign({}, G.st), tiles: B.size }; return r;
    },
    simRace(land, seats, len) {
      const pls = seats.map((s, i) => ({ name: "B" + i, col: PCOL[i], cpu: s, score: 0, res: null }));
      fast = true; newGame({ mode: "race", lvl: -1, land, players: pls, deck: buildDeck(land, len, .17, null) });
      let guard = 0; while (!G.over && guard++ < 500) { const m = cpuChoose(); if (m && m.useRes) { doSwap(); continue; } if (!m) break; place(m.r.x, m.r.y, m.r.rot); }
      fast = false; return pls.map((p) => p.score);
    },
    endNow() { endGame(); }
  };
})();
