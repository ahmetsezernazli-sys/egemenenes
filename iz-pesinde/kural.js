/* İz Peşinde · haritalar, kurallar, olasılık takibi, yapay zekâ (window.Iz) */
(() => {
  "use strict";

  // ---------- haritalar ----------
  // o sokak, T hazine, D dedektif başlangıcı, H tünel (sırayla çift), M durak; - | \ / sokaklar
  const RAW = [
    { id: "kasaba", n: "Çınarlı Kasabası", tr: "Tramvay", seed: 11, a: [
      "T-o-o-H o-M-o-T",
      "|  \\|  \\|   |\\|",
      "o-M o-o-D-o-T o",
      "| |/|   |/  | |",
      "H-o-T-o-o-H o-o",
      "|   |\\  |  \\|  ",
      "o-D-o T-o-o-M-o",
      "|\\  |   |\\  |\\|",
      "T o-M-o-o T-D o",
      "| |    \\|   | |",
      "o-o-T-o-D-o-H-o"], lm: ["firin", "saat", "muze", "oyuncak", "kitap", "cicek", "muzik", "pasta"] },
    { id: "liman", n: "Martı Limanı", tr: "Vapur", seed: 23, a: [
      "o-T-o-o-H-o-T-o",
      "|   |\\  |   | |",
      "M-o-o D-o-T-o-H",
      "  |\\|   |  \\|  ",
      "T-o o-o-M-o-D-o",
      "|   |/  |   |\\|",
      "o-D-o o-o-H-o T",
      "|\\  | |   | |  ",
      "H o-o-M-o-T-o-M",
      "    |   |   |  ",
      "    T-o-D-o-T  "], lm: ["muze", "kumbara", "dondurma", "harita", "balik", "kitap", "fener", "gemi"] },
    { id: "kar", n: "Karlıtepe", tr: "Teleferik", seed: 37, a: [
      "T-o-M-o-o-T-o-H",
      "|  \\|   |   |\\|",
      "o-D-o-T-o-o-D o",
      "| |  \\     \\| |",
      "H-o-T o     o-T",
      "|   |  \\    |/|",
      "o-M-o-o-o-T-o-M",
      "|\\  |/  |   |  ",
      "T o-o-H-o-D-o-o",
      "| |   |   |\\  |",
      "o-o-D-o-T-o-M-H"], lm: ["teleskop", "kure", "firin", "kupa", "muzik", "saat", "oyuncak", "pasta"] },
    { id: "sehir", n: "Işıklı Şehir", tr: "Metro", seed: 53, a: [
      "M-o-T-o-H-o-o-T",
      "|\\  |  /|   | |",
      "o o-D-o o-T-o-o",
      "| |  \\| |  \\|  ",
      "T-o-H o-M-o-D-o",
      "|  \\| |  \\  |\\|",
      "o-D-o-T o-o-H T",
      "|   |\\  | |   |",
      "H-o-o o-D-T-o-M",
      "| | |   |  \\| |",
      "T-M-o-o-o-o-o-o"], lm: ["film", "tac", "muze", "kumbara", "teleskop", "kupa", "muzik", "dondurma"] },
  ];
  const rnd = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const X0 = 48, Y0 = 100, DX = 92.5, DY = 89.5;

  const MAPS = RAW.map(R => {
    const r = rnd(R.seed), N = [], at = {}, E = [];
    R.a.forEach((s, j) => { if (j % 2 === 0) for (let i = 0; i < 15; i += 2) { const c = s[i]; if (!c || c === " ") continue; at[i + "," + j] = N.length; N.push({ k: c, x: X0 + i / 2 * DX + (r() - .5) * 26, y: Y0 + j / 2 * DY + (r() - .5) * 24 }); } });
    const add = (a, b, w) => { if (a === undefined || b === undefined) throw Error(R.id + " boş sokak " + w); E.push([a, b]); };
    R.a.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = s[i], g = (x, y) => at[x + "," + y], w = i + "," + j; if (c === "-") add(g(i - 1, j), g(i + 1, j), w); else if (c === "|") add(g(i, j - 1), g(i, j + 1), w); else if (c === "\\") add(g(i - 1, j - 1), g(i + 1, j + 1), w); else if (c === "/") add(g(i + 1, j - 1), g(i - 1, j + 1), w); } });
    const n = N.length, adj = N.map(() => []), tun = N.map(() => []), tram = N.map(() => []), L = k => N.map((_, i) => i).filter(i => N[i].k === k);
    for (const [a, b] of E) { adj[a].push(b); adj[b].push(a); }
    const Hs = L("H"), Ms = L("M"), T = L("T"), D = L("D"), cx = 372, cy = 318;
    const tp = [[Hs[0], Hs[3]], [Hs[1], Hs[2]]]; for (const [a, b] of tp) { tun[a].push(b); tun[b].push(a); }
    Ms.sort((a, b) => Math.atan2(N[a].y - cy, N[a].x - cx) - Math.atan2(N[b].y - cy, N[b].x - cx));
    const tl = Ms.map((m, i) => [m, Ms[(i + 1) % Ms.length]]); for (const [a, b] of tl) { tram[a].push(b); tram[b].push(a); }
    const dist = g => N.map((_, s) => { const d = Array(n).fill(99), q = [s]; d[s] = 0; for (const v of q) for (const u of g(v)) if (d[u] === 99) { d[u] = d[v] + 1; q.push(u); } return d; });
    return { ...R, nm: R.n, N, E, n, adj, tun, tram, tp, tl, H: Hs, M: Ms, T, D, ds: dist(v => adj[v]), dt: dist(v => adj[v].concat(tun[v])), dd: dist(v => adj[v].concat(tram[v])) };
  });

  // ---------- kişiler ----------
  const DET = {
    kopek: { n: "Karabaş", cd: 4, p: "Koku", d: "Hırsızın kaç sokak uzakta olduğunu koklar." },
    baykus: { n: "Bilge", cd: 4, p: "Gökten bak", d: "Haritada bir yer seç: orayı ve komşu köşeleri görür.", pick: 1 },
    tavsan: { n: "Zıpzıp", cd: 4, p: "Depar", d: "Bu tur 1 yerine 3 adım koşar." },
    kunduz: { n: "Kemal", cd: 4, p: "Barikat", d: "Yakındaki bir köşeyi kapatır: hırsız 2 tur oraya giremez.", pick: 1 },
    kedi: { n: "Duman", cd: 4, p: "El feneri", d: "2 adım çevresindeki bütün izleri bir anda görür." },
    fare: { n: "Fitil", cd: 2, p: "Tünel", d: "Haritadaki herhangi bir tünel ağzına geçer.", pick: 1 },
  };
  const THIEF = {
    rakun: { n: "Rakun Rıfkı", run: 0, rl: 2, fog: 0, d: "Çetenin acemisi. Numarası yok ama tünelleri iyi bilir." },
    tilki: { n: "Tilki Tarçın", run: 2, rl: 2, fog: 0, d: "Çok hızlı: iki kez, bir turda 2 köşe koşar." },
    gelincik: { n: "Gelincik Gölge", run: 0, rl: 2, fog: 3, d: "Sis topu atar: üç kez hiç iz bırakmadan yürür." },
    porsuk: { n: "Porsuk Poyraz", run: 0, rl: 2, fog: 1, dig: 1, d: "Tünel ustası: bütün tünel ağızları ona birbirine bağlı." },
    saksagan: { n: "Saksağan Şıngır", run: 2, rl: 3, fog: 0, d: "Kanatlı: iki kez, bir turda 3 köşe öteye uçar." },
    vizon: { n: "Kontes Vizon", run: 2, rl: 2, fog: 2, dig: 1, d: "Çetenin başı. Koşar, sis atar, her tüneli kullanır." },
  };

  // ---------- oyun ----------
  function create(o) {
    const m = MAPS[o.map], R = rnd(o.seed || 1), th = THIEF[o.thief], dets = o.dets.map((id, i) => ({ id, v: m.D[i], cd: 0, used: false, run: false }));
    let best; const f = t => Math.min(...dets.map(d => m.dd[d.v][t])), mx = Math.max(...m.T.map(f)); best = m.T.filter(t => f(t) >= Math.min(mx, 3));
    const s = o.start !== undefined ? o.start : best[R() * best.length | 0];
    const g = { mi: o.map, seed: o.seed, rc: 0, thief: o.thief, K: o.K || 4, max: o.max || 14, skill: o.skill ?? 1, st: 1, head: o.head || [3, 4, 4, 3][o.map], r: 0, pos: s, run: th.run, fog: th.fog, dets, loot: m.T.filter(t => t !== s), stolen: [s],
      path: [{ v: s }], // gerçek yol
      H: [{ len: 1, fog: 0, det: [], blk: [], only: [s], ex: [] }], // herkesin bildiği, tur tur
      blocks: [], marks: {}, over: null };
    Object.defineProperty(g, "m", { value: m, enumerable: false });
    return g;
  }
  const load = j => { Object.defineProperty(j, "m", { value: MAPS[j.mi], enumerable: false }); return j; };
  const R = g => { g.rc++; return rnd((g.seed || 1) * 7919 + g.rc * 104729)(); };

  const nbT = (g, v) => { const m = g.m; return THIEF[g.thief].dig && m.N[v].k === "H" ? m.adj[v].concat(m.H.filter(h => h !== v)) : m.adj[v].concat(m.tun[v]); };
  // hırsızın v'den len adımda gidebildiği yerler (dedektif ve barikat engeller; yerinde durabilir)
  function reachT(g, v, len, det, blk) {
    const seen = new Set([v]); let fr = [v];
    for (let k = 0; k < len; k++) { const nx = []; for (const a of fr) for (const b of (len > 1 ? g.m.adj[a] : nbT(g, a))) if (!seen.has(b) && !det.includes(b) && !blk.includes(b)) { seen.add(b); nx.push(b); } fr = nx; }
    return [...seen];
  }
  const blkNow = g => g.blocks.filter(b => b.t > 0).map(b => b.v);
  function thiefOpts(g) {
    const det = g.dets.map(d => d.v), blk = blkNow(g), out = [], L = THIEF[g.thief].rl, one = reachT(g, g.pos, 1, det, blk);
    for (const v of one) { out.push({ v, t: "" }); if (g.fog > 0 && !g.loot.includes(v)) out.push({ v, t: "fog" }); }
    if (g.run > 0) for (const v of reachT(g, g.pos, L, det, blk)) if (!one.includes(v)) out.push({ v, t: "run" });
    return g.head > 0 ? out.filter(o => !g.loot.includes(o.v)) : out;
  }
  function thiefMove(g, op) {
    const ev = [], det = g.dets.map(d => d.v), blk = blkNow(g); g.r++; if (g.head > 0) g.head--;
    if (op.t === "run") g.run--; if (op.t === "fog") g.fog--;
    const h = { len: op.t === "run" ? THIEF[g.thief].rl : 1, fog: op.t === "fog" ? 1 : 0, det, blk, only: null, ex: det.concat(g.loot) };
    g.pos = op.v; g.path.push({ v: op.v, t: op.t }); g.H.push(h);
    if (op.t) ev.push({ e: op.t });
    if (g.loot.includes(op.v)) { g.loot = g.loot.filter(x => x !== op.v); g.stolen.push(op.v); h.only = [op.v]; ev.push({ e: "steal", v: op.v }); if (g.stolen.length >= g.K) g.over = { win: false, why: "loot" }; }
    g.blocks.forEach(b => b.t--); g.blocks = g.blocks.filter(b => b.t > 0);
    g.dets.forEach(d => { if (d.cd > 0) d.cd--; d.used = false; d.run = false; });
    return ev;
  }
  // dedektif: u'ya giden en kısa yollardan şüpheli köşeleri en çok tarayan
  function reachD(g, i, steps) {
    const d = g.dets[i], m = g.m, B = belief(g), occ = g.dets.filter((_, j) => j !== i).map(x => x.v), n = steps || (d.run ? g.st + 2 : g.st), P = { [d.v]: { p: [d.v], w: 0 } }; let fr = [d.v];
    for (let k = 0; k < n; k++) { const nx = {}; for (const a of fr) for (const b of m.adj[a].concat(m.tram[a])) { if (P[b]) continue; const w = P[a].w + (B[b] || 0); if (!nx[b] || w > nx[b].w) nx[b] = { p: P[a].p.concat(b), w }; } Object.assign(P, nx); fr = Object.keys(nx).map(Number); }
    for (const o of occ) delete P[o]; return P;
  }
  const last = g => g.H.length - 1;
  function trace(g, v) { // v'den en son ne zaman geçti (sisli turlar görünmez)
    for (let r = g.path.length - 1; r >= 0; r--) if (g.path[r].v === v && g.path[r].t !== "fog") return r; return -1;
  }
  function learn(g, v) { const t = trace(g, v); for (let r = 0; r < g.H.length; r++) if (!g.H[r].fog && r > t) g.H[r].ex.push(v); if (t >= 0) g.H[t].only = [v]; g.marks[v] = { t, r: g.r }; return t; }
  function caught(g, i) { g.over = { win: true, why: "catch", by: i }; g.H[last(g)].only = [g.pos]; }
  function detMove(g, i, v, steps) {
    const P = reachD(g, i, steps)[v]; if (!P) return null; const d = g.dets[i], out = { path: P.p, hit: false, t: -1 };
    for (let k = 0; k < P.p.length; k++) { d.v = P.p[k]; if (P.p[k] === g.pos) { out.hit = true; out.path = P.p.slice(0, k + 1); caught(g, i); return out; } g.H[last(g)].ex.push(P.p[k]); }
    out.t = learn(g, v); return out;
  }
  function canPick(g, i) { // güç için seçilebilecek yerler
    const d = g.dets[i], m = g.m; if (d.id === "baykus") return m.N.map((_, k) => k); if (d.id === "kunduz") return m.N.map((_, k) => k).filter(k => m.ds[d.v][k] <= 3 && k !== d.v && !g.dets.some(x => x.v === k) && !g.blocks.some(b => b.v === k)); if (d.id === "fare") return m.H.filter(h => h !== d.v && !g.dets.some(x => x.v === h)); return [];
  }
  function power(g, i, a) {
    const d = g.dets[i], m = g.m, h = g.H[last(g)]; if (d.cd > 0 || d.used) return null; if (DET[d.id].pick && !canPick(g, i).includes(a)) return null; d.cd = DET[d.id].cd + 1; d.used = true;
    const lim = f => { for (let v = 0; v < m.n; v++) if (!f(v)) h.ex.push(v); };
    if (d.id === "kopek") { const k = m.ds[d.v][g.pos]; lim(v => m.ds[d.v][v] === k); return { k }; }
    if (d.id === "baykus") { const ar = [a, ...m.adj[a]], see = ar.includes(g.pos); if (see) h.only = [g.pos]; else h.ex.push(...ar); return { see, ar }; }
    if (d.id === "tavsan") { d.run = true; return {}; }
    if (d.id === "kunduz") { g.blocks.push({ v: a, t: 2 }); return { v: a }; }
    if (d.id === "kedi") { const ar = m.N.map((_, v) => v).filter(v => m.ds[d.v][v] <= 2), res = []; if (ar.includes(g.pos)) { const fg = g.path[g.path.length - 1].t === "fog"; if (!fg) h.only = [g.pos]; } for (const v of ar) { if (v === g.pos && g.path[g.path.length - 1].t !== "fog") { g.marks[v] = { t: g.r, r: g.r }; res.push([v, g.r]); } else res.push([v, learn(g, v)]); } return { ar, res, see: h.only && h.only[0] === g.pos }; }
    if (d.id === "fare") { d.v = a; if (a === g.pos) { caught(g, i); return { v: a, hit: true }; } h.ex.push(a); return { v: a, t: learn(g, a) }; }
  }
  // ---------- olası yerler: ileri-geri süzme, {köşe: olasılık} ----------
  function belief(g, all) {
    const n = g.m.n, Rn = g.H.length, ok = g.H.map(h => { const a = new Uint8Array(n); if (h.only) h.only.forEach(v => a[v] = 1); else { a.fill(1); h.ex.forEach(v => a[v] = 0); } return a; }), nb = [];
    const F = [new Float64Array(n)]; g.H[0].only.forEach(v => F[0][v] = 1);
    // kısayol: bilinen son konumdan başla
    let s = 0; if (!all) for (let r = Rn - 1; r > 0; r--) if (g.H[r].only) { s = r; break; } F[s] = new Float64Array(n); g.H[s].only.forEach(v => F[s][v] = 1);
    for (let r = s + 1; r < Rn; r++) { const h = g.H[r], f = new Float64Array(n); let sum = 0; for (let v = 0; v < n; v++) if (F[r - 1][v] > 0) { const q = reachT(g, v, h.len, h.det, h.blk); for (const u of q) if (ok[r][u]) { const w = F[r - 1][v] * (u === v ? .35 : 1) / q.length; f[u] += w; sum += w; } } if (sum > 0) for (let v = 0; v < n; v++) f[v] /= sum; F[r] = f; }
    const o = {}, L = F[Rn - 1]; for (let v = 0; v < n; v++) if (L[v] > 0) o[v] = L[v]; return o;
  }
  const spread = (g, B, len, det, blk, skip) => { const o = {}; for (const v in B) { const q = reachT(g, +v, len, det, blk); for (const u of q) if (!skip || !skip.includes(u)) o[u] = (o[u] || 0) + B[v] / q.length; } let s = 0; for (const u in o) s += o[u]; if (s) for (const u in o) o[u] /= s; return o; };

  // ---------- hırsız yapay zekâsı ----------
  function thiefAI(g, skl, only) {
    const m = g.m, det = g.dets.map(d => d.v), blk = blkNow(g), B = belief(g), L = THIEF[g.thief].rl, left = g.max - g.r, need = g.K - g.stolen.length, sk = skl ?? g.skill;
    const N1 = spread(g, B, 1, det, blk, g.loot), N2 = spread(g, B, L, det, blk, g.loot), near = v => g.dets.map(d => m.dd[d.v][v] - (d.id === "tavsan" && d.cd <= 1 ? 2 : 0));
    let best = null, bs = -1e9;
    for (const o of only ? [only] : thiefOpts(g)) {
      const steal = g.loot.includes(o.v), p = steal ? 1 : (o.t === "run" ? N2 : N1)[o.v] || .05, ds = near(o.v), hit = ds.filter(x => x <= g.st).length, adjd = ds.filter(x => x <= 1).length;
      let risk = hit ? Math.min(1, p * (.6 + .5 * hit) + .04 * hit + .05 * adjd) : 0; if (!hit && Math.min(...ds) <= g.st + 1) risk += p * .16;
      const rest = g.loot.filter(x => x !== o.v); let goal = 99; for (const t of rest) { const gd = Math.min(...g.dets.map(d => m.dd[d.v][t])); goal = Math.min(goal, m.dt[o.v][t] + (gd <= 2 ? 2.2 - gd * .5 : 0)); }
      let s = -risk * (sk === 0 ? 3.2 : sk === 1 ? 7 : 9) - goal * (left < need * 3 + 2 ? 1.1 : .62) + (steal ? (need === 1 ? 50 : 4.2) : 0);
      s += Math.min(3, reachT(g, o.v, 1, det, blk).length) * .18; if (o.v === g.pos) s -= .7; if (g.path.length > 1 && g.path[g.path.length - 2].v === o.v) s -= .35;
      if (o.t === "run") s -= 1.1; if (o.t === "fog") s += Object.keys(B).length < 7 ? .35 : -.6; s += (R(g) - .5) * (sk === 0 ? 2.6 : sk === 1 ? .9 : .4);
      if (s > bs) { bs = s; best = o; }
    }
    return only ? bs : best;
  }
  // ---------- dedektif yapay zekâsı (robotlar ve ipucu) ----------
  function evalPos(g, i, v, C, Nx, B) {
    const m = g.m; let s = C * 9, near = 0; const oth = g.dets.filter((_, j) => j !== i);
    for (const u in Nx) { let d = m.dd[v][u], o = 9; for (const x of oth) o = Math.min(o, m.dd[x.v][u]); near += Nx[u] * (Math.min(d, o, 6) * 1.1 + Math.min(d, 7) * .42); }
    s -= near; for (const t of g.loot) if (m.dd[v][t] <= 1) { let q = 0; for (const u in B) if (m.dt[u][t] <= 3) q += B[u]; s += q * .3; }
    for (const x of oth) if (m.ds[x.v][v] <= 1) s -= .25; return s;
  }
  function detAI(g, i, noise) { // {v} gidilecek yer
    const B = belief(g), P = reachD(g, i), det = g.dets.filter((_, j) => j !== i).map(d => d.v), Nx = spread(g, B, 1, det, blkNow(g)); let best = null, bs = -1e9;
    for (const k in P) { const s = evalPos(g, i, +k, P[k].w + (+k === g.dets[i].v ? 0 : 0), Nx, B) + (noise ? (Math.random() - .5) * noise : 0); if (s > bs) { bs = s; best = +k; } }
    return { v: best, s: bs };
  }
  function powerAI(g, i) { // null ya da {a}
    const d = g.dets[i], m = g.m; if (d.cd > 0 || d.used) return null; const B = belief(g), ks = Object.keys(B).map(Number), n = ks.length;
    if (d.id === "kopek") return n >= 4 ? {} : null;
    if (d.id === "baykus") { if (n < 4) return null; let b = null, bs = 0; for (let v = 0; v < m.n; v++) { let w = B[v] || 0; for (const u of m.adj[v]) w += B[u] || 0; const q = w * (1 - w) + w * .15; if (q > bs) { bs = q; b = v; } } return b === null ? null : { a: b }; }
    if (d.id === "tavsan") { const w4 = reachD(g, i, g.st + 2), w2 = reachD(g, i, g.st), f = P => Math.max(0, ...Object.values(P).map(x => x.w)); return f(w4) > f(w2) + .12 || Math.min(...ks.map(k => m.dd[d.v][k])) > 3 ? {} : null; }
    if (d.id === "kunduz") { if (n > 9) return null; const Nx = spread(g, B, 1, g.dets.map(x => x.v), blkNow(g)), c = canPick(g, i); let b = null, bs = .1; for (const v of c) { const w = (Nx[v] || 0) * (1 - (B[v] || 0)) * (m.adj[v].length) / 3 + (g.loot.includes(v) ? (Nx[v] || 0) * .8 : 0); if (w > bs) { bs = w; b = v; } } return b === null ? null : { a: b }; }
    if (d.id === "kedi") { let w = 0; for (const k of ks) if (m.ds[d.v][k] <= 2) w += B[k]; return n >= 4 && w > .18 ? {} : null; }
    if (d.id === "fare") { const Nx = spread(g, B, 1, [], []), cur = evalPos(g, i, d.v, 0, Nx, B); let b = null, bs = cur + 1.2; for (const v of canPick(g, i)) { const s = evalPos(g, i, v, B[v] || 0, Nx, B); if (s > bs) { bs = s; b = v; } } return b === null ? null : { a: b }; }
    return null;
  }
  const dawn = g => { if (!g.over && g.r >= g.max) { g.over = { win: false, why: "dawn" }; } return g.over; };

  // ---------- ileriyi deneyen hırsız: her hamle için oyunu birkaç kez sonuna kadar dener ----------
  const clone = g => load({ ...g, run: g.run, dets: g.dets.map(d => ({ ...d })), loot: g.loot.slice(), stolen: g.stolen.slice(), path: g.path.slice(), H: g.H.map(h => ({ ...h, ex: h.ex.slice() })), blocks: g.blocks.map(b => ({ ...b })), marks: {}, over: null });
  function rollout(g, deep) {
    while (g.head > 0) thiefMove(g, thiefAI(g, 1)); const r0 = g.r; while (!g.over) {
      for (let i = 0; i < g.dets.length && !g.over; i++) { if (Math.random() < .7) { const p = powerAI(g, i); if (p) power(g, i, p.a); } if (g.over) break; detMove(g, i, detAI(g, i, .8).v); }
      if (g.over || dawn(g)) break; if (g.r - r0 >= deep) break; thiefMove(g, thiefAI(g, 1));
    }
    const s = g.stolen.length; if (!g.over) return .4 + s * .09; if (!g.over.win) return 1; return (g.r - r0) * .035 + s * .02;
  }
  function thiefMC(g, n, deep = 7) {
    const end = performance.now() + 2200;
    const list = thiefOpts(g).map(o => ({ o, s: thiefAI(g, 2, o) })).sort((a, b) => b.s - a.s).slice(0, 8); for (const c of list) { c.q = 0; c.n = 0; }
    const go = (c, k) => { for (let i = 0; i < k && (c.n < 1 || performance.now() < end); i++) { const h = clone(g); h.seed = Math.random() * 1e9 | 0; thiefMove(h, c.o); c.q += h.over ? 1 : rollout(h, deep); c.n++; } };
    let L = list; for (const c of L) go(c, n); if (n >= 6) { L.sort((a, b) => b.q / b.n - a.q / a.n); L = L.slice(0, 3); for (const c of L) go(c, n * 2); }
    L.sort((a, b) => (b.q / b.n + b.s * .004) - (a.q / a.n + a.s * .004)); return L[0].o;
  }
  const think = g => g.skill === 0 ? thiefAI(g) : thiefMC(g, g.skill === 1 ? 8 : 30);

  // ---------- 12 dosya ----------
  const CASES = [
    { map: 0, thief: "rakun", head: 2, max: 16, K: 4, t: "Kayıp Pasta", s: "Çınarlı'da gece yarısı alarm çaldı! Biri dükkânlardan bir şeyler aşırıyor. Yerde tüylü, çizgili bir kuyruk izi var..." },
    { map: 0, thief: "tilki", max: 16, K: 4, t: "Kızıl Gölge", s: "Bir gece sonra kızıl bir gölge çatıların arasından geçti. Görenler diyor ki: “Rüzgâr gibi koşuyordu!”" },
    { map: 0, thief: "gelincik", max: 16, K: 4, t: "Sisli Gece", s: "Bu gece sokaklara bir anda sis çöküyor ve izler yok oluyor. Bu işte bir gelincik parmağı var." },
    { map: 1, thief: "rakun", max: 16, K: 4, t: "Rıfkı Limanda", s: "Rıfkı pişman olmuştu ama çete onu limana yollamış. Cebinden bir liste düştü: “Balon, ışık, müzik...” Bu ne listesi?" },
    { map: 1, thief: "porsuk", max: 16, K: 4, t: "Yer Altındaki Ses", s: "Limanın altından tıkırtılar geliyor. Porsuk Poyraz bütün tünelleri birbirine bağlamış!" },
    { map: 1, thief: "saksagan", max: 16, K: 4, t: "Parlak Şeyler", s: "Saksağan Şıngır parlak olan her şeye bayılır. Bu gece gözü limanın ışıklarında." },
    { map: 2, thief: "tilki", max: 16, K: 4, t: "Kardaki Patiler", s: "Karlıtepe'de iz sürmek kolay sanırsınız. Tarçın karda daha da hızlı!" },
    { map: 2, thief: "gelincik", max: 16, K: 4, t: "Beyaz Üstüne Beyaz", s: "Gölge kışlık beyaz kürkünü giymiş. Geride bir not bırakmış: “Bizi hiç çağırmadınız ki.” Kim, nereye çağırmadı?" },
    { map: 2, thief: "porsuk", max: 16, K: 4, t: "Dağın Altı", s: "Poyraz dağın altında kocaman bir salon kazmış. İçi çalınan eşyalarla süslüymüş. Bir şeye hazırlanıyorlar!" },
    { map: 3, thief: "saksagan", max: 16, K: 4, t: "Neon Kanatlar", s: "Şehrin ışıkları Şıngır'ı çağırıyor. Yüksekten uçar ama parlak bir şey görünce mutlaka iner." },
    { map: 3, thief: "tilki", max: 16, K: 4, t: "Son Liste", s: "Tarçın'ın düşürdüğü listenin sonunda şu yazıyor: “Festival bizim de hakkımız!” Her şey yerine oturuyor..." },
    { map: 3, thief: "vizon", max: 16, K: 4, t: "Kontes Vizon", s: "Çetenin başı ortaya çıktı: Kontes Vizon! Bütün numaraları biliyor. Bu son dosya, dedektifler!" },
  ];
  (typeof window === "undefined" ? self : window).Iz = { MAPS, DET, THIEF, CASES, create, load, thiefOpts, thiefMove, reachD, detMove, canPick, power, belief, thiefAI, think, thiefMC, clone, detAI, powerAI, dawn, trace, rnd };
  if (typeof window === "undefined" && typeof importScripts === "function") self.onmessage = e => { if (e.data && e.data.think) postMessage({ id: e.data.id, op: think(load(e.data.think)) }); };
})();
