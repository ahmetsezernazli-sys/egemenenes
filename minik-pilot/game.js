/* Minik Pilot — Egemen için uçuş ve teslimat oyunu */
(function () {
  "use strict";
  const W = 960, H = 600, TAU = Math.PI * 2, PX = 250;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "minik-pilot";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- veri ---------- */
  const REGIONS = [
    { n: "Çiftlik", sky: ["#8ED4F8", "#E0F4FF"], hill: ["#9AD878", "#7AC25A"], ground: "#6CB84A", animals: ["inek", "tavuk", "koyun", "domuz"], intro: "Çiftliğe hoş geldin Minik Pilot! Hayvanlar paketlerini bekliyor." },
    { n: "Orman", sky: ["#A8E0C8", "#E8F8E0"], hill: ["#5A9A4A", "#3E7E3A"], ground: "#4E8E3A", animals: ["ayi", "sincap", "tavsan", "baykus"], intro: "Ormanın üstünden uçuyoruz. Ağaç evlerdeki arkadaşları bul!" },
    { n: "Deniz", sky: ["#7CC8F0", "#D8F2FF"], hill: ["#5AB4E8", "#3A94D0"], ground: "#3A94D0", sea: true, animals: ["kaplumbaga", "fok", "marti", "ahtapot"], intro: "Denizin üstündeyiz! Paketleri teknelere ve adalara bırak." },
    { n: "Karlı Dağ", sky: ["#B8D8F0", "#F0F8FF"], hill: ["#E8F0F8", "#C8D8E8"], ground: "#F4F8FC", snow: true, animals: ["penguen", "kutupayi", "geyik", "tilki"], intro: "Brr, karlı dağlar! Son paketleri büyük kutlamaya götürelim." }
  ];
  const AN = {
    inek: { n: "İnek", c: "#FFFFFF", s: "#3A2A2A", ear: "round", snout: "#FFC8D0" }, tavuk: { n: "Tavuk", c: "#FFF6E0", beak: true, comb: true }, koyun: { n: "Koyun", c: "#F8F4EE", wool: true, face: "#5A4A44" }, domuz: { n: "Domuz", c: "#FFB8C8", ear: "tri", snout: "#FF90A8" },
    ayi: { n: "Ayı", c: "#A8703A", ear: "round" }, sincap: { n: "Sincap", c: "#E0843A", ear: "tri", tail: true }, tavsan: { n: "Tavşan", c: "#F0ECF4", ear: "long" }, baykus: { n: "Baykuş", c: "#9A6A44", beak: true, ear: "tuft" },
    kaplumbaga: { n: "Kaplumbağa", c: "#7CC060", shell: true }, fok: { n: "Fok", c: "#A8B0BC" }, marti: { n: "Martı", c: "#FFFFFF", beak: true }, ahtapot: { n: "Ahtapot", c: "#F08AB0", legs: true },
    penguen: { n: "Penguen", c: "#2E3A5A", belly: "#FFFFFF", beak: true }, kutupayi: { n: "Kutup ayısı", c: "#F8F8FC", ear: "round" }, geyik: { n: "Geyik", c: "#B07840", antler: true }, tilki: { n: "Tilki", c: "#F2803A", ear: "tri", tail: true }
  };
  const COLORS = [{ n: "Kırmızı", c: "#E8463F", need: 0 }, { n: "Mavi", c: "#3C82D8", need: 3 }, { n: "Sarı", c: "#F2C230", need: 6 }, { n: "Yeşil", c: "#4CAF50", need: 9 }, { n: "Mor", c: "#8A5AD8", need: 12 }, { n: "Pembe", c: "#F278A8", need: 15 }];
  const MODELS = [{ n: "Pervaneli", need: 0 }, { n: "Çift kanatlı", need: 8 }, { n: "Deniz uçağı", need: 16 }, { n: "Jet", need: 24 }];

  /* ---------- kayıt ---------- */
  let sv = { stars: {}, color: 0, model: 0, easy: true, intro: false };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.stars) sv = Object.assign(sv, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch (e) {} };
  const totalStars = () => Object.values(sv.stars).reduce((a, b) => a + b, 0);
  const unlocked = (i) => i === 0 || (sv.stars[i - 1] || 0) > 0;

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .3; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    drop() { tone(500, .2, "triangle", .07, 0, 250); noise(.1, .05, 2000, 2); }, chute() { noise(.2, .07, 1200, 1); },
    yay() { const t = now(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .18, "square", .05, t + i * .07)); }, miss() { tone(440, .2, "triangle", .06, 0, 330); },
    pop() { tone(900, .1, "square", .05, 0, 1600); }, bump() { noise(.15, .1, 600, 1); tone(200, .12, "square", .05, 0, 120); },
    tap() { tone(660, .06, "triangle", .05); }, win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); }, no() { tone(200, .14, "square", .05); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 120, lead: [72, 0, 74, 76, 0, 79, 0, 76, 74, 0, 72, 0, 74, 0, 0, 0, 72, 0, 74, 76, 0, 79, 81, 0, 79, 0, 76, 0, 72, 0, 0, 0], bass: [48, 0, 55, 0, 53, 0, 55, 0, 48, 0, 55, 0, 43, 0, 50, 0, 48, 0, 55, 0, 53, 0, 57, 0, 55, 0, 50, 0, 48, 0, 55, 0] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || document.hidden || state !== "fly") { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.4, "triangle", .028, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d * 1.2, "sine", .06, mNext, 0, mus); mStep++; mNext += d; } }, 90);
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find((v) => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let bubble = null;
  function say(t, quiet) { bubble = { t, time: clock }; if (quiet || !canSpeak || muted || !trVoice || fast) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.15; speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- bölüm ---------- */
  let state = "map", L = null, P = null, clock = 0;
  const groundY = (x) => L.R.sea ? 512 : 500 - Math.sin(x * .004 + L.idx) * 14 - Math.sin(x * .011) * 6;
  function buildLevel(idx) {
    const reg = Math.floor(idx / 3), R = REGIONS[reg], rnd2 = mulberry(77 + idx * 131), k = idx % 3;
    const nT = 3 + Math.floor(idx / 3) + (k === 2 ? 1 : 0), len = 900 + nT * 620 + 500;
    const targets = [];
    for (let i = 0; i < nT; i++) {
      const wx = 900 + i * 620 + (rnd2() - .5) * 160, kind = R.animals[i % R.animals.length];
      const ty = reg === 2 ? 470 - Math.floor(rnd2() * 3) * 25 : reg === 1 ? 360 + Math.floor(rnd2() * 3) * 35 : 430 - Math.floor(rnd2() * 3) * 25 - (reg === 3 && i % 2 ? 40 : 0);
      targets.push({ wx, top: ty, kind, w: 70, done: false, cheer: 0, miss: 0 });
    }
    const balloons = []; for (let x = 500; x < len - 300; x += 220) { const y = 160 + Math.sin(x * .006 + idx) * 90 + (rnd2() - .5) * 40; balloons.push({ wx: x + rnd2() * 80, y, got: false, col: ["#E8463F", "#F2C230", "#3C82D8", "#4CAF50", "#F278A8"][Math.floor(rnd2() * 5)] }); }
    const birds = []; const nb2 = Math.floor(idx / 2) + 1; for (let i = 0; i < nb2; i++) birds.push({ wx: 1100 + rnd2() * (len - 1600), y: 150 + rnd2() * 200, ph: rnd2() * 6, hit: 0 });
    const deco = []; for (let x = 0; x < len + W; x += 90 + rnd2() * 80) deco.push({ wx: x, r: rnd2(), k: Math.floor(rnd2() * 3) });
    L = { idx, reg, R, len, targets, balloons, birds, deco, pkgs: [], parts: [], t: 0, delivered: 0, got: 0, cool: 0, done: false, doneT: 0, speed: 150 + idx * 5 };
    P = { wx: 0, y: 230, ty: 230, vy: 0, wob: 0, t: 0 };
    state = "fly"; say(k === 0 ? R.intro : "Haydi Minik Pilot! " + nT + " paket var.");
  }

  /* ---------- paket fiziği ---------- */
  function stepPkg(p, dt, assist) {
    p.t += dt;
    if (!p.chute && p.t > .45) { p.chute = true; sfx.chute(); }
    const drag = p.chute ? 1.6 : .25;
    p.vx -= p.vx * drag * dt; p.vy += (p.chute ? 260 : 700) * dt; if (p.chute) p.vy = Math.min(p.vy, 120);
    if (assist) { let best = null, bd = 160; for (const t of L.targets) { if (t.done) continue; const d = t.wx - p.x; if (Math.abs(d) < bd && p.y < t.top) { bd = Math.abs(d); best = t; } } if (best) p.x += clamp(best.wx - p.x, -1, 1) * Math.min(Math.abs(best.wx - p.x), 75 * dt); }
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  function surfaceAt(x, y) {
    for (const t of L.targets) if (Math.abs(x - t.wx) < t.w / 2 + 30 && y <= t.top + 10) return { y: t.top, t };
    return { y: groundY(x), t: null };
  }
  function predict() {
    const p = { x: P.wx + PX - 10, y: P.y + 16, vx: L.speed, vy: 0, t: 0, chute: false };
    for (let i = 0; i < 300; i++) { stepPkgSim(p, 1 / 30); const s = surfaceAt(p.x, p.y); if (p.y >= s.y) return { x: p.x, y: s.y, t: s.t }; }
    return null;
  }
  function stepPkgSim(p, dt) { p.t += dt; if (!p.chute && p.t > .45) p.chute = true; const drag = p.chute ? 1.6 : .25; p.vx -= p.vx * drag * dt; p.vy += (p.chute ? 260 : 700) * dt; if (p.chute) p.vy = Math.min(p.vy, 120); p.x += p.vx * dt; p.y += p.vy * dt; }
  function dropPkg() {
    if (state !== "fly" || L.done || L.cool > 0) return;
    L.cool = .5; sfx.drop();
    L.pkgs.push({ x: P.wx + PX - 10, y: P.y + 16, vx: L.speed, vy: 0, t: 0, chute: false, land: 0 });
  }

  /* ---------- güncelleme ---------- */
  const keys = {};
  function update(dt) {
    clock += dt;
    if (state !== "fly") return;
    L.t += dt; L.cool -= dt;
    if (!L.done) P.wx += L.speed * dt;
    if (keys.up) P.ty -= 300 * dt; if (keys.down) P.ty += 300 * dt;
    P.ty = clamp(P.ty, 70, 380);
    P.vy = lerp(P.vy, (P.ty - P.y) * 5, Math.min(1, dt * 8)); P.y += P.vy * dt; P.t += dt;
    if (P.wob > 0) P.wob -= dt;
    // balonlar
    for (const b of L.balloons) if (!b.got && Math.abs(b.wx - (P.wx + PX)) < 36 && Math.abs(b.y - P.y) < 40) { b.got = true; L.got++; sfx.pop(); for (let i = 0; i < 10; i++) L.parts.push({ x: b.wx, y: b.y, vx: rnd(-120, 120), vy: rnd(-120, 60), t: 0, d: .6, col: b.col }); }
    // kuşlar
    for (const b of L.birds) { b.ph += dt; const by = b.y + Math.sin(b.ph * 2) * 20; b.wx -= 40 * dt; if (b.hit <= 0 && Math.abs(b.wx - (P.wx + PX)) < 44 && Math.abs(by - P.y) < 34) { b.hit = 2; P.wob = .8; P.ty += 50; sfx.bump(); say("Hop! Kuşlara dikkat!", true); } b.hit -= dt; }
    // paketler
    for (const p of L.pkgs) {
      if (p.land) { p.land += dt; continue; }
      stepPkg(p, dt, sv.easy);
      const s = surfaceAt(p.x, p.y);
      if (p.y >= s.y) {
        p.y = s.y; p.land = .001;
        const t = s.t || L.targets.find((q) => !q.done && Math.abs(p.x - q.wx) < q.w / 2 + (sv.easy ? 40 : 20) && Math.abs(groundY(p.x) - p.y) < 200 && p.y >= q.top - 4);
        const hit = t && !t.done && Math.abs(p.x - t.wx) < t.w / 2 + (sv.easy ? 40 : 18);
        if (hit) { t.done = true; t.cheer = 2.5; L.delivered++; p.on = t; p.x = t.wx + 12; p.y = t.top; sfx.yay(); for (let i = 0; i < 24; i++) L.parts.push({ x: t.wx, y: t.top - 30, vx: rnd(-180, 180), vy: rnd(-260, -60), t: 0, d: 1, col: ["#FFD23F", "#FF8AA8", "#7CF07A", "#5BB4EA"][i % 4] }); say(AN[t.kind].n + " çok sevindi! Teşekkürler Minik Pilot!"); }
        else { sfx.miss(); const nt = L.targets.find((q) => !q.done && Math.abs(q.wx - p.x) < 300); if (nt) { nt.miss = 1.5; say(Math.abs(nt.wx - p.x) < 140 ? "Az kaldı! Biraz daha " + (p.x < nt.wx ? "geç" : "erken") + " bırak." : "Paketi arkadaşın sepetine bırak!", false); } }
      }
    }
    L.pkgs = L.pkgs.filter((p) => !p.land || p.land < 4);
    for (const t of L.targets) { t.cheer = Math.max(0, t.cheer - dt); t.miss = Math.max(0, t.miss - dt); }
    for (const q of L.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; }
    L.parts = L.parts.filter((q) => q.t < q.d);
    // bitiş
    if (!L.done && P.wx > L.len) finish();
    if (L.done) { L.doneT += dt; P.ty = 300; P.wx += L.speed * .6 * dt; }
  }
  function finish() {
    L.done = true; L.doneT = 0;
    const n = L.targets.length, d = L.delivered, st = d >= n ? 3 : d >= n - 1 ? 2 : 1;
    const before = totalStars(); sv.stars[L.idx] = Math.max(sv.stars[L.idx] || 0, st); save();
    L.stars = st; L.newUnlock = [...COLORS, ...MODELS].find((c) => c.need > before && c.need <= totalStars());
    sfx.win(); say(d >= n ? "Bütün paketler ulaştı! Harika uçtun!" : d + " paket ulaştı. Aferin Minik Pilot!");
  }

  /* ---------- çizim ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, stroke) { ctx.font = "700 " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = "rgba(30,50,80,.7)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  const OL = "#2A2030";
  function circ(x, y, r, col, st) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); if (st !== false) { ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); } }
  function box(x, y, w, h, col, r) { rr(x, y, w, h, r || 3); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); }
  function plane(x, y, col, model, t, rot, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1);
    const dk = shade(col, .7);
    if (model === 2) { ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, 14); ctx.lineTo(-20, 30); ctx.moveTo(16, 14); ctx.lineTo(20, 30); ctx.stroke(); box(-36, 28, 70, 10, "#F2F2F8", 5); }
    // kuyruk
    ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-44, -2); ctx.lineTo(-58, -28); ctx.lineTo(-44, -26); ctx.lineTo(-30, -4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    // gövde
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 2, 50, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(4, -6, 34, 5, 0, 0, TAU); ctx.fill();
    // pencere sırası
    ctx.fillStyle = "#BFE8FF"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-26 + i * 12, 2, 4, 0, TAU); ctx.fill(); }
    // kanatlar
    ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(-4, 10, 26, 7, .15, 0, TAU); ctx.fill(); ctx.stroke();
    if (model === 1) { ctx.beginPath(); ctx.ellipse(-2, -20, 26, 6, .1, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(-12, 6); ctx.moveTo(8, -16); ctx.lineTo(8, 6); ctx.stroke(); }
    // kokpit ve pilot
    ctx.fillStyle = "#BFE8FF"; ctx.beginPath(); ctx.arc(14, -12, 12, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    circ(14, -14, 8, "#F6CDA8"); ctx.fillStyle = "#8A5A2E"; ctx.beginPath(); ctx.arc(14, -16, 8.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillStyle = "#6A4A2A"; ctx.fillRect(7, -19, 14, 3); ctx.fillStyle = "#8AD8FF"; circ(11, -17, 2.4, "#8AD8FF", false); circ(17, -17, 2.4, "#8AD8FF", false);
    ctx.fillStyle = "#2A1A10"; ctx.beginPath(); ctx.arc(14, -11, 2.5, .2, Math.PI - .2); ctx.strokeStyle = "#2A1A10"; ctx.lineWidth = 1.5; ctx.stroke();
    // atkı
    ctx.strokeStyle = "#F2C230"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(8, -8); ctx.quadraticCurveTo(-6, -10 + Math.sin(t * 14) * 4, -18, -6 + Math.sin(t * 14 + 1) * 6); ctx.stroke();
    // burun ve pervane
    if (model === 3) { ctx.fillStyle = "#FF8A2A"; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-70 - Math.random() * 10, -6); ctx.lineTo(-70 - Math.random() * 10, 8); ctx.closePath(); ctx.fill(); circ(50, 2, 5, "#C8C8D8"); }
    else { circ(50, 2, 7, "#C8C8D8"); ctx.fillStyle = "rgba(60,60,70,.55)"; const pa = Math.sin(t * 60); ctx.beginPath(); ctx.ellipse(54, 2, 4, 22 * Math.abs(pa) + 3, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return "rgb(" + Math.round((n >> 16) * f) + "," + Math.round((n >> 8 & 255) * f) + "," + Math.round((n & 255) * f) + ")"; }
  function animal(k, x, y, s, t, happy) {
    const A = AN[k]; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const hop = happy ? -Math.abs(Math.sin(t * 9)) * 10 : 0; ctx.translate(0, hop);
    if (A.tail) { ctx.fillStyle = A.c; ctx.beginPath(); ctx.ellipse(-14, -18, 8, 14, -.5, 0, TAU); ctx.fill(); }
    if (A.shell) { ctx.fillStyle = "#5A8A3A"; ctx.beginPath(); ctx.ellipse(0, -12, 18, 13, 0, Math.PI, 0); ctx.fill(); }
    if (A.legs) { ctx.fillStyle = A.c; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-9 + i * 6, -3, 3, 7, Math.sin(t * 4 + i) * .4, 0, TAU); ctx.fill(); } }
    // gövde
    ctx.fillStyle = A.c; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -14, 13, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (A.wool) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; circ(Math.cos(a) * 12, -14 + Math.sin(a) * 12, 6, A.c, false); } }
    if (A.belly) { ctx.fillStyle = A.belly; ctx.beginPath(); ctx.ellipse(0, -11, 8, 10, 0, 0, TAU); ctx.fill(); }
    if (A.s) { ctx.fillStyle = A.s; ctx.beginPath(); ctx.ellipse(-5, -16, 4, 5, 0, 0, TAU); ctx.ellipse(6, -10, 3, 4, 0, 0, TAU); ctx.fill(); }
    // kollar (sevinç)
    ctx.strokeStyle = A.c; ctx.lineWidth = 5; ctx.lineCap = "round"; const up = happy ? -16 : -6; ctx.beginPath(); ctx.moveTo(-11, -18); ctx.lineTo(-18, up - 14 + Math.sin(t * 8) * 3); ctx.moveTo(11, -18); ctx.lineTo(18, up - 14 - Math.sin(t * 8) * 3); ctx.stroke(); ctx.lineCap = "butt";
    // kafa
    const hc = A.face || A.c, hy = -32;
    if (A.ear === "long") { ctx.fillStyle = A.c; ctx.beginPath(); ctx.ellipse(-5, hy - 16, 4, 11, -.15, 0, TAU); ctx.ellipse(5, hy - 16, 4, 11, .15, 0, TAU); ctx.fill(); ctx.stroke(); }
    if (A.ear === "tri") { ctx.fillStyle = A.c; ctx.beginPath(); ctx.moveTo(-10, hy - 4); ctx.lineTo(-7, hy - 15); ctx.lineTo(-2, hy - 7); ctx.moveTo(10, hy - 4); ctx.lineTo(7, hy - 15); ctx.lineTo(2, hy - 7); ctx.fill(); }
    if (A.ear === "round") { circ(-8, hy - 7, 4.5, A.c); circ(8, hy - 7, 4.5, A.c); }
    if (A.ear === "tuft") { ctx.fillStyle = A.c; ctx.beginPath(); ctx.moveTo(-9, hy - 4); ctx.lineTo(-11, hy - 14); ctx.lineTo(-3, hy - 7); ctx.moveTo(9, hy - 4); ctx.lineTo(11, hy - 14); ctx.lineTo(3, hy - 7); ctx.fill(); }
    if (A.antler) { ctx.strokeStyle = "#8A5A30"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-5, hy - 8); ctx.lineTo(-10, hy - 20); ctx.lineTo(-15, hy - 22); ctx.moveTo(-9, hy - 17); ctx.lineTo(-6, hy - 23); ctx.moveTo(5, hy - 8); ctx.lineTo(10, hy - 20); ctx.lineTo(15, hy - 22); ctx.moveTo(9, hy - 17); ctx.lineTo(6, hy - 23); ctx.stroke(); }
    circ(0, hy, 10, hc);
    if (A.comb) { ctx.fillStyle = "#E8302A"; ctx.beginPath(); ctx.arc(-3, hy - 10, 3, 0, TAU); ctx.arc(1, hy - 12, 3, 0, TAU); ctx.arc(5, hy - 10, 3, 0, TAU); ctx.fill(); }
    ctx.fillStyle = "#1A1010"; if (happy) { ctx.strokeStyle = "#1A1010"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(-4, hy - 1, 2.5, Math.PI + .3, -.3); ctx.moveTo(6.5, hy - 1); ctx.arc(4, hy - 1, 2.5, Math.PI + .3, -.3); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(-4, hy - 1, 2, 0, TAU); ctx.arc(4, hy - 1, 2, 0, TAU); ctx.fill(); }
    if (A.beak) { ctx.fillStyle = "#F2A23A"; ctx.beginPath(); ctx.moveTo(-3, hy + 3); ctx.lineTo(3, hy + 3); ctx.lineTo(0, hy + 8); ctx.closePath(); ctx.fill(); }
    else if (A.snout) { ctx.fillStyle = A.snout; ctx.beginPath(); ctx.ellipse(0, hy + 5, 5, 3.5, 0, 0, TAU); ctx.fill(); }
    else { ctx.strokeStyle = "#3A2A1A"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, hy + 3, 3, .3, Math.PI - .3); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,120,140,.45)"; ctx.beginPath(); ctx.arc(-6.5, hy + 3, 2, 0, TAU); ctx.arc(6.5, hy + 3, 2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function pkgDraw(x, y, chute, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s || 1, s || 1);
    if (chute) { ctx.strokeStyle = "#5A5A6A"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(-20, -34); ctx.moveTo(9, -8); ctx.lineTo(20, -34); ctx.moveTo(0, -8); ctx.lineTo(0, -38); ctx.stroke(); ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.arc(0, -34, 22, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.moveTo(0, -34); ctx.arc(0, -34, 22, Math.PI * 1.33, Math.PI * 1.66); ctx.fill(); }
    box(-10, -10, 20, 18, "#C8925A", 3); ctx.strokeStyle = "#E8463F"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 8); ctx.moveTo(-10, -1); ctx.lineTo(10, -1); ctx.stroke();
    ctx.restore();
  }
  function platform(t, sx) {
    const reg = L.reg, top = t.top, x = sx, g = groundY(t.wx);
    if (reg === 0) { box(x - 46, top, 92, g - top + 6, "#D8503A"); ctx.fillStyle = "#FFF"; ctx.fillRect(x - 46, top, 92, 6); box(x - 12, g - 36, 24, 36, "#8A4A2A"); ctx.strokeStyle = "#FFF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 12, g - 36); ctx.lineTo(x + 12, g); ctx.moveTo(x + 12, g - 36); ctx.lineTo(x - 12, g); ctx.stroke(); }
    else if (reg === 1) { ctx.fillStyle = "#6A4020"; ctx.fillRect(x - 10, top, 20, g - top); ctx.fillStyle = "#3E8E3A"; ctx.beginPath(); ctx.arc(x, top - 40, 54, 0, TAU); ctx.fill(); box(x - 48, top - 4, 96, 12, "#A8703A"); }
    else if (reg === 2) { ctx.fillStyle = "#C8503A"; ctx.beginPath(); ctx.moveTo(x - 52, top + 4); ctx.lineTo(x + 52, top + 4); ctx.lineTo(x + 38, top + 34); ctx.lineTo(x - 38, top + 34); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#F2F2F8"; ctx.fillRect(x - 50, top, 100, 6); }
    else { ctx.fillStyle = "#E8F4FF"; ctx.beginPath(); ctx.ellipse(x, g, 56, g - top + 10, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "#A8C8E0"; ctx.lineWidth = 2; ctx.stroke(); for (let r2 = 1; r2 < 4; r2++) { ctx.beginPath(); ctx.moveTo(x - 50, g - r2 * (g - top) / 4); ctx.lineTo(x + 50, g - r2 * (g - top) / 4); ctx.stroke(); } ctx.fillStyle = "#2A3A5A"; ctx.beginPath(); ctx.arc(x, g, 14, Math.PI, 0); ctx.fill(); }
    // sepet
    const bx = x + 10; ctx.fillStyle = t.done ? "#7CC05A" : "#E8B860"; ctx.beginPath(); ctx.moveTo(bx - 20, top - 22); ctx.lineTo(bx + 20, top - 22); ctx.lineTo(bx + 15, top); ctx.lineTo(bx - 15, top); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "rgba(90,50,20,.5)"; ctx.lineWidth = 1.5; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(bx + i * 10, top - 22); ctx.lineTo(bx + i * 8, top); ctx.stroke(); }
    if (!t.done) { const a = .5 + .5 * Math.sin(clock * 5); ctx.strokeStyle = "rgba(255,230,90," + a + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx, top - 22, 28, 8, 0, 0, TAU); ctx.stroke(); txt("📦", bx, top - 52 - Math.sin(clock * 4) * 4, 20, "#fff"); }
    animal(t.kind, x - 26, top, 1.1, clock + t.wx, t.cheer > 0 || t.done);
    if (t.miss > 0) txt("?", x - 26, top - 70, 22, "#fff", "center", 4);
  }
  function drawWorld() {
    const R = L.R, cam = P.wx;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, R.sky[0]); g.addColorStop(1, R.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,248,200,.9)"; ctx.beginPath(); ctx.arc(820, 90, 40, 0, TAU); ctx.fill();
    // bulutlar (uzak)
    ctx.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 7; i++) { const x = ((i * 260 - cam * .2) % (W + 300) + W + 300) % (W + 300) - 150, y = 60 + (i * 47) % 160; ctx.beginPath(); ctx.ellipse(x, y, 54, 16, 0, 0, TAU); ctx.ellipse(x - 28, y + 5, 30, 13, 0, 0, TAU); ctx.ellipse(x + 26, y - 7, 34, 16, 0, 0, TAU); ctx.fill(); }
    // tepeler
    const layer = (col, f, base, amp, fr) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 16) { const wx = x + cam * f; ctx.lineTo(x, base - Math.sin(wx * fr) * amp - Math.sin(wx * fr * 2.7) * amp * .3); } ctx.lineTo(W, H); ctx.fill(); };
    if (L.reg === 3) { ctx.fillStyle = "#C8D8EA"; ctx.beginPath(); ctx.moveTo(0, 420); for (let i = -1; i < 9; i++) { const x = i * 160 - (cam * .25) % 160; ctx.lineTo(x + 80, 240 + (i * 37 % 60)); ctx.lineTo(x + 160, 420); } ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill(); }
    layer(R.hill[0], .3, 420, 34, .005); layer(R.hill[1], .55, 460, 26, .008);
    // zemin
    ctx.fillStyle = R.ground; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 10) ctx.lineTo(x, groundY(x + cam - PX)); ctx.lineTo(W, H); ctx.fill();
    if (R.sea) { ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = ((i * 83 - cam) % W + W) % W; ctx.beginPath(); ctx.moveTo(x, 528 + (i % 3) * 18); ctx.quadraticCurveTo(x + 12, 520 + (i % 3) * 18, x + 24, 528 + (i % 3) * 18); ctx.stroke(); } }
    // süsler
    for (const d of L.deco) {
      const sx = d.wx - cam + PX; if (sx < -80 || sx > W + 80) continue; const gy = groundY(d.wx);
      if (L.reg === 0) { if (d.k === 0) { ctx.fillStyle = "#6A4A2A"; ctx.fillRect(sx - 3, gy - 30, 6, 30); circ(sx, gy - 40, 20, "#4E9E3A", false); } else if (d.k === 1) { for (let i = 0; i < 3; i++) { ctx.fillStyle = ["#FFF", "#FFE066", "#FF8AA8"][i]; ctx.beginPath(); ctx.arc(sx + i * 8, gy - 6, 3.5, 0, TAU); ctx.fill(); } } else { ctx.strokeStyle = "#A8703A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx - 20, gy - 16); ctx.lineTo(sx + 20, gy - 16); ctx.moveTo(sx - 20, gy - 6); ctx.lineTo(sx + 20, gy - 6); ctx.moveTo(sx - 14, gy); ctx.lineTo(sx - 14, gy - 22); ctx.moveTo(sx + 14, gy); ctx.lineTo(sx + 14, gy - 22); ctx.stroke(); } }
      else if (L.reg === 1) { ctx.fillStyle = "#5A3A1E"; ctx.fillRect(sx - 4, gy - 40, 8, 40); ctx.fillStyle = d.k ? "#2E6E2A" : "#3E7E3A"; ctx.beginPath(); ctx.moveTo(sx - 26, gy - 30); ctx.lineTo(sx, gy - 100 - d.r * 30); ctx.lineTo(sx + 26, gy - 30); ctx.fill(); }
      else if (L.reg === 2) { if (d.k === 0) { ctx.fillStyle = "#F2D890"; ctx.beginPath(); ctx.ellipse(sx, gy + 6, 40, 12, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, gy); ctx.quadraticCurveTo(sx + 6, gy - 30, sx - 4, gy - 50); ctx.stroke(); ctx.fillStyle = "#3E9E4A"; ctx.beginPath(); ctx.ellipse(sx - 14, gy - 50, 16, 5, -.4, 0, TAU); ctx.ellipse(sx + 6, gy - 52, 16, 5, .4, 0, TAU); ctx.fill(); } }
      else { if (d.k === 0) { ctx.fillStyle = "#3E6A5A"; ctx.beginPath(); ctx.moveTo(sx - 18, gy); ctx.lineTo(sx, gy - 60); ctx.lineTo(sx + 18, gy); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(sx - 8, gy - 34); ctx.lineTo(sx, gy - 60); ctx.lineTo(sx + 8, gy - 34); ctx.fill(); } else if (d.k === 1) { circ(sx, gy - 10, 10, "#fff", false); circ(sx, gy - 26, 7, "#fff", false); } }
    }
    // pist (başlangıç ve bitiş)
    for (const px of [60, L.len + 400]) { const sx = px - cam + PX; if (sx > -200 && sx < W + 200) { ctx.fillStyle = "#5A5A6A"; ctx.fillRect(sx - 120, groundY(px) - 6, 240, 12); ctx.fillStyle = "#fff"; for (let i = -100; i < 100; i += 30) ctx.fillRect(sx + i, groundY(px) - 1, 16, 3); } }
    // hedefler
    for (const t of L.targets) { const sx = t.wx - cam + PX; if (sx > -120 && sx < W + 120) platform(t, sx); }
    // tahmin gölgesi
    if (!L.done) { const pr = predict(); if (pr) { const sx = pr.x - cam + PX; const good = pr.t && !pr.t.done; ctx.strokeStyle = good ? "rgba(90,220,90,.9)" : "rgba(255,255,255,.75)"; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.ellipse(sx, pr.y, 22, 7, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); if (good) txt("✓", sx, pr.y - 18, 20, "#5ADA5A", "center", 3); } }
    // paketler
    for (const p of L.pkgs) { const sx = p.x - cam + PX; ctx.globalAlpha = p.land > 3 ? Math.max(0, 4 - p.land) : 1; pkgDraw(sx, p.y - 8, !p.land && p.chute, 1); ctx.globalAlpha = 1; }
    // balonlar
    for (const b of L.balloons) { if (b.got) continue; const sx = b.wx - cam + PX; if (sx < -40 || sx > W + 40) continue; const by = b.y + Math.sin(clock * 2 + b.wx) * 6; ctx.strokeStyle = "#5A5A6A"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx, by + 18); ctx.quadraticCurveTo(sx + 4, by + 30, sx, by + 40); ctx.stroke(); ctx.fillStyle = b.col; ctx.beginPath(); ctx.ellipse(sx, by, 15, 19, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.ellipse(sx - 5, by - 6, 4, 6, 0, 0, TAU); ctx.fill(); }
    // kuşlar
    for (const b of L.birds) { const sx = b.wx - cam + PX; if (sx < -40 || sx > W + 40) continue; const by = b.y + Math.sin(b.ph * 2) * 20, fl = Math.sin(clock * 16) * 8; ctx.fillStyle = "#5A5A7A"; ctx.beginPath(); ctx.ellipse(sx, by, 12, 8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "#5A5A7A"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx - 4, by - 2); ctx.quadraticCurveTo(sx - 10, by - 14 - fl, sx - 22, by - 8 - fl); ctx.moveTo(sx + 2, by - 2); ctx.quadraticCurveTo(sx + 8, by - 14 - fl, sx + 18, by - 8 - fl); ctx.stroke(); ctx.fillStyle = "#F2A23A"; ctx.beginPath(); ctx.moveTo(sx - 12, by); ctx.lineTo(sx - 20, by + 2); ctx.lineTo(sx - 12, by + 4); ctx.fill(); circ(sx - 6, by - 2, 1.6, "#fff", false); }
    // uçak
    const rot = clamp(P.vy / 500, -.35, .35) + (P.wob > 0 ? Math.sin(P.wob * 30) * .2 : 0);
    plane(PX, P.y, COLORS[sv.color].c, sv.model, clock, rot);
    // parçacıklar
    for (const q of L.parts) { const sx = q.x - cam + PX; ctx.globalAlpha = Math.max(0, 1 - q.t / q.d); ctx.fillStyle = q.col; ctx.fillRect(sx - 3, q.y - 3, 6, 6); } ctx.globalAlpha = 1;
    if (L.reg === 3) { ctx.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 40; i++) { const x = ((i * 137 - cam * .8 + clock * 20) % W + W) % W, y = (i * 61 + clock * 50) % 520; ctx.beginPath(); ctx.arc(x, y, 2 + i % 2, 0, TAU); ctx.fill(); } }
  }
  const btns = [];
  function btn(x, y, w, h, label, fn, o) { o = o || {}; btns.push({ x, y, w, h, fn }); rr(x, y + 4, w, h, h / 2.4); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fill(); rr(x, y, w, h, h / 2.4); ctx.fillStyle = o.bg || "#FFD23F"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); txt(label, x + w / 2, y + h / 2 + 2, o.fs || 24, o.fg || "#5A3A00"); }
  function drawHud() {
    rr(12, 10, 300, 50, 25); ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.fill();
    L.targets.forEach((t, i) => { const x = 40 + i * 34; if (t.done) pkgDraw(x, 42, false, 1.1); else { ctx.strokeStyle = "#B8A890"; ctx.setLineDash([4, 3]); ctx.lineWidth = 2; rr(x - 11, 22, 22, 20, 4); ctx.stroke(); ctx.setLineDash([]); } });
    const bx = 40 + L.targets.length * 34 + 10; ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.ellipse(bx, 34, 9, 12, 0, 0, TAU); ctx.fill(); txt(String(L.got), bx + 22, 36, 20, "#C8302A", "left");
    // ilerleme
    const f = clamp(P.wx / L.len, 0, 1); rr(330, 24, 300, 14, 7); ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fill(); rr(330, 24, 300 * f, 14, 7); ctx.fillStyle = "#4CAF50"; ctx.fill(); plane(330 + 300 * f, 31, COLORS[sv.color].c, sv.model, clock, 0, .28);
    for (const t of L.targets) { const x = 330 + 300 * clamp(t.wx / L.len, 0, 1); ctx.fillStyle = t.done ? "#4CAF50" : "#F2C230"; ctx.beginPath(); ctx.arc(x, 31, 5, 0, TAU); ctx.fill(); }
    txt((L.idx + 1) + ". " + L.R.n, W - 20, 30, 18, "#fff", "right", 4);
    if (!L.done) btn(W - 170, H - 130, 150, 110, "📦", dropPkg, { fs: 52, bg: "#F2A23A" });
    if (bubble && clock - bubble.time < 3.5) { const a = clock - bubble.time; ctx.globalAlpha = Math.min(1, (3.5 - a) / .5); ctx.font = "700 19px Fredoka, Rubik, sans-serif"; const w = ctx.measureText(bubble.t).width + 50; rr(W / 2 - w / 2, 70, w, 42, 21); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fill(); ctx.strokeStyle = "#E8463F"; ctx.lineWidth = 3; ctx.stroke(); txt(bubble.t, W / 2, 92, 19, "#5A2A1A"); ctx.globalAlpha = 1; }
    if (L.t < 4 && !sv.intro) { txt("Parmağınla uçağı yukarı aşağı sürükle, 📦 ile paketi bırak!", W / 2, H - 40, 20, "#fff", "center", 5); }
    if (L.done && L.doneT > 1.4) drawEnd();
  }
  function drawEnd() {
    btns.length = 0;
    ctx.fillStyle = "rgba(20,40,70,.4)"; ctx.fillRect(0, 0, W, H);
    rr(200, 90, 560, 420, 30); ctx.fillStyle = "#FFFBEE"; ctx.fill(); ctx.strokeStyle = "#E8463F"; ctx.lineWidth = 6; ctx.stroke();
    txt("Uçuş tamam!", W / 2, 140, 40, "#E8463F");
    const a = L.doneT - 1.4;
    for (let i = 0; i < 3; i++) { const on = i < L.stars && a > .3 + i * .3; star(W / 2 - 70 + i * 70, 210, on ? 28 : 24, on ? "#FFD23F" : "#E4E4E4"); }
    L.targets.forEach((t, i) => { const x = W / 2 - (L.targets.length - 1) * 40 + i * 80; animal(t.kind, x, 330, 1.2, clock + i, t.done); if (t.done) pkgDraw(x + 20, 330, false, .9); });
    txt(L.delivered + " / " + L.targets.length + " paket  ·  🎈 " + L.got, W / 2, 370, 22, "#5A3A2A");
    if (L.newUnlock) txt("Yeni: " + L.newUnlock.n + "! Hangar'a bak.", W / 2, 400, 18, "#2E86DE");
    if (L.idx < 11) btn(W / 2 + 20, 430, 210, 64, "Sonraki ▶", () => { sfx.tap(); buildLevel(L.idx + 1); }, { bg: "#4CAF50", fg: "#fff", fs: 26 });
    btn(L.idx < 11 ? W / 2 - 230 : W / 2 - 220, 430, 110, 64, "↻", () => { sfx.tap(); buildLevel(L.idx); }, { fs: 30 });
    btn(L.idx < 11 ? W / 2 - 110 : W / 2 + 10, 430, L.idx < 11 ? 110 : 210, 64, L.idx < 11 ? "🗺" : "🗺 Harita", () => { sfx.tap(); toMap(); }, { bg: "#5BB4EA", fg: "#fff", fs: 26 });
  }
  function star(x, y, r, col) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = "#C88A00"; ctx.lineWidth = 2; ctx.stroke(); }

  /* ---------- harita ve hangar ---------- */
  const NODES = []; for (let i = 0; i < 12; i++) { const r = Math.floor(i / 3), j = i % 3; const cx = [170, 400, 600, 810][r]; NODES.push({ x: cx + (j - 1) * 62, y: [380, 300, 400, 290][r] + (j === 1 ? -50 : 0) }); }
  function drawMap() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8ED4F8"); g.addColorStop(1, "#3A94D0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    txt("Minik Pilot", W / 2, 54, 46, "#fff", "center", 8); txt("Bir uçuşa dokun!", W / 2, 96, 20, "#FFF6C8", "center", 5);
    REGIONS.forEach((R, r) => { const cx = [170, 400, 600, 810][r], cy = [380, 300, 400, 290][r] + 20; ctx.fillStyle = "rgba(0,40,80,.2)"; ctx.beginPath(); ctx.ellipse(cx, cy + 22, 115, 42, 0, 0, TAU); ctx.fill(); ctx.fillStyle = R.hill[1]; ctx.beginPath(); ctx.ellipse(cx, cy + 10, 112, 40, 0, 0, TAU); ctx.fill(); ctx.fillStyle = R.hill[0]; ctx.beginPath(); ctx.ellipse(cx, cy, 110, 40, 0, 0, TAU); ctx.fill(); txt(R.n, cx, cy + 40, 17, "#fff", "center", 4); animal(R.animals[0], cx + 80, cy, .8, clock, false); });
    ctx.setLineDash([8, 10]); ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4; ctx.beginPath(); NODES.forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y)); ctx.stroke(); ctx.setLineDash([]);
    let cur = 0; for (let i = 0; i < 12; i++) if (unlocked(i)) cur = i;
    NODES.forEach((n, i) => { const un = unlocked(i), st = sv.stars[i] || 0; btns.push({ x: n.x - 28, y: n.y - 28, w: 56, h: 56, fn: () => { if (un) { sfx.tap(); buildLevel(i); } else { sfx.no(); say("Önce önceki uçuşu bitir!"); } } }); circ(n.x, n.y + 4, 26, "rgba(0,0,0,.2)", false); circ(n.x, n.y, 26, !un ? "#9AA8B8" : st ? "#4CAF50" : "#FFD23F"); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); txt(un ? String(i % 3 + 1) : "🔒", n.x, n.y + 2, un ? 22 : 16, st ? "#fff" : "#5A3A00"); for (let k = 0; k < st; k++) star(n.x - 16 + k * 16, n.y + 38, 7, "#FFD23F"); });
    const cn = NODES[cur]; plane(cn.x, cn.y - 50 + Math.sin(clock * 3) * 6, COLORS[sv.color].c, sv.model, clock, 0, .7);
    rr(16, H - 70, 210, 54, 27); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fill(); star(48, H - 43, 16, "#FFD23F"); txt(totalStars() + " / 36", 72, H - 42, 24, "#C88A00", "left");
    btn(W - 230, H - 76, 210, 60, "🛩 Hangar", () => { sfx.tap(); state = "hangar"; say("Hangar! Uçağını seç."); }, { bg: "#E8463F", fg: "#fff", fs: 24 });
    btn(240, H - 70, 170, 50, sv.easy ? "⭐ Kolay: açık" : "Kolay: kapalı", () => { sv.easy = !sv.easy; save(); sfx.tap(); say(sv.easy ? "Kolay mod açık. Paketler sepete yardım alır." : "Kolay mod kapalı."); }, { bg: sv.easy ? "#FFD23F" : "#E4EEF6", fs: 17 });
  }
  function drawHangar() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#C8D8E8"); g.addColorStop(1, "#8A9AAA"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#6A7A8A"; ctx.fillRect(0, 420, W, 180); ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 2; for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 420); ctx.stroke(); }
    txt("Hangar", W / 2, 50, 40, "#fff", "center", 7);
    plane(W / 2, 200, COLORS[sv.color].c, sv.model, clock, Math.sin(clock) * .05, 2.4);
    const ts = totalStars();
    COLORS.forEach((c, i) => { const x = 160 + i * 128, y = 360, ok = ts >= c.need; circ(x, y, 34, ok ? c.c : "#B8C0C8"); if (sv.color === i) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 40, 0, TAU); ctx.stroke(); } if (!ok) { star(x - 10, y, 10, "#FFD23F"); txt(String(c.need), x + 12, y + 1, 16, "#3A3A4A"); } btns.push({ x: x - 36, y: y - 36, w: 72, h: 72, fn: () => { if (ok) { sv.color = i; save(); sfx.pop(); say(c.n + "!"); } else { sfx.no(); say(c.need + " yıldız topla, bu renk senin!"); } } }); });
    MODELS.forEach((m, i) => { const x = 170 + i * 205, y = 470, ok = ts >= m.need; rr(x - 90, y - 34, 180, 80, 18); ctx.fillStyle = sv.model === i ? "#FFD23F" : ok ? "#FFFFFF" : "#B8C0C8"; ctx.fill(); plane(x, y - 4, ok ? COLORS[sv.color].c : "#9AA0A8", i, clock, 0, .55); txt(ok ? m.n : "★ " + m.need, x, y + 34, 15, "#3A3A4A"); btns.push({ x: x - 90, y: y - 34, w: 180, h: 80, fn: () => { if (ok) { sv.model = i; save(); sfx.pop(); say(m.n + "!"); } else { sfx.no(); say(m.need + " yıldız topla, bu uçak senin!"); } } }); });
    btn(20, 20, 140, 54, "◀ Harita", () => { sfx.tap(); state = "map"; }, { bg: "#5BB4EA", fg: "#fff", fs: 22 });
  }
  function toMap() { state = "map"; L = null; if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} }

  function render() {
    btns.length = 0;
    if (state === "fly" && L) { drawWorld(); drawHud(); }
    else if (state === "hangar") drawHangar();
    else drawMap();
    if (state !== "fly" && bubble && clock - bubble.time < 3) { ctx.font = "700 18px Fredoka, Rubik, sans-serif"; const w = ctx.measureText(bubble.t).width + 50; rr(W / 2 - w / 2, 116, w, 40, 20); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fill(); txt(bubble.t, W / 2, 137, 18, "#5A2A1A"); }
  }

  /* ---------- giriş ---------- */
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  const steer = new Set();
  cv.addEventListener("pointerdown", (e) => {
    audio(); const p = cpos(e);
    const b = btns.slice().reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) { b.fn(); return; }
    if (state === "fly" && L && !L.done) { steer.add(e.pointerId); P.ty = clamp(p.y, 70, 380); try { cv.setPointerCapture(e.pointerId); } catch (er) {} if (!sv.intro && L.t > 2) { sv.intro = true; save(); } }
  });
  cv.addEventListener("pointermove", (e) => { if (!steer.has(e.pointerId) || state !== "fly" || !L) return; const p = cpos(e); P.ty = clamp(p.y, 70, 380); });
  const endP = (e) => steer.delete(e.pointerId); cv.addEventListener("pointerup", endP); cv.addEventListener("pointercancel", endP);
  addEventListener("keydown", (e) => { if (e.code === "ArrowUp" || e.code === "KeyW") { keys.up = true; e.preventDefault(); } if (e.code === "ArrowDown" || e.code === "KeyS") { keys.down = true; e.preventDefault(); } if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); audio(); if (state === "fly") dropPkg(); } });
  addEventListener("keyup", (e) => { if (e.code === "ArrowUp" || e.code === "KeyW") keys.up = false; if (e.code === "ArrowDown" || e.code === "KeyS") keys.down = false; });
  $("mapBtn").onclick = () => { audio(); sfx.tap(); toMap(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  /* ---------- test kancası: otomatik pilot ---------- */
  window.__mp = {
    get L() { return L; }, get P() { return P; }, get state() { return state; }, sv: () => sv, buildLevel, toMap, update, render, dropPkg, setFast(v) { fast = v; },
    auto(idx, easy, skill) { // skill: 0..1 bırakma isabeti
      const old = sv.easy; sv.easy = easy; fast = true; buildLevel(idx); let t = 0;
      while (!L.done && t < 120) { P.ty = 230; const pr = predict(); const tg = L.targets.find((q) => !q.done && q.wx > P.wx + PX - 40); if (pr && tg && L.cool <= 0) { const err = (Math.random() - .5) * (1 - skill) * 220; if (Math.abs(pr.x + err - tg.wx) < 14) dropPkg(); } update(1 / 60); t += 1 / 60; }
      for (let i = 0; i < 300; i++) update(1 / 60);
      fast = false; sv.easy = old; const r = { del: L.delivered, n: L.targets.length, got: L.got, stars: L.stars }; return r;
    }
  };
})();
