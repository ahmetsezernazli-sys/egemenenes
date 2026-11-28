/* Gölge Ormanı — Enes için hayatta kalma aksiyonu */
(function () {
  "use strict";
  const W = 960, H = 600, TAU = Math.PI * 2, OL = "#0E0A1A", RUN = 600;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"); let ctx = cv.getContext("2d");
  const SAVE = "golge-ormani";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

  /* ---------- tanımlar ---------- */
  const WEAP = {
    ok: { n: "Işık Oku", d: ["En yakın düşmana ok atar.", "+1 ok", "+5 hasar", "+1 ok, +1 delme", "Daha hızlı, +1 ok"], col: "#FFE08A" },
    halka: { n: "Ateş Halkası", d: ["Etrafında dönen ateş topları.", "+1 top", "+6 hasar", "Daha geniş, +1 top", "Daha hızlı, +8 hasar"], col: "#FF8A3D" },
    yildirim: { n: "Yıldırım", d: ["Rastgele düşmanlara yıldırım düşer.", "+1 yıldırım", "+10 hasar", "Daha sık", "+2 yıldırım, geniş patlama"], col: "#9FE3FA" },
    buz: { n: "Buz Dalgası", d: ["Etrafa yayılan buz halkası, yavaşlatır.", "+6 hasar", "Daha geniş", "Daha sık", "+10 hasar, uzun yavaşlatma"], col: "#BFEFFF" },
    bumerang: { n: "Bumerang", d: ["Gidip geri gelir, her şeyi deler.", "+1 bumerang", "+8 hasar", "Daha uzağa", "+1 bumerang, +8 hasar"], col: "#7AE06A" },
    aura: { n: "Kalkan Aurası", d: ["Yakındaki düşmanları sürekli yakar.", "Daha geniş", "+3 hasar", "Daha geniş", "+4 hasar, düşmanları iter"], col: "#E8C8FF" },
    su: { n: "Kutsal Su", d: ["Yere yakıcı su birikintileri düşer.", "+1 birikinti", "+4 hasar", "Daha uzun sürer", "+1 birikinti, daha geniş"], col: "#7AB8FF" }
  };
  const PASS = {
    hiz: { n: "Hız Botları", d: "+%10 hareket hızı", col: "#7AE06A" }, guc: { n: "Güç Taşı", d: "+%15 hasar", col: "#FF6A4A" }, kum: { n: "Kum Saati", d: "Silahlar %8 daha sık", col: "#FFD23F" },
    miknatis: { n: "Mıknatıs", d: "+%40 toplama alanı", col: "#C8C8D8" }, kalp: { n: "Yürek", d: "+20 can, yavaş iyileşme", col: "#FF5A7A" }, zirh: { n: "Zırh", d: "Gelen hasar -1", col: "#9AA0B8" },
    sans: { n: "Şans Yoncası", d: "+%25 altın", col: "#5AD07A" }, buyutec: { n: "Büyüteç", d: "+%12 silah alanı", col: "#B98CFF" }
  };
  const HEROES = {
    avci: { n: "Avcı", d: "Hızlı ve çevik. Işık Oku ile başlar.", w: "ok", hp: 100, sp: 175, cost: 0, col: "#3FB34D" },
    buyucu: { n: "Büyücü", d: "Silahları %10 sık. Yıldırım ile başlar.", w: "yildirim", hp: 95, sp: 160, cost: 250, col: "#7A5AD0" },
    sovalye: { n: "Şövalye", d: "Çok dayanıklı, zırhlı. Ateş Halkası ile başlar.", w: "halka", hp: 140, sp: 150, cost: 400, col: "#C8402A" }
  };
  const META = [
    { k: "can", n: "Can", d: "+10 maks. can", max: 5, base: 60 }, { k: "guc", n: "Güç", d: "+%6 hasar", max: 5, base: 80 }, { k: "hiz", n: "Hız", d: "+%4 hız", max: 5, base: 60 },
    { k: "xp", n: "Tecrübe", d: "+%8 tecrübe", max: 5, base: 70 }, { k: "altin", n: "Açgözlülük", d: "+%10 altın", max: 5, base: 50 }, { k: "dirilis", n: "Diriliş", d: "Ölünce bir kez dirilirsin", max: 1, base: 500 }
  ];
  const EN = {
    yarasa: { hp: 7, sp: 105, dmg: 5, r: 13, xp: 1, col: "#5A4A8A" }, balcik: { hp: 18, sp: 52, dmg: 8, r: 17, xp: 2, col: "#4A6A5A" },
    hayalet: { hp: 14, sp: 78, dmg: 7, r: 15, xp: 2, col: "#8A9AC8" }, orumcek: { hp: 28, sp: 72, dmg: 10, r: 16, xp: 3, col: "#3A2A3A" },
    kurt: { hp: 48, sp: 118, dmg: 12, r: 19, xp: 5, col: "#4A4A5A" }, iskelet: { hp: 36, sp: 48, dmg: 9, r: 16, xp: 4, col: "#D8D0C0", ranged: 1 },
    ayi: { hp: 900, sp: 70, dmg: 20, r: 46, xp: 60, col: "#3A2A2A", boss: 1, n: "Gölge Ayı" }, kurtkral: { hp: 2600, sp: 90, dmg: 24, r: 44, xp: 120, col: "#2A2A40", boss: 1, n: "Kurt Kral" }, agac: { hp: 6000, sp: 30, dmg: 28, r: 62, xp: 300, col: "#2A1A2A", boss: 1, n: "Gölge Ağacı" }
  };
  const WAVES = [ // dakika -> tür ağırlıkları
    { yarasa: 6, balcik: 3 }, { yarasa: 5, balcik: 4, hayalet: 2 }, { yarasa: 4, balcik: 3, hayalet: 3, orumcek: 2 }, { yarasa: 3, hayalet: 3, orumcek: 3, balcik: 2 },
    { yarasa: 3, orumcek: 3, kurt: 3, hayalet: 2 }, { kurt: 4, orumcek: 3, iskelet: 2, yarasa: 3 }, { kurt: 4, iskelet: 3, hayalet: 3, balcik: 2 }, { kurt: 5, iskelet: 3, orumcek: 3, yarasa: 3 },
    { kurt: 5, iskelet: 4, hayalet: 3, orumcek: 3 }, { kurt: 6, iskelet: 4, orumcek: 4, yarasa: 4 }
  ];

  /* ---------- kayıt ---------- */
  let SV = { gold: 0, meta: {}, heroes: { avci: 1 }, hero: "avci", best: 0, wins: 0, runs: 0 };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.meta) SV = Object.assign(SV, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(SV)); } catch (e) {} };
  const mlv = (k) => SV.meta[k] || 0;

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .4; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 70);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 10) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast || sN++ > 10) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    shoot() { tone(900, .06, "square", .015, 0, 1300); }, hit() { noise(.05, .04, 2000, 2); }, die() { tone(300, .1, "triangle", .03, 0, 120); }, gem() { tone(1200 + rnd(0, 300), .05, "sine", .03); },
    hurt() { tone(160, .2, "sawtooth", .07, 0, 90); noise(.15, .08, 500); }, level() { const t = now(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .16, "triangle", .08, t + i * .06)); }, pick() { tone(880, .08, "square", .04); tone(1320, .12, "square", .04, now() + .06); },
    zap() { noise(.15, .08, 3500, 1); tone(1600, .1, "square", .03, 0, 400); }, freeze() { tone(1800, .3, "sine", .04, 0, 900); noise(.3, .04, 6000, 2); }, boss() { tone(70, 1.4, "sawtooth", .09, 0, 40); noise(1.2, .1, 150, .5); },
    coin() { tone(1568, .06, "square", .03); tone(2093, .08, "square", .03, now() + .05); }, chest() { const t = now(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .14, "triangle", .08, t + i * .07)); },
    win() { const t = now(); [[523, 0], [659, .15], [784, .3], [1047, .48], [1319, .66]].forEach(([f, d]) => { tone(f, .4, "triangle", .1, t + d); tone(f / 2, .4, "sine", .05, t + d); }); }, lose() { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, .35, "triangle", .09, t + i * .2)); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 128, lead: [69, 0, 72, 0, 76, 0, 74, 72, 69, 0, 67, 0, 69, 0, 0, 0, 65, 0, 69, 0, 72, 0, 71, 69, 68, 0, 71, 0, 76, 0, 0, 0], bass: [45, 45, 57, 45, 45, 45, 57, 45, 43, 43, 55, 43, 43, 43, 55, 43, 41, 41, 53, 41, 41, 41, 53, 41, 40, 40, 52, 40, 40, 40, 52, 44] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || !G || G.paused || G.over || G.choose) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.4, "square", .012, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d * .9, "triangle", .05, mNext, 0, mus); if (i % 4 === 0) noise(.05, .025, 110, .5); mStep++; mNext += d; } }, 90);

  /* ---------- sprite'lar ---------- */
  const SPR = {};
  function mkSprite(kind, frame, white) {
    const d = EN[kind], R = d.r, sz = Math.ceil(R * 3.2), c = document.createElement("canvas"); c.width = sz; c.height = sz; const x = c.getContext("2d"); x.translate(sz / 2, sz / 2); x.lineWidth = 2.5; x.strokeStyle = OL; x.lineJoin = "round";
    const body = white ? "#fff" : d.col, f = frame ? 1 : -1;
    const eyes = (ex, ey, sp, r, col) => { for (const sd of [-1, 1]) { x.fillStyle = col || "#FFE14A"; x.beginPath(); x.arc(ex + sd * sp, ey, r, 0, TAU); x.fill(); } };
    x.fillStyle = "rgba(0,0,0,.3)"; x.beginPath(); x.ellipse(0, R * .9, R * .9, R * .3, 0, 0, TAU); x.fill();
    if (kind === "yarasa") { x.fillStyle = body; for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(sd * 4, -2); x.lineTo(sd * R * 1.5, -R * .6 * f); x.lineTo(sd * R * 1.2, R * .2); x.lineTo(sd * R * .6, 0); x.closePath(); x.fill(); x.stroke(); } x.beginPath(); x.arc(0, 0, R * .6, 0, TAU); x.fill(); x.stroke(); eyes(0, -2, 4, 2.2, "#FF5A5A"); }
    else if (kind === "balcik") { x.fillStyle = body; x.beginPath(); x.moveTo(-R, R * .7); x.quadraticCurveTo(-R * 1.05, -R * (.9 + .1 * f), 0, -R); x.quadraticCurveTo(R * 1.05, -R * (.9 - .1 * f), R, R * .7); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "rgba(255,255,255,.25)"; x.beginPath(); x.ellipse(-R * .4, -R * .4, R * .25, R * .15, -.5, 0, TAU); x.fill(); eyes(0, -R * .1, R * .35, 3, "#B8FF6A"); }
    else if (kind === "hayalet") { x.globalAlpha = white ? 1 : .85; x.fillStyle = body; x.beginPath(); x.moveTo(-R, R); x.quadraticCurveTo(-R * 1.1, -R * 1.2, 0, -R * 1.1); x.quadraticCurveTo(R * 1.1, -R * 1.2, R, R); for (let k = 0; k < 4; k++) x.quadraticCurveTo(R - (k + .5) * R / 2, R * (1.3 + .2 * f * (k % 2 ? 1 : -1)), R - (k + 1) * R / 2, R); x.closePath(); x.fill(); x.stroke(); x.globalAlpha = 1; x.fillStyle = OL; x.beginPath(); x.ellipse(-5, -R * .3, 3, 5, 0, 0, TAU); x.ellipse(5, -R * .3, 3, 5, 0, 0, TAU); x.fill(); }
    else if (kind === "orumcek") { x.strokeStyle = OL; x.lineWidth = 3; for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) { const a = (k - 1.5) * .45 + (k % 2 ? .15 : -.15) * f; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(sd * R * 1.1, Math.sin(a) * R - R * .6, sd * R * 1.5, Math.sin(a) * R * 1.2 + R * .3); x.stroke(); } x.lineWidth = 2.5; x.fillStyle = body; x.beginPath(); x.ellipse(0, 2, R * .85, R * .7, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#8A2A6A"; x.beginPath(); x.ellipse(0, -2, R * .4, R * .25, 0, 0, TAU); x.fill(); eyes(0, R * .25, 4, 2.2, "#FF3A5A"); }
    else if (kind === "kurt") { x.fillStyle = body; x.beginPath(); x.ellipse(0, 2, R * 1.1, R * .7, 0, 0, TAU); x.fill(); x.stroke(); for (const sd of [-1, 1]) { x.fillStyle = shade(body, .8); x.fillRect(sd * R * .6 - 3, R * .4 + (sd * f > 0 ? 2 : -2), 6, R * .5); } x.fillStyle = body; x.beginPath(); x.arc(R * .8, -R * .3, R * .55, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(R * .5, -R * .7); x.lineTo(R * .6, -R * 1.2); x.lineTo(R * .85, -R * .75); x.fill(); x.stroke(); x.beginPath(); x.moveTo(R * 1.2, -R * .2); x.lineTo(R * 1.6, -R * .1); x.lineTo(R * 1.2, 0); x.fill(); x.stroke(); eyes(R * .9, -R * .4, 0, 2.6, "#FFE14A"); }
    else if (kind === "iskelet") { x.fillStyle = body; x.beginPath(); x.arc(0, -R * .5, R * .55, 0, TAU); x.fill(); x.stroke(); x.fillRect(-R * .35, -R * .05, R * .7, R * .9); x.strokeRect(-R * .35, -R * .05, R * .7, R * .9); x.strokeStyle = "rgba(0,0,0,.4)"; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(-R * .3, R * .15 + k * 6); x.lineTo(R * .3, R * .15 + k * 6); x.stroke(); } x.fillStyle = OL; x.beginPath(); x.arc(-4, -R * .55, 3, 0, TAU); x.arc(4, -R * .55, 3, 0, TAU); x.fill(); x.strokeStyle = "#8A5A2E"; x.lineWidth = 3; x.beginPath(); x.arc(R * .7, 0, R * .7, -1.2, 1.2); x.stroke(); }
    return c;
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const r = clamp(Math.round((n >> 16) * k), 0, 255), g = clamp(Math.round(((n >> 8) & 255) * k), 0, 255), b = clamp(Math.round((n & 255) * k), 0, 255); return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
  for (const k of ["yarasa", "balcik", "hayalet", "orumcek", "kurt", "iskelet"]) SPR[k] = [mkSprite(k, 0), mkSprite(k, 1), mkSprite(k, 0, true)];

  /* ---------- oyun durumu ---------- */
  let G = null;
  function newRun() {
    const He = HEROES[SV.hero];
    G = { t: 0, over: false, paused: false, choose: null, kills: 0, gold: 0, level: 1, xp: 0, xpNext: 6, revive: mlv("dirilis") ? 1 : 0,
      p: { x: 0, y: 0, vx: 0, vy: 0, hp: He.hp + mlv("can") * 10, maxHp: He.hp + mlv("can") * 10, sp: He.sp * (1 + mlv("hiz") * .04), inv: 0, face: 1, walk: 0 },
      weapons: {}, passives: {}, enemies: [], bullets: [], ebullets: [], gems: [], orbs: [], puddles: [], fx: [], floats: [], boomers: [], strikes: [], spawnAcc: 0, bossDone: {}, boss: null, chestQ: 0, banner: null, rings: [] };
    addWeapon(He.w); $("title").hidden = true; $("panel").hidden = true; sfx.level();
    SV.runs++; save();
  }
  const dmgMul = () => (1 + (G.passives.guc || 0) * .15) * (1 + mlv("guc") * .06);
  const cdMul = () => Math.pow(.92, G.passives.kum || 0) * (SV.hero === "buyucu" ? .9 : 1);
  const areaMul = () => 1 + (G.passives.buyutec || 0) * .12;
  function addWeapon(k) { G.weapons[k] = (G.weapons[k] || 0) + 1; if (!G.cd) G.cd = {}; if (G.cd[k] == null) G.cd[k] = .5; }

  /* ---------- düşmanlar ---------- */
  function spawnEnemy(kind, elite, at) {
    const d = EN[kind], mul = 1 + G.t / 60 * .42, a = rnd(0, TAU), dd = rnd(560, 700);
    const x = at ? at.x : G.p.x + Math.cos(a) * dd, y = at ? at.y : G.p.y + Math.sin(a) * dd * .75;
    const hp = d.boss ? d.hp : d.hp * mul * (elite ? 5 : 1);
    const e = { kind, x, y, hp, max: hp, sp: d.sp * (elite ? .9 : 1) * (d.boss ? 1 : 1 + G.t / 600 * .15), dmg: d.dmg * (1 + G.t / 600 * .6) * (elite ? 1.4 : 1), r: d.r * (elite ? 1.5 : 1), xp: d.xp * (elite ? 6 : 1), elite: !!elite, boss: !!d.boss, slow: 0, hitT: 0, kb: { x: 0, y: 0 }, ph: rnd(0, 6), cd: rnd(1, 3), hits: {} };
    G.enemies.push(e); return e;
  }
  function director(dt) {
    const m = Math.min(9, Math.floor(G.t / 60)), target = Math.min(280, 22 + G.t / 60 * 24), alive = G.enemies.length;
    G.spawnAcc += dt * (1.2 + G.t / 60 * .9) * (alive < target ? 1 : .15);
    const wv = WAVES[m], keys = Object.keys(wv), tot = keys.reduce((a, k) => a + wv[k], 0);
    while (G.spawnAcc >= 1) { G.spawnAcc -= 1; let r = Math.random() * tot, kind = keys[0]; for (const k of keys) { r -= wv[k]; if (r <= 0) { kind = k; break; } } spawnEnemy(kind, Math.random() < .008 + G.t / 600 * .01); }
    // kuşatma dalgaları
    if (Math.floor(G.t / 75) > (G.lastRing || 0) && G.t > 60) { G.lastRing = Math.floor(G.t / 75); const n = 26 + m * 4, kind = pick(keys); for (let i = 0; i < n; i++) { const a = i / n * TAU; spawnEnemy(kind, false, { x: G.p.x + Math.cos(a) * 520, y: G.p.y + Math.sin(a) * 390 }); } banner("Kuşatıldın!"); }
    for (const [bt, kind] of [[180, "ayi"], [360, "kurtkral"], [540, "agac"]]) if (G.t >= bt && !G.bossDone[kind]) { G.bossDone[kind] = 1; const b = spawnEnemy(kind); G.boss = b; b.phase = 0; sfx.boss(); banner(EN[kind].n + " geliyor!"); G.shake = .8; }
  }
  // ızgara
  let grid = new Map(); const CELL = 64;
  function buildGrid() { grid.clear(); for (const e of G.enemies) { const k = ((e.x / CELL) | 0) + "," + ((e.y / CELL) | 0); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(e); } }
  function near(x, y, r, fn) { const c0 = Math.floor((x - r) / CELL), c1 = Math.floor((x + r) / CELL), r0 = Math.floor((y - r) / CELL), r1 = Math.floor((y + r) / CELL); for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) { const a = grid.get(cx + "," + cy); if (a) for (const e of a) if (!e.dead) fn(e); } }
  function nearest(x, y, maxD, skip) { let best = null, bd = maxD * maxD; for (const e of G.enemies) { if (e.dead || (skip && skip.has(e))) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; best = e; } } return best; }
  function hurtEnemy(e, d, kx, ky) {
    if (e.dead) return; d = Math.round(d); e.hp -= d; e.hitT = .1; if (kx && !e.boss) { e.kb.x += kx; e.kb.y += ky; }
    if (G.floats.length < 60) G.floats.push({ x: e.x + rnd(-6, 6), y: e.y - e.r, s: String(d), col: d >= 40 ? "#FFB020" : "#fff", t: 0 });
    if (Math.random() < .3) sfx.hit();
    if (e.hp <= 0) { e.dead = true; G.kills++; if (Math.random() < .5) sfx.die(); burst(e.x, e.y, e.boss ? 40 : 6, e.boss ? ["#B98CFF", "#fff", "#FFE08A"] : ["#5A4A8A", "#8A7AC8", "#2A2A3A"]);
      const v = e.xp; G.gems.push({ x: e.x, y: e.y, v, t: 0 });
      const gm = (1 + (G.passives.sans || 0) * .25) * (1 + mlv("altin") * .1);
      if (e.elite || e.boss) { G.gems.push({ x: e.x + 20, y: e.y, coin: Math.round((e.boss ? 60 : 8) * gm), t: 0 }); G.gems.push({ x: e.x - 20, y: e.y, chest: 1, t: 0 }); }
      else if (Math.random() < .03) G.gems.push({ x: e.x, y: e.y + 10, coin: Math.max(1, Math.round(gm)), t: 0 });
      if (Math.random() < .006) G.gems.push({ x: e.x, y: e.y - 10, heart: 1, t: 0 });
      if (e.boss) { G.boss = null; banner(EN[e.kind].n + " yenildi!"); G.shake = .6; }
      if (e.kind === "balcik" && e.elite) for (let k = 0; k < 3; k++) spawnEnemy("balcik", false, { x: e.x + rnd(-20, 20), y: e.y + rnd(-20, 20) }); }
  }
  function updEnemies(dt) {
    const p = G.p;
    for (const e of G.enemies) {
      if (e.dead) continue; e.hitT = Math.max(0, e.hitT - dt); e.slow = Math.max(0, e.slow - dt); e.ph += dt * 8; e.cd -= dt;
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1; let sp = e.sp * (e.slow > 0 ? .5 : 1), mx = dx / d, my = dy / d;
      if (e.kind === "iskelet" || (e.kind === "iskelet")) { if (d < 240) { mx = -mx; my = -my; } if (e.cd <= 0 && d < 420) { e.cd = 2.6; const a = Math.atan2(dy, dx); G.ebullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 3, dmg: e.dmg * .8, r: 7 }); } }
      if (e.kind === "orumcek" && d < 200 && e.cd <= 0) { e.cd = 3; e.dash = .5; } if (e.dash > 0) { e.dash -= dt; sp *= 2.6; }
      if (e.kind === "hayalet") { const s = Math.sin(e.ph * .3) * .6; const ox = -my * s, oy = mx * s; mx += ox; my += oy; }
      if (e.kind === "yarasa") { mx += Math.sin(e.ph) * .5; my += Math.cos(e.ph * 1.3) * .5; }
      if (e.boss) bossAI(e, dt, d, dx, dy);
      e.x += (mx * sp + e.kb.x) * dt; e.y += (my * sp + e.kb.y) * dt; e.kb.x *= Math.pow(.02, dt); e.kb.y *= Math.pow(.02, dt);
      if (d < e.r + 14 && p.inv <= 0) hurtPlayer(e.dmg);
      if (d > 1300 && !e.boss) e.dead = true; // geride kalanlar
    }
    // ayrışma
    for (const e of G.enemies) { if (e.dead) continue; let n = 0; near(e.x, e.y, e.r * 2, (o) => { if (o === e || n > 4) return; const dx = e.x - o.x, dy = e.y - o.y, d2 = dx * dx + dy * dy, rr = e.r + o.r; if (d2 < rr * rr && d2 > .01) { const d = Math.sqrt(d2), push = (rr - d) * .5 * (o.boss ? 1 : .5); e.x += dx / d * push; e.y += dy / d * push; n++; } }); }
    G.enemies = G.enemies.filter((e) => !e.dead);
  }
  function bossAI(b, dt, d, dx, dy) {
    b.cd -= 0; b.timer = (b.timer || 0) + dt;
    if (b.kind === "ayi") { if (!b.charge && b.timer > 4) { b.charge = 1.7; b.timer = 0; b.cdir = Math.atan2(dy, dx); floatCenter("Ayı saldırıyor!"); } if (b.charge > 0) { b.charge -= dt; if (b.charge < .8) { b.x += Math.cos(b.cdir) * 420 * dt; b.y += Math.sin(b.cdir) * 420 * dt; } if (b.charge <= 0) b.charge = 0; } }
    if (b.kind === "kurtkral") { if (b.timer > 5) { b.timer = 0; for (let k = 0; k < 6; k++) spawnEnemy("kurt", false, { x: b.x + rnd(-60, 60), y: b.y + rnd(-60, 60) }); G.banner = { s: "Kurtlar çağrıldı!", t: 1.5 }; } }
    if (b.kind === "agac") { if (b.timer > 3.2) { b.timer = 0; const n = 16, off = rnd(0, 1); for (let k = 0; k < n; k++) { const a = (k + off) / n * TAU; G.ebullets.push({ x: b.x, y: b.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, life: 5, dmg: 14, r: 10, root: 1 }); } for (let k = 0; k < 4; k++) spawnEnemy(pick(["hayalet", "yarasa"]), false, { x: b.x + rnd(-80, 80), y: b.y + rnd(-80, 80) }); } }
  }
  function hurtPlayer(d) { const p = G.p; d = Math.max(1, d - (G.passives.zirh || 0) - (SV.hero === "sovalye" ? 2 : 0)); p.hp -= d; p.inv = .45; sfx.hurt(); G.shake = .25; G.flash = .25;
    if (p.hp <= 0) { if (G.revive) { G.revive = 0; p.hp = p.maxHp * .5; p.inv = 2; banner("Diriliş!"); for (const e of G.enemies) { if (!e.boss && Math.hypot(e.x - p.x, e.y - p.y) < 300) e.dead = true; } } else endRun(false); } }

  /* ---------- silahlar ---------- */
  function updWeapons(dt) {
    const p = G.p, dm = dmgMul(), cm = cdMul(), am = areaMul();
    for (const k in G.weapons) {
      const lv = G.weapons[k]; G.cd[k] -= dt;
      if (k === "ok" && G.cd[k] <= 0) { G.cd[k] = .72 * cm * (lv >= 5 ? .75 : 1); const n = 1 + (lv >= 2) + (lv >= 4) + (lv >= 5); const used = new Set(); for (let i = 0; i < n; i++) { const t = nearest(p.x, p.y, 520, used); let a; if (t) { used.add(t); a = Math.atan2(t.y - p.y, t.x - p.x); } else a = Math.atan2(p.vy || 0, p.vx || p.face) + rnd(-.2, .2); G.bullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, life: 1.1, dmg: (13 + (lv >= 3) * 6) * dm, pierce: 1 + (lv >= 4), hit: new Set(), kind: "ok" }); } sfx.shoot(); }
      if (k === "halka") { const n = 2 + (lv >= 2) + (lv >= 4), R = (72 + (lv >= 4) * 20) * am, spd = 3 + (lv >= 5) * 1.5; G.halkaA = (G.halkaA || 0) + spd * dt; G.orbs = []; for (let i = 0; i < n; i++) { const a = G.halkaA + i / n * TAU; G.orbs.push({ x: p.x + Math.cos(a) * R, y: p.y + Math.sin(a) * R }); }
        const dmg = (9 + (lv >= 3) * 7 + (lv >= 5) * 8) * dm; for (const o of G.orbs) near(o.x, o.y, 30, (e) => { if (Math.hypot(e.x - o.x, e.y - o.y) < e.r + 14 && (e.hits.halka || 0) < G.t) { e.hits.halka = G.t + .45; hurtEnemy(e, dmg, (e.x - p.x) * .8, (e.y - p.y) * .8); } }); }
      if (k === "yildirim" && G.cd[k] <= 0) { G.cd[k] = 1.6 * cm * (lv >= 4 ? .75 : 1); const n = 1 + (lv >= 2) + (lv >= 5) * 2, r = (44 + (lv >= 5) * 30) * am; const vis = G.enemies.filter((e) => Math.abs(e.x - p.x) < W / 2 && Math.abs(e.y - p.y) < H / 2); for (let i = 0; i < n && vis.length; i++) { const t = vis.splice(Math.floor(Math.random() * vis.length), 1)[0]; G.strikes.push({ x: t.x, y: t.y, t: .3 }); near(t.x, t.y, r + 30, (e) => { if (Math.hypot(e.x - t.x, e.y - t.y) < r + e.r) hurtEnemy(e, (22 + (lv >= 3) * 12) * dm); }); } if (n) sfx.zap(); }
      if (k === "buz" && G.cd[k] <= 0) { G.cd[k] = 2.4 * cm * (lv >= 4 ? .75 : 1); const R = (140 + (lv >= 3) * 50) * am, dmg = (14 + (lv >= 2) * 6 + (lv >= 5) * 10) * dm; G.rings.push({ x: p.x, y: p.y, R, t: 0 }); near(p.x, p.y, R + 20, (e) => { if (Math.hypot(e.x - p.x, e.y - p.y) < R + e.r) { hurtEnemy(e, dmg, (e.x - p.x) * 1.5, (e.y - p.y) * 1.5); e.slow = lv >= 5 ? 3 : 1.6; } }); sfx.freeze(); }
      if (k === "bumerang" && G.cd[k] <= 0) { G.cd[k] = 1.5 * cm; const n = 1 + (lv >= 2) + (lv >= 5); for (let i = 0; i < n; i++) { const t = nearest(p.x, p.y, 500); const a = (t ? Math.atan2(t.y - p.y, t.x - p.x) : rnd(0, TAU)) + (i - (n - 1) / 2) * .5; G.boomers.push({ x: p.x, y: p.y, a, d: 0, max: (230 + (lv >= 4) * 90) * am, back: false, dmg: (15 + (lv >= 3) * 8 + (lv >= 5) * 8) * dm, rot: 0, hit: new Map() }); } sfx.shoot(); }
      if (k === "aura") { const R = (62 + (lv >= 2) * 18 + (lv >= 4) * 18) * am, dmg = (5 + (lv >= 3) * 3 + (lv >= 5) * 4) * dm; G.auraR = R; near(p.x, p.y, R + 20, (e) => { if (Math.hypot(e.x - p.x, e.y - p.y) < R + e.r && (e.hits.aura || 0) < G.t) { e.hits.aura = G.t + .4; hurtEnemy(e, dmg, lv >= 5 ? (e.x - p.x) * 2 : 0, lv >= 5 ? (e.y - p.y) * 2 : 0); } }); }
      if (k === "su" && G.cd[k] <= 0) { G.cd[k] = 2.6 * cm; const n = 1 + (lv >= 2) + (lv >= 5); for (let i = 0; i < n; i++) { const t = nearest(p.x + rnd(-150, 150), p.y + rnd(-120, 120), 400) || { x: p.x + rnd(-120, 120), y: p.y + rnd(-120, 120) }; G.puddles.push({ x: t.x, y: t.y, R: (52 + (lv >= 5) * 20) * am, t: 0, life: 3 + (lv >= 4) * 1.5, dmg: (6 + (lv >= 3) * 4) * dm }); } }
    }
    // mermiler
    for (const b of G.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; near(b.x, b.y, 30, (e) => { if (b.life <= 0 || b.hit.has(e)) return; if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 6) { b.hit.add(e); hurtEnemy(e, b.dmg, b.vx * .2, b.vy * .2); if (b.hit.size >= b.pierce) b.life = 0; } }); }
    G.bullets = G.bullets.filter((b) => b.life > 0);
    for (const m of G.boomers) { m.rot += dt * 18; const sp = 480; if (!m.back) { m.d += sp * dt; m.x += Math.cos(m.a) * sp * dt; m.y += Math.sin(m.a) * sp * dt; if (m.d >= m.max) m.back = true; } else { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy); if (d < 20) m.done = true; m.x += dx / d * sp * 1.1 * dt; m.y += dy / d * sp * 1.1 * dt; } near(m.x, m.y, 40, (e) => { if (Math.hypot(e.x - m.x, e.y - m.y) < e.r + 14 && (m.hit.get(e) || -1) < G.t) { m.hit.set(e, G.t + .3); hurtEnemy(e, m.dmg, Math.cos(m.a) * 60, Math.sin(m.a) * 60); } }); }
    G.boomers = G.boomers.filter((m) => !m.done);
    for (const q of G.puddles) { q.t += dt; if (Math.floor(q.t / .3) !== Math.floor((q.t - dt) / .3)) near(q.x, q.y, q.R + 20, (e) => { if (Math.hypot(e.x - q.x, e.y - q.y) < q.R + e.r * .5) hurtEnemy(e, q.dmg); }); }
    G.puddles = G.puddles.filter((q) => q.t < q.life);
    for (const s of G.strikes) s.t -= dt; G.strikes = G.strikes.filter((s) => s.t > 0);
    for (const r of G.rings) r.t += dt; G.rings = G.rings.filter((r) => r.t < .45);
    for (const b of G.ebullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + 12 && p.inv <= 0) { hurtPlayer(b.dmg); b.life = 0; } }
    G.ebullets = G.ebullets.filter((b) => b.life > 0);
  }

  /* ---------- toplama, seviye ---------- */
  function updGems(dt) {
    const p = G.p, mag = 100 * (1 + (G.passives.miknatis || 0) * .4);
    for (const g of G.gems) { g.t += dt; const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy); if (d < mag || g.pull) { g.pull = true; const s = 420 + g.t * 60; g.x += dx / d * s * dt; g.y += dy / d * s * dt; } if (d < 18) { g.done = true;
        if (g.coin) { G.gold += g.coin; sfx.coin(); } else if (g.chest) { G.chestQ++; sfx.chest(); } else if (g.heart) { p.hp = Math.min(p.maxHp, p.hp + 30); sfx.pick(); }
        else { G.xp += g.v * (1 + mlv("xp") * .08); if (Math.random() < .4) sfx.gem(); } } }
    G.gems = G.gems.filter((g) => !g.done);
    if (G.gems.length > 400) { const extra = G.gems.splice(0, G.gems.length - 400); const v = extra.reduce((a, g) => a + (g.v || 0), 0); G.gems.push({ x: extra[0].x, y: extra[0].y, v, t: 0, big: 1 }); }
    if (!G.choose) { if (G.chestQ > 0) { G.chestQ--; openChoice(true); } else if (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = Math.round(5 + G.level * 3.5 + Math.pow(G.level, 1.35)); openChoice(false); } }
  }
  function options() {
    const out = [], wN = Object.keys(G.weapons).length, pN = Object.keys(G.passives).length;
    for (const k in WEAP) { const lv = G.weapons[k] || 0; if (lv >= 5) continue; if (!lv && wN >= 5) continue; out.push({ t: "w", k, lv }); }
    for (const k in PASS) { const lv = G.passives[k] || 0; if (lv >= 5) continue; if (!lv && pN >= 4) continue; out.push({ t: "p", k, lv }); }
    return out;
  }
  function openChoice(chest) {
    let opts = options(); const owned = opts.filter((o) => o.lv > 0);
    const res = []; while (res.length < 3 && opts.length) { const pool = Math.random() < .55 && owned.some((o) => !res.includes(o)) ? owned.filter((o) => !res.includes(o)) : opts.filter((o) => !res.includes(o)); if (!pool.length) break; const o = pick(pool); res.push(o); opts = opts.filter((x) => x !== o); }
    if (!res.length) res.push({ t: "heal" }, { t: "gold" });
    if (chest) { const o = res[0]; apply(o); banner("Sandık: " + optName(o)); return; }
    G.choose = { opts: res, t: 0 }; sfx.level();
  }
  function optName(o) { return o.t === "w" ? WEAP[o.k].n : o.t === "p" ? PASS[o.k].n : o.t === "heal" ? "Can +40" : "+25 altın"; }
  function apply(o) { if (o.t === "w") addWeapon(o.k); else if (o.t === "p") { G.passives[o.k] = (G.passives[o.k] || 0) + 1; if (o.k === "kalp") { G.p.maxHp += 20; G.p.hp += 20; } } else if (o.t === "heal") G.p.hp = Math.min(G.p.maxHp, G.p.hp + 40); else G.gold += 25; }
  function choose(i) { if (!G.choose) return; const o = G.choose.opts[i]; if (!o) return; apply(o); G.choose = null; sfx.pick(); }

  /* ---------- ana güncelleme ---------- */
  let keys = {}, joy = null;
  function update(dt) {
    if (!G || G.over || G.paused || G.choose) return;
    G.t += dt; const p = G.p; p.inv = Math.max(0, p.inv - dt); G.shake = Math.max(0, (G.shake || 0) - dt); G.flash = Math.max(0, (G.flash || 0) - dt);
    if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
    let mx = 0, my = 0; if (G.bot) { const v = G.bot(); mx = v.x; my = v.y; } else { if (keys.KeyA || keys.ArrowLeft) mx--; if (keys.KeyD || keys.ArrowRight) mx++; if (keys.KeyW || keys.ArrowUp) my--; if (keys.KeyS || keys.ArrowDown) my++; if (joy && joy.active) { mx += joy.dx; my += joy.dy; } }
    const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; } const sp = p.sp * (1 + (G.passives.hiz || 0) * .1); p.vx = mx * sp; p.vy = my * sp; p.x += p.vx * dt; p.y += p.vy * dt; if (Math.abs(mx) > .1) p.face = Math.sign(mx); p.walk += m > .1 ? dt * 10 : 0;
    if (G.passives.kalp) p.hp = Math.min(p.maxHp, p.hp + G.passives.kalp * .4 * dt);
    if (G.t < RUN) director(dt);
    buildGrid(); updWeapons(dt); updEnemies(dt); updGems(dt);
    for (const f of G.fx) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .95; f.vy *= .95; } G.fx = G.fx.filter((f) => f.life > 0); if (G.fx.length > 500) G.fx.splice(0, G.fx.length - 500);
    for (const f of G.floats) f.t += dt; G.floats = G.floats.filter((f) => f.t < .6);
    if (G.t >= RUN && !G.over) endRun(true);
  }
  function burst(x, y, n, cols) { if (fast) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(40, 200); G.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.25, .6), c: pick(cols), s: rnd(2, 5) }); } }
  function banner(s) { G.banner = { s, t: 2.2 }; }
  function floatCenter(s) { G.banner = { s, t: 1.2 }; }
  function endRun(win) {
    G.over = true; const surv = Math.min(RUN, G.t), bonus = Math.floor(surv / 60) * 6 + (win ? 100 : 0), earned = Math.round((G.gold + bonus) * (1 + mlv("altin") * .1 * 0));
    SV.gold += earned; SV.best = Math.max(SV.best, surv); if (win) SV.wins++; save(); (win ? sfx.win : sfx.lose)();
    const pin = $("pin"); pin.innerHTML = "<h2>" + (win ? "🌅 Şafak söktü!" : "🌑 Gölgeler kazandı") + "</h2><p>" + (win ? "10 dakika dayandın, gölgeler kaçıştı. " + HEROES[SV.hero].n + " ormanın kahramanı!" : "Yine de iyi savaştın. Altınlarınla kalıcı yükseltme al ve tekrar dene!") + "</p><div class='stats'><div><b>" + fmt(surv) + "</b><span>dayanma süresi</span></div><div><b>" + G.kills + "</b><span>yenilen gölge</span></div><div><b>" + G.level + "</b><span>seviye</span></div><div><b>+" + earned + "</b><span>altın</span></div></div>";
    const row = document.createElement("div"); row.className = "row"; const b1 = document.createElement("button"); b1.className = "btn go"; b1.type = "button"; b1.textContent = "Tekrar dene"; b1.onclick = () => { audio(); newRun(); }; const b2 = document.createElement("button"); b2.className = "btn"; b2.type = "button"; b2.textContent = "Ana menü"; b2.onclick = () => showTitle(); row.append(b1, b2); pin.append(row); $("panel").hidden = false;
  }

  /* ---------- çizim ---------- */
  let dark = document.createElement("canvas"); dark.width = W; dark.height = H; const dctx = dark.getContext("2d");
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!G) { drawGround(0, 0); vignette(480, 300, .5); return; }
    const p = G.p, sh = G.shake > 0 ? G.shake * 10 : 0, ox = Math.round(p.x - W / 2 + rnd(-sh, sh)), oy = Math.round(p.y - H / 2 + rnd(-sh, sh));
    drawGround(ox, oy);
    ctx.save(); ctx.translate(-ox, -oy);
    // birikintiler, halkalar
    for (const q of G.puddles) { const a = Math.min(1, q.t * 4) * Math.min(1, (q.life - q.t) * 2); ctx.globalAlpha = .55 * a; ctx.fillStyle = "#4A8AE0"; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.R, q.R * .7, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = .8 * a; ctx.strokeStyle = "#BFE8FF"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.R * (.6 + .3 * Math.sin(q.t * 6)), q.R * .7 * (.6 + .3 * Math.sin(q.t * 6)), 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    if (G.weapons.aura) { const R = G.auraR || 60; const g = ctx.createRadialGradient(p.x, p.y, R * .3, p.x, p.y, R); g.addColorStop(0, "rgba(232,200,255,0)"); g.addColorStop(1, "rgba(232,200,255,.28)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(232,200,255,.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, R, G.t * 2, G.t * 2 + 5); ctx.stroke(); }
    for (const r of G.rings) { ctx.globalAlpha = 1 - r.t / .45; ctx.strokeStyle = "#BFEFFF"; ctx.lineWidth = 10 * (1 - r.t / .45) + 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.R * Math.min(1, r.t / .25), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    // kristaller
    for (const g of G.gems) { if (Math.abs(g.x - p.x) > W / 2 + 20 || Math.abs(g.y - p.y) > H / 2 + 20) continue; if (g.coin) { ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(g.x, g.y, 7 * Math.abs(Math.cos(g.t * 4)) + 1, 7, 0, 0, TAU); ctx.fill(); ctx.stroke(); } else if (g.chest) { ctx.fillStyle = "#B8862E"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.fillRect(g.x - 13, g.y - 9, 26, 18); ctx.strokeRect(g.x - 13, g.y - 9, 26, 18); ctx.fillStyle = "#FFD23F"; ctx.fillRect(g.x - 13, g.y - 2, 26, 4); ctx.globalAlpha = .4 + .4 * Math.sin(g.t * 5); ctx.fillStyle = "#FFF4A0"; ctx.beginPath(); ctx.arc(g.x, g.y, 22, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } else if (g.heart) { ctx.fillStyle = "#FF5A7A"; ctx.beginPath(); ctx.moveTo(g.x, g.y + 8); ctx.bezierCurveTo(g.x - 14, g.y - 2, g.x - 6, g.y - 12, g.x, g.y - 4); ctx.bezierCurveTo(g.x + 6, g.y - 12, g.x + 14, g.y - 2, g.x, g.y + 8); ctx.fill(); }
      else { const col = g.v >= 20 || g.big ? "#C86AFF" : g.v >= 4 ? "#5AE07A" : "#5AC8FF", s = g.v >= 20 || g.big ? 8 : g.v >= 4 ? 6.5 : 5; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(g.x, g.y - s); ctx.lineTo(g.x + s * .7, g.y); ctx.lineTo(g.x, g.y + s); ctx.lineTo(g.x - s * .7, g.y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1.5; ctx.stroke(); } }
    // düşmanlar
    const vis = G.enemies.filter((e) => Math.abs(e.x - p.x) < W / 2 + 80 && Math.abs(e.y - p.y) < H / 2 + 80).sort((a, b) => a.y - b.y);
    for (const e of vis) { if (e.boss) { drawBoss(e); continue; } const spr = SPR[e.kind], img = e.hitT > 0 ? spr[2] : spr[Math.floor(e.ph / 3) % 2], s = e.r / EN[e.kind].r; if (e.elite) { ctx.globalAlpha = .5 + .3 * Math.sin(e.ph); ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; } ctx.save(); ctx.translate(e.x, e.y); if (e.x > p.x) ctx.scale(-s, s); else ctx.scale(s, s); if (e.slow > 0) { ctx.globalAlpha = .85; } ctx.drawImage(img, -img.width / 2, -img.height / 2); ctx.restore(); if (e.slow > 0) { ctx.fillStyle = "rgba(160,220,255,.35)"; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill(); } if (e.elite) bar(e.x, e.y - e.r - 10, 36, e.hp / e.max, "#FFD23F"); }
    // oyuncu
    drawHero(p.x, p.y, SV.hero, p.face, p.walk, p.inv > 0);
    // mermiler
    ctx.lineCap = "round"; for (const b of G.bullets) { ctx.strokeStyle = "#FFE08A"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * .03, b.y - b.vy * .03); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, TAU); ctx.fill(); }
    for (const o of G.orbs) { const g = ctx.createRadialGradient(o.x, o.y, 2, o.x, o.y, 16); g.addColorStop(0, "#FFF4A0"); g.addColorStop(.5, "#FF8A3D"); g.addColorStop(1, "rgba(255,80,40,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, 16, 0, TAU); ctx.fill(); }
    for (const m of G.boomers) { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot); ctx.strokeStyle = OL; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-14, 6); ctx.lineTo(0, -8); ctx.lineTo(14, 6); ctx.stroke(); ctx.strokeStyle = "#7AE06A"; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
    for (const s of G.strikes) { ctx.globalAlpha = s.t / .3; ctx.strokeStyle = "#E0F8FF"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s.x + rnd(-6, 6), s.y - 300); for (let k = 1; k <= 6; k++) ctx.lineTo(s.x + rnd(-14, 14), s.y - 300 + k * 50); ctx.stroke(); ctx.fillStyle = "rgba(160,230,255,.5)"; ctx.beginPath(); ctx.arc(s.x, s.y, 36, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    for (const b of G.ebullets) { ctx.fillStyle = b.root ? "#8A3AC8" : "#C86AFF"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); }
    for (const f of G.fx) { ctx.globalAlpha = Math.min(1, f.life * 3); ctx.fillStyle = f.c; ctx.fillRect(f.x - f.s / 2, f.y - f.s / 2, f.s, f.s); } ctx.globalAlpha = 1;
    ctx.font = "700 13px Rubik"; ctx.textAlign = "center"; for (const f of G.floats) { ctx.globalAlpha = 1 - f.t / .6; ctx.fillStyle = f.col; ctx.fillText(f.s, f.x, f.y - f.t * 30); } ctx.globalAlpha = 1;
    ctx.restore();
    // karanlık
    vignette(W / 2, H / 2, Math.max(.15, .55 - G.t / RUN * .1 - (G.t > RUN - 20 ? (G.t - RUN + 20) / 20 * .4 : 0)));
    if (G.flash > 0) { ctx.fillStyle = "rgba(255,40,40," + G.flash * .8 + ")"; ctx.fillRect(0, 0, W, H); }
    hud();
    if (G.choose) drawChoice();
    if (G.paused && !G.over) { ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(0, 0, W, H); txt("Mola", W / 2, H / 2 - 10, 54, "#FFE08A"); txt("Devam etmek için P ya da ❚❚", W / 2, H / 2 + 40, 18, "#C8C0F0"); }
    if (joy && joy.active) { ctx.globalAlpha = .4; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 54, 0, TAU); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(joy.ox + joy.dx * 44, joy.oy + joy.dy * 44, 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  }
  function drawGround(ox, oy) {
    ctx.fillStyle = "#1A2A22"; ctx.fillRect(0, 0, W, H); const T = 80, c0 = Math.floor(ox / T) - 1, r0 = Math.floor(oy / T) - 1;
    for (let cx = c0; cx < c0 + W / T + 3; cx++) for (let cy = r0; cy < r0 + H / T + 3; cy++) { const h = hash(cx, cy), x = cx * T - ox, y = cy * T - oy; ctx.fillStyle = h < .5 ? "#1E3226" : "#22382A"; ctx.fillRect(x, y, T, T);
      if (h > .55) { ctx.fillStyle = "#2E4A34"; for (let k = 0; k < 3; k++) ctx.fillRect(x + hash(cx + k, cy) * T, y + hash(cx, cy + k) * T, 2, 6); }
      if (h > .86) { ctx.fillStyle = pick2(h, ["#5A4A8A", "#8A6AC8", "#C8A0FF"]); ctx.beginPath(); ctx.arc(x + 40, y + 40, 3, 0, TAU); ctx.fill(); }
      if (h > .93) { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(x + 44, y + 58, 26, 8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#3A2A1E"; ctx.fillRect(x + 38, y + 30, 10, 28); ctx.fillStyle = "#14281C"; ctx.beginPath(); ctx.arc(x + 43, y + 22, 26, 0, TAU); ctx.fill(); ctx.fillStyle = "#1E3A26"; ctx.beginPath(); ctx.arc(x + 36, y + 16, 12, 0, TAU); ctx.fill(); }
      else if (h < .04) { ctx.fillStyle = "#3A3A4A"; ctx.beginPath(); ctx.ellipse(x + 30, y + 40, 14, 10, 0, 0, TAU); ctx.fill(); } }
    // ateş böcekleri
    for (let i = 0; i < 18; i++) { const fx = ((hash(i, 3) * 2000 - ox * .6 + Math.sin(performance.now() / 900 + i) * 40) % W + W) % W, fy = ((hash(3, i) * 1400 - oy * .6 + Math.cos(performance.now() / 1100 + i) * 30) % H + H) % H; ctx.globalAlpha = .4 + .4 * Math.sin(performance.now() / 300 + i * 2); ctx.fillStyle = "#E8FF8A"; ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  }
  const pick2 = (h, a) => a[Math.floor(h * 997) % a.length];
  function vignette(x, y, a) { dctx.globalCompositeOperation = "source-over"; dctx.clearRect(0, 0, W, H); dctx.fillStyle = "rgba(6,4,20," + a + ")"; dctx.fillRect(0, 0, W, H); dctx.globalCompositeOperation = "destination-out"; const g = dctx.createRadialGradient(x, y, 60, x, y, 330); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); dctx.fillStyle = g; dctx.fillRect(0, 0, W, H); ctx.drawImage(dark, 0, 0); }
  function drawHero(x, y, k, face, walk, hurt, c) {
    c = c || ctx; const He = HEROES[k]; c.save(); c.translate(x, y); if (hurt) c.globalAlpha = .55 + .45 * Math.sin(performance.now() / 30);
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(0, 16, 14, 5, 0, 0, TAU); c.fill(); c.scale(face < 0 ? -1 : 1, 1); c.lineWidth = 2.5; c.strokeStyle = OL; c.lineJoin = "round";
    const lg = Math.sin(walk) * 4; c.fillStyle = "#3A2A1E"; c.fillRect(-7, 6, 5, 10 + lg * .5); c.fillRect(2, 6, 5, 10 - lg * .5);
    c.fillStyle = He.col; c.beginPath(); c.moveTo(-11, 10); c.lineTo(-9, -8); c.lineTo(9, -8); c.lineTo(11, 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#F3C49B"; c.beginPath(); c.arc(0, -15, 8, 0, TAU); c.fill(); c.stroke(); c.fillStyle = OL; c.fillRect(2, -17, 2.5, 3);
    if (k === "avci") { c.fillStyle = "#2E8A3E"; c.beginPath(); c.moveTo(-10, -14); c.quadraticCurveTo(0, -30, 10, -14); c.lineTo(-12, -14); c.fill(); c.stroke(); c.strokeStyle = "#8A5A2E"; c.lineWidth = 2.5; c.beginPath(); c.arc(12, -2, 10, -1.3, 1.3); c.stroke(); }
    else if (k === "buyucu") { c.fillStyle = "#5B3FA8"; c.beginPath(); c.moveTo(-11, -15); c.lineTo(2, -38); c.lineTo(11, -15); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#8A5A2E"; c.lineWidth = 3; c.beginPath(); c.moveTo(13, 12); c.lineTo(13, -18); c.stroke(); c.fillStyle = "#9FE3FA"; c.beginPath(); c.arc(13, -21, 4.5, 0, TAU); c.fill(); }
    else { c.fillStyle = "#A8B0C8"; c.beginPath(); c.arc(0, -16, 9, Math.PI, TAU); c.fill(); c.stroke(); c.fillStyle = "#C8402A"; c.fillRect(-1.5, -30, 3, 6); c.fillStyle = "#2E5AA8"; c.beginPath(); c.moveTo(-15, -4); c.lineTo(-5, -4); c.lineTo(-5, 6); c.quadraticCurveTo(-10, 12, -15, 6); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  }
  function drawBoss(b) {
    const s = b.r; ctx.save(); ctx.translate(b.x, b.y); const hit = b.hitT > 0;
    ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.ellipse(0, s * .8, s * 1.1, s * .3, 0, 0, TAU); ctx.fill();
    ctx.shadowColor = "#B98CFF"; ctx.shadowBlur = 24; ctx.lineWidth = 4; ctx.strokeStyle = OL;
    if (b.kind === "ayi") { ctx.fillStyle = hit ? "#fff" : "#3A2A2E"; ctx.beginPath(); ctx.ellipse(0, 0, s, s * .8, 0, 0, TAU); ctx.fill(); ctx.stroke(); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * s * .55, -s * .7, s * .25, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.fillStyle = "#5A4A4E"; ctx.beginPath(); ctx.ellipse(0, s * .15, s * .35, s * .25, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#FF3A3A"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * s * .3, -s * .2, 5, 0, TAU); ctx.fill(); } if (b.charge > .8) { ctx.strokeStyle = "rgba(255,60,60,.7)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(b.cdir) * 300, Math.sin(b.cdir) * 300); ctx.stroke(); } }
    else if (b.kind === "kurtkral") { ctx.fillStyle = hit ? "#fff" : "#2A2A40"; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.2, s * .7, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(s * .9, -s * .3, s * .5, 0, TAU); ctx.fill(); ctx.stroke(); for (const k of [-.3, .1]) { ctx.beginPath(); ctx.moveTo(s * (.7 + k), -s * .7); ctx.lineTo(s * (.8 + k), -s * 1.2); ctx.lineTo(s * (.95 + k), -s * .75); ctx.fill(); ctx.stroke(); } ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(s * .5, -s * .95); for (let k = 0; k < 5; k++) ctx.lineTo(s * (.55 + k * .15), -s * (k % 2 ? .95 : 1.25)); ctx.lineTo(s * 1.2, -s * .95); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#6AE0FF"; ctx.beginPath(); ctx.arc(s * 1.05, -s * .4, 5, 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = hit ? "#fff" : "#2A1A2A"; ctx.beginPath(); ctx.moveTo(-s * .4, s * .8); ctx.lineTo(-s * .3, -s * .2); ctx.lineTo(s * .3, -s * .2); ctx.lineTo(s * .4, s * .8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = hit ? "#fff" : "#3A1A4A"; for (const [a, c2, r] of [[-s * .5, -s * .6, s * .5], [s * .5, -s * .6, s * .5], [0, -s * .95, s * .6]]) { ctx.beginPath(); ctx.arc(a, c2, r, 0, TAU); ctx.fill(); ctx.stroke(); } ctx.fillStyle = "#FF5AE0"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * s * .18, s * .1, 6, 0, TAU); ctx.fill(); } ctx.strokeStyle = "#8A3AC8"; ctx.lineWidth = 5; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + G.t; ctx.beginPath(); ctx.moveTo(0, s * .7); ctx.quadraticCurveTo(Math.cos(a) * s, s * .7 + Math.sin(a) * s * .3, Math.cos(a) * s * 1.4, s * .8 + Math.sin(a) * s * .4); ctx.stroke(); } }
    ctx.restore();
  }
  function bar(x, y, w, f, col) { ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(x - w / 2, y, w, 6); ctx.fillStyle = col; ctx.fillRect(x - w / 2 + 1, y + 1, (w - 2) * clamp(f, 0, 1), 4); }
  function txt(s, x, y, size, col, al) { ctx.font = "700 " + size + "px Rubik, sans-serif"; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; ctx.lineWidth = Math.max(3, size * .18); ctx.strokeStyle = "rgba(8,6,20,.9)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function icon(k, x, y, s, lv) { const isW = !!WEAP[k], col = isW ? WEAP[k].col : PASS[k].col; ctx.fillStyle = "rgba(20,16,40,.85)"; ctx.fillRect(x - s / 2, y - s / 2, s, s); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x - s / 2, y - s / 2, s, s); glyph(k, x, y, s * .36); if (lv) { ctx.font = "700 10px Rubik"; ctx.fillStyle = "#fff"; ctx.textAlign = "right"; ctx.fillText(lv, x + s / 2 - 2, y + s / 2 - 4); } }
  function glyph(k, x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round"; const col = WEAP[k] ? WEAP[k].col : PASS[k].col; ctx.strokeStyle = col; ctx.fillStyle = col;
    if (k === "ok") { ctx.beginPath(); ctx.moveTo(-r, r); ctx.lineTo(r, -r); ctx.moveTo(r, -r); ctx.lineTo(r * .2, -r); ctx.moveTo(r, -r); ctx.lineTo(r, -r * .2); ctx.stroke(); }
    else if (k === "halka") { ctx.beginPath(); ctx.arc(0, 0, r * .8, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(r * .8, 0, r * .35, 0, TAU); ctx.fill(); }
    else if (k === "yildirim") { ctx.beginPath(); ctx.moveTo(r * .3, -r); ctx.lineTo(-r * .4, r * .1); ctx.lineTo(r * .1, r * .1); ctx.lineTo(-r * .3, r); ctx.lineTo(r * .5, -r * .2); ctx.lineTo(0, -r * .2); ctx.closePath(); ctx.fill(); }
    else if (k === "buz") { for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke(); ctx.restore(); } }
    else if (k === "bumerang") { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r, r * .4); ctx.lineTo(0, -r * .6); ctx.lineTo(r, r * .4); ctx.stroke(); }
    else if (k === "aura") { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * .45, 0, TAU); ctx.fill(); }
    else if (k === "su") { ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r, r * .2, 0, r); ctx.quadraticCurveTo(-r, r * .2, 0, -r); ctx.fill(); }
    else if (k === "hiz") { ctx.beginPath(); ctx.moveTo(-r * .6, -r); ctx.lineTo(-r * .6, r * .6); ctx.lineTo(r, r * .6); ctx.lineTo(r, r * .1); ctx.lineTo(0, 0); ctx.lineTo(0, -r); ctx.closePath(); ctx.fill(); }
    else if (k === "guc") { ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .8, 0); ctx.lineTo(0, r); ctx.lineTo(-r * .8, 0); ctx.closePath(); ctx.fill(); }
    else if (k === "kum") { ctx.beginPath(); ctx.moveTo(-r * .7, -r); ctx.lineTo(r * .7, -r); ctx.lineTo(-r * .7, r); ctx.lineTo(r * .7, r); ctx.closePath(); ctx.stroke(); }
    else if (k === "miknatis") { ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r * .7, Math.PI, 0); ctx.moveTo(-r * .7, 0); ctx.lineTo(-r * .7, r); ctx.moveTo(r * .7, 0); ctx.lineTo(r * .7, r); ctx.stroke(); }
    else if (k === "kalp") { ctx.beginPath(); ctx.moveTo(0, r); ctx.bezierCurveTo(-r * 1.4, 0, -r * .6, -r * 1.1, 0, -r * .35); ctx.bezierCurveTo(r * .6, -r * 1.1, r * 1.4, 0, 0, r); ctx.fill(); }
    else if (k === "zirh") { ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, -r); ctx.lineTo(r * .9, r * .2); ctx.quadraticCurveTo(0, r * 1.2, -r * .9, r * .2); ctx.closePath(); ctx.fill(); }
    else if (k === "sans") { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * Math.PI / 2) * r * .45, Math.sin(i * Math.PI / 2) * r * .45, r * .4, 0, TAU); ctx.fill(); } }
    else if (k === "buyutec") { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-r * .2, -r * .2, r * .6, 0, TAU); ctx.moveTo(r * .25, r * .25); ctx.lineTo(r, r); ctx.stroke(); }
    ctx.restore();
  }
  function hud() {
    const p = G.p; // XP
    ctx.fillStyle = "rgba(10,8,24,.8)"; ctx.fillRect(0, 0, W, 14); ctx.fillStyle = "#5AC8FF"; ctx.fillRect(0, 0, W * clamp(G.xp / G.xpNext, 0, 1), 14); txt("Sv " + G.level, W - 34, 26, 15, "#fff");
    txt(fmt(Math.min(RUN, G.t)), W / 2, 34, 26, G.t > RUN - 30 ? "#FFE08A" : "#fff"); txt("💀 " + G.kills, W / 2 + 110, 34, 15, "#C8C0F0"); txt("🪙 " + G.gold, W / 2 - 110, 34, 15, "#FFD23F");
    let i = 0; for (const k in G.weapons) icon(k, 22 + i++ * 34, 34, 30, G.weapons[k]); i = 0; for (const k in G.passives) icon(k, 22 + i++ * 34, 68, 30, G.passives[k]);
    bar(W / 2, H / 2 + 24, 44, p.hp / p.maxHp, p.hp / p.maxHp > .35 ? "#5AE07A" : "#FF5A4A");
    if (G.boss) { const b = G.boss; ctx.fillStyle = "rgba(10,8,24,.8)"; ctx.fillRect(W / 2 - 200, H - 36, 400, 22); ctx.fillStyle = "#C86AFF"; ctx.fillRect(W / 2 - 198, H - 34, 396 * clamp(b.hp / b.max, 0, 1), 18); txt(EN[b.kind].n, W / 2, H - 25, 13, "#fff"); }
    if (G.banner) { ctx.globalAlpha = Math.min(1, G.banner.t * 2); txt(G.banner.s, W / 2, 120, 34, "#FFE08A"); ctx.globalAlpha = 1; }
    if (G.t < 6) { ctx.globalAlpha = Math.min(1, (6 - G.t)); txt("Silahların kendiliğinden ateş eder. Sen sadece kaç ve kristalleri topla!", W / 2, H - 60, 17, "#C8C0F0"); ctx.globalAlpha = 1; }
  }
  let choiceRects = [];
  function drawChoice() {
    ctx.fillStyle = "rgba(6,4,20,.72)"; ctx.fillRect(0, 0, W, H); txt("Seviye " + G.level + "! Bir güç seç", W / 2, 110, 32, "#FFE08A");
    choiceRects = []; G.choose.opts.forEach((o, i) => { const w = 240, h = 250, x = W / 2 - 390 + i * 270, y = 160; choiceRects.push({ x, y, w, h }); const hov = mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h;
      ctx.fillStyle = hov ? "#3A2E68" : "#261E48"; ctx.strokeStyle = o.t === "w" ? "#FFD23F" : "#B98CFF"; ctx.lineWidth = hov ? 5 : 3; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 16) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke();
      if (o.t === "w" || o.t === "p") { ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.beginPath(); ctx.arc(x + w / 2, y + 70, 42, 0, TAU); ctx.fill(); glyph(o.k, x + w / 2, y + 70, 26); }
      txt(optName(o), x + w / 2, y + 136, 21, "#fff"); txt(o.t === "w" ? (o.lv ? "Seviye " + (o.lv + 1) : "YENİ SİLAH") : o.t === "p" ? (o.lv ? "Seviye " + (o.lv + 1) : "YENİ GÜÇ") : "", x + w / 2, y + 162, 13, o.lv ? "#C8C0F0" : "#FFD23F");
      const d = o.t === "w" ? WEAP[o.k].d[o.lv] : o.t === "p" ? PASS[o.k].d : o.t === "heal" ? "Canını 40 doldur." : "Keseye 25 altın."; ctx.font = "500 15px Rubik"; ctx.fillStyle = "#E8E0FF"; ctx.textAlign = "center"; wrapText(d, x + w / 2, y + 196, w - 30, 19);
      txt(String(i + 1), x + 18, y + 20, 14, "#9A90C8"); });
  }
  function wrapText(s, x, y, maxW, lh) { const words = s.split(" "); let line = "", yy = y; for (const w of words) { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = t; } ctx.fillText(line, x, yy); }

  /* ---------- girdi ---------- */
  let mouse = { x: 0, y: 0 };
  const toC = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  cv.addEventListener("pointermove", (e) => { mouse = toC(e); if (joy && joy.active && joy.id === e.pointerId) { const dx = mouse.x - joy.ox, dy = mouse.y - joy.oy, d = Math.hypot(dx, dy), m = Math.min(1, d / 50); joy.dx = d ? dx / d * m : 0; joy.dy = d ? dy / d * m : 0; } });
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); mouse = toC(e); if (!G) return; if (G.choose) { choiceRects.forEach((r, i) => { if (mouse.x > r.x && mouse.x < r.x + r.w && mouse.y > r.y && mouse.y < r.y + r.h) choose(i); }); return; } joy = { active: true, id: e.pointerId, ox: mouse.x, oy: mouse.y, dx: 0, dy: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  const end = (e) => { if (joy && joy.id === e.pointerId) joy = null; }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  addEventListener("keydown", (e) => { if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault(); keys[e.code] = true; if (!G) return; if (G.choose && /^Digit[1-3]$/.test(e.code)) choose(+e.code[5] - 1); if ((e.code === "KeyP" || e.code === "Escape") && !G.over && !G.choose) G.paused = !G.paused; });
  addEventListener("keyup", (e) => { keys[e.code] = false; });
  addEventListener("blur", () => { keys = {}; joy = null; if (G && !G.over) G.paused = true; });
  document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.over) G.paused = true; });

  /* ---------- menü ---------- */
  function showTitle() {
    G = null; $("panel").hidden = true; $("title").hidden = false; $("goldTxt").textContent = "🪙 " + SV.gold + " altın";
    const hs = $("heroes"); hs.innerHTML = ""; for (const k in HEROES) { const He = HEROES[k], own = SV.heroes[k], b = document.createElement("button"); b.type = "button"; b.className = "hero"; b.setAttribute("aria-pressed", SV.hero === k ? "true" : "false"); const c = document.createElement("canvas"); c.width = 144; c.height = 144; const x = c.getContext("2d"); x.scale(3, 3); drawHero(24, 30, k, 1, 0, false, x); b.append(c); const t = document.createElement("div"); t.innerHTML = "<b>" + He.n + "</b><br><span>" + He.d + " Can " + He.hp + "</span><br><em>" + (own ? (SV.hero === k ? "✓ Seçili" : "Seç") : "🔒 " + He.cost + " altın") + "</em>"; b.append(t);
      b.onclick = () => { audio(); if (own) { SV.hero = k; save(); showTitle(); } else if (SV.gold >= He.cost) { SV.gold -= He.cost; SV.heroes[k] = 1; SV.hero = k; save(); sfx.chest(); showTitle(); } else sfxNo(); }; hs.append(b); }
    const ups = $("ups"); ups.innerHTML = ""; for (const m of META) { const lv = mlv(m.k), cost = m.base * (lv + 1), b = document.createElement("button"); b.type = "button"; b.className = "up"; b.innerHTML = "<b>" + m.n + " " + "●".repeat(lv) + "○".repeat(m.max - lv) + "</b><small>" + m.d + "</small><i>" + (lv >= m.max ? "En üst" : cost + " altın") + "</i>"; b.disabled = lv >= m.max || SV.gold < cost; b.onclick = () => { if (SV.gold < cost) return; SV.gold -= cost; SV.meta[m.k] = lv + 1; save(); sfx.pick(); showTitle(); }; ups.append(b); }
    $("bestTxt").textContent = SV.runs ? "En uzun: " + fmt(SV.best) + " · Zafer: " + SV.wins + " · Oyun: " + SV.runs : "";
  }
  const sfxNo = () => tone(180, .15, "square", .05);
  $("start").onclick = () => { audio(); newRun(); };
  $("pauseBtn").onclick = () => { if (G && !G.over && !G.choose) G.paused = !G.paused; };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  /* ---------- ölçek, döngü ---------- */
  const stage = $("stage"), screen = $("screen");
  function fit() { const w = screen.clientWidth, h = screen.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 52, 11, 18).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screen); fit();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!fast) update(dt); draw(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame); showTitle();

  window.__go = { get G() { return G; }, SV, newRun, update, setFast(v) { fast = v; }, choose, options, showTitle, WEAP, PASS, EN };
})();
