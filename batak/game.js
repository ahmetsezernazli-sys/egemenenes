/* Batak — tüm aile için ihaleli batak (tekli / eşli) */
(function () {
  "use strict";
  const W = 960, H = 600, TAU = Math.PI * 2, CW = 74, CH = 104;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "batak";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
  const SUITS = ["S", "H", "D", "C"], SYM = { S: "♠", H: "♥", D: "♦", C: "♣" }, SNAME = { S: "Maça", H: "Kupa", D: "Karo", C: "Sinek" };
  const RED = (s) => s === "H" || s === "D";
  const RN = { 11: "J", 12: "Q", 13: "K", 14: "A" }, rname = (r) => RN[r] || String(r);
  const POS = ["Alt", "Sağ", "Üst", "Sol"];
  const PCOL = ["#F2C94C", "#5BB4EA", "#FF8A80", "#B98CFF"];
  const SEATT = [{ k: "h", n: "👤 İnsan" }, { k: "c", n: "🤖 Kolay" }, { k: "u", n: "🧠 Usta" }];

  /* ---------- kayıt ---------- */
  let cfg = { names: ["Enes", "Annem", "Egemen", "Babam"], seats: ["h", "u", "c", "u"], mode: "tek", len: 8, games: 0 };
  try { const c = JSON.parse(localStorage.getItem(SAVE) || "null"); if (c && c.names) cfg = Object.assign(cfg, c); } catch (e) {}
  const saveCfg = () => { try { localStorage.setItem(SAVE, JSON.stringify(cfg)); } catch (e) {} };

  /* ---------- ses ---------- */
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    card() { noise(.07, .12, 2800, 1.4); }, deal() { noise(.04, .07, 3500, 2); },
    trick(me) { const t = now(); (me ? [659, 784, 988] : [523, 659]).forEach((f, i) => tone(f, .14, "triangle", .06, t + i * .07)); },
    bid() { tone(587, .1, "square", .04); }, pass() { tone(330, .12, "triangle", .05); },
    koz() { const t = now(); [392, 523, 659, 784].forEach((f, i) => tone(f, .22, "square", .045, t + i * .09)); },
    kes() { noise(.12, .12, 900, 1); tone(220, .12, "square", .05, 0, 440); },
    no() { tone(180, .14, "square", .05); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); },
    batti() { const t = now(); [392, 330, 262].forEach((f, i) => tone(f, .3, "triangle", .07, t + i * .16)); }
  };

  /* ---------- kurallar ---------- */
  let G = null;
  const next = (i) => (i + 1) % 4;
  const teamOf = (i) => i % 2;
  function deck() { const d = []; for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ s, r, id: s + r }); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
  const SORD = { S: 0, H: 1, C: 2, D: 3 };
  const sortHand = (h) => h.sort((a, b) => SORD[a.s] - SORD[b.s] || b.r - a.r);
  function trickWinner(trick, koz) {
    const led = trick[0].c.s; let best = trick[0];
    for (const t of trick) { const a = t.c, b = best.c; if (a.s === b.s) { if (a.r > b.r) best = t; } else if (a.s === koz) best = t; }
    return best;
  }
  function legal(hand, trick, koz, kozBroken) {
    if (!trick.length) { const nk = hand.filter((c) => c.s !== koz); return kozBroken || !nk.length ? hand.slice() : nk; }
    const led = trick[0].c.s, win = trickWinner(trick, koz).c;
    const follow = hand.filter((c) => c.s === led);
    if (follow.length) {
      if (win.s === led) { const up = follow.filter((c) => c.r > win.r); if (up.length) return up; }
      return follow;
    }
    const kz = hand.filter((c) => c.s === koz);
    if (kz.length) { if (win.s === koz) { const up = kz.filter((c) => c.r > win.r); if (up.length) return up; } return kz; }
    return hand.slice();
  }

  /* ---------- yapay zekâ ---------- */
  function handEval(hand) {
    let best = null;
    for (const k of SUITS) {
      let est = 0;
      for (const s of SUITS) {
        const cs = hand.filter((c) => c.s === s), len = cs.length, has = (r) => cs.some((c) => c.r === r);
        if (has(14)) est += 1; if (has(13)) est += len >= 2 ? .8 : .25; if (has(12)) est += len >= 3 ? .45 : .1; if (has(11) && len >= 4) est += .2;
        if (s === k) { est += Math.max(0, len - 3) * .85; if (len >= 5) est += .3; }
        else if (len <= 1 && hand.filter((c) => c.s === k).length >= 3) est += (2 - len) * .45;
      }
      if (!best || est > best.est) best = { koz: k, est };
    }
    return best;
  }
  function aiBid(p, cur, forced) {
    const ev = handEval(p.hand); let b = Math.floor(ev.est + (p.type === "c" ? rnd(-.6, 1.2) : .15));
    if (cfg.mode === "esli") b += 1;
    const min = Math.max(4, cur + 1);
    if (forced) return Math.max(4, Math.min(b, 13), min);
    return b >= min ? Math.min(b, 13) : 0;
  }
  function aiKoz(p) { return handEval(p.hand).koz; }
  function remainingHigher(c) { // bu karttan büyük ve oynanmamış (başkasında) kart var mı
    for (let r = c.r + 1; r <= 14; r++) if (!G.played.has(c.s + r) && !G.players[G.turn].hand.some((x) => x.s === c.s && x.r === r)) return true;
    return false;
  }
  function aiPlay(p) {
    const L = legal(p.hand, G.trick, G.koz, G.kozBroken);
    if (L.length === 1) return L[0];
    if (p.type === "c" && Math.random() < .35) return pick(L);
    const koz = G.koz, low = (arr) => arr.slice().sort((a, b) => (a.s === koz) - (b.s === koz) || a.r - b.r)[0];
    const esli = cfg.mode === "esli";
    if (!G.trick.length) {
      // kozu çek: ihaleci ya da takımı, elinde en büyük koz varsa
      const kz = p.hand.filter((c) => c.s === koz).sort((a, b) => b.r - a.r);
      const bidderSide = esli ? teamOf(G.bidder) === teamOf(G.turn) : G.bidder === G.turn;
      if (L.some((c) => c.s === koz) && bidderSide && kz.length && !remainingHigher(kz[0]) && G.kozLeft() > kz.length) return kz[0];
      // kesin kazanan
      const sure = L.filter((c) => c.s !== koz && !remainingHigher(c) && !G.voids.some((v, i) => i !== G.turn && v[c.s] && !v[koz]));
      if (sure.length) return sure.sort((a, b) => b.r - a.r)[0];
      // en uzun renkten küçük kart
      const by = {}; for (const c of L) (by[c.s] = by[c.s] || []).push(c);
      const suits = Object.keys(by).sort((a, b) => (a === koz) - (b === koz) || by[b].length - by[a].length);
      return by[suits[0]].sort((a, b) => a.r - b.r)[0];
    }
    const win = trickWinner(G.trick, koz), last = G.trick.length === 3;
    const partnerWinning = esli && teamOf(win.p) === teamOf(G.turn);
    const winners = L.filter((c) => { const t = G.trick.concat([{ p: G.turn, c }]); return trickWinner(t, koz).p === G.turn; });
    if (partnerWinning && (last || !remainingHigher(win.c) && win.c.s !== koz && !G.trick.some((t) => t.c.s === koz))) return low(L);
    if (winners.length) {
      if (last) return winners.sort((a, b) => a.r - b.r)[0];
      const safe = winners.filter((c) => c.s === koz ? true : !remainingHigher(c));
      if (safe.length) return safe.sort((a, b) => a.r - b.r)[0];
      return winners.sort((a, b) => b.r - a.r)[0];
    }
    return low(L);
  }

  /* ---------- oyun akışı ---------- */
  function newGame() {
    const players = cfg.names.map((n, i) => ({ i, name: n || POS[i], type: cfg.seats[i], hand: [], score: 0, bid: null, tricks: 0, col: PCOL[i] }));
    G = { players, dealer: 3, hand: 0, hist: [], phase: "deal", turn: 0, trick: [], koz: null, kozBroken: false, bidder: -1, bidVal: 0, played: new Set(), voids: [{}, {}, {}, {}], anims: [], time: 0, wait: 0, viewer: firstHuman(), shownTo: -1, msg: null, last: null, over: false };
    G.kozLeft = () => 13 - [...G.played].filter((id) => id[0] === G.koz).length;
    startHand();
  }
  const humans = () => G.players.filter((p) => p.type === "h");
  function firstHuman() { const i = cfg.seats.indexOf("h"); return i < 0 ? 0 : i; }
  function startHand() {
    G.dealer = next(G.dealer); G.trick = []; G.koz = null; G.kozBroken = false; G.bidder = -1; G.bidVal = 0; G.played = new Set(); G.voids = [{}, {}, {}, {}]; G.last = null;
    const d = deck(); G.players.forEach((p, i) => { p.hand = sortHand(d.slice(i * 13, i * 13 + 13)); p.bid = null; p.tricks = 0; });
    if (humans().length === 1) { G.viewer = humans()[0].i; G.shownTo = G.viewer; }
    G.phase = "bid"; G.turn = next(G.dealer); G.bidCount = 0; G.dealT = G.time; G.wait = fast ? 0 : .9;
    if (!fast) for (let k = 0; k < 13; k++) setTimeout(() => sfx.deal(), k * 45);
    say(G.players[G.dealer].name + " dağıttı. İhale " + G.players[G.turn].name + " ile başlıyor.");
  }
  function say(t) { G.msg = { t, time: G.time }; }
  function doBid(v) {
    const p = G.players[G.turn]; p.bid = v; G.bidCount++;
    if (v > G.bidVal) { G.bidVal = v; G.bidder = G.turn; sfx.bid(); say(p.name + ": " + v); } else { sfx.pass(); say(p.name + ": Pas"); }
    if (G.bidCount === 4) { G.phase = "koz"; G.turn = G.bidder; G.wait = fast ? 0 : .7; say(G.players[G.bidder].name + " ihaleyi " + G.bidVal + " ile aldı. Koz seçiyor…"); return; }
    G.turn = next(G.turn); G.wait = fast ? 0 : .55;
  }
  function chooseKoz(s) { G.koz = s; G.phase = "play"; G.turn = G.bidder; sfx.koz(); say("Koz " + SNAME[s] + " " + SYM[s] + "! İlk kartı " + G.players[G.bidder].name + " atar."); G.wait = fast ? 0 : .9; G.kozT = G.time; }
  function playCard(c) {
    const p = G.players[G.turn];
    const L = legal(p.hand, G.trick, G.koz, G.kozBroken);
    if (!L.includes(c)) { sfx.no(); return false; }
    p.hand.splice(p.hand.indexOf(c), 1);
    if (G.trick.length && c.s !== G.trick[0].c.s) { G.voids[G.turn][G.trick[0].c.s] = true; if (c.s !== G.koz) G.voids[G.turn][G.koz] = true; }
    if (c.s === G.koz && G.trick.length && G.trick[0].c.s !== G.koz && !fast) sfx.kes(); else sfx.card();
    if (c.s === G.koz) G.kozBroken = true;
    G.trick.push({ p: G.turn, c, t: G.time, from: handPos(G.turn, c) }); G.played.add(c.id);
    if (G.trick.length === 4) { G.phase = "collect"; G.wait = fast ? 0 : 1.25; }
    else { G.turn = next(G.turn); G.wait = fast ? 0 : .5; }
    G.hint = null;
    return true;
  }
  function collect() {
    const w = trickWinner(G.trick, G.koz), p = G.players[w.p]; p.tricks++;
    G.last = { trick: G.trick.slice(), w: w.p, t: G.time };
    sfx.trick(p.type === "h");
    G.trick = []; G.turn = w.p;
    if (G.players[0].hand.length === 0) { endHand(); return; }
    G.phase = "play"; G.wait = fast ? 0 : .45;
  }
  function endHand() {
    const B = G.players[G.bidder], esli = cfg.mode === "esli", row = { bidder: G.bidder, bid: G.bidVal, koz: G.koz, d: [0, 0, 0, 0], made: false };
    if (esli) {
      const tb = teamOf(G.bidder), tt = G.players.filter((p) => teamOf(p.i) === tb).reduce((a, p) => a + p.tricks, 0);
      row.made = tt >= G.bidVal;
      for (const p of G.players) { if (teamOf(p.i) === tb) row.d[p.i] = row.made ? p.tricks : (p.i === G.bidder ? -G.bidVal : 0); else row.d[p.i] = p.tricks; }
    } else {
      row.made = B.tricks >= G.bidVal;
      for (const p of G.players) row.d[p.i] = p.i === G.bidder ? (row.made ? p.tricks : -G.bidVal) : p.tricks;
    }
    G.players.forEach((p, i) => p.score += row.d[i]);
    row.tricks = G.players.map((p) => p.tricks);
    G.hist.push(row); G.hand++;
    G.phase = "handEnd";
    if (!fast) (row.made ? sfx.win : sfx.batti)();
    if (fast) { afterHand(); return; }
    const tot = (i) => esli ? G.players.filter((p) => teamOf(p.i) === teamOf(i)).reduce((a, p) => a + p.score, 0) : G.players[i].score;
    showCard(`<h2>${row.made ? esc(B.name) + " ihaleyi tuttu!" : esc(B.name) + " battı!"}</h2><p>İhale: <b>${row.bid}</b> · Koz: <b style="color:${RED(row.koz) ? "#C8302A" : "#222"}">${SYM[row.koz]} ${SNAME[row.koz]}</b></p>${scoreTable()}<button class="btn go" id="b1" type="button">${G.hand >= cfg.len ? "Sonuçlar ▶" : "Sonraki el ▶"}</button>`, { b1: () => { hideCard(); afterHand(); } });
    void tot;
  }
  function afterHand() {
    if (G.hand >= cfg.len) { G.over = true; G.phase = "over"; if (!fast) showFinal(); return; }
    startHand();
  }
  function standings() {
    if (cfg.mode === "esli") { const t = [0, 1].map((k) => ({ name: G.players.filter((p) => teamOf(p.i) === k).map((p) => p.name).join(" & "), score: G.players.filter((p) => teamOf(p.i) === k).reduce((a, p) => a + p.score, 0) })); return t.sort((a, b) => b.score - a.score); }
    return G.players.map((p) => ({ name: p.name, score: p.score })).sort((a, b) => b.score - a.score);
  }
  function scoreTable() {
    const head = "<tr><th>El</th>" + G.players.map((p) => `<th style="color:${p.col === "#F2C94C" ? "#A07A10" : p.col}">${esc(p.name)}</th>`).join("") + "</tr>";
    const rows = G.hist.map((r, k) => `<tr><td>${k + 1}${r.bidder >= 0 ? " " + SYM[r.koz] : ""}</td>` + r.d.map((v, i) => `<td class="${v < 0 ? "neg" : ""}">${i === r.bidder ? "<b>" + v + "</b>" + (r.made ? "" : " 💥") : v}</td>`).join("") + "</tr>").join("");
    const tot = "<tr><th>Toplam</th>" + G.players.map((p) => `<th>${p.score}</th>`).join("") + "</tr>";
    let team = ""; if (cfg.mode === "esli") { const s = standings(); team = `<p>${s.map((t) => esc(t.name) + ": <b>" + t.score + "</b>").join(" · ")}</p>`; }
    return `<table>${head}${rows}${tot}</table>${team}`;
  }
  function showFinal() {
    const s = standings(); sfx.win();
    cfg.games++; saveCfg();
    showCard(`<h2>🏆 ${esc(s[0].name)} kazandı!</h2><p style="font-size:1.2em">${s.map((t, i) => ["🥇", "🥈", "🥉", "🎖️"][i] + " " + esc(t.name) + " <b>" + t.score + "</b>").join("<br>")}</p>${scoreTable()}<button class="btn go" id="b1" type="button">Yeni oyun</button><button class="btn" id="b2" type="button">Menü</button>`, { b1: () => { hideCard(); newGame(); }, b2: () => { hideCard(); openMenu(); } });
  }

  /* ---------- güncelleme ---------- */
  function update(dt) {
    if (!G || G.over) return;
    G.time += dt;
    if (!card.hidden) return;
    if (G.wait > 0) { G.wait -= dt; return; }
    const p = G.players[G.turn];
    if (G.phase === "collect") { collect(); return; }
    if (G.phase === "bid") {
      const forced = G.bidCount === 3 && G.bidVal === 0;
      if (p.type !== "h") { doBid(aiBid(p, G.bidVal, forced)); return; }
      gate(p);
    } else if (G.phase === "koz") { if (p.type !== "h") { chooseKoz(aiKoz(p)); return; } gate(p); }
    else if (G.phase === "play") { if (p.type !== "h") { playCard(aiPlay(p)); return; } gate(p); }
  }
  // birden çok insan varsa sıra değişince perde
  function gate(p) {
    if (G.viewer === p.i && G.shownTo === p.i) return;
    if (humans().length <= 1) { G.viewer = p.i; G.shownTo = p.i; return; }
    if (G.curtain === p.i) return;
    G.curtain = p.i; G.shownTo = -1; G.viewer = p.i;
    showCard(`<h2>Sıra ${esc(p.name)}</h2><p>Diğerleri ekrana bakmasın! 🙈</p><button class="btn go" id="b1" type="button">Kartlarımı göster</button>`, { b1: () => { hideCard(); G.shownTo = p.i; G.curtain = -1; } });
  }

  /* ---------- çizim ---------- */
  const btns = []; const mouse = { x: -1, y: -1 };
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, weight, font) { ctx.font = (weight || 700) + " " + size + "px " + (font || "Fredoka, Rubik, sans-serif"); ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function suitPath(s, x, y, k, g) {
    g = g || ctx; g.beginPath();
    if (s === "H") { g.moveTo(x, y + 9 * k); g.bezierCurveTo(x - 14 * k, y - 1 * k, x - 9 * k, y - 12 * k, x, y - 5 * k); g.bezierCurveTo(x + 9 * k, y - 12 * k, x + 14 * k, y - 1 * k, x, y + 9 * k); }
    else if (s === "D") { g.moveTo(x, y - 11 * k); g.lineTo(x + 8 * k, y); g.lineTo(x, y + 11 * k); g.lineTo(x - 8 * k, y); }
    else if (s === "S") { g.moveTo(x, y - 11 * k); g.bezierCurveTo(x - 14 * k, y - 1 * k, x - 9 * k, y + 10 * k, x - 1 * k, y + 4 * k); g.lineTo(x - 4 * k, y + 11 * k); g.lineTo(x + 4 * k, y + 11 * k); g.lineTo(x + 1 * k, y + 4 * k); g.bezierCurveTo(x + 9 * k, y + 10 * k, x + 14 * k, y - 1 * k, x, y - 11 * k); }
    else { const r = 4.6 * k; g.arc(x, y - 5 * k, r, 0, TAU); g.moveTo(x - 5 * k + r, y + 2 * k); g.arc(x - 5 * k, y + 2 * k, r, 0, TAU); g.moveTo(x + 5 * k + r, y + 2 * k); g.arc(x + 5 * k, y + 2 * k, r, 0, TAU); g.moveTo(x - 2 * k, y + 2 * k); g.lineTo(x - 4 * k, y + 11 * k); g.lineTo(x + 4 * k, y + 11 * k); g.lineTo(x + 2 * k, y + 2 * k); }
    g.closePath();
  }
  function suit(s, x, y, k, col) { suitPath(s, x, y, k); ctx.fillStyle = col || (RED(s) ? "#D8302A" : "#1E1E2A"); ctx.fill(); }
  const ccache = new Map();
  function cardImg(c) {
    let im = ccache.get(c.id); if (im) return im;
    im = document.createElement("canvas"); im.width = CW * 2; im.height = CH * 2; const g = im.getContext("2d"); g.scale(2, 2);
    drawFace(g, c); ccache.set(c.id, im); return im;
  }
  function drawFace(g, c) {
    const col = RED(c.s) ? "#D8302A" : "#1E1E2A";
    g.fillStyle = "#FFFEF8"; rrg(g, 0.5, 0.5, CW - 1, CH - 1, 8); g.fill(); g.strokeStyle = "#B8B0A0"; g.lineWidth = 1; g.stroke();
    g.fillStyle = col; g.font = "700 20px Fredoka, Rubik, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(rname(c.r), 13, 15);
    sg(g, c.s, 13, 33, .7, col);
    if (c.r >= 11 && c.r <= 13) {
      g.fillStyle = RED(c.s) ? "#FCE4D8" : "#E4EAF4"; rrg(g, 18, 14, CW - 30, CH - 28, 6); g.fill(); g.strokeStyle = col; g.lineWidth = 1.5; g.stroke();
      // basit figür
      const x = CW / 2 + 4, y = CH / 2 + 2;
      g.fillStyle = "#F3C49B"; g.beginPath(); g.arc(x, y - 12, 9, 0, TAU); g.fill();
      g.fillStyle = col; g.beginPath(); g.moveTo(x - 15, y + 30); g.lineTo(x - 11, y); g.lineTo(x + 11, y); g.lineTo(x + 15, y + 30); g.fill();
      g.fillStyle = "#F2C94C";
      if (c.r === 13) { g.beginPath(); g.moveTo(x - 9, y - 19); g.lineTo(x - 9, y - 28); g.lineTo(x - 4, y - 23); g.lineTo(x, y - 30); g.lineTo(x + 4, y - 23); g.lineTo(x + 9, y - 28); g.lineTo(x + 9, y - 19); g.fill(); }
      else if (c.r === 12) { g.beginPath(); g.arc(x, y - 22, 6, Math.PI, 0); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y - 27, 2, 0, TAU); g.fill(); g.fillStyle = "#8A4A2A"; g.fillRect(x - 10, y - 14, 3, 12); g.fillRect(x + 7, y - 14, 3, 12); }
      else { g.fillStyle = col; g.fillRect(x - 10, y - 24, 20, 6); g.beginPath(); g.arc(x + 10, y - 21, 3, 0, TAU); g.fill(); }
      g.fillStyle = "#2A1A10"; g.beginPath(); g.arc(x - 3, y - 13, 1.4, 0, TAU); g.arc(x + 3, y - 13, 1.4, 0, TAU); g.fill();
      sg(g, c.s, x, y + 14, .7, "#FFFEF8");
    } else if (c.r === 14) { sg(g, c.s, CW / 2 + 4, CH / 2 + 4, 2.1, col); }
    else {
      const n = c.r, cols = n <= 3 ? [CW / 2 + 4] : [CW / 2 - 8, CW / 2 + 16];
      const per = n <= 3 ? n : Math.ceil(n / 2);
      let k = 0; for (const x of cols) { const cnt = cols.length === 1 ? n : (x === cols[0] ? per : n - per); for (let i = 0; i < cnt; i++) { const y = 26 + (cnt === 1 ? 26 : i * (54 / Math.max(1, cnt - 1))); sg(g, c.s, x, y, .62, col); k++; } }
    }
  }
  function rrg(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function sg(g, s, x, y, k, col) { suitPath(s, x, y, k, g); g.fillStyle = col; g.fill(); }
  function back(x, y, w, h, rot) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot);
    ctx.fillStyle = "rgba(0,0,0,.25)"; rr(-w / 2 + 2, -h / 2 + 3, w, h, 6); ctx.fill();
    ctx.fillStyle = "#FFFEF8"; rr(-w / 2, -h / 2, w, h, 6); ctx.fill();
    ctx.fillStyle = "#B8302A"; rr(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 4); ctx.fill();
    ctx.save(); rr(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 4); ctx.clip(); ctx.strokeStyle = "rgba(255,230,180,.5)"; ctx.lineWidth = 1; for (let i = -h - w; i < h; i += 7) { ctx.beginPath(); ctx.moveTo(-w / 2, i); ctx.lineTo(w / 2, i + w); ctx.stroke(); } ctx.restore();
    ctx.restore();
  }
  function face(c, x, y, rot, scale, glow, dim) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); const s = scale || 1; ctx.scale(s, s);
    ctx.fillStyle = "rgba(0,0,0,.28)"; rr(-CW / 2 + 2, -CH / 2 + 4, CW, CH, 8); ctx.fill();
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 16; }
    ctx.drawImage(cardImg(c), -CW / 2, -CH / 2, CW, CH);
    ctx.shadowBlur = 0;
    if (glow) { ctx.strokeStyle = glow; ctx.lineWidth = 3; rr(-CW / 2, -CH / 2, CW, CH, 8); ctx.stroke(); }
    if (dim) { ctx.fillStyle = "rgba(20,30,24,.38)"; rr(-CW / 2, -CH / 2, CW, CH, 8); ctx.fill(); }
    ctx.restore();
  }
  // oyuncu yerleşimi
  const SEATP = [{ x: 480, y: 560 }, { x: 878, y: 300 }, { x: 480, y: 60 }, { x: 82, y: 300 }];
  const TRICKP = [{ x: 480, y: 360 }, { x: 560, y: 290 }, { x: 480, y: 222 }, { x: 400, y: 290 }];
  function handLayout(n) { const sp = Math.min(54, 640 / Math.max(1, n)), w = sp * (n - 1); return { x0: 480 - w / 2, sp }; }
  function handPos(i, c) {
    if (i === G.viewer && G.shownTo === i) { const h = G.players[i].hand, k = h.indexOf(c), L = handLayout(h.length); return { x: L.x0 + k * L.sp, y: 520 }; }
    return { x: SEATP[i].x, y: SEATP[i].y };
  }
  function render() {
    btns.length = 0;
    // masa
    const g = ctx.createRadialGradient(480, 300, 60, 480, 300, 560); g.addColorStop(0, "#2E8A4E"); g.addColorStop(1, "#14502A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(480, 290, 300, 170, 0, 0, TAU); ctx.stroke();
    if (!G) return;
    const P = G.players, esli = cfg.mode === "esli";
    // koz göstergesi
    rr(14, 12, 190, 84, 12); ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fill();
    if (G.koz) { const pulse = G.time - (G.kozT || 0) < 1.5 ? 1 + Math.sin((G.time - G.kozT) * 12) * .12 : 1; txt("Koz", 46, 34, 15, "#D8F5DE"); ctx.save(); ctx.translate(46, 66); ctx.scale(pulse, pulse); ctx.fillStyle = "#FFFEF8"; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill(); suit(G.koz, 0, 0, 1.25); ctx.restore(); }
    else txt("Koz ?", 46, 54, 15, "#D8F5DE");
    if (G.bidder >= 0) { txt("İhale", 136, 34, 14, "#D8F5DE"); txt(P[G.bidder].name, 136, 56, 15, P[G.bidder].col); txt(String(G.bidVal), 136, 78, 18, "#fff"); }
    txt("El " + Math.min(G.hand + 1, cfg.len) + "/" + cfg.len, W - 60, 24, 15, "#D8F5DE");
    // oyuncu plakaları ve kart arkaları
    for (let i = 0; i < 4; i++) {
      const p = P[i], s = SEATP[i], me = i === G.viewer && G.shownTo === i;
      if (!me) {
        const n = p.hand.length;
        for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * 9; if (i === 2) back(s.x + o, s.y + 24, 40, 56, 0); else back(s.x, s.y + o + 10, 40, 56, Math.PI / 2); }
      }
      const px = i === 0 ? 480 : s.x, py = i === 0 ? (me ? 440 : 470) : i === 2 ? 116 : s.y - 92;
      const turn = G.turn === i && (G.phase === "play" || G.phase === "bid" || G.phase === "koz");
      rr(px - 74, py - 17, 148, 34, 17); ctx.fillStyle = turn ? p.col : "rgba(0,0,0,.45)"; ctx.fill(); if (turn) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); }
      txt((p.type === "h" ? "" : "🤖 ") + p.name, px - 6, py, 15, turn ? "#1E2A22" : "#fff");
      const info = G.phase === "bid" || G.phase === "koz" ? (p.bid === null ? "" : p.bid ? String(p.bid) : "Pas") : String(p.tricks);
      if (info) { ctx.fillStyle = i === G.bidder && G.phase !== "bid" ? "#F2C94C" : "#FFFEF8"; ctx.beginPath(); ctx.arc(px + 58, py, 13, 0, TAU); ctx.fill(); txt(info, px + 58, py + 1, info === "Pas" ? 10 : 14, "#1E2A22"); }
      if (esli) txt(teamOf(i) ? "B takımı" : "A takımı", px, py + 26, 11, "rgba(255,255,255,.6)");
    }
    // ortadaki el
    for (const t of G.trick) { const a = Math.min(1, (G.time - t.t) / .25), to = TRICKP[t.p], fr = t.from || SEATP[t.p]; const rot = [0, .1, -.05, -.1][t.p]; face(t.c, lerp(fr.x, to.x, a), lerp(fr.y, to.y, a), rot * a); }
    if (G.phase === "collect" && G.trick.length === 4 && G.wait < .5) { const w = trickWinner(G.trick, G.koz); const tp = TRICKP[w.p]; ctx.strokeStyle = "rgba(255,230,120,.9)"; ctx.lineWidth = 4; rr(tp.x - CW / 2 - 4, tp.y - CH / 2 - 4, CW + 8, CH + 8, 10); ctx.stroke(); }
    if (G.last && G.time - G.last.t < .45) { const a = (G.time - G.last.t) / .45, to = SEATP[G.last.w]; for (const t of G.last.trick) { const fr = TRICKP[t.p]; ctx.globalAlpha = 1 - a; face(t.c, lerp(fr.x, to.x, a), lerp(fr.y, to.y, a), 0, 1 - a * .5); } ctx.globalAlpha = 1; }
    // insanın eli
    const v = P[G.viewer], show = G.shownTo === G.viewer && v.type === "h";
    if (show) {
      const hand = v.hand, L = handLayout(hand.length), myTurn = G.turn === G.viewer && G.phase === "play" && card.hidden && G.wait <= 0;
      const leg = myTurn ? legal(hand, G.trick, G.koz, G.kozBroken) : null;
      let hovK = -1; for (let k = hand.length - 1; k >= 0; k--) { const x = L.x0 + k * L.sp; if (mouse.x > x - CW / 2 && mouse.x < x - CW / 2 + (k === hand.length - 1 ? CW : L.sp) && mouse.y > 520 - CH / 2 - 20 && mouse.y < 600) { hovK = k; break; } }
      hand.forEach((c, k) => {
        const x = L.x0 + k * L.sp, ok = leg && leg.includes(c), up = ok ? (k === hovK ? 26 : 12) : 0, hint = G.hint === c;
        const intro = Math.min(1, Math.max(0, (G.time - G.dealT - k * .04) / .25));
        face(c, x, 520 - up + (1 - intro) * 120, 0, 1, hint ? "#7CF0FF" : ok ? "#F2C94C" : null, myTurn && !ok);
        if (ok) btns.push({ x: x - CW / 2, y: 520 - up - CH / 2, w: k === hand.length - 1 ? CW : L.sp, h: CH + up, fn: () => { audio(); playCard(c); } });
      });
      if (myTurn) { bt(W - 130, 470, 110, 40, "💡 İpucu", () => { G.hint = aiPlayFor(v); }); }
    }
    // ihale ve koz seçimi
    const me = P[G.turn];
    if (G.phase === "bid" && me.type === "h" && G.shownTo === G.turn && card.hidden && G.wait <= 0) {
      const forced = G.bidCount === 3 && G.bidVal === 0, min = Math.max(4, G.bidVal + 1);
      rr(190, 150, 580, 150, 16); ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fill();
      txt("Kaç el alırsın? " + (G.bidVal ? "(şu an " + G.bidVal + ", " + P[G.bidder].name + ")" : ""), 480, 176, 18, "#fff");
      const ev = handEval(me.hand); txt("Elinin gücü: yaklaşık " + Math.max(1, Math.round(ev.est)) + " el", 480, 200, 13, "#BFE8C8", "center", 600);
      let x = 214; for (let b = min; b <= 13 && b <= min + 8; b++) { bt(x, 216, 52, 44, String(b), () => doBid(b), { bg: "#F2C94C" }); x += 58; }
      if (!forced) bt(214, 266, 120, 28, "Pas", () => doBid(0), { fs: 15 }); else txt("Herkes pas geçti, ihale sende!", 480, 280, 14, "#FFE07A");
    }
    if (G.phase === "koz" && me.type === "h" && G.shownTo === G.turn && card.hidden && G.wait <= 0) {
      rr(250, 160, 460, 120, 16); ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fill(); txt("Kozu seç", 480, 186, 20, "#fff");
      const sug = handEval(me.hand).koz;
      SUITS.forEach((s, k) => { const x = 290 + k * 100; bt(x, 206, 80, 60, "", () => chooseKoz(s), { bg: s === sug ? "#FFF3C0" : "#FFFEF8" }); suit(s, x + 40, 230, 1.2); txt(String(me.hand.filter((c) => c.s === s).length) + " kart", x + 40, 256, 11, "#3A4A3E", "center", 600); });
    }
    // mesaj
    if (G.msg && G.time - G.msg.time < 3.5) { const a = G.time - G.msg.time; ctx.globalAlpha = Math.min(1, (3.5 - a) / .5); ctx.font = "700 16px Fredoka, Rubik, sans-serif"; const w = ctx.measureText(G.msg.t).width + 36; rr(480 - w / 2, 152, w, 28, 14); ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fill(); txt(G.msg.t, 480, 166, 15, "#fff"); ctx.globalAlpha = 1; }
    if (!show && G.phase !== "over") txt(humans().length > 1 ? "" : "", 480, 520, 14, "#fff");
  }
  function bt(x, y, w, h, label, fn, o) {
    o = o || {}; btns.push({ x, y, w, h, fn: () => { audio(); fn(); } });
    const hov = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    rr(x, y + 3, w, h, 10); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fill();
    rr(x, y + (hov ? 1 : 0), w, h, 10); ctx.fillStyle = o.bg || "#E4EEE6"; ctx.fill();
    if (label) txt(label, x + w / 2, y + h / 2 + 1 + (hov ? 1 : 0), o.fs || 20, "#1E2A22");
  }
  function aiPlayFor(p) { const t = p.type; p.type = "u"; const c = aiPlay(p); p.type = t; return c; }

  /* ---------- kartlar/menü ---------- */
  const card = $("card"), cin = $("cin");
  function showCard(html, binds) { cin.innerHTML = html; card.hidden = false; for (const id in binds) { const el = cin.querySelector("#" + id); if (el) el.onclick = () => { audio(); binds[id](); }; } const f = cin.querySelector(".go") || cin.querySelector("button"); if (f) f.focus(); }
  const hideCard = () => { card.hidden = true; };
  function openMenu() { G = null; hideCard(); $("setup").hidden = false; buildMenu(); }
  function buildMenu() {
    $("seats").innerHTML = cfg.names.map((n, i) => { const s = SEATT.find((x) => x.k === cfg.seats[i]); return `<div class="seat" style="--pc:${PCOL[i]}"><span class="pos">${POS[i]}${cfg.mode === "esli" ? (i % 2 ? " · B" : " · A") : ""}</span><input data-n="${i}" maxlength="10" value="${esc(n)}" aria-label="${POS[i]} oyuncu adı"><button class="tg" data-s="${i}" type="button">${s.n}</button></div>`; }).join("");
    $("modeSeg").innerHTML = [["tek", "Tekli"], ["esli", "Eşli (Alt+Üst, Sağ+Sol)"]].map(([k, t]) => `<button class="tg" data-m="${k}" type="button" aria-pressed="${cfg.mode === k}">${t}</button>`).join("");
    $("lenSeg").innerHTML = [4, 8, 12].map((n) => `<button class="tg" data-l="${n}" type="button" aria-pressed="${cfg.len === n}">${n} el</button>`).join("");
    document.querySelectorAll("#setup [data-n]").forEach((el) => el.oninput = () => { cfg.names[+el.dataset.n] = el.value.trim().slice(0, 10); saveCfg(); });
    document.querySelectorAll("#setup [data-s]").forEach((el) => el.onclick = () => { const i = +el.dataset.s, k = SEATT.findIndex((x) => x.k === cfg.seats[i]); cfg.seats[i] = SEATT[(k + 1) % 3].k; saveCfg(); buildMenu(); });
    document.querySelectorAll("#setup [data-m]").forEach((el) => el.onclick = () => { cfg.mode = el.dataset.m; saveCfg(); buildMenu(); });
    document.querySelectorAll("#setup [data-l]").forEach((el) => el.onclick = () => { cfg.len = +el.dataset.l; saveCfg(); buildMenu(); });
  }
  $("startBtn").onclick = () => { audio(); $("setup").hidden = true; newGame(); };
  $("menuBtn").onclick = () => { audio(); if (G && !G.over && !confirm("Oyundan çıkılsın mı?")) return; openMenu(); };
  $("scoreBtn").onclick = () => { if (!G) return; const wasHidden = card.hidden; if (!wasHidden) return; showCard(`<h2>Puan tablosu</h2>${G.hist.length ? scoreTable() : "<p>Henüz el bitmedi.</p>"}<button class="btn go" id="b1" type="button">Kapat</button>`, { b1: hideCard }); };
  $("helpBtn").onclick = () => { if (!card.hidden) return; showCard(`<h2>Batak kuralları</h2><ul class="rules">
    <li>52 kart dağıtılır, herkese 13. Oyun saat yönünün tersine döner.</li>
    <li><b>İhale:</b> Herkes sırayla en az 4 olmak üzere kaç el alacağını söyler ya da pas geçer. En yükseği söyleyen ihaleyi alır, kozu seçer ve ilk kartı atar. Herkes pas geçerse dağıtan 4 ile almak zorundadır.</li>
    <li><b>Renge uy:</b> Yerdeki ilk kartın renginden atmak zorunlusun. Elinden geliyorsa yerdeki en büyük karttan büyüğünü atmalısın (üstüne çık).</li>
    <li><b>Kozla kes:</b> O renkten kartın yoksa koz atmak zorundasın; yerde koz varsa ondan büyüğünü atmalısın. Kozun da yoksa istediğini at.</li>
    <li>Koz, biri kozla kesene kadar ilk kart olarak atılamaz (elinde sadece koz kalmadıkça).</li>
    <li>Eli en büyük koz, koz yoksa ilk rengin en büyüğü alır; alan bir sonraki eli başlatır.</li>
    <li><b>Puan:</b> Herkes aldığı el kadar puan alır. İhaleci tuttursa aldığı el kadar, tutturamazsa ihale kadar eksi puan alır (batar). Eşli oyunda ihaleyi takım birlikte tutturur.</li>
    <li>Oynanabilir kartların sarı parlar; 💡 en iyi kartı gösterir.</li></ul><button class="btn go" id="b1" type="button">Tamam</button>`, { b1: hideCard }); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);

  /* ---------- giriş ---------- */
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener("pointermove", (e) => { const p = cpos(e); mouse.x = p.x; mouse.y = p.y; });
  cv.addEventListener("pointerdown", (e) => { audio(); const p = cpos(e); mouse.x = p.x; mouse.y = p.y; const b = btns.slice().reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) b.fn(); });

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  buildMenu();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  /* ---------- test kancası ---------- */
  window.__bt = {
    get G() { return G; }, cfg: () => cfg, legal, trickWinner, newGame, playCard, doBid, chooseKoz, update, setFast(v) { fast = v; },
    // tamamen bilgisayarlarla oyun; kural ihlali denetimi
    sim(seats, mode, len) {
      const old = { seats: cfg.seats.slice(), mode: cfg.mode, len: cfg.len }; cfg.seats = seats; cfg.mode = mode || "tek"; cfg.len = len || 8;
      fast = true; newGame(); let guard = 0, viol = 0;
      while (!G.over && guard++ < 5000) {
        if (G.phase === "play") { const p = G.players[G.turn]; const c = aiPlay(p); if (!legal(p.hand, G.trick, G.koz, G.kozBroken).includes(c)) viol++; playCard(c); }
        else if (G.phase === "collect") collect();
        else if (G.phase === "bid") { const p = G.players[G.turn]; doBid(aiBid(p, G.bidVal, G.bidCount === 3 && G.bidVal === 0)); }
        else if (G.phase === "koz") chooseKoz(aiKoz(G.players[G.turn]));
      }
      fast = false; const res = { scores: G.players.map((p) => p.score), made: G.hist.filter((h) => h.made).length + "/" + G.hist.length, bids: G.hist.map((h) => h.bid).join(","), viol };
      Object.assign(cfg, old); G = null; return res;
    }
  };
})();
