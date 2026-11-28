/* Yanardağ Adası — tüm aile için ortak kurtarma oyunu */
(function () {
  "use strict";
  const W = 960, H = 600, TS = 72, COLS = 11, ROWS = 7, BX = 6, BY = 50, TAU = Math.PI * 2, OL = "#2A1A10";
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"); let ctx = cv.getContext("2d");
  const SAVE = "yanardag-adasi";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);

  // ~ su, B bot, H liman, G çimen, F orman, S kum, R kaya, V yanardağ
  const MAP = [
    "~~SSGGFGS~~",
    "~SGGFGGRGS~",
    "SHGRGGFGGGS",
    "BHGGFGGVGRS",
    "SHGFGGRGFGS",
    "~SGGGFGGGS~",
    "~~SGGSGGS~~"
  ];
  const ROLES = {
    kasif: { n: "Kaşif", col: "#3FB34D", d: "Bir hamlede 2 kare gider, aynı anda 2 hayvan taşır.", ic: "👟" },
    itfaiye: { n: "İtfaiyeci", col: "#E8463F", d: "Yanındaki lavı soğutup taşa çevirir.", ic: "💧" },
    kepce: { n: "Kepçeci", col: "#F2B530", d: "Yanındaki kareye set kurar, lav setten geçemez.", ic: "🧱" },
    pilot: { n: "Pilot", col: "#2E86DE", d: "Her turda bir kez adanın herhangi bir yerine uçar.", ic: "🚁" }
  };
  const ROLE_KEYS = Object.keys(ROLES);
  const ANIMALS = ["tavsan", "kirpi", "kaplumbaga", "tilki", "sincap", "ordek", "keci", "baykus"];
  const ANAME = { tavsan: "Tavşan", kirpi: "Kirpi", kaplumbaga: "Kaplumbağa", tilki: "Tilki", sincap: "Sincap", ordek: "Ördek", keci: "Keçi", baykus: "Baykuş" };
  const DECKS = [
    { f1: 9, f2: 1, f3: 0, calm: 5, rain: 4, quake: 1, acts: 5, start: 0 },
    { f1: 9, f2: 2, f3: 0, calm: 4, rain: 3, quake: 1, acts: 4, start: 1 },
    { f1: 7, f2: 5, f3: 1, calm: 2, rain: 2, quake: 3, acts: 3, start: 2 }
  ];

  /* ---------- ayarlar ---------- */
  let cfg = { players: [{ name: "Egemen", role: "kasif" }, { name: "Enes", role: "itfaiye" }, { name: "Annem", role: "kepce" }], diff: 1, best: [0, 0, 0] };
  try { const c = JSON.parse(localStorage.getItem(SAVE) || "null"); if (c && c.players) cfg = Object.assign(cfg, c); } catch (e) {}
  const saveCfg = () => { try { localStorage.setItem(SAVE, JSON.stringify(cfg)); } catch (e) {} };

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .4; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 12) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    step() { tone(rnd(300, 380), .06, "triangle", .05); }, pick() { const t = now(); [784, 988, 1175].forEach((f, i) => tone(f, .1, "triangle", .07, t + i * .05)); }, save() { const t = now(); tone(392, .3, "square", .05, t); tone(523, .4, "square", .05, t + .15); [784, 1047].forEach((f, i) => tone(f, .2, "triangle", .07, t + .3 + i * .08)); },
    lava() { noise(.5, .1, 300, .6); tone(90, .4, "sawtooth", .04, 0, 60); }, sizzle() { noise(.6, .1, 4000, .6); }, wall() { noise(.15, .12, 500, 2); tone(160, .12, "square", .05); }, fly() { noise(.6, .06, 900, 3); tone(300, .6, "sawtooth", .03, 0, 500); },
    quake() { noise(1.1, .16, 120, .5); tone(55, 1, "sawtooth", .07, 0, 40); }, rain() { noise(1.2, .07, 3000, .4); }, card() { noise(.12, .07, 2500, 2); }, no() { tone(180, .15, "square", .05); }, turn() { tone(660, .12, "triangle", .06); tone(880, .14, "triangle", .05, now() + .1); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [784, .56], [1047, .68]].forEach(([f, d]) => { tone(f, .3, "triangle", .1, t + d); tone(f / 2, .3, "sine", .05, t + d); }); }, lose() { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, .35, "triangle", .09, t + i * .2)); }, flee() { tone(900, .15, "sine", .06, 0, 1400); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 108, lead: [69, 0, 72, 0, 76, 74, 72, 0, 71, 0, 72, 74, 69, 0, 0, 0, 69, 0, 72, 0, 77, 76, 74, 0, 72, 0, 71, 72, 69, 0, 0, 0], bass: [45, 0, 45, 52, 45, 0, 45, 52, 43, 0, 43, 50, 43, 0, 43, 50, 41, 0, 41, 48, 41, 0, 41, 48, 40, 0, 40, 47, 45, 0, 44, 0] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || !G || G.over) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / (SONG.bpm + (G.rumble - 1) * 10) / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.5, "triangle", .03, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d, "triangle", .06, mNext, 0, mus); if (i % 8 === 0) noise(.08, .04, 100, .5); mStep++; mNext += d; } }, 90);

  /* ---------- oyun durumu ---------- */
  let G = null;
  const tile = (c, r) => (r >= 0 && r < ROWS && c >= 0 && c < COLS) ? G.grid[r][c] : null;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const passable = (t) => t && !["~", "B", "R", "V"].includes(t.t) && !t.lava;
  const animalAt = (c, r) => G.animals.find((a) => a.state === "free" && a.c === c && a.r === r);
  const cap = (p) => p.role === "kasif" ? 2 : 1;
  function newGame() {
    const D = DECKS[cfg.diff];
    G = { grid: MAP.map((row, r) => row.split("").map((ch, c) => ({ t: ch, c, r, lava: ch === "V", cool: false, set: false, grow: 0 }))),
      animals: [], players: [], cur: 0, actions: D.acts, rumble: 1, deck: [], phase: "play", over: false, saved: 0, lost: 0, round: 1, flew: false, mode: null, log: [], deckN: 0, turnN: 0 };
    // hayvanlar
    const spots = []; for (let r = 0; r < ROWS; r++) for (let c = 3; c < COLS; c++) { const t = G.grid[r][c]; if (["G", "F", "S"].includes(t.t) && Math.max(Math.abs(c - 7), Math.abs(r - 3)) >= 2) spots.push(t); }
    shuffle(spots); const kinds = shuffle(ANIMALS.slice());
    for (const s of spots) { if (G.animals.length >= 8) break; if (G.animals.some((a) => Math.max(Math.abs(a.c - s.c), Math.abs(a.r - s.r)) < 2)) continue; G.animals.push({ kind: kinds[G.animals.length], c: s.c, r: s.r, state: "free", x: s.c, y: s.r, hop: 0 }); }
    // oyuncular
    const starts = [[1, 3], [1, 2], [1, 4], [2, 3]];
    G.players = cfg.players.map((p, i) => ({ name: p.name || "Oyuncu " + (i + 1), role: p.role, c: starts[i][0], r: starts[i][1], x: starts[i][0], y: starts[i][1], carry: [] }));
    // başlangıç lavı
    for (let k = 0; k < D.start; k++) flowOne(true);
    buildDeck(); G.actions = D.acts; scene = "play"; $("setup").hidden = true; hideCard();
    say(G.players[0].name + " başlıyor! Yeşil karelere dokunarak yürü. Hayvanları limandaki gemiye getirin.");
    sfx.turn();
  }
  function buildDeck() { const D = DECKS[cfg.diff]; const d = []; for (let i = 0; i < D.f1; i++) d.push("f1"); for (let i = 0; i < D.f2; i++) d.push("f2"); for (let i = 0; i < D.f3; i++) d.push("f3"); for (let i = 0; i < D.calm; i++) d.push("calm"); for (let i = 0; i < D.rain; i++) d.push("rain"); for (let i = 0; i < D.quake; i++) d.push("quake"); G.deck = shuffle(d); G.deckN++; }
  const P = () => G.players[G.cur];

  /* ---------- hamleler ---------- */
  function moveTargets(p) { // {key: path}
    const depth = p.role === "kasif" ? 2 : 1, res = new Map(), q = [[p.c, p.r, []]], seen = new Set([p.c + "," + p.r]);
    while (q.length) { const [c, r, path] = q.shift(); if (path.length >= depth) continue; for (const [dx, dy] of N4) { const nc = c + dx, nr = r + dy, k = nc + "," + nr; if (seen.has(k)) continue; const t = tile(nc, nr); if (!passable(t)) continue; seen.add(k); const np = path.concat([[nc, nr]]); res.set(k, np); q.push([nc, nr, np]); } }
    return res;
  }
  function abilityTargets(p) {
    const out = [];
    if (p.role === "itfaiye") for (const [dx, dy] of N4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]])) { const t = tile(p.c + dx, p.r + dy); if (t && t.lava && t.t !== "V") out.push(t); }
    if (p.role === "kepce") for (const [dx, dy] of N4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]])) { const t = tile(p.c + dx, p.r + dy); if (t && ["G", "F", "S"].includes(t.t) && !t.lava && !t.set && !t.cool) out.push(t); }
    if (p.role === "pilot" && !G.flew) for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const t = G.grid[r][c]; if (passable(t) && !(t.c === p.c && t.r === p.r)) out.push(t); }
    return out;
  }
  const ABIL = { itfaiye: "Lavı soğut", kepce: "Set kur", pilot: "Uç", kasif: null };
  function doMove(c, r) {
    if (G.phase !== "play" || G.actions <= 0) return false; const p = P(), path = moveTargets(p).get(c + "," + r); if (!path) return false;
    for (const [x, y] of path) { p.c = x; p.r = y; arrive(p); }
    G.actions--; sfx.step(); afterAction(); return true;
  }
  function doAbility(c, r) {
    if (G.phase !== "play" || G.actions <= 0) return false; const p = P(), t = tile(c, r); if (!t || !abilityTargets(p).includes(t)) return false;
    if (p.role === "itfaiye") { t.lava = false; t.cool = true; t.grow = 0; sfx.sizzle(); steam(c, r); }
    else if (p.role === "kepce") { t.set = true; t.grow = 0; sfx.wall(); dust(c, r); }
    else if (p.role === "pilot") { G.flew = true; p.c = c; p.r = r; arrive(p); sfx.fly(); }
    G.actions--; G.mode = null; afterAction(); return true;
  }
  function arrive(p) {
    const a = animalAt(p.c, p.r); if (a && p.carry.length < cap(p)) { a.state = "carried"; p.carry.push(a); sfx.pick(); floatTxt(p.c, p.r, ANAME[a.kind] + " kurtarılıyor!", "#fff"); }
    if (tile(p.c, p.r).t === "H" && p.carry.length) { for (const a2 of p.carry) { a2.state = "saved"; G.saved++; } floatTxt(p.c, p.r, "+" + p.carry.length + " gemiye!", "#FFE14A"); p.carry = []; sfx.save(); burstAt(p.c, p.r, ["#FFD23F", "#fff", "#7FD0FF"], 20); }
  }
  function afterAction() { if (checkEnd()) return; if (G.actions <= 0) endTurn(); }
  function endTurn() { if (G.phase !== "play" || G.over) return; G.phase = "lava"; G.mode = null; lavaPhase(); }
  function nextPlayer() { G.cur = (G.cur + 1) % G.players.length; if (G.cur === 0) G.round++; G.actions = DECKS[cfg.diff].acts; G.flew = false; G.phase = "play"; G.turnN++; sfx.turn(); say("Sıra " + P().name + " (" + ROLES[P().role].n + ") oyuncusunda."); }

  /* ---------- yanardağ ---------- */
  let lavaQ = [], lavaT = 0, cardShow = null;
  function lavaPhase() {
    if (!G.deck.length) buildDeck();
    const card = G.deck.pop(); sfx.card(); const R = G.rumble - 1;
    let n = 0, text = "", title = "";
    if (card === "f1") { n = 1 + R; title = "Lav akıyor"; text = n + " kare lav yayılır."; }
    else if (card === "f2") { n = 2 + R; title = "Büyük akıntı"; text = n + " kare lav yayılır!"; }
    else if (card === "f3") { n = 3 + R; title = "Patlama!"; text = n + " kare lav fışkırır!"; }
    else if (card === "calm") { title = "Sakin an"; text = "Yanardağ dinleniyor. Lav yayılmaz."; }
    else if (card === "rain") { title = "Yağmur"; text = "Yağmur 2 lav karesini soğutur."; }
    else { G.rumble = Math.min(4, G.rumble + 1); n = 1 + (G.rumble - 1); title = "Deprem!"; text = "Yanardağ öfkelendi (seviye " + G.rumble + "). " + n + " kare lav yayılır."; sfx.quake(); shake = .8; }
    cardShow = { title, text, card, t: 0 };
    lavaQ = []; for (let i = 0; i < n; i++) lavaQ.push("flow"); if (card === "rain") { lavaQ.push("rain", "rain"); sfx.rain(); }
    lavaT = fast ? 0 : 1.3;
    if (fast) { while (lavaQ.length) stepLava(); finishLava(); }
  }
  function stepLava() { const k = lavaQ.shift(); if (k === "flow") { flowOne(); } else if (k === "rain") { const front = []; for (const row of G.grid) for (const t of row) if (t.lava && t.t !== "V" && N4.some(([dx, dy]) => passable(tile(t.c + dx, t.r + dy)))) front.push(t); if (front.length) { const t = pick(front); t.lava = false; t.cool = true; steam(t.c, t.r); } } }
  function flowOne(quiet) {
    const cand = []; for (const row of G.grid) for (const t of row) { if (t.lava || t.set || t.cool || !["G", "F", "S", "H"].includes(t.t)) continue; if (N4.some(([dx, dy]) => { const n = tile(t.c + dx, t.r + dy); return n && n.lava; })) cand.push(t); }
    if (!cand.length) return; let sum = 0; const w = cand.map((t) => { const x = 1 + (COLS - t.c) * .08; sum += x; return x; }); let r = Math.random() * sum, t = cand[0]; for (let i = 0; i < cand.length; i++) { r -= w[i]; if (r <= 0) { t = cand[i]; break; } }
    t.lava = true; t.grow = 0; if (!quiet) sfx.lava();
    const a = animalAt(t.c, t.r); if (a) { const opts = N4.map(([dx, dy]) => tile(t.c + dx, t.r + dy)).filter((n) => passable(n) && n.t !== "H" && !animalAt(n.c, n.r)); if (opts.length) { const n = pick(opts); a.c = n.c; a.r = n.r; a.hop = .5; sfx.flee(); floatTxt(n.c, n.r, ANAME[a.kind] + " kaçtı!", "#FFE0C8"); } else { a.state = "lost"; G.lost++; floatTxt(t.c, t.r, ANAME[a.kind] + " kayboldu…", "#FF9A80"); } }
    for (const p of G.players) if (p.c === t.c && p.r === t.r) { const opts = N4.map(([dx, dy]) => tile(t.c + dx, t.r + dy)).filter(passable); const n = opts.length ? pick(opts) : tile(1, 3); p.c = n.c; p.r = n.r; floatTxt(n.c, n.r, p.name + " kaçtı!", "#fff"); }
    if (t.t === "H") G.harborHit = true;
  }
  function finishLava() { cardShow = null; if (checkEnd()) return; nextPlayer(); }
  function checkEnd() {
    if (G.over) return true;
    const left = G.animals.filter((a) => a.state === "free" || a.state === "carried").length;
    if (left === 0) { endGame(true); return true; }
    if (G.harborHit) { endGame(false); return true; }
    return false;
  }
  function endGame(win) {
    G.over = true; G.phase = "end"; const s = G.saved, stars = s >= 8 ? 3 : s >= 6 ? 2 : s >= 3 ? 1 : 0; cfg.best[cfg.diff] = Math.max(cfg.best[cfg.diff] || 0, stars); saveCfg();
    (stars >= 2 ? sfx.win : sfx.lose)();
    const html = "<h2>" + (win ? (s === 8 ? "🎉 Hepsi kurtuldu!" : "🚤 Gemi yola çıktı!") : "🌋 Lav limana ulaştı!") + "</h2><div class='stars'>" + "⭐".repeat(stars) + "☆".repeat(3 - stars) + "</div><p><b>" + s + "</b> hayvan kurtarıldı" + (G.lost ? ", " + G.lost + " hayvan kayboldu" : "") + ". " + G.round + ". turda bitti.</p><p>" + (stars === 3 ? "Muhteşem bir ekip çalışması! Bütün ada sizinle gurur duyuyor." : stars === 2 ? "Çok iyi iş! Bir dahakine hepsini kurtarabilirsiniz." : "Yanardağ bu sefer hızlıydı. Rolleri birlikte planlayıp tekrar deneyin!") + "</p>";
    setTimeout(() => card(html, ["Tekrar oyna", "Ana menü"]).then((k) => { if (k === 0) newGame(); else showSetup(); }), fast ? 0 : 900);
  }

  /* ---------- ipucu ---------- */
  function bfsDist(c0, r0) { const d = new Map(), q = [[c0, r0]]; d.set(c0 + "," + r0, 0); while (q.length) { const [c, r] = q.shift(), k = d.get(c + "," + r); for (const [dx, dy] of N4) { const nc = c + dx, nr = r + dy, key = nc + "," + nr; if (d.has(key)) continue; if (!passable(tile(nc, nr))) continue; d.set(key, k + 1); q.push([nc, nr]); } } return d; }
  function hint() {
    const p = P(); const targets = moveTargets(p);
    if (p.role === "itfaiye") { const ab = abilityTargets(p); if (ab.length) { const best = ab.sort((a, b) => a.c - b.c)[0]; return { type: "ab", t: best, msg: "Yanındaki lavı soğut, lav yaklaşıyor!" }; } }
    let goal; if (p.carry.length >= cap(p) || (p.carry.length && !G.animals.some((a) => a.state === "free"))) goal = "harbor"; else goal = "animal";
    let best = null, bv = 1e9;
    for (const [k, path] of targets) { const [c, r] = k.split(",").map(Number), d = bfsDist(c, r); let v = 1e9; if (goal === "harbor") { for (const hr of [2, 3, 4]) v = Math.min(v, d.get("1," + hr) ?? 1e9); } else { for (const a of G.animals) if (a.state === "free") v = Math.min(v, d.get(a.c + "," + a.r) ?? 1e9); } if (v < bv) { bv = v; best = { c, r }; } }
    if (best) return { type: "mv", t: best, msg: goal === "harbor" ? "Hayvanı limana götür!" : "En yakın hayvana doğru git." };
    return { type: "end", msg: "Gidecek yer yok, turu bitir." };
  }

  /* ---------- efektler ---------- */
  let parts = [], floats = [], shake = 0, tipText = "", tipT = 0, hintMark = null, scene = "setup", clock = 0;
  const cx = (c) => BX + c * TS + TS / 2, cy = (r) => BY + r * TS + TS / 2;
  function say(t) { tipText = t; tipT = 5; }
  function floatTxt(c, r, s, col) { if (!fast) floats.push({ x: cx(c), y: cy(r) - 20, s, col, t: 0 }); }
  function burstAt(c, r, cols, n) { if (fast) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(40, 180); parts.push({ x: cx(c), y: cy(r), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(.4, .9), c: pick(cols), s: rnd(2, 5), g: 200 }); } }
  function steam(c, r) { if (fast) return; for (let i = 0; i < 14; i++) parts.push({ x: cx(c) + rnd(-25, 25), y: cy(r) + rnd(-20, 20), vx: rnd(-10, 10), vy: rnd(-60, -30), life: rnd(.6, 1.2), c: "rgba(240,240,250,.75)", s: rnd(6, 12), g: 0 }); }
  function dust(c, r) { if (fast) return; for (let i = 0; i < 12; i++) parts.push({ x: cx(c) + rnd(-25, 25), y: cy(r) + rnd(0, 20), vx: rnd(-40, 40), vy: rnd(-40, 0), life: rnd(.4, .8), c: "rgba(200,170,120,.8)", s: rnd(4, 8), g: 0 }); }

  /* ---------- çizim yardımcıları ---------- */
  function circle(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); } }
  function ell(c, x, y, rx, ry, rot, fill, lw) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); } }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(s, x, y, size, col, al, stroke) { ctx.font = "700 " + size + "px Fredoka, sans-serif"; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; if (stroke !== false) { ctx.lineWidth = Math.max(3, size * .18); ctx.strokeStyle = "rgba(40,15,5,.85)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

  function drawAnimal(c, kind, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 2.5; c.strokeStyle = OL; c.lineJoin = "round";
    ell(c, 0, 16, 18, 5, 0, "rgba(0,0,0,.2)");
    const eye = (ex, ey) => { circle(c, ex, ey, 3, OL); circle(c, ex - 1, ey - 1, 1, "#fff"); };
    if (kind === "tavsan") { for (const sd of [-1, 1]) { ell(c, sd * 6, -22, 4.5, 12, sd * .15, "#F2F2F2", 2.5); ell(c, sd * 6, -21, 2, 8, sd * .15, "#FFB8C8"); } ell(c, 0, 6, 14, 11, 0, "#F2F2F2", 2.5); circle(c, 0, -6, 11, "#F2F2F2", 2.5); eye(-4, -7); eye(4, -7); circle(c, 0, -2, 2, "#FF8AA8"); }
    else if (kind === "kirpi") { c.fillStyle = "#6A4A3A"; c.beginPath(); for (let k = 0; k < 12; k++) { const a = Math.PI + k / 11 * Math.PI, r = k % 2 ? 14 : 20; c.lineTo(Math.cos(a) * r + 2, Math.sin(a) * r * .9 + 4); } c.closePath(); c.fill(); c.stroke(); ell(c, -8, 6, 11, 9, 0, "#E8C8A0", 2.5); eye(-11, 3); circle(c, -18, 6, 2.5, OL); }
    else if (kind === "kaplumbaga") { ell(c, -15, 4, 6, 5, 0, "#8AC05A", 2.5); for (const [a, b] of [[-9, 12], [9, 12]]) ell(c, a, b, 5, 4, 0, "#8AC05A", 2.5); ell(c, 2, 2, 15, 11, 0, "#3F8A3E", 2.5); c.strokeStyle = "#2E6A2E"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-6, -4); c.lineTo(10, 8); c.moveTo(10, -4); c.lineTo(-6, 8); c.stroke(); eye(-17, 2); }
    else if (kind === "tilki") { for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 4, -14); c.lineTo(sd * 12, -26); c.lineTo(sd * 13, -10); c.closePath(); c.fillStyle = "#E8742A"; c.fill(); c.stroke(); } ell(c, 10, 8, 12, 6, -.4, "#E8742A", 2.5); ell(c, 14, 4, 4, 3, -.4, "#fff"); ell(c, 0, 6, 12, 10, 0, "#E8742A", 2.5); c.beginPath(); c.moveTo(-13, -10); c.quadraticCurveTo(0, -18, 13, -10); c.quadraticCurveTo(6, 4, 0, 4); c.quadraticCurveTo(-6, 4, -13, -10); c.fillStyle = "#E8742A"; c.fill(); c.stroke(); ell(c, 0, -2, 5, 4, 0, "#fff"); eye(-5, -8); eye(5, -8); circle(c, 0, 1, 2, OL); }
    else if (kind === "sincap") { c.beginPath(); c.moveTo(6, 10); c.quadraticCurveTo(26, 4, 18, -18); c.quadraticCurveTo(8, -6, 6, 10); c.fillStyle = "#B8642A"; c.fill(); c.stroke(); ell(c, -2, 6, 9, 10, 0, "#C8743A", 2.5); circle(c, -4, -8, 9, "#C8743A", 2.5); P2(c, [[-10, -14], [-8, -22], [-4, -15]], "#C8743A"); eye(-6, -9); ell(c, -2, 8, 5, 6, 0, "#F2D8B0"); }
    else if (kind === "ordek") { ell(c, 2, 6, 14, 10, 0, "#FFD23F", 2.5); circle(c, -6, -8, 9, "#FFD23F", 2.5); c.beginPath(); c.moveTo(-14, -8); c.lineTo(-22, -5); c.lineTo(-14, -3); c.closePath(); c.fillStyle = "#FF8A2A"; c.fill(); c.stroke(); eye(-7, -10); ell(c, 6, 4, 7, 4, -.3, "#F2C030"); }
    else if (kind === "keci") { for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 4, -16); c.quadraticCurveTo(sd * 12, -28, sd * 14, -20); c.strokeStyle = "#8A7A6A"; c.lineWidth = 3; c.stroke(); } c.strokeStyle = OL; c.lineWidth = 2.5; ell(c, 2, 8, 14, 9, 0, "#F2EEE6", 2.5); ell(c, -4, -6, 9, 11, 0, "#F2EEE6", 2.5); eye(-7, -8); eye(1, -8); ell(c, -4, 6, 3, 4, 0, "#DDD"); }
    else { ell(c, 0, 4, 13, 15, 0, "#8A6A4A", 2.5); ell(c, 0, 8, 8, 9, 0, "#C8A880"); for (const sd of [-1, 1]) { circle(c, sd * 6, -4, 6, "#fff", 2); circle(c, sd * 6, -4, 3, OL); } c.beginPath(); c.moveTo(-3, 2); c.lineTo(0, 6); c.lineTo(3, 2); c.fillStyle = "#FFB020"; c.fill(); P2(c, [[-12, -10], [-10, -18], [-5, -12]], "#8A6A4A"); P2(c, [[12, -10], [10, -18], [5, -12]], "#8A6A4A"); }
    c.restore();
  }
  function P2(c, pts, fill) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); }
  function drawPawn(c, role, x, y, s, active) {
    const R = ROLES[role]; c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 2.8; c.strokeStyle = OL;
    ell(c, 0, 20, 17, 6, 0, "rgba(0,0,0,.3)");
    if (active) { c.strokeStyle = "#FFE14A"; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 20, 22, 8, 0, 0, TAU); c.stroke(); c.strokeStyle = OL; c.lineWidth = 2.8; }
    c.beginPath(); c.moveTo(-13, 18); c.quadraticCurveTo(-14, -2, 0, -4); c.quadraticCurveTo(14, -2, 13, 18); c.closePath(); c.fillStyle = R.col; c.fill(); c.stroke();
    circle(c, 0, -12, 10, "#F3C49B", 2.8); circle(c, -3.5, -12, 1.6, OL); circle(c, 3.5, -12, 1.6, OL); c.beginPath(); c.arc(0, -9, 3, .2, Math.PI - .2); c.stroke();
    // şapka
    if (role === "itfaiye") { c.beginPath(); c.arc(0, -16, 11, Math.PI, TAU); c.closePath(); c.fillStyle = "#E8302A"; c.fill(); c.stroke(); c.fillStyle = "#FFD23F"; c.fillRect(-3, -26, 6, 6); }
    else if (role === "kepce") { c.beginPath(); c.arc(0, -16, 11, Math.PI, TAU); c.closePath(); c.fillStyle = "#FFD23F"; c.fill(); c.stroke(); c.fillRect(-14, -17, 28, 3); }
    else if (role === "pilot") { c.beginPath(); c.arc(0, -16, 11, Math.PI, TAU); c.closePath(); c.fillStyle = "#6A4A2A"; c.fill(); c.stroke(); for (const sd of [-1, 1]) circle(c, sd * 5, -19, 3.5, "#9FE3FA", 1.8); }
    else { c.beginPath(); c.ellipse(0, -19, 15, 4, 0, 0, TAU); c.fillStyle = "#C8A060"; c.fill(); c.stroke(); c.beginPath(); c.arc(0, -20, 8, Math.PI, TAU); c.fillStyle = "#C8A060"; c.fill(); c.stroke(); c.fillStyle = "#5A3A1E"; c.fillRect(-8, -22, 16, 2.5); }
    c.restore();
  }

  /* ---------- harita çizimi ---------- */
  let bgCv = null;
  function renderBg() {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3A9AE0"); g.addColorStop(1, "#1E6FA8"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) { const ch = MAP[r][col], px = BX + col * TS, py = BY + r * TS; if (ch === "~" || ch === "B") { if (["G", "F", "S", "H", "R"].some(() => true)) { const near = N4.some(([dx, dy]) => { const m = MAP[r + dy] && MAP[r + dy][col + dx]; return m && m !== "~" && m !== "B"; }); if (near) { x.fillStyle = "rgba(160,235,235,.45)"; x.fillRect(px, py, TS, TS); } } continue; }
      const base = ch === "S" || ch === "H" ? "#F2D58A" : ch === "R" ? "#7EA858" : "#6CBF4F"; x.fillStyle = base; x.fillRect(px, py, TS, TS);
      if (ch === "G" || ch === "F" || ch === "R" || ch === "V") { x.fillStyle = "#5DAF45"; for (let k = 0; k < 9; k++) { const hx = px + hash(col * 7 + k, r) * TS, hy = py + hash(r * 5 + k, col) * TS; x.fillRect(hx, hy, 2, 5); } for (let k = 0; k < 2; k++) { if (hash(col + k * 13, r * 3) > .55) { const fx = px + 10 + hash(col, r + k) * 50, fy = py + 10 + hash(r, col + k) * 50; x.fillStyle = pick(["#FF7AA2", "#FFD23F", "#fff"]); for (let q = 0; q < 5; q++) { x.beginPath(); x.arc(fx + Math.cos(q * 1.26) * 3, fy + Math.sin(q * 1.26) * 3, 2.2, 0, TAU); x.fill(); } } } }
      if (ch === "S" || ch === "H") { x.fillStyle = "rgba(200,160,90,.35)"; for (let k = 0; k < 6; k++) x.fillRect(px + hash(col + k, r) * TS, py + hash(r + k, col) * TS, 3, 3); }
      if (ch === "F") { for (const [ox, oy, s] of [[22, 30, 1], [48, 44, .85]]) { x.fillStyle = "#6A4A2A"; x.fillRect(px + ox - 3, py + oy, 6, 14); x.fillStyle = "#2E8A3E"; x.beginPath(); x.arc(px + ox, py + oy - 4, 15 * s, 0, TAU); x.fill(); x.strokeStyle = OL; x.lineWidth = 2; x.stroke(); x.fillStyle = "#3FA34D"; x.beginPath(); x.arc(px + ox - 4, py + oy - 8, 7 * s, 0, TAU); x.fill(); } }
      if (ch === "R") { for (const [ox, oy, s] of [[30, 40, 1], [50, 26, .7], [16, 24, .6]]) { x.fillStyle = "#8A8A96"; x.strokeStyle = OL; x.lineWidth = 2.5; x.beginPath(); x.ellipse(px + ox, py + oy, 20 * s, 15 * s, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#A8A8B4"; x.beginPath(); x.ellipse(px + ox - 5 * s, py + oy - 5 * s, 8 * s, 5 * s, 0, 0, TAU); x.fill(); } }
    }
    // kıyı yumuşatma
    x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 3; for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) { const ch = MAP[r][col]; if (ch === "~" || ch === "B") continue; const px = BX + col * TS, py = BY + r * TS; for (const [dx, dy] of N4) { const m = MAP[r + dy] && MAP[r + dy][col + dx]; if (!m || m === "~" || m === "B") { x.beginPath(); if (dx === 1) { x.moveTo(px + TS, py); x.lineTo(px + TS, py + TS); } if (dx === -1) { x.moveTo(px, py); x.lineTo(px, py + TS); } if (dy === 1) { x.moveTo(px, py + TS); x.lineTo(px + TS, py + TS); } if (dy === -1) { x.moveTo(px, py); x.lineTo(px + TS, py); } x.stroke(); } } }
    // iskele
    for (const hr of [2, 3, 4]) { const px = BX + TS, py = BY + hr * TS; x.fillStyle = "#9A6234"; x.fillRect(px + 4, py + 8, TS - 8, TS - 16); x.strokeStyle = "#5A3A1E"; x.lineWidth = 2; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(px + 4 + k * 11, py + 8); x.lineTo(px + 4 + k * 11, py + TS - 8); x.stroke(); } }
    bgCv = c;
  }
  function drawVolcano(t) {
    const x = cx(7), y = cy(3), rum = G ? G.rumble : 1; ctx.save(); ctx.translate(x + (shake > 0 ? rnd(-3, 3) * shake : 0), y);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 30, 62, 16, 0, 0, TAU); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(-60, 30); ctx.lineTo(-18, -44); ctx.lineTo(18, -44); ctx.lineTo(60, 30); ctx.closePath(); const g = ctx.createLinearGradient(0, -44, 0, 30); g.addColorStop(0, "#6A4A3E"); g.addColorStop(1, "#8A6A5A"); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FF6A2A"; ctx.beginPath(); ctx.moveTo(-18, -44); ctx.quadraticCurveTo(-10, -38, -14, -20); ctx.quadraticCurveTo(-6, -28, 0, -10); ctx.quadraticCurveTo(6, -30, 12, -18); ctx.quadraticCurveTo(12, -36, 18, -44); ctx.closePath(); ctx.fill(); ctx.shadowColor = "#FF8A2A"; ctx.shadowBlur = 14 + rum * 4; ctx.fillStyle = "#FFB020"; ctx.beginPath(); ctx.ellipse(0, -44, 18, 6, 0, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
    for (let k = 0; k < 3 + rum; k++) { const ph = (t * (.4 + rum * .1) + k / (3 + rum)) % 1; ctx.globalAlpha = (1 - ph) * .7; circle(ctx, Math.sin(k * 2 + t) * 8 + ph * 20 * (k % 2 ? 1 : -1), -50 - ph * 70, 8 + ph * 16, rum >= 3 ? "#6A5A5A" : "#B8B0B0"); } ctx.globalAlpha = 1;
    ctx.restore();
  }
  function drawBoat(t) { const x = cx(0), y = cy(3) + Math.sin(t * 2) * 2; ctx.save(); ctx.translate(x, y); ctx.lineWidth = 3; ctx.strokeStyle = OL; ctx.fillStyle = "#C8402A"; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(30, -6); ctx.lineTo(22, 22); ctx.lineTo(-22, 22); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.fillRect(-26, -2, 52, 6); ctx.fillStyle = "#5A3A1E"; ctx.fillRect(-2, -50, 4, 46); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(2, -48); ctx.lineTo(26, -14); ctx.lineTo(2, -14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#3FB34D"; ctx.beginPath(); ctx.moveTo(-2, -50); ctx.lineTo(-16, -45); ctx.lineTo(-2, -40); ctx.fill();
    const saved = G ? G.animals.filter((a) => a.state === "saved") : []; saved.forEach((a, i) => drawAnimal(ctx, a.kind, -22 + (i % 4) * 14, -14 - Math.floor(i / 4) * 12, .42)); ctx.restore(); }
  function drawTileState(t, time) {
    const px = BX + t.c * TS, py = BY + t.r * TS; t.grow = Math.min(1, t.grow + 1 / 30);
    if (t.lava && t.t !== "V") { const k = .6 + .4 * t.grow; ctx.save(); ctx.translate(px + TS / 2, py + TS / 2); ctx.scale(k, k); const g = ctx.createRadialGradient(0, 0, 4, 0, 0, TS * .7); g.addColorStop(0, "#FFE14A"); g.addColorStop(.5, "#FF8A2A"); g.addColorStop(1, "#C8302A"); ctx.fillStyle = g; rr(ctx, -TS / 2, -TS / 2, TS, TS, 10); ctx.fill(); ctx.strokeStyle = "rgba(90,20,10,.6)"; ctx.lineWidth = 3; for (let q = 0; q < 3; q++) { const a = hash(t.c, t.r + q) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a + .5) * 26, Math.sin(a + .5) * 26); ctx.stroke(); } ctx.globalAlpha = .4 + .3 * Math.sin(time * 3 + t.c + t.r); ctx.fillStyle = "#FFF4A0"; circle(ctx, hash(t.r, t.c) * 30 - 15, hash(t.c, t.r) * 30 - 15, 5, "#FFF4A0"); ctx.globalAlpha = 1; ctx.restore(); }
    if (t.cool) { ctx.fillStyle = "#4A3E3E"; rr(ctx, px + 2, py + 2, TS - 4, TS - 4, 8); ctx.fill(); ctx.strokeStyle = "rgba(255,120,60," + (.25 + .15 * Math.sin(time * 2 + t.c)) + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 14, py + 20); ctx.lineTo(px + 34, py + 36); ctx.lineTo(px + 56, py + 28); ctx.moveTo(px + 30, py + 54); ctx.lineTo(px + 36, py + 36); ctx.stroke(); }
    if (t.set) { const k = .5 + .5 * Math.min(1, t.grow * 2); ctx.save(); ctx.translate(px + TS / 2, py + TS / 2); ctx.scale(k, k); for (let row = 0; row < 2; row++) for (let q = 0; q < 3 - row; q++) { const bx = -27 + q * 20 + row * 10, by = 8 - row * 16; ctx.fillStyle = q % 2 ? "#C8A060" : "#B8904E"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; rr(ctx, bx, by, 18, 14, 5); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  }
  let hits = [];
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); hits = [];
    if (!bgCv) renderBg(); ctx.drawImage(bgCv, 0, 0);
    // dalgalar
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 2; for (let i = 0; i < 26; i++) { const wx = (hash(i, 1) * W + clock * 8) % W, wy = hash(1, i) * H; const m = MAP[Math.floor((wy - BY) / TS)]; const ch = m && m[Math.floor((wx - BX) / TS)]; if (ch && ch !== "~" && ch !== "B") continue; ctx.beginPath(); ctx.arc(wx, wy, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    if (!G) return;
    for (const row of G.grid) for (const t of row) drawTileState(t, clock);
    drawVolcano(clock); drawBoat(clock);
    // vurgular
    if (G.phase === "play" && !G.over) {
      const p = P();
      if (G.mode) { const col = G.mode === "itfaiye" ? "rgba(120,200,255," : G.mode === "kepce" ? "rgba(255,210,63," : "rgba(80,160,255,"; for (const t of abilityTargets(p)) { ctx.fillStyle = col + (.3 + .15 * Math.sin(clock * 5)) + ")"; rr(ctx, BX + t.c * TS + 4, BY + t.r * TS + 4, TS - 8, TS - 8, 10); ctx.fill(); ctx.strokeStyle = col + ".9)"; ctx.lineWidth = 3; ctx.stroke(); } }
      else for (const k of moveTargets(p).keys()) { const [c, r] = k.split(",").map(Number); ctx.fillStyle = "rgba(120,255,140," + (.22 + .12 * Math.sin(clock * 5)) + ")"; rr(ctx, BX + c * TS + 4, BY + r * TS + 4, TS - 8, TS - 8, 10); ctx.fill(); ctx.strokeStyle = "rgba(200,255,200,.9)"; ctx.lineWidth = 3; ctx.stroke(); }
      if (hintMark && hintMark.t > 0) { hintMark.t -= 1 / 60; const { c, r } = hintMark; ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 5; ctx.setLineDash([8, 6]); rr(ctx, BX + c * TS + 2, BY + r * TS + 2, TS - 4, TS - 4, 12); ctx.stroke(); ctx.setLineDash([]); }
    }
    // hayvanlar
    for (const a of G.animals) { if (a.state !== "free") continue; a.x += (a.c - a.x) * .2; a.y += (a.r - a.y) * .2; a.hop = Math.max(0, a.hop - 1 / 60); const b = Math.abs(Math.sin(clock * 3 + a.c * 2)) * 3 + a.hop * 30; drawAnimal(ctx, a.kind, cx(a.x), cy(a.y) - 4 - b, 1); const adj = G.grid.flat().some((t) => t.lava && Math.abs(t.c - a.c) + Math.abs(t.r - a.r) === 1); if (adj) { ctx.globalAlpha = .6 + .4 * Math.sin(clock * 8); txt("!", cx(a.x) + 22, cy(a.y) - 26, 22, "#FF5A3A"); ctx.globalAlpha = 1; } }
    // kurtarıcılar
    const order = G.players.map((p, i) => i).sort((i, j) => (i === G.cur) - (j === G.cur));
    for (const i of order) { const p = G.players[i]; p.x += (p.c - p.x) * .25; p.y += (p.r - p.y) * .25; const same = G.players.filter((q, j) => j < i && q.c === p.c && q.r === p.r).length; const ox = (same ? (same % 2 ? 16 : -16) : 0), oy = same > 1 ? -10 : 0; drawPawn(ctx, p.role, cx(p.x) + ox, cy(p.y) - 4 + oy, 1, i === G.cur && G.phase === "play"); p.carry.forEach((a, k) => drawAnimal(ctx, a.kind, cx(p.x) + ox + 14 + k * 10, cy(p.y) - 30 + oy, .5)); }
    for (const pp of parts) { pp.life -= 1 / 60; pp.x += pp.vx / 60; pp.y += pp.vy / 60; pp.vy += pp.g / 60; ctx.globalAlpha = Math.min(1, pp.life * 2); circle(ctx, pp.x, pp.y, pp.s, pp.c); } parts = parts.filter((q) => q.life > 0); ctx.globalAlpha = 1;
    for (const f of floats) { f.t += 1 / 60; ctx.globalAlpha = Math.max(0, 1 - f.t / 1.6); txt(f.s, f.x, f.y - f.t * 30, 16, f.col); } floats = floats.filter((f) => f.t < 1.6); ctx.globalAlpha = 1;
    topBar(); sideBar();
    if (cardShow) drawLavaCard();
    if (tipT > 0 && tipText && !cardShow) drawTip();
  }
  function topBar() {
    ctx.fillStyle = "rgba(40,15,5,.78)"; ctx.fillRect(0, 0, W, 44);
    const p = P(); if (G.phase === "play" && !G.over) { circle(ctx, 24, 22, 14, ROLES[p.role].col, 2.5); txt(ROLES[p.role].ic, 24, 23, 14, "#fff", "center", false); txt("Sıra: " + p.name, 46, 22, 19, "#fff", "left"); ctx.font = "700 19px Fredoka"; const w = ctx.measureText("Sıra: " + p.name).width; txt("(" + ROLES[p.role].n + ")", 54 + w, 22, 15, "#FFD8C0", "left"); const ax = 70 + w + ctx.measureText("(" + ROLES[p.role].n + ")").width * .8; txt("Hamle:", ax + 12, 22, 15, "#FFE0C8", "left"); for (let k = 0; k < DECKS[cfg.diff].acts; k++) circle(ctx, ax + 76 + k * 22, 22, 8, k < G.actions ? "#FFD23F" : "rgba(255,255,255,.2)", 2); }
    else if (G.phase === "lava") txt("🌋 Yanardağın sırası…", 20, 22, 19, "#FFB08A", "left");
    // kurtarılan
    ctx.save(); ctx.translate(704, 22); ctx.scale(.5, .5); ctx.fillStyle = "#C8402A"; ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -6); ctx.lineTo(30, -6); ctx.lineTo(22, 18); ctx.lineTo(-22, 18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); txt(G.saved + "/8 kurtarıldı" + (G.lost ? " · " + G.lost + " kayıp" : ""), 724, 22, 16, "#FFE14A", "left");
  }
  function button(x, y, w, h, label, col, fn, on) { const hov = mouse.x > x && mouse.x < x + w && mouse.y > y && mouse.y < y + h; ctx.fillStyle = "rgba(0,0,0,.3)"; rr(ctx, x + 2, y + 4, w, h, 12); ctx.fill(); ctx.fillStyle = col; rr(ctx, x, y + (hov ? -1 : 0), w, h, 12); ctx.fill(); ctx.strokeStyle = on ? "#FFE14A" : "#fff"; ctx.lineWidth = on ? 4 : 2.5; ctx.stroke(); txt(label, x + w / 2, y + h / 2, 16, "#fff"); hits.push({ x, y, w, h, fn }); }
  function sideBar() {
    const x0 = 806, w = 148; ctx.fillStyle = "rgba(40,15,5,.72)"; rr(ctx, x0, 50, w, 504, 14); ctx.fill();
    // öfke ölçeri
    txt("Yanardağ", x0 + w / 2, 66, 15, "#FFB08A"); for (let k = 0; k < 4; k++) { const on = k < G.rumble; ctx.fillStyle = on ? ["#FFD23F", "#FF9A2A", "#FF5A2A", "#C8202A"][k] : "rgba(255,255,255,.15)"; rr(ctx, x0 + 12 + k * 32, 80, 28, 16, 6); ctx.fill(); }
    txt("Kart: " + G.deck.length, x0 + w / 2, 108, 12, "#FFE0C8", "center", false);
    // oyuncular
    G.players.forEach((p, i) => { const y = 124 + i * 56, cur = i === G.cur; ctx.fillStyle = cur ? "rgba(255,210,63,.25)" : "rgba(255,255,255,.06)"; rr(ctx, x0 + 6, y, w - 12, 50, 10); ctx.fill(); if (cur) { ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 2.5; ctx.stroke(); } drawPawn(ctx, p.role, x0 + 26, y + 24, .7, false); txt(p.name.slice(0, 9), x0 + 46, y + 16, 14, "#fff", "left"); txt(ROLES[p.role].n, x0 + 46, y + 34, 11, "#FFD8C0", "left", false); p.carry.forEach((a, k) => drawAnimal(ctx, a.kind, x0 + 118 + k * 0, y + 30 - k * 14, .45)); hits.push({ x: x0 + 6, y, w: w - 12, h: 50, fn: () => say(p.name + " · " + ROLES[p.role].n + ": " + ROLES[p.role].d) }); });
    if (G.phase !== "play" || G.over) return;
    const p = P(); let y = 124 + G.players.length * 56 + 8;
    const ab = ABIL[p.role]; if (ab) { const n = abilityTargets(p).length, can = n > 0 && G.actions > 0; button(x0 + 8, y, w - 16, 46, ROLES[p.role].ic + " " + ab, can ? ROLES[p.role].col : "#6A5A5A", () => { if (!can) { sfx.no(); say(p.role === "pilot" && G.flew ? "Bu tur zaten uçtun." : p.role === "itfaiye" ? "Yanında soğutulacak lav yok." : "Yanında set kurulacak boş kare yok."); return; } G.mode = G.mode ? null : p.role; say(G.mode ? (p.role === "itfaiye" ? "Soğutmak istediğin lava dokun." : p.role === "kepce" ? "Seti kuracağın kareye dokun." : "Uçmak istediğin yere dokun.") : "Yürümek için yeşil karelere dokun."); }, !!G.mode); y += 54; }
    button(x0 + 8, y, w - 16, 40, "💡 İpucu", "#5B3FA8", () => { const h2 = hint(); say(h2.msg); if (h2.t) hintMark = { c: h2.t.c, r: h2.t.r, t: 3 }; }); y += 48;
    button(x0 + 8, 498, w - 16, 46, "Turu bitir ▶", "#C8402A", () => { endTurn(); });
  }
  function drawLavaCard() {
    const c = cardShow, k = Math.min(1, c.t * 4); c.t += 1 / 60; ctx.save(); ctx.translate(400, 290); ctx.scale(k, k); ctx.rotate((1 - k) * .3);
    ctx.fillStyle = "rgba(0,0,0,.35)"; rr(ctx, -150 + 6, -100 + 8, 300, 200, 18); ctx.fill(); const col = c.card === "calm" ? "#5DAF45" : c.card === "rain" ? "#3A9AE0" : c.card === "quake" ? "#8A3A2A" : "#E8602A"; ctx.fillStyle = col; rr(ctx, -150, -100, 300, 200, 18); ctx.fill(); ctx.strokeStyle = "#FFF6E8"; ctx.lineWidth = 6; ctx.stroke();
    txt(c.card === "calm" ? "😴" : c.card === "rain" ? "🌧️" : c.card === "quake" ? "💥" : "🌋", 0, -46, 40, "#fff", "center", false); txt(c.title, 0, 6, 30, "#FFF6E8"); ctx.font = "600 16px Fredoka"; ctx.fillStyle = "#FFF6E8"; ctx.textAlign = "center"; const words = c.text.split(" "); let line = "", ly = 46; for (const wd of words) { const tt = line ? line + " " + wd : wd; if (ctx.measureText(tt).width > 250) { ctx.fillText(line, 0, ly); line = wd; ly += 20; } else line = tt; } ctx.fillText(line, 0, ly); ctx.restore();
  }
  function drawTip() { ctx.font = "600 15px Fredoka, sans-serif"; const words = tipText.split(" "), lines = []; let cur = ""; for (const w2 of words) { const tt = cur ? cur + " " + w2 : w2; if (ctx.measureText(tt).width > 560 && cur) { lines.push(cur); cur = w2; } else cur = tt; } lines.push(cur); const w = Math.min(600, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28), hh = lines.length * 20 + 12, x = 400 - w / 2, y = 560 - hh; ctx.globalAlpha = Math.min(1, tipT * 2); ctx.fillStyle = "rgba(255,246,232,.95)"; rr(ctx, x, y, w, hh, 10); ctx.fill(); ctx.strokeStyle = "#E8602A"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#3A1E14"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; lines.forEach((l, i) => ctx.fillText(l, 400, y + 16 + i * 20)); ctx.globalAlpha = 1; }

  /* ---------- güncelleme ---------- */
  function update(dt) {
    clock += dt; shake = Math.max(0, shake - dt); tipT -= dt;
    if (G && G.phase === "lava" && cardShow) { lavaT -= dt; if (lavaT <= 0) { if (lavaQ.length) { stepLava(); lavaT = .35; } else { lavaT = 9; setTimeout(finishLava, fast ? 0 : 450); } } }
  }

  /* ---------- girdi ---------- */
  let mouse = { x: -1, y: -1 };
  const toC = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  cv.addEventListener("pointermove", (e) => { mouse = toC(e); });
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); const p = toC(e); mouse = p; click(p.x, p.y); });
  function click(x, y) {
    for (let i = hits.length - 1; i >= 0; i--) { const h2 = hits[i]; if (x >= h2.x && x <= h2.x + h2.w && y >= h2.y && y <= h2.y + h2.h) { sfxClick(); h2.fn(); return; } }
    if (!G || G.phase !== "play" || G.over) return; const c = Math.floor((x - BX) / TS), r = Math.floor((y - BY) / TS); if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return;
    if (G.mode) { if (!doAbility(c, r)) { sfx.no(); } return; }
    if (!doMove(c, r)) { const t = tile(c, r); const a = animalAt(c, r); if (a) say(ANAME[a.kind] + " yardım bekliyor! Yanına yürü."); else if (t && t.lava) say("Lav çok sıcak! Oraya gidemezsin."); else sfx.no(); }
  }
  const sfxClick = () => tone(1200, .04, "square", .03);
  addEventListener("keydown", (e) => { if (!G || G.phase !== "play" || !$("card").hidden) return; if (e.code === "Enter" || e.code === "KeyE") endTurn(); const p = P(), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (d) { e.preventDefault(); doMove(p.c + d[0], p.r + d[1]) || sfx.no(); } });

  /* ---------- kartlar (DOM) ---------- */
  function card(html, buttons) { return new Promise((res) => { const c = $("card"), cin = $("cin"); cin.innerHTML = html; const bx = document.createElement("div"); bx.className = "menu-btns"; buttons.forEach((b, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "btn" + (i === 0 ? " go" : ""); e.textContent = b; e.onclick = () => { audio(); c.hidden = true; res(i); }; bx.appendChild(e); }); cin.appendChild(bx); c.hidden = false; bx.querySelector("button").focus(); if (fast) { c.hidden = true; } }); }
  function hideCard() { $("card").hidden = true; }
  $("helpBtn").onclick = () => { audio(); card("<h2>Nasıl oynanır?</h2><ul><li>Sırası gelen kurtarıcı <b>" + DECKS[cfg.diff].acts + " hamle</b> yapar: yeşil karelere dokunup yürür ya da özel yeteneğini kullanır.</li><li>Hayvanın karesine girince onu taşırsın. Limandaki iskeleye (tahtalar) gelince hayvan gemiye biner.</li><li>Her oyuncudan sonra yanardağ bir kart çeker: lav yayılır, bazen yağmur yağar, bazen deprem olur.</li><li><b>İtfaiyeci</b> lavı soğutur, <b>Kepçeci</b> set kurar, <b>Pilot</b> uçar, <b>Kaşif</b> hızlı koşar ve 2 hayvan taşır.</li><li>Lav limana ulaşmadan bütün hayvanları kurtarın! Birlikte konuşun, plan yapın.</li></ul>", ["Anladım"]); };

  /* ---------- kurulum ---------- */
  function pawnCanvas(role) { const c = document.createElement("canvas"); c.width = 92; c.height = 92; const x = c.getContext("2d"); x.scale(2, 2); drawPawn(x, role, 23, 26, .9, false); return c; }
  function renderSetup() {
    const box = $("rows"); box.innerHTML = "";
    cfg.players.forEach((p, i) => { const r = document.createElement("div"); r.className = "prow"; r.style.setProperty("--pc", ROLES[p.role].col); r.appendChild(pawnCanvas(p.role));
      const inp = document.createElement("input"); inp.value = p.name; inp.maxLength = 10; inp.setAttribute("aria-label", (i + 1) + ". kurtarıcının adı"); inp.oninput = () => { p.name = inp.value; }; r.appendChild(inp);
      const sel = document.createElement("select"); sel.setAttribute("aria-label", "Rol"); ROLE_KEYS.forEach((k) => { const o = document.createElement("option"); o.value = k; o.textContent = ROLES[k].ic + " " + ROLES[k].n; if (cfg.players.some((q, j) => j !== i && q.role === k)) o.disabled = true; sel.appendChild(o); }); sel.value = p.role; sel.onchange = () => { p.role = sel.value; renderSetup(); }; r.appendChild(sel);
      if (cfg.players.length > 1) { const d = document.createElement("button"); d.type = "button"; d.className = "del"; d.textContent = "✕"; d.setAttribute("aria-label", "Kurtarıcıyı çıkar"); d.onclick = () => { cfg.players.splice(i, 1); renderSetup(); }; r.appendChild(d); }
      box.appendChild(r); });
    $("addP").hidden = cfg.players.length >= 4; $("diff").value = String(cfg.diff);
    const b = cfg.best || [0, 0, 0]; $("bestTxt").innerHTML = "Rol açıklamaları: " + ROLE_KEYS.map((k) => "<b>" + ROLES[k].n + "</b> " + ROLES[k].d.toLowerCase()).join(" ") + (b.some((x) => x) ? "<br>En iyi: Kolay " + "⭐".repeat(b[0] || 0) + " · Normal " + "⭐".repeat(b[1] || 0) + " · Zor " + "⭐".repeat(b[2] || 0) : "");
  }
  $("addP").onclick = () => { const free = ROLE_KEYS.find((k) => !cfg.players.some((p) => p.role === k)); cfg.players.push({ name: ["Babam", "Annem", "Oyuncu"][cfg.players.length % 3], role: free }); renderSetup(); };
  $("diff").onchange = () => { cfg.diff = +$("diff").value; };
  $("start").onclick = () => { audio(); cfg.diff = +$("diff").value; cfg.players.forEach((p, i) => { p.name = (p.name || "").trim() || "Oyuncu " + (i + 1); }); saveCfg(); newGame(); };
  function showSetup() { scene = "setup"; G = null; hideCard(); $("setup").hidden = false; renderSetup(); }
  $("menuBtn").onclick = () => { if (G && !G.over && !confirm("Oyun bitsin mi?")) return; showSetup(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };
  function drawLogo() { const c = $("logoCv"), x = c.getContext("2d"); x.clearRect(0, 0, 440, 170); const old = ctx; ctx = x; const g2 = G; G = { rumble: 3 }; x.save(); x.translate(220 - cx(7), 120 - cy(3)); x.scale(1, 1); drawVolcano(1.3); x.restore(); G = g2; drawPawn(x, "itfaiye", 90, 130, 1.3, false); drawPawn(x, "kasif", 350, 130, 1.3, false); drawAnimal(x, "tavsan", 140, 140, 1.1); drawAnimal(x, "tilki", 300, 142, 1.1); ctx = old; }

  /* ---------- ölçek ve döngü ---------- */
  const stage = $("stage"), screen = $("screen");
  function fit() { const w = screen.clientWidth, h = screen.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screen); fit();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!fast) update(dt); draw(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLogo); drawLogo(); showSetup();

  window.__ya = { get G() { return G; }, cfg, newGame, doMove, doAbility, endTurn, moveTargets, abilityTargets, hint, setFast(v) { fast = v; }, update, bfsDist, tile, passable, cap, DECKS, draw, click };
})();
