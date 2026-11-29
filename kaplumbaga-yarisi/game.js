(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "kaplumbaga-yarisi";
  const $ = id => document.getElementById(id);

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 16) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q, when) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when || ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    shake() { const t = now(); for (let i = 0; i < 7; i++) noise(.05, .14, 900 + Math.random() * 900, 2, t + i * .06); },
    hop(i) { tone(380 + i * 70, .09, "sine", .07); }, coin() { const t = now(); tone(1319, .07, "square", .04, t); tone(1760, .12, "square", .04, t + .06); },
    lose() { tone(240, .2, "square", .05, 0, 160); }, tap() { tone(660, .05, "triangle", .05); }, turn() { tone(880, .1, "sine", .06); tone(1175, .14, "sine", .05, now() + .09); },
    leg() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, "triangle", .07, t + i * .09)); },
    fanfare() { const t = now(); [[523, 0], [659, .14], [784, .28], [1047, .44], [784, .62], [1047, .74], [1319, .92]].forEach(([f, d]) => { tone(f, .32, "triangle", .08, t + d); tone(f / 2, .32, "sine", .05, t + d); }); },
    place() { tone(520, .08, "sine", .07, 0, 1040); }
  };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  const TC = [
    { n: "Kırmızı", c: "#E8503A", d: "#A82E1E", l: "#F8A090" }, { n: "Mavi", c: "#3A86E0", d: "#1E569E", l: "#9AC6F6" },
    { n: "Sarı", c: "#F2C230", d: "#B08A10", l: "#FAE290" }, { n: "Yeşil", c: "#3DAE5A", d: "#237A3A", l: "#98DCA8" }, { n: "Mor", c: "#9A5AD8", d: "#663298", l: "#CEA8F2" }
  ];
  const PAV = [{ e: "🦊", c: "#F28A3A" }, { e: "🐰", c: "#E87AB0" }, { e: "🐻", c: "#A8724A" }, { e: "🐼", c: "#5A6A7A" }];
  const FIN = 16, PAY = [8, 5, 3, 2, 1];

  let store = { wins: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  let cfg = store.cfg || { seats: [{ name: "Egemen", type: "h" }, { name: "Enes", type: "h" }, { name: "Anne", type: "easy" }, { name: "Baba", type: "off" }], hints: 1, speed: 1 };
  const pname = (s, i) => s.type === "h" ? ((s.name || "").trim() || "Oyuncu " + (i + 1)) : ["Tilki", "Tavşan", "Ayı", "Panda"][i] + " Robot";

  // ---------- oyun kuralları ----------
  let G = null;
  const rnd = n => Math.floor(Math.random() * n);
  function newGame(c) {
    const seats = c.seats.map((s, i) => ({ s, i })).filter(o => o.s.type !== "off");
    const cells = []; for (let i = 0; i < 24; i++) cells.push([]);
    const order = [0, 1, 2, 3, 4].sort(() => Math.random() - .5);
    for (const t of order) cells[1 + rnd(3)].push(t);
    G = {
      cells, dice: [0, 1, 2, 3, 4], rolled: [], tiles: [[5, 3, 2], [5, 3, 2], [5, 3, 2], [5, 3, 2], [5, 3, 2]],
      P: seats.map(o => ({ av: o.i, name: pname(o.s, o.i), type: o.s.type, coins: 3, bets: [], used: [], spect: null, st: { rolls: 0, betWon: 0 } })),
      spect: {}, fw: [], fl: [], cur: 0, leg: 1, over: false, hints: c.hints, speed: c.speed, log: []
    };
    resetUI(); ver++; startTurn();
  }
  const where = t => { for (let i = 0; i < G.cells.length; i++) { const k = G.cells[i].indexOf(t); if (k >= 0) return [i, k]; } return [-1, -1]; };
  function ranking(cells) { const r = []; for (let i = cells.length - 1; i >= 0; i--) for (let k = cells[i].length - 1; k >= 0; k--) r.push(cells[i][k]); return r; }
  // taşları yürüt (saf): yeni hücre dizisi ve yaprak sahibi döner
  function moveCells(cells, spect, t, v) {
    let i = -1, k = -1; for (let q = 0; q < cells.length; q++) { const j = cells[q].indexOf(t); if (j >= 0) { i = q; k = j; break; } }
    const nc = cells.map(a => a.slice()), mov = nc[i].splice(k);
    let to = i + v, hit = null, under = false;
    const sp = spect[to]; if (sp && to <= FIN) { hit = sp; to += sp.dir; if (sp.dir < 0) under = true; }
    to = Math.min(to, nc.length - 1);
    if (under) nc[to] = mov.concat(nc[to]); else nc[to] = nc[to].concat(mov);
    return { cells: nc, from: i, to, mov, hit, under, mid: i + v };
  }
  // etap olasılıkları (kesin sayım)
  let probCache = { v: -1 }, ver = 0;
  function legProbs() {
    if (probCache.v === ver) return probCache;
    const p1 = [0, 0, 0, 0, 0], p2 = [0, 0, 0, 0, 0], land = new Array(24).fill(0); let tot = 0;
    const rec = (cells, dice, w) => {
      if (!dice.length || cells.slice(FIN + 1).some(a => a.length)) { const r = ranking(cells); p1[r[0]] += w; p2[r[1]] += w; tot += w; return; }
      for (let j = 0; j < dice.length; j++) { const rest = dice.slice(0, j).concat(dice.slice(j + 1)); for (let v = 1; v <= 3; v++) { const m = moveCells(cells, G.spect, dice[j], v); if (m.mid <= FIN) land[m.mid] += w; rec(m.cells, rest, w / dice.length / 3); } }
    };
    rec(G.cells, G.dice, 1);
    probCache = { v: ver, p1: p1.map(x => x / tot), p2: p2.map(x => x / tot), land, win: null };
    return probCache;
  }
  function raceProbs(n) {
    const pc = legProbs(); if (pc.win) return pc;
    const win = [0, 0, 0, 0, 0], lose = [0, 0, 0, 0, 0];
    for (let s = 0; s < (n || 300); s++) {
      let cells = G.cells, dice = G.dice.slice(), sp = G.spect, guard = 0;
      while (guard++ < 200) {
        if (!dice.length) { dice = [0, 1, 2, 3, 4]; sp = {}; }
        const j = rnd(dice.length), t = dice.splice(j, 1)[0]; cells = moveCells(cells, sp, t, 1 + rnd(3)).cells;
        if (cells.slice(FIN + 1).some(a => a.length)) break;
      }
      const r = ranking(cells); win[r[0]]++; lose[r[4]]++;
    }
    pc.win = win.map(x => x / (n || 300)); pc.lose = lose.map(x => x / (n || 300)); return pc;
  }
  const leader = () => ranking(G.cells)[0];

  // eylemler
  function actBet(c) { const p = G.P[G.cur], v = G.tiles[c].shift(); p.bets.push({ c, v }); logm(p.name + " " + TC[c].n + " bileti aldı (" + v + ")"); sfx.place(); ver++; endAction(); }
  function actSpect(cell, dir) {
    const p = G.P[G.cur]; if (p.spect) delete G.spect[p.spect.cell];
    p.spect = { cell, dir }; G.spect[cell] = { p: G.cur, dir }; logm(p.name + " " + cell + ". kareye " + (dir > 0 ? "yaprak" : "çamur") + " koydu"); sfx.place(); ver++; endAction();
  }
  function actFinal(pile, c) { const p = G.P[G.cur]; p.used.push(c); (pile === "w" ? G.fw : G.fl).push({ p: G.cur, c }); logm(p.name + " büyük tahmin yaptı (" + (pile === "w" ? "kazanan" : "sonuncu") + ")"); sfx.place(); ver++; endAction(); }
  function actRoll() {
    const p = G.P[G.cur], j = rnd(G.dice.length), t = G.dice.splice(j, 1)[0], v = 1 + rnd(3);
    p.coins++; p.st.rolls++; G.rolled.push({ c: t, v }); sfx.shake(); coinFx(G.cur, 1);
    const m = moveCells(G.cells, G.spect, t, v);
    anim = { k: "roll", t: 0, c: t, v, m, hop: 0 };
    phase = "anim";
  }
  function finishMove() {
    const m = anim.m; G.cells = m.cells; ver++;
    if (m.hit) { G.P[m.hit.p].coins++; coinFx(m.hit.p, 1); toast((m.hit.dir > 0 ? "🍃 Yaprak! " : "🟤 Çamur! ") + G.P[m.hit.p].name + " +1"); }
    logm(TC[anim.c].n + " " + anim.v + " kare yürüdü");
    anim = null;
    if (G.cells.slice(FIN + 1).some(a => a.length)) { legEnd(true); return; }
    if (!G.dice.length) { legEnd(false); return; }
    endAction();
  }
  function legEnd(race) {
    const r = ranking(G.cells), lines = [];
    G.P.forEach((p, k) => { let d = 0; for (const b of p.bets) { const x = b.c === r[0] ? b.v : b.c === r[1] ? 1 : -1; d += x; if (x > 0) p.st.betWon++; } if (p.bets.length) { p.coins = Math.max(0, p.coins + d); lines.push({ k, d, bets: p.bets.slice() }); if (d) coinFx(k, d); } p.bets = []; p.spect = null; });
    G.tiles = [[5, 3, 2], [5, 3, 2], [5, 3, 2], [5, 3, 2], [5, 3, 2]]; G.spect = {}; G.dice = [0, 1, 2, 3, 4];
    const legWas = G.leg; G.leg++; ver++;
    banner = { k: "leg", t: 0, leg: legWas, lines, first: r[0], second: r[1], race };
    sfx.leg(); phase = "banner"; save();
  }
  function raceEnd() {
    const r = ranking(G.cells), fl = [];
    const pay = (pile, target) => { let n = 0; for (const b of pile) { const p = G.P[b.p]; if (b.c === target) { p.coins += PAY[Math.min(4, n++)]; fl.push([b.p, PAY[Math.min(4, n - 1)]]); } else { p.coins = Math.max(0, p.coins - 1); fl.push([b.p, -1]); } } };
    pay(G.fw, r[0]); pay(G.fl, r[4]);
    G.over = true; phase = "over"; store.save = null;
    let best = -1, bi = 0; G.P.forEach((p, k) => { if (p.coins > best) { best = p.coins; bi = k; } });
    const tied = G.P.filter(p => p.coins === best);
    if (tied.length === 1 && G.P[bi].type === "h") store.wins[G.P[bi].name] = (store.wins[G.P[bi].name] || 0) + 1;
    persist(); sfx.fanfare(); for (let k = 0; k < 6; k++) setTimeout(() => burst(100 + Math.random() * 500, 120 + Math.random() * 200, TC[k % 5].c, 26), k * 200);
    const g0 = G; setTimeout(() => { if (G === g0) showOver(r, tied); }, fast ? 0 : 1500);
  }
  function showOver(r, tied) {
    const w = tied[0];
    $("overT").textContent = tied.length > 1 ? "🤝 Berabere!" : (w.type === "h" ? "🏆 " : "🤖 ") + w.name + " kazandı!";
    $("overS").textContent = "Yarışı " + TC[r[0]].n + " kaplumbağa kazandı, " + TC[r[4]].n + " sonuncu oldu.";
    const rows = ['<div class="row h"><span></span><span>Oyuncu</span><span>Altın</span><span>Tutan bilet</span><span>Zar</span></div>'];
    G.P.map((p, k) => ({ p, k })).sort((a, b) => b.p.coins - a.p.coins).forEach(({ p }) => rows.push('<div class="row"><span class="dot" style="background:' + PAV[p.av].c + '"></span><span>' + PAV[p.av].e + " " + esc(p.name) + "</span><span>" + p.coins + " 🪙</span><span>" + p.st.betWon + "</span><span>" + p.st.rolls + "</span></div>"));
    $("overStats").innerHTML = rows.join(""); $("over").hidden = false;
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function endAction() { save(); setTimeout0(nextTurn); }
  let pendingNext = 0; function setTimeout0(f) { pendingNext = .35; nextFn = f; phase = "wait"; } let nextFn = null;
  function nextTurn() { G.cur = (G.cur + 1) % G.P.length; startTurn(); }
  function startTurn() {
    sel = null; const p = G.P[G.cur];
    phase = p.type === "h" ? "turn" : "cpu"; cpuT = G.speed === 2 ? .35 : 1.1;
    turnBan = { t: 0 }; if (p.type === "h") sfx.turn(); save();
  }
  function save() { if (!G || G.over) return; store.save = JSON.parse(JSON.stringify(G)); persist(); }
  function load() { if (!store.save) return false; G = JSON.parse(JSON.stringify(store.save)); resetUI(); ver++; startTurn(); return true; }

  // ---------- bilgisayar ----------
  function cpuChoose() {
    const p = G.P[G.cur], hard = p.type === "hard", pr = legProbs(), opts = [];
    opts.push({ a: "roll", ev: 1 });
    for (let c = 0; c < 5; c++) if (G.tiles[c].length) { const v = G.tiles[c][0]; opts.push({ a: "bet", c, ev: v * pr.p1[c] + pr.p2[c] - (1 - pr.p1[c] - pr.p2[c]) }); }
    if (!p.spect) {
      const occ = new Set(); G.cells.forEach((a, i) => { if (a.length) occ.add(i); });
      let best = -1, bc = -1; const tot = pr.land.reduce((a, b) => a + b, 0) || 1;
      for (let c = 2; c <= FIN; c++) { if (occ.has(c) || G.spect[c] || G.spect[c - 1] || G.spect[c + 1]) continue; const v = pr.land[c] / tot * G.dice.length; if (v > best) { best = v; bc = c; } }
      if (bc > 0) opts.push({ a: "spect", cell: bc, dir: Math.random() < .6 ? 1 : -1, ev: best * .9 });
    }
    if (G.leg >= 2 || G.cells.slice(10).some(a => a.length)) {
      const rp = raceProbs(250);
      for (let c = 0; c < 5; c++) if (!p.used.includes(c)) {
        const pw = PAY[Math.min(4, G.fw.length)], pl = PAY[Math.min(4, G.fl.length)];
        opts.push({ a: "final", pile: "w", c, ev: rp.win[c] * pw - (1 - rp.win[c]) - .4 });
        opts.push({ a: "final", pile: "l", c, ev: rp.lose[c] * pl - (1 - rp.lose[c]) - .4 });
      }
    }
    opts.sort((a, b) => b.ev - a.ev);
    if (hard) return opts[0];
    if (Math.random() < .35) return opts.find(o => o.a === "roll");
    const good = opts.filter(o => o.ev > .2 && o.a !== "final"); return good.length ? good[rnd(Math.min(3, good.length))] : opts.find(o => o.a === "roll");
  }
  function doOpt(o) { if (o.a === "roll") actRoll(); else if (o.a === "bet") actBet(o.c); else if (o.a === "spect") actSpect(o.cell, o.dir); else actFinal(o.pile, o.c); }

  // ---------- arayüz durumu ----------
  let phase = "setup", anim = null, banner = null, turnBan = null, toastM = null, cpuT = 0, clock = 0, sel = null, spDir = 1, finPile = "w";
  let parts = [], floats = [], logs = [];
  function resetUI() { anim = null; banner = null; turnBan = null; toastM = null; sel = null; parts = []; floats = []; logs = []; $("over").hidden = true; }
  function logm(m) { logs.push({ m, t: 0 }); if (logs.length > 3) logs.shift(); }
  function toast(m, d) { toastM = { m, t: 0, d: d || 2 }; }
  function burst(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 200; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100, t: 0, col: Math.random() < .3 ? "#FFE27A" : col, r: 2 + Math.random() * 3 }); } }
  function coinFx(k, d) { const r = chipRect(k); floats.push({ x: r.x + r.w - 30, y: r.y + 10, t: 0, txt: (d > 0 ? "+" : "") + d + " 🪙", col: d > 0 ? "#FFE27A" : "#FF9A8A" }); if (d > 0) sfx.coin(); else sfx.lose(); }

  // ---------- düzen ----------
  const CX = 340, CY = 262, RX = 300, RY = 178;
  function trackPt(t) { const a = Math.PI / 2 + .42 - t * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [CX + RX * Math.sign(c) * Math.pow(Math.abs(c), .75), CY + RY * Math.sign(s) * Math.pow(Math.abs(s), .75)]; }
  const cellPt = i => trackPt((Math.min(i, FIN + 1.6) - .5) / (FIN + .9));
  const PANEL = { x: 692, y: 10, w: 258, h: 470 };
  const rowRect = c => ({ x: 700, y: 52 + c * 60, w: 242, h: 54 });
  const BROLL = { x: 700, y: 360, w: 242, h: 54 }, BSPECT = { x: 700, y: 420, w: 118, h: 52 }, BFIN = { x: 824, y: 420, w: 118, h: 52 };
  function chipRect(k) { const n = G.P.length, w = Math.min(232, (940 - (n - 1) * 8) / n); return { x: 10 + k * (w + 8), y: 500, w, h: 90 }; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

  // ---------- giriş ----------
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const finRects = () => { const R = []; for (let c = 0; c < 5; c++) R.push({ c, x: 190 + c * 64, y: 300, w: 56, h: 56 }); return R; };
  const pileRects = () => [{ k: "w", x: 200, y: 222, w: 140, h: 50 }, { k: "l", x: 350, y: 222, w: 140, h: 50 }];
  const dirRects = () => [{ d: 1, x: 220, y: 236, w: 120, h: 50 }, { d: -1, x: 350, y: 236, w: 120, h: 50 }];
  const CANCEL = { x: 290, y: 372, w: 110, h: 40 };
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); if (!G) return; const [x, y] = toC(e);
    if (phase === "banner") { if (banner.t > .6) closeBanner(); return; }
    if (phase === "anim") { if (anim && G.P[G.cur].type === "h") anim.t += 5; return; }
    if (phase === "turn") {
      for (let c = 0; c < 5; c++) if (inR(x, y, rowRect(c))) { if (G.tiles[c].length) actBet(c); else { sfx.lose(); toast("Bu rengin bileti kalmadı"); } return; }
      if (inR(x, y, BROLL)) { actRoll(); return; }
      if (inR(x, y, BSPECT)) { phase = "spect"; sfx.tap(); return; }
      if (inR(x, y, BFIN)) { if (G.P[G.cur].used.length >= 5) { toast("Tahmin kartın kalmadı"); return; } phase = "final"; finPile = "w"; sfx.tap(); return; }
    } else if (phase === "spect") {
      for (const r of dirRects()) if (inR(x, y, r)) { spDir = r.d; sfx.tap(); return; }
      if (inR(x, y, CANCEL)) { phase = "turn"; return; }
      for (let c = 2; c <= FIN; c++) { const [px, py] = cellPt(c); if (Math.hypot(x - px, y - py) < 30) { if (spectOk(c)) actSpect(c, spDir); else { sfx.lose(); toast("Buraya konamaz"); } return; } }
    } else if (phase === "final") {
      for (const r of pileRects()) if (inR(x, y, r)) { finPile = r.k; sfx.tap(); return; }
      for (const r of finRects()) if (inR(x, y, r)) { if (G.P[G.cur].used.includes(r.c)) { sfx.lose(); return; } actFinal(finPile, r.c); return; }
      if (inR(x, y, CANCEL)) { phase = "turn"; return; }
    }
  });
  function spectOk(c) { if (c < 2 || c > FIN || G.cells[c].length) return false; const own = G.P[G.cur].spect; for (const d of [-1, 0, 1]) { const s = G.spect[c + d]; if (s && !(own && own.cell === c + d)) return false; } return true; }
  function closeBanner() { const race = banner.race; banner = null; if (race) raceEnd(); else nextTurn(); }
  addEventListener("keydown", e => { if (!$("help").hidden && e.key === "Escape") $("help").hidden = true; });

  // ---------- güncelleme ----------
  function update(dt) {
    clock += dt;
    parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; return p.t < 1.3; });
    floats = floats.filter(f => (f.t += dt) < 1.4);
    logs.forEach(l => l.t += dt);
    if (toastM && (toastM.t += dt) > toastM.d) toastM = null;
    if (turnBan && (turnBan.t += dt) > 1.4) turnBan = null;
    if (!G) return;
    if (phase === "wait") { pendingNext -= dt; if (pendingNext <= 0) { const f = nextFn; nextFn = null; f(); } }
    else if (phase === "cpu") { cpuT -= dt; if (cpuT <= 0) doOpt(cpuChoose()); }
    else if (phase === "anim" && anim) {
      const sp = G.speed === 2 && G.P[G.cur].type !== "h" ? 2.2 : 1;
      anim.t += dt * sp;
      const shakeT = .7, hopT = .26, n = anim.m.mid - anim.m.from, extra = anim.m.to !== anim.m.mid ? 1 : 0;
      const h = Math.floor((anim.t - shakeT) / hopT);
      if (h >= 0 && h > anim.hop - 1 && h < n + extra) { if (h >= anim.hop) { anim.hop = h + 1; sfx.hop(h); } }
      if (anim.t >= shakeT + (n + extra) * hopT + .25) finishMove();
    } else if (phase === "banner") { banner.t += dt; if (banner.t > (G.P.some(p => p.type === "h") ? 99 : 3)) closeBanner(); if (banner && !G.P.some(p => p.type === "h") && banner.t > 2.5) closeBanner(); }
  }

  // ---------- çizim ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function turtle(x, y, c, s, face, bob) {
    const C = TC[c]; ctx.save(); ctx.translate(x, y); ctx.scale(s * (face || 1), s);
    const legP = Math.sin(bob || 0) * 3;
    ctx.fillStyle = "#7AB84A"; for (const [lx, ly] of [[-14, 6], [12, 6]]) { ctx.beginPath(); ctx.ellipse(lx + legP * (lx > 0 ? 1 : -1), ly, 6, 4, 0, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(24, -4, 9, 7, -.2, 0, 7); ctx.fill(); circ(27, -6, 2.2, "#fff"); circ(27.6, -6, 1.2, "#222");
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-30, 3); ctx.lineTo(-21, 5); ctx.fill();
    ctx.fillStyle = C.d; ctx.beginPath(); ctx.ellipse(0, 1, 23, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.c; ctx.beginPath(); ctx.ellipse(0, -2, 22, 13, 0, Math.PI, 0); ctx.lineTo(22, 2); ctx.lineTo(-22, 2); ctx.fill();
    ctx.strokeStyle = C.l; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -13); ctx.lineTo(-12, -2); ctx.moveTo(8, -13); ctx.lineTo(12, -2); ctx.moveTo(-6, -8); ctx.lineTo(6, -8); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-6, -9, 7, 3, -.3, 0, 7); ctx.fill();
    ctx.restore();
  }
  function die(x, y, s, c, v) {
    const C = TC[c]; ctx.fillStyle = C.d; rr(x - s / 2, y - s / 2 + 3, s, s, 6); ctx.fill(); ctx.fillStyle = C.c; rr(x - s / 2, y - s / 2, s, s, 6); ctx.fill();
    ctx.fillStyle = "#fff"; const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]] }[v] || [];
    for (const [a, b] of P) { ctx.beginPath(); ctx.arc(x + a * s * .25, y + b * s * .25, s * .1, 0, 7); ctx.fill(); }
  }
  function drawBoard() {
    // çayır
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9AD46A"); g.addColorStop(1, "#6AAE4A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.18)"; for (let k = 0; k < 60; k++) { const x = (k * 137) % 680, y = (k * 89) % 480; ctx.beginPath(); ctx.ellipse(x, y, 6, 2, .4, 0, 7); ctx.fill(); }
    // çiçekler
    for (let k = 0; k < 18; k++) { const x = 20 + (k * 233) % 660, y = 20 + (k * 151) % 450, [tx, ty] = [x - CX, y - CY]; if ((tx * tx) / ((RX + 50) * (RX + 50)) + (ty * ty) / ((RY + 50) * (RY + 50)) < 1) continue; for (let p = 0; p < 5; p++) circ(x + Math.cos(p * 1.26) * 4, y + Math.sin(p * 1.26) * 4, 3, ["#FFF", "#FFD8E8", "#FFF2A0"][k % 3]); circ(x, y, 2.5, "#F2A23A"); }
    // patika
    ctx.strokeStyle = "#D8B884"; ctx.lineWidth = 64; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    for (let t = 0; t <= 1.001; t += .01) { const [x, y] = trackPt(t); if (!t) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = "#E8CE9A"; ctx.lineWidth = 52; ctx.stroke();
    // gölet (orta)
    ctx.fillStyle = "#5AAED8"; ctx.beginPath(); ctx.ellipse(CX, CY + 6, 170, 78, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#7CC6EA"; ctx.beginPath(); ctx.ellipse(CX - 10, CY, 150, 64, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(CX - 60 + k * 50, CY - 20 + k * 14, 20 + Math.sin(clock + k) * 4, 5, 0, 0, 7); ctx.stroke(); }
    // bitiş çizgisi
    const [fx1, fy1] = trackPt(1 - .45 / (FIN + .9) + .0), a = trackPt(1 - .3 / (FIN + .9)), b = trackPt(1 - .6 / (FIN + .9)), ang = Math.atan2(a[1] - b[1], a[0] - b[0]) + Math.PI / 2;
    ctx.save(); ctx.translate(fx1 + 0, fy1); ctx.rotate(ang); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? "#fff" : "#2A2A2A"; ctx.fillRect(-32 + i * 8, -8 + j * 8, 8, 8); } ctx.restore();
    // kareler
    for (let i = 1; i <= FIN; i++) {
      const [x, y] = cellPt(i), hl = phase === "spect" && G.P[G.cur].type === "h" && spectOk(i);
      ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.ellipse(x, y + 5, 27, 15, 0, 0, 7); ctx.fill();
      ctx.fillStyle = hl ? "#FFF6C0" : "#F6EAD0"; ctx.beginPath(); ctx.ellipse(x, y, 27, 16, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = hl ? "rgba(242,162,58," + (.6 + .4 * Math.sin(clock * 6)) + ")" : "#C8A870"; ctx.lineWidth = hl ? 4 : 2; ctx.stroke();
      ctx.fillStyle = "#A8885A"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(i, x, y + 9);
      const s = G.spect[i];
      if (s) { if (s.dir > 0) { ctx.fillStyle = "#4CAE3A"; ctx.beginPath(); ctx.ellipse(x - 2, y - 2, 15, 8, -.4, 0, 7); ctx.fill(); ctx.strokeStyle = "#2E7A2A"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 14, y + 4); ctx.lineTo(x + 10, y - 7); ctx.stroke(); } else { ctx.fillStyle = "#8A6A42"; ctx.beginPath(); ctx.ellipse(x, y, 18, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#6A4E2E"; circ(x - 5, y - 1, 3, "#6A4E2E"); circ(x + 6, y + 2, 2.5, "#6A4E2E"); }
        ctx.font = "16px sans-serif"; ctx.fillText(PAV[G.P[s.p].av].e, x + 18, y - 14); ctx.fillStyle = "#fff"; ctx.font = "700 11px Fredoka,sans-serif"; ctx.fillText(s.dir > 0 ? "+1" : "−1", x - 16, y - 14); }
    }
    // bitiş bayrağı
    const [ex, ey] = cellPt(FIN + 1); ctx.fillStyle = "#5A4A3A"; ctx.fillRect(ex - 2, ey - 60, 4, 60); ctx.fillStyle = "#E8503A"; ctx.beginPath(); ctx.moveTo(ex + 2, ey - 60); ctx.lineTo(ex + 34 + Math.sin(clock * 5) * 3, ey - 50); ctx.lineTo(ex + 2, ey - 40); ctx.fill();
  }
  function drawTurtles() {
    const items = [];
    const movingSet = anim ? new Set(anim.m.mov) : null;
    G.cells.forEach((st, i) => st.forEach((t, k) => { if (movingSet && movingSet.has(t)) return; const [x, y] = cellPt(i); items.push({ t, x, y: y - 6 - k * 15, z: y + k * .01 }); }));
    if (anim) {
      const shakeT = .7, hopT = .26, m = anim.m, n = m.mid - m.from, extra = m.to !== m.mid ? 1 : 0;
      let pos = m.from, frac = 0; const e = anim.t - shakeT;
      if (e > 0) { const h = Math.min(n + extra, e / hopT); const hi = Math.floor(h); frac = h - hi; pos = hi; }
      const path = []; for (let q = m.from; q <= m.mid; q++) path.push(q); if (extra) path.push(m.to);
      const a = cellPt(path[Math.min(pos, path.length - 1)]), b = cellPt(path[Math.min(pos + 1, path.length - 1)]);
      const x = a[0] + (b[0] - a[0]) * frac, y = a[1] + (b[1] - a[1]) * frac - Math.sin(frac * Math.PI) * 26;
      const base = pos + frac >= path.length - 1 && m.under ? 0 : (G.cells[path[Math.min(pos, path.length - 1)]] || []).filter(t => !movingSet.has(t)).length;
      m.mov.forEach((t, k) => items.push({ t, x, y: y - 6 - (base + k) * 15, z: 9999 + k, mv: 1 }));
    }
    items.sort((p, q) => p.z - q.z);
    const lead = leader();
    for (const it of items) { ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(it.x, it.y + 12, 20, 5, 0, 0, 7); ctx.fill(); turtle(it.x, it.y, it.t, 1, 1, it.mv ? clock * 20 : 0); if (it.t === lead && !anim) { ctx.font = "16px sans-serif"; ctx.textAlign = "center"; ctx.fillText("👑", it.x, it.y - 22); } }
  }
  function drawPond() {
    // zar torbası
    const bx = CX - 100, by = CY + 4, sh = anim && anim.t < .7 ? Math.sin(anim.t * 40) * 6 : 0;
    ctx.save(); ctx.translate(bx + sh, by);
    ctx.fillStyle = "#B8824A"; ctx.beginPath(); ctx.moveTo(-26, -10); ctx.quadraticCurveTo(-34, 30, 0, 30); ctx.quadraticCurveTo(34, 30, 26, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9A6A3A"; ctx.fillRect(-22, -18, 44, 10); ctx.strokeStyle = "#E8C070"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, -13); ctx.lineTo(20, -13); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "700 11px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(G.dice.length + " zar", 0, 10);
    ctx.restore();
    // atılan zarlar
    G.rolled.slice(-5).forEach((r, i) => { if (anim && i === G.rolled.length - 1 && anim.t < .7) return; die(CX - 30 + i * 38, CY + 6, 30, r.c, r.v); });
    if (anim && anim.t < .7) { const k = anim.t / .7; die(bx + 70 * k, by - 40 * Math.sin(k * Math.PI), 34, anim.c, 1 + Math.floor(clock * 12) % 3); }
    ctx.fillStyle = "#2E6E8A"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Etap " + G.leg, CX + 6, CY - 46);
  }
  function drawPanel() {
    const pr = legProbs(), human = phase === "turn";
    ctx.fillStyle = "rgba(40,70,30,.55)"; rr(PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 16px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🎫 Etap biletleri", PANEL.x + PANEL.w / 2, 32);
    for (let c = 0; c < 5; c++) {
      const r = rowRect(c), tl = G.tiles[c], ok = tl.length > 0;
      ctx.fillStyle = human && ok ? "rgba(255,255,255,.92)" : "rgba(255,255,255,.6)"; rr(r.x, r.y, r.w, r.h, 12); ctx.fill();
      if (human && ok) { ctx.strokeStyle = TC[c].c; ctx.lineWidth = 2.5; ctx.stroke(); }
      turtle(r.x + 34, r.y + 31, c, .8);
      if (ok) { for (let k = Math.min(2, tl.length - 1); k >= 0; k--) { ctx.fillStyle = k ? TC[c].l : TC[c].c; rr(r.x + 70 + k * 4, r.y + 8 - k * 3, 40, 38, 6); ctx.fill(); } ctx.fillStyle = "#fff"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.fillText(tl[0], r.x + 90, r.y + 28); }
      else { ctx.fillStyle = "#999"; ctx.font = "600 13px Fredoka,sans-serif"; ctx.fillText("bitti", r.x + 90, r.y + 28); }
      if (G.hints) {
        const bx = r.x + 124, bw = 108; ctx.fillStyle = "rgba(0,0,0,.1)"; rr(bx, r.y + 18, bw, 14, 7); ctx.fill();
        ctx.fillStyle = "#3DAE5A"; rr(bx, r.y + 18, Math.max(3, bw * pr.p1[c]), 14, 7); ctx.fill();
        ctx.fillStyle = "rgba(242,194,48,.85)"; ctx.fillRect(bx + bw * pr.p1[c], r.y + 18, bw * pr.p2[c], 14);
        ctx.fillStyle = "#2A4A2A"; ctx.font = "600 11px Fredoka,sans-serif"; ctx.textAlign = "left"; ctx.fillText("1.: %" + Math.round(pr.p1[c] * 100) + "  2.: %" + Math.round(pr.p2[c] * 100), bx, r.y + 44); ctx.textAlign = "center";
      }
    }
    const btn = (b, lbl, sub, col, en) => { ctx.fillStyle = en ? col : "rgba(120,120,120,.6)"; rr(b.x, b.y, b.w, b.h, 14); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "700 " + (b.w > 200 ? 20 : 15) + "px Fredoka,sans-serif"; ctx.fillText(lbl, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 7 : 0)); if (sub) { ctx.font = "500 11px Fredoka,sans-serif"; ctx.fillText(sub, b.x + b.w / 2, b.y + b.h / 2 + 13); } };
    btn(BROLL, "🎲 Zar At", "+1 altın", "#E8503A", human);
    btn(BSPECT, "🍃 Yaprak", "ya da çamur", "#4CAE3A", human);
    btn(BFIN, "🏆 Tahmin", "kazanan/son", "#9A5AD8", human && G.P[G.cur].used.length < 5);
  }
  function drawChips() {
    ctx.fillStyle = "rgba(40,70,30,.5)"; ctx.fillRect(0, 490, W, H - 490);
    G.P.forEach((p, k) => {
      const r = chipRect(k), cur = k === G.cur && !G.over, A = PAV[p.av];
      ctx.fillStyle = cur ? "#FFF8E6" : "rgba(255,255,255,.75)"; rr(r.x, r.y, r.w, r.h, 16); ctx.fill();
      if (cur) { ctx.strokeStyle = "#F2A23A"; ctx.lineWidth = 3 + Math.sin(clock * 5); ctx.stroke(); }
      ctx.font = "28px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(A.e, r.x + 24, r.y + 26 + (cur ? Math.sin(clock * 4) * 2 : 0));
      ctx.fillStyle = "#3A2A1A"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.textAlign = "left"; let nm = p.name; while (ctx.measureText(nm).width > r.w - 110 && nm.length > 2) nm = nm.slice(0, -1); ctx.fillText(nm, r.x + 44, r.y + 18);
      ctx.fillStyle = "#B07A10"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.textAlign = "right"; ctx.fillText(p.coins + " 🪙", r.x + r.w - 10, r.y + 20);
      p.bets.forEach((b, i) => { ctx.fillStyle = TC[b.c].c; rr(r.x + 44 + i * 26, r.y + 34, 22, 22, 5); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText(b.v, r.x + 55 + i * 26, r.y + 45.5); });
      ctx.fillStyle = "#6A5A4A"; ctx.font = "500 11px Fredoka,sans-serif"; ctx.textAlign = "left";
      ctx.fillText((p.type === "h" ? "" : p.type === "hard" ? "Usta · " : "Kolay · ") + "🏆 tahmin: " + (5 - p.used.length) + " kart" + (p.spect ? " · " + (p.spect.dir > 0 ? "🍃" : "🟤") + p.spect.cell : ""), r.x + 12, r.y + 74);
    });
  }
  function overlayBox(title) { ctx.fillStyle = "rgba(20,40,20,.45)"; ctx.fillRect(0, 0, 690, 490); ctx.fillStyle = "#FFF8E6"; rr(170, 150, 350, 280, 22); ctx.fill(); ctx.strokeStyle = "#F2A23A"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#5A3A1A"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(title, 345, 190); }
  function drawModes() {
    if (phase === "spect") {
      ctx.fillStyle = "rgba(255,248,230,.95)"; rr(200, 196, 290, 100, 18); ctx.fill(); ctx.strokeStyle = "#4CAE3A"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#3A5A2A"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Seç, sonra parlayan bir kareye dokun", 345, 216);
      for (const r of dirRects()) { ctx.fillStyle = spDir === r.d ? (r.d > 0 ? "#4CAE3A" : "#8A6A42") : "rgba(0,0,0,.12)"; rr(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.fillStyle = spDir === r.d ? "#fff" : "#5A4A3A"; ctx.font = "700 16px Fredoka,sans-serif"; ctx.fillText(r.d > 0 ? "🍃 Yaprak +1" : "🟤 Çamur −1", r.x + r.w / 2, r.y + r.h / 2); }
      ctx.fillStyle = "rgba(0,0,0,.25)"; rr(CANCEL.x, CANCEL.y - 60, CANCEL.w, CANCEL.h, 12); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "600 15px Fredoka,sans-serif"; ctx.fillText("Vazgeç", CANCEL.x + CANCEL.w / 2, CANCEL.y - 40);
    }
    if (phase === "final") {
      overlayBox("🏆 Büyük tahmin");
      for (const r of pileRects()) { ctx.fillStyle = finPile === r.k ? "#9A5AD8" : "rgba(0,0,0,.1)"; rr(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.fillStyle = finPile === r.k ? "#fff" : "#5A3A6A"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.fillText(r.k === "w" ? "👑 Kazanan" : "🐌 Sonuncu", r.x + r.w / 2, r.y + 18); ctx.font = "500 11px Fredoka,sans-serif"; ctx.fillText("sıradaki ödül " + PAY[Math.min(4, (r.k === "w" ? G.fw : G.fl).length)], r.x + r.w / 2, r.y + 36); }
      const rp = G.hints ? raceProbs(300) : null, used = G.P[G.cur].used;
      for (const r of finRects()) { const u = used.includes(r.c); ctx.globalAlpha = u ? .3 : 1; ctx.fillStyle = "#fff"; rr(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.strokeStyle = TC[r.c].c; ctx.lineWidth = 3; ctx.stroke(); turtle(r.x + 28, r.y + 30, r.c, .62); if (rp) { ctx.fillStyle = "#3A2A1A"; ctx.font = "600 11px Fredoka,sans-serif"; ctx.fillText("%" + Math.round((finPile === "w" ? rp.win : rp.lose)[r.c] * 100), r.x + 28, r.y + 66); } ctx.globalAlpha = 1; }
      ctx.fillStyle = "rgba(0,0,0,.25)"; rr(CANCEL.x, CANCEL.y, CANCEL.w, CANCEL.h, 12); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "600 15px Fredoka,sans-serif"; ctx.fillText("Vazgeç", CANCEL.x + CANCEL.w / 2, CANCEL.y + 20);
    }
    if (phase === "banner" && banner) {
      overlayBox(banner.race ? "🏁 Yarış bitti!" : "🏁 " + banner.leg + ". etap bitti!");
      ctx.font = "600 14px Fredoka,sans-serif"; ctx.fillStyle = "#5A3A1A"; ctx.fillText("1. " + TC[banner.first].n + "   ·   2. " + TC[banner.second].n, 345, 222);
      turtle(300, 252, banner.first, .8); turtle(390, 252, banner.second, .7);
      if (!banner.lines.length) { ctx.fillStyle = "#7A6A5A"; ctx.fillText("Bu etap kimse bilet almadı.", 345, 300); }
      banner.lines.forEach((l, i) => { const p = G.P[l.k], y = 290 + i * 28; ctx.textAlign = "left"; ctx.fillStyle = "#3A2A1A"; ctx.font = "600 15px Fredoka,sans-serif"; ctx.fillText(PAV[p.av].e + " " + p.name, 200, y); l.bets.forEach((b, j) => { ctx.fillStyle = TC[b.c].c; rr(330 + j * 26, y - 11, 22, 22, 5); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.fillText(b.v, 341 + j * 26, y); }); ctx.textAlign = "right"; ctx.fillStyle = l.d >= 0 ? "#2E8A3A" : "#C8392B"; ctx.font = "700 16px Fredoka,sans-serif"; ctx.fillText((l.d > 0 ? "+" : "") + l.d + " 🪙", 492, y); ctx.textAlign = "center"; });
      if (banner.t > .6) { ctx.fillStyle = "#3DAE5A"; rr(285, 386, 120, 34, 12); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.fillText(banner.race ? "Sonuçlar ▶" : "Devam ▶", 345, 403); }
    }
  }
  function render() {
    if (!G) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#9AD46A"); g.addColorStop(1, "#6AAE4A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); return; }
    drawBoard(); drawPond(); drawTurtles(); drawPanel(); drawChips(); drawModes();
    // kayıtlar
    logs.forEach((l, i) => { const a = Math.max(0, Math.min(1, 6 - l.t)); ctx.globalAlpha = a * (.5 + .5 * (i + 1) / logs.length); ctx.fillStyle = "rgba(40,60,30,.7)"; ctx.font = "600 12px Fredoka,sans-serif"; const w = ctx.measureText(l.m).width + 16; rr(8, 8 + i * 22, w, 20, 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(l.m, 16, 18 + i * 22); });
    ctx.globalAlpha = 1;
    for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.3); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 1.4); }
    ctx.globalAlpha = 1;
    for (const f of floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4); ctx.font = "700 18px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "rgba(60,40,10,.8)"; ctx.strokeText(f.txt, f.x, f.y - f.t * 30); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y - f.t * 30); }
    ctx.globalAlpha = 1;
    if (turnBan && !G.over && phase !== "banner") { const p = G.P[G.cur], t = turnBan.t, a = t < .2 ? t / .2 : t > 1 ? Math.max(0, 1 - (t - 1) / .4) : 1; ctx.globalAlpha = a; ctx.fillStyle = PAV[p.av].c; rr(195, 120, 300, 56, 22); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "700 24px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(PAV[p.av].e + " Sıra: " + p.name, 345, 149); ctx.globalAlpha = 1; }
    if (toastM) { const a = Math.min(1, toastM.t / .15, (toastM.d - toastM.t) / .3); ctx.globalAlpha = Math.max(0, a); ctx.font = "700 16px Fredoka,sans-serif"; const w = ctx.measureText(toastM.m).width + 30; ctx.fillStyle = "rgba(60,40,20,.9)"; rr(345 - w / 2, 448, w, 34, 17); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(toastM.m, 345, 465); ctx.globalAlpha = 1; }
  }

  // ---------- menüler ----------
  const TYPES = [["h", "🙂 İnsan"], ["easy", "🤖 Kolay"], ["hard", "🤖 Usta"], ["off", "Yok"]];
  function saveCfg() { store.cfg = cfg; persist(); }
  function buildSetup() {
    const box = $("seats"); box.innerHTML = "";
    cfg.seats.forEach((s, i) => {
      const d = document.createElement("div"); d.className = "seat";
      d.innerHTML = '<div class="sw" style="background:' + PAV[i].c + '">' + PAV[i].e + '</div><input maxlength="12" aria-label="Oyuncu ' + (i + 1) + ' adı"><div class="seg">' + TYPES.map(([v, l]) => '<button type="button" data-v="' + v + '">' + l + "</button>").join("") + "</div>";
      const inp = d.querySelector("input"), bs = d.querySelectorAll(".seg button");
      const sync = () => { inp.disabled = s.type !== "h"; inp.value = s.type === "h" ? s.name : s.type === "off" ? "—" : pname(s, i); d.classList.toggle("off", s.type === "off"); bs.forEach(b => b.classList.toggle("on", b.dataset.v === s.type)); };
      inp.oninput = () => { s.name = inp.value; saveCfg(); };
      bs.forEach(b => b.onclick = () => { s.type = b.dataset.v; sync(); saveCfg(); audio(); sfx.tap(); });
      sync(); box.appendChild(d);
    });
    document.querySelectorAll("#setup .opts .seg").forEach(sg => {
      const k = sg.dataset.k, bs = sg.querySelectorAll("button");
      const sync = () => bs.forEach(b => b.classList.toggle("on", String(cfg[k]) === b.dataset.v));
      bs.forEach(b => b.onclick = () => { cfg[k] = +b.dataset.v; sync(); saveCfg(); audio(); sfx.tap(); if (G) G[k] = cfg[k]; });
      sync();
    });
    $("contBtn").hidden = !store.save;
    const w = Object.entries(store.wins || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $("wins").textContent = w.length ? "🏆 Şampiyonlar: " + w.map(([n, c]) => n + " " + c).join(" · ") : "";
  }
  function openSetup() { if (G && !G.over) save(); $("over").hidden = true; buildSetup(); $("setup").hidden = false; }
  $("startBtn").onclick = () => {
    audio(); if (cfg.seats.filter(s => s.type !== "off").length < 2) { $("wins").textContent = "⚠ En az 2 oyuncu seçmelisin."; sfx.lose(); return; }
    $("setup").hidden = true; saveCfg(); newGame(cfg); if (!store.seenHelp) { store.seenHelp = 1; persist(); $("help").hidden = false; }
  };
  $("contBtn").onclick = () => { audio(); $("setup").hidden = true; if (!load()) openSetup(); };
  $("menuBtn").onclick = () => { audio(); openSetup(); };
  $("helpBtn").onclick = () => { audio(); $("help").hidden = false; };
  $("helpOk").onclick = () => { $("help").hidden = true; };
  $("againBtn").onclick = () => { audio(); $("over").hidden = true; newGame(cfg); };
  $("setupBtn").onclick = () => { audio(); openSetup(); };

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  openSetup();

  window.__ky = {
    get G() { return G; }, get phase() { return phase; }, get banner() { return banner; }, legProbs, raceProbs, moveCells, ranking, newGame, update, render, actBet, actRoll, actSpect, actFinal, cpuChoose, closeBanner, spectOk, setFast(v) { fast = v; },
    step(sec) { for (let t = 0; t < sec; t += 1 / 30) update(1 / 30); },
    // tüm oyuncular bilgisayarken hızlı simülasyon
    sim(types) { fast = true; newGame({ seats: types.map((t, i) => ({ name: "P" + i, type: t })), hints: 1, speed: 2 }); let g = 0; while (!G.over && g++ < 100000) { update(.2); if (phase === "banner") closeBanner(); } fast = false; $("over").hidden = true; return { over: G.over, legs: G.leg, coins: G.P.map(p => p.coins), order: ranking(G.cells) }; }
  };
})();
