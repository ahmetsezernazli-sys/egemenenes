/* Fındık'ın Yolculuğu — Egemen için zıplama macerası */
(function () {
  "use strict";
  const W = 960, H = 600, TS = 48, ROWS = 12, OY = 24, TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "findik-yolculugu";
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---------- bölüm parçaları ---------- */
  const E10 = "..........", G10 = "##########";
  const CH = {
    start: { m: ["........", "........", "........", "........", "........", "........", "........", "........", "....a.a.", ".P......", "########", "########"] },
    flat: { m: [E10, E10, E10, E10, E10, E10, E10, "...a.a.a..", E10, E10, G10, G10] },
    hill: { m: [E10, E10, E10, E10, E10, ".....*.a..", E10, "....####..", "..a.####..", "...#######", G10, G10] },
    gap2: { m: [".........", ".........", ".........", ".........", ".........", ".........", ".........", "...a.a...", ".........", ".........", "###..####", "###..####"] },
    gap: { m: [E10, E10, E10, E10, E10, E10, "....a.....", "...a.a....", E10, E10, "###...####", "###...####"], tip: "Boşluğun üstünden zıpla!" },
    plat: { m: ["............", "............", "............", "......*.....", ".....===....", "............", "..a.a....a..", ".====...===.", "............", "............", "############", "############"] },
    beetle: { m: ["............", "............", "............", "............", "............", "............", "............", "....a.a.a...", "............", ".......B....", "############", "############"], tip: "Kötü böceğin üstüne zıpla!" },
    beetle2: { m: ["..............", "..............", "..............", "..............", "..............", ".....a.a......", "....====......", "..............", "..............", "...B......B...", "##############", "##############"] },
    crate: { m: [E10, E10, E10, E10, E10, E10, "....C.C...", E10, E10, E10, G10, G10], tip: "Kutuya alttan kafanla vur, elmalar çıksın!" },
    spring: { m: [E10, E10, "....a.....", "....a.....", "....a.....", E10, "......####", "......####", "......####", "......####", "..S...####", G10], tip: "Yaya zıpla, yükseğe uç!" },
    moving: { m: ["..............", "..............", "..............", "..............", "..............", ".......*......", "....a.a.a.....", "..............", "...M..........", "..............", "###........###", "###........###"], tip: "Uçan yaprağa bin!" },
    glide: { m: ["..............", "..............", "..............", "....*.........", "...###........", "...###..a.a.a.", "..####........", "..####...a.a..", ".#####........", ".#####........", "######.......#", "######.......#"], tip: "Zıplama tuşunu basılı tut, yaprakla süzül!" },
    stairs: { m: ["............", "............", "..........*.", ".........===", "............", "......===...", "............", "...===......", "............", "............", "############", "############"] },
    bigGap: { m: ["............", "............", "............", "............", "............", "............", "....a...*...", "............", "...==..==...", "............", "##.........#", "##.........#"] },
    starGap: { m: [E10, E10, E10, E10, E10, E10, "....*.....", E10, E10, E10, "###..#####", "###..#####"] },
    vert: { m: ["............", "............", "......*.....", ".....####...", ".....####...", ".....####...", ".....####...", ".....####...", ".....####...", "...V.####...", "############", "############"], tip: "Asansör yaprağa bin, yukarı çık!" },
    friend: { m: [E10, E10, E10, E10, E10, E10, E10, "..a.a.a...", E10, "......F...", G10, G10] },
    bat: { m: ["............", "............", "............", "............", "............", "...a...a....", ".....b......", "............", "............", "............", "############", "############"], tip: "Yarasaya dikkat! Üstüne zıplayabilirsin." },
    goal: { m: ["............", "............", "............", "............", "............", "............", "............", "..a.a.a.....", "............", "........E...", "############", "############"] }
  };
  const WORLDS = [
    { n: "Orman", sky: ["#9EDBFA", "#D8F3FF"], hill: ["#8FD07A", "#5FAE52"], top: "#6CC24A", topD: "#4E9E34", in: "#A0683A", inD: "#7A4A26", plank: "#B07840", water: "#4AA6E0", enemy: "bocek", slip: false },
    { n: "Sahil", sky: ["#7CCBF2", "#FFE9B8"], hill: ["#5FC0D8", "#2E94C0"], top: "#F3D890", topD: "#D9B86A", in: "#E0B870", inD: "#C29550", plank: "#9A6A3A", water: "#2EA6D8", enemy: "yengec", slip: false },
    { n: "Karlı Dağ", sky: ["#B8D8F0", "#EEF6FF"], hill: ["#DCE8F4", "#A9C2DC"], top: "#FFFFFF", topD: "#D2E4F4", in: "#8FA8C4", inD: "#6E87A6", plank: "#A8D8F0", water: "#6EB8E0", enemy: "kartopu", slip: true },
    { n: "Gece Bahçesi", sky: ["#1E2A5A", "#4A3A7A"], hill: ["#2E3E70", "#22305A"], top: "#4EA87A", topD: "#2E7A56", in: "#4A3A6A", inD: "#36294F", plank: "#7A5AA8", water: "#3A5AA8", enemy: "bocek", slip: false, night: true }
  ];
  const LEVELS = [
    ["start", "flat", "hill", "gap2", "crate", "beetle", "friend", "plat", "goal"],
    ["start", "flat", "crate", "gap", "beetle", "plat", "starGap", "friend", "hill", "stairs", "goal"],
    ["start", "hill", "spring", "glide", "beetle2", "friend", "starGap", "plat", "goal"],
    ["start", "flat", "moving", "gap", "beetle", "friend", "plat", "bigGap", "starGap", "goal"],
    ["start", "crate", "bigGap", "beetle2", "spring", "friend", "moving", "stairs", "goal"],
    ["start", "hill", "glide", "moving", "beetle2", "vert", "friend", "starGap", "plat", "goal"],
    ["start", "flat", "hill", "gap2", "beetle", "friend", "plat", "starGap", "goal"],
    ["start", "crate", "moving", "beetle2", "spring", "friend", "bigGap", "stairs", "goal"],
    ["start", "hill", "glide", "vert", "beetle2", "friend", "moving", "starGap", "plat", "goal"],
    ["start", "flat", "bat", "gap", "plat", "friend", "starGap", "crate", "goal"],
    ["start", "bat", "bigGap", "spring", "beetle2", "friend", "moving", "stairs", "goal"],
    ["start", "glide", "bat", "vert", "beetle2", "friend", "moving", "bigGap", "starGap", "plat", "goal"]
  ];
  const FRIENDS = [
    { n: "Sincap", c: "#E0843A", b: "#F8D8B0", ear: "pointy", x: "tail" },
    { n: "Tavşan", c: "#E8E4EE", b: "#FFFFFF", ear: "long", x: null },
    { n: "Baykuş", c: "#9A6A44", b: "#F3DDB4", ear: "tuft", x: "beak" },
    { n: "Kaplumbağa", c: "#7CC060", b: "#E8F0B0", ear: "none", x: "shell" },
    { n: "Martı", c: "#F4F4F8", b: "#FFFFFF", ear: "none", x: "beak" },
    { n: "Ahtapot", c: "#F08AB0", b: "#FFC8DC", ear: "none", x: "legs" },
    { n: "Penguen", c: "#2E3A5A", b: "#FFFFFF", ear: "none", x: "beak" },
    { n: "Fok", c: "#A8B0BC", b: "#D8DEE6", ear: "none", x: "whisker" },
    { n: "Kutup Tilkisi", c: "#F4F6FA", b: "#FFFFFF", ear: "pointy", x: "tail" },
    { n: "Ateş Böceği", c: "#C8E040", b: "#FFF6A0", ear: "antenna", x: "glow" },
    { n: "Köstebek", c: "#5A4636", b: "#8A7464", ear: "none", x: "nose" },
    { n: "Fıstık", c: "#8A5A34", b: "#F3D9B0", ear: "none", x: "kirpi" }
  ];
  const LNAMES = ["Orman Yolu", "Elma Ağaçları", "Yaprak Tepesi", "Kumsal", "Deniz Kayalığı", "Martı Adası", "Kar Yolu", "Buz Köprüsü", "Zirve", "Ateş Böcekleri", "Ay Işığı", "Eve Dönüş"];
  const HATS = [{ n: "Şapkasız", need: 0 }, { n: "Kırmızı şapka", need: 25 }, { n: "Çiçek", need: 60 }, { n: "Kar beresi", need: 110 }, { n: "Korsan", need: 170 }, { n: "Taç", need: 240 }, { n: "Sihirbaz", need: 320 }];
  // parça genişlik denetimi
  for (const k in CH) { const w = CH[k].m[0].length; CH[k].m.forEach((r, i) => { if (r.length !== w || CH[k].m.length !== ROWS) console.warn("parça", k, i, r.length, w); }); }

  /* ---------- kayıt ---------- */
  let sv = { done: {}, best: {}, apples: 0, friends: {}, hat: 0, intro: false };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.done) sv = Object.assign(sv, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch (e) {} };
  const unlocked = (i) => i === 0 || !!sv.done[i - 1];

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .32; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  let appleN = 0;
  const sfx = {
    jump() { tone(330, .16, "square", .05, 0, 660); },
    apple() { const f = 880 * Math.pow(2, (appleN++ % 8) / 12); tone(f, .12, "triangle", .08); tone(f * 1.5, .1, "sine", .04, now() + .05); },
    star() { const t = now(); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .2, "triangle", .07, t + i * .06)); },
    stomp() { tone(200, .12, "square", .07, 0, 90); noise(.12, .1, 1200, 1); const t = now(); tone(784, .1, "triangle", .06, t + .1); tone(1047, .12, "triangle", .06, t + .16); },
    hurt() { tone(500, .2, "triangle", .07, 0, 250); },
    spring() { tone(200, .35, "triangle", .1, 0, 900); },
    crate() { noise(.18, .14, 900, 1.2); tone(180, .08, "square", .05); },
    splash() { noise(.5, .12, 800, .6); },
    cloud() { const t = now(); [523, 659, 784].forEach((f, i) => tone(f, .25, "sine", .05, t + i * .08)); },
    friend() { const t = now(); [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => tone(f, .15, "triangle", .07, t + i * .08)); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .09, t + d); tone(f / 2, .3, "sine", .05, t + d); }); },
    tap() { tone(660, .07, "triangle", .06); }, no() { tone(220, .14, "square", .04); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONGS = [
    { bpm: 128, lead: [72, 0, 76, 0, 79, 0, 76, 79, 81, 0, 79, 0, 76, 0, 72, 0, 74, 0, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0], bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 60, 0, 50, 0, 57, 0, 50, 0, 57, 0, 55, 0, 50, 0, 48, 0, 55, 0] },
    { bpm: 120, lead: [69, 72, 76, 0, 74, 72, 69, 0, 67, 69, 72, 0, 69, 0, 0, 0, 69, 72, 76, 0, 79, 76, 74, 0, 72, 74, 69, 0, 69, 0, 0, 0], bass: [45, 0, 52, 0, 45, 0, 52, 0, 43, 0, 50, 0, 43, 0, 50, 0, 41, 0, 48, 0, 41, 0, 48, 0, 40, 0, 47, 0, 45, 0, 52, 0] }
  ];
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || document.hidden || state !== "play") { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const S = SONGS[L ? L.world % 2 : 0], d = 60 / S.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (S.lead[i]) tone(mf(S.lead[i]), d * 1.4, "square", .018, mNext, 0, mus); if (S.bass[i]) tone(mf(S.bass[i]), d * 1.2, "triangle", .06, mNext, 0, mus); if (i % 4 === 2) noise(.04, .025, 7000, 1); mStep++; mNext += d; } }, 90);
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find((v) => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let bubble = null;
  function say(t, show) { if (show !== false) bubble = { t, time: clock }; if (!canSpeak || muted || !trVoice || fast) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .92; u.pitch = 1.2; speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- bölüm kurma ---------- */
  let L = null, P = null, state = "map", clock = 0;
  function build(idx) {
    const world = Math.floor(idx / 3), Wd = WORLDS[world];
    const grid = []; for (let r = 0; r < ROWS; r++) grid.push([]);
    const ents = { apples: [], sl: [], enemies: [], springs: [], plats: [], tips: [] };
    let friend = null, goal = null, start = null, col = 0;
    for (const key of LEVELS[idx]) {
      const C = CH[key], w = C.m[0].length;
      if (C.tip) ents.tips.push({ x: col * TS, t: C.tip, done: false });
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < w; c++) {
        let ch = C.m[r][c]; const X = (col + c) * TS, Y = r * TS;
        if (ch === "a") { ents.apples.push({ x: X + 24, y: Y + 24, got: false, ph: Math.random() * 6 }); ch = "."; }
        else if (ch === "*") { ents.sl.push({ x: X + 24, y: Y + 24, got: false }); ch = "."; }
        else if (ch === "B") { ents.enemies.push({ k: Wd.enemy, x: X + 6, y: Y + 18, w: 36, h: 30, vx: -55, vy: 0, dead: 0, t: Math.random() * 5 }); ch = "."; }
        else if (ch === "b") { ents.enemies.push({ k: "yarasa", x: X, y: Y + 48, bx: X, by: Y + 48, w: 40, h: 28, vx: 70, vy: 0, dead: 0, t: Math.random() * 5, fly: true }); ch = "."; }
        else if (ch === "S") { ents.springs.push({ x: X + 4, y: Y + 26, w: 40, h: 22, t: 9 }); ch = "."; }
        else if (ch === "M") { ents.plats.push({ x: X, y: Y, w: 96, h: 18, x0: X, x1: X + 6 * TS, y0: Y, y1: Y, sp: 70, d: 1, dx: 0, dy: 0 }); ch = "."; }
        else if (ch === "V") { ents.plats.push({ x: X, y: Y, w: 96, h: 18, x0: X, x1: X, y0: Y - 6 * TS, y1: Y, sp: 60, d: -1, dx: 0, dy: 0, vert: true, wait: 0 }); ch = "."; }
        else if (ch === "F") { friend = { x: X + 24, y: Y + 48, found: false, hist: [], fx: 0, fy: 0, jump: 0 }; ch = "."; }
        else if (ch === "E") { goal = { x: X, y: Y + 48 }; ch = "."; }
        else if (ch === "P") { start = { x: X + 9, y: Y + 14 }; ch = "."; }
        grid[r][col + c] = ch;
      }
      col += w;
    }
    L = { idx, world, Wd, grid, cols: col, w: col * TS, friend, goal, start, ...ents, cam: 0, parts: [], pops: [], got: 0, total: ents.apples.length, stars: 0, crates: 0, t: 0, done: false, doneT: 0, falls: 0, bonks: 0, deco: [] };
    // kutu başına 3 elma
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < col; c++) if (grid[r][c] === "C") L.total += 3;
    for (let i = 0; i < 40; i++) L.deco.push({ x: Math.random() * L.w, y: Math.random() * 500, s: rnd(.5, 1.2), p: Math.random() * 6 });
    P = { x: start.x, y: start.y, vx: 0, vy: 0, w: 30, h: 34, ground: false, coy: 0, buf: 0, face: 1, inv: 0, glide: false, on: null, safe: { x: start.x, y: start.y }, t: 0, squash: 0, cloud: 0, jumpHeld: false };
    L.cam = 0; appleN = 0;
  }
  const tileAt = (c, r) => (r < 0 || r >= ROWS) ? "." : (c < 0 || c >= L.cols) ? "#" : L.grid[r][c];
  const solid = (ch) => ch === "#" || ch === "C";

  /* ---------- giriş ---------- */
  const keys = { L: false, R: false, J: false };
  const kmap = { ArrowLeft: "L", a: "L", A: "L", ArrowRight: "R", d: "D", D: "R", " ": "J", ArrowUp: "J", w: "J", W: "J", z: "J", Z: "J" };
  kmap.d = "R";
  addEventListener("keydown", (e) => {
    const k = kmap[e.key]; if (k) { e.preventDefault(); audio(); if (k === "J" && !keys.J && P) P.buf = .14; keys[k] = true; }
    else if ((e.key === "Enter") && state !== "play") { audio(); const b = btns.find((x) => x.main); if (b) b.fn(); }
    else if (e.key === "Escape" && state === "play") toMap();
  });
  addEventListener("keyup", (e) => { const k = kmap[e.key]; if (k) keys[k] = false; });
  addEventListener("blur", () => { keys.L = keys.R = keys.J = false; });
  document.querySelectorAll(".pad").forEach((b) => {
    const k = b.dataset.k;
    const down = (e) => { e.preventDefault(); audio(); if (k === "J" && !keys.J && P) P.buf = .14; keys[k] = true; b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch (er) {} };
    const up = (e) => { e.preventDefault(); keys[k] = false; b.classList.remove("on"); };
    b.addEventListener("pointerdown", down); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", up);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  });

  /* ---------- fizik ---------- */
  const GRAV = 2000, JUMPV = 790, SPRINGV = 1150, MAXV = 260, GLIDEV = 95;
  function collideX(p) {
    const r0 = Math.floor(p.y / TS), r1 = Math.floor((p.y + p.h - 1) / TS);
    if (p.vx > 0) { const c = Math.floor((p.x + p.w) / TS); for (let r = r0; r <= r1; r++) if (solid(tileAt(c, r))) { p.x = c * TS - p.w - .01; p.vx = 0; return true; } }
    else if (p.vx < 0) { const c = Math.floor(p.x / TS); for (let r = r0; r <= r1; r++) if (solid(tileAt(c, r))) { p.x = (c + 1) * TS + .01; p.vx = 0; return true; } }
    return false;
  }
  function collideY(p, prevBottom, isPlayer) {
    const c0 = Math.floor((p.x + 2) / TS), c1 = Math.floor((p.x + p.w - 2) / TS);
    p.ground = false;
    if (p.vy >= 0) {
      const r = Math.floor((p.y + p.h) / TS);
      for (let c = c0; c <= c1; c++) { const ch = tileAt(c, r); if (solid(ch) || (ch === "=" && prevBottom <= r * TS + 1)) { p.y = r * TS - p.h; p.vy = 0; p.ground = true; return ch; } }
    } else {
      const r = Math.floor(p.y / TS);
      for (let c = c0; c <= c1; c++) { const ch = tileAt(c, r); if (solid(ch)) { p.y = (r + 1) * TS; p.vy = 0; if (isPlayer && ch === "C") breakCrate(c, r); return ch; } }
    }
    return null;
  }
  function breakCrate(c, r) {
    L.grid[r][c] = "."; sfx.crate(); L.crates++;
    for (let i = 0; i < 3; i++) L.apples.push({ x: c * TS + 24, y: r * TS + 10, got: false, ph: 0, fly: { vx: (i - 1) * 90, vy: -420 - i * 40 } });
    for (let i = 0; i < 10; i++) L.parts.push({ x: c * TS + 24, y: r * TS + 24, vx: rnd(-160, 160), vy: rnd(-300, -60), life: rnd(.5, .9), t: 0, col: pick(["#B07840", "#D49A5A", "#8A5A2E"]), s: rnd(3, 6), sq: true });
  }
  function poof(x, y, cols, n) { for (let i = 0; i < (n || 12); i++) { const a = Math.random() * TAU, s = rnd(60, 220); L.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: rnd(.5, 1), t: 0, col: pick(cols), s: rnd(3, 6) }); } }
  function pop(x, y, t, col) { L.pops.push({ x, y, t, col: col || "#fff", time: L.t }); }
  function stepPlay(dt) {
    L.t += dt;
    const p = P, slip = L.Wd.slip;
    // platformlar
    for (const m of L.plats) {
      const ox = m.x, oy = m.y;
      if (m.vert) { if (m.wait > 0) m.wait -= dt; else { m.y += m.d * m.sp * dt; if (m.y <= m.y0) { m.y = m.y0; m.d = 1; m.wait = 1.2; } else if (m.y >= m.y1) { m.y = m.y1; m.d = -1; m.wait = 1.2; } } }
      else { m.x += m.d * m.sp * dt; if (m.x >= m.x1) { m.x = m.x1; m.d = -1; } else if (m.x <= m.x0) { m.x = m.x0; m.d = 1; } }
      m.dx = m.x - ox; m.dy = m.y - oy;
    }
    if (p.on) { p.x += p.on.dx; p.y += p.on.dy; }
    // girdi
    if (p.cloud > 0) { p.cloud -= dt; p.vx = 0; p.vy = 0; if (p.cloud <= 0) { p.inv = 1.2; } }
    else {
      const dir = (keys.R ? 1 : 0) - (keys.L ? 1 : 0);
      const acc = p.ground ? (slip ? 520 : 1900) : 1300, dec = p.ground ? (slip ? 260 : 2400) : 600;
      if (dir) { p.vx += dir * acc * dt; p.face = dir; } else { const s = Math.sign(p.vx); p.vx -= s * dec * dt; if (Math.sign(p.vx) !== s) p.vx = 0; }
      p.vx = clamp(p.vx, -MAXV * (slip ? 1.1 : 1), MAXV * (slip ? 1.1 : 1));
      p.coy = p.ground ? .11 : p.coy - dt; p.buf -= dt;
      if (p.buf > 0 && p.coy > 0) { p.vy = -JUMPV; p.coy = 0; p.buf = 0; p.ground = false; p.on = null; p.squash = -.25; sfx.jump(); }
      if (!keys.J && p.vy < -260 && !p.spr) p.vy = -260;
      p.vy += GRAV * dt;
      p.glide = keys.J && p.vy > 0 && !p.ground;
      if (p.glide && p.vy > GLIDEV) p.vy = Math.max(GLIDEV, p.vy - 4000 * dt);
      if (p.vy > 0) p.spr = false;
      p.vy = Math.min(p.vy, 900);
      p.x += p.vx * dt; collideX(p);
      const pb = p.y + p.h; p.y += p.vy * dt;
      const wasG = p.ground, gch = collideY(p, pb, true);
      p.on = null;
      if (!p.ground && p.vy >= 0) for (const m of L.plats) {
        if (p.x + p.w > m.x + 2 && p.x < m.x + m.w - 2 && pb <= m.y + 2 + Math.max(0, m.dy) && p.y + p.h >= m.y) { p.y = m.y - p.h; p.vy = 0; p.ground = true; p.on = m; break; }
      }
      if (p.ground && !wasG) p.squash = .3;
      // güvenli nokta
      if (p.ground && !p.on && (gch === "#" || gch === "C" || gch === "=")) {
        const r = Math.floor((p.y + p.h + 2) / TS), cl = Math.floor(p.x / TS), cr = Math.floor((p.x + p.w) / TS);
        const ok = (ch) => solid(ch) || ch === "=";
        if (ok(tileAt(cl, r)) && ok(tileAt(cr, r)) && !L.enemies.some((e) => !e.dead && Math.abs(e.x - p.x) < 140)) p.safe = { x: p.x, y: p.y };
      }
      // yaylar
      for (const s of L.springs) if (p.vy >= 0 && p.x + p.w > s.x + 4 && p.x < s.x + s.w - 4 && p.y + p.h >= s.y && p.y + p.h <= s.y + s.h + 14) { p.vy = -SPRINGV; p.spr = true; p.ground = false; s.t = 0; p.squash = -.4; sfx.spring(); }
      // düşme
      if (p.y > ROWS * TS + 40) { L.falls++; sfx.splash(); poof(p.x + 15, ROWS * TS - 10, ["#FFFFFF", "#BFE6FF", L.Wd.water], 16); p.x = p.safe.x; p.y = p.safe.y - 4; p.vx = p.vy = 0; p.cloud = .9; sfx.cloud(); if (L.falls === 1 || L.falls % 3 === 0) say(pick(["Bulut seni geri getirdi!", "Hop! Tekrar dene!", "Sorun değil, bir daha!"])); }
    }
    if (p.inv > 0) p.inv -= dt;
    p.squash *= Math.pow(.001, dt); p.t += dt * (Math.abs(p.vx) / 140 + .5);
    // düşmanlar
    for (const e of L.enemies) {
      if (e.dead) { e.dead += dt; continue; }
      e.t += dt;
      if (e.fly) { e.x += e.vx * dt; if (e.x > e.bx + 3 * TS) e.vx = -Math.abs(e.vx); if (e.x < e.bx - 3 * TS) e.vx = Math.abs(e.vx); e.y = e.by + Math.sin(e.t * 2.2) * 58; }
      else {
        e.vy += GRAV * dt; e.x += e.vx * dt;
        const hit = collideX(e); if (hit) e.vx = e.vx === 0 ? 55 : -Math.sign(e.vx || 1) * 55;
        const pb = e.y + e.h; e.y += e.vy * dt; collideY(e, pb, false);
        if (e.ground) { const ahead = e.vx > 0 ? e.x + e.w + 2 : e.x - 2, r = Math.floor((e.y + e.h + 4) / TS); const ch = tileAt(Math.floor(ahead / TS), r); if (!solid(ch) && ch !== "=") e.vx = -e.vx; }
        if (e.vx === 0) e.vx = -55;
      }
      // oyuncu teması
      if (p.cloud <= 0 && p.x + p.w > e.x + 4 && p.x < e.x + e.w - 4 && p.y + p.h > e.y + 4 && p.y < e.y + e.h - 2) {
        if (p.vy > 30 && p.y + p.h - e.y < 26) { e.dead = .001; p.vy = keys.J ? -720 : -520; p.spr = keys.J; sfx.stomp(); L.bonks++; poof(e.x + e.w / 2, e.y + e.h / 2, ["#FF8FB1", "#FFE066", "#FFFFFF", "#B98CFF"], 14); L.apples.push({ x: e.x + e.w / 2, y: e.y, got: false, ph: 0, fly: { vx: 0, vy: -380 } }); L.total++; pop(e.x + 20, e.y - 10, "Pıt!", "#FFE066"); }
        else if (p.inv <= 0) { p.inv = 1.3; p.vx = (p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1) * 420; p.vy = -420; p.ground = false; sfx.hurt(); pop(p.x + 15, p.y - 10, "Ay!", "#FFB0B0"); }
      }
    }
    // elmalar ve yıldızlar
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (const a of L.apples) {
      if (a.got) continue;
      if (a.fly) { a.fly.vy += GRAV * .8 * dt; a.x += a.fly.vx * dt; a.y += a.fly.vy * dt; if (a.fly.vy > 0 && a.y > a.fly.y0) {} const r = Math.floor((a.y + 14) / TS), c = Math.floor(a.x / TS); if (a.fly.vy > 0 && (solid(tileAt(c, r)) || tileAt(c, r) === "=")) { a.y = r * TS - 14; a.fly = null; } else if (a.y > ROWS * TS) { a.fly = null; a.x = cx; a.y = cy; } }
      if (Math.abs(a.x - cx) < 30 && Math.abs(a.y - cy) < 32) { a.got = true; L.got++; sfx.apple(); poof(a.x, a.y, ["#FF5A4E", "#FFD23F", "#7CF0A0"], 6); L.pops.push({ x: a.x, y: a.y, t: "+1", col: "#FFE0E0", time: L.t, small: true }); if (L.got % 10 === 0) say(numTr(L.got) + " elma!", false); }
    }
    for (const s of L.sl) if (!s.got && Math.abs(s.x - cx) < 32 && Math.abs(s.y - cy) < 34) { s.got = true; L.stars++; sfx.star(); poof(s.x, s.y, ["#FFD23F", "#FFFFFF", "#FFB800"], 18); pop(s.x, s.y - 20, "Yıldız!", "#FFE066"); say("Yıldız!", false); }
    // arkadaş
    const f = L.friend;
    if (f) {
      if (!f.found && Math.abs(f.x - cx) < 40 && Math.abs(f.y - 20 - cy) < 46) { f.found = true; f.jump = 1; sfx.friend(); poof(f.x, f.y - 24, ["#FFD23F", "#FF8FB1", "#7CF0A0", "#FFFFFF"], 24); say(FRIENDS[L.idx].n + " yavrusunu buldun! Haydi, birlikte eve gidelim!"); }
      if (f.found) { f.hist.push({ x: cx, y: p.y + p.h }); if (f.hist.length > 26) { const h = f.hist.shift(); f.x = lerp(f.x, h.x - p.face * 6, .5); f.y = lerp(f.y, h.y, .5); } }
      f.jump = Math.max(0, f.jump - dt);
    }
    // ipuçları
    for (const t of L.tips) if (!t.done && p.x > t.x - 120) { t.done = true; if (L.idx === 0 || !sv.tips || !sv.tips[t.t]) { say(t.t); sv.tips = sv.tips || {}; sv.tips[t.t] = 1; } }
    // varış
    if (!L.done && L.goal && p.x + p.w > L.goal.x + 28 && p.x < L.goal.x + 76 && p.y + p.h > L.goal.y - 90) finish();
    // parçacıklar
    for (const q of L.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 700 * dt; }
    L.parts = L.parts.filter((q) => q.t < q.life);
    L.pops = L.pops.filter((q) => L.t - q.time < 1.2);
    for (const s of L.springs) s.t += dt;
    // kamera
    const tgt = clamp(p.x + p.w / 2 - W * .42 + p.face * 50, 0, Math.max(0, L.w - W));
    L.cam = fast ? tgt : lerp(L.cam, tgt, 1 - Math.pow(.02, dt));
  }
  function numTr(n) { const o = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], t = ["", "on", "yirmi", "otuz", "kırk", "elli"]; return (t[Math.floor(n / 10)] + " " + o[n % 10]).trim().replace(/^./, (c) => c.toUpperCase()); }
  function finish() {
    L.done = true; L.doneT = L.t; sfx.win(); keys.L = keys.R = false;
    const i = L.idx, first = !sv.done[i];
    sv.done[i] = true; const b = sv.best[i] || { a: 0, s: 0 };
    sv.best[i] = { a: Math.max(b.a, L.got), s: Math.max(b.s, L.stars), t: L.total, st: L.stars + L.stars0() };
    const before = sv.apples; sv.apples += L.got;
    if (L.friend && L.friend.found) sv.friends[i] = true;
    L.newHat = HATS.findIndex((h, k) => k > 0 && before < h.need && sv.apples >= h.need);
    save();
    for (let k = 0; k < 40; k++) L.parts.push({ x: L.goal.x + 48, y: L.goal.y - 60, vx: rnd(-260, 260), vy: rnd(-600, -200), life: rnd(1, 1.8), t: 0, col: pick(["#FF5A4E", "#FFD23F", "#7CF0A0", "#5BB4EA", "#FF8FB1"]), s: rnd(3, 6), sq: true });
    say(i === 11 ? "Yaşasın! Fındık bütün arkadaşlarıyla evine döndü!" : "Yaşasın! Eve vardın! " + numTr(L.got) + " elma topladın.");
    void first;
  }

  /* ---------- çizim yardımcıları ---------- */
  const btns = [];
  const mouse = { x: -1, y: -1 };
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, stroke) { ctx.font = "700 " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = "rgba(30,40,70,.75)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function btn(x, y, w, h, label, fn, o) {
    o = o || {}; btns.push({ x, y, w, h, fn, main: o.main });
    const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    rr(x, y + 5, w, h, h / 2.4); ctx.fillStyle = o.sh || "rgba(0,0,0,.28)"; ctx.fill();
    rr(x, y + (hov ? 2 : 0), w, h, h / 2.4); ctx.fillStyle = o.bg || "#FFD23F"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
    txt(label, x + w / 2, y + h / 2 + 2 + (hov ? 2 : 0), o.fs || 26, o.fg || "#5A3A00");
  }
  function apple(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = "#E8463F"; g.beginPath(); g.arc(-4, 2, 9, 0, TAU); g.arc(4, 2, 9, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(-6, -1, 2.5, 4, -.4, 0, TAU); g.fill();
    g.strokeStyle = "#6B4524"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -6); g.lineTo(1, -11); g.stroke();
    g.fillStyle = "#4CAF50"; g.beginPath(); g.ellipse(5, -10, 5, 2.5, -.5, 0, TAU); g.fill();
    g.restore();
  }
  function star(g, x, y, r, col) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fillStyle = col || "#FFD23F"; g.fill(); g.strokeStyle = "#C88A00"; g.lineWidth = 2; g.stroke(); }
  function hat(g, k) {
    if (k === 1) { g.fillStyle = "#E8463F"; g.beginPath(); g.arc(0, -15, 11, Math.PI, 0); g.fill(); g.fillRect(2, -16, 16, 4); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -26, 3, 0, TAU); g.fill(); }
    else if (k === 2) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.fillStyle = ["#FF8FB1", "#FFE066", "#B98CFF", "#FFFFFF", "#7CC8F0"][i]; g.beginPath(); g.arc(-2 + Math.cos(a) * 5, -22 + Math.sin(a) * 5, 4, 0, TAU); g.fill(); } g.fillStyle = "#F5B400"; g.beginPath(); g.arc(-2, -22, 3, 0, TAU); g.fill(); }
    else if (k === 3) { g.fillStyle = "#3E7CB1"; g.beginPath(); g.arc(0, -14, 12, Math.PI, 0); g.fill(); g.fillStyle = "#fff"; g.fillRect(-12, -16, 24, 4); g.beginPath(); g.arc(0, -28, 4.5, 0, TAU); g.fill(); }
    else if (k === 4) { g.fillStyle = "#2A2A3A"; g.beginPath(); g.moveTo(-15, -14); g.quadraticCurveTo(0, -36, 15, -14); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, -21, 3.5, 0, TAU); g.fill(); g.fillRect(-1, -19, 2, 4); }
    else if (k === 5) { g.fillStyle = "#FFD23F"; g.strokeStyle = "#B07A10"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11, -14); g.lineTo(-11, -26); g.lineTo(-5, -20); g.lineTo(0, -29); g.lineTo(5, -20); g.lineTo(11, -26); g.lineTo(11, -14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#E8463F"; g.beginPath(); g.arc(0, -18, 2.2, 0, TAU); g.fill(); }
    else if (k === 6) { g.fillStyle = "#6A4AB8"; g.beginPath(); g.moveTo(-14, -13); g.lineTo(3, -42); g.lineTo(14, -13); g.closePath(); g.fill(); g.fillRect(-17, -15, 34, 4); g.fillStyle = "#FFD23F"; star(g, 2, -26, 4, "#FFD23F"); }
  }
  function hedgehog(g, x, y, face, t, o) {
    o = o || {};
    g.save(); g.translate(x, y); g.scale(face * (o.s || 1), o.s || 1);
    const sq = o.sq || 0; g.scale(1 + sq * .5, 1 - sq * .5);
    const run = o.run ? Math.sin(t * 14) : 0;
    // ayaklar
    g.fillStyle = "#5A3A1E"; g.beginPath(); g.ellipse(-7 + run * 4, 0, 5, 3.5, 0, 0, TAU); g.ellipse(8 - run * 4, 0, 5, 3.5, 0, 0, TAU); g.fill();
    // dikenler
    g.fillStyle = o.body || "#7A4A26";
    g.beginPath();
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.05 + i * .11), r1 = 18, r2 = 26 + (i % 2) * 2; g.lineTo(-3 + Math.cos(a) * r2, -14 + Math.sin(a) * r2 * .85); g.lineTo(-3 + Math.cos(a + .055) * r1, -14 + Math.sin(a + .055) * r1 * .85); }
    g.lineTo(10, -2); g.lineTo(-16, -2); g.closePath(); g.fill();
    g.fillStyle = o.body2 || "#9A6238"; g.beginPath(); g.ellipse(-3, -13, 17, 13, 0, 0, TAU); g.fill();
    // yüz
    g.fillStyle = o.face || "#F3D9B0"; g.beginPath(); g.ellipse(9, -11, 11, 10, -.15, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(17, -9, 6, 4.5, -.2, 0, TAU); g.fill();
    g.fillStyle = "#2A1A10"; g.beginPath(); g.arc(23, -10, 2.6, 0, TAU); g.fill();
    const blink = o.blink ? 1 : 0;
    if (blink) { g.strokeStyle = "#2A1A10"; g.lineWidth = 2; g.beginPath(); g.moveTo(9, -14); g.lineTo(15, -14); g.stroke(); }
    else { g.fillStyle = "#2A1A10"; g.beginPath(); g.arc(12, -14, 3, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(13, -15, 1.1, 0, TAU); g.fill(); }
    g.fillStyle = "rgba(255,120,120,.5)"; g.beginPath(); g.arc(9, -7, 3, 0, TAU); g.fill();
    g.strokeStyle = "#2A1A10"; g.lineWidth = 1.5; g.beginPath(); g.arc(16, -6, 3, .2, Math.PI * .8); g.stroke();
    // kulak
    g.fillStyle = "#D9B08A"; g.beginPath(); g.arc(3, -21, 4, 0, TAU); g.fill();
    if (o.bow) { g.fillStyle = "#FF6FA8"; g.beginPath(); g.moveTo(-2, -26); g.lineTo(-10, -31); g.lineTo(-10, -21); g.closePath(); g.moveTo(-2, -26); g.lineTo(6, -31); g.lineTo(6, -21); g.closePath(); g.fill(); g.beginPath(); g.arc(-2, -26, 2.5, 0, TAU); g.fill(); }
    if (o.hat) { g.save(); g.translate(2, 0); hat(g, o.hat); g.restore(); }
    // yaprak paraşüt
    if (o.glide) { g.save(); g.translate(-2, -30); g.rotate(Math.sin(t * 6) * .08); g.strokeStyle = "#5A3A1E"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -12); g.stroke(); g.fillStyle = "#6CC24A"; g.beginPath(); g.ellipse(0, -16, 26, 9, 0, 0, TAU); g.fill(); g.strokeStyle = "#3E8E2E"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-24, -16); g.lineTo(24, -16); g.stroke(); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 8, -16); g.lineTo(i * 8 + 5, -22); g.stroke(); } g.restore(); }
    g.restore();
  }
  function animal(g, f, x, y, s, t, happy) {
    g.save(); g.translate(x, y); g.scale(s, s);
    if (f.x === "kirpi") { g.restore(); hedgehog(g, x, y, -1, t, { s: s * .75, bow: true, body: "#8A5A34", body2: "#A8703E" }); return; }
    const bob = happy ? -Math.abs(Math.sin(t * 8)) * 8 : Math.sin(t * 2) * 1.5;
    g.translate(0, bob);
    g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(0, 1 - bob, 16, 4, 0, 0, TAU); g.fill();
    if (f.x === "glow") { const gr = g.createRadialGradient(0, -16, 2, 0, -16, 40); gr.addColorStop(0, "rgba(255,250,150,.7)"); gr.addColorStop(1, "rgba(255,250,150,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, -16, 40, 0, TAU); g.fill(); }
    if (f.x === "tail") { g.fillStyle = f.c; g.beginPath(); g.ellipse(-16, -20, 9, 16, -.5, 0, TAU); g.fill(); g.fillStyle = f.b; g.beginPath(); g.ellipse(-19, -30, 5, 6, -.5, 0, TAU); g.fill(); }
    if (f.x === "shell") { g.fillStyle = "#5A8A3A"; g.beginPath(); g.ellipse(-3, -14, 17, 13, 0, Math.PI, 0); g.fill(); g.strokeStyle = "#3E6A2A"; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -14); g.lineTo(-6, -24); g.lineTo(4, -24); g.lineTo(8, -14); g.stroke(); }
    if (f.x === "legs") { g.fillStyle = f.c; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-9 + i * 6, -3, 3, 7, Math.sin(t * 4 + i) * .4, 0, TAU); g.fill(); } }
    // gövde
    g.fillStyle = f.c; g.beginPath(); g.ellipse(0, -14, 13, 14, 0, 0, TAU); g.fill();
    g.fillStyle = f.b; g.beginPath(); g.ellipse(0, -11, 8, 9, 0, 0, TAU); g.fill();
    // kulaklar
    g.fillStyle = f.c;
    if (f.ear === "long") { g.beginPath(); g.ellipse(-6, -38, 4, 11, -.15, 0, TAU); g.ellipse(6, -38, 4, 11, .15, 0, TAU); g.fill(); g.fillStyle = "#FFC0D0"; g.beginPath(); g.ellipse(-6, -38, 2, 8, -.15, 0, TAU); g.ellipse(6, -38, 2, 8, .15, 0, TAU); g.fill(); }
    else if (f.ear === "pointy") { g.beginPath(); g.moveTo(-11, -30); g.lineTo(-7, -42); g.lineTo(-2, -32); g.moveTo(11, -30); g.lineTo(7, -42); g.lineTo(2, -32); g.fill(); }
    else if (f.ear === "tuft") { g.beginPath(); g.moveTo(-10, -30); g.lineTo(-12, -40); g.lineTo(-3, -32); g.moveTo(10, -30); g.lineTo(12, -40); g.lineTo(3, -32); g.fill(); }
    else if (f.ear === "antenna") { g.strokeStyle = "#3A3A2A"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-4, -30); g.lineTo(-8, -40); g.moveTo(4, -30); g.lineTo(8, -40); g.stroke(); g.fillStyle = "#3A3A2A"; g.beginPath(); g.arc(-8, -40, 2, 0, TAU); g.arc(8, -40, 2, 0, TAU); g.fill(); }
    // kafa
    g.fillStyle = f.c; g.beginPath(); g.arc(0, -28, 10, 0, TAU); g.fill();
    for (const sx of [-4, 4]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(sx, -29, 3.4, 0, TAU); g.fill(); g.fillStyle = "#2A1A10"; g.beginPath(); g.arc(sx + .6, -28.6, 2, 0, TAU); g.fill(); }
    if (f.x === "beak") { g.fillStyle = "#F2A23A"; g.beginPath(); g.moveTo(-3, -24); g.lineTo(3, -24); g.lineTo(0, -19); g.closePath(); g.fill(); }
    else if (f.x === "nose") { g.fillStyle = "#FF8FB1"; g.beginPath(); g.arc(0, -23, 3, 0, TAU); g.fill(); }
    else { g.fillStyle = "#3A2A1A"; g.beginPath(); g.arc(0, -24, 1.8, 0, TAU); g.fill(); g.strokeStyle = "#3A2A1A"; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -23, 2.5, .3, Math.PI - .3); g.stroke(); }
    if (f.x === "whisker") { g.strokeStyle = "#5A5A5A"; g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -23); g.lineTo(-11, -25); g.moveTo(-3, -22); g.lineTo(-11, -21); g.moveTo(3, -23); g.lineTo(11, -25); g.moveTo(3, -22); g.lineTo(11, -21); g.stroke(); }
    g.fillStyle = "rgba(255,120,140,.45)"; g.beginPath(); g.arc(-7, -24, 2.4, 0, TAU); g.arc(7, -24, 2.4, 0, TAU); g.fill();
    g.restore();
  }
  function enemy(g, e, t) {
    const x = e.x + e.w / 2, y = e.y + e.h;
    g.save(); g.translate(x, y);
    if (e.dead) { const a = Math.min(1, e.dead / .3); g.globalAlpha = 1 - a; g.scale(1 + a * .5, 1 - a * .8); }
    const fx = e.vx > 0 ? -1 : 1;
    if (e.k === "bocek") {
      g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 0, 18, 4, 0, 0, TAU); g.fill();
      g.strokeStyle = "#2A1A30"; g.lineWidth = 2.5; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 7, -6); g.lineTo(i * 7 + Math.sin(t * 12 + i) * 3, 0); g.stroke(); }
      g.fillStyle = "#7A3FA8"; g.beginPath(); g.ellipse(0, -12, 18, 12, 0, Math.PI, 0); g.fill(); g.fillRect(-18, -12, 36, 5);
      g.fillStyle = "#A86AD8"; g.beginPath(); g.arc(-6, -15, 3, 0, TAU); g.arc(5, -18, 2.5, 0, TAU); g.fill();
      g.fillStyle = "#4A2A60"; g.beginPath(); g.arc(-fx * 16, -9, 7, 0, TAU); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(-fx * 18, -11, 3, 0, TAU); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(-fx * 19, -11, 1.6, 0, TAU); g.fill();
    } else if (e.k === "yengec") {
      g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, 0, 20, 4, 0, 0, TAU); g.fill();
      g.strokeStyle = "#B8302A"; g.lineWidth = 2.5; for (let i = -1; i <= 1; i += 2) for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(i * 8, -6); g.lineTo(i * (14 + j * 3), Math.sin(t * 14 + j) * 2); g.stroke(); }
      g.fillStyle = "#E8463F"; g.beginPath(); g.ellipse(0, -11, 16, 10, 0, 0, TAU); g.fill();
      const cl = Math.sin(t * 6) * .3; for (const s of [-1, 1]) { g.save(); g.translate(s * 17, -18); g.rotate(s * cl); g.beginPath(); g.arc(0, 0, 6, s > 0 ? -.4 : Math.PI + .4, s > 0 ? Math.PI * 1.5 : -Math.PI / 2 + Math.PI * 2); g.fill(); g.restore(); }
      for (const s of [-5, 5]) { g.strokeStyle = "#B8302A"; g.lineWidth = 2; g.beginPath(); g.moveTo(s, -18); g.lineTo(s, -26); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(s, -27, 3.5, 0, TAU); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(s, -27, 1.8, 0, TAU); g.fill(); }
    } else if (e.k === "kartopu") {
      g.fillStyle = "rgba(0,0,0,.15)"; g.beginPath(); g.ellipse(0, 0, 17, 4, 0, 0, TAU); g.fill();
      g.save(); g.translate(0, -15); g.rotate(e.x / 15);
      g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill(); g.strokeStyle = "#B8CDE0"; g.lineWidth = 2; g.stroke();
      g.fillStyle = "#D8E6F2"; g.beginPath(); g.arc(-5, 5, 4, 0, TAU); g.arc(6, -6, 3, 0, TAU); g.fill(); g.restore();
      g.fillStyle = "#2A3A5A"; g.beginPath(); g.arc(-fx * 6, -18, 2.5, 0, TAU); g.arc(-fx * 12, -18, 2.5, 0, TAU); g.fill();
      g.strokeStyle = "#2A3A5A"; g.lineWidth = 2; g.beginPath(); g.moveTo(-fx * 3, -23); g.lineTo(-fx * 9, -21); g.stroke();
      g.fillStyle = "#F2A23A"; g.beginPath(); g.moveTo(-fx * 9, -14); g.lineTo(-fx * 17, -12); g.lineTo(-fx * 9, -11); g.fill();
    } else if (e.k === "yarasa") {
      const fl = Math.sin(t * 16);
      g.fillStyle = "#5A3A8A";
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 6, -16); g.quadraticCurveTo(s * 22, -26 - fl * 10, s * 26, -10 - fl * 6); g.quadraticCurveTo(s * 18, -12, s * 14, -6); g.quadraticCurveTo(s * 10, -10, s * 6, -8); g.closePath(); g.fill(); }
      g.fillStyle = "#6E4AA8"; g.beginPath(); g.ellipse(0, -13, 9, 10, 0, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(-7, -20); g.lineTo(-5, -28); g.lineTo(-2, -21); g.moveTo(7, -20); g.lineTo(5, -28); g.lineTo(2, -21); g.fill();
      g.fillStyle = "#FFE066"; g.beginPath(); g.arc(-3.5, -15, 2.6, 0, TAU); g.arc(3.5, -15, 2.6, 0, TAU); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.arc(-3.5, -15, 1.2, 0, TAU); g.arc(3.5, -15, 1.2, 0, TAU); g.fill();
    }
    g.restore();
  }

  /* ---------- karo görselleri ---------- */
  const tcache = {};
  function tiles(w) {
    if (tcache[w]) return tcache[w];
    const Wd = WORLDS[w], mk = (fn) => { const c = document.createElement("canvas"); c.width = c.height = TS; fn(c.getContext("2d")); return c; };
    const inner = (g) => { g.fillStyle = Wd.in; g.fillRect(0, 0, TS, TS); g.fillStyle = Wd.inD; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(6 + (i * 17) % 40, 8 + (i * 23) % 36, 4 + i % 3, 3, 0, 0, TAU); g.fill(); } g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 0, TS, 2); };
    const res = {
      inner: mk(inner),
      top: mk((g) => {
        inner(g); g.fillStyle = Wd.top; g.fillRect(0, 0, TS, 14);
        g.beginPath(); for (let i = 0; i <= 6; i++) g.arc(i * 8 + 4, 14, 5, 0, Math.PI); g.fill();
        g.fillStyle = Wd.topD; g.fillRect(0, 11, TS, 3); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, 0, TS, 3);
        if (w === 0 || w === 3) { g.strokeStyle = Wd.topD; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(5 + i * 12, 2); g.lineTo(7 + i * 12, -4); g.stroke(); } }
      }),
      plank: mk((g) => { g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(2, 6, TS - 2, 12); g.fillStyle = Wd.plank; rrg(g, 0, 0, TS, 15, 5); g.fill(); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(4, 2, TS - 8, 3); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(TS / 2 - 1, 2, 2, 11); }),
      crate: mk((g) => { g.fillStyle = "#C88A48"; g.fillRect(1, 1, TS - 2, TS - 2); g.strokeStyle = "#8A5A2E"; g.lineWidth = 4; g.strokeRect(3, 3, TS - 6, TS - 6); g.beginPath(); g.moveTo(5, 5); g.lineTo(TS - 5, TS - 5); g.moveTo(TS - 5, 5); g.lineTo(5, TS - 5); g.lineWidth = 3; g.stroke(); apple(g, TS / 2, TS / 2 + 2, .9); })
    };
    tcache[w] = res; return res;
  }
  function rrg(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---------- arka plan ---------- */
  function drawSky(w, cam) {
    const Wd = WORLDS[w], g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, Wd.sky[0]); g.addColorStop(1, Wd.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (Wd.night) {
      ctx.fillStyle = "#FFF6C8"; ctx.beginPath(); ctx.arc(780 - cam * .03, 110, 44, 0, TAU); ctx.fill(); ctx.fillStyle = Wd.sky[0]; ctx.beginPath(); ctx.arc(762 - cam * .03, 96, 40, 0, TAU); ctx.fill();
      ctx.fillStyle = "#fff"; for (let i = 0; i < 50; i++) { const x = ((i * 137.5 - cam * .05) % W + W) % W, y = (i * 61) % 330, tw = .5 + .5 * Math.sin(clock * 2 + i); ctx.globalAlpha = .4 + tw * .6; ctx.fillRect(x, y, 2, 2); } ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "rgba(255,245,200,.9)"; ctx.beginPath(); ctx.arc(820 - cam * .03, 90, 40, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 6; i++) { const x = ((i * 260 - cam * .15 + clock * 6) % (W + 300) + W + 300) % (W + 300) - 150, y = 60 + (i * 47) % 140; ctx.beginPath(); ctx.ellipse(x, y, 50, 16, 0, 0, TAU); ctx.ellipse(x - 26, y + 4, 26, 13, 0, 0, TAU); ctx.ellipse(x + 24, y - 7, 30, 15, 0, 0, TAU); ctx.fill(); }
    }
    // tepeler
    const layer = (col, f, base, amp, freq, ph) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 16) { const wx = x + cam * f; ctx.lineTo(x, base - Math.sin(wx * freq + ph) * amp - Math.sin(wx * freq * 2.3 + ph) * amp * .35); } ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); };
    if (w === 2) { // karlı dağlar
      ctx.fillStyle = "#C2D6EA"; ctx.beginPath(); ctx.moveTo(0, H); for (let i = -1; i < 8; i++) { const x = i * 170 - (cam * .15) % 170; ctx.lineTo(x, 380); ctx.lineTo(x + 85, 190 + (i * 53 + 400) % 90); } ctx.lineTo(W, 380); ctx.lineTo(W, H); ctx.fill();
      ctx.fillStyle = "#fff"; for (let i = -1; i < 8; i++) { const x = i * 170 - (cam * .15) % 170, py = 190 + (i * 53 + 400) % 90; ctx.beginPath(); ctx.moveTo(x + 85, py); ctx.lineTo(x + 85 - 30, py + 45); ctx.lineTo(x + 85 + 30, py + 45); ctx.fill(); }
    }
    layer(Wd.hill[0], .25, 400, 40, .006, w);
    if (w === 1) { ctx.fillStyle = "#3AAAD8"; ctx.fillRect(0, 430, W, H); ctx.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 12; i++) { const x = ((i * 97 - cam * .4 + clock * 20) % W + W) % W; ctx.fillRect(x, 440 + (i * 13) % 60, 22, 2); } }
    layer(Wd.hill[1], .5, 470, 30, .01, w * 2);
    // ağaçlar / palmiyeler / kardan adamlar / mantarlar
    for (let i = -1; i < 9; i++) {
      const x = i * 130 - (cam * .5) % 130 + 40, by = 470 - Math.sin((x + cam * .5) * .01 + w * 2) * 30 - 8;
      if (w === 0) { ctx.fillStyle = "#4E8E3A"; ctx.beginPath(); ctx.arc(x, by - 30, 22, 0, TAU); ctx.arc(x + 14, by - 18, 16, 0, TAU); ctx.fill(); ctx.fillStyle = "#6B4524"; ctx.fillRect(x - 3, by - 14, 6, 16); }
      else if (w === 1) { ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, by); ctx.quadraticCurveTo(x + 6, by - 30, x - 4, by - 56); ctx.stroke(); ctx.fillStyle = "#3E9E4A"; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .6; ctx.beginPath(); ctx.ellipse(x - 4 + Math.cos(a) * 16, by - 56 + Math.sin(a) * 8 + 6, 18, 5, a, 0, TAU); ctx.fill(); } }
      else if (w === 2) { if (i % 2) { ctx.fillStyle = "#3E6A5A"; ctx.beginPath(); ctx.moveTo(x, by - 50); ctx.lineTo(x - 16, by); ctx.lineTo(x + 16, by); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x, by - 50); ctx.lineTo(x - 7, by - 30); ctx.lineTo(x + 7, by - 30); ctx.fill(); } }
      else { ctx.fillStyle = "#2E4A6A"; ctx.fillRect(x - 3, by - 20, 6, 22); ctx.fillStyle = i % 2 ? "#5AC8E8" : "#E86AB8"; ctx.globalAlpha = .85; ctx.beginPath(); ctx.ellipse(x, by - 22, 14, 9, 0, Math.PI, 0); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function drawWorld() {
    const Wd = L.Wd, T = tiles(L.world), cam = Math.round(L.cam);
    drawSky(L.world, cam);
    ctx.save(); ctx.translate(-cam, OY);
    // su
    const wy = ROWS * TS - 30;
    ctx.fillStyle = Wd.water; ctx.globalAlpha = .9; ctx.fillRect(cam, wy, W, 60); ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = cam - (cam % 24); x < cam + W + 24; x += 24) { ctx.moveTo(x, wy + Math.sin(clock * 3 + x * .05) * 2); ctx.quadraticCurveTo(x + 6, wy - 5, x + 12, wy + Math.sin(clock * 3 + x * .05) * 2); } ctx.stroke();
    const c0 = Math.max(0, Math.floor(cam / TS) - 1), c1 = Math.min(L.cols - 1, c0 + Math.ceil(W / TS) + 2);
    for (let r = 0; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
      const ch = L.grid[r][c]; if (ch === ".") continue;
      if (ch === "#") ctx.drawImage(solid(tileAt(c, r - 1)) ? T.inner : T.top, c * TS, r * TS);
      else if (ch === "=") ctx.drawImage(T.plank, c * TS, r * TS);
      else if (ch === "C") ctx.drawImage(T.crate, c * TS, r * TS);
    }
    // süs: çiçek, deniz kabuğu, kardan adam, mantar
    for (let c = c0; c <= c1; c++) for (let r = 1; r < ROWS; r++) {
      if (L.grid[r][c] !== "#" || solid(tileAt(c, r - 1)) || tileAt(c, r - 1) === "=") continue;
      const h = (c * 7 + r * 13) % 11; if (h > 2) continue;
      const x = c * TS + 10 + h * 10, y = r * TS;
      if (L.world === 0) { ctx.fillStyle = ["#FF8FB1", "#FFE066", "#FFFFFF"][h]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 3, y - 6 + Math.sin(a) * 3, 2.5, 0, TAU); ctx.fill(); } ctx.fillStyle = "#F5B400"; ctx.beginPath(); ctx.arc(x, y - 6, 2, 0, TAU); ctx.fill(); }
      else if (L.world === 1) { ctx.fillStyle = ["#FFB0A0", "#FFE0C0", "#F0A0D0"][h]; ctx.beginPath(); ctx.arc(x, y - 2, 6, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 1; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + i * 2.5, y - 7); ctx.stroke(); } }
      else if (L.world === 2) { if (h === 0) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y - 9, 9, 0, TAU); ctx.arc(x, y - 23, 6.5, 0, TAU); ctx.fill(); ctx.fillStyle = "#2A3A5A"; ctx.fillRect(x - 3, y - 26, 2, 2); ctx.fillRect(x + 1, y - 26, 2, 2); ctx.fillStyle = "#F2A23A"; ctx.beginPath(); ctx.moveTo(x, y - 23); ctx.lineTo(x + 7, y - 22); ctx.lineTo(x, y - 21); ctx.fill(); } }
      else { const gl = .6 + .4 * Math.sin(clock * 2 + c); ctx.fillStyle = "#E8E0F0"; ctx.fillRect(x - 2, y - 9, 4, 9); ctx.fillStyle = h ? "rgba(90,220,240," + gl + ")" : "rgba(240,110,200," + gl + ")"; ctx.beginPath(); ctx.ellipse(x, y - 9, 8, 6, 0, Math.PI, 0); ctx.fill(); }
    }
    // platformlar
    for (const m of L.plats) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(m.x + 48, m.y + 22, 44, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = L.world === 2 ? "#BFE6FF" : L.world === 3 ? "#9A7AD8" : "#6CC24A"; ctx.beginPath(); ctx.ellipse(m.x + 48, m.y + 8, 50, 11, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.x + 4, m.y + 8); ctx.lineTo(m.x + 92, m.y + 8); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(m.x + 40, m.y + 4, 30, 3, 0, 0, TAU); ctx.fill(); }
    // yaylar
    for (const s of L.springs) { const k = s.t < .3 ? Math.sin(s.t / .3 * Math.PI) * 10 : 0; ctx.fillStyle = "#8A5A2E"; ctx.fillRect(s.x + 16, s.y + 10 - k, 8, 12 + k); ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.ellipse(s.x + 20, s.y + 10 - k, 22, 10, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#fff"; for (const dx of [-10, 0, 10]) { ctx.beginPath(); ctx.arc(s.x + 20 + dx, s.y + 4 - k, 3, 0, TAU); ctx.fill(); } }
    // ev
    if (L.goal) { const gx = L.goal.x, gy = L.goal.y; drawHome(gx + 48, gy, L.done ? L.t - L.doneT : -1); }
    // elmalar, yıldızlar
    for (const a of L.apples) if (!a.got && a.x > cam - 30 && a.x < cam + W + 30) apple(ctx, a.x, a.y + Math.sin(clock * 3 + a.ph) * 3, 1.15);
    for (const s of L.sl) if (!s.got) { const k = 1 + Math.sin(clock * 4) * .08; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.sin(clock * 2) * .15); ctx.scale(k, k); ctx.fillStyle = "rgba(255,230,120,.35)"; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill(); star(ctx, 0, 0, 17); ctx.restore(); }
    // düşmanlar
    for (const e of L.enemies) if (!(e.dead > .35)) enemy(ctx, e, L.t + e.t);
    // arkadaş
    const f = L.friend;
    if (f) {
      animal(ctx, FRIENDS[L.idx], f.x, f.y, 1, clock, f.found && (f.jump > 0 || L.done));
      if (!f.found) { const by = f.y - 64 + Math.sin(clock * 3) * 3; rr(f.x - 16, by - 14, 32, 26, 10); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2; ctx.stroke(); txt("?", f.x, by, 20, "#E8463F"); }
    }
    // oyuncu
    const p = P;
    if (!(p.inv > 0 && Math.floor(clock * 14) % 2) || p.cloud > 0) {
      if (p.cloud > 0) { const cy = p.y + p.h + 4; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(p.x + 15, cy, 34, 12, 0, 0, TAU); ctx.ellipse(p.x, cy - 6, 16, 11, 0, 0, TAU); ctx.ellipse(p.x + 30, cy - 5, 18, 12, 0, 0, TAU); ctx.fill(); }
      hedgehog(ctx, p.x + p.w / 2, p.y + p.h + 1, p.face, p.t, { run: p.ground && Math.abs(p.vx) > 30, sq: p.squash, glide: p.glide, hat: sv.hat, blink: Math.sin(clock * 1.7) > .97 });
    }
    // parçacık
    for (const q of L.parts) { ctx.globalAlpha = Math.max(0, 1 - q.t / q.life); ctx.fillStyle = q.col; if (q.sq) ctx.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); else { ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.fill(); } }
    ctx.globalAlpha = 1;
    for (const q of L.pops) { const a = L.t - q.time; ctx.globalAlpha = Math.max(0, 1 - a / 1.2); txt(q.t, q.x, q.y - a * 40, q.small ? 16 : 24, q.col, "center", 4); }
    ctx.globalAlpha = 1;
    // hava parçacıkları
    if (L.world === 2) { ctx.fillStyle = "#fff"; for (const d of L.deco) { const x = ((d.x + Math.sin(clock + d.p) * 20) % L.w), y = ((d.y + clock * 40 * d.s) % 560); ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(x, y, 2.5 * d.s, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
    if (L.world === 3) { for (const d of L.deco) { const x = d.x + Math.sin(clock * .7 + d.p) * 30, y = d.y * .8 + Math.cos(clock * .9 + d.p) * 20, gl = .5 + .5 * Math.sin(clock * 3 + d.p * 3); ctx.fillStyle = "rgba(255,250,140," + (gl * .9) + ")"; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); ctx.fillStyle = "rgba(255,250,140," + (gl * .2) + ")"; ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.fill(); } }
    if (L.world === 0) { for (let i = 0; i < 10; i++) { const d = L.deco[i], x = (d.x + clock * 30 * d.s) % L.w, y = (d.y * .6 + clock * 25 * d.s + Math.sin(clock * 2 + d.p) * 15) % 520; ctx.save(); ctx.translate(x, y); ctx.rotate(clock * 2 + d.p); ctx.fillStyle = i % 2 ? "#F2A23A" : "#7CC24A"; ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, TAU); ctx.fill(); ctx.restore(); } }
    ctx.restore();
  }
  function drawHome(x, y, t) {
    // kütük ev
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(x, y, 58, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#8A5A2E"; rrg(ctx, x - 46, y - 92, 92, 92, 14); ctx.fill();
    ctx.strokeStyle = "#6B4524"; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 36 + i * 24, y - 84); ctx.lineTo(x - 36 + i * 24, y - 4); ctx.stroke(); }
    ctx.fillStyle = "#C8925A"; ctx.beginPath(); ctx.ellipse(x, y - 92, 46, 12, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 92, 30, 7, 0, 0, TAU); ctx.ellipse(x, y - 92, 14, 3, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = "#4CAF50"; ctx.beginPath(); ctx.arc(x - 30, y - 98, 10, 0, TAU); ctx.arc(x + 28, y - 100, 12, 0, TAU); ctx.fill();
    ctx.fillStyle = t >= 0 ? "#FFD86A" : "#3A2414"; ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x - 16, y - 30); ctx.arc(x, y - 30, 16, Math.PI, 0); ctx.lineTo(x + 16, y); ctx.fill();
    ctx.fillStyle = "#FFE9A0"; ctx.beginPath(); ctx.arc(x - 26, y - 56, 8, 0, TAU); ctx.arc(x + 26, y - 56, 8, 0, TAU); ctx.fill(); ctx.strokeStyle = "#6B4524"; ctx.lineWidth = 2; ctx.stroke();
    // bayrak
    ctx.strokeStyle = "#5A3A1E"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 40, y - 100); ctx.lineTo(x + 40, y - 140); ctx.stroke();
    ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.moveTo(x + 40, y - 140); ctx.quadraticCurveTo(x + 56, y - 136 + Math.sin(clock * 5) * 3, x + 66, y - 130); ctx.lineTo(x + 40, y - 120); ctx.fill();
  }
  function drawHud() {
    rr(10, 8, 300, 46, 23); ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.fill();
    apple(ctx, 36, 32, 1.25); txt(String(L.got), 58, 32, 24, "#C8302A", "left");
    const st0 = L.stars0();
    for (let i = 0; i < st0; i++) { star(ctx, 120 + i * 30, 31, 12, i < L.stars ? "#FFD23F" : "#E0E0E0"); }
    const fx = 120 + st0 * 30 + 26;
    ctx.save(); if (!(L.friend && L.friend.found)) { ctx.globalAlpha = .35; } animal(ctx, FRIENDS[L.idx], fx, 50, .62, clock, false); ctx.restore();
    txt((Math.floor(L.idx / 3) + 1) + "-" + (L.idx % 3 + 1) + " " + LNAMES[L.idx], W - 16, 30, 18, "#fff", "right", 4);
    if (bubble && clock - bubble.time < 4.5) {
      const a = clock - bubble.time, al = Math.min(1, a / .2, (4.5 - a) / .4);
      ctx.save(); ctx.globalAlpha = al; ctx.font = "700 20px Fredoka, Rubik, sans-serif"; const w = Math.min(760, ctx.measureText(bubble.t).width + 90);
      rr(W / 2 - w / 2, 70, w, 48, 24); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fill(); ctx.strokeStyle = "#F29B30"; ctx.lineWidth = 3; ctx.stroke();
      hedgehog(ctx, W / 2 - w / 2 + 30, 108, 1, clock, { s: .75, hat: sv.hat });
      txt(bubble.t, W / 2 + 20, 95, 20, "#5A3A1E", "center"); ctx.restore();
    }
  }

  /* ---------- ekranlar ---------- */
  const NODES = [];
  const ISL = [[245, 235], [715, 235], [715, 425], [245, 425]];
  (function () { const off = [[-95, 12], [0, -30], [95, 12]]; for (let i = 0; i < 12; i++) { const w = Math.floor(i / 3), j = w >= 2 ? 2 - i % 3 : i % 3; NODES.push({ x: ISL[w][0] + off[j][0], y: ISL[w][1] + off[j][1] }); } })();
  function drawMap() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8ED4F8"); g.addColorStop(1, "#4AA6E0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = 150 + i * 50, x = (i * 113 + clock * 15) % (W + 100) - 50; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 6, x + 30, y); ctx.stroke(); }
    txt("Fındık'ın Yolculuğu", W / 2, 52, 44, "#fff", "center", 8);
    txt("Bir bölüme dokun!", W / 2, 96, 20, "#FFF6C8", "center", 5);
    // adalar
    for (let w = 0; w < 4; w++) {
      const cx = ISL[w][0], cy = ISL[w][1] + 22, Wd = WORLDS[w], lock = !unlocked(w * 3);
      ctx.fillStyle = "rgba(0,40,80,.2)"; ctx.beginPath(); ctx.ellipse(cx, cy + 22, 165, 46, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = Wd.in; ctx.beginPath(); ctx.ellipse(cx, cy + 8, 160, 44, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = w === 3 ? "#3E5A8A" : Wd.top === "#FFFFFF" ? "#F4F8FF" : Wd.top; ctx.beginPath(); ctx.ellipse(cx, cy - 6, 158, 62, 0, 0, TAU); ctx.fill();
      // simgeler
      if (w === 0) for (const dx of [-135, 135]) { ctx.fillStyle = "#3E8E3A"; ctx.beginPath(); ctx.arc(cx + dx, cy - 34, 18, 0, TAU); ctx.fill(); ctx.fillStyle = "#6B4524"; ctx.fillRect(cx + dx - 3, cy - 20, 6, 14); }
      if (w === 1) { ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + 134, cy - 6); ctx.quadraticCurveTo(cx + 140, cy - 30, cx + 130, cy - 52); ctx.stroke(); ctx.fillStyle = "#3E9E4A"; ctx.beginPath(); ctx.ellipse(cx + 122, cy - 52, 16, 5, -.4, 0, TAU); ctx.ellipse(cx + 140, cy - 54, 16, 5, .4, 0, TAU); ctx.fill(); }
      if (w === 2) { ctx.fillStyle = "#A9C2DC"; ctx.beginPath(); ctx.moveTo(cx + 105, cy - 10); ctx.lineTo(cx + 135, cy - 70); ctx.lineTo(cx + 160, cy - 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(cx + 135, cy - 70); ctx.lineTo(cx + 125, cy - 50); ctx.lineTo(cx + 145, cy - 50); ctx.fill(); }
      if (w === 3) { ctx.fillStyle = "#FFF6C8"; ctx.beginPath(); ctx.arc(cx + 130, cy - 70, 14, 0, TAU); ctx.fill(); ctx.fillStyle = "#3E5A8A"; ctx.beginPath(); ctx.arc(cx + 124, cy - 74, 12, 0, TAU); ctx.fill(); ctx.save(); ctx.translate(cx - 135, cy + 4); ctx.scale(.55, .55); drawHome(0, 0, sv.done[11] ? 1 : -1); ctx.restore(); }
      txt(Wd.n, cx, cy + 46, 19, "#fff", "center", 5);
      if (lock) { ctx.fillStyle = "rgba(30,50,80,.35)"; ctx.beginPath(); ctx.ellipse(cx, cy - 6, 158, 62, 0, 0, TAU); ctx.fill(); }
    }
    // yol
    ctx.setLineDash([8, 10]); ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 5; ctx.beginPath(); NODES.forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y)); ctx.stroke(); ctx.setLineDash([]);
    let curN = 0; for (let i = 0; i < 12; i++) if (unlocked(i)) curN = i;
    NODES.forEach((n, i) => {
      const un = unlocked(i), d = sv.done[i], b = sv.best[i];
      const go = () => { if (un) { sfx.tap(); startLevel(i); } else { sfx.no(); say("Önce önceki bölümü bitir!"); } };
      btns.push({ x: n.x - 30, y: n.y - 30, w: 60, h: 60, fn: go, main: i === curN });
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(n.x, n.y + 5, 28, 0, TAU); ctx.fill();
      ctx.fillStyle = !un ? "#9AA8B8" : d ? "#4CAF50" : "#FFD23F"; ctx.beginPath(); ctx.arc(n.x, n.y, 28, 0, TAU); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke();
      txt(un ? String(i % 3 + 1) : "🔒", n.x, n.y + 2, un ? 26 : 20, d ? "#fff" : "#5A3A00");
      if (b) { const n0 = b.st || 3; for (let k = 0; k < n0; k++) star(ctx, n.x - (n0 - 1) * 9 + k * 18, n.y + 40, 8, k < b.s ? "#FFD23F" : "#DDE4EC"); }
      if (sv.friends[i]) animal(ctx, FRIENDS[i], n.x + 30, n.y - 14, .5, clock, false);
    });
    const cn = NODES[curN]; hedgehog(ctx, cn.x - 2, cn.y - 26 - Math.abs(Math.sin(clock * 4)) * 8, 1, clock, { s: .9, hat: sv.hat });
    // alt bar
    rr(16, H - 70, 230, 54, 27); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fill(); apple(ctx, 46, H - 43, 1.3); txt(String(sv.apples), 70, H - 42, 26, "#C8302A", "left");
    const nf = Object.keys(sv.friends).length; animal(ctx, FRIENDS[0], 160, H - 24, .6, clock, false); txt(nf + "/12", 186, H - 42, 24, "#3A6A2A", "left");
    btn(W - 230, H - 74, 210, 58, "🏠 Fındık'ın Evi", () => { sfx.tap(); state = "home"; say("Fındık'ın evi! Bulduğun arkadaşlar burada."); }, { bg: "#F29B30", fg: "#fff", fs: 24 });
  }
  function drawHomeScreen() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#F6D7A8"); g.addColorStop(1, "#D9A86A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(140,90,40,.25)"; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(i * 90 + 20, 0); ctx.lineTo(i * 90 + 20, H); ctx.stroke(); }
    ctx.fillStyle = "#8A5A2E"; ctx.fillRect(0, H - 60, W, 60);
    // pencere
    ctx.fillStyle = "#9EDBFA"; rr(W / 2 - 70, 26, 140, 90, 45); ctx.fill(); ctx.strokeStyle = "#6B4524"; ctx.lineWidth = 6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(W / 2, 26); ctx.lineTo(W / 2, 116); ctx.stroke();
    txt("Fındık'ın Evi", W / 2, 140, 34, "#fff", "center", 7);
    // raflar
    for (let row = 0; row < 2; row++) {
      const y = 260 + row * 130; ctx.fillStyle = "#8A5A2E"; ctx.fillRect(40, y, W - 80, 12); ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.fillRect(40, y + 12, W - 80, 6);
      for (let k = 0; k < 6; k++) {
        const i = row * 6 + k, x = 110 + k * 148, f = FRIENDS[i];
        if (sv.friends[i]) { animal(ctx, f, x, y, 1.35, clock + i, false); txt(f.n, x, y + 32, 15, "#5A3A1E"); btns.push({ x: x - 40, y: y - 80, w: 80, h: 90, fn: () => { sfx.friend(); say(f.n + "!"); } }); }
        else { ctx.save(); ctx.globalAlpha = .25; ctx.filter = "brightness(0)"; animal(ctx, f, x, y, 1.35, 0, false); ctx.restore(); txt("?", x, y - 30, 28, "rgba(90,58,30,.5)"); }
      }
    }
    // şapkalar
    txt("Şapkalar", 90, H - 92, 20, "#fff", "center", 5);
    HATS.forEach((h, i) => {
      const x = 180 + i * 86, y = H - 38, ok = sv.apples >= h.need, sel = sv.hat === i;
      ctx.fillStyle = sel ? "#FFD23F" : ok ? "rgba(255,255,255,.85)" : "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(x, y - 18, 34, 0, TAU); ctx.fill(); if (sel) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); }
      if (ok) { ctx.save(); ctx.translate(x, y + 10); ctx.scale(1.3, 1.3); if (i) hat(ctx, i); else txt("✖", 0, -18, 20, "#8A5A2E"); ctx.restore(); }
      else { apple(ctx, x - 12, y - 18, .9); txt(String(h.need), x + 10, y - 17, 16, "#5A3A1E"); }
      btns.push({ x: x - 34, y: y - 52, w: 68, h: 68, fn: () => { if (ok) { sv.hat = i; save(); sfx.star(); say(h.n + "!"); } else { sfx.no(); say(numTr(h.need) + " elma topla, bu şapka senin olsun!"); } } });
    });
    hedgehog(ctx, 820, H - 112, -1, clock, { s: 1.6, hat: sv.hat, blink: Math.sin(clock * 1.7) > .97 });
    btn(20, 20, 150, 54, "◀ Harita", () => { sfx.tap(); state = "map"; }, { bg: "#4AA6E0", fg: "#fff", fs: 22, main: true });
  }
  function drawIntro() {
    drawSky(0, clock * 30);
    rr(140, 110, 680, 400, 30); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fill(); ctx.strokeStyle = "#F29B30"; ctx.lineWidth = 5; ctx.stroke();
    txt("Fındık'ın Yolculuğu", W / 2, 160, 40, "#E07A1A");
    hedgehog(ctx, 300, 330, 1, clock, { s: 2.6, run: false, blink: Math.sin(clock * 1.7) > .97 });
    for (let i = 0; i < 4; i++) animal(ctx, FRIENDS[i * 3], 520 + i * 70, 320 + (i % 2) * 20, 1, clock + i, true);
    txt("Rüzgâr elmaları savurdu,", 640, 380, 22, "#5A3A1E"); txt("arkadaşlar kayboldu!", 640, 410, 22, "#5A3A1E");
    btn(W / 2 - 120, 440, 240, 62, "Haydi başla ▶", () => { sfx.tap(); sv.intro = true; save(); state = "map"; say("Bir bölüme dokun!"); }, { fs: 28, main: true });
  }
  function drawEnd() {
    const a = L.t - L.doneT; if (a < 1.2) return;
    const al = Math.min(1, (a - 1.2) / .3);
    ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = "rgba(20,40,70,.45)"; ctx.fillRect(0, 0, W, H);
    rr(180, 90, 600, 430, 30); ctx.fillStyle = "#FFFBEE"; ctx.fill(); ctx.strokeStyle = "#4CAF50"; ctx.lineWidth = 6; ctx.stroke();
    txt(L.idx === 11 ? "Eve döndün!" : "Yaşasın!", W / 2, 140, 44, "#3A8A2E");
    apple(ctx, W / 2 - 150, 210, 2); txt(L.got + " / " + L.total, W / 2 - 110, 212, 34, "#C8302A", "left");
    const st0 = L.stars0(); for (let i = 0; i < st0; i++) { const show = a > 1.6 + i * .35; star(ctx, W / 2 + 70 + i * 50, 210, show && i < L.stars ? 22 : 18, show && i < L.stars ? "#FFD23F" : "#E4E4E4"); }
    if (L.friend && L.friend.found) { animal(ctx, FRIENDS[L.idx], W / 2 - 40, 340, 1.8, clock, true); hedgehog(ctx, W / 2 + 60, 340, -1, clock, { s: 1.3, hat: sv.hat }); txt(FRIENDS[L.idx].n + " evde!", W / 2, 370, 22, "#5A3A1E"); }
    if (L.newHat > 0) { txt("Yeni şapka: " + HATS[L.newHat].n + "!", W / 2, 400, 20, "#E07A1A"); }
    ctx.restore();
    if (al < 1) return;
    const next = L.idx < 11;
    if (next) btn(W / 2 + 20, 430, 220, 64, "Sonraki ▶", () => { sfx.tap(); startLevel(L.idx + 1); }, { fs: 28, main: true, bg: "#4CAF50", fg: "#fff" });
    btn(next ? W / 2 - 240 : W / 2 - 230, 430, 120, 64, "↻", () => { sfx.tap(); startLevel(L.idx); }, { fs: 32, bg: "#FFD23F" });
    btn(next ? W / 2 - 104 : W / 2 + 20, 430, next ? 108 : 210, 64, next ? "🗺" : "🗺 Harita", () => { sfx.tap(); toMap(); }, { fs: next ? 30 : 26, bg: "#4AA6E0", fg: "#fff", main: !next });
  }
  function startLevel(i) {
    build(i); const n = L.sl.length; L.stars0 = () => n;
    state = "play"; clock = clock; bubble = null; keys.L = keys.R = keys.J = false;
    const w = Math.floor(i / 3);
    const intro = i % 3 === 0 ? WORLDS[w].n + "! " : "";
    say(intro + (i === 0 ? "Haydi Fındık! Elmaları topla, kayıp arkadaşını bul!" : i === 11 ? "Son bölüm! Fıstık kardeşini bul ve eve dön!" : pick(["Haydi Fındık!", "Yeni macera!", "Elmalar seni bekliyor!"]) + (WORLDS[w].slip ? " Buz kaygan, dikkat!" : "")));
  }
  function toMap() { state = "map"; L = null; P = null; if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} }

  /* ---------- döngü ---------- */
  function update(dt) {
    clock += dt;
    if (state === "play" && L) { const n = Math.max(1, Math.ceil(dt / (1 / 120))); for (let i = 0; i < n; i++) stepPlay(dt / n); }
  }
  function render() {
    btns.length = 0;
    if (state === "intro") drawIntro();
    else if (state === "map") drawMap();
    else if (state === "home") drawHomeScreen();
    else if (state === "play" && L) { drawWorld(); drawHud(); if (L.done) drawEnd(); }
    $("tpads").hidden = state !== "play";
  }
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener("pointermove", (e) => { const p = cpos(e); mouse.x = p.x; mouse.y = p.y; });
  cv.addEventListener("pointerdown", (e) => { audio(); const p = cpos(e); mouse.x = p.x; mouse.y = p.y; const b = btns.slice().reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) { e.preventDefault(); b.fn(); } });
  $("mapBtn").onclick = () => { audio(); sfx.tap(); toMap(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { keys.L = keys.R = keys.J = false; if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} } });
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  state = sv.intro ? "map" : "intro";
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  /* ---------- test kancası ---------- */
  window.__fy = {
    get L() { return L; }, get P() { return P; }, get state() { return state; }, sv: () => sv, keys,
    step(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt || 1 / 60); render(); },
    setFast(v) { fast = v; }, startLevel, toMap, setState(s) { state = s; },
    // basit otomatik oyuncu: sağa koş, engelde zıpla
    bot(i, maxT) {
      fast = true; startLevel(i); let t = 0; const dt = 1 / 60; let stuck = 0, lastX = 0, jt = 0;
      while (!L.done && t < (maxT || 240)) {
        const p = P; keys.R = true; keys.L = false;
        const c = Math.floor((p.x + p.w + 6) / TS), r = Math.floor((p.y + p.h - 4) / TS), below = Math.floor((p.y + p.h + 6) / TS);
        const wall = solid(tileAt(c, r)) || solid(tileAt(c, r - 1));
        const gapAhead = !solid(tileAt(Math.floor((p.x + p.w + 30) / TS), below)) && tileAt(Math.floor((p.x + p.w + 30) / TS), below) !== "=" && !L.plats.some((m) => Math.abs(m.y - (p.y + p.h)) < 4 && p.x + p.w + 30 > m.x && p.x + p.w + 30 < m.x + m.w);
        const enemyNear = L.enemies.some((e) => !e.dead && e.x - p.x < 110 && e.x - p.x > 10 && Math.abs(e.y - p.y) < 80);
        if (p.ground && (wall || gapAhead || enemyNear) && jt <= 0) { p.buf = .14; jt = .25; }
        keys.J = !p.ground || jt > 0; jt -= dt;
        update(dt); t += dt;
        if (Math.abs(p.x - lastX) < 1) stuck += dt; else stuck = 0; lastX = p.x;
        if (stuck > 3) { p.x += 60; stuck = 0; }
      }
      fast = false; keys.R = keys.J = false;
      return { done: L.done, t: Math.round(t), got: L.got, total: L.total, stars: L.stars + "/" + L.stars0(), falls: L.falls, bonks: L.bonks, friend: !!(L.friend && L.friend.found) };
    }
  };
})();
