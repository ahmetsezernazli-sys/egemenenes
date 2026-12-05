(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "piknik-sepeti";
  const $ = id => document.getElementById(id);

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 16) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    pick() { tone(660, .06, "triangle", .06); }, flip() { noise(.08, .12, 2600, 1.5); }, deal() { noise(.05, .08, 3000, 2); },
    combo() { const t = now(); [784, 988, 1319].forEach((f, i) => tone(f, .14, "triangle", .07, t + i * .06)); }, pass() { noise(.25, .07, 1200, .7); },
    round() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, "triangle", .07, t + i * .09)); },
    fanfare() { const t = now(); [[523, 0], [659, .14], [784, .28], [1047, .44], [784, .62], [1047, .74], [1319, .92]].forEach(([f, d]) => { tone(f, .32, "triangle", .08, t + d); tone(f / 2, .32, "sine", .05, t + d); }); }
  };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- kartlar ----------
  const CT = {
    sand: { e: "🥪", n: "Sandviç", bg: "#F6D8A0", d: "#C8945A" }, straw: { e: "🍓", n: "Çilek", bg: "#F8B8C0", d: "#C85A6A" },
    simit: { e: "🥯", n: "Simit", bg: "#F2C890", d: "#A8723A" }, kofte: { e: "🍢", n: "Köfte", bg: "#E8A888", d: "#A84A2A" },
    lemon: { e: "🍋", n: "Limonata", bg: "#FAEE90", d: "#B8A020" }, melon: { e: "🍉", n: "Karpuz", bg: "#B8E8A8", d: "#4A9A4A" },
    ice: { e: "🍦", n: "Dondurma", bg: "#C8E0FA", d: "#5A8AC8" }
  };
  function makeDeck() {
    const d = [], add = (t, v, n) => { for (let i = 0; i < n; i++) d.push({ t, v }); };
    add("sand", 0, 14); add("straw", 0, 14); add("simit", 1, 6); add("simit", 2, 12); add("simit", 3, 8);
    add("kofte", 1, 5); add("kofte", 2, 10); add("kofte", 3, 5); add("lemon", 0, 6); add("melon", 0, 14); add("ice", 0, 10);
    for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }
  // tur puanı (simit hariç)
  function scoreBasic(tab) {
    const c = t => tab.filter(x => x.t === t).length; let k = 0, lem = 0;
    for (const x of tab) { if (x.t === "lemon") lem++; else if (x.t === "kofte") { if (lem > 0) { k += x.v * 3; lem--; } else k += x.v; } }
    const m = Math.min(5, c("melon"));
    return { sand: Math.floor(c("sand") / 2) * 5, straw: Math.floor(c("straw") / 3) * 10, kofte: k, melon: m * (m + 1) / 2 };
  }
  const simitOf = tab => tab.filter(x => x.t === "simit").reduce((a, x) => a + x.v, 0);
  function simitPoints(P) {
    const s = P.map(p => simitOf(p.tab)), out = P.map(() => 0), mx = Math.max(...s); if (mx <= 0) return out;
    const firsts = s.map((v, i) => v === mx ? i : -1).filter(i => i >= 0); firsts.forEach(i => out[i] = Math.floor(6 / firsts.length));
    if (firsts.length === 1) { const rest = s.filter((v, i) => i !== firsts[0]), m2 = Math.max(0, ...rest); if (m2 > 0) { const sec = s.map((v, i) => v === m2 && i !== firsts[0] ? i : -1).filter(i => i >= 0); sec.forEach(i => out[i] = Math.floor(3 / sec.length)); } }
    return out;
  }
  function iceFinal(P) {
    const s = P.map(p => p.ice), out = P.map(() => 0), mx = Math.max(...s), mn = Math.min(...s);
    if (mx === mn) return out;
    const hi = s.map((v, i) => v === mx ? i : -1).filter(i => i >= 0); hi.forEach(i => out[i] = Math.floor(6 / hi.length));
    if (P.length > 2) { const lo = s.map((v, i) => v === mn ? i : -1).filter(i => i >= 0); lo.forEach(i => out[i] = -Math.floor(6 / lo.length)); }
    return out;
  }

  // ---------- durum ----------
  const PAV = [{ e: "🦊", c: "#F28A3A" }, { e: "🐰", c: "#E87AB0" }, { e: "🐻", c: "#A8724A" }, { e: "🐼", c: "#5A6A7A" }];
  let store = { wins: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  let cfg = store.cfg || { seats: [{ name: "Egemen", type: "h" }, { name: "Enes", type: "h" }, { name: "Anne", type: "easy" }, { name: "Baba", type: "off" }], hints: 1, hide: 1 };
  const pname = (s, i) => s.type === "h" ? ((s.name || "").trim() || "Oyuncu " + (i + 1)) : ["Tilki", "Tavşan", "Ayı", "Panda"][i] + " Robot";
  let G = null;
  function newGame(c) {
    const seats = c.seats.map((s, i) => ({ s, i })).filter(o => o.s.type !== "off");
    G = { P: seats.map(o => ({ av: o.i, name: pname(o.s, o.i), type: o.s.type, hand: [], tab: [], score: 0, ice: 0, rounds: [], pick: -1 })), deck: makeDeck(), round: 1, turn: 0, hints: c.hints, hide: c.hide, over: false };
    G.hs = [10, 10, 9, 8][G.P.length - 1] || 8;
    resetUI(); deal();
  }
  function deal() { for (const p of G.P) { p.hand = G.deck.splice(0, G.hs); p.tab = []; p.pick = -1; } G.turn = 0; sfx.deal(); startTurn(); }
  const humans = () => G.P.map((p, i) => p.type === "h" ? i : -1).filter(i => i >= 0);
  function startTurn() {
    for (const p of G.P) p.pick = -1;
    G.P.forEach((p, i) => { if (p.type !== "h") p.pick = cpuPick(i); });
    G.hq = humans(); nextHuman(); save();
  }
  function nextHuman() {
    const h = G.hq.find(i => G.P[i].pick < 0);
    if (h === undefined) { reveal(); return; }
    cur = h; sel = -1;
    phase = G.hide && humans().length > 1 ? "handoff" : "pick";
  }
  function choose(i, k) { G.P[i].pick = k; sfx.pick(); nextHuman(); }
  function reveal() {
    phase = "reveal"; revT = 0;
    flying = G.P.map((p, i) => ({ i, card: p.hand[p.pick] }));
    sfx.flip();
  }
  function applyReveal() {
    G.P.forEach(p => { const c = p.hand.splice(p.pick, 1)[0]; p.tab.push(c); if (c.t === "ice") p.ice++; p.pick = -1; });
    // eller sola geçer
    const hands = G.P.map(p => p.hand); G.P.forEach((p, i) => p.hand = hands[(i + 1) % G.P.length]);
    G.turn++; flying = null;
    if (G.P[0].hand.length === 0) endRound(); else { sfx.pass(); passT = .5; startTurn(); }
  }
  function endRound() {
    const sp = simitPoints(G.P);
    G.P.forEach((p, i) => { const b = scoreBasic(p.tab), r = { ...b, simit: sp[i] }; r.total = b.sand + b.straw + b.kofte + b.melon + sp[i]; p.rounds.push(r); p.score += r.total; });
    phase = "round"; roundT = 0; sfx.round();
    if (G.round >= 3) { G.iceB = iceFinal(G.P); G.P.forEach((p, i) => p.score += G.iceB[i]); }
    save();
  }
  function nextRound() { if (G.round >= 3) { gameOver(); return; } G.round++; deal(); }
  function gameOver() {
    G.over = true; phase = "over"; store.save = null;
    let best = -1e9; G.P.forEach(p => best = Math.max(best, p.score)); const win = G.P.filter(p => p.score === best);
    if (win.length === 1 && win[0].type === "h") store.wins[win[0].name] = (store.wins[win[0].name] || 0) + 1;
    persist(); sfx.fanfare(); for (let k = 0; k < 6; k++) setTimeout(() => burst(100 + Math.random() * 760, 100 + Math.random() * 300, 26), k * 200);
    $("overT").textContent = win.length > 1 ? "🤝 Berabere!" : (win[0].type === "h" ? "🏆 " : "🤖 ") + win[0].name + " kazandı!";
    $("overS").textContent = "En lezzetli piknik sepeti onun!";
    const rows = ['<div class="row h"><span></span><span>Oyuncu</span><span>Tur 1-2-3</span><span>🍦</span><span>Toplam</span></div>'];
    G.P.map((p, i) => ({ p, i })).sort((a, b) => b.p.score - a.p.score).forEach(({ p, i }) => rows.push('<div class="row"><span class="dot" style="background:' + PAV[p.av].c + '"></span><span>' + PAV[p.av].e + " " + esc(p.name) + "</span><span>" + p.rounds.map(r => r.total).join(" · ") + "</span><span>" + (G.iceB[i] > 0 ? "+" : "") + G.iceB[i] + "</span><span><b>" + p.score + "</b></span></div>"));
    $("overStats").innerHTML = rows.join(""); setTimeout(() => { if (G && G.over) $("over").hidden = false; }, fast ? 0 : 1200);
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function save() { if (!G || G.over) return; store.save = JSON.parse(JSON.stringify({ G, phase: phase === "round" ? "round" : "turn" })); persist(); }
  function load() { if (!store.save) return false; G = JSON.parse(JSON.stringify(store.save.G)); resetUI(); if (store.save.phase === "round") { phase = "round"; roundT = 2; } else startTurn(); return true; }

  // ---------- bilgisayar ----------
  function gain(p, c, P) {
    const before = scoreBasic(p.tab), after = scoreBasic(p.tab.concat([c]));
    let g = (after.sand + after.straw + after.kofte + after.melon) - (before.sand + before.straw + before.kofte + before.melon);
    const left = p.hand.length - 1, cnt = t => p.tab.filter(x => x.t === t).length;
    if (c.t === "sand" && cnt("sand") % 2 === 0) g += left > 2 ? 2.2 : .5;
    if (c.t === "straw") { const m = cnt("straw") % 3; if (m === 0) g += left > 4 ? 2.5 : .3; if (m === 1) g += left > 2 ? 4 : .5; }
    if (c.t === "lemon") g += left > 3 ? 3.5 : .2;
    if (c.t === "simit") { const mine = simitOf(p.tab), others = Math.max(...P.filter(q => q !== p).map(q => simitOf(q.tab))); g += c.v * (mine + c.v > others ? 1.4 : .8); }
    if (c.t === "ice") g += 1.2 + (G.round - 1) * .6 + (p.ice < Math.max(...P.map(q => q.ice)) ? 1 : 0);
    if (c.t === "melon" && cnt("melon") >= 5) g = .2;
    return g;
  }
  function cpuPick(i) {
    const p = G.P[i], sc = p.hand.map((c, k) => ({ k, g: gain(p, c, G.P) + Math.random() * .3 })).sort((a, b) => b.g - a.g);
    if (p.type === "hard") return sc[0].k;
    return sc[Math.floor(Math.random() * Math.min(3, sc.length))].k;
  }

  // ---------- arayüz durumu ----------
  let phase = "setup", cur = 0, sel = -1, flying = null, revT = 0, passT = 0, roundT = 0, clock = 0, parts = [];
  function resetUI() { flying = null; sel = -1; parts = []; $("over").hidden = true; phase = "turn"; }
  function burst(x, y, n) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 200; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100, t: 0, col: ["#F2C230", "#E8503A", "#3DAE5A", "#3A86E0", "#F27AB0"][k % 5] }); } }

  // ---------- düzen ----------
  const CW = 78, CH = 108;
  function handRects() { const n = G.P[cur].hand.length, gap = Math.min(86, 820 / n), x0 = 480 - (n - 1) * gap / 2; return G.P[cur].hand.map((c, k) => ({ x: x0 + k * gap - CW / 2, y: 470 - (sel === k ? 18 : 0), w: CW, h: CH })); }
  const TAKE = { x: 800, y: 404, w: 150, h: 54 };
  const others = () => G.P.map((p, i) => i).filter(i => i !== cur);
  function panelRect(j, n) { const w = Math.min(310, (940 - (n - 1) * 10) / n); return { x: 10 + j * (w + 10), y: 8, w, h: 190 }; }

  // ---------- giriş ----------
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); if (!G) return; const [x, y] = toC(e);
    if (phase === "handoff") { phase = "pick"; sfx.pick(); return; }
    if (phase === "round") { if (roundT > .8) nextRound(); return; }
    if (phase !== "pick") return;
    const R = handRects();
    for (let k = R.length - 1; k >= 0; k--) if (inR(x, y, R[k])) { if (sel === k) { choose(cur, k); } else { sel = k; sfx.pick(); } return; }
    if (sel >= 0 && inR(x, y, TAKE)) choose(cur, sel);
  });
  addEventListener("keydown", e => { if (!$("help").hidden && e.key === "Escape") $("help").hidden = true; });

  // ---------- güncelleme ----------
  function update(dt) {
    clock += dt; parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; return p.t < 1.3; });
    if (!G) return;
    if (passT > 0) passT -= dt;
    if (phase === "reveal") { revT += dt; if (revT > (fast ? .01 : 1.1)) applyReveal(); }
    if (phase === "round") roundT += dt;
  }

  // ---------- çizim ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawCard(c, x, y, w, h, opts) {
    const T = CT[c.t]; opts = opts || {};
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); if (opts.rot) ctx.rotate(opts.rot); if (opts.sx !== undefined) ctx.scale(opts.sx, 1);
    ctx.fillStyle = "rgba(0,0,0,.2)"; rr(-w / 2 + 2, -h / 2 + 4, w, h, w * .14); ctx.fill();
    if (opts.back) { ctx.fillStyle = "#D8503A"; rr(-w / 2, -h / 2, w, h, w * .14); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.25)"; for (let i = -3; i <= 3; i++) for (let j = -4; j <= 4; j++) if ((i + j) % 2 === 0) ctx.fillRect(i * w * .12 - w * .06, j * h * .1 - h * .05, w * .12, h * .1); ctx.font = Math.round(w * .4) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.fillText("🧺", 0, 2); ctx.restore(); return; }
    ctx.fillStyle = "#FFFDF6"; rr(-w / 2, -h / 2, w, h, w * .14); ctx.fill(); ctx.strokeStyle = opts.glow ? "#F2A23A" : T.d; ctx.lineWidth = opts.glow ? 4 : 2.5; ctx.stroke();
    ctx.fillStyle = T.bg; rr(-w / 2 + w * .08, -h / 2 + w * .08, w * .84, h * .62, w * .1); ctx.fill();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (c.t === "simit") { const s = Math.round(w * (c.v === 1 ? .46 : .3)); ctx.font = s + "px sans-serif"; for (let k = 0; k < c.v; k++) ctx.fillText(T.e, (k - (c.v - 1) / 2) * w * .26, -h * .16 + (k % 2) * h * .06); }
    else { ctx.font = Math.round(w * .48) + "px sans-serif"; ctx.fillText(T.e, 0, -h * .14); }
    if (c.t === "kofte") { ctx.fillStyle = T.d; ctx.beginPath(); ctx.arc(w * .3, -h * .34, w * .14, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 " + Math.round(w * .18) + "px Fredoka,sans-serif"; ctx.fillText(c.v, w * .3, -h * .335); }
    ctx.fillStyle = T.d; ctx.font = "700 " + Math.round(w * .15) + "px Fredoka,sans-serif"; ctx.fillText(T.n, 0, h * .3);
    if (w > 60) { ctx.fillStyle = "#7A6A5A"; ctx.font = "500 " + Math.round(w * .11) + "px Fredoka,sans-serif"; ctx.fillText({ sand: "2 = 5 puan", straw: "3 = 10 puan", simit: "en çok simit", kofte: c.v + " puan", lemon: "köfte ×3", melon: "1·3·6·10·15", ice: "oyun sonu" }[c.t], 0, h * .42); }
    ctx.restore();
  }
  // masadaki kartları gruplu göster
  function groups(tab) { const order = ["sand", "straw", "simit", "kofte", "lemon", "melon", "ice"], g = {}; for (const c of tab) (g[c.t] = g[c.t] || []).push(c); return order.filter(t => g[t]).map(t => ({ t, cards: g[t] })); }
  function groupHint(p, t) {
    const b = scoreBasic(p.tab), n = p.tab.filter(x => x.t === t).length;
    if (t === "sand") return (n % 2 ? "1/2 · " : "") + b.sand + "p"; if (t === "straw") return (n % 3 ? n % 3 + "/3 · " : "") + b.straw + "p";
    if (t === "simit") return "🥯" + simitOf(p.tab); if (t === "kofte") return b.kofte + "p"; if (t === "melon") return b.melon + "p";
    if (t === "lemon") { let lem = 0; for (const x of p.tab) { if (x.t === "lemon") lem++; else if (x.t === "kofte" && lem) lem--; } return lem ? "×3 bekliyor" : "kullanıldı"; }
    if (t === "ice") return "×" + p.ice; return "";
  }
  function drawTableau(p, x, y, w, h, cw) {
    const gs = groups(p.tab); let cx = x; const ch = cw * 1.38;
    for (const g of gs) {
      const n = g.cards.length, off = Math.min(cw * .32, 18), gw = cw + (n - 1) * off;
      if (cx + gw > x + w) break;
      g.cards.forEach((c, k) => drawCard(c, cx + k * off, y + k * 3, cw, ch));
      if (G.hints) { ctx.fillStyle = "rgba(60,30,20,.75)"; ctx.font = "600 " + Math.max(10, cw * .17) + "px Fredoka,sans-serif"; const t = groupHint(p, g.t), tw = ctx.measureText(t).width + 10; rr(cx + gw / 2 - tw / 2, y + ch + 6, tw, cw * .24 + 4, 8); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, cx + gw / 2, y + ch + 8 + cw * .12); }
      cx += gw + cw * .22;
    }
  }
  function drawCloth() {
    ctx.fillStyle = "#8ACB5A"; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(480, 330); ctx.rotate(-.03); ctx.fillStyle = "#FFF6EC"; ctx.fillRect(-470, -140, 940, 300); ctx.fillStyle = "rgba(216,80,58,.75)";
    for (let i = -470; i < 470; i += 40) ctx.fillRect(i, -140, 20, 300); ctx.fillStyle = "rgba(216,80,58,.45)"; for (let j = -140; j < 160; j += 40) ctx.fillRect(-470, j, 940, 20); ctx.restore();
    ctx.fillStyle = "rgba(255,255,255,.25)"; for (let k = 0; k < 40; k++) { ctx.beginPath(); ctx.ellipse((k * 131) % W, (k * 71) % H, 5, 2, .4, 0, 7); ctx.fill(); }
  }
  function drawPanels() {
    const os = others(), n = os.length;
    os.forEach((i, j) => {
      const p = G.P[i], r = panelRect(j, n), A = PAV[p.av];
      ctx.fillStyle = "rgba(255,255,255,.88)"; rr(r.x, r.y, r.w, r.h, 16); ctx.fill(); ctx.strokeStyle = A.c; ctx.lineWidth = 3; ctx.stroke();
      ctx.font = "24px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.fillText(A.e, r.x + 10, r.y + 22);
      ctx.fillStyle = "#3A2A1A"; ctx.font = "700 16px Fredoka,sans-serif"; let nm = p.name; while (ctx.measureText(nm).width > r.w - 150 && nm.length > 2) nm = nm.slice(0, -1); ctx.fillText(nm, r.x + 42, r.y + 22);
      ctx.textAlign = "right"; ctx.fillStyle = "#B07A10"; ctx.font = "700 18px Fredoka,sans-serif"; ctx.fillText(p.score + " puan", r.x + r.w - 12, r.y + 22);
      ctx.fillStyle = "#8A7A6A"; ctx.font = "500 11px Fredoka,sans-serif"; ctx.fillText((p.pick >= 0 && phase !== "reveal" ? "✓ seçti" : p.type === "h" ? "seçiyor…" : "") + "  🃏" + p.hand.length, r.x + r.w - 12, r.y + 42);
      drawTableau(p, r.x + 10, r.y + 52, r.w - 20, 120, 46);
      if (phase === "reveal" && flying) { const f = flying.find(q => q.i === i), t = Math.min(1, revT / .5); drawCard(f.card, r.x + r.w / 2 - 30, r.y + 60 + (1 - t) * 40, 60, 83, { sx: Math.max(.05, Math.abs(Math.cos(Math.PI * (1 - t) / 2 + (t < 1 ? 0 : 0)))), back: t < .5 }); }
    });
  }
  function drawMe() {
    const p = G.P[cur], A = PAV[p.av];
    ctx.fillStyle = "rgba(255,255,255,.85)"; rr(10, 206, 940, 190, 18); ctx.fill(); ctx.strokeStyle = A.c; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = "26px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.fillText(A.e, 22, 232); ctx.fillStyle = "#3A2A1A"; ctx.font = "700 18px Fredoka,sans-serif"; ctx.fillText(p.name + " · masan", 56, 232);
    ctx.textAlign = "right"; ctx.fillStyle = "#B07A10"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.fillText(p.score + " puan", 936, 232);
    ctx.fillStyle = "#7A6A5A"; ctx.font = "600 13px Fredoka,sans-serif"; ctx.fillText("Tur " + G.round + "/3", 936, 254);
    drawTableau(p, 22, 254, 760, 130, 62);
    if (phase === "reveal" && flying) { const f = flying.find(q => q.i === cur), t = Math.min(1, revT / .5); drawCard(f.card, 820, 262, 78, 108, { back: t < .5, sx: Math.max(.05, Math.abs(Math.cos(Math.PI * t))) }); }
  }
  function drawHand() {
    const p = G.P[cur], R = handRects();
    p.hand.forEach((c, k) => { if (phase === "reveal" && k === p.pick) return; const r = R[k], rot = (k - (R.length - 1) / 2) * .025; drawCard(c, r.x, r.y + (passT > 0 ? passT * 160 : 0), r.w, r.h, { rot, glow: sel === k }); });
    if (phase === "pick") {
      if (sel >= 0) {
        const c = p.hand[sel], b = scoreBasic(p.tab), a = scoreBasic(p.tab.concat([c])), d = (a.sand + a.straw + a.kofte + a.melon) - (b.sand + b.straw + b.kofte + b.melon);
        ctx.fillStyle = "#3DAE5A"; rr(TAKE.x, TAKE.y, TAKE.w, TAKE.h, 16); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.font = "700 19px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Bunu al ✓", TAKE.x + TAKE.w / 2, TAKE.y + 20);
        if (G.hints) { ctx.font = "600 12px Fredoka,sans-serif"; ctx.fillText(d > 0 ? "şimdi +" + d + " puan" : c.t === "ice" ? "oyun sonunda sayılır" : c.t === "simit" ? "simit yarışı" : "sonra puan getirir", TAKE.x + TAKE.w / 2, TAKE.y + 41); }
      } else { ctx.fillStyle = "rgba(60,30,20,.7)"; rr(330, 404, 300, 34, 17); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "600 15px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Bir kart seç (iki kez dokun = al)", 480, 421); }
    }
  }
  function drawRound() {
    const t = roundT, a = Math.min(1, t / .3); ctx.fillStyle = "rgba(60,30,20," + .55 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8EC"; rr(110, 60, 740, 480, 26); ctx.fill(); ctx.strokeStyle = "#D8503A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#A8301E"; ctx.font = "700 30px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(G.round + ". tur bitti!", 480, 100);
    const cols = ["🥪", "🍓", "🥯", "🍢", "🍉"], keys = ["sand", "straw", "simit", "kofte", "melon"];
    ctx.font = "22px sans-serif"; cols.forEach((e, k) => ctx.fillText(e, 400 + k * 62, 148)); ctx.fillStyle = "#7A5A3A"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.fillText("Tur", 720, 148); ctx.fillText("Toplam", 790, 148);
    G.P.forEach((p, i) => {
      const y = 196 + i * 62, r = p.rounds[p.rounds.length - 1], show = t > .4 + i * .2;
      ctx.fillStyle = "rgba(216,80,58,.08)"; rr(140, y - 26, 680, 52, 12); ctx.fill();
      ctx.font = "24px sans-serif"; ctx.textAlign = "left"; ctx.fillStyle = "#000"; ctx.fillText(PAV[p.av].e, 152, y); ctx.fillStyle = "#3A2A1A"; ctx.font = "700 17px Fredoka,sans-serif"; ctx.fillText(p.name, 188, y);
      ctx.textAlign = "center"; if (!show) return;
      keys.forEach((k, j) => { ctx.fillStyle = r[k] ? "#3A2A1A" : "#C8B8A8"; ctx.font = "600 17px Fredoka,sans-serif"; ctx.fillText(r[k], 400 + j * 62, y); });
      ctx.fillStyle = "#2E8A3A"; ctx.font = "700 19px Fredoka,sans-serif"; ctx.fillText("+" + r.total, 720, y); ctx.fillStyle = "#B07A10"; ctx.font = "700 21px Fredoka,sans-serif"; ctx.fillText(p.score, 790, y);
    });
    if (G.round >= 3) { ctx.fillStyle = "#5A8AC8"; ctx.font = "600 15px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("🍦 Dondurma: " + G.P.map((p, i) => p.name + " " + (G.iceB[i] > 0 ? "+" : "") + G.iceB[i]).join(" · ") + "  (toplama eklendi)", 480, 196 + G.P.length * 62 + 10); }
    if (t > .8) { ctx.fillStyle = "#3DAE5A"; rr(390, 470, 180, 48, 16); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 19px Fredoka,sans-serif"; ctx.fillText(G.round >= 3 ? "Sonuçlar ▶" : "Sonraki tur ▶", 480, 495); }
  }
  function drawHandoff() {
    ctx.fillStyle = "rgba(60,30,20,.92)"; ctx.fillRect(0, 0, W, H);
    const p = G.P[cur], A = PAV[p.av];
    ctx.font = "80px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.fillText(A.e, 480, 220 + Math.sin(clock * 3) * 6);
    ctx.fillStyle = "#fff"; ctx.font = "700 36px Fredoka,sans-serif"; ctx.fillText("Sıra: " + p.name, 480, 320);
    ctx.font = "500 20px Fredoka,sans-serif"; ctx.fillStyle = "#FFE0C8"; ctx.fillText("Diğerleri bakmasın! Hazır olunca ekrana dokun.", 480, 368);
  }
  function render() {
    drawCloth();
    if (!G) return;
    drawPanels(); drawMe(); drawHand();
    for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.3); ctx.fillStyle = p.col; ctx.fillRect(p.x - 4, p.y - 3, 8, 6); }
    ctx.globalAlpha = 1;
    if (phase === "round") drawRound();
    if (phase === "handoff") drawHandoff();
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
      bs.forEach(b => b.onclick = () => { s.type = b.dataset.v; sync(); saveCfg(); audio(); sfx.pick(); });
      sync(); box.appendChild(d);
    });
    document.querySelectorAll("#setup .opts .seg").forEach(sg => {
      const k = sg.dataset.k, bs = sg.querySelectorAll("button");
      const sync = () => bs.forEach(b => b.classList.toggle("on", String(cfg[k]) === b.dataset.v));
      bs.forEach(b => b.onclick = () => { cfg[k] = +b.dataset.v; sync(); saveCfg(); audio(); sfx.pick(); if (G) G[k] = cfg[k]; });
      sync();
    });
    $("contBtn").hidden = !store.save;
    const w = Object.entries(store.wins || {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $("wins").textContent = w.length ? "🏆 Şampiyonlar: " + w.map(([n, c]) => n + " " + c).join(" · ") : "";
  }
  function openSetup() { if (G && !G.over) save(); $("over").hidden = true; buildSetup(); $("setup").hidden = false; }
  $("startBtn").onclick = () => {
    audio(); if (cfg.seats.filter(s => s.type !== "off").length < 2) { $("wins").textContent = "⚠ En az 2 oyuncu seçmelisin."; return; }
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

  window.__pk = {
    get G() { return G; }, get phase() { return phase; }, get cur() { return cur; }, scoreBasic, simitPoints, iceFinal, newGame, choose, update, render, nextRound, cpuPick, setFast(v) { fast = v; },
    step(sec) { for (let t = 0; t < sec; t += 1 / 30) update(1 / 30); },
    // insanlar yerine bilgisayar mantığıyla oyna
    sim(types) { fast = true; newGame({ seats: types.map((t, i) => ({ name: "P" + i, type: t })), hints: 1, hide: 0 }); let g = 0; while (!G.over && g++ < 5000) { if (phase === "handoff") phase = "pick"; if (phase === "pick") choose(cur, cpuPick(cur)); if (phase === "round") nextRound(); update(.05); } fast = false; $("over").hidden = true; return G.P.map(p => p.score); }
  };
})();
