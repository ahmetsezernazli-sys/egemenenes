/* Kalkan Robotları — Enes için sıra tabanlı taktik oyunu */
(function () {
  "use strict";
  const W = 960, H = 600, N = 8, OX = 480, OY = 150, BK = 1.13, BY = 8, TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "kalkan-robotlari";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const pick = (a, R) => a[Math.floor((R || Math.random)() * a.length)];
  const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const inb = (c, r) => c >= 0 && r >= 0 && c < N && r < N;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- veri ---------- */
  const ROBOTS = {
    yumruk: { n: "Yumrukçu", col: "#E8463F", dk: "#9A2A24", hp: 3, mv: 3, w: "Yumruk", wd: "Yanındaki kareye 2 hasar verir ve hedefi geri iter." },
    top: { n: "Topçu", col: "#3C82D8", dk: "#1E4E90", hp: 2, mv: 3, w: "Top", wd: "Aynı sıradaki en az 2 kare uzağa atış: ortaya 1 hasar, dört yanındakileri dışarı iter. Engellerin üstünden aşar." },
    kanca: { n: "Kancacı", col: "#F2B530", dk: "#9A6A10", hp: 3, mv: 4, w: "Kanca", wd: "Düz atılır. Bir böceğe değerse onu yanına çeker; dağa ya da binaya değerse robotu oraya çeker." }
  };
  const RK = ["yumruk", "top", "kanca"];
  const ENEMIES = {
    isirgan: { n: "Isırgan", hp: 2, mv: 3, atk: "melee", dmg: 1, col: "#9A5AD8", d: "Yanındaki kareyi ısırır (1 hasar)." },
    tukurgen: { n: "Tükürgen", hp: 2, mv: 2, atk: "shot", dmg: 1, col: "#5AC85A", d: "Düz bir çizgide asit tükürür; ilk değdiği şeye 1 hasar." },
    kabuklu: { n: "Kabuklu", hp: 3, mv: 2, atk: "melee", dmg: 2, col: "#C87A3A", d: "Zırhlı. Yanındaki kareye 2 hasar." },
    vizviz: { n: "Vızvız", hp: 1, mv: 4, atk: "lob", dmg: 1, col: "#E8D040", fly: true, d: "Uçar, suya ve uçuruma düşmez. İki kare ötesine iğne fırlatır (1 hasar)." },
    kralice: { n: "Böcek Kraliçesi", hp: 6, mv: 1, atk: "melee", dmg: 2, col: "#D8408A", boss: true, d: "Yanındaki kareye 2 hasar ve her tur yanına yumurta bırakır." }
  };
  const ISLANDS = [
    { n: "Yeşil Ada", g: ["#7CC05A", "#5E9E44"], side: "#6A4A2E", hz: "w", hzn: "Su", pool: ["isirgan", "isirgan", "tukurgen"], turns: 4, spawn: [1, 1, 1, 1], start: 2 },
    { n: "Çöl Adası", g: ["#E8C878", "#C8A458"], side: "#9A7040", hz: "c", hzn: "Uçurum", pool: ["isirgan", "tukurgen", "kabuklu"], turns: 5, spawn: [1, 1, 2, 1, 1], start: 2 },
    { n: "Buz Adası", g: ["#E4F0FA", "#B8D0E8"], side: "#6A84A8", hz: "w", hzn: "Buzlu su", pool: ["isirgan", "tukurgen", "kabuklu", "vizviz"], turns: 5, spawn: [1, 2, 1, 2, 1], start: 3 },
    { n: "Volkan Adası", g: ["#6A6070", "#4E4656"], side: "#3A2A30", hz: "c", hzn: "Lav", lava: true, pool: ["isirgan", "tukurgen", "kabuklu", "vizviz"], turns: 5, spawn: [2, 1, 2, 2, 1], start: 3 }
  ];
  const MNAMES = ["İlk Savunma", "Jeneratör Tepesi", "Sahil Köyü", "Kum Fırtınası", "Vaha", "Kanyon", "Donmuş Liman", "Kar Kulesi", "Buz Mağarası", "Kül Ovası", "Lav Nehri", "Kraliçenin Yuvası"];
  const BONUS = [
    (i) => ({ k: "kill", n: 3 + i, t: "En az " + (3 + i) + " böcek yok et" }),
    () => ({ k: "gen", t: "Jeneratörü koru" }),
    () => ({ k: "safe", t: "Hiçbir robot düşmesin" })
  ];
  const UPS = [
    { id: "zirh", n: "Zırh Plakası", d: "Bütün robotlara +1 can.", cost: 4 },
    { id: "yumruk", n: "Güçlü Yumruk", d: "Yumruk 3 hasar verir.", cost: 3 },
    { id: "top", n: "Patlayıcı Mermi", d: "Top ortaya 2 hasar verir.", cost: 4 },
    { id: "kanca", n: "Dikenli Kanca", d: "Kanca çektiği böceğe 1 hasar verir.", cost: 3 },
    { id: "palet", n: "Hızlı Paletler", d: "Bütün robotlar +1 kare yürür.", cost: 4 },
    { id: "kalkan", n: "Enerji Kalkanı", d: "Her görevde robotların ilk aldığı hasar kalkana gider.", cost: 5 }
  ];

  /* ---------- kayıt ---------- */
  let sv = { stars: {}, ups: {}, spent: 0, seen: false };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.stars) sv = Object.assign(sv, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch (e) {} };
  const totalStars = () => Object.values(sv.stars).reduce((a, b) => a + b, 0);
  const freeStars = () => totalStars() - sv.spent;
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
    sel() { tone(660, .06, "square", .04); tone(990, .06, "square", .03, now() + .05); },
    step() { noise(.06, .06, 300, 2); tone(110, .06, "square", .04); },
    punch() { noise(.18, .2, 400, .8); tone(90, .2, "square", .1, 0, 40); },
    boom() { noise(.5, .22, 250, .6); tone(70, .4, "sawtooth", .08, 0, 30); },
    shoot() { tone(900, .2, "square", .05, 0, 200); noise(.1, .08, 3000, 1); },
    hook() { tone(400, .25, "sawtooth", .05, 0, 1200); noise(.2, .06, 2000, 3); },
    bump() { noise(.12, .14, 600, 1); tone(140, .1, "square", .06); },
    hurt() { tone(300, .2, "square", .06, 0, 120); },
    kill() { noise(.3, .12, 1200, .7); tone(500, .25, "triangle", .07, 0, 80); },
    splash() { noise(.5, .14, 900, .6); },
    build() { noise(.6, .18, 300, .5); tone(120, .5, "sawtooth", .06, 0, 50); },
    spit() { noise(.15, .08, 2500, 2); tone(300, .12, "triangle", .05, 0, 600); },
    bite() { noise(.1, .12, 1500, 1.5); tone(220, .08, "square", .05); },
    emerge() { noise(.4, .1, 200, 1); tone(80, .3, "sawtooth", .05, 0, 160); },
    repair() { const t = now(); [523, 659, 784].forEach((f, i) => tone(f, .12, "square", .04, t + i * .06)); },
    no() { tone(180, .14, "square", .05); },
    turn() { const t = now(); tone(440, .1, "square", .05, t); tone(660, .14, "square", .05, t + .1); },
    win() { const t = now(); [[392, 0], [523, .14], [659, .28], [784, .42], [659, .6], [784, .72], [1047, .9]].forEach(([f, d]) => { tone(f, .3, "square", .06, t + d); tone(f / 2, .3, "triangle", .06, t + d); }); },
    lose() { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, .35, "square", .06, t + i * .2)); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 104, lead: [64, 0, 67, 0, 71, 0, 69, 67, 64, 0, 0, 62, 64, 0, 0, 0, 64, 0, 67, 0, 72, 0, 71, 69, 67, 0, 69, 0, 71, 0, 0, 0], bass: [40, 0, 40, 47, 40, 0, 40, 47, 36, 0, 36, 43, 36, 0, 36, 43, 38, 0, 38, 45, 38, 0, 38, 45, 35, 0, 35, 42, 35, 0, 47, 0] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || document.hidden || state !== "play") { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i] + 12), d * 1.2, "square", .014, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d * 1.1, "triangle", .07, mNext, 0, mus); if (i % 4 === 0) noise(.06, .04, 120, .7); if (i % 8 === 4) noise(.08, .03, 2500, .8); mStep++; mNext += d; } }, 90);

  /* ---------- görev kurma ---------- */
  let S = null;
  function T(c, r, s) { s = s || S; return s.tiles[r * N + c]; }
  function unitAt(c, r, s) { s = s || S; return s.units.find((u) => !u.down && u.c === c && u.r === r); }
  const solidT = (t) => t.t === "m" || t.t === "b" || t.t === "o";
  const hazT = (t) => t.t === "w" || t.t === "c";
  function genMission(mi) {
    const isl = Math.floor(mi / 3), j = mi % 3, I = ISLANDS[isl], R = mulberry(1000 + mi * 7919);
    for (let attempt = 0; attempt < 50; attempt++) {
      const tiles = []; for (let i = 0; i < N * N; i++) tiles.push({ t: "g", hp: 0, v: Math.floor(R() * 4) });
      const tl = (c, r) => tiles[r * N + c];
      const free = (c, r) => inb(c, r) && tl(c, r).t === "g";
      // tehlike kümeleri
      for (let k = 0; k < 2; k++) { let c = 2 + Math.floor(R() * 5), r = Math.floor(R() * N); for (let s = 0; s < 3; s++) { if (free(c, r)) tl(c, r).t = I.hz; const d = D4[Math.floor(R() * 4)]; c = clamp(c + d[0], 1, 7); r = clamp(r + d[1], 0, 7); } }
      // dağlar
      for (let k = 0; k < 4; k++) { const c = 1 + Math.floor(R() * 7), r = Math.floor(R() * N); if (free(c, r)) { tl(c, r).t = "m"; tl(c, r).hp = 2; } }
      // binalar
      let nb = 0; for (let k = 0; k < 40 && nb < 7; k++) { const c = 1 + Math.floor(R() * 5), r = Math.floor(R() * N); if (free(c, r)) { tl(c, r).t = "b"; tl(c, r).hp = 1; nb++; } }
      if (j === 1) { const bs = tiles.filter((t) => t.t === "b"); if (bs.length) { const b = bs[Math.floor(R() * bs.length)]; b.t = "o"; b.hp = 2; } }
      // robot yerleri (sol iki sütun) ve düşman yerleri (sağ)
      const left = []; for (let r = 0; r < N; r++) for (let c = 0; c < 2; c++) if (free(c, r)) left.push([c, r]);
      const right = []; for (let r = 0; r < N; r++) for (let c = 5; c < N; c++) if (free(c, r)) right.push([c, r]);
      if (left.length < 3 || right.length < 6 || nb < 6) continue;
      const rs = []; while (rs.length < 3) { const p = left.splice(Math.floor(R() * left.length), 1)[0]; rs.push(p); }
      return { tiles, robots: rs, right };
    }
    return null;
  }
  let uid = 1;
  function startMission(mi) {
    const isl = Math.floor(mi / 3), j = mi % 3, I = ISLANDS[isl], g = genMission(mi);
    const bonus = BONUS[j](isl);
    S = { mi, isl, I, tiles: g.tiles, units: [], spawns: [], turn: 1, maxTurn: I.turns, kills: 0, lostB: 0, startB: g.tiles.filter((t) => t.t === "b" || t.t === "o").length, genLost: false, robotLost: false, bonus, phase: "player", order: [] };
    const zirh = sv.ups.zirh ? 1 : 0, palet = sv.ups.palet ? 1 : 0;
    RK.forEach((k, i) => { const R0 = ROBOTS[k], p = g.robots[i]; S.units.push({ id: uid++, side: "r", k, c: p[0], r: p[1], hp: R0.hp + zirh, max: R0.hp + zirh, mv: R0.mv + palet, moved: false, acted: false, shield: !!sv.ups.kalkan, x: p[0], y: p[1], fx: 0 }); });
    const R = Math.random; const right = g.right.slice();
    for (let k = 0; k < I.start - (mi === 0 ? 1 : 0); k++) { const p = right.splice(Math.floor(R() * right.length), 1)[0]; addEnemy(pick(I.pool), p[0], p[1]); }
    if (mi === 11) { const p = right.splice(Math.floor(R() * right.length), 1)[0]; addEnemy("kralice", p[0], p[1]); }
    planEnemies(); markSpawns();
    for (const u of S.units) { u.x = u.c; u.y = u.r; }
    state = "play"; sel = null; mode = "move"; undo = null; fx.length = 0; floats.length = 0; queue.length = 0;
    tipIdx = 0; tip = mi === 0 ? TUT[0] : null;
  }
  function addEnemy(k, c, r, s) {
    s = s || S; const E = ENEMIES[k]; const u = { id: uid++, side: "e", k, c, r, hp: E.hp, max: E.hp, mv: E.mv, fly: !!E.fly, plan: null, x: c, y: r, born: clock, fx: 0 };
    s.units.push(u); return u;
  }

  /* ---------- kurallar ---------- */
  function passable(u, c, r, s) { if (!inb(c, r)) return false; const t = T(c, r, s); if (solidT(t)) return false; if (hazT(t) && !u.fly) return false; return true; }
  function reach(u, s) {
    s = s || S; const out = new Map(); const q = [[u.c, u.r, 0]]; const seen = new Set([u.c + "," + u.r]);
    while (q.length) { const [c, r, d] = q.shift(); if (d > 0 && !unitAt(c, r, s)) out.set(c + "," + r, [c, r]); if (d >= u.mv) continue;
      for (const [dx, dy] of D4) { const nc = c + dx, nr = r + dy, k = nc + "," + nr; if (seen.has(k) || !passable(u, nc, nr, s)) continue; const o = unitAt(nc, nr, s); if (o && o.side !== u.side) continue; seen.add(k); q.push([nc, nr, d + 1]); } }
    return out;
  }
  function damageUnit(s, u, n, ev) {
    if (u.down || n <= 0) return;
    if (u.shield) { u.shield = false; ev.push({ k: "shield", u }); return; }
    u.hp -= n; ev.push({ k: "dmg", u, n });
    if (u.hp <= 0) { u.hp = 0; u.down = true; ev.push({ k: "die", u }); if (u.side === "e") s.kills++; else s.robotLost = true; }
  }
  function damageTile(s, c, r, n, ev) {
    const t = T(c, r, s);
    if (t.t === "b" || t.t === "o") { t.hp -= n; ev.push({ k: "bhit", c, r }); if (t.hp <= 0) { if (t.t === "o") s.genLost = true; t.t = "x"; t.hp = 0; s.lostB++; ev.push({ k: "bdie", c, r }); } }
    else if (t.t === "m") { t.hp -= n; ev.push({ k: "mhit", c, r }); if (t.hp <= 0) { t.t = "x"; ev.push({ k: "mdie", c, r }); } }
  }
  function hitTile(s, c, r, n, ev) { if (!inb(c, r)) return; const u = unitAt(c, r, s); if (u) damageUnit(s, u, n, ev); else damageTile(s, c, r, n, ev); }
  function fall(s, u, ev) {
    const t = T(u.c, u.r, s);
    if (hazT(t) && !u.fly && !u.down) {
      if (u.side === "e" || t.t === "c") { u.hp = 0; u.down = true; ev.push({ k: "fall", u, lava: s.I.lava, w: t.t === "w" }); if (u.side === "e") s.kills++; else s.robotLost = true; }
    }
  }
  function push(s, u, d, ev) {
    if (!u || u.down) return;
    const nc = u.c + D4[d][0], nr = u.r + D4[d][1];
    if (!inb(nc, nr)) return;
    const o = unitAt(nc, nr, s), t = T(nc, nr, s);
    if (o || solidT(t)) { ev.push({ k: "bump", c: u.c, r: u.r, d }); damageUnit(s, u, 1, ev); if (o) damageUnit(s, o, 1, ev); else damageTile(s, nc, nr, 1, ev); return; }
    u.c = nc; u.r = nr; ev.push({ k: "push", u, d }); fall(s, u, ev);
  }
  // robot silahları
  function targets(u, s) {
    s = s || S; const out = [];
    if (u.k === "yumruk" || u.k === "kanca") { for (let d = 0; d < 4; d++) { const c = u.c + D4[d][0], r = u.r + D4[d][1]; if (inb(c, r)) out.push({ c, r, d }); } }
    else { for (let d = 0; d < 4; d++) for (let k = 2; k < N; k++) { const c = u.c + D4[d][0] * k, r = u.r + D4[d][1] * k; if (!inb(c, r)) break; out.push({ c, r, d }); } }
    return out;
  }
  function trace(s, c, r, d, self) { // ilk dolu kare
    for (let k = 1; k < N; k++) { const x = c + D4[d][0] * k, y = r + D4[d][1] * k; if (!inb(x, y)) return null; const o = unitAt(x, y, s); if (o && o !== self) return { c: x, r: y, u: o, k }; if (solidT(T(x, y, s))) return { c: x, r: y, k }; }
    return null;
  }
  function act(s, u, tg, ev) {
    if (u.k === "yumruk") {
      const o = unitAt(tg.c, tg.r, s); ev.push({ k: "punch", u, c: tg.c, r: tg.r });
      hitTile(s, tg.c, tg.r, sv.ups.yumruk ? 3 : 2, ev); if (o && !o.down) push(s, o, tg.d, ev);
    } else if (u.k === "top") {
      ev.push({ k: "shell", u, c: tg.c, r: tg.r });
      hitTile(s, tg.c, tg.r, sv.ups.top ? 2 : 1, ev);
      for (let d = 0; d < 4; d++) { const o = unitAt(tg.c + D4[d][0], tg.r + D4[d][1], s); if (o) push(s, o, d, ev); }
    } else if (u.k === "kanca") {
      const h = trace(s, u.c, u.r, tg.d, u); ev.push({ k: "hook", u, c: h ? h.c : u.c + D4[tg.d][0] * 7, r: h ? h.r : u.r + D4[tg.d][1] * 7 });
      if (!h) return;
      const back = (tg.d + 2) % 4;
      if (h.u) { // böceği çek
        const o = h.u; let steps = 0;
        while (!o.down) { const nc = o.c + D4[back][0], nr = o.r + D4[back][1]; if (nc === u.c && nr === u.r) break; if (unitAt(nc, nr, s) || solidT(T(nc, nr, s))) break; o.c = nc; o.r = nr; steps++; fall(s, o, ev); }
        ev.push({ k: "pull", u: o });
        if (sv.ups.kanca && !o.down) damageUnit(s, o, 1, ev);
      } else { // kendini çek
        while (true) { const nc = u.c + D4[tg.d][0], nr = u.r + D4[tg.d][1]; if (nc === h.c && nr === h.r) break; if (unitAt(nc, nr, s) || !passable(u, nc, nr, s)) break; u.c = nc; u.r = nr; }
        ev.push({ k: "pull", u });
      }
    }
  }
  // düşman saldırısı
  function eTarget(s, e, d) {
    const E = ENEMIES[e.k];
    if (E.atk === "melee") { const c = e.c + D4[d][0], r = e.r + D4[d][1]; return inb(c, r) ? { c, r } : null; }
    if (E.atk === "lob") { const c = e.c + D4[d][0] * 2, r = e.r + D4[d][1] * 2; return inb(c, r) ? { c, r } : null; }
    const h = trace(s, e.c, e.r, d, e); return h ? { c: h.c, r: h.r } : null;
  }
  function scoreTarget(s, e, tg) {
    if (!tg) return -2; const o = unitAt(tg.c, tg.r, s);
    if (o) return o.side === "r" ? 7 : -9;
    const t = T(tg.c, tg.r, s);
    return t.t === "o" ? 13 : t.t === "b" ? 10 : t.t === "m" ? .2 : -1;
  }
  function planEnemies(s) {
    s = s || S; s.order = [];
    const es = s.units.filter((u) => u.side === "e" && !u.down);
    for (const e of es) {
      const opts = [[e.c, e.r], ...reach(e, s).values()];
      let best = null, bs = -1e9; const oc = e.c, or = e.r;
      for (const [c, r] of opts) {
        if (unitAt(c, r, s) && unitAt(c, r, s) !== e) continue;
        if (s.spawns.some((p) => p.c === c && p.r === r)) continue;
        e.c = c; e.r = r;
        for (let d = 0; d < 4; d++) { const sc = scoreTarget(s, e, eTarget(s, e, d)) + Math.random() * 1.6 - (c === oc && r === or ? 0 : .05); if (sc > bs) { bs = sc; best = { c, r, d }; } }
      }
      e.c = best.c; e.r = best.r; e.plan = { d: best.d }; s.order.push(e);
    }
  }
  function markSpawns(s) {
    s = s || S; const n = s.I.spawn[(s.turn - 1) % s.I.spawn.length];
    const cand = []; for (let r = 0; r < N; r++) for (let c = 4; c < N; c++) { const t = T(c, r, s); if (t.t === "g" || t.t === "x") if (!unitAt(c, r, s) && !s.spawns.some((p) => p.c === c && p.r === r)) cand.push({ c, r }); }
    for (let k = 0; k < n && cand.length; k++) { const p = cand.splice(Math.floor(Math.random() * cand.length), 1)[0]; s.spawns.push({ c: p.c, r: p.r, k: pick(s.I.pool) }); }
    // kraliçe yumurtası
    for (const q of s.units) if (q.k === "kralice" && !q.down) { for (const d of [0, 1, 2, 3].sort(() => Math.random() - .5)) { const c = q.c + D4[d][0], r = q.r + D4[d][1]; if (inb(c, r) && (T(c, r, s).t === "g" || T(c, r, s).t === "x") && !unitAt(c, r, s) && !s.spawns.some((p) => p.c === c && p.r === r)) { s.spawns.push({ c, r, k: "isirgan", egg: true }); break; } } }
  }
  function resolveOne(s, e, ev) {
    if (e.down || !e.plan) return;
    const E = ENEMIES[e.k], tg = eTarget(s, e, e.plan.d);
    ev.push({ k: "eatk", u: e, atk: E.atk, c: tg ? tg.c : e.c + D4[e.plan.d][0] * 7, r: tg ? tg.r : e.r + D4[e.plan.d][1] * 7 });
    if (tg) hitTile(s, tg.c, tg.r, E.dmg, ev);
  }
  function emerge(s, ev) {
    for (const p of s.spawns) { const o = unitAt(p.c, p.r, s); if (o) { damageUnit(s, o, 1, ev); ev.push({ k: "block", c: p.c, r: p.r }); } else { const u = addEnemy(p.k, p.c, p.r, s); ev.push({ k: "spawn", u }); } }
    s.spawns = [];
  }
  function lostNow(s) { return s.lostB > Math.floor(s.startB / 2) || s.units.filter((u) => u.side === "r" && !u.down).length === 0; }
  function cloneS(s) {
    const c = { ...s, tiles: s.tiles.map((t) => ({ ...t })), spawns: s.spawns.map((p) => ({ ...p })), units: s.units.map((u) => ({ ...u, plan: u.plan ? { ...u.plan } : null })) };
    c.order = s.order.map((e) => c.units[s.units.indexOf(e)]).filter(Boolean); return c;
  }

  /* ---------- oyun akışı ---------- */
  let aimTap = null, state = "map", clock = 0, sel = null, mode = "move", undo = null, hover = null, tip = null, tipIdx = 0, result = null, shake = 0, briefMi = -1, help = false;
  const fx = [], floats = [], queue = [];
  const TUT = [
    "Kırmızı oklar böceklerin bu tur nereye saldıracağını gösterir. Binaları koru!",
    "Bir robota tıkla: mavi kareler yürüyebileceği yerler. Sonra silah düğmesine bas ve hedef seç.",
    "Böceği itersen saldırısı da onunla kayar. Suya itilen böcek boğulur!",
    "Çatlak zemin: bir sonraki tur oradan böcek çıkar. Üstünde durursan çıkamaz (1 hasar alırsın).",
    "Hazır olunca Turu Bitir'e bas. Böcekler sırayla (numaralı) saldırır."
  ];
  function playEvents(ev) {
    for (const e of ev) {
      if (fast) continue;
      const P = (c, r) => iso(c, r);
      switch (e.k) {
        case "dmg": { const p = P(e.u.c, e.u.r); floats.push({ x: p.x, y: p.y - 30, t: "-" + e.n, col: "#FF6A5A", time: clock }); e.u.flash = clock; sfx.hurt(); break; }
        case "shield": { const p = P(e.u.c, e.u.r); floats.push({ x: p.x, y: p.y - 30, t: "Kalkan!", col: "#8AE8FF", time: clock }); e.u.flash = clock; break; }
        case "die": { const p = P(e.u.c, e.u.r); burst(p.x, p.y - 10, e.u.side === "e" ? ENEMIES[e.u.k].col : "#FFB040", 22); sfx.kill(); shake = .25; break; }
        case "fall": { const p = P(e.u.c, e.u.r); burst(p.x, p.y, e.lava ? "#FF7A20" : e.w ? "#7CC8F0" : "#3A2A20", 22); floats.push({ x: p.x, y: p.y - 26, t: e.w ? "Glup!" : "Aşağı!", col: "#BFE8FF", time: clock }); sfx.splash(); break; }
        case "bump": sfx.bump(); shake = Math.max(shake, .15); break;
        case "bhit": { const p = P(e.c, e.r); burst(p.x, p.y - 20, "#FFB040", 10); shake = Math.max(shake, .2); break; }
        case "bdie": { const p = P(e.c, e.r); burst(p.x, p.y - 20, "#8A8A9A", 30); floats.push({ x: p.x, y: p.y - 40, t: "Bina yıkıldı!", col: "#FF8A7A", time: clock }); sfx.build(); shake = .4; break; }
        case "mdie": { const p = P(e.c, e.r); burst(p.x, p.y - 15, "#8A7A6A", 20); sfx.bump(); break; }
        case "punch": { sfx.punch(); const a = P(e.u.c, e.u.r), b = P(e.c, e.r); e.u.lunge = { x: (b.x - a.x) * .35, y: (b.y - a.y) * .35, t: clock }; burst(b.x, b.y - 14, "#FFE07A", 10); shake = .2; break; }
        case "shell": { sfx.shoot(); const a = P(e.u.c, e.u.r), b = P(e.c, e.r); fx.push({ k: "arc", x0: a.x, y0: a.y - 34, x1: b.x, y1: b.y - 10, t: clock, d: .35, col: "#2A2A3A", then: () => { burst(b.x, b.y - 10, "#FFB040", 18); sfx.boom(); shake = .3; } }); break; }
        case "hook": { sfx.hook(); const a = P(e.u.c, e.u.r), b = P(e.c, e.r); fx.push({ k: "chain", x0: a.x, y0: a.y - 22, x1: b.x, y1: b.y - 14, t: clock, d: .35 }); break; }
        case "eatk": { const a = P(e.u.c, e.u.r), b = P(e.c, e.r);
          if (e.atk === "melee") { sfx.bite(); e.u.lunge = { x: (b.x - a.x) * .4, y: (b.y - a.y) * .4, t: clock }; burst(b.x, b.y - 12, "#E8E0FF", 8); }
          else if (e.atk === "shot") { sfx.spit(); fx.push({ k: "line", x0: a.x, y0: a.y - 16, x1: b.x, y1: b.y - 14, t: clock, d: .25, col: "#7CF05A" }); }
          else { sfx.spit(); fx.push({ k: "arc", x0: a.x, y0: a.y - 30, x1: b.x, y1: b.y - 10, t: clock, d: .35, col: "#E8D040" }); }
          break; }
        case "spawn": { const p = P(e.u.c, e.u.r); e.u.x = e.u.c; e.u.y = e.u.r; burst(p.x, p.y, "#6A4A3A", 16); sfx.emerge(); break; }
        case "block": { const p = P(e.c, e.r); floats.push({ x: p.x, y: p.y - 40, t: "Engellendi!", col: "#9AF0A0", time: clock }); break; }
      }
    }
  }
  function burst(x, y, col, n) { if (fast) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, sp = 40 + Math.random() * 160; fx.push({ k: "p", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .6 - 80, t: clock, d: .5 + Math.random() * .5, col }); } }
  function doMove(u, c, r) { undo = { u, c: u.c, r: u.r }; u.c = c; u.r = r; u.moved = true; sfx.step(); fall(S, u, []); if (tip && S.mi === 0 && tipIdx === 1) nextTip(); }
  function doAct(u, tg) {
    const ev = []; act(S, u, tg, ev); u.acted = true; u.moved = true; undo = null; playEvents(ev);
    mode = "move"; sel = S.units.find((x) => x.side === "r" && !x.down && !x.acted) || null; if (sel) sfx.sel();
    if (tip && S.mi === 0 && tipIdx === 2) nextTip();
    checkEnd(false);
  }
  function doRepair(u) { u.hp = Math.min(u.max, u.hp + 1); u.acted = true; u.moved = true; undo = null; sfx.repair(); const p = iso(u.c, u.r); floats.push({ x: p.x, y: p.y - 34, t: "+1", col: "#7CF0A0", time: clock }); mode = "move"; sel = S.units.find((x) => x.side === "r" && !x.down && !x.acted) || null; }
  function nextTip() { tipIdx++; tip = TUT[tipIdx] || null; }
  function endTurn() {
    if (S.phase !== "player" || state !== "play") return;
    S.phase = "enemy"; sel = null; mode = "move"; undo = null; sfx.turn();
    if (tip && S.mi === 0) { tip = null; }
    const steps = [];
    for (const e of S.order) steps.push(() => { const ev = []; resolveOne(S, e, ev); playEvents(ev); return checkEnd(false); });
    steps.push(() => { const ev = []; emerge(S, ev); playEvents(ev); return checkEnd(false); });
    steps.push(() => {
      if (S.turn >= S.maxTurn) { finish(true); return true; }
      S.turn++; for (const u of S.units) if (u.side === "r") { u.moved = false; u.acted = false; }
      planEnemies(); markSpawns(); S.phase = "player"; sel = S.units.find((x) => x.side === "r" && !x.down) || null; return false;
    });
    if (fast) { for (const f of steps) if (f()) break; return; }
    queue.push(...steps.map((f, i) => ({ f, at: clock + .35 + i * .62 })));
    let t0 = clock + .35; queue.forEach((q, i) => q.at = t0 + i * .62);
  }
  function checkEnd() { if (lostNow(S)) { finish(false); return true; } return false; }
  function finish(win) {
    if (state !== "play" || S.phase === "over") return;
    S.phase = "over"; queue.length = 0;
    let stars = 0, st = [false, false, false];
    if (win) {
      st[0] = true; st[1] = S.lostB <= 1;
      const b = S.bonus; st[2] = b.k === "kill" ? S.kills >= b.n : b.k === "gen" ? !S.genLost : !S.robotLost;
      stars = st.filter(Boolean).length;
      sv.stars[S.mi] = Math.max(sv.stars[S.mi] || 0, stars); save();
    }
    result = { win, st, stars, at: clock };
    if (!fast) (win ? sfx.win : sfx.lose)();
  }

  /* ---------- izometrik çizim ---------- */
  function iso(c, r) { return { x: OX + (c - r) * 32, y: OY + (c + r) * 16 + 16 }; }
  function pickTile(mx, my) { mx = OX + (mx - OX) / BK; my = OY + (my - BY - OY) / BK; const u = (mx - OX) / 32, v = (my - OY) / 16; const c = Math.floor((u + v) / 2), r = Math.floor((v - u) / 2); return inb(c, r) ? { c, r } : null; }
  function dia(x, y, w, h) { ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.lineTo(x - w, y); ctx.closePath(); }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; r = clamp(Math.round(r * f), 0, 255); g = clamp(Math.round(g * f), 0, 255); b = clamp(Math.round(b * f), 0, 255); return "rgb(" + r + "," + g + "," + b + ")"; }
  function box(x, y, w, h, z, col) { // x,y: taban merkezi; w yarı genişlik; h yarı derinlik (iso); z yükseklik
    ctx.fillStyle = shade(col, .72); ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - z); ctx.lineTo(x - w, y - z); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(col, .55); ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - z); ctx.lineTo(x + w, y - z); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col; dia(x, y - z, w, h); ctx.fill();
  }
  function drawTile(c, r) {
    const t = T(c, r), p = iso(c, r), I = S.I, x = p.x, y = p.y;
    if (t.t === "c") {
      dia(x, y, 32, 16); ctx.fillStyle = I.lava ? "#FF6A1A" : "#1A1420"; ctx.fill();
      if (I.lava) { ctx.fillStyle = "rgba(255,220,80," + (.35 + .25 * Math.sin(clock * 3 + c + r)) + ")"; dia(x, y, 20, 10); ctx.fill(); }
      else { ctx.strokeStyle = "#3A2A30"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 18, y - 2); ctx.lineTo(x - 4, y + 4); ctx.lineTo(x + 8, y - 4); ctx.lineTo(x + 18, y + 2); ctx.stroke(); }
      return;
    }
    if (t.t === "w") {
      dia(x, y + 4, 32, 16); ctx.fillStyle = S.isl === 2 ? "#6EB0D8" : "#3E8AC8"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1.5; for (let k = 0; k < 2; k++) { const o = Math.sin(clock * 2 + c * 1.3 + r + k * 2) * 6; ctx.beginPath(); ctx.moveTo(x - 12 + o, y + k * 7); ctx.lineTo(x + 2 + o, y + k * 7); ctx.stroke(); }
      if (S.isl === 2) { ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.ellipse(x + 10, y - 2, 6, 3, 0, 0, TAU); ctx.fill(); }
      return;
    }
    // zemin prizması
    const g = I.g[(c + r) % 2];
    ctx.fillStyle = shade(I.side, 1); ctx.beginPath(); ctx.moveTo(x - 32, y); ctx.lineTo(x, y + 16); ctx.lineTo(x, y + 26); ctx.lineTo(x - 32, y + 10); ctx.fill();
    ctx.fillStyle = shade(I.side, .75); ctx.beginPath(); ctx.moveTo(x + 32, y); ctx.lineTo(x, y + 16); ctx.lineTo(x, y + 26); ctx.lineTo(x + 32, y + 10); ctx.fill();
    dia(x, y, 32, 16); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.08)"; ctx.lineWidth = 1; ctx.stroke();
    if (t.t === "x") { ctx.fillStyle = "rgba(60,50,50,.5)"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x - 14 + k * 7, y - 2 + (k % 2) * 5, 3 + k % 2, 0, TAU); ctx.fill(); } }
    else if (t.v === 0 && S.isl === 0) { ctx.fillStyle = "#5E9E44"; ctx.fillRect(x - 8, y - 3, 2, 4); ctx.fillRect(x + 6, y + 2, 2, 4); }
  }
  function drawProp(c, r) {
    const t = T(c, r), p = iso(c, r), x = p.x, y = p.y, I = S.I;
    if (t.t === "m") {
      const col = S.isl === 2 ? "#C8D8E8" : S.isl === 3 ? "#5A4E5A" : S.isl === 1 ? "#C89A60" : "#8A8478";
      ctx.fillStyle = shade(col, .7); ctx.beginPath(); ctx.moveTo(x - 26, y + 2); ctx.lineTo(x - 6, y - 40); ctx.lineTo(x + 4, y + 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(col, .5); ctx.beginPath(); ctx.moveTo(x - 6, y - 40); ctx.lineTo(x + 26, y + 2); ctx.lineTo(x + 4, y + 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(col, .85); ctx.beginPath(); ctx.moveTo(x + 4, y - 18); ctx.lineTo(x + 16, y - 26); ctx.lineTo(x + 24, y - 6); ctx.closePath(); ctx.fill();
      if (S.isl !== 3) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x - 6, y - 40); ctx.lineTo(x - 12, y - 28); ctx.lineTo(x - 4, y - 30); ctx.lineTo(x + 1, y - 26); ctx.closePath(); ctx.fill(); }
      if (t.hp === 1) { ctx.strokeStyle = "#2A2020"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 8, y - 30); ctx.lineTo(x - 2, y - 18); ctx.lineTo(x - 8, y - 8); ctx.stroke(); }
    } else if (t.t === "b") {
      const cols = ["#E8DCC8", "#D8C8B0", "#E0D0D8", "#C8D8E0"], roof = ["#C84A3A", "#3A6AB8", "#5A9A4A", "#8A5AB0"];
      box(x, y + 2, 20, 10, 26, cols[(c * 3 + r) % 4]);
      ctx.fillStyle = roof[(c + r * 2) % 4]; ctx.beginPath(); ctx.moveTo(x - 22, y - 24); ctx.lineTo(x, y - 40); ctx.lineTo(x + 22, y - 24); ctx.lineTo(x, y - 13); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,230,140," + (.6 + .2 * Math.sin(clock * 2 + c)) + ")"; ctx.fillRect(x - 15, y - 12, 5, 6); ctx.fillRect(x + 8, y - 10, 5, 6); ctx.fillRect(x - 7, y - 8, 5, 6);
    } else if (t.t === "o") {
      box(x, y + 2, 20, 10, 18, "#8A9AB8");
      const gl = .6 + .4 * Math.sin(clock * 4);
      ctx.fillStyle = "#5A6A8A"; ctx.fillRect(x - 9, y - 40, 18, 26); ctx.fillStyle = "rgba(120,240,255," + gl + ")"; ctx.beginPath(); ctx.ellipse(x, y - 42, 10, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(120,240,255,.3)"; ctx.beginPath(); ctx.arc(x, y - 30, 22, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#78F0FF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, y - 34); ctx.lineTo(x + 2, y - 28); ctx.lineTo(x - 2, y - 24); ctx.lineTo(x + 4, y - 18); ctx.stroke();
      for (let k = 0; k < 2; k++) { ctx.fillStyle = k < t.hp ? "#78F0FF" : "#3A3A4A"; ctx.fillRect(x - 9 + k * 10, y - 54, 8, 5); }
    }
  }
  function robot(u, x, y) {
    const R0 = ROBOTS[u.k], col = R0.col, dk = R0.dk, bob = Math.sin(clock * 3 + u.id) * 1.2, done = u.acted && S.phase === "player";
    ctx.save(); ctx.translate(x, y);
    if (u.flash && clock - u.flash < .3) ctx.globalAlpha = .5 + .5 * Math.sin(clock * 60);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 0, 20, 9, 0, 0, TAU); ctx.fill();
    // bacak/palet
    ctx.fillStyle = "#3A3A48"; ctx.fillRect(-15, -8, 10, 9); ctx.fillRect(5, -8, 10, 9);
    ctx.fillStyle = "#5A5A6A"; ctx.fillRect(-15, -8, 10, 3); ctx.fillRect(5, -8, 10, 3);
    ctx.translate(0, bob);
    // gövde
    ctx.fillStyle = dk; ctx.fillRect(-14, -30, 28, 22);
    ctx.fillStyle = col; ctx.fillRect(-14, -32, 26, 20);
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-14, -32, 26, 3);
    // kafa
    ctx.fillStyle = dk; ctx.fillRect(-9, -44, 18, 13); ctx.fillStyle = col; ctx.fillRect(-9, -45, 16, 12);
    ctx.fillStyle = done ? "#5A6A7A" : "#7CF0FF"; ctx.fillRect(-6, -42, 10, 4);
    if (u.k === "yumruk") { ctx.fillStyle = "#4A4A5A"; ctx.fillRect(-22, -28, 8, 12); ctx.fillRect(14, -28, 8, 12); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-18, -12, 7, 0, TAU); ctx.arc(18, -12, 7, 0, TAU); ctx.fill(); ctx.strokeStyle = dk; ctx.lineWidth = 2; ctx.stroke(); }
    else if (u.k === "top") { ctx.fillStyle = "#3A3A4A"; ctx.save(); ctx.translate(10, -38); ctx.rotate(-.5); ctx.fillRect(-3, -16, 9, 20); ctx.fillStyle = "#1A1A24"; ctx.fillRect(-2, -18, 7, 4); ctx.restore(); ctx.fillStyle = "#4A4A5A"; ctx.fillRect(-20, -26, 6, 12); }
    else { ctx.fillStyle = "#4A4A5A"; ctx.fillRect(14, -28, 6, 14); ctx.strokeStyle = "#C8C8D8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(20, -10, 6, -1.5, 2.2); ctx.stroke(); ctx.fillStyle = "#4A4A5A"; ctx.fillRect(-20, -26, 6, 12); ctx.strokeStyle = "#8A8A9A"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-17, -14); ctx.lineTo(-17, -6); ctx.stroke(); }
    if (u.shield) { ctx.strokeStyle = "rgba(120,230,255," + (.5 + .3 * Math.sin(clock * 4)) + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -22, 26, 30, 0, 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  function bug(u, x, y) {
    const E = ENEMIES[u.k], col = E.col, s = E.boss ? 1.45 : u.k === "kabuklu" ? 1.15 : 1, t = clock * 6 + u.id;
    ctx.save(); ctx.translate(x, y);
    const born = u.born ? clock - u.born : 9; if (born < .4) { ctx.translate(0, (1 - born / .4) * 16); ctx.globalAlpha = born / .4; }
    if (u.flash && clock - u.flash < .3) ctx.globalAlpha = .5 + .5 * Math.sin(clock * 60);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 0, 18 * s, 8 * s, 0, 0, TAU); ctx.fill();
    ctx.scale(s, s);
    const fy = E.fly ? -16 + Math.sin(clock * 5 + u.id) * 3 : 0;
    ctx.translate(0, fy);
    if (!E.fly) { ctx.strokeStyle = shade(col, .45); ctx.lineWidth = 2.5; for (let k = -1; k <= 1; k++) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 6, -8 + k * 4); ctx.lineTo(sd * 16, -4 + k * 5 + Math.sin(t + k) * 2); ctx.lineTo(sd * 18, 2 + k * 3); ctx.stroke(); } }
    else { ctx.fillStyle = "rgba(220,240,255,.7)"; const fl = Math.sin(clock * 40) * 4; ctx.beginPath(); ctx.ellipse(-12, -18 + fl, 12, 6, -.4, 0, TAU); ctx.ellipse(12, -18 + fl, 12, 6, .4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = shade(col, .6); ctx.beginPath(); ctx.ellipse(0, -8, 14, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -11, 13, 9, 0, 0, TAU); ctx.fill();
    if (u.k === "kabuklu" || E.boss) { ctx.strokeStyle = shade(col, .5); ctx.lineWidth = 1.5; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 6, -19); ctx.lineTo(k * 7, -3); ctx.stroke(); } }
    if (u.k === "vizviz") { ctx.fillStyle = "#2A2A2A"; ctx.fillRect(-10, -12, 20, 3); ctx.fillRect(-8, -7, 16, 3); }
    ctx.fillStyle = shade(col, .8); ctx.beginPath(); ctx.arc(0, -20, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = "#FFF"; ctx.beginPath(); ctx.arc(-3.5, -21, 3, 0, TAU); ctx.arc(3.5, -21, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = "#C81A1A"; ctx.beginPath(); ctx.arc(-3.5, -21, 1.6, 0, TAU); ctx.arc(3.5, -21, 1.6, 0, TAU); ctx.fill();
    ctx.strokeStyle = shade(col, .4); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-3, -27); ctx.lineTo(-7, -34); ctx.moveTo(3, -27); ctx.lineTo(7, -34); ctx.stroke();
    if (u.k === "tukurgen") { ctx.fillStyle = "#7CF05A"; ctx.beginPath(); ctx.arc(0, -14, 3, 0, TAU); ctx.fill(); }
    if (E.boss) { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(-8, -27); ctx.lineTo(-8, -34); ctx.lineTo(-4, -30); ctx.lineTo(0, -36); ctx.lineTo(4, -30); ctx.lineTo(8, -34); ctx.lineTo(8, -27); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function pips(u, x, y) {
    const n = u.max, w = Math.min(9, 40 / n);
    ctx.fillStyle = "rgba(10,15,25,.75)"; ctx.fillRect(x - n * w / 2 - 2, y - 2, n * w + 4, 8);
    for (let i = 0; i < n; i++) { ctx.fillStyle = i < u.hp ? (u.side === "r" ? "#7CF07A" : "#FF6A5A") : "#3A3A48"; ctx.fillRect(x - n * w / 2 + i * w + .5, y, w - 1.5, 4); }
  }
  function arrowTo(x0, y0, x1, y1, col, w) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    ctx.strokeStyle = col; ctx.lineWidth = w || 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * 6, y1 - Math.sin(a) * 6); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - Math.cos(a - .5) * 11, y1 - Math.sin(a - .5) * 11); ctx.lineTo(x1 - Math.cos(a + .5) * 11, y1 - Math.sin(a + .5) * 11); ctx.closePath(); ctx.fill();
  }
  function txt(s, x, y, size, col, align, weight) { ctx.font = (weight || 700) + " " + size + "px Rubik, sans-serif"; ctx.textAlign = align || "left"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function wrapTxt(s, x, y, maxW, size, col, lh) { ctx.font = "600 " + size + "px Rubik, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = col; const words = s.split(" "); let l = "", yy = y; for (const w of words) { const t = l ? l + " " + w : w; if (ctx.measureText(t).width > maxW && l) { ctx.fillText(l, x, yy); yy += lh || size * 1.3; l = w; } else l = t; } if (l) ctx.fillText(l, x, yy); return yy; }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  const btns = []; const mouse = { x: -1, y: -1 };
  function btn(x, y, w, h, label, fn, o) {
    o = o || {}; const dis = !!o.dis; btns.push({ x, y, w, h, fn: dis ? null : fn });
    const hov = !dis && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    rr(x, y, w, h, 8); ctx.fillStyle = dis ? "#2A3348" : hov ? (o.hbg || "#4A6AA8") : (o.bg || "#34497A"); ctx.fill();
    ctx.strokeStyle = o.on ? "#F2B530" : dis ? "#3A4460" : "#6A8AC8"; ctx.lineWidth = o.on ? 3 : 1.5; ctx.stroke();
    txt(label, x + w / 2, y + h / 2 + 1, o.fs || 15, dis ? "#6A7690" : (o.fg || "#EAF2FF"), "center");
  }

  /* ---------- oyun ekranı ---------- */
  function previewOf(u, tg) {
    const c = cloneS(S), cu = c.units[S.units.indexOf(u)], ev = []; act(c, cu, tg, ev);
    return { c, ev };
  }
  function drawPlay() {
    const I = S.I;
    // arka plan
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.isl === 3 ? "#2A1A28" : "#1E3058"); g.addColorStop(1, S.isl === 3 ? "#4A2020" : "#0E1A30"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = S.isl === 3 ? "rgba(255,120,40,.08)" : "rgba(120,180,255,.07)"; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(OX, OY + 300 + i * 6, 360 - i * 30, 60 - i * 6, 0, 0, TAU); ctx.fill(); }
    const sx = shake > 0 ? (Math.random() - .5) * shake * 16 : 0, sy = shake > 0 ? (Math.random() - .5) * shake * 10 : 0;
    ctx.save(); ctx.translate(sx + OX * (1 - BK), sy + OY * (1 - BK) + BY); ctx.scale(BK, BK);
    // önizleme
    let pv = null, aimT = null;
    if (sel && mode === "aim" && hover) { aimT = targets(sel).find((t) => t.c === hover.c && t.r === hover.r); if (aimT) pv = previewOf(sel, aimT); }
    // karolar
    for (let s2 = 0; s2 < N * 2 - 1; s2++) for (let c = 0; c < N; c++) { const r = s2 - c; if (inb(c, r)) drawTile(c, r); }
    // vurgular
    const reachSet = sel && mode === "move" && !sel.moved && S.phase === "player" ? reach(sel) : null;
    if (reachSet) for (const [c, r] of reachSet.values()) { const p = iso(c, r); dia(p.x, p.y, 30, 15); ctx.fillStyle = "rgba(90,170,255,.32)"; ctx.fill(); ctx.strokeStyle = "rgba(140,200,255,.8)"; ctx.lineWidth = 1.5; ctx.stroke(); }
    if (sel && mode === "aim") for (const t of targets(sel)) { const p = iso(t.c, t.r); dia(p.x, p.y, 30, 15); ctx.fillStyle = "rgba(255,170,60,.22)"; ctx.fill(); ctx.strokeStyle = "rgba(255,190,90,.7)"; ctx.lineWidth = 1.5; ctx.stroke(); }
    // çatlak (yumurtlama) yerleri
    for (const sp of S.spawns) { const p = iso(sp.c, sp.r); ctx.strokeStyle = "rgba(40,20,10,.85)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p.x - 16, p.y); ctx.lineTo(p.x - 4, p.y - 5); ctx.lineTo(p.x + 2, p.y + 4); ctx.lineTo(p.x + 16, p.y - 2); ctx.moveTo(p.x - 4, p.y - 5); ctx.lineTo(p.x - 2, p.y - 12); ctx.stroke(); ctx.fillStyle = "rgba(255,80,60," + (.25 + .2 * Math.sin(clock * 5)) + ")"; dia(p.x, p.y, 22, 11); ctx.fill(); if (sp.egg) { ctx.fillStyle = "#F4E8D0"; ctx.beginPath(); ctx.ellipse(p.x, p.y - 6, 6, 8, 0, 0, TAU); ctx.fill(); } }
    // düşman hedefleri
    if (S.phase !== "over") {
      const src = pv ? pv.c : S;
      src.order.forEach((e, i) => {
        if (e.down || !e.plan) return; const tg = eTarget(src, e, e.plan.d); const a = iso(e.c, e.r);
        if (tg) { const b = iso(tg.c, tg.r); const pulse = .55 + .35 * Math.sin(clock * 5); dia(b.x, b.y, 28, 14); ctx.fillStyle = "rgba(255,50,40," + (pulse * .7) + ")"; ctx.fill(); ctx.strokeStyle = "rgba(255,90,70,.95)"; ctx.lineWidth = 3; ctx.stroke(); arrowTo(a.x, a.y - 12, b.x, b.y - 6, "rgba(255,80,60,.9)", 3); }
        else { const d = D4[e.plan.d]; const b = iso(e.c + d[0] * .8, e.r + d[1] * .8); arrowTo(a.x, a.y - 12, b.x, b.y - 8, "rgba(255,160,140,.5)", 2); }
        ctx.fillStyle = "#C82A2A"; ctx.beginPath(); ctx.arc(a.x + 18, a.y - 40, 8, 0, TAU); ctx.fill(); txt(String(i + 1), a.x + 18, a.y - 39.5, 11, "#fff", "center");
      });
    }
    // nesneler ve birimler (derinlik sıralı)
    const items = [];
    for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) if ("mbo".includes(T(c, r).t)) items.push({ d: c + r, f: () => drawProp(c, r) });
    for (const u of S.units) {
      if (u.down) continue;
      u.x = lerp(u.x, u.c, fast ? 1 : .2); u.y = lerp(u.y, u.r, fast ? 1 : .2);
      const pp = pv ? pv.c.units[S.units.indexOf(u)] : null;
      items.push({ d: u.x + u.y + .1, f: () => {
        const p = iso(u.x, u.y); let lx = 0, ly = 0; if (u.lunge) { const a = clock - u.lunge.t; if (a < .3) { const k = Math.sin(a / .3 * Math.PI); lx = u.lunge.x * k; ly = u.lunge.y * k; } }
        if (sel === u) { dia(p.x, p.y, 26, 13); ctx.strokeStyle = "#F2B530"; ctx.lineWidth = 3; ctx.stroke(); }
        if (u.side === "r") robot(u, p.x + lx, p.y + ly); else bug(u, p.x + lx, p.y + ly);
        pips(u, p.x, p.y - (u.side === "r" ? 58 : ENEMIES[u.k].boss ? 62 : ENEMIES[u.k].fly ? 62 : 46));
        if (pp) { // önizleme etkileri
          const dmg = u.hp - pp.hp; if (pp.down || dmg > 0) { txt(pp.down ? "✖" : "-" + dmg, p.x - 20, p.y - 44, 16, "#FF6A5A", "center", 800); }
          if (pp.c !== u.c || pp.r !== u.r) { const b = iso(pp.c, pp.r); arrowTo(p.x, p.y - 8, b.x, b.y - 8, "rgba(255,255,255,.9)", 3); if (pp.down) txt("✖", b.x, b.y - 10, 18, "#FF6A5A", "center", 800); }
          if (pp.shield !== u.shield) txt("Kalkan", p.x, p.y - 70, 12, "#8AE8FF", "center");
        }
      } });
    }
    items.sort((a, b) => a.d - b.d); for (const it of items) it.f();
    if (S.phase !== "over") { const src = pv ? pv.c : S; for (const e of src.order) { if (e.down || !e.plan) continue; const tg = eTarget(src, e, e.plan.d); if (!tg) continue; const b = iso(tg.c, tg.r), hit = unitAt(tg.c, tg.r, src), tt = T(tg.c, tg.r, src); if (!hit && !"bom".includes(tt.t)) continue; const yy = b.y - (hit ? 58 : 62) + Math.sin(clock * 4) * 2; ctx.fillStyle = "rgba(200,30,30,.92)"; ctx.beginPath(); ctx.moveTo(b.x, yy + 14); ctx.lineTo(b.x - 9, yy + 2); ctx.arc(b.x, yy, 10, Math.PI * .85, Math.PI * .15); ctx.closePath(); ctx.fill(); txt("-" + ENEMIES[e.k].dmg, b.x, yy, 11, "#fff", "center", 800); } }
    if (pv) for (let i = 0; i < N * N; i++) { const a = S.tiles[i], b = pv.c.tiles[i]; if (a.t !== b.t || a.hp !== b.hp) { const c = i % N, r = Math.floor(i / N), p = iso(c, r); txt(b.t === "x" ? "Yıkılır!" : "-" + (a.hp - b.hp), p.x, p.y - 50, 14, "#FF8A6A", "center", 800); } }
    // efektler
    for (const f of fx) {
      const a = (clock - f.t) / f.d;
      if (f.k === "p") { if (a > 1) continue; f.x += f.vx / 60; f.y += f.vy / 60; f.vy += 6; ctx.globalAlpha = 1 - a; ctx.fillStyle = f.col; ctx.fillRect(f.x - 2, f.y - 2, 4, 4); ctx.globalAlpha = 1; }
      else if (f.k === "arc") { if (a > 1) { if (f.then) { f.then(); f.then = null; } continue; } const x = lerp(f.x0, f.x1, a), y = lerp(f.y0, f.y1, a) - Math.sin(a * Math.PI) * 80; ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
      else if (f.k === "line") { if (a > 1) continue; const x = lerp(f.x0, f.x1, a), y = lerp(f.y0, f.y1, a); ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
      else if (f.k === "chain") { if (a > 1.6) continue; const k = Math.min(1, a), x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k); ctx.strokeStyle = "#C8C8D8"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(f.x0, f.y0); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); }
    }
    for (let i = fx.length - 1; i >= 0; i--) if ((clock - fx[i].t) / fx[i].d > 1.7) fx.splice(i, 1);
    for (const f of floats) { const a = clock - f.time; if (a > 1.3) continue; ctx.globalAlpha = Math.min(1, (1.3 - a) * 2); ctx.font = "800 17px Rubik, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(10,15,25,.8)"; ctx.strokeText(f.t, f.x, f.y - a * 26); ctx.fillStyle = f.col; ctx.fillText(f.t, f.x, f.y - a * 26); ctx.globalAlpha = 1; }
    for (let i = floats.length - 1; i >= 0; i--) if (clock - floats[i].time > 1.4) floats.splice(i, 1);
    ctx.restore();
    drawHud(pv);
  }
  function drawHud() {
    // üst bar
    rr(10, 8, W - 20, 44, 10); ctx.fillStyle = "rgba(14,22,40,.85)"; ctx.fill(); ctx.strokeStyle = "#3A5280"; ctx.lineWidth = 1.5; ctx.stroke();
    txt(S.I.n + " · " + MNAMES[S.mi], 22, 30, 16, "#F2B530");
    txt("Tur " + S.turn + "/" + S.maxTurn, 330, 30, 18, "#EAF2FF", "center", 800);
    // bina durumu
    const lim = Math.floor(S.startB / 2) + 1;
    txt("Binalar", 410, 30, 14, "#A8B8D8");
    for (let i = 0; i < S.startB; i++) { const lost = i >= S.startB - S.lostB; ctx.fillStyle = lost ? "#4A2A30" : "#78C8F0"; ctx.fillRect(470 + i * 16, 22, 12, 16); if (i === S.startB - lim) { ctx.fillStyle = "#FF6A5A"; ctx.fillRect(470 + i * 16 - 3, 18, 2, 24); } }
    const b = S.bonus, bOk = b.k === "kill" ? S.kills >= b.n : b.k === "gen" ? !S.genLost : !S.robotLost;
    txt((bOk ? "★ " : "☆ ") + b.t + (b.k === "kill" ? " (" + Math.min(S.kills, b.n) + "/" + b.n + ")" : ""), W - 22, 30, 14, bOk ? "#F2B530" : "#A8B8D8", "right");
    // robot kartları
    S.units.filter((u) => u.side === "r").forEach((u, i) => {
      const y = 66 + i * 92, R0 = ROBOTS[u.k], on = sel === u;
      rr(10, y, 200, 84, 10); ctx.fillStyle = on ? "rgba(60,80,130,.95)" : "rgba(14,22,40,.85)"; ctx.fill(); ctx.strokeStyle = on ? "#F2B530" : "#3A5280"; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
      if (!u.down) { ctx.save(); robot(u, 46, y + 74); ctx.restore(); } else txt("✖", 46, y + 44, 30, "#FF6A5A", "center");
      txt((i + 1) + ". " + R0.n, 80, y + 18, 15, R0.col);
      for (let k = 0; k < u.max; k++) { ctx.fillStyle = k < u.hp ? "#7CF07A" : "#3A3A48"; ctx.fillRect(80 + k * 16, y + 32, 13, 8); }
      if (u.shield) txt("🛡", 80 + u.max * 16 + 8, y + 36, 12, "#8AE8FF");
      txt(u.down ? "Devre dışı" : u.acted ? "Hazır ✓" : u.moved ? "Saldırabilir" : "Yürü + saldır", 80, y + 56, 12, u.down ? "#FF8A7A" : u.acted ? "#7CF07A" : "#C8D8F0", "left", 600);
      txt(R0.w + " · " + (u.mv) + " kare", 80, y + 72, 11, "#8A9AC0", "left", 600);
      btns.push({ x: 10, y, w: 200, h: 84, fn: u.down || S.phase !== "player" ? null : () => { sel = u; mode = "move"; sfx.sel(); } });
    });
    // sağ panel: bilgi + eylemler
    rr(750, 66, 200, 300, 10); ctx.fillStyle = "rgba(14,22,40,.85)"; ctx.fill(); ctx.strokeStyle = "#3A5280"; ctx.lineWidth = 1.5; ctx.stroke();
    const hu = hover && unitAt(hover.c, hover.r), ht = hover && T(hover.c, hover.r);
    let iy = 86;
    if (hu && hu.side === "e") { const E = ENEMIES[hu.k]; txt(E.n, 762, iy, 17, E.col); iy = wrapTxt(E.d, 762, iy + 24, 178, 12.5, "#C8D8F0", 16) + 20; txt("Can " + hu.hp + "/" + hu.max + (E.fly ? " · uçar" : ""), 762, iy, 12, "#FF8A7A"); iy += 22; }
    else if (hu && hu.side === "r") { const R0 = ROBOTS[hu.k]; txt(R0.n, 762, iy, 17, R0.col); iy = wrapTxt(R0.wd, 762, iy + 24, 178, 12.5, "#C8D8F0", 16) + 22; }
    else if (ht) { const names = { g: "Zemin", x: "Moloz", m: "Dağ", b: "Bina", o: "Jeneratör", w: S.I.hzn, c: S.I.hzn }, desc = { g: "Üstünde durulabilir.", x: "Yıkıntı; üstünde durulabilir.", m: "Engel. İtilen şey çarparsa ikisi de 1 hasar alır. 2 vuruşta kırılır.", b: "Korunacak bina. Yarısından fazlası yıkılırsa görev kaybedilir.", o: "Bonus görev: korunmalı. 2 can.", w: "Böcekler buraya itilirse boğulur. Uçanlar etkilenmez.", c: S.I.lava ? "Lav! Buraya düşen her şey yok olur (uçanlar hariç)." : "Uçurum! Düşen her şey yok olur (uçanlar hariç)." }; txt(names[ht.t], 762, iy, 17, "#EAF2FF"); iy = wrapTxt(desc[ht.t], 762, iy + 24, 178, 12.5, "#C8D8F0", 16) + 22; if (S.spawns.some((p) => p.c === hover.c && p.r === hover.r)) { iy = wrapTxt("Çatlak: sonraki tur buradan böcek çıkar. Üstünde durarak engelle.", 762, iy, 178, 12.5, "#FF9A8A", 16) + 22; } }
    else { iy = wrapTxt("Bir karenin ya da birimin üstüne gel, bilgisi burada görünür.", 762, iy, 178, 12.5, "#8A9AC0", 16) + 22; }
    // eylemler
    const my = 236;
    if (sel && !sel.down && S.phase === "player") {
      const R0 = ROBOTS[sel.k];
      btn(762, my, 176, 38, "⚔ " + R0.w + " (Q)", () => { mode = mode === "aim" ? "move" : "aim"; sfx.sel(); }, { dis: sel.acted, on: mode === "aim", bg: "#5A3A2A", hbg: "#7A4A30" });
      btn(762, my + 46, 84, 34, "🔧 Onar", () => doRepair(sel), { dis: sel.acted || sel.hp >= sel.max, fs: 13 });
      btn(854, my + 46, 84, 34, "↶ Geri", () => { if (undo && !undo.u.acted) { undo.u.c = undo.c; undo.u.r = undo.r; undo.u.moved = false; sel = undo.u; undo = null; sfx.sel(); } }, { dis: !undo || undo.u.acted, fs: 13 });
    } else txt(S.phase === "player" ? "Bir robot seç (1, 2, 3)" : "Böceklerin sırası…", 850, my + 30, 14, "#8A9AC0", "center");
    btn(762, 380, 188, 50, S.phase === "player" ? "Turu Bitir ▶ (E)" : "…", endTurn, { dis: S.phase !== "player", bg: "#2E6A3A", hbg: "#3E8A4A", fs: 17 });
    // ipucu
    const tp = tip;
    if (tp && S.phase === "player") { rr(230, H - 66, 500, 54, 10); ctx.fillStyle = "rgba(242,181,48,.95)"; ctx.fill(); wrapTxt(tp, 244, H - 48, 420, 14, "#2A1A00", 17); btn(672, H - 56, 50, 34, "Tamam", () => nextTip(), { fs: 12, bg: "#7A5A10" }); }
    if (result) drawResult();
  }
  function drawResult() {
    const a = clock - result.at; if (a < .8 && !fast) return;
    ctx.fillStyle = "rgba(8,12,24,.7)"; ctx.fillRect(0, 0, W, H);
    rr(250, 120, 460, 350, 16); ctx.fillStyle = "#18243E"; ctx.fill(); ctx.strokeStyle = result.win ? "#F2B530" : "#C84A3A"; ctx.lineWidth = 3; ctx.stroke();
    txt(result.win ? "Görev Tamam!" : "Görev Başarısız", W / 2, 160, 30, result.win ? "#F2B530" : "#FF8A7A", "center", 800);
    if (result.win) {
      const lines = ["Adayı savundun", "En fazla 1 bina kaybı (" + S.lostB + ")", S.bonus.t];
      lines.forEach((l, i) => { const ok = result.st[i]; txt(ok ? "★" : "☆", 300, 214 + i * 40, 28, ok ? "#F2B530" : "#4A5A7A", "center"); txt(l, 324, 214 + i * 40, 16, ok ? "#EAF2FF" : "#7A8AAA"); });
      txt("Yok edilen böcek: " + S.kills, W / 2, 340, 14, "#A8B8D8", "center");
    } else { wrapTxt(S.units.every((u) => u.side !== "r" || u.down) ? "Bütün robotlar devre dışı kaldı." : "Binaların yarısından fazlası yıkıldı. Böcekleri iterek saldırılarını boşa çıkarmayı dene!", 290, 230, 380, 16, "#C8D8F0", 22); }
    btn(290, 390, 120, 50, "↻ Tekrar", () => startMission(S.mi), { fs: 16 });
    btn(420, 390, 120, 50, "Harita", () => { state = "map"; result = null; }, { fs: 16 });
    if (result.win && S.mi < 11) btn(550, 390, 130, 50, "Sonraki ▶", () => openBrief(S.mi + 1), { fs: 16, bg: "#2E6A3A", hbg: "#3E8A4A" });
  }

  /* ---------- harita ve atölye ---------- */
  const MPOS = []; for (let i = 0; i < 12; i++) { const isl = Math.floor(i / 3), j = i % 3; const cx = [190, 400, 590, 790][isl], cy = [360, 250, 380, 250][isl]; MPOS.push({ x: cx + (j - 1) * 58, y: cy + (j === 1 ? -40 : 10) }); }
  function drawMap() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1E3058"); g.addColorStop(1, "#0E1A30"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(90,130,200,.12)"; ctx.lineWidth = 1; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    txt("KALKAN ROBOTLARI", W / 2, 50, 36, "#F2B530", "center", 800);
    txt("Komuta haritası · bir görev seç", W / 2, 84, 15, "#A8B8D8", "center", 600);
    ISLANDS.forEach((I, isl) => {
      const cx = [190, 400, 590, 790][isl], cy = [360, 250, 380, 250][isl] + 10;
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(cx, cy + 30, 110, 44, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = I.side; ctx.beginPath(); ctx.ellipse(cx, cy + 18, 104, 42, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = I.g[0]; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 104, 42, 0, 0, TAU); ctx.fill();
      txt(I.n, cx, cy + 66, 15, "#EAF2FF", "center");
      if (!unlocked(isl * 3)) { ctx.fillStyle = "rgba(10,16,30,.55)"; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 104, 42, 0, 0, TAU); ctx.fill(); }
    });
    ctx.strokeStyle = "rgba(242,181,48,.5)"; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); MPOS.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
    MPOS.forEach((p, i) => {
      const un = unlocked(i), st = sv.stars[i] || 0;
      ctx.fillStyle = !un ? "#3A4460" : st ? "#2E6A3A" : "#F2B530"; ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, TAU); ctx.fill(); ctx.strokeStyle = "#EAF2FF"; ctx.lineWidth = 2.5; ctx.stroke();
      txt(un ? String(i + 1) : "🔒", p.x, p.y + 1, un ? 16 : 13, st ? "#fff" : "#2A1A00", "center", 800);
      for (let k = 0; k < 3; k++) txt(k < st ? "★" : "☆", p.x - 14 + k * 14, p.y + 30, 13, k < st ? "#F2B530" : "#5A6A8A", "center");
      if (i === 11) txt("👑", p.x, p.y - 30, 16, "#fff", "center");
      btns.push({ x: p.x - 24, y: p.y - 24, w: 48, h: 48, fn: un ? () => openBrief(i) : () => sfx.no() });
    });
    rr(20, H - 70, 280, 52, 10); ctx.fillStyle = "rgba(14,22,40,.85)"; ctx.fill();
    txt("★ " + totalStars() + " / 36", 36, H - 44, 20, "#F2B530"); txt("harcanabilir: " + freeStars(), 150, H - 44, 14, "#A8B8D8");
    btn(W - 240, H - 70, 220, 52, "🔧 Atölye (geliştirme)", () => { state = "shop"; sfx.sel(); }, { fs: 16, bg: "#5A3A2A", hbg: "#7A4A30" });
    if (briefMi >= 0) drawBrief();
  }
  function openBrief(i) { audio(); briefMi = i; state = "map"; result = null; sfx.sel(); }
  function drawBrief() {
    const i = briefMi, isl = Math.floor(i / 3), I = ISLANDS[isl], b = BONUS[i % 3](isl);
    ctx.fillStyle = "rgba(8,12,24,.7)"; ctx.fillRect(0, 0, W, H);
    rr(230, 110, 500, 380, 16); ctx.fillStyle = "#18243E"; ctx.fill(); ctx.strokeStyle = "#F2B530"; ctx.lineWidth = 3; ctx.stroke();
    txt("Görev " + (i + 1) + ": " + MNAMES[i], W / 2, 148, 24, "#F2B530", "center", 800);
    txt(I.n, W / 2, 176, 15, "#A8B8D8", "center");
    let y = 210;
    const lines = [I.turns + " tur boyunca adayı savun.", "Binaların yarısından fazlasını kaybetme.", "Tehlike: " + I.hzn + " (böcekleri buraya it!)", "Böcekler: " + [...new Set(I.pool)].map((k) => ENEMIES[k].n).join(", ") + (i === 11 ? ", Böcek Kraliçesi" : "")];
    for (const l of lines) { y = wrapTxt("• " + l, 260, y, 440, 15, "#EAF2FF", 20) + 26; }
    txt("Yıldızlar:  ★ görev   ★ en fazla 1 bina kaybı   ★ " + b.t, W / 2, y + 8, 13, "#F2B530", "center", 600);
    btn(260, 420, 140, 50, "Geri", () => { briefMi = -1; }, { fs: 16 });
    btn(560, 420, 150, 50, "Başla ▶", () => { const m = briefMi; briefMi = -1; startMission(m); }, { fs: 18, bg: "#2E6A3A", hbg: "#3E8A4A" });
  }
  function drawShop() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2A2030"); g.addColorStop(1, "#141020"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    txt("ATÖLYE", W / 2, 50, 34, "#F2B530", "center", 800);
    txt("Görevlerden kazandığın yıldızlarla robotlarını geliştir. Harcanabilir: ★ " + freeStars(), W / 2, 84, 15, "#C8D8F0", "center", 600);
    UPS.forEach((u, i) => {
      const x = 60 + (i % 3) * 290, y = 120 + Math.floor(i / 3) * 190, has = !!sv.ups[u.id], can = !has && freeStars() >= u.cost;
      rr(x, y, 260, 170, 12); ctx.fillStyle = has ? "rgba(46,106,58,.5)" : "rgba(30,40,70,.9)"; ctx.fill(); ctx.strokeStyle = has ? "#7CF07A" : "#3A5280"; ctx.lineWidth = 2; ctx.stroke();
      txt(u.n, x + 16, y + 28, 19, has ? "#7CF07A" : "#EAF2FF");
      wrapTxt(u.d, x + 16, y + 62, 228, 14, "#C8D8F0", 18);
      if (has) txt("Takıldı ✓", x + 16, y + 140, 16, "#7CF07A");
      else btn(x + 16, y + 118, 228, 40, "★ " + u.cost + " ile al", () => { sv.ups[u.id] = true; sv.spent += u.cost; save(); sfx.repair(); }, { dis: !can, fs: 15, bg: "#5A3A2A", hbg: "#7A4A30" });
    });
    btn(20, 20, 130, 44, "◀ Harita", () => { state = "map"; }, { fs: 16 });
    if (sv.spent > 0) btn(W - 190, H - 60, 170, 40, "Sıfırla (geri al)", () => { sv.ups = {}; sv.spent = 0; save(); }, { fs: 13 });
  }
  function drawHelp() {
    ctx.fillStyle = "rgba(8,12,24,.85)"; ctx.fillRect(0, 0, W, H);
    rr(120, 50, 720, 500, 16); ctx.fillStyle = "#18243E"; ctx.fill(); ctx.strokeStyle = "#F2B530"; ctx.lineWidth = 3; ctx.stroke();
    txt("Nasıl oynanır?", W / 2, 88, 26, "#F2B530", "center", 800);
    const L = [
      "Her turda önce böcekler hareket eder ve saldıracakları kareyi kırmızıyla gösterir. Sonra sıra sende.",
      "Her robot bir kez yürür ve bir kez silahını kullanır (ya da 1 can onarır). Saldırdıktan sonra yürüyemez.",
      "Böceği iterek ya da çekerek saldırısını boşa çıkar: saldırı yönü böcekle birlikte kayar. Başka böceğe vurdurabilirsin!",
      "Suya, uçuruma ya da lava itilen böcek yok olur (uçanlar hariç). Bir şeye çarpan ikisi de 1 hasar alır.",
      "Çatlak kareler sonraki tur böcek doğurur. Üstünde durursan doğamaz ama 1 hasar alırsın.",
      "Görev turlarını tamamla, binaların yarısından fazlasını kaybetme. Yıldızlarla Atölye'de geliştirme al.",
      "Fare: robotu seç, mavi kareye yürüt, Q ya da silah düğmesi, turuncu kare. Sağ tık iptal. 1-2-3 robot seç, E tur bitir."
    ];
    let y = 130; for (const l of L) y = wrapTxt("• " + l, 150, y, 660, 15, "#EAF2FF", 20) + 30;
    btn(W / 2 - 70, 490, 140, 44, "Tamam", () => { help = false; }, { fs: 16 });
  }

  /* ---------- giriş ---------- */
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener("pointermove", (e) => { const p = cpos(e); mouse.x = p.x; mouse.y = p.y; hover = state === "play" && p.x > 215 && p.x < 745 ? pickTile(p.x, p.y) : null; });
  cv.addEventListener("contextmenu", (e) => { e.preventDefault(); if (state === "play") { if (mode === "aim") mode = "move"; else sel = null; } });
  cv.addEventListener("pointerdown", (e) => {
    audio(); const p = cpos(e); mouse.x = p.x; mouse.y = p.y;
    if (e.button === 2) return;
    const b = btns.slice().reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (b) { if (b.fn) b.fn(); return; }
    if (help || state !== "play" || result || S.phase !== "player") return;
    if (p.x < 215 || p.x > 745) return;
    const t = pickTile(p.x, p.y); hover = t; if (!t) return;
    const u = unitAt(t.c, t.r);
    if (sel && mode === "aim") { const tg = targets(sel).find((x) => x.c === t.c && x.r === t.r); if (tg) { if (e.pointerType !== "mouse" && !(aimTap && aimTap.c === t.c && aimTap.r === t.r)) { aimTap = t; return; } aimTap = null; doAct(sel, tg); return; } mode = "move"; }
    if (u && u.side === "r") { sel = u; mode = "move"; sfx.sel(); return; }
    if (sel && !sel.moved) { const rs = reach(sel); if (rs.has(t.c + "," + t.r)) { doMove(sel, t.c, t.r); if (!sel.acted) { mode = "aim"; } return; } }
    if (!u) { sel = null; mode = "move"; }
  });
  addEventListener("keydown", (e) => {
    if (state !== "play" || !S || S.phase !== "player" || result) { if (e.key === "Escape") help = false; return; }
    const k = e.key.toLowerCase(); const rs = S.units.filter((u) => u.side === "r");
    if (["1", "2", "3"].includes(k)) { const u = rs[+k - 1]; if (u && !u.down) { sel = u; mode = "move"; sfx.sel(); } }
    else if (k === "q" && sel && !sel.acted) { mode = mode === "aim" ? "move" : "aim"; }
    else if (k === "e") endTurn();
    else if (k === "escape") { if (mode === "aim") mode = "move"; else sel = null; }
  });
  $("mapBtn").onclick = () => { audio(); if (state === "play" && S && S.phase !== "over" && !confirm("Görevden çıkılsın mı?")) return; state = "map"; result = null; queue.length = 0; };
  $("helpBtn").onclick = () => { audio(); help = !help; };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);

  /* ---------- döngü ---------- */
  function update(dt) {
    clock += dt; shake = Math.max(0, shake - dt);
    while (queue.length && clock >= queue[0].at) { const q = queue.shift(); if (q.f()) { queue.length = 0; } }
  }
  function render() {
    btns.length = 0;
    if (state === "play" && S) drawPlay(); else if (state === "shop") drawShop(); else drawMap();
    if (help) { btns.length = 0; drawHelp(); }
  }
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  if (!sv.seen) { help = true; sv.seen = true; save(); }
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  /* ---------- test kancası ve bot ---------- */
  function evalAfter(s) {
    const c = cloneS(s), ev = []; for (const e of c.order) resolveOne(c, e, ev); emerge(c, ev);
    let v = -c.lostB * 30 - (c.genLost ? 25 : 0);
    for (const u of c.units) { if (u.side === "r") v += u.down ? -40 : u.hp * 4 + (u.shield ? 2 : 0); else if (!u.down) v -= 5 + u.hp * 2; }
    v += c.kills * 2; return v;
  }
  function botTurn() {
    for (const k of [0, 1, 2]) {
      const u = S.units.filter((x) => x.side === "r")[k]; if (!u || u.down) continue;
      let best = null, bv = -1e9;
      const poss = [[u.c, u.r], ...reach(u).values()];
      for (const [c, r] of poss) {
        const s1 = cloneS(S), u1 = s1.units[S.units.indexOf(u)]; u1.c = c; u1.r = r; fall(s1, u1, []);
        const opts = [null, "rep", ...targets(u1, s1)];
        for (const o of opts) {
          const s2 = cloneS(s1), u2 = s2.units[S.units.indexOf(u)];
          if (o === "rep") { if (u2.hp >= u2.max) continue; u2.hp++; } else if (o) act(s2, u2, o, []);
          const v = evalAfter(s2) + Math.random() * .1;
          if (v > bv) { bv = v; best = { c, r, o }; }
        }
      }
      if (best) { u.c = best.c; u.r = best.r; u.moved = true; fall(S, u, []); if (best.o === "rep") doRepair(u); else if (best.o) { const ev = []; act(S, u, best.o, ev); u.acted = true; } }
      if (lostNow(S)) return;
    }
  }
  window.__kr = {
    get S() { return S; }, get state() { return state; }, sv: () => sv, startMission, endTurn, botTurn, reach, targets,
    step(dt, n) { for (let i = 0; i < (n || 1); i++) update(dt || 1 / 60); render(); },
    setFast(v) { fast = v; },
    sim(mi, ups) {
      const old = sv.ups; if (ups) sv.ups = ups; fast = true; startMission(mi);
      let guard = 0; while (S.phase !== "over" && guard++ < 20) { botTurn(); if (S.phase === "over") break; if (lostNow(S)) { finish(false); break; } endTurn(); }
      fast = false; sv.ups = old; const r = { win: result && result.win, stars: result ? result.stars : 0, lostB: S.lostB, startB: S.startB, kills: S.kills, robotLost: S.robotLost }; result = null; state = "map"; return r;
    },
    clearResult() { result = null; }
  };
})();
