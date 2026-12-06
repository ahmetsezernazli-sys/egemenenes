(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "kilim-atolyesi";
  const $ = id => document.getElementById(id);

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false, nb = null;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  function noise(d, vol, freq, q, when) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when || ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q || 1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    pick() { tone(587, .08, "triangle", .06); }, turn() { tone(740, .06, "triangle", .05); noise(.04, .05, 2400, 2); }, bad() { tone(190, .14, "square", .04); },
    weave() { const t = now(); for (let k = 0; k < 4; k++) noise(.06, .12, 900 + k * 250, 1.5, t + k * .07); tone(294, .12, "triangle", .07, t + .28); },
    line() { const t = now(); [587, 740, 784, 880].forEach((f, i) => tone(f, .2, "triangle", .07, t + i * .08)); },
    gold() { const t = now(); [1175, 1480, 1760].forEach((f, i) => tone(f, .16, "sine", .06, t + i * .06)); },
    goal() { const t = now(); [587, 880, 1175, 1480].forEach((f, i) => { tone(f, .28, "triangle", .07, t + i * .1); tone(f / 2, .28, "sine", .05, t + i * .1); }); },
    win() { const t = now(); [587, 622, 740, 784, 880, 784, 880, 1175].forEach((f, i) => { tone(f, .3, "triangle", .08, t + i * .15); tone(f / 2, .3, "sine", .05, t + i * .15); }); }
  };
  function say(s) { if (muted || fast || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(s); u.lang = "tr-TR"; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && window.speechSynthesis) speechSynthesis.cancel(); try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- desenler (9x9 ilmek) ----------
  const GOLD = 6, BEAD = 7;
  const mir = a => a.concat(a.slice(0, 4).reverse());
  const MOT = [null,
    { n: "Koçboynuzu", bg: "#B8322A", a: "#F6E4C2", b: "#2A2444", m: mir(["aaa...aaa", "a.aa.aa.a", "a..aaa..a", "...bab...", "..aabaa.."]) },
    { n: "Yıldız", bg: "#244F94", a: "#F2E6CC", b: "#E0913A", m: mir(["....a....", "...aaa...", ".aaabaaa.", ".aabbbaa.", "aabb.bbaa"]) },
    { n: "Göz", bg: "#E2A42E", a: "#FFF4D4", b: "#8A2A1E", m: mir(["....b....", "...bab...", "..baaab..", ".baa.aab.", "baa.b.aab"]) },
    { n: "Hayat ağacı", bg: "#2F7D56", a: "#EAF0C8", b: "#F0B43C", m: ["....a....", "..a.a.a..", "...aaa...", "a...a...a", ".a..a..a.", "..aaaaa..", "....a....", "...bbb...", "..bbbbb.."] },
    { n: "Su yolu", bg: "#EFE0C4", a: "#7A4A9C", b: "#C8503C", m: mir(["a...a...a", "aa.aaa.aa", ".aaa.aaa.", "..a...a..", "b...b...b"]) },
    { n: "Altın ip", bg: "#F2C230", a: "#FFF8D0", b: "#B07A10", m: mir(["b...a...b", "...aaa...", "....a....", ".a..a..a.", "aaaaaaaaa"]) }
  ];
  const tileC = {};
  function tile(k, s) { // önceden çizilmiş dokuma karesi (2x çözünürlük)
    const key = k + ":" + s; if (tileC[key]) return tileC[key];
    const c = document.createElement("canvas"), z = s * 2; c.width = c.height = z; const g = c.getContext("2d");
    if (k === BEAD) {
      g.fillStyle = "#4A3226"; g.fillRect(0, 0, z, z); g.strokeStyle = "rgba(255,230,190,.15)"; for (let y = 1; y < z; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(z, y); g.stroke(); }
      for (const [r, col] of [[.43, "#12306E"], [.31, "#F6FAFF"], [.21, "#5AB4EE"], [.11, "#10142A"]]) { g.fillStyle = col; g.beginPath(); g.arc(z / 2, z / 2, z * r, 0, 7); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.ellipse(z * .36, z * .28, z * .1, z * .05, -.7, 0, 7); g.fill();
    } else {
      const M = MOT[k], u = z / 10; g.fillStyle = M.bg; g.fillRect(0, 0, z, z);
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const ch = M.m[y][x]; if (ch === ".") continue; g.fillStyle = M[ch]; g.fillRect(u * (x + .5), u * (y + .5), u + .6, u + .6); }
      if (s >= 14) for (let y = 0; y < z; y += Math.max(3, u / 2)) { g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(0, y, z, 1); g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, y + 1, z, 1); }
      if (k === GOLD) { const q = g.createLinearGradient(0, 0, z, z); q.addColorStop(0, "rgba(255,255,255,.35)"); q.addColorStop(.5, "rgba(255,255,255,0)"); q.addColorStop(1, "rgba(140,80,0,.25)"); g.fillStyle = q; g.fillRect(0, 0, z, z); }
    }
    return tileC[key] = c;
  }

  // ---------- parçalar ----------
  const SH = { 3: ["XXX", "XX/X."], 4: ["XXXX", "XX/XX", "XXX/.X.", "XX./.XX", "XXX/X.."], 5: ["XX/XX/X.", "XXXX/X...", "XXX/X../X..", "X../XX./.XX", "XXX/.X./.X.", "X.X/XXX", ".X./XXX/.X.", "XXXX/.X..", "XXX./..XX"], 6: ["XXX/XXX"] };
  function parse(s) { const o = []; s.split("/").forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "X") o.push([c, r]); })); return o; }
  const rnd = n => Math.floor(Math.random() * n), shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function newPatch() {
    const x = Math.random(), sz = G.N === 6 ? (x < .42 ? 3 : 4) : x < .15 ? 3 : x < .53 ? 4 : x < .94 ? 5 : 6;
    if (!G.cb.length) G.cb = shuf([1, 2, 3, 4, 5, 1, 2, 3, 4, 5]);
    const cells = parse(SH[sz][rnd(SH[sz].length)]), k = G.cb.pop(); let o = cells.map(([c, r]) => [c, r, k]);
    if (sz > 3 && Math.random() < .35) { const k2 = 1 + (k + rnd(4)) % 5; o.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (let i = 0; i < 2; i++) o[i][2] = k2; }
    for (let i = rnd(4); i > 0; i--) o = rot(o);
    return { cells: o, gold: 0, id: G.pid++ };
  }
  const norm = o => { const mc = Math.min(...o.map(q => q[0])), mr = Math.min(...o.map(q => q[1])); return o.map(q => [q[0] - mc, q[1] - mr, q[2]]); };
  const rot = o => norm(o.map(([c, r, k]) => [-r, c, k])), flip = o => norm(o.map(([c, r, k]) => [-c, r, k]));
  const dim = o => [Math.max(...o.map(q => q[0])) + 1, Math.max(...o.map(q => q[1])) + 1];
  const sig = o => o.map(q => q.join()).sort().join("|");
  function orients(o) { const seen = new Set(), out = []; for (let f = 0; f < 2; f++) { for (let i = 0; i < 4; i++) { const s = sig(o); if (!seen.has(s)) { seen.add(s); out.push(o); } o = rot(o); } o = flip(o); } return out; }
  function fits(b, N, o, c, r) { for (const q of o) { const x = c + q[0], y = r + q[1]; if (x < 0 || y < 0 || x >= N || y >= N || b[y * N + x]) return false; } return true; }
  function spots(b, N, o) { const [w, h] = dim(o), out = []; for (let r = 0; r <= N - h; r++) for (let c = 0; c <= N - w; c++) if (fits(b, N, o, c, r)) out.push([c, r]); return out; }
  const put = (b, N, o, c, r) => { const n = b.slice(); for (const q of o) n[(r + q[1]) * N + c + q[0]] = q[2]; return n; };
  const fitsAny = (p, pt) => orients(pt.cells).some(o => spots(p.b, G.N, o).length);

  // ---------- puan ----------
  function ev(b, N) {
    const rows = [], cols = []; for (let i = 0; i < N; i++) { let a = 0, c = 0; for (let j = 0; j < N; j++) { if (b[i * N + j]) a++; if (b[j * N + i]) c++; } rows.push(a); cols.push(c); }
    const groups = [0, 0, 0, 0, 0, 0], st = [];
    for (let k = 1; k <= 5; k++) {
      const seen = new Uint8Array(N * N), visit = t => { if (!seen[t] && (b[t] === k || b[t] === GOLD)) { seen[t] = 1; st.push(t); } };
      for (let s = 0; s < N * N; s++) {
        if (b[s] !== k || seen[s]) continue; let n = 0; st.push(s); seen[s] = 1;
        while (st.length) { const q = st.pop(), x = q % N; n++; if (x > 0) visit(q - 1); if (x < N - 1) visit(q + 1); if (q >= N) visit(q - N); if (q < N * N - N) visit(q + N); }
        if (n > groups[k]) groups[k] = n;
      }
    }
    const beads = []; for (let s = 0; s < N * N; s++) if (b[s] === BEAD) { const x = s % N, y = (s - x) / N, set = new Set(); let g = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const t = b[Y * N + X]; if (t >= 1 && t <= 5) set.add(t); else if (t === GOLD) g++; } beads.push(Math.min(5, set.size + g)); }
    const full = rows.filter(v => v === N).length + cols.filter(v => v === N).length;
    return { rows, cols, full, groups, beads, L: full * 3, D: groups.reduce((a, c) => a + c, 0), B: beads.reduce((a, c) => a + c, 0) * 2 };
  }
  const best2 = (a, n) => a.slice().sort((x, y) => y - x).slice(0, n).reduce((s, v) => s + v, 0);
  // her görev 0..1 ilerleme verir
  const GOALS = [
    { e: "◳", n: "Dört köşe dolu", f: (b, N) => [0, N - 1, N * N - N, N * N - 1].filter(i => b[i]).length / 4 },
    { e: "☰", n: "3 tam satır", f: (b, N, e) => best2(e.rows, 3) / (3 * N) },
    { e: "|||", n: "3 tam sütun", f: (b, N, e) => best2(e.cols, 3) / (3 * N) },
    { e: "❖", n: N => (N === 6 ? 7 : 10) + " karelik tek desen", f: (b, N, e) => Math.min(1, Math.max(...e.groups) / (N === 6 ? 7 : 10)) },
    { e: "▦", n: N => (N === 6 ? "4×4" : "5×5") + " dolu kare", f: (b, N) => { const s = N === 6 ? 4 : 5; let m = 0; for (let r = 0; r <= N - s; r++) for (let c = 0; c <= N - s; c++) { let n = 0; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if (b[(r + i) * N + c + j]) n++; m = Math.max(m, n); } return m / (s * s); } },
    { e: "◉", n: "Bir boncukta 5 desen", f: (b, N, e) => Math.max(...e.beads) / 5 },
    { e: "▤", n: "Üst ve alt satır", f: (b, N, e) => (e.rows[0] + e.rows[N - 1]) / (2 * N) },
    { e: "✿", n: N => "Her desenden " + (N === 6 ? 3 : 4) + " bitişik kare", f: (b, N, e) => { const t = N === 6 ? 3 : 4; return e.groups.slice(1).reduce((s, v) => s + Math.min(v, t), 0) / (5 * t); } },
    { e: "╳", n: "Köşeden köşeye çapraz", f: (b, N) => { let x = 0, y = 0; for (let i = 0; i < N; i++) { if (b[i * N + i]) x++; if (b[i * N + N - 1 - i]) y++; } return Math.max(x, y) / N; } }
  ];
  const gname = g => typeof g.n === "function" ? g.n(G.N) : g.n;
  const goalPts = (p, j) => p.goals[j] < 0 ? 0 : G.P.some(q => q.goals[j] >= 0 && q.goals[j] < p.goals[j]) ? 3 : 7;
  const goalVal = j => G.P.some(q => q.goals[j] >= 0 && q.goals[j] < G.round) ? 3 : 7;
  function total(p) { const e = ev(p.b, G.N), H = G.goals.reduce((s, g, j) => s + goalPts(p, j), 0); return { e, L: e.L, D: e.D, B: e.B, H, T: e.L + e.D + e.B + H }; }

  // ---------- bilgisayar ----------
  function value(p, b) { // puan + gelecek beklentisi
    const N = G.N, e = ev(b, N), left = 1 - G.round / G.rounds; let s = e.L + e.D + e.B;
    for (const v of e.rows) if (v < N) s += 1.9 * (v / N) ** 2 * (left + .15);
    for (const v of e.cols) if (v < N) s += 1.9 * (v / N) ** 2 * (left + .15);
    for (let i = 0; i < N * N; i++) if (!b[i]) { const x = i % N; let n = 0; if (x && !b[i - 1]) n++; if (x < N - 1 && !b[i + 1]) n++; if (i >= N && !b[i - N]) n++; if (i < N * N - N && !b[i + N]) n++; if (!n) s -= 1.6; else if (n === 1) s -= .35; }
    G.goals.forEach((g, j) => { if (p.goals[j] >= 0) return; const f = GOALS[g].f(b, N, e), val = goalVal(j); s += f >= .9999 ? val : val * .55 * f ** 3 * (left + .1); });
    return s;
  }
  function bestMove(p, only) {
    let top = null; const base = value(p, p.b);
    G.market.forEach((pt, i) => { if (only !== undefined && only !== i) return; for (const o of orients(pt.cells)) for (const [c, r] of spots(p.b, G.N, o)) { const v = value(p, put(p.b, G.N, o, c, r)) - base + pt.gold * 2.6; if (!top || v > top.v) top = { i, o, c, r, v }; } });
    return top;
  }
  function easyMove(p, cnt, only) { // rastgele birkaç yerden en iyisi
    let top = null; const base = value(p, p.b), opts = []; G.market.forEach((pt, i) => { if (only !== undefined && only !== i) return; for (const o of orients(pt.cells)) for (const s of spots(p.b, G.N, o)) opts.push([i, o, s]); });
    for (const [i, o, [c, r]] of shuf(opts).slice(0, cnt)) { const v = value(p, put(p.b, G.N, o, c, r)) - base + G.market[i].gold * 1.5; if (!top || v > top.v) top = { i, o, c, r, v }; }
    return top;
  }
  function bestGold(p, cnt) { let top = null; const pick = cnt ? new Set(shuf(p.b.map((v, i) => i).filter(i => !p.b[i])).slice(0, cnt)) : null; const a = ev(p.b, G.N), base = value(p, p.b); for (let i = 0; i < p.b.length; i++) if (!p.b[i] && (!pick || pick.has(i))) { const b = p.b.slice(); b[i] = GOLD; const e = ev(b, G.N), v = value(p, b) - base, d = e.L + e.D + e.B - a.L - a.D - a.B; if (!top || v > top.v) top = { i, v, d }; } return top; }

  // ---------- durum ----------
  const PAV = [{ e: "🦊", c: "#D8661E" }, { e: "🐰", c: "#C84A8A" }, { e: "🐻", c: "#8A5630" }, { e: "🐼", c: "#3F6080" }];
  const BEADS = { 8: [[[2, 2], [5, 4], [2, 6]], [[3, 3], [6, 1], [1, 6]], [[1, 1], [6, 3], [3, 6]], [[1, 4], [4, 2], [6, 6]], [[4, 1], [1, 3], [5, 5]]], 6: [[[1, 1], [4, 3]], [[2, 2], [4, 4]], [[1, 3], [4, 1]], [[2, 4], [3, 1]]] };
  let store = { wins: {}, wall: [], best: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  let cfg = store.cfg || { seats: [{ name: "Egemen", type: "kid" }, { name: "Enes", type: "h" }, { name: "Anne", type: "easy" }, { name: "Baba", type: "off" }], size: 8 };
  const isH = p => p.type === "h" || p.type === "kid";
  const pname = (s, i) => isH(s) ? ((s.name || "").trim() || "Oyuncu " + (i + 1)) : ["Tilki", "Tavşan", "Ayı", "Panda"][i] + " Robot";
  let G = null, phase = "idle", sel = null, drag = null, cpuT = 0, cpuM = null, clock = 0, parts = [], pops = [], flash = [], weave = null, banner = 0, finT = 0, hintId = -1, after = 0, wallPage = 0, stuck = false;
  function newGame(c) {
    const N = c.size, seats = c.seats.map((s, i) => ({ s, i })).filter(o => o.s.type !== "off"), bd = BEADS[N][rnd(BEADS[N].length)];
    G = { N, rounds: N === 6 ? 8 : 12, round: 0, k: 0, first: rnd(seats.length), market: [], cb: [], pid: 1, goals: [1, 6], over: false, did: false, P: [] };
    while (G.goals.includes(1) && G.goals.includes(6)) G.goals = shuf(GOALS.map((g, i) => i)).slice(0, 3); // benzer iki görev birlikte gelmesin
    for (const o of seats) { const b = new Array(N * N).fill(0); for (const [x, y] of bd) b[y * N + x] = BEAD; G.P.push({ av: o.i, name: pname(o.s, o.i), type: o.s.type, b, gold: 1, hints: 3, goals: [-1, -1, -1] }); }
    resetUI(); refill(); beginTurn();
  }
  function resetUI() { sel = drag = cpuM = weave = null; parts = []; pops = []; flash = []; hintId = -1; after = 0; }
  const cur = () => (G.first + G.round + G.k) % G.P.length, me = () => G.P[cur()];
  function refill() { while (G.market.length < G.P.length + 1) G.market.push(newPatch()); }
  function kidHint() { const p = me(); hintId = -1; if (p.type === "kid" && !G.did) { const m = easyMove(p, 24); if (m) hintId = G.market[m.i].id; } }
  function beginTurn() {
    sel = drag = null; banner = 1.3; stuck = false; save(); const p = me();
    if (!isH(p)) { hintId = -1; phase = "cpu"; cpuT = .9; cpuM = null; return; }
    phase = "play"; stuckCheck(); kidHint(); if (p.type === "kid") say("Sıra: " + p.name);
  }
  function stuckCheck() { stuck = !G.did && !G.market.some(pt => fitsAny(me(), pt)); }
  function endTurn() {
    G.k++;
    if (G.k >= G.P.length) { G.k = 0; G.round++; for (const pt of G.market) pt.gold++; if (G.round >= G.rounds) { finish(); return; } refill(); }
    beginTurn();
  }
  // parçayı dokur; altın ipse (pt yok) sıra bitmez
  function commit(p, o, c, r, pt) {
    const N = G.N, a = total(p), cs = cell(); p.b = put(p.b, N, o, c, r);
    if (pt) { G.market.splice(G.market.indexOf(pt), 1); if (pt.gold) { p.gold += pt.gold; pops.push({ x: 468, y: 130, s: "+" + pt.gold + " ✨ altın ip", t: -.3, c: "#FFE27A" }); } } else p.gold--;
    const e = ev(p.b, N); let goalHit = false;
    G.goals.forEach((g, j) => { if (p.goals[j] < 0 && GOALS[g].f(p.b, N, e) >= .9999) { p.goals[j] = G.round; goalHit = true; pops.push({ x: 468, y: 270, s: "Usta görevi: +" + goalPts(p, j), t: -.5, c: "#FFE27A", big: 1 }); burst(833, 367 + j * 31, 24); } });
    const b = total(p); weave = { cells: o.map(q => [c + q[0], r + q[1]]), t: 0 };
    if (b.T > a.T) pops.push({ x: B.x + (c + dim(o)[0] / 2) * cs, y: B.y + (r + .5) * cs, s: "+" + (b.T - a.T), t: 0, c: "#fff", big: 1 });
    for (let i = 0; i < N; i++) { if (e.rows[i] === N && a.e.rows[i] < N) flash.push({ row: i, t: 0 }); if (e.cols[i] === N && a.e.cols[i] < N) flash.push({ col: i, t: 0 }); }
    if (goalHit) sfx.goal(); else if (b.L > a.L) sfx.line(); else if (!pt) sfx.gold(); else sfx.weave();
  }
  function placeSel() {
    if (phase !== "play" || !sel || !fits(me().b, G.N, sel.o, sel.c, sel.r)) { sfx.bad(); return false; }
    const s = sel, pt = s.gold ? null : G.market.find(q => q.id === s.id); sel = drag = null; commit(me(), s.o, s.c, s.r, pt);
    if (pt) afterPatch();
    else if (G.did) { if (me().gold > 0 && me().b.includes(0)) { save(); kidGold(); } else doneLast(); }
    else { stuckCheck(); kidHint(); save(); }
    return true;
  }
  // son turda kalan altın ipler de konabilsin
  function afterPatch() { const p = me(); hintId = -1; if (G.round === G.rounds - 1 && p.gold > 0 && p.b.includes(0)) { G.did = true; save(); kidGold(); return; } phase = "wait"; after = .75; }
  function kidGold() { if (me().type === "kid") selectGold(); } // küçükler son turda altınlarını unutmasın
  function doneLast() { G.did = false; sel = null; phase = "wait"; after = .75; }
  function takeStuck() { me().gold++; stuck = false; sel = null; sfx.gold(); afterPatch(); }
  function mainBtn() { if (stuck && !sel) takeStuck(); else if (G.did && !sel) doneLast(); else placeSel(); }
  function select(i, spot) {
    const pt = G.market[i], p = me(), r = mk(i); if (!fitsAny(p, pt)) { sfx.bad(); pops.push({ x: r.x + r.w / 2, y: r.y + r.h / 2, s: "Sığmıyor", t: 0, c: "#fff" }); return false; }
    if (!spot && p.type === "kid") spot = easyMove(p, 16, i);
    if (spot) sel = { id: pt.id, o: spot.o, c: spot.c, r: spot.r };
    else { const o = orients(pt.cells).find(q => spots(p.b, G.N, q).length), [w, h] = dim(o); sel = { id: pt.id, o, c: 0, r: 0 }; snap((G.N - w) / 2, (G.N - h) / 2, 99); }
    sfx.pick(); return true;
  }
  function selectGold() { const p = me(); if (p.gold < 1 || !p.b.includes(0)) { sfx.bad(); return; } const m = bestGold(p); sel = { gold: 1, id: 0, o: [[0, 0, GOLD]], c: m.i % G.N, r: Math.floor(m.i / G.N) }; sfx.pick(); }
  function snap(c, r, max) { // en yakın geçerli yere otur
    const [w, h] = dim(sel.o); let bd = max, bs = null; for (const s of spots(me().b, G.N, sel.o)) { const d = Math.hypot(s[0] - c, s[1] - r); if (d < bd) { bd = d; bs = s; } }
    if (bs) { sel.c = bs[0]; sel.r = bs[1]; } else { sel.c = Math.max(0, Math.min(G.N - w, Math.round(c))); sel.r = Math.max(0, Math.min(G.N - h, Math.round(r))); }
  }
  function turnSel(f) { if (!sel || sel.gold) { sfx.bad(); return; } const a = dim(sel.o), cx = sel.c + a[0] / 2, cy = sel.r + a[1] / 2; sel.o = f ? flip(sel.o) : rot(sel.o); const b = dim(sel.o); snap(cx - b[0] / 2, cy - b[1] / 2, 1.3); sfx.turn(); }
  function hint() { if (G.did) { selectGold(); return; } const p = me(), kid = p.type === "kid", m = kid ? easyMove(p, 40) : bestMove(p); if (!m || (!kid && hintId < 0 && p.hints < 1)) { sfx.bad(); return; } if (!kid && hintId < 0) p.hints--; hintId = G.market[m.i].id; select(m.i, m); save(); }
  function finish() {
    G.over = true; phase = "final"; finT = 0; store.save = null; const T = G.P.map(p => total(p).T), mx = Math.max(...T);
    G.win = T.map((t, i) => t === mx ? i : -1).filter(i => i >= 0); G.rec = {};
    if (fast) return;
    if (G.win.length === 1 && isH(G.P[G.win[0]])) { const n = G.P[G.win[0]].name; store.wins[n] = (store.wins[n] || 0) + 1; }
    G.P.forEach((p, i) => { if (!isH(p)) return; store.wall.unshift({ n: p.name, s: T[i], N: G.N, b: p.b.join(""), d: new Date().toLocaleDateString("tr-TR"), w: G.win.includes(i) ? 1 : 0 }); const k = G.N + ":" + p.name; if (T[i] > (store.best[k] || 0)) { if (store.best[k]) G.rec[i] = 1; store.best[k] = T[i]; } });
    store.wall = store.wall.slice(0, 24); persist(); sfx.win(); say(G.win.length > 1 ? "Berabere!" : G.P[G.win[0]].name + " kazandı!");
  }
  function save() { if (!G || G.over || fast) return; store.save = JSON.parse(JSON.stringify(G)); persist(); }
  function load() { if (!store.save) return false; G = JSON.parse(JSON.stringify(store.save)); resetUI(); beginTurn(); return true; }
  function burst(x, y, n) { if (fast) return; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 50 + Math.random() * 190; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: 0, col: MOT[1 + k % 6].bg }); } }

  // ---------- düzen ----------
  const B = { x: 244, y: 74, s: 448 }, cell = () => B.s / G.N;
  const mk = i => ({ x: 716 + (i % 2) * 119, y: 60 + Math.floor(i / 2) * 97, w: 115, h: 92 });
  const BT = { rot: { x: 716, y: 450, w: 74, h: 44 }, flip: { x: 796, y: 450, w: 74, h: 44 }, hint: { x: 876, y: 450, w: 74, h: 44 }, gold: { x: 716, y: 500, w: 234, h: 40 }, ok: { x: 716, y: 546, w: 234, h: 46 } };
  const FB = { again: { x: 510, y: 536, w: 190, h: 50 }, menu: { x: 260, y: 536, w: 190, h: 50 } }, WB = { back: { x: 385, y: 540, w: 190, h: 46 }, prev: { x: 300, y: 540, w: 60, h: 46 }, next: { x: 600, y: 540, w: 60, h: 46 } };

  // ---------- giriş ----------
  const toC = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (phase === "wall") { const pages = Math.ceil(store.wall.length / 8); if (inR(x, y, WB.back)) { phase = "idle"; openSetup(); } else if (inR(x, y, WB.prev) && wallPage > 0) { wallPage--; sfx.pick(); } else if (inR(x, y, WB.next) && wallPage < pages - 1) { wallPage++; sfx.pick(); } return; }
    if (phase === "final") { if (finT < 1) return; if (finT < FIN) { finT = Math.max(finT, FIN - .61); return; } if (inR(x, y, FB.again)) newGame(cfg); else if (inR(x, y, FB.menu)) openSetup(); return; }
    if (phase !== "play" || drag) return;
    if (inR(x, y, BT.ok)) { mainBtn(); return; } if (inR(x, y, BT.rot)) { turnSel(0); return; } if (inR(x, y, BT.flip)) { turnSel(1); return; } if (inR(x, y, BT.hint)) { hint(); return; } if (inR(x, y, BT.gold)) { selectGold(); return; }
    if (!G.did) for (let i = 0; i < G.market.length; i++) if (inR(x, y, mk(i))) { if (select(i)) { const d = dim(sel.o); drag = { id: e.pointerId, x0: x, y0: y, gx: d[0] / 2, gy: d[1] / 2, up: e.pointerType === "touch" ? 60 : 0, mv: 0 }; } return; }
    if (sel && x > B.x - 14 && x < B.x + B.s + 14 && y > B.y - 14 && y < B.y + B.s + 14) {
      const s = cell(), c = (x - B.x) / s, r = (y - B.y) / s, on = sel.o.some(q => Math.floor(c) === sel.c + q[0] && Math.floor(r) === sel.r + q[1]);
      if (!on) { const d = dim(sel.o); snap(c - d[0] / 2, r - d[1] / 2, 1.3); sfx.pick(); }
      drag = { id: e.pointerId, x0: x, y0: y, gx: c - sel.c, gy: r - sel.r, up: 0, mv: 0, on };
    }
  });
  cv.addEventListener("pointermove", e => {
    if (!drag || drag.id !== e.pointerId || !sel) return; const [x, y] = toC(e), s = cell(); drag.mv = Math.max(drag.mv, Math.hypot(x - drag.x0, y - drag.y0)); if (drag.mv < 8) return;
    drag.x = x; drag.y = y - drag.up; const c = (drag.x - B.x) / s - drag.gx, r = (drag.y - B.y) / s - drag.gy, [w, h] = dim(sel.o); drag.out = c < -1.5 || r < -1.5 || c > G.N - w + 1.5 || r > G.N - h + 1.5; if (!drag.out) snap(c, r, .75);
  });
  cv.addEventListener("pointerup", e => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; if (!sel) return; if (d.mv < 8) { if (d.on && !sel.gold) turnSel(0); return; } if (!fits(me().b, G.N, sel.o, sel.c, sel.r)) snap(sel.c, sel.r, 1.6); sfx.pick(); });
  cv.addEventListener("pointercancel", () => { drag = null; });
  addEventListener("keydown", e => {
    if (e.target.tagName === "INPUT") return; if (e.key === "Escape") { $("help").hidden = true; return; }
    if (phase !== "play" || !$("setup").hidden || !$("help").hidden || e.target.tagName === "BUTTON") return;
    const n = +e.key; if (n >= 1 && n <= G.market.length && !G.did) { select(n - 1); return; }
    if (e.code === "KeyH") hint(); else if (e.code === "KeyG") selectGold(); else if (e.code === "KeyR" || e.code === "Space") { e.preventDefault(); turnSel(0); } else if (e.code === "KeyF") turnSel(1); else if (e.key === "Enter") mainBtn();
    else if (sel && e.key.startsWith("Arrow")) { e.preventDefault(); const [w, h] = dim(sel.o); sel.c = Math.max(0, Math.min(G.N - w, sel.c + (e.key === "ArrowRight") - (e.key === "ArrowLeft"))); sel.r = Math.max(0, Math.min(G.N - h, sel.r + (e.key === "ArrowDown") - (e.key === "ArrowUp"))); }
  });

  // ---------- güncelleme ----------
  function cpuStep() {
    const p = me();
    if (!cpuM) { const m = p.type === "hard" ? bestMove(p) : easyMove(p, 4); cpuM = { m }; if (m) { sel = { id: G.market[m.i].id, o: m.o, c: m.c, r: m.r }; cpuT = .75; sfx.pick(); return; } }
    const m = cpuM.m; sel = null; cpuM = null;
    if (m) commit(p, m.o, m.c, m.r, G.market[m.i]); else p.gold++;
    const last = G.round === G.rounds - 1;
    while (p.gold > 0 && p.b.includes(0)) { const g = bestGold(p, p.type === "hard" ? 0 : 3); if (!last && g.d < (p.type === "hard" ? 4 : 3)) break; commit(p, [[0, 0, GOLD]], g.i % G.N, Math.floor(g.i / G.N), null); }
    phase = "wait"; after = .95;
  }
  function update(dt) {
    clock += dt; parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; return p.t < 1.2; });
    if (!G || phase === "wall") return;
    if (phase === "final") { const a = finT; finT += dt; if (a < FIN - .6 && finT >= FIN - .6) for (const i of G.win) burst(colX(i), 170, 60); return; }
    if (!$("setup").hidden || !$("help").hidden) return;
    pops = pops.filter(p => (p.t += dt) < 1.4); flash = flash.filter(f => (f.t += dt) < 1); if (weave && (weave.t += dt) > .6) weave = null; if (banner > 0) banner -= dt;
    if (phase === "cpu") { if ((cpuT -= dt) <= 0) cpuStep(); } else if (phase === "wait" && (after -= dt) <= 0) endTurn();
  }

  // ---------- çizim ----------
  const F = (w, s) => w + " " + s + "px Fredoka,sans-serif";
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, f, c, al) { ctx.font = f; ctx.fillStyle = c; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; ctx.fillText(s, x, y); }
  function fitTxt(s, w, f) { ctx.font = f; while (ctx.measureText(s).width > w && s.length > 2) s = s.slice(0, -1); return s; }
  let bg = null;
  function drawBg() {
    if (!bg) {
      bg = document.createElement("canvas"); bg.width = W; bg.height = H; const g = bg.getContext("2d"), q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#EBD3AA"); q.addColorStop(1, "#CFA878"); g.fillStyle = q; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(120,70,30,.06)"; for (let y = 0; y < H; y += 30) for (let x = (y / 30 % 2) * 30; x < W; x += 60) { g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + 12, y); g.lineTo(x, y + 12); g.lineTo(x - 12, y); g.fill(); }
    }
    ctx.drawImage(bg, 0, 0);
  }
  function drawKilim(b, N, x, y, s, lit) { // dokunmuş kilim (saçaklı)
    const S = s * N;
    for (let i = 0; i < N * 3; i++) { ctx.strokeStyle = lit && lit.cols[Math.floor(i / 3)] === N ? "#F2B818" : "#F4E8D0"; ctx.lineWidth = Math.max(1, s * .07); const X = x + (i + .5) * s / 3; ctx.beginPath(); ctx.moveTo(X, y + S); ctx.lineTo(X, y + S + Math.min(9, s * .28)); ctx.moveTo(X, y); ctx.lineTo(X, y - Math.min(9, s * .28)); ctx.stroke(); }
    ctx.fillStyle = "#F3E7CE"; ctx.fillRect(x, y, S, S);
    if (s > 10) { ctx.strokeStyle = "rgba(150,110,60,.28)"; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < N * 4; i++) { const X = x + (i + .5) * s / 4; ctx.moveTo(X, y); ctx.lineTo(X, y + S); } ctx.stroke(); }
    for (let i = 0; i < N * N; i++) if (b[i]) ctx.drawImage(tile(b[i], Math.round(s)), x + (i % N) * s, y + Math.floor(i / N) * s, s + .4, s + .4);
  }
  function outline(o, x, y, s, col, lw) {
    const set = new Set(o.map(q => q[0] + "," + q[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.beginPath();
    for (const [c, r] of o) { const X = x + c * s, Y = y + r * s; if (!set.has(c + "," + (r - 1))) { ctx.moveTo(X, Y); ctx.lineTo(X + s, Y); } if (!set.has(c + "," + (r + 1))) { ctx.moveTo(X, Y + s); ctx.lineTo(X + s, Y + s); } if (!set.has(c - 1 + "," + r)) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + s); } if (!set.has(c + 1 + "," + r)) { ctx.moveTo(X + s, Y); ctx.lineTo(X + s, Y + s); } }
    ctx.stroke(); ctx.lineCap = "butt";
  }
  function drawPatch(o, x, y, s, col, lw) { for (const [c, r, k] of o) ctx.drawImage(tile(k, Math.round(s)), x + c * s, y + r * s, s + .3, s + .3); outline(o, x, y, s, col || "#3A2012", lw || 2); }
  function drawLoom(p, T) {
    const N = G.N, s = cell(), e = T.e;
    // ahşap tezgâh
    ctx.fillStyle = "rgba(60,30,10,.25)"; rr(224, 56, 490, 494, 14); ctx.fill(); ctx.fillStyle = "#5A3820"; ctx.fillRect(236, 60, 464, 476);
    ctx.fillStyle = "#8A5630"; rr(220, 50, 22, 494, 8); ctx.fill(); rr(694, 50, 18, 494, 8); ctx.fill(); ctx.fillStyle = "#A06A3C"; rr(214, 48, 504, 15, 7); ctx.fill(); rr(214, 533, 504, 14, 7); ctx.fill(); ctx.fillStyle = "rgba(255,230,190,.25)"; ctx.fillRect(222, 51, 488, 3); ctx.fillRect(222, 536, 488, 3);
    drawKilim(p.b, N, B.x, B.y, s, e);
    ctx.strokeStyle = "rgba(120,80,40,.3)"; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (!p.b[j * N + i]) ctx.rect(B.x + i * s + .5, B.y + j * s + .5, s - 1, s - 1); ctx.stroke();
    for (let i = 0; i < N; i++) if (e.rows[i] === N) for (const X of [231, 703]) { ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.arc(X, B.y + (i + .5) * s, 6, 0, 7); ctx.fill(); ctx.fillStyle = "#FFF4C0"; ctx.beginPath(); ctx.arc(X - 1.5, B.y + (i + .5) * s - 1.5, 2, 0, 7); ctx.fill(); }
    if (weave) weave.cells.forEach(([c, r], i) => { const t = Math.max(0, Math.min(1, (weave.t - i * .04) / .3)); if (t >= 1) return; ctx.fillStyle = "#F3E7CE"; ctx.fillRect(B.x + c * s, B.y + r * s, s, s * (1 - t)); ctx.fillStyle = "#fff"; ctx.fillRect(B.x + c * s, B.y + (r + 1 - t) * s - 2, s, 3); });
    for (const f of flash) { ctx.fillStyle = "rgba(255,240,160," + .75 * (1 - f.t) + ")"; if (f.row !== undefined) ctx.fillRect(B.x, B.y + f.row * s, B.s * Math.min(1, f.t * 3), s); else ctx.fillRect(B.x + f.col * s, B.y, s, B.s * Math.min(1, f.t * 3)); }
    if (sel && !(drag && drag.out)) { const ok = fits(p.b, N, sel.o, sel.c, sel.r), lift = phase === "cpu" ? 0 : 2 + Math.sin(clock * 5) * 1.5; ctx.globalAlpha = ok ? .95 : .6; drawPatch(sel.o, B.x + sel.c * s, B.y + sel.r * s - lift, s, ok ? "#1E9A3E" : "#D8201A", 5); ctx.globalAlpha = 1; }
  }
  function chip(x, w, a, v, d) { ctx.fillStyle = "rgba(255,250,236,.92)"; rr(x, 554, w, 38, 12); ctx.fill(); txt(a, x + 8, 574, F(600, 13), "#7A5A3A", "left"); txt(v, x + w - (d ? 36 : 10), 574, F(700, 17), "#8A2A1E", "right"); if (d) txt("+" + d, x + w - 7, 574, F(700, 14), "#1E8A3A", "right"); }
  function btn(r, s, col, on, f) { ctx.globalAlpha = on ? 1 : .45; ctx.fillStyle = "rgba(60,30,10,.35)"; rr(r.x, r.y + 3, r.w, r.h, 12); ctx.fill(); ctx.fillStyle = col; rr(r.x, r.y, r.w, r.h, 12); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.stroke(); txt(s, r.x + r.w / 2, r.y + r.h / 2 + 1, F(700, f || 17), "#fff"); ctx.globalAlpha = 1; }
  function drawPlay() {
    const p = me(), T = total(p), A = PAV[p.av], N = G.N, human = phase === "play"; let V = null;
    if (sel && fits(p.b, N, sel.o, sel.c, sel.r)) { const b = put(p.b, N, sel.o, sel.c, sel.r), e = ev(b, N); let h = 0; G.goals.forEach((g, j) => { if (p.goals[j] < 0 && GOALS[g].f(b, N, e) >= .9999) h += goalVal(j); }); V = { L: e.L - T.L, D: e.D - T.D, B: e.B - T.B, H: h }; }
    // üst şerit
    ctx.fillStyle = A.c; rr(220, 8, 492, 34, 14); ctx.fill(); txt(A.e, 242, 26, "22px sans-serif", "#000"); txt(fitTxt(p.name, 170, F(700, 18)), 262, 26, F(700, 18), "#fff", "left"); txt("Tur " + Math.min(G.rounds, G.round + 1) + "/" + G.rounds, 478, 26, F(600, 15), "#fff"); txt("✨ " + p.gold, 566, 26, F(700, 16), "#FFF4B0"); txt(T.T + " puan", 700, 26, F(700, 20), "#fff", "right");
    drawLoom(p, T);
    chip(214, 136, "Satır/sütun", T.L, V && V.L); chip(355, 114, "Desen", T.D, V && V.D); chip(474, 122, "Boncuk", T.B, V && V.B); chip(601, 111, "Görev", T.H, V && V.H);
    // diğer tezgâhlar
    for (let j = 1; j < G.P.length; j++) {
      const q = G.P[(cur() + j) % G.P.length], y = 8 + (j - 1) * 196, t = total(q), a = PAV[q.av];
      ctx.fillStyle = "rgba(255,250,236,.9)"; rr(10, y, 196, 188, 14); ctx.fill(); ctx.strokeStyle = a.c; ctx.lineWidth = 3; ctx.stroke();
      txt(a.e, 28, y + 19, "19px sans-serif", "#000"); txt(fitTxt(q.name, 110, F(700, 14)), 44, y + 19, F(700, 14), "#4A2C14", "left"); txt(t.T, 198, y + 19, F(700, 18), "#8A2A1E", "right");
      ctx.fillStyle = "#8A5630"; rr(16, y + 36, 142, 146, 6); ctx.fill(); drawKilim(q.b, N, 21, y + 43, 132 / N, t.e); txt("✨" + q.gold, 182, y + 58, F(700, 15), "#A87410");
      G.goals.forEach((g, k) => { const gp = goalPts(q, k); ctx.fillStyle = gp ? "#F2C230" : "#E4D4B4"; ctx.beginPath(); ctx.arc(182, y + 90 + k * 30, 12, 0, 7); ctx.fill(); txt(gp || GOALS[g].e, 182, y + 91 + k * 30, F(700, 13), gp ? "#6A3A08" : "#A89070"); });
    }
    // parçalar
    txt(G.did ? "Altın iplerini kullan" : human ? "Bir parça seç" : "Parçalar", 833, 30, F(700, 18), "#5A2E1E");
    G.market.forEach((pt, i) => {
      const r = mk(i), can = !human || (!G.did && fitsAny(p, pt)), on = sel && sel.id === pt.id, h = hintId === pt.id && human; ctx.globalAlpha = can ? 1 : .4;
      ctx.fillStyle = on ? "#FFF2C4" : "rgba(255,250,236,.95)"; rr(r.x, r.y, r.w, r.h, 14); ctx.fill(); ctx.strokeStyle = on ? "#1E9A3E" : h ? "rgba(242,130,10," + (.6 + .4 * Math.sin(clock * 6)) + ")" : "#C8A878"; ctx.lineWidth = on || h ? 5 : 2; ctx.stroke();
      const [w, hh] = dim(pt.cells), s = Math.min(24, 100 / w, 80 / hh); drawPatch(pt.cells, r.x + r.w / 2 - w * s / 2, r.y + r.h / 2 - hh * s / 2, s, "#3A2012", 1.5);
      if (pt.gold) { ctx.fillStyle = "#8A2A1E"; rr(r.x + r.w - 44, r.y + 4, 40, 20, 10); ctx.fill(); txt("+" + pt.gold + "✨", r.x + r.w - 24, r.y + 15, F(700, 12), "#FFE890"); } ctx.globalAlpha = 1;
    });
    // görevler
    G.goals.forEach((g, j) => {
      const y = 354 + j * 31, done = goalPts(p, j), f = GOALS[g].f(p.b, N, T.e); ctx.fillStyle = done ? "#F7DC84" : "rgba(255,250,236,.9)"; rr(716, y, 234, 27, 9); ctx.fill();
      if (!done && f > .05) { ctx.fillStyle = "rgba(47,125,86,.28)"; rr(716, y, Math.max(18, 234 * f), 27, 9); ctx.fill(); }
      txt(GOALS[g].e, 732, y + 14, F(700, 15), "#8A2A1E"); txt(gname(GOALS[g]), 748, y + 14.5, F(600, 13.5), "#4A2C14", "left"); txt(done ? "✓ " + done : "+" + goalVal(j), 942, y + 14.5, F(700, 14), done ? "#1E7A34" : "#8A2A1E", "right");
    });
    if (human) {
      btn(BT.rot, "↻ Çevir", "#3A6AA8", sel && !sel.gold, 15); btn(BT.flip, "⇋ Ayna", "#3A6AA8", sel && !sel.gold, 15); btn(BT.hint, p.type === "kid" ? "💡" : "💡 " + p.hints, "#B8782A", G.did || p.type === "kid" || p.hints > 0 || hintId >= 0, 18);
      btn(BT.gold, "✨ Altın ip koy (" + p.gold + ")", "#B0800E", p.gold > 0 && p.b.includes(0), 16);
      if (stuck && !sel) btn(BT.ok, "Hiçbiri sığmıyor: ✨ al", "#C85A3A", true, 17); else if (G.did && !sel) btn(BT.ok, "Kilimim bitti ✓", "#2F9A50", true, 19);
      else { const d = V ? V.L + V.D + V.B + V.H : 0; btn(BT.ok, "Doku ✓" + (d ? "   +" + d + " puan" : ""), "#2F9A50", !!V, 20); }
    } else if (phase === "cpu") txt(p.name + " düşünüyor…", 833, 520, F(600, 16), "#5A2E1E");
    if (sel && drag && drag.out) { const d = 34; ctx.globalAlpha = .9; drawPatch(sel.o, drag.x - drag.gx * d, drag.y - drag.gy * d, d); ctx.globalAlpha = 1; }
    for (const q of pops) if (q.t > 0) { ctx.globalAlpha = Math.min(1, (1.4 - q.t) * 2); ctx.font = F(700, q.big ? 34 : 22); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.strokeStyle = "#5A2010"; const y = q.y - q.t * 34; ctx.strokeText(q.s, q.x, y); ctx.fillStyle = q.c; ctx.fillText(q.s, q.x, y); ctx.globalAlpha = 1; }
    if (banner > 0 && human && G.P.filter(isH).length > 1) { ctx.globalAlpha = Math.min(1, banner * 2); ctx.fillStyle = A.c; rr(328, 250, 280, 70, 22); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); txt(A.e, 366, 287, "34px sans-serif", "#000"); txt("Sıra: " + fitTxt(p.name, 130, F(700, 24)), 394, 286, F(700, 24), "#fff", "left"); ctx.globalAlpha = 1; }
  }
  const colX = i => 480 + (i - (G.P.length - 1) / 2) * 232, FIN = 4.4;
  function drawFinal() {
    const end = finT > FIN - .6; txt(end ? (G.win.length > 1 ? "Berabere!" : "🏆 " + G.P[G.win[0]].name + " kazandı!") : "Kilimler asılıyor…", 480, 34, F(700, 30), "#7A2418");
    ctx.fillStyle = "#7A4A28"; rr(20, 62, 920, 10, 5); ctx.fill();
    G.P.forEach((p, i) => {
      const u = finT * 1.6 - i * .25; if (u < 0) return; const T = total(p), x = colX(i), dy = -300 * Math.max(0, 1 - u) ** 2, s = 208 / G.N;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 62, W, H); ctx.clip(); ctx.translate(x, 72 + dy); ctx.rotate(Math.sin(finT * 2 + i) * .012); ctx.strokeStyle = "#5A3820"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-80, -6); ctx.lineTo(-80, 20); ctx.moveTo(80, -6); ctx.lineTo(80, 20); ctx.stroke();
      if (end && G.win.includes(i)) { ctx.fillStyle = "rgba(255,220,90,.85)"; rr(-115, 10, 230, 230, 10); ctx.fill(); } drawKilim(p.b, G.N, -104, 20, s, T.e); ctx.restore();
      ctx.fillStyle = "rgba(255,250,236,.93)"; rr(x - 108, 324, 216, 200, 14); ctx.fill(); ctx.strokeStyle = PAV[p.av].c; ctx.lineWidth = 3; ctx.stroke(); txt(PAV[p.av].e, x - 88, 346, "20px sans-serif", "#000"); txt(fitTxt(p.name, 150, F(700, 17)), x - 72, 346, F(700, 17), "#4A2C14", "left");
      let sum = 0; [["Satır ve sütun", T.L], ["Desenler", T.D], ["Nazar boncukları", T.B], ["Usta görevleri", T.H]].forEach(([n, v], k) => { const t = Math.max(0, Math.min(1, (finT - 1.2 - k * .6) / .5)); sum += Math.round(v * t); txt(n, x - 96, 376 + k * 25, F(500, 14), "#7A5A3A", "left"); if (t > 0) txt(Math.round(v * t), x + 96, 376 + k * 25, F(700, 16), "#4A2C14", "right"); });
      txt(sum + " puan", x, 483, F(700, 26), "#8A2A1E"); if (G.rec && G.rec[i] && end) txt("Yeni rekor!", x, 509, F(700, 14), "#1E8A3A");
    });
    if (finT >= FIN) { btn(FB.menu, "Oyuncular", "#3A6AA8", true); btn(FB.again, "Yeni kilim ▶", "#2F9A50", true); }
  }
  function drawWall() {
    txt("Kilim Duvarı", 480, 34, F(700, 30), "#7A2418"); const L = store.wall.slice(wallPage * 8, wallPage * 8 + 8);
    if (!L.length) txt("Henüz kilim yok. İlk kilimini doku, buraya asılsın!", 480, 280, F(600, 20), "#6A4A2A");
    L.forEach((k, i) => { const x = 135 + (i % 4) * 230, y = 74 + Math.floor(i / 4) * 234; ctx.fillStyle = "#7A4A28"; rr(x - 90, y - 12, 180, 7, 3); ctx.fill(); drawKilim([...k.b].map(Number), k.N, x - 80, y + 4, 160 / k.N, null); txt((k.w ? "🏆 " : "") + fitTxt(k.n, 90, F(700, 15)) + " · " + k.s + " puan", x, y + 186, F(700, 15), "#4A2C14"); txt(k.d, x, y + 205, F(500, 12), "#7A5A3A"); });
    btn(WB.back, "← Geri", "#3A6AA8", true); const pg = Math.ceil(store.wall.length / 8); if (pg > 1) { btn(WB.prev, "◀", "#B8782A", wallPage > 0); btn(WB.next, "▶", "#B8782A", wallPage < pg - 1); }
  }
  function render() {
    drawBg(); if (phase === "wall") drawWall(); else if (G && phase !== "idle") { if (phase === "final") drawFinal(); else drawPlay(); }
    for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.2); ctx.fillStyle = p.col; ctx.fillRect(p.x - 4, p.y - 4, 8, 8); } ctx.globalAlpha = 1;
  }

  // ---------- menüler ----------
  const TYPES = [["h", "🙂 İnsan"], ["kid", "🐣 Küçük"], ["easy", "🤖 Kolay"], ["hard", "🤖 Usta"], ["off", "Yok"]];
  function saveCfg() { store.cfg = cfg; persist(); }
  function buildSetup() {
    const box = $("seats"); box.innerHTML = "";
    cfg.seats.forEach((s, i) => {
      const d = document.createElement("div"); d.className = "seat";
      d.innerHTML = '<div class="sw" style="background:' + PAV[i].c + '">' + PAV[i].e + '</div><input maxlength="12" aria-label="Oyuncu ' + (i + 1) + ' adı"><div class="seg">' + TYPES.map(([v, l]) => '<button type="button" data-v="' + v + '">' + l + "</button>").join("") + "</div>";
      const inp = d.querySelector("input"), bs = d.querySelectorAll(".seg button");
      const sync = () => { inp.disabled = !isH(s); inp.value = isH(s) ? s.name : s.type === "off" ? "—" : pname(s, i); d.classList.toggle("off", s.type === "off"); bs.forEach(b => b.classList.toggle("on", b.dataset.v === s.type)); };
      inp.oninput = () => { s.name = inp.value; saveCfg(); }; bs.forEach(b => b.onclick = () => { s.type = b.dataset.v; sync(); saveCfg(); audio(); sfx.pick(); }); sync(); box.appendChild(d);
    });
    const bs = document.querySelectorAll("#setup .opts button"), sync = () => bs.forEach(b => b.classList.toggle("on", String(cfg.size) === b.dataset.v)); bs.forEach(b => b.onclick = () => { cfg.size = +b.dataset.v; sync(); saveCfg(); audio(); sfx.pick(); }); sync();
    $("contBtn").hidden = !store.save; const w = Object.entries(store.wins).sort((a, b) => b[1] - a[1]).slice(0, 5); $("wins").textContent = w.length ? "🏆 Galibiyetler: " + w.map(([n, c]) => n + " " + c).join(" · ") : "";
  }
  function openSetup() { buildSetup(); $("help").hidden = true; $("setup").hidden = false; }
  $("startBtn").onclick = () => { audio(); if (cfg.seats.filter(s => s.type !== "off").length < 2) { $("wins").textContent = "⚠ En az 2 oyuncu seçmelisin."; return; } $("setup").hidden = true; saveCfg(); newGame(cfg); $("startBtn").blur(); if (!store.seenHelp) { store.seenHelp = 1; persist(); $("help").hidden = false; } };
  $("contBtn").onclick = () => { audio(); $("setup").hidden = true; if (!load()) openSetup(); };
  $("wallBtn").onclick = () => { audio(); $("setup").hidden = true; wallPage = 0; phase = "wall"; };
  $("menuBtn").onclick = () => { audio(); openSetup(); }; $("helpBtn").onclick = () => { audio(); $("help").hidden = false; }; $("helpOk").onclick = () => { $("help").hidden = true; };

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now(); function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); } requestAnimationFrame(loop);
  openSetup();

  window.__kl = {
    get G() { return G; }, get phase() { return phase; }, get sel() { return sel; }, get stuck() { return stuck; }, store: () => store, me, cur, ev, total, fits, newGame, update, render, hint, placeSel, selectGold, bestMove, mainBtn, mk, BT, B,
    run(s) { for (let t = 0; t < s; t += 1 / 30) update(1 / 30); },
    sim(types, size) { fast = true; $("setup").hidden = true; $("help").hidden = true; newGame({ seats: types.map((t, i) => ({ name: "P" + i, type: t })), size }); let g = 0; while (!G.over && g++ < 9000) update(1); fast = false; return G.P.map(p => { const T = total(p); return { T: T.T, L: T.L, D: T.D, B: T.B, H: T.H, empty: p.b.filter(v => !v).length, gold: p.gold }; }); }
  };
})();
