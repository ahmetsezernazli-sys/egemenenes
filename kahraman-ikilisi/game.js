/* Kahraman İkilisi — iki kişilik ortak zindan macerası */
(function () {
  "use strict";
  const W = 960, H = 600, TS = 48, COLS = 20, ROWS = 12, OY = 24, TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "kahraman-ikilisi";
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);

  /* ---------- veri ---------- */
  const HEROES = {
    sovalye: { n: "Şövalye", col: "#E8463F", dk: "#9A2A24", hp: 8, sp: 190, cd: .34, sc: 5, sn: "Kalkan Hamlesi", ic: "🛡" },
    buyucu: { n: "Büyücü", col: "#3C82D8", dk: "#1E4E90", hp: 6, sp: 195, cd: .27, sc: 7, sn: "Buz Patlaması", ic: "🔮" },
    okcu: { n: "Okçu", col: "#4CAF50", dk: "#2A6A2E", hp: 6, sp: 212, cd: .3, sc: 6, sn: "Ok Yelpazesi", ic: "🏹" }
  };
  const HK = ["sovalye", "buyucu", "okcu"];
  const EN = {
    balcik: { n: "Balçık", hp: 3, sp: 75, r: 16, ai: "hop", dmg: 1, col: "#6AD84A" },
    mini: { n: "Minik balçık", hp: 1, sp: 95, r: 10, ai: "hop", dmg: 1, col: "#8AF06A" },
    yarasa: { n: "Yarasa", hp: 1, sp: 150, r: 12, ai: "flutter", dmg: 1, col: "#7A5AB8", fly: true },
    mantar: { n: "Mantar", hp: 4, sp: 0, r: 17, ai: "turret", dmg: 1, col: "#E8604A" },
    iskelet: { n: "İskelet", hp: 3, sp: 80, r: 15, ai: "chase", shoot: "bone", dmg: 1, col: "#E8E4D8" },
    hayalet: { n: "Hayalet", hp: 3, sp: 62, r: 15, ai: "ghost", dmg: 1, col: "#C8D8FF", fly: true },
    orumcek: { n: "Örümcek", hp: 2, sp: 90, r: 13, ai: "dash", dmg: 1, col: "#5A4A6A" },
    semender: { n: "Semender", hp: 3, sp: 70, r: 15, ai: "chase", shoot: "fire3", dmg: 1, col: "#F2803A" },
    atesyarasa: { n: "Ateş yarasası", hp: 2, sp: 160, r: 12, ai: "flutter", dmg: 1, col: "#E8462A", fly: true },
    golem: { n: "Taş Golem", hp: 9, sp: 48, r: 22, ai: "chase", dmg: 2, col: "#8A7A6A" },
    devbalcik: { n: "Dev Balçık", hp: 90, sp: 0, r: 50, ai: "bossSlime", dmg: 2, col: "#4AC83A", boss: true },
    iskeletkral: { n: "İskelet Kral", hp: 95, sp: 55, r: 34, ai: "bossSkel", dmg: 2, col: "#F0ECE0", boss: true },
    ejderha: { n: "Kızıl Ejderha", hp: 125, sp: 70, r: 44, ai: "bossDragon", dmg: 2, col: "#D83A2A", boss: true }
  };
  const DUNGEONS = [
    { n: "Yosunlu Mağara", col: "#3E7A4A", floor: ["#4A5A48", "#52624E"], wall: "#2E3A2C", wallT: "#5E7A4E", pool: ["balcik", "balcik", "yarasa", "mantar"], boss: "devbalcik", water: "#3A7AA8" },
    { n: "Kemik Kalesi", col: "#6A5A8A", floor: ["#5A5468", "#625C70"], wall: "#2E2A3A", wallT: "#7A7090", pool: ["iskelet", "iskelet", "hayalet", "orumcek", "yarasa"], boss: "iskeletkral", water: "#2A2440" },
    { n: "Ateş Dağı", col: "#A84A2A", floor: ["#5A4038", "#64483E"], wall: "#3A2420", wallT: "#8A5A40", pool: ["semender", "atesyarasa", "golem", "orumcek", "semender"], boss: "ejderha", water: "#E8602A", lava: true }
  ];
  const ITEMS = [
    { id: "kalp", n: "Kalp Kabı", d: "+1 kalp, canı doldurur", ic: "❤" },
    { id: "guc", n: "Güç Taşı", d: "+1 hasar", ic: "💎" },
    { id: "hiz", n: "Hız Çizmesi", d: "Daha hızlı koşar", ic: "👢" },
    { id: "cift", n: "İkiz Saldırı", d: "Saldırılar ikiye katlanır", ic: "✌" },
    { id: "kure", n: "Dönen Küre", d: "Etrafında koruyucu küre döner", ic: "🔵" },
    { id: "el", n: "Çevik Eller", d: "Daha hızlı saldırır", ic: "✋" },
    { id: "miknatis", n: "Mıknatıs", d: "Altın ve kalpler sana gelir", ic: "🧲" },
    { id: "vampir", n: "Vampir Dişi", d: "Her 10 canavarda yarım kalp", ic: "🦷" }
  ];
  const TPL = [
    ["..................", "..................", "..................", "..................", "..................", "..................", "..................", "..................", "..................", ".................."],
    ["..................", ".rr............rr.", ".r..............r.", "..................", "..................", "..................", "..................", ".r..............r.", ".rr............rr.", ".................."],
    ["..................", "..................", "......wwwwww......", ".....wwwwwwww.....", ".....ww....ww.....", ".....ww....ww.....", ".....wwwwwwww.....", "......wwwwww......", "..................", ".................."],
    ["..................", "....r........r....", "....r........r....", "....r........r....", "..................", "..................", "....r........r....", "....r........r....", "....r........r....", ".................."],
    ["..................", "..b...........b...", "..................", "......b....b......", "..................", "..................", "......b....b......", "..................", "..b...........b...", ".................."],
    ["..................", "..................", "......rr..rr......", ".....r......r.....", "..................", "..................", ".....r......r.....", "......rr..rr......", "..................", ".................."],
    ["..................", "..ww..........ww..", "..ww..........ww..", "..................", "........bb........", "........bb........", "..................", "..ww..........ww..", "..ww..........ww..", ".................."],
    ["..................", "..................", "..rrr........rrr..", "..................", "....b........b....", "....b........b....", "..................", "..rrr........rrr..", "..................", ".................."]
  ];

  /* ---------- kayıt ---------- */
  let cfg = { names: ["Enes", "Egemen"], hero: ["sovalye", "buyucu"], easy: [false, true], cpu: false, unlocked: 1, done: {}, run: null };
  try { const c = JSON.parse(localStorage.getItem(SAVE) || "null"); if (c && c.names) cfg = Object.assign(cfg, c); } catch (e) {}
  const saveCfg = () => { try { localStorage.setItem(SAVE, JSON.stringify(cfg)); } catch (e) {} };

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .3; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 70);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 16) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    swing() { noise(.1, .1, 2500, 1.5); tone(500, .08, "triangle", .04, 0, 250); },
    bolt() { tone(900, .12, "sine", .05, 0, 1500); }, arrow() { noise(.08, .06, 4000, 2); tone(1200, .06, "triangle", .03, 0, 700); },
    hit() { noise(.06, .1, 1200, 1.5); tone(220, .05, "square", .04); }, die() { noise(.25, .12, 600, .8); tone(300, .2, "square", .05, 0, 80); },
    hurt() { tone(330, .2, "square", .07, 0, 140); noise(.1, .08, 900, 1); },
    coin() { tone(1319, .07, "square", .04); tone(1760, .1, "square", .04, now() + .06); }, heart() { const t = now(); [784, 988, 1175].forEach((f, i) => tone(f, .12, "triangle", .06, t + i * .06)); },
    key() { const t = now(); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, .12, "square", .04, t + i * .05)); },
    item() { const t = now(); [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, .25, "square", .045, t + i * .08); tone(f / 2, .25, "triangle", .05, t + i * .08); }); },
    door() { noise(.4, .1, 300, 1); tone(110, .3, "sawtooth", .05, 0, 70); }, open() { const t = now(); tone(392, .12, "square", .05, t); tone(523, .16, "square", .05, t + .1); },
    dash() { noise(.25, .14, 800, .8); tone(200, .2, "sawtooth", .05, 0, 500); }, nova() { noise(.4, .12, 5000, .6); tone(1400, .4, "sine", .06, 0, 300); }, fan() { noise(.2, .1, 3500, 1); },
    shoot() { tone(260, .12, "square", .035, 0, 160); }, boom() { noise(.5, .18, 200, .6); tone(70, .4, "sawtooth", .07, 0, 35); },
    revive() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, "triangle", .07, t + i * .08)); },
    down() { const t = now(); [440, 349, 262].forEach((f, i) => tone(f, .25, "square", .05, t + i * .12)); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "square", .06, t + d); tone(f / 2, .3, "triangle", .06, t + d); }); },
    lose() { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, .35, "square", .06, t + i * .2)); },
    roar() { noise(1, .16, 180, .5); tone(90, .9, "sawtooth", .08, 0, 50); }, buy() { tone(880, .08, "square", .05); tone(1320, .12, "square", .05, now() + .07); }, no() { tone(160, .14, "square", .05); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONGS = [
    { bpm: 118, lead: [69, 0, 72, 74, 76, 0, 74, 72, 69, 0, 67, 0, 69, 0, 0, 0, 69, 0, 72, 74, 76, 0, 79, 76, 74, 0, 72, 0, 74, 0, 0, 0], bass: [45, 0, 45, 52, 45, 0, 45, 52, 41, 0, 41, 48, 41, 0, 41, 48, 43, 0, 43, 50, 43, 0, 43, 50, 40, 0, 40, 47, 40, 0, 44, 0] },
    { bpm: 140, lead: [76, 0, 76, 79, 81, 0, 79, 76, 74, 0, 72, 74, 76, 0, 0, 0, 76, 0, 79, 81, 84, 0, 83, 81, 79, 0, 81, 0, 76, 0, 0, 0], bass: [40, 40, 52, 40, 40, 52, 40, 52, 36, 36, 48, 36, 36, 48, 36, 48, 38, 38, 50, 38, 38, 50, 38, 50, 35, 35, 47, 35, 35, 47, 35, 47] }
  ];
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || document.hidden || !G || G.paused || G.over) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const S = SONGS[G.room && G.room.type === "boss" && G.enemies.length ? 1 : 0], d = 60 / S.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (S.lead[i]) tone(mf(S.lead[i]), d * 1.3, "square", .016, mNext, 0, mus); if (S.bass[i]) tone(mf(S.bass[i]), d * 1.1, "triangle", .065, mNext, 0, mus); if (i % 4 === 0) noise(.05, .045, 140, .8); if (i % 8 === 4) noise(.07, .03, 3000, .9); mStep++; mNext += d; } }, 90);

  /* ---------- kat üretimi ---------- */
  let G = null;
  const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }, OPP = { n: "s", s: "n", w: "e", e: "w" };
  function genFloor(d, f) {
    const target = 7 + f + d;
    for (let tries = 0; tries < 200; tries++) {
      const rooms = new Map(), key = (x, y) => x + "," + y;
      rooms.set("3,3", { x: 3, y: 3, type: "start" });
      let cur = [3, 3], guard = 0;
      while (rooms.size < target && guard++ < 500) {
        const arr = [...rooms.values()], b = pick(arr), dd = pick(Object.values(DIRS)), nx = b.x + dd[0], ny = b.y + dd[1];
        if (nx < 0 || ny < 0 || nx > 6 || ny > 6 || rooms.has(key(nx, ny))) continue;
        let nbs = 0; for (const v of Object.values(DIRS)) if (rooms.has(key(nx + v[0], ny + v[1]))) nbs++;
        if (nbs > 1 && Math.random() < .7) continue;
        rooms.set(key(nx, ny), { x: nx, y: ny, type: "normal" });
      }
      // ölü uçlar
      const deg = (r) => Object.values(DIRS).filter((v) => rooms.has(key(r.x + v[0], r.y + v[1]))).length;
      const bfs = new Map([["3,3", 0]]), q = [[3, 3]];
      while (q.length) { const [x, y] = q.shift(); for (const v of Object.values(DIRS)) { const k = key(x + v[0], y + v[1]); if (rooms.has(k) && !bfs.has(k)) { bfs.set(k, bfs.get(key(x, y)) + 1); q.push([x + v[0], y + v[1]]); } } }
      const ends = [...rooms.values()].filter((r) => r.type === "normal" && deg(r) === 1).sort((a, b) => bfs.get(key(b.x, b.y)) - bfs.get(key(a.x, a.y)));
      if (ends.length < 3) continue;
      ends[0].type = f === 2 ? "boss" : "stairs";
      ends[1].type = "treasure";
      ends[2].type = "shop";
      const normals = [...rooms.values()].filter((r) => r.type === "normal");
      if (normals.length < 3) continue;
      const kr = normals.filter((r) => bfs.get(key(r.x, r.y)) >= 1).sort(() => Math.random() - .5)[0]; kr.key = true;
      for (const r of rooms.values()) {
        r.doors = {}; for (const [k, v] of Object.entries(DIRS)) if (rooms.has(key(r.x + v[0], r.y + v[1]))) r.doors[k] = true;
        r.tpl = r.type === "normal" ? ri(1, TPL.length - 1) : 0; r.cleared = r.type !== "normal" && r.type !== "boss"; r.seen = false; r.visited = false;
        r.grid = makeGrid(r); r.pickups = []; r.crates = new Map();
        if (r.type === "treasure") { r.locked = true; r.ped = [pickItem(), null]; r.ped[1] = pickItem(r.ped[0].id); }
        if (r.type === "shop") r.shop = [{ k: "heart", price: 3, sold: false }, { k: "item", it: pickItem(), price: 12, sold: false }, { k: "key", price: 6, sold: false }];
      }
      return { rooms, start: rooms.get("3,3") };
    }
  }
  function pickItem(not) { const pool = ITEMS.filter((i) => i.id !== not); return pick(pool); }
  function makeGrid(r) {
    const g = []; for (let y = 0; y < ROWS; y++) { const row = []; for (let x = 0; x < COLS; x++) row.push(x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1 ? "#" : "."); g.push(row); }
    const t = TPL[r.tpl]; for (let y = 0; y < 10; y++) for (let x = 0; x < 18; x++) g[y + 1][x + 1] = t[y][x];
    // kapı boşlukları
    if (r.doors.n) { g[0][9] = g[0][10] = "D"; } if (r.doors.s) { g[ROWS - 1][9] = g[ROWS - 1][10] = "D"; }
    if (r.doors.w) { g[5][0] = g[6][0] = "D"; } if (r.doors.e) { g[5][COLS - 1] = g[6][COLS - 1] = "D"; }
    // kapı önleri boş kalsın
    for (const [x, y] of [[9, 1], [10, 1], [9, 10], [10, 10], [1, 5], [1, 6], [18, 5], [18, 6], [9, 2], [10, 2], [9, 9], [10, 9], [2, 5], [2, 6], [17, 5], [17, 6]]) if (g[y][x] !== "#") g[y][x] = ".";
    return g;
  }

  /* ---------- oyun durumu ---------- */
  function mkPlayer(i, hero, easy, cpu, keep) {
    const H0 = HEROES[hero], base = H0.hp + (easy ? 4 : 0);
    const p = { side: "p", i, hero, name: cfg.names[i] || ("Oyuncu " + (i + 1)), x: 0, y: 0, r: 15, vx: 0, vy: 0, face: { x: 1, y: 0 }, maxHp: base, hp: base, atk: 0, sp: 0, inv: 0, down: false, rev: 0, easy, cpu, items: [], kills: 0, dash: 0, t: 0, hold: false };
    if (keep) { p.maxHp = keep.maxHp; p.hp = keep.maxHp; p.items = keep.items.slice(); }
    return p;
  }
  const has = (p, id) => p.items.filter((x) => x === id).length;
  function newRun(d, fl, keepPlayers, coins, keys) {
    const fl0 = genFloor(d, fl);
    G = { d, fl, D: DUNGEONS[d], map: fl0.rooms, room: null, players: [], enemies: [], shots: [], parts: [], pops: [], coins: coins || 0, keys: keys || 0, time: 0, over: false, paused: false, trans: 0, shake: 0, fields: [null, null], fieldT: 0, banner: null, killsTotal: 0, ghost: 0 };
    for (let i = 0; i < 2; i++) G.players.push(mkPlayer(i, cfg.hero[i], cfg.easy[i], i === 1 && cfg.cpu, keepPlayers && keepPlayers[i]));
    enterRoom(fl0.start, null);
    G.banner = { t: G.time, txt: G.D.n + " · Kat " + (fl + 1) };
    cfg.run = { d, fl, players: G.players.map((p) => ({ maxHp: p.maxHp, items: p.items })), coins: G.coins, keys: G.keys, hero: cfg.hero.slice() }; saveCfg();
  }
  function enterRoom(r, from) {
    G.room = r; r.visited = true; r.seen = true; G.shots = []; G.enemies = []; G.parts = [];
    for (const v of Object.values(DIRS)) { const n = G.map.get((r.x + v[0]) + "," + (r.y + v[1])); if (n) n.seen = true; }
    // oyuncu konumu
    const ent = from ? OPP[from] : null;
    const spot = { n: [480, 96], s: [480, 504], w: [80, 288], e: [880, 288] };
    G.players.forEach((p, i) => { const s = ent ? spot[ent] : [440 + i * 80, 288]; const off = ent === "n" || ent === "s" ? [i ? 30 : -30, 0] : [0, i ? 30 : -30]; p.x = s[0] + (ent ? off[0] : 0); p.y = s[1] + (ent ? off[1] : 0); p.vx = p.vy = 0; });
    if (!r.cleared) spawnEnemies(r, ent);
    G.fields = [null, null]; G.fieldT = 0;
    if (r.type === "boss" && !r.cleared) { G.banner = { t: G.time, txt: EN[G.D.boss].n + "!", boss: true }; sfx.roar(); G.shake = .6; }
    if (r.type === "treasure") G.banner = { t: G.time, txt: "Hazine odası!" };
    if (r.type === "shop") G.banner = { t: G.time, txt: "Dükkân" };
  }
  function freeSpot(minFrom, far) {
    for (let k = 0; k < 200; k++) { const x = ri(2, COLS - 3), y = ri(2, ROWS - 3); if (G.room.grid[y][x] !== ".") continue; const px = x * TS + 24, py = y * TS + 24; if (minFrom && G.players.some((p) => Math.hypot(p.x - px, p.y - py) < far)) continue; return { x: px, y: py }; }
    return { x: 480, y: 288 };
  }
  const gf = () => G.d * 3 + G.fl; // genel kat no 0..8
  function spawnEnemies(r, ent) {
    if (r.type === "boss") { addEnemy(G.D.boss, 480, ent === "n" ? 400 : 180); return; }
    const n = 3 + Math.min(4, Math.floor(gf() * .6)) + ri(0, 1);
    for (let i = 0; i < n; i++) { const s = freeSpot(true, 230); addEnemy(pick(G.D.pool), s.x, s.y); }
  }
  function addEnemy(k, x, y) {
    const E = EN[k], sc = E.boss ? 1 + G.fl * 0 : 1 + gf() * .11;
    const e = { k, E, x, y, r: E.r, hp: Math.ceil(E.hp * sc), max: Math.ceil(E.hp * sc), vx: 0, vy: 0, t: rnd(0, 2), cd: rnd(1, 2.5), st: 0, frz: 0, flash: 0, ph: 0, born: G.time, phase: 0, kb: { x: 0, y: 0 } };
    G.enemies.push(e); return e;
  }

  /* ---------- girdi ---------- */
  const keys = {}, stickV = [{ x: 0, y: 0 }, { x: 0, y: 0 }], btnHold = [{ a: false, s: false }, { a: false, s: false }], spP = [0, 0];
  const KM = { KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0], ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0] };
  const ATK = { KeyF: 0, Space: 0, Enter: 1, NumpadEnter: 1, KeyL: 1 }, SPC = { KeyG: 0, ShiftRight: 1, KeyK: 1, Numpad0: 1 };
  addEventListener("keydown", (e) => {
    if (e.target && e.target.tagName === "INPUT") return;
    if (KM[e.code] || e.code in ATK || e.code in SPC) e.preventDefault();
    if (!keys[e.code] && e.code in SPC) spP[SPC[e.code]]++;
    keys[e.code] = true;
    if ((e.code === "KeyP" || e.code === "Escape") && G && !G.over && $("setup").hidden && $("card").hidden) togglePause();
  });
  addEventListener("keyup", (e) => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  function vec(i) { let x = 0, y = 0; for (const k in KM) if (keys[k] && KM[k][0] === i) { x += KM[k][1]; y += KM[k][2]; } x += stickV[i].x; y += stickV[i].y; const m = Math.hypot(x, y); return m > 1 ? { x: x / m, y: y / m } : { x, y }; }
  const atkHeld = (i) => { for (const k in ATK) if (ATK[k] === i && keys[k]) return true; return btnHold[i].a; };
  document.querySelectorAll(".stick").forEach((el) => { const i = +el.dataset.p, knob = el.querySelector("i"); let id = null;
    const set = (e) => { const r = el.getBoundingClientRect(); if (!r.width) return; let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } stickV[i] = { x: dx, y: dy }; knob.style.transform = "translate(" + dx * 60 + "%," + dy * 60 + "%)"; };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); id = e.pointerId; try { el.setPointerCapture(id); } catch (x) {} set(e); });
    el.addEventListener("pointermove", (e) => { if (e.pointerId === id) set(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; stickV[i] = { x: 0, y: 0 }; knob.style.transform = ""; }; el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); });
  document.querySelectorAll(".act").forEach((b) => { const i = +b.dataset.p, a = b.dataset.a;
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); if (a === "s") spP[i]++; else btnHold[i].a = true; b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
    const off = () => { if (a === "a") btnHold[i].a = false; b.classList.remove("on"); }; b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("lostpointercapture", off); });

  /* ---------- çarpışma ---------- */
  const tileAt = (x, y) => { const c = Math.floor(x / TS), r = Math.floor(y / TS); if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return "#"; return G.room.grid[r][c]; };
  const doorsOpen = () => G.room.cleared && G.enemies.length === 0;
  function blocks(ch, who) {
    if (ch === "#" || ch === "r" || ch === "b") return true;
    if (ch === "w") return !who || !who.fly;
    if (ch === "D") return !(who && who.side === "p" && doorsOpen());
    return false;
  }
  function moveBody(o, dx, dy, who) {
    const r = o.r - 2;
    const test = (x, y) => { for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, -r], [0, r], [-r, 0], [r, 0]]) if (blocks(tileAt(x + ox, y + oy), who)) return true; return false; };
    let hit = false;
    if (dx && !test(o.x + dx, o.y)) o.x += dx; else if (dx) hit = true;
    if (dy && !test(o.x, o.y + dy)) o.y += dy; else if (dy) hit = true;
    return hit;
  }
  // akış alanı (BFS) — canavarlar ve bilgisayar arkadaş için
  function field(tx, ty) {
    const d = new Int16Array(COLS * ROWS).fill(-1), q = [], c0 = clamp(Math.floor(tx / TS), 0, COLS - 1), r0 = clamp(Math.floor(ty / TS), 0, ROWS - 1);
    d[r0 * COLS + c0] = 0; q.push(c0, r0);
    for (let h = 0; h < q.length; h += 2) { const c = q[h], r = q[h + 1], v = d[r * COLS + c]; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue; const ch = G.room.grid[nr][nc]; if (ch !== "." ) continue; if (d[nr * COLS + nc] >= 0) continue; d[nr * COLS + nc] = v + 1; q.push(nc, nr); } }
    return d;
  }
  function flowDir(f, x, y) {
    const c = Math.floor(x / TS), r = Math.floor(y / TS), v = f[r * COLS + c]; if (v < 0) return null;
    let best = null, bv = v;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue; const nv = f[nr * COLS + nc]; if (nv < 0) continue; if (dx && dy && (f[r * COLS + nc] < 0 || f[nr * COLS + c] < 0)) continue; if (nv < bv) { bv = nv; best = [dx, dy]; } }
    if (!best) return null;
    const tx = (c + best[0]) * TS + 24, ty = (r + best[1]) * TS + 24, m = Math.hypot(tx - x, ty - y) || 1; return { x: (tx - x) / m, y: (ty - y) / m };
  }

  /* ---------- savaş ---------- */
  const alive = () => G.players.filter((p) => !p.down);
  function nearestEnemy(p, range) { let b = null, bd = range || 1e9; for (const e of G.enemies) { if (e.dead) continue; const d = dist(p, e) - e.r; if (d < bd) { bd = d; b = e; } } return b; }
  function dmgOf(p) { return 1 + has(p, "guc"); }
  function attack(p) {
    const H0 = HEROES[p.hero], tgt = nearestEnemy(p, p.hero === "sovalye" ? 160 : 560);
    let ax = p.face.x, ay = p.face.y; if (tgt) { const m = Math.hypot(tgt.x - p.x, tgt.y - p.y) || 1; ax = (tgt.x - p.x) / m; ay = (tgt.y - p.y) / m; }
    p.aim = { x: ax, y: ay }; p.atkT = G.time;
    const twin = has(p, "cift") > 0, dmg = dmgOf(p);
    if (p.hero === "sovalye") {
      sfx.swing(); const R = twin ? 84 : 66, arc = twin ? 2.4 : 1.8, a0 = Math.atan2(ay, ax);
      p.swing = { a: a0, t: G.time, R, arc };
      for (const e of G.enemies) { if (e.dead) continue; const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); if (d - e.r > R) continue; let da = Math.atan2(dy, dx) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > arc / 2 + .25 && d > e.r + 12) continue; hurtEnemy(e, dmg + 1, ax, ay, 220, p); }
      for (const [k, cr] of G.room.crates) { const [c, r] = k.split(",").map(Number); if (Math.hypot(c * TS + 24 - p.x, r * TS + 24 - p.y) < R + 10) breakCrate(c, r); }
      breakCratesNear(p.x + ax * 40, p.y + ay * 40, 30);
    } else {
      const sp = p.hero === "buyucu" ? 520 : 720, kind = p.hero === "buyucu" ? "bolt" : "arrow";
      (p.hero === "buyucu" ? sfx.bolt : sfx.arrow)();
      const angs = twin ? [-.13, .13] : [0];
      for (const o of angs) { const a = Math.atan2(ay, ax) + o; G.shots.push({ x: p.x + Math.cos(a) * 16, y: p.y + Math.sin(a) * 16, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: kind === "bolt" ? 8 : 6, dmg, side: "p", kind, pierce: kind === "arrow" ? 1 : 0, life: 1.2, hitSet: new Set(), owner: p }); }
    }
  }
  function special(p) {
    const H0 = HEROES[p.hero]; p.sp = H0.sc; const dmg = dmgOf(p);
    if (p.hero === "sovalye") { sfx.dash(); const t = nearestEnemy(p, 300); let ax = p.face.x, ay = p.face.y; if (t) { const m = Math.hypot(t.x - p.x, t.y - p.y) || 1; ax = (t.x - p.x) / m; ay = (t.y - p.y) / m; } p.dash = .26; p.dashV = { x: ax * 900, y: ay * 900 }; p.inv = Math.max(p.inv, .4); p.dashHit = new Set(); }
    else if (p.hero === "buyucu") { sfx.nova(); for (const e of G.enemies) if (!e.dead && dist(p, e) - e.r < 150) { hurtEnemy(e, dmg + 1, e.x - p.x, e.y - p.y, 260, p); e.frz = 2.2; } for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; G.parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, life: .45, t: 0, col: "#BFEFFF", s: 5 }); } G.shake = .2; }
    else { sfx.fan(); const t = nearestEnemy(p, 600); let a0 = Math.atan2(p.face.y, p.face.x); if (t) a0 = Math.atan2(t.y - p.y, t.x - p.x); for (let k = -4; k <= 4; k++) { const a = a0 + k * .17; G.shots.push({ x: p.x, y: p.y, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, r: 6, dmg: dmg + 1, side: "p", kind: "arrow", pierce: 2, life: 1, hitSet: new Set(), owner: p, gold: true }); } }
  }
  function hurtEnemy(e, n, kx, ky, kb, p) {
    if (e.dead) return; e.hp -= n; e.flash = G.time; sfx.hit();
    const m = Math.hypot(kx, ky) || 1; if (!e.E.boss) { e.kb.x += kx / m * kb; e.kb.y += ky / m * kb; }
    G.pops.push({ x: e.x, y: e.y - e.r - 6, t: String(n), col: "#FFE07A", time: G.time });
    if (e.hp <= 0) killEnemy(e, p);
  }
  function killEnemy(e, p) {
    e.dead = true; sfx.die(); G.killsTotal++;
    burst(e.x, e.y, e.E.col, e.E.boss ? 60 : 14, e.E.boss ? 380 : 200);
    if (p) { p.kills++; if (has(p, "vampir") && p.kills % 10 === 0) { p.hp = Math.min(p.maxHp, p.hp + 1); G.pops.push({ x: p.x, y: p.y - 30, t: "+½❤", col: "#FF8A9A", time: G.time }); } }
    if (e.k === "balcik") for (let i = 0; i < 2; i++) { const m = addEnemy("mini", e.x + (i ? 12 : -12), e.y); m.kb.x = (i ? 1 : -1) * 200; }
    if (e.E.boss) { G.shake = 1; sfx.boom(); bossDown(e); return; }
    const r = Math.random();
    if (r < .3) drop("coin", e.x, e.y); else if (r < .4) drop("heart", e.x, e.y);
  }
  function drop(k, x, y) { G.room.pickups.push({ k, x, y, t: G.time, vy: -120, z: 0 }); }
  function breakCratesNear(x, y, rad) { const c = Math.floor(x / TS), r = Math.floor(y / TS); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const cc = c + dx, rr = r + dy; if (cc < 0 || rr < 0 || cc >= COLS || rr >= ROWS) continue; if (G.room.grid[rr][cc] === "b" && Math.hypot(cc * TS + 24 - x, rr * TS + 24 - y) < rad + 30) breakCrate(cc, rr); } }
  function breakCrate(c, r) { if (G.room.grid[r][c] !== "b") return; G.room.grid[r][c] = "."; burst(c * TS + 24, r * TS + 24, "#B07840", 12, 180); sfx.hit(); const k = Math.random(); if (k < .45) drop("coin", c * TS + 24, r * TS + 24); else if (k < .6) drop("heart", c * TS + 24, r * TS + 24); G.fields = [null, null]; }
  function hurtPlayer(p, n) {
    if (p.down || p.inv > 0 || G.over) return;
    p.hp -= n; p.inv = 1; sfx.hurt(); G.shake = Math.max(G.shake, .25); burst(p.x, p.y, "#FF6A6A", 10, 180);
    if (p.hp <= 0) { p.hp = 0; p.down = true; p.rev = 0; sfx.down(); G.pops.push({ x: p.x, y: p.y - 30, t: "Yardım!", col: "#FFB0B0", time: G.time }); if (alive().length === 0) fail(); }
  }
  function burst(x, y, col, n, sp) { if (fast) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = rnd(sp * .3, sp); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.3, .7), t: 0, col, s: rnd(2, 5) }); } }
  function eShot(e, a, sp, kind, r) { G.shots.push({ x: e.x + Math.cos(a) * e.r * .8, y: e.y + Math.sin(a) * e.r * .8, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: r || 7, dmg: 1, side: "e", kind, life: 3.5 }); }
  function nearestPlayer(e) { let b = null, bd = 1e9; for (const p of G.players) { if (p.down) continue; const d = dist(p, e); if (d < bd) { bd = d; b = p; } } return b; }

  /* ---------- güncelleme ---------- */
  function updatePlayer(p, dt) {
    const H0 = HEROES[p.hero]; p.t += dt;
    if (p.down) {
      const o = G.players[1 - p.i];
      if (!o.down && dist(o, p) < 56) { p.rev += dt; if (p.rev >= 1.4) { p.down = false; p.hp = Math.max(2, Math.floor(p.maxHp / 3)); p.inv = 1.5; sfx.revive(); G.pops.push({ x: p.x, y: p.y - 30, t: "Kalktı!", col: "#9AF0A0", time: G.time }); } }
      else p.rev = Math.max(0, p.rev - dt * .5);
      return;
    }
    let mv, wantAtk, wantSp = false;
    if (p.cpu) { const c = cpuThink(p, dt); mv = c.mv; wantAtk = c.atk; wantSp = c.sp; }
    else { mv = vec(p.i); wantAtk = atkHeld(p.i); if (spP[p.i] > 0) { wantSp = true; spP[p.i] = 0; } }
    if (p.easy && G.enemies.some((e) => !e.dead && dist(p, e) < (p.hero === "sovalye" ? 110 : 420))) wantAtk = true;
    const spd = H0.sp * (1 + .14 * has(p, "hiz"));
    if (p.dash > 0) { p.dash -= dt; moveBody(p, p.dashV.x * dt, p.dashV.y * dt, p); for (const e of G.enemies) if (!e.dead && !p.dashHit.has(e) && dist(p, e) < e.r + p.r + 10) { p.dashHit.add(e); hurtEnemy(e, dmgOf(p) + 1, p.dashV.x, p.dashV.y, 420, p); } breakCratesNear(p.x, p.y, 20); if (Math.random() < .6) G.parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .3, t: 0, col: "rgba(255,200,200,.6)", s: 9 }); }
    else {
      const tvx = mv.x * spd, tvy = mv.y * spd; p.vx = lerp(p.vx, tvx, Math.min(1, dt * 14)); p.vy = lerp(p.vy, tvy, Math.min(1, dt * 14));
      if (Math.hypot(mv.x, mv.y) > .2) { const m = Math.hypot(mv.x, mv.y); p.face = { x: mv.x / m, y: mv.y / m }; }
      moveBody(p, p.vx * dt, p.vy * dt, p);
    }
    p.atk -= dt; p.sp -= dt; p.inv -= dt;
    if (wantAtk && p.atk <= 0) { p.atk = H0.cd * Math.pow(.8, has(p, "el")); attack(p); }
    if (wantSp && p.sp <= 0 && (G.enemies.length || p.hero !== "sovalye")) special(p);
    // küreler
    const nk = has(p, "kure"); if (nk) for (let k = 0; k < nk; k++) { const a = G.time * 3 + k * Math.PI, ox = p.x + Math.cos(a) * 46, oy = p.y + Math.sin(a) * 46; for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - ox, e.y - oy) < e.r + 9 && (!e.orbT || G.time - e.orbT > .4)) { e.orbT = G.time; hurtEnemy(e, 1, e.x - p.x, e.y - p.y, 120, p); } for (const s of G.shots) if (s.side === "e" && Math.hypot(s.x - ox, s.y - oy) < s.r + 9) s.life = 0; }
    // eşyalar
    const mag = has(p, "miknatis") ? 170 : 40;
    for (const k of G.room.pickups) {
      if (k.got) continue; const d = Math.hypot(k.x - p.x, k.y - p.y);
      if ((k.k === "coin" || k.k === "heart") && d < mag && d > 4 && (k.k !== "heart" || p.hp < p.maxHp)) { k.x += (p.x - k.x) / d * 300 * dt; k.y += (p.y - k.y) / d * 300 * dt; }
      if (d < 26) {
        if (k.k === "coin") { k.got = true; G.coins++; sfx.coin(); }
        else if (k.k === "heart" && p.hp < p.maxHp) { k.got = true; p.hp = Math.min(p.maxHp, p.hp + 2); sfx.heart(); G.pops.push({ x: p.x, y: p.y - 30, t: "+❤", col: "#FF8A9A", time: G.time }); }
        else if (k.k === "key") { k.got = true; G.keys++; sfx.key(); G.pops.push({ x: p.x, y: p.y - 30, t: "Anahtar!", col: "#FFE07A", time: G.time }); }
      }
    }
    G.room.pickups = G.room.pickups.filter((k) => !k.got);
    roomInteract(p);
  }
  function roomInteract(p) {
    const r = G.room;
    // hazine kaideleri
    if (r.type === "treasure" && r.ped) r.ped.forEach((it, i) => { if (!it) return; const px = 400 + i * 160, py = 288; if (Math.hypot(p.x - px, p.y - py) < 34 && !(p.took && p.took === r)) { giveItem(p, it); r.ped[i] = null; p.took = r; const o = G.players[1 - p.i]; if (o.cpu) { const j = r.ped.findIndex(Boolean); if (j >= 0) { giveItem(o, r.ped[j]); r.ped[j] = null; o.took = r; } } } });
    // dükkân
    if (r.type === "shop") r.shop.forEach((s, i) => { if (s.sold) return; const px = 330 + i * 150, py = 300; if (Math.hypot(p.x - px, p.y - py) < 30) { if (G.time - (s.tried || 0) < 1.2) return; s.tried = G.time; if (G.coins < s.price) { sfx.no(); G.pops.push({ x: px, y: py - 40, t: "Altın yetmiyor", col: "#FFB0B0", time: G.time }); return; } G.coins -= s.price; s.sold = true; sfx.buy(); if (s.k === "heart") { for (const q of G.players) { q.hp = q.maxHp; if (q.down) { q.down = false; q.hp = q.maxHp; } } G.pops.push({ x: px, y: py - 40, t: "Herkes iyileşti!", col: "#FF8A9A", time: G.time }); } else if (s.k === "key") { G.keys++; sfx.key(); } else giveItem(p, s.it); } });
    // merdiven
    if (r.type === "stairs" && r.cleared && Math.hypot(p.x - 480, p.y - 288) < 34 && !G.over) nextFloor();
    // kapılar
    if (!doorsOpen()) return;
    const exits = { n: p.y < 30, s: p.y > ROWS * TS - 30, w: p.x < 30, e: p.x > COLS * TS - 30 };
    for (const k in exits) if (exits[k] && r.doors[k]) { const n = G.map.get((r.x + DIRS[k][0]) + "," + (r.y + DIRS[k][1])); if (!n) continue;
      if (n.locked) { if (G.keys > 0) { G.keys--; n.locked = false; sfx.open(); } else { if (G.time - (G.lockMsg || 0) > 1.5) { G.lockMsg = G.time; G.pops.push({ x: p.x, y: p.y - 30, t: "Anahtar lazım!", col: "#FFE07A", time: G.time }); sfx.no(); } p.x = clamp(p.x, 34, COLS * TS - 34); p.y = clamp(p.y, 34, ROWS * TS - 34); continue; } }
      G.trans = .3; sfx.door(); for (const q of G.players) q.took = null; enterRoom(n, k); return; }
  }
  function giveItem(p, it) {
    p.items.push(it.id); sfx.item();
    if (it.id === "kalp") { p.maxHp += 2; p.hp = p.maxHp; }
    G.banner = { t: G.time, txt: p.name + ": " + it.n, sub: it.d };
    burst(p.x, p.y, "#FFE07A", 26, 260);
  }
  function cpuThink(p, dt) {
    const o = G.players[1 - p.i], out = { mv: { x: 0, y: 0 }, atk: false, sp: false };
    p.cpuT = (p.cpuT || 0) - dt;
    let goal = null, keep = 0;
    const t = nearestEnemy(p, 2000);
    if (o.down) goal = o;
    else if (t) { goal = t; keep = p.hero === "sovalye" ? 30 : 200; out.atk = dist(p, t) < (p.hero === "sovalye" ? 110 : 520); out.sp = dist(p, t) < (p.hero === "okcu" ? 400 : 140) && Math.random() < .02; }
    else if (G.room.type === "treasure" && G.room.ped && G.room.ped.some(Boolean)) goal = o;
    else goal = o, keep = 70;
    if (goal) {
      const d = dist(p, goal);
      if (d > keep + 20) { if (p.cpuT <= 0 || !p.cpuF) { p.cpuF = field(goal.x, goal.y); p.cpuT = .3; } const fd = flowDir(p.cpuF, p.x, p.y); if (fd) out.mv = fd; else { out.mv = { x: (goal.x - p.x) / d, y: (goal.y - p.y) / d }; } }
      else if (keep > 60 && d < keep - 60 && t) { out.mv = { x: (p.x - goal.x) / d, y: (p.y - goal.y) / d }; }
      // mermiden kaç
      for (const s of G.shots) if (s.side === "e" && Math.hypot(s.x - p.x, s.y - p.y) < 70) { out.mv = { x: -s.vy / 300, y: s.vx / 300 }; break; }
    }
    return out;
  }
  function updateEnemy(e, dt) {
    if (e.dead) return;
    const E = e.E; e.t += dt; e.cd -= dt;
    // geri tepme
    if (e.kb.x || e.kb.y) { moveBody(e, e.kb.x * dt, e.kb.y * dt, E.fly ? { fly: true } : null); e.kb.x *= Math.pow(.002, dt); e.kb.y *= Math.pow(.002, dt); if (Math.abs(e.kb.x) + Math.abs(e.kb.y) < 5) e.kb.x = e.kb.y = 0; }
    if (e.frz > 0) { e.frz -= dt; return; }
    if (G.time - e.born < .5) return;
    const p = nearestPlayer(e); if (!p) return;
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
    const chase = (sp) => { const f = G.fields[p.i]; const fd = f && flowDir(f, e.x, e.y); const v = fd && d > 70 ? fd : { x: dx / d, y: dy / d }; moveBody(e, v.x * sp * dt, v.y * sp * dt, E.fly ? { fly: true } : null); };
    switch (E.ai) {
      case "hop": { e.ph += dt; const k = (e.ph % 1.1) / 1.1; if (k < .45) chase(E.sp * 2.2 * Math.sin(k / .45 * Math.PI)); e.hopZ = k < .45 ? Math.sin(k / .45 * Math.PI) * 10 : 0; break; }
      case "flutter": { e.ang = (e.ang || Math.random() * TAU) + rnd(-3, 3) * dt; const vx = dx / d * .7 + Math.cos(e.ang) * .7, vy = dy / d * .7 + Math.sin(e.ang) * .7; moveBody(e, vx * E.sp * dt, vy * E.sp * dt, { fly: true }); break; }
      case "turret": { if (e.cd <= 0) { e.cd = 2.6; for (let k = 0; k < 8; k++) eShot(e, k / 8 * TAU + e.t, 170, "spore", 8); sfx.shoot(); } break; }
      case "ghost": { e.x += dx / d * E.sp * dt; e.y += dy / d * E.sp * dt; e.x = clamp(e.x, 30, W - 30); e.y = clamp(e.y, 30, ROWS * TS - 30); break; }
      case "dash": { if (e.st > 0) { e.st -= dt; moveBody(e, e.dv.x * dt, e.dv.y * dt); } else if (e.cd <= 0) { e.cd = 1.8; e.st = .4; e.dv = { x: dx / d * 380, y: dy / d * 380 }; } else chase(E.sp * .4); break; }
      case "chase": { if (d > (E.shoot ? 150 : 0)) chase(E.sp); if (E.shoot && e.cd <= 0 && d < 520) { e.cd = rnd(2.2, 3); const a = Math.atan2(dy, dx); if (E.shoot === "bone") eShot(e, a, 260, "bone", 7); else for (const o of [-.3, 0, .3]) eShot(e, a + o, 230, "fire", 8); sfx.shoot(); } break; }
      case "bossSlime": bossSlime(e, p, dt, dx, dy, d); break;
      case "bossSkel": bossSkel(e, p, dt, dx, dy, d); break;
      case "bossDragon": bossDragon(e, p, dt, dx, dy, d); break;
    }
    // temas hasarı
    for (const q of G.players) if (!q.down && dist(q, e) < q.r + e.r - 4 && !(e.hopZ > 6)) hurtPlayer(q, E.dmg);
  }
  function bossSlime(e, p, dt, dx, dy, d) {
    if (!e.jump) { e.jump = { t: 0, x0: e.x, y0: e.y, x1: e.x, y1: e.y, wait: 1.2 }; }
    const J = e.jump; J.t += dt;
    if (J.t < J.wait) { e.hopZ = 0; e.squash = Math.sin(J.t * 8) * .05; }
    else if (J.t < J.wait + .8) { if (!J.set) { J.set = true; J.x0 = e.x; J.y0 = e.y; J.x1 = clamp(p.x, 90, W - 90); J.y1 = clamp(p.y, 110, ROWS * TS - 90); } const k = (J.t - J.wait) / .8; e.x = lerp(J.x0, J.x1, k); e.y = lerp(J.y0, J.y1, k); e.hopZ = Math.sin(k * Math.PI) * 90; }
    else { e.hopZ = 0; G.shake = .4; sfx.boom(); const n = e.hp < e.max / 2 ? 14 : 10; for (let k = 0; k < n; k++) eShot(e, k / n * TAU, 190, "slime", 9); burst(e.x, e.y + 20, "#4AC83A", 20, 260); e.jump = { t: 0, wait: e.hp < e.max / 2 ? .7 : 1.1 };
      if (e.hp < e.max / 2 && !e.split) { e.split = true; for (let k = 0; k < 3; k++) addEnemy("balcik", e.x + rnd(-80, 80), e.y + rnd(-40, 40)); } }
  }
  function bossSkel(e, p, dt, dx, dy, d) {
    if (d > 120) moveBody(e, dx / d * e.E.sp * dt, dy / d * e.E.sp * dt);
    if (e.cd <= 0) {
      e.phase = (e.phase + 1) % 3; const rage = e.hp < e.max / 2;
      if (e.phase === 0) { const n = rage ? 16 : 12; for (let k = 0; k < n; k++) eShot(e, k / n * TAU + e.t, 200, "bone", 8); sfx.shoot(); e.cd = rage ? 1.6 : 2.2; }
      else if (e.phase === 1) { const cnt = G.enemies.filter((x) => !x.dead && x.k === "iskelet").length; if (cnt < (rage ? 4 : 3)) { for (let k = 0; k < 2; k++) { const s = freeSpot(true, 120); addEnemy("iskelet", s.x, s.y); burst(s.x, s.y, "#E8E4D8", 14, 160); } } e.cd = 1.8; sfx.roar(); }
      else { const a = Math.atan2(dy, dx); for (const o of [-.25, 0, .25]) eShot(e, a + o, 300, "bone", 8); if (rage) setTimeout(() => { if (!e.dead && G) for (const o of [-.12, .12]) eShot(e, Math.atan2(p.y - e.y, p.x - e.x) + o, 300, "bone", 8); }, 350); e.cd = 1.5; sfx.shoot(); }
    }
  }
  function bossDragon(e, p, dt, dx, dy, d) {
    e.x += Math.sin(e.t * .5) * 90 * dt; e.x = clamp(e.x, 120, W - 120); e.y = lerp(e.y, 150, dt);
    const rage = e.hp < e.max / 2;
    if (e.breath > 0) { e.breath -= dt; e.ba += e.bs * dt; e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = .085; eShot(e, e.ba + rnd(-.06, .06), 250, "fire", 9); } if (e.breath <= 0) e.cd = 1.2; return; }
    if (e.cd <= 0) {
      e.phase = (e.phase + 1) % 3;
      if (e.phase === 0) { const a = Math.atan2(dy, dx), n = rage ? 7 : 5; for (let k = 0; k < n; k++) eShot(e, a + (k - (n - 1) / 2) * .2, 280, "fire", 10); sfx.shoot(); e.cd = 1.6; }
      else if (e.phase === 1) { e.breath = rage ? 2.4 : 1.8; e.ba = Math.PI * .2; e.bs = (Math.PI * .6) / e.breath * (Math.random() < .5 ? 1 : 1); if (Math.random() < .5) { e.ba = Math.PI * .8; e.bs = -e.bs; } sfx.roar(); }
      else { for (let k = 0; k < (rage ? 3 : 2); k++) { const s = freeSpot(true, 150); addEnemy(rage ? "atesyarasa" : "semender", s.x, s.y); } e.cd = 2; }
    }
  }
  function updateShots(dt) {
    for (const s of G.shots) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      const ch = tileAt(s.x, s.y);
      if (ch === "#" || ch === "r" || ch === "D") { s.life = 0; burst(s.x, s.y, s.side === "p" ? "#BFE0FF" : "#FFB070", 4, 100); continue; }
      if (ch === "b") { if (s.side === "p") breakCrate(Math.floor(s.x / TS), Math.floor(s.y / TS)); s.life = 0; continue; }
      if (s.side === "p") { for (const e of G.enemies) { if (e.dead || s.hitSet.has(e)) continue; if (Math.hypot(e.x - s.x, e.y - s.y) < e.r + s.r) { s.hitSet.add(e); hurtEnemy(e, s.dmg, s.vx, s.vy, 150, s.owner); if (s.pierce-- <= 0) { s.life = 0; break; } } } }
      else { for (const p of G.players) if (!p.down && Math.hypot(p.x - s.x, p.y - s.y) < p.r + s.r - 3) { hurtPlayer(p, 1); s.life = 0; break; } }
    }
    G.shots = G.shots.filter((s) => s.life > 0);
  }
  function update(dt) {
    if (!G || G.paused || G.over && !G.overT) return;
    G.time += dt; G.shake = Math.max(0, G.shake - dt); G.trans = Math.max(0, G.trans - dt);
    if (G.over) return;
    G.fieldT -= dt; if (G.fieldT <= 0) { G.fieldT = .25; G.fields = G.players.map((p) => p.down ? null : field(p.x, p.y)); }
    for (const p of G.players) updatePlayer(p, dt);
    if (G.trans > .2) return;
    for (const e of G.enemies) updateEnemy(e, dt);
    G.enemies = G.enemies.filter((e) => !e.dead);
    updateShots(dt);
    // oda temizlendi
    if (!G.room.cleared && G.enemies.length === 0) {
      G.room.cleared = true; sfx.open();
      if (G.room.key) { drop("key", 480, 288); G.pops.push({ x: 480, y: 250, t: "Anahtar düştü!", col: "#FFE07A", time: G.time }); }
      else if (Math.random() < .35) drop(Math.random() < .5 ? "heart" : "coin", 480, 288);
      for (const p of G.players) if (p.down) { p.down = false; p.hp = 2; p.inv = 1.5; sfx.revive(); }
    }
    for (const k of G.room.pickups) { if (k.vy || k.z < 0) { k.vy += 600 * dt; k.z = Math.min(0, k.z + k.vy * dt); if (k.z >= 0) k.vy = 0; } }
    for (const q of G.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.pow(.05, dt); q.vy *= Math.pow(.05, dt); }
    G.parts = G.parts.filter((q) => q.t < q.life);
    G.pops = G.pops.filter((q) => G.time - q.time < 1.2);
  }
  function nextFloor() {
    if (G.over) return; sfx.win();
    const keep = G.players.map((p) => ({ maxHp: p.maxHp, items: p.items })), coins = G.coins, keysN = G.keys;
    const d = G.d, fl = G.fl + 1;
    G.over = true;
    showCard(`<h2>Kat ${fl} tamam!</h2><p>Merdivenlerden aşağı iniyorsunuz…</p><p>🪙 ${coins} · 🗝 ${keysN}</p><button class="btn go" id="b1" type="button">Kat ${fl + 1} ▶</button>`, { b1: () => { hideCard(); newRun(d, fl, keep, coins, keysN); } });
  }
  function bossDown(e) {
    G.over = true; sfx.win(); G.shake = 1;
    const d = G.d; cfg.done[d] = true; cfg.unlocked = Math.max(cfg.unlocked, Math.min(3, d + 2)); cfg.run = null; saveCfg();
    const last = d === 2;
    setTimeout(() => showCard(`<h2>${esc(EN[G.D.boss].n)} yenildi!</h2><p>${last ? "Üç zindanı da temizlediniz. Gerçek kahramanlarsınız!" : esc(DUNGEONS[d + 1].n) + " artık açık!"}</p><p>Yenilen canavar: ${G.killsTotal}</p>${last ? "" : '<button class="btn go" id="b1" type="button">Sonraki zindan ▶</button>'}<button class="btn" id="b2" type="button">Menü</button>`,
      { b1: () => { hideCard(); newRun(d + 1, 0); }, b2: () => { hideCard(); openMenu(); } }), fast ? 0 : 1600);
  }
  function fail() {
    G.over = true; sfx.lose();
    const run = cfg.run;
    setTimeout(() => showCard(`<h2>İkiniz de düştünüz!</h2><p>Bu katı baştan deneyin. Eşyalarınız sizde kalır.</p><button class="btn go" id="b1" type="button">Katı tekrar dene ↻</button><button class="btn" id="b2" type="button">Menü</button>`,
      { b1: () => { hideCard(); newRun(run.d, run.fl, run.players, run.coins, run.keys); }, b2: () => { hideCard(); openMenu(); } }), fast ? 0 : 900);
  }

  /* ---------- çizim ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, stroke) { ctx.font = "700 " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = "rgba(10,8,24,.85)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return "rgb(" + clamp(Math.round((n >> 16) * f), 0, 255) + "," + clamp(Math.round((n >> 8 & 255) * f), 0, 255) + "," + clamp(Math.round((n & 255) * f), 0, 255) + ")"; }
  function drawRoom() {
    const D = G.D, g = G.room.grid;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const ch = g[y][x], px = x * TS, py = y * TS;
      if (ch === "#" || ch === "D") continue;
      ctx.fillStyle = D.floor[(x + y) % 2]; ctx.fillRect(px, py, TS, TS);
      if ((x * 7 + y * 13) % 5 === 0) { ctx.fillStyle = "rgba(0,0,0,.1)"; ctx.fillRect(px + 8, py + 10, 10, 6); ctx.fillRect(px + 28, py + 30, 8, 5); }
      if (ch === "w") { ctx.fillStyle = D.water; ctx.fillRect(px, py, TS, TS); ctx.fillStyle = D.lava ? "rgba(255,220,90," + (.35 + .2 * Math.sin(G.time * 3 + x + y)) + ")" : "rgba(255,255,255,.18)"; ctx.fillRect(px + 8 + Math.sin(G.time * 2 + x) * 6, py + 14, 18, 3); ctx.fillRect(px + 20 + Math.cos(G.time * 2 + y) * 6, py + 32, 14, 3); }
    }
    // gölge ve süs
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(TS, TS, (COLS - 2) * TS, 10);
    // duvarlar
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const ch = g[y][x], px = x * TS, py = y * TS;
      if (ch === "#") { ctx.fillStyle = D.wall; ctx.fillRect(px, py, TS, TS); ctx.fillStyle = D.wallT; ctx.fillRect(px, py, TS, 8); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(px + (y % 2 ? 0 : 24), py + 20, 2, 28); ctx.fillRect(px, py + 32, TS, 2); }
      else if (ch === "D") {
        ctx.fillStyle = "#1A1426"; ctx.fillRect(px, py, TS, TS);
        if (!doorsOpen()) { ctx.fillStyle = "#8A8A9A"; for (let k = 0; k < 4; k++) { if (y === 0 || y === ROWS - 1) ctx.fillRect(px + 4 + k * 12, py, 5, TS); else ctx.fillRect(px, py + 4 + k * 12, TS, 5); } }
      }
    }
    // kapı süsleri: kilit, boss
    const r = G.room;
    for (const k in r.doors) { const n = G.map.get((r.x + DIRS[k][0]) + "," + (r.y + DIRS[k][1])); const pos = { n: [480, 24], s: [480, ROWS * TS - 24], w: [24, 288], e: [COLS * TS - 24, 288] }[k];
      if (n.locked) { ctx.fillStyle = "#F2B530"; rr(pos[0] - 14, pos[1] - 12, 28, 24, 5); ctx.fill(); ctx.strokeStyle = "#F2B530"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pos[0], pos[1] - 12, 8, Math.PI, 0); ctx.stroke(); ctx.fillStyle = "#3A2000"; ctx.fillRect(pos[0] - 2, pos[1] - 5, 4, 9); }
      if (n.type === "boss") { txt("💀", pos[0], pos[1], 22, "#fff"); }
      if (n.type === "treasure" && !n.locked) txt("⭐", pos[0], pos[1], 18, "#fff");
      if (n.type === "shop") txt("🪙", pos[0], pos[1], 18, "#fff");
    }
    // kayalar ve sandıklar
    for (let y = 1; y < ROWS - 1; y++) for (let x = 1; x < COLS - 1; x++) {
      const ch = g[y][x], px = x * TS, py = y * TS;
      if (ch === "r") { ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(px + 26, py + 40, 22, 8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = shade(D.wallT, .9); ctx.beginPath(); ctx.moveTo(px + 4, py + 40); ctx.lineTo(px + 10, py + 12); ctx.lineTo(px + 26, py + 4); ctx.lineTo(px + 42, py + 14); ctx.lineTo(px + 46, py + 40); ctx.closePath(); ctx.fill(); ctx.fillStyle = shade(D.wallT, 1.2); ctx.beginPath(); ctx.moveTo(px + 10, py + 12); ctx.lineTo(px + 26, py + 4); ctx.lineTo(px + 30, py + 20); ctx.lineTo(px + 14, py + 24); ctx.closePath(); ctx.fill(); }
      else if (ch === "b") { ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(px + 6, py + 38, 38, 8); ctx.fillStyle = "#B07840"; ctx.fillRect(px + 6, py + 8, 36, 34); ctx.strokeStyle = "#7A4A20"; ctx.lineWidth = 3; ctx.strokeRect(px + 7.5, py + 9.5, 33, 31); ctx.beginPath(); ctx.moveTo(px + 8, py + 10); ctx.lineTo(px + 40, py + 40); ctx.stroke(); }
    }
    // oda tipi süsleri
    if (r.type === "start" && G.fl === 0) { txt(G.D.n, 480, 230, 30, "rgba(255,255,255,.18)"); }
    if (r.type === "stairs") { const op = r.cleared; ctx.fillStyle = op ? "#120E1E" : "rgba(0,0,0,.3)"; rr(450, 258, 60, 60, 6); ctx.fill(); if (op) { ctx.fillStyle = "#5A5070"; for (let k = 0; k < 4; k++) ctx.fillRect(456 + k * 3, 264 + k * 12, 48 - k * 6, 6); txt("Merdiven", 480, 334, 14, "#E8E0FF", "center", 3); } }
    if (r.type === "treasure" && r.ped) r.ped.forEach((it, i) => { const px = 400 + i * 160, py = 288; ctx.fillStyle = "#5A5070"; rr(px - 22, py + 4, 44, 22, 5); ctx.fill(); ctx.fillStyle = "#7A7090"; rr(px - 22, py, 44, 10, 4); ctx.fill(); if (it) { const b = Math.sin(G.time * 3 + i) * 4; ctx.fillStyle = "rgba(255,230,120,.25)"; ctx.beginPath(); ctx.arc(px, py - 20 + b, 24, 0, TAU); ctx.fill(); txt(it.ic, px, py - 20 + b, 28, "#fff"); txt(it.n, px, py + 44, 13, "#FFE07A", "center", 3); txt(it.d, px, py + 60, 11, "#D8D0FF", "center", 3); } });
    if (r.type === "shop") { txt("Tüccar Kurbağa", 480, 160, 18, "#9AF0A0", "center", 4); drawFrog(480, 210); r.shop.forEach((s, i) => { const px = 330 + i * 150, py = 300; ctx.fillStyle = "#6A4A30"; rr(px - 30, py + 6, 60, 22, 5); ctx.fill(); if (!s.sold) { txt(s.k === "heart" ? "💖" : s.k === "key" ? "🗝" : s.it.ic, px, py - 14, 28, "#fff"); txt(s.k === "heart" ? "Herkese can" : s.k === "key" ? "Anahtar" : s.it.n, px, py + 44, 13, "#E8E0FF", "center", 3); txt("🪙 " + s.price, px, py + 62, 14, G.coins >= s.price ? "#FFE07A" : "#A08A8A", "center", 3); } else txt("Satıldı", px, py - 8, 13, "#8A80A0"); }); }
  }
  function drawFrog(x, y) { ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(x, y + 22, 30, 8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#4AA84A"; ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 22, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#C8F0A0"; ctx.beginPath(); ctx.ellipse(x, y + 10, 18, 12, 0, 0, TAU); ctx.fill(); for (const s of [-1, 1]) { ctx.fillStyle = "#4AA84A"; ctx.beginPath(); ctx.arc(x + s * 14, y - 16, 10, 0, TAU); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + s * 14, y - 17, 6, 0, TAU); ctx.fill(); ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(x + s * 14, y - 16, 3, 0, TAU); ctx.fill(); } ctx.fillStyle = "#6A3A8A"; ctx.fillRect(x - 14, y - 34, 28, 6); ctx.fillRect(x - 9, y - 46, 18, 13); }
  function drawHero(p) {
    const H0 = HEROES[p.hero], t = p.t, moving = Math.hypot(p.vx, p.vy) > 30, bob = moving ? Math.abs(Math.sin(t * 12)) * 3 : 0, fx = p.face.x < -.1 ? -1 : 1;
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1.22, 1.22);
    if (p.down) { ctx.globalAlpha = .55; ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 12, 18, 6, 0, 0, TAU); ctx.fill(); ctx.rotate(Math.PI / 2); }
    else { if (p.inv > 0 && Math.floor(G.time * 16) % 2) ctx.globalAlpha = .45; ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 14, 16, 6, 0, 0, TAU); ctx.fill(); }
    ctx.translate(0, -bob); ctx.scale(fx, 1);
    // bacaklar
    const lg = moving ? Math.sin(t * 12) * 4 : 0; ctx.fillStyle = "#3A2A20"; ctx.fillRect(-7 + lg, 6, 6, 9); ctx.fillRect(2 - lg, 6, 6, 9);
    // pelerin / gövde
    if (p.hero === "buyucu") { ctx.fillStyle = H0.dk; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(12, -6); ctx.lineTo(14, 12); ctx.lineTo(-14, 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = H0.col; ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(10, -8); ctx.lineTo(11, 10); ctx.lineTo(-11, 10); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#FFD23F"; ctx.fillRect(-10, 2, 21, 3); }
    else { ctx.fillStyle = H0.dk; ctx.fillRect(-11, -8, 22, 17); ctx.fillStyle = H0.col; ctx.fillRect(-10, -9, 19, 15); if (p.hero === "sovalye") { ctx.fillStyle = "#C8CCD8"; ctx.fillRect(-10, -9, 19, 5); } else { ctx.fillStyle = "#6A4A2A"; ctx.fillRect(-10, 2, 19, 3); } }
    // kafa
    ctx.fillStyle = "#F3C49B"; ctx.beginPath(); ctx.arc(0, -17, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = "#2A1A10"; ctx.beginPath(); ctx.arc(4, -18, 1.8, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(-2, -18, 1.8, 0, TAU); ctx.fill();
    if (p.hero === "sovalye") { ctx.fillStyle = "#B8BCC8"; ctx.beginPath(); ctx.arc(0, -19, 11, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.fillRect(-11, -22, 22, 4); ctx.fillStyle = H0.col; ctx.beginPath(); ctx.moveTo(-2, -30); ctx.quadraticCurveTo(6, -38, 10, -30); ctx.lineTo(2, -28); ctx.fill(); ctx.fillStyle = "#8A8EA0"; ctx.beginPath(); ctx.ellipse(-12, -1, 6, 9, 0, 0, TAU); ctx.fill(); ctx.fillStyle = H0.col; ctx.beginPath(); ctx.ellipse(-12, -1, 3.5, 6, 0, 0, TAU); ctx.fill(); }
    else if (p.hero === "buyucu") { ctx.fillStyle = H0.dk; ctx.beginPath(); ctx.moveTo(-13, -21); ctx.lineTo(13, -21); ctx.lineTo(3, -44); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.arc(2, -30, 2.5, 0, TAU); ctx.fill(); ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(16, -20); ctx.stroke(); ctx.fillStyle = "#8AE0FF"; ctx.beginPath(); ctx.arc(16, -23, 5, 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = H0.dk; ctx.beginPath(); ctx.arc(0, -19, 11, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(-11, -19); ctx.lineTo(-16, -8); ctx.lineTo(-8, -14); ctx.fill(); ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(10, -4, 12, -1.3, 1.3); ctx.stroke(); ctx.strokeStyle = "#E8E0D0"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(12.5, -15.5); ctx.lineTo(12.5, 7.5); ctx.stroke(); }
    ctx.restore();
    // kılıç savuruşu
    if (p.swing && G.time - p.swing.t < .16) { const k = (G.time - p.swing.t) / .16, S = p.swing; ctx.strokeStyle = "rgba(255,255,255," + (1 - k) + ")"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(p.x, p.y - 6, S.R * .8, S.a - S.arc / 2, S.a - S.arc / 2 + S.arc * Math.min(1, k * 1.6)); ctx.stroke(); ctx.strokeStyle = "rgba(255,220,150," + (1 - k) * .6 + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y - 6, S.R, S.a - S.arc / 2, S.a - S.arc / 2 + S.arc * Math.min(1, k * 1.6)); ctx.stroke(); }
    // küreler
    const nk = has(p, "kure"); for (let k = 0; k < nk && !p.down; k++) { const a = G.time * 3 + k * Math.PI; ctx.fillStyle = "#6AC8FF"; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 46, p.y + Math.sin(a) * 46, 8, 0, TAU); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 46 - 2, p.y + Math.sin(a) * 46 - 2, 3, 0, TAU); ctx.fill(); }
    // isim ve kalkma çubuğu
    txt(p.name, p.x, p.y - 60, 12, p.i ? "#8AC8FF" : "#FF9A8A", "center", 3);
    if (p.down) { const k = p.rev / 1.4; ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(p.x - 22, p.y - 36, 44, 7); ctx.fillStyle = "#9AF0A0"; ctx.fillRect(p.x - 22, p.y - 36, 44 * k, 7); txt("Yanına git!", p.x, p.y + 30, 11, "#FFD0D0", "center", 3); }
  }
  function drawEnemy(e) {
    const E = e.E, t = e.t, fl = G.time - e.flash < .1, z = e.hopZ || 0, born = Math.min(1, (G.time - e.born) / .5);
    ctx.save(); ctx.translate(e.x, e.y); if (!E.boss) ctx.scale(1.18, 1.18); ctx.globalAlpha = born * (E.ai === "ghost" ? .7 + .2 * Math.sin(t * 3) : 1);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, e.r * .7, e.r * (1 - z / 200), e.r * .35, 0, 0, TAU); ctx.fill();
    ctx.translate(0, -z); ctx.scale(born, born);
    const col = fl ? "#FFFFFF" : e.frz > 0 ? "#BFEFFF" : E.col, dk = fl ? "#FFFFFF" : shade(E.col, .6), r = e.r;
    const eyes = (y, s, red) => { for (const sx of [-1, 1]) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx * r * .3, y, s, 0, TAU); ctx.fill(); ctx.fillStyle = red ? "#E8201A" : "#1A1020"; ctx.beginPath(); ctx.arc(sx * r * .3, y + .5, s * .55, 0, TAU); ctx.fill(); } };
    switch (E.ai) {
      case "hop": case "bossSlime": { const sq = 1 + (e.squash || 0) + Math.sin(t * 6) * .05; ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(0, r * .15, r * 1.05 * sq, r * .85 / sq, 0, Math.PI, 0); ctx.lineTo(r * 1.05 * sq, r * .5); ctx.lineTo(-r * 1.05 * sq, r * .5); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, r * .1, r * sq, r * .8 / sq, 0, Math.PI, 0); ctx.lineTo(r * sq, r * .45); ctx.lineTo(-r * sq, r * .45); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.45)"; ctx.beginPath(); ctx.ellipse(-r * .4, -r * .35, r * .2, r * .12, -.5, 0, TAU); ctx.fill(); eyes(-r * .1, r * .2, E.boss); if (E.boss) { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(-18, -r * .75); ctx.lineTo(-18, -r * .75 - 16); ctx.lineTo(-8, -r * .75 - 8); ctx.lineTo(0, -r * .75 - 20); ctx.lineTo(8, -r * .75 - 8); ctx.lineTo(18, -r * .75 - 16); ctx.lineTo(18, -r * .75); ctx.closePath(); ctx.fill(); } break; }
      case "flutter": { const w = Math.sin(t * 22) * 8; ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-4, -2); ctx.quadraticCurveTo(-r * 1.4, -r - w, -r * 1.8, w * .4); ctx.quadraticCurveTo(-r, -2, -4, 4); ctx.moveTo(4, -2); ctx.quadraticCurveTo(r * 1.4, -r - w, r * 1.8, w * .4); ctx.quadraticCurveTo(r, -2, 4, 4); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r * .75, 0, TAU); ctx.fill(); eyes(-2, 3, true); break; }
      case "turret": { ctx.fillStyle = "#F0E0C8"; ctx.fillRect(-6, -2, 12, r); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -4, r * 1.1, r * .75, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#fff"; for (const [a, b] of [[-8, -12], [6, -16], [10, -8]]) { ctx.beginPath(); ctx.arc(a, b, 3, 0, TAU); ctx.fill(); } eyes(4, 2.6); break; }
      case "ghost": { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -4, r, Math.PI, 0); ctx.lineTo(r, r * .7); for (let k = 0; k < 4; k++) ctx.lineTo(r - (k + .5) * r / 2, r * .7 - (k % 2 ? 0 : 6) + Math.sin(t * 6 + k) * 2); ctx.lineTo(-r, r * .7); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#2A2A4A"; ctx.beginPath(); ctx.ellipse(-5, -5, 3, 4.5, 0, 0, TAU); ctx.ellipse(5, -5, 3, 4.5, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 5, 3, 4, 0, 0, TAU); ctx.fill(); break; }
      case "dash": { ctx.strokeStyle = dk; ctx.lineWidth = 2.5; for (let k = -1; k <= 1; k++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, k * 4); ctx.lineTo(s * 15, k * 6 - 6 + Math.sin(t * 20 + k) * 2); ctx.lineTo(s * 18, k * 7 + 4); ctx.stroke(); } ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 2, r * .85, r * .7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#E8201A"; for (const [a, b] of [[-4, -4], [4, -4], [-2, -7], [2, -7]]) { ctx.beginPath(); ctx.arc(a, b, 1.8, 0, TAU); ctx.fill(); } break; }
      case "chase": case "bossSkel": {
        if (e.k === "golem") { ctx.fillStyle = dk; ctx.fillRect(-r, -r * .6, r * 2, r * 1.3); ctx.fillStyle = col; ctx.fillRect(-r + 3, -r * .8, r * 2 - 6, r * 1.2); ctx.fillRect(-r - 6, -r * .4, 8, r); ctx.fillRect(r - 2, -r * .4, 8, r); ctx.fillStyle = "#FF8A2A"; ctx.fillRect(-8, -r * .5, 5, 4); ctx.fillRect(4, -r * .5, 5, 4); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(-r + 6, 0, r * 2 - 12, 2); break; }
        if (e.k === "semender") { ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-r, 4); ctx.quadraticCurveTo(-r * 1.8, 0 + Math.sin(t * 8) * 4, -r * 2, -6); ctx.lineTo(-r, -2); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 2, r, r * .65, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(r * .7, -4, r * .55, 0, TAU); ctx.fill(); ctx.fillStyle = "#FFE07A"; for (const a of [-6, 0, 6]) { ctx.beginPath(); ctx.arc(a - 4, -2, 2, 0, TAU); ctx.fill(); } ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(r * .9, -6, 2, 0, TAU); ctx.fill(); break; }
        // iskelet ve iskelet kral
        const s = r / 15; ctx.scale(s, s); const lg = Math.sin(t * 10) * 3;
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, 6); ctx.lineTo(-5 + lg, 15); ctx.moveTo(4, 6); ctx.lineTo(5 - lg, 15); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.stroke();
        ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-6, k * 3 - 3); ctx.lineTo(6, k * 3 - 3); ctx.stroke(); }
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -13, 8, 0, TAU); ctx.fill(); ctx.fillRect(-5, -8, 10, 4);
        ctx.fillStyle = E.boss ? "#E8201A" : "#1A1020"; ctx.beginPath(); ctx.arc(-3, -13, 2.4, 0, TAU); ctx.arc(3, -13, 2.4, 0, TAU); ctx.fill();
        if (E.boss) { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(-8, -20); ctx.lineTo(-8, -28); ctx.lineTo(-4, -24); ctx.lineTo(0, -30); ctx.lineTo(4, -24); ctx.lineTo(8, -28); ctx.lineTo(8, -20); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#6A2A8A"; ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(9, -4); ctx.lineTo(13, 14); ctx.lineTo(-13, 14); ctx.closePath(); ctx.globalAlpha *= .8; ctx.fill(); }
        break; }
      case "bossDragon": {
        const w = Math.sin(t * 4) * 10;
        ctx.fillStyle = dk; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 14, -10); ctx.quadraticCurveTo(s * 70, -60 - w, s * 92, -10 + w * .5); ctx.quadraticCurveTo(s * 60, -14, s * 50, 6); ctx.quadraticCurveTo(s * 30, -2, s * 14, 8); ctx.closePath(); ctx.fill(); }
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 6, 34, 26, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "#F2C080"; ctx.beginPath(); ctx.ellipse(0, 12, 18, 16, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -26, 20, 17, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -10, 13, 10, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "#F2C080"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 10, -38); ctx.lineTo(s * 18, -54); ctx.lineTo(s * 16, -36); ctx.fill(); }
        ctx.fillStyle = "#FFE07A"; ctx.beginPath(); ctx.ellipse(-8, -28, 4, 5, 0, 0, TAU); ctx.ellipse(8, -28, 4, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#000"; ctx.fillRect(-9, -32, 2, 8); ctx.fillRect(7, -32, 2, 8);
        if (e.breath > 0) { ctx.fillStyle = "rgba(255,180,60,.8)"; ctx.beginPath(); ctx.arc(0, -10, 8 + Math.random() * 4, 0, TAU); ctx.fill(); }
        break; }
    }
    ctx.restore();
    if (!E.boss && e.hp < e.max) { ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(e.x - 16, e.y - e.r - 14 - z, 32, 5); ctx.fillStyle = "#FF6A5A"; ctx.fillRect(e.x - 16, e.y - e.r - 14 - z, 32 * e.hp / e.max, 5); }
  }
  function drawShot(s) {
    if (s.kind === "bolt") { ctx.fillStyle = "rgba(120,200,255,.35)"; ctx.beginPath(); ctx.arc(s.x, s.y, 13, 0, TAU); ctx.fill(); ctx.fillStyle = "#DFF4FF"; ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, TAU); ctx.fill(); }
    else if (s.kind === "arrow") { const a = Math.atan2(s.vy, s.vx); ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a); ctx.strokeStyle = s.gold ? "#FFD23F" : "#E8D8B0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(8, 0); ctx.stroke(); ctx.fillStyle = "#C8C8D8"; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(5, -4); ctx.lineTo(5, 4); ctx.fill(); ctx.restore(); }
    else { const col = { spore: "#F0A0D0", bone: "#F0ECE0", fire: "#FF8A2A", slime: "#7AE85A" }[s.kind] || "#fff"; ctx.fillStyle = s.kind === "fire" ? "rgba(255,140,40,.35)" : "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 4, 0, TAU); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function drawPickup(k) {
    const y = k.y + (k.z || 0) + Math.sin(G.time * 4 + k.x) * 2;
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(k.x, k.y + 10, 9, 3, 0, 0, TAU); ctx.fill();
    if (k.k === "coin") { ctx.fillStyle = "#F2B530"; ctx.beginPath(); ctx.ellipse(k.x, y, 8 * Math.abs(Math.cos(G.time * 4 + k.x)) + 2, 9, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "#9A6A10"; ctx.lineWidth = 1.5; ctx.stroke(); }
    else if (k.k === "heart") { ctx.fillStyle = "#FF4A6A"; ctx.beginPath(); ctx.moveTo(k.x, y + 8); ctx.bezierCurveTo(k.x - 14, y - 2, k.x - 6, y - 12, k.x, y - 4); ctx.bezierCurveTo(k.x + 6, y - 12, k.x + 14, y - 2, k.x, y + 8); ctx.fill(); }
    else if (k.k === "key") { ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(k.x - 6, y, 6, 0, TAU); ctx.moveTo(k.x, y); ctx.lineTo(k.x + 14, y); ctx.moveTo(k.x + 10, y); ctx.lineTo(k.x + 10, y + 6); ctx.stroke(); }
  }
  function hearts(p, x, y, right) {
    const n = Math.ceil(p.maxHp / 2);
    for (let i = 0; i < n; i++) { const hx = right ? x - i * 19 : x + i * 19, v = clamp(p.hp - i * 2, 0, 2);
      ctx.fillStyle = "#3A2030"; heartPath(hx, y, 7.5); ctx.fill();
      if (v > 0) { ctx.save(); heartPath(hx, y, 7.5); ctx.clip(); ctx.fillStyle = "#FF4A6A"; ctx.fillRect(hx - 9, y - 9, v === 2 ? 18 : 9, 18); ctx.restore(); } }
  }
  function heartPath(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s); ctx.bezierCurveTo(x - s * 1.8, y - s * .2, x - s * .8, y - s * 1.5, x, y - s * .5); ctx.bezierCurveTo(x + s * .8, y - s * 1.5, x + s * 1.8, y - s * .2, x, y + s); ctx.closePath(); }
  function drawHud() {
    ctx.fillStyle = "rgba(14,10,28,.9)"; ctx.fillRect(0, 0, W, 26);
    const [a, b] = G.players;
    txt(a.name, 10, 13, 13, "#FF9A8A", "left"); hearts(a, 80, 13, false);
    txt(b.name + (b.cpu ? " 🤖" : ""), W - 10, 13, 13, "#8AC8FF", "right"); hearts(b, W - 90 - (b.cpu ? 18 : 0), 13, true);
    txt("🪙 " + G.coins + "   🗝 " + G.keys + "   " + G.D.n + " · Kat " + (G.fl + 1), W / 2, 13, 13, "#F2EEFF");
    // özel güç göstergeleri
    for (const p of G.players) { if (p.down) continue; const k = clamp(1 - p.sp / HEROES[p.hero].sc, 0, 1); const x = p.i ? W - 30 : 30, y = 56; ctx.fillStyle = "rgba(14,10,28,.7)"; ctx.beginPath(); ctx.arc(x, y, 18, 0, TAU); ctx.fill(); ctx.strokeStyle = k >= 1 ? "#FFD23F" : "#6A5A9A"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 16, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); txt(HEROES[p.hero].ic, x, y + 1, 15, "#fff"); }
    // boss can çubuğu
    const boss = G.enemies.find((e) => e.E.boss);
    if (boss) { ctx.fillStyle = "rgba(14,10,28,.85)"; rr(230, H - 40, 500, 26, 8); ctx.fill(); ctx.fillStyle = "#C83A3A"; rr(234, H - 36, 492 * boss.hp / boss.max, 18, 6); ctx.fill(); txt(boss.E.n, W / 2, H - 27, 13, "#fff", "center", 3); }
    // mini harita
    const mx = W - 138, my = 34, cs = 13; ctx.globalAlpha = .8;
    ctx.fillStyle = "rgba(14,10,28,.6)"; rr(mx - 4, my - 4, 7 * cs + 8, 7 * cs + 8, 6); ctx.fill();
    for (const r of G.map.values()) { if (!r.seen) continue; const x = mx + r.x * cs, y = my + r.y * cs; ctx.fillStyle = r === G.room ? "#FFD23F" : r.visited ? "#8A80B8" : "#3E3660"; ctx.fillRect(x + 1, y + 1, cs - 2, cs - 2); const ic = { boss: "💀", stairs: "▼", treasure: "⭐", shop: "🪙" }[r.type]; if (ic) txt(ic, x + cs / 2, y + cs / 2 + 1, 9, "#fff"); }
    ctx.globalAlpha = 1;
  }
  function render() {
    ctx.fillStyle = "#120E1E"; ctx.fillRect(0, 0, W, H);
    if (!G) { drawTitleBg(); return; }
    const sx = G.shake > 0 ? (Math.random() - .5) * G.shake * 14 : 0, sy = G.shake > 0 ? (Math.random() - .5) * G.shake * 14 : 0;
    ctx.save(); ctx.translate(sx, OY + sy);
    drawRoom();
    for (const k of G.room.pickups) drawPickup(k);
    const list = [...G.enemies.map((e) => ({ y: e.y, f: () => drawEnemy(e) })), ...G.players.map((p) => ({ y: p.y, f: () => drawHero(p) }))].sort((a, b) => a.y - b.y);
    for (const it of list) it.f();
    for (const s of G.shots) drawShot(s);
    for (const q of G.parts) { ctx.globalAlpha = Math.max(0, 1 - q.t / q.life); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const q of G.pops) { const a = G.time - q.time; ctx.globalAlpha = Math.max(0, 1 - a / 1.2); txt(q.t, q.x, q.y - a * 30, 15, q.col, "center", 4); }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (G.trans > 0) { ctx.fillStyle = "rgba(10,8,20," + (G.trans / .3) + ")"; ctx.fillRect(0, 0, W, H); }
    drawHud();
    if (G.banner) { const a = G.time - G.banner.t; if (a > 2.6) G.banner = null; else { const al = Math.min(1, a / .2, (2.6 - a) / .4); ctx.globalAlpha = al; ctx.fillStyle = G.banner.boss ? "rgba(120,20,20,.85)" : "rgba(14,10,28,.85)"; rr(W / 2 - 230, 120, 460, G.banner.sub ? 70 : 50, 12); ctx.fill(); txt(G.banner.txt, W / 2, 145, 24, G.banner.boss ? "#FFD0C0" : "#FFE07A"); if (G.banner.sub) txt(G.banner.sub, W / 2, 172, 14, "#D8D0FF"); ctx.globalAlpha = 1; } }
    if (G.paused) { ctx.fillStyle = "rgba(10,8,20,.6)"; ctx.fillRect(0, 0, W, H); txt("Duraklatıldı", W / 2, H / 2, 40, "#fff", "center", 6); }
  }
  function drawTitleBg() { ctx.fillStyle = "#1E1838"; ctx.fillRect(0, 0, W, H); }

  /* ---------- kartlar ve menü ---------- */
  const card = $("card"), cin = $("cin");
  function showCard(html, binds) { cin.innerHTML = html; card.hidden = false; for (const id in binds) { const el = cin.querySelector("#" + id); if (el) el.onclick = () => { audio(); binds[id](); }; } const f = cin.querySelector(".go") || cin.querySelector("button"); if (f) f.focus(); }
  const hideCard = () => { card.hidden = true; };
  function togglePause() { if (!G) return; G.paused = !G.paused; $("pauseBtn").setAttribute("aria-pressed", G.paused); }
  function openMenu() { G = null; hideCard(); $("setup").hidden = false; buildMenu(); }
  function buildMenu() {
    for (let i = 0; i < 2; i++) {
      const box = document.querySelector('.heroes[data-p="' + i + '"]');
      box.innerHTML = HK.map((k) => `<button class="hero" type="button" data-h="${k}" style="--hc:${HEROES[k].col}" aria-pressed="${cfg.hero[i] === k}" ${cfg.hero[1 - i] === k ? "disabled" : ""}>${HEROES[k].ic} ${HEROES[k].n}</button>`).join("");
      box.querySelectorAll(".hero").forEach((b) => b.onclick = () => { cfg.hero[i] = b.dataset.h; saveCfg(); buildMenu(); });
      $("easy" + i).setAttribute("aria-pressed", cfg.easy[i]); $("n" + i).value = cfg.names[i];
    }
    $("cpuT").setAttribute("aria-pressed", cfg.cpu); $("cpuT").textContent = cfg.cpu ? "🤖 Bilgisayar" : "👤 İnsan";
    $("dungeons").innerHTML = DUNGEONS.map((D, i) => `<button class="dg" type="button" data-d="${i}" style="--dc:${D.col}" ${i < cfg.unlocked ? "" : "disabled"}>${i < cfg.unlocked ? "" : "🔒 "}${esc(D.n)}<small>${cfg.done[i] ? "✓ Temizlendi" : "3 kat · boss: " + esc(EN[D.boss].n)}</small></button>`).join("");
    document.querySelectorAll(".dg").forEach((b) => b.onclick = () => { audio(); start(+b.dataset.d); });
    const r = cfg.run; $("contBtn").hidden = !r; if (r) $("contBtn").textContent = "Devam et: " + DUNGEONS[r.d].n + " · Kat " + (r.fl + 1) + " ▶";
  }
  function start(d) { $("setup").hidden = true; newRun(d, 0); }
  $("contBtn").onclick = () => { audio(); const r = cfg.run; if (!r) return; cfg.hero = r.hero || cfg.hero; $("setup").hidden = true; newRun(r.d, r.fl, r.players, r.coins, r.keys); };
  for (let i = 0; i < 2; i++) { $("n" + i).oninput = (e) => { cfg.names[i] = e.target.value.trim().slice(0, 10); saveCfg(); }; $("easy" + i).onclick = () => { cfg.easy[i] = !cfg.easy[i]; saveCfg(); buildMenu(); }; }
  $("cpuT").onclick = () => { cfg.cpu = !cfg.cpu; saveCfg(); buildMenu(); };
  $("menuBtn").onclick = () => { audio(); openMenu(); };
  $("pauseBtn").onclick = () => { audio(); togglePause(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);
  document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.paused && !G.over) togglePause(); });

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  buildMenu();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.04, (t - last) / 1000); last = t; if (card.hidden) update(dt); render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  /* ---------- test kancası ---------- */
  window.__ki = {
    get G() { return G; }, cfg: () => cfg, newRun, enterRoom, giveItem: (p, id) => giveItem(p, ITEMS.find((i) => i.id === id)), setFast(v) { fast = v; }, update, render, field,
    // iki bilgisayar oyuncuyla otomatik oynat: oda oda temizle
    autoplay(d, fl, secs, easy) {
      cfg.easy = [!!easy, !!easy]; fast = true; newRun(d, fl || 0);
      for (const p of G.players) p.cpu = true;
      let t = 0; const dt = 1 / 30; const visited = new Set();
      while (t < (secs || 600) && !G.over) {
        // yön: temizlenmemiş / ziyaret edilmemiş en yakın odaya kapı seç
        if (doorsOpen() && !G.trans) {
          const r = G.room; let goal = null;
          if (r.type === "stairs" || (r.type === "treasure" && r.ped && r.ped.some(Boolean))) { goal = r.type === "stairs" ? { x: 480, y: 288 } : { x: 400 + r.ped.findIndex(Boolean) * 160, y: 288 }; }
          else {
            const bfs = new Map([[r.x + "," + r.y, null]]), q = [r]; let target = null;
            while (q.length) { const c = q.shift(); if (c !== r && (!c.visited || (c.type === "stairs") || (c.type === "boss" && !c.cleared)) && !(c.locked && G.keys === 0) && (c.type !== "shop")) { target = c; if (!c.visited) break; } for (const [k, v] of Object.entries(DIRS)) { const n = G.map.get((c.x + v[0]) + "," + (c.y + v[1])); if (n && c.doors[k] && !bfs.has(n.x + "," + n.y) && !(n.locked && G.keys === 0)) { bfs.set(n.x + "," + n.y, [c, k]); q.push(n); } } }
            if (target) { let c = target, step = null; while (bfs.get(c.x + "," + c.y)) { const [pr, k] = bfs.get(c.x + "," + c.y); step = k; c = pr; } const pos = { n: [480, 0], s: [480, 576], w: [0, 288], e: [960, 288] }[step]; goal = { x: pos[0], y: pos[1] }; }
          }
          if (goal) { const p = G.players[0]; if (!p.down) { const f = field(clamp(goal.x, 30, 930), clamp(goal.y, 30, 546)); p.cpu = false; const fd = flowDir(f, p.x, p.y) || { x: Math.sign(goal.x - p.x), y: Math.sign(goal.y - p.y) }; stickV[0] = fd; } }
        } else { G.players[0].cpu = true; stickV[0] = { x: 0, y: 0 }; }
        update(dt); t += dt;
      }
      fast = false; stickV[0] = { x: 0, y: 0 };
      const res = { over: G.over, t: Math.round(t), fl: G.fl, room: G.room.type, hp: G.players.map((p) => p.hp + "/" + p.maxHp), down: G.players.map((p) => p.down), kills: G.killsTotal, coins: G.coins, items: G.players.map((p) => p.items.join("+")) };
      return res;
    }
  };
})();
