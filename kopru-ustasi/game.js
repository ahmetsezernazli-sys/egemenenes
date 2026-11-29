/* Köprü Ustası — Enes için köprü inşa ve fizik bulmacası */
(function () {
  "use strict";
  const W = 960, H = 600, GRID = 20, WATER = 548, TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "kopru-ustasi";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- malzemeler ---------- */
  const MAT = {
    road: { n: "Yol", price: 2, dens: .14, alpha: 1.2e-5, str: 9e4, max: 160, w: 10, col: "#3A3A44" },
    wood: { n: "Tahta", price: 1.2, dens: .08, alpha: 1.6e-5, str: 7.5e4, max: 160, w: 8, col: "#B07840" },
    steel: { n: "Çelik", price: 2.6, dens: .12, alpha: 5e-6, str: 1.7e5, max: 200, w: 7, col: "#7A8AA8" },
    rope: { n: "Halat", price: .7, dens: .03, alpha: 8e-6, str: 1.1e5, max: 320, w: 3, col: "#4A3A2A", rope: true }
  };
  const MK = ["road", "wood", "steel", "rope"];
  const VEH = {
    car: { n: "Araba", r: 12, gap: 46, m: 30, col: "#E8463F" },
    truck: { n: "Kamyon", r: 14, gap: 70, m: 70, col: "#F2A23A" },
    bus: { n: "Otobüs", r: 14, gap: 88, m: 85, col: "#3C82D8" }
  };
  const LEVELS = [
    { n: "Dere", gL: 380, gR: 580, yL: 340, yR: 340, veh: "car", mats: ["road", "wood"], tip: "Yolu iki kıyı arasına çek, altına tahtadan üçgenler kur." },
    { n: "Küçük Vadi", gL: 360, gR: 620, yL: 340, yR: 340, veh: "car", mats: ["road", "wood"], tip: "Bir kiriş en fazla 8 kare uzunluğunda olabilir. Ortaya bağlantı noktası koy." },
    { n: "Taş Ayak", gL: 300, gR: 660, yL: 340, yR: 340, veh: "car", mats: ["road", "wood"], extra: [[480, 440]], pier: [480], tip: "Ortadaki taş ayak da bir bağlantı noktası. Köprüyü ona da bağla!" },
    { n: "Derin Vadi", gL: 340, gR: 640, yL: 320, yR: 320, veh: "car", mats: ["road", "wood"], tip: "Uzun açıklıkta üçgenler derin olursa köprü daha az eğilir." },
    { n: "Ağır Kamyon", gL: 340, gR: 620, yL: 340, yR: 340, veh: "truck", mats: ["road", "wood", "steel"], tip: "Kamyon ağır! Çelik daha güçlü ama daha pahalı. Kırmızılaşan yerlere çelik koy." },
    { n: "Yokuş Aşağı", gL: 360, gR: 620, yL: 300, yR: 380, veh: "car", mats: ["road", "wood", "steel"], tip: "Kıyılar farklı yükseklikte. Yol yokuş olabilir." },
    { n: "Asma Köprü", gL: 300, gR: 660, yL: 340, yR: 340, veh: "car", mats: ["road", "wood", "steel", "rope"], towers: [[300, 180], [660, 180]], tip: "Kulelerin tepesinden halatla yolu taşı. Halat ucuzdur ama sadece çekmeye dayanır." },
    { n: "İki Ayak", gL: 260, gR: 700, yL: 340, yR: 340, veh: "truck", mats: ["road", "wood", "steel"], extra: [[400, 440], [560, 440]], pier: [400, 560], tip: "İki taş ayak var. Kamyon için sağlam kur." },
    { n: "Okul Otobüsü", gL: 340, gR: 620, yL: 340, yR: 340, veh: "bus", mats: ["road", "wood", "steel", "rope"], tip: "Otobüs en ağır araç. Üçgenleri iki kat yapmayı dene." },
    { n: "Kanyon", gL: 240, gR: 720, yL: 340, yR: 340, veh: "truck", mats: ["road", "wood", "steel", "rope"], towers: [[240, 160], [720, 160]], tip: "Çok geniş bir kanyon. Halatlar ve kafes birlikte çalışsın." },
    { n: "Yokuş Yukarı", gL: 320, gR: 640, yL: 400, yR: 320, veh: "truck", mats: ["road", "wood", "steel", "rope"], tip: "Kamyon yokuş çıkacak. Yol çok dik olmasın." },
    { n: "Büyük Köprü", gL: 200, gR: 760, yL: 340, yR: 340, veh: "bus", mats: ["road", "wood", "steel", "rope"], towers: [[200, 140], [760, 140]], extra: [[480, 460]], pier: [480], tip: "Son sınav! Kuleler, ayak ve bütün malzemeler senin." }
  ];
  // bütçeler (referans çözümlere göre ayarlanır)
  const BUDGET = [1400, 1700, 1300, 2300, 2600, 1800, 1800, 2700, 2600, 5600, 3400, 7200];

  /* ---------- kayıt ---------- */
  let sv = { stars: {}, best: {}, designs: {}, seen: false };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.stars) sv = Object.assign(sv, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch (e) {} };
  const unlocked = (i) => i === 0 || (sv.stars[i - 1] || 0) > 0;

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
    place(m) { if (m === "steel") tone(660, .08, "square", .04); else if (m === "rope") noise(.1, .06, 3000, 2); else noise(.08, .1, m === "road" ? 500 : 900, 1.5); tone(m === "wood" ? 300 : 200, .07, "triangle", .05); },
    del() { tone(400, .1, "triangle", .05, 0, 200); }, no() { tone(160, .14, "square", .05); },
    snap() { noise(.3, .16, 1500, .7); tone(140, .25, "sawtooth", .05, 0, 60); }, creak() { noise(.2, .04, 300, 4); },
    splash() { noise(.8, .16, 800, .5); }, engine() { tone(90, .15, "sawtooth", .02, 0, 100); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "square", .05, t + d); tone(f / 2, .3, "triangle", .06, t + d); }); },
    lose() { const t = now(); [392, 330, 262].forEach((f, i) => tone(f, .3, "square", .05, t + i * .18)); }, star(i) { tone([784, 988, 1319][i], .35, "square", .06); },
    test() { const t = now(); tone(440, .1, "square", .04, t); tone(660, .14, "square", .04, t + .1); }, honk() { tone(440, .15, "square", .05); tone(554, .2, "square", .05, now() + .12); }
  };

  /* ---------- seviye durumu ---------- */
  let L = null, li = 0, nodes = [], beams = [], undo = [], mat = "road", mode = "build", sim = null, tool = "draw", dragFrom = null, hover = null, clock = 0, result = null, showStress = true;
  const key = (x, y) => x + "," + y;
  function anchorsOf(lv) {
    const a = [[lv.gL, lv.yL], [lv.gR, lv.yR], [lv.gL, lv.yL + 80], [lv.gR, lv.yR + 80]];
    for (const e of lv.extra || []) a.push(e);
    for (const t of lv.towers || []) a.push(t);
    return a;
  }
  function loadLevel(i) {
    li = i; L = LEVELS[i]; mode = "build"; sim = null; result = null; undo = [];
    nodes = anchorsOf(L).map(([x, y]) => ({ x, y, fixed: true })); beams = [];
    const d = sv.designs[i]; if (d) { for (const n of d.nodes) if (!nodes.some((m) => m.x === n.x && m.y === n.y)) nodes.push({ x: n.x, y: n.y, fixed: false }); for (const b of d.beams) { const a = nodes.findIndex((n) => n.x === b[0] && n.y === b[1]), c = nodes.findIndex((n) => n.x === b[2] && n.y === b[3]); if (a >= 0 && c >= 0) beams.push({ a, b: c, m: b[4] }); } }
    if (!L.mats.includes(mat)) mat = "road";
  }
  function saveDesign() { sv.designs[li] = { nodes: nodes.filter((n) => !n.fixed).map((n) => ({ x: n.x, y: n.y })), beams: beams.map((b) => [nodes[b.a].x, nodes[b.a].y, nodes[b.b].x, nodes[b.b].y, b.m]) }; save(); }
  const blen = (b) => Math.hypot(nodes[b.b].x - nodes[b.a].x, nodes[b.b].y - nodes[b.a].y);
  const cost = () => Math.round(beams.reduce((s, b) => s + blen(b) * MAT[b.m].price, 0));
  const budget = () => BUDGET[li];
  function nodeAt(x, y, r) { let best = -1, bd = r || 14; nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = i; } }); return best; }
  function solidAt(x, y) { // kayalık içinde mi
    if (x < L.gL && y > L.yL + 2) return true; if (x > L.gR && y > L.yR + 2) return true; if (y >= WATER) return true;
    for (const p of L.pier || []) if (Math.abs(x - p) < 22 && y > 450) return true;
    return false;
  }
  function snap(x, y) { return { x: Math.round(x / GRID) * GRID, y: Math.round(y / GRID) * GRID }; }
  function addBeam(ai, x, y, m) {
    const a = nodes[ai]; let bi = nodeAt(x, y, 3);
    const len = Math.hypot(x - a.x, y - a.y);
    if (len < 1 || len > MAT[m].max + .5) return "uzun";
    const n0 = nodes.length;
    if (bi < 0) { if (solidAt(x, y) || y < 40 || x < 10 || x > W - 10) return "yer"; nodes.push({ x, y, fixed: false }); bi = nodes.length - 1; }
    if (bi === ai) return "ayni";
    if (beams.some((b) => (b.a === ai && b.b === bi) || (b.a === bi && b.b === ai))) return "var";
    undo.push({ nodes: n0, beams: beams.length });
    beams.push({ a: ai, b: bi, m }); sfx.place(m); saveDesign(); return null;
  }
  function delBeam(i) {
    beams.splice(i, 1);
    // bağsız düğümleri sil
    const used = new Set(); for (const b of beams) { used.add(b.a); used.add(b.b); }
    const map = []; const nn = []; nodes.forEach((n, k) => { if (n.fixed || used.has(k)) { map[k] = nn.length; nn.push(n); } });
    nodes = nn; for (const b of beams) { b.a = map[b.a]; b.b = map[b.b]; }
    undo = []; sfx.del(); saveDesign();
  }
  function doUndo() { const u = undo.pop(); if (!u) return; beams.length = u.beams; nodes.length = Math.max(u.nodes, anchorsOf(L).length); sfx.del(); saveDesign(); }
  function clearAll() { nodes = anchorsOf(L).map(([x, y]) => ({ x, y, fixed: true })); beams = []; undo = []; saveDesign(); sfx.del(); }

  /* ---------- fizik (XPBD) ---------- */
  const GRAV = 600, SUB = 12;
  function startSim() {
    const N = nodes.map((n) => ({ x: n.x, y: n.y, px: n.x, py: n.y, vx: 0, vy: 0, m: 1, fixed: n.fixed }));
    const B = beams.map((b) => { const len = blen(b), M = MAT[b.m]; N[b.a].m += len * M.dens / 2; N[b.b].m += len * M.dens / 2; return { a: b.a, b: b.b, m: b.m, rest: len, f: 0, sf: 0, broken: false }; });
    for (const n of N) n.w = n.fixed ? 0 : 1 / n.m;
    const V = VEH[L.veh], y0 = L.yL - V.r;
    const wheels = [{ x: 40, y: y0, px: 40, py: y0, vx: 0, vy: 0, m: V.m, w: 1 / V.m, ground: null, rot: 0 }, { x: 40 + V.gap, y: y0, px: 40 + V.gap, py: y0, vx: 0, vy: 0, m: V.m, w: 1 / V.m, ground: null, rot: 0 }];
    const ground = [{ ax: -100, ay: L.yL, bx: L.gL, by: L.yL }, { ax: L.gR, ay: L.yR, bx: W + 400, by: L.yR }];
    sim = { N, B, wheels, ground, V, t: 0, done: false, splash: false, broken: 0, parts: [] };
    mode = "test"; result = null; sfx.test();
  }
  function stepSim(dt) {
    const S = sim, h = dt / SUB, N = S.N, B = S.B, wh = S.wheels, V = S.V;
    for (let s = 0; s < SUB; s++) {
      for (const n of N) { if (n.fixed) continue; n.vy += GRAV * h; n.vx *= .9995; n.vy *= .9995; n.px = n.x; n.py = n.y; n.x += n.vx * h; n.y += n.vy * h; }
      for (const w of wh) { w.vy += GRAV * h; w.px = w.x; w.py = w.y; w.x += w.vx * h; w.y += w.vy * h; }
      // kirişler
      for (const b of B) {
        if (b.broken) continue; const A = N[b.a], C = N[b.b];
        const dx = C.x - A.x, dy = C.y - A.y, len = Math.hypot(dx, dy) || 1e-6, c = len - b.rest;
        if (MAT[b.m].rope && c < 0) { b.f = 0; continue; }
        const ws = A.w + C.w; if (!ws) continue;
        const at = MAT[b.m].alpha / (h * h), dl = -c / (ws + at), nx = dx / len, ny = dy / len;
        A.x -= A.w * dl * nx; A.y -= A.w * dl * ny; C.x += C.w * dl * nx; C.y += C.w * dl * ny;
        b.f = -dl / (h * h); if (Math.abs(b.f) > (b.pk || 0)) b.pk = Math.abs(b.f);
        if (Math.abs(b.f) > MAT[b.m].str) { b.broken = true; S.broken++; if (!fast) { sfx.snap(); const mx = (A.x + C.x) / 2, my = (A.y + C.y) / 2; for (let k = 0; k < 10; k++) S.parts.push({ x: mx, y: my, vx: rnd(-120, 120), vy: rnd(-200, 0), t: 0, col: MAT[b.m].col }); } }
      }
      // tekerlek temasları
      for (const w of wh) w.ground = null;
      for (const w of wh) {
        for (const b of B) { if (b.broken || b.m !== "road") continue; const A = N[b.a], C = N[b.b]; contact(w, A, C, b); }
        for (const g of S.ground) contact(w, { x: g.ax, y: g.ay, w: 0 }, { x: g.bx, y: g.by, w: 0 }, null);
      }
      // şasi
      { const a = wh[0], c = wh[1], dx = c.x - a.x, dy = c.y - a.y, len = Math.hypot(dx, dy) || 1e-6, k = (len - V.gap) / len / 2; a.x += dx * k; a.y += dy * k; c.x -= dx * k; c.y -= dy * k; }
      for (const n of N) { if (n.fixed) continue; n.vx = (n.x - n.px) / h; n.vy = (n.y - n.py) / h; }
      for (const w of wh) {
        w.vx = (w.x - w.px) / h; w.vy = (w.y - w.py) / h;
        if (w.ground) { const tx = -w.ground.y, ty = w.ground.x, sgn = tx < 0 ? -1 : 1, Tx = tx * sgn, Ty = ty * sgn; const vt = w.vx * Tx + w.vy * Ty, target = 95, acc = 260 * h; const nv = vt < target ? Math.min(target, vt + acc) : Math.max(target, vt - acc * 2); w.vx += (nv - vt) * Tx; w.vy += (nv - vt) * Ty; }
        w.rot += w.vx * h / V.r;
      }
    }
    S.t += dt;
    for (const b of B) b.sf = lerp(b.sf, Math.abs(b.f) / MAT[b.m].str, .2);
    for (const p of S.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; }
    S.parts = S.parts.filter((p) => p.t < 1.2);
    // sonuç
    if (!S.done) {
      const cx = (wh[0].x + wh[1].x) / 2, cy = (wh[0].y + wh[1].y) / 2;
      if (cx > L.gR + 140 && Math.abs(cy - (L.yR - V.r)) < 30) { S.done = true; finish(true); }
      else if (cy > WATER - 4) { S.done = true; if (!fast) { sfx.splash(); for (let k = 0; k < 24; k++) S.parts.push({ x: cx, y: WATER, vx: rnd(-160, 160), vy: rnd(-320, -80), t: 0, col: "#BFE8FF" }); } finish(false, "Araç suya düştü!"); }
      else if (S.t > 30) { S.done = true; finish(false, "Araç karşıya geçemedi."); }
    }
  }
  function contact(w, A, C, b) {
    const ex = C.x - A.x, ey = C.y - A.y, l2 = ex * ex + ey * ey; if (!l2) return;
    let t = ((w.x - A.x) * ex + (w.y - A.y) * ey) / l2; t = clamp(t, 0, 1);
    const qx = A.x + ex * t, qy = A.y + ey * t, dx = w.x - qx, dy = w.y - qy, d = Math.hypot(dx, dy), r = sim.V.r;
    if (d >= r || d < 1e-6) return;
    // yalnızca üstten temas
    const nx = dx / d, ny = dy / d; if (ny > .2) return;
    const wa = A.w || 0, wc = C.w || 0, wsum = w.w + wa * (1 - t) * (1 - t) + wc * t * t, pen = r - d, lam = pen / wsum;
    w.x += w.w * lam * nx; w.y += w.w * lam * ny;
    if (wa) { A.x -= wa * lam * (1 - t) * nx; A.y -= wa * lam * (1 - t) * ny; }
    if (wc) { C.x -= wc * lam * t * nx; C.y -= wc * lam * t * ny; }
    w.ground = { x: nx, y: ny };
  }
  function stopSim() { mode = "build"; sim = null; result = null; }
  function finish(win, why) {
    if (!win) { if (!fast) sfx.lose(); result = { win: false, why, t: clock }; return; }
    const c = cost(), bud = budget(); let st = 1; if (c <= bud * .85) st = 2; if (c <= bud * .7) st = 3;
    if (c > bud) st = 0;
    if (st > 0) { sv.stars[li] = Math.max(sv.stars[li] || 0, st); sv.best[li] = Math.min(sv.best[li] || 1e9, c); save(); }
    result = { win: true, stars: st, cost: c, t: clock, over: c > bud };
    if (!fast) { sfx.win(); sfx.honk(); }
  }

  /* ---------- çizim ---------- */
  const btns = []; const mouse = { x: -1, y: -1 };
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, weight) { ctx.font = (weight || 700) + " " + size + "px Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function btn(x, y, w, h, label, fn, o) {
    o = o || {}; btns.push({ x, y, w, h, fn: o.dis ? null : fn });
    const hov = !o.dis && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    rr(x, y + 3, w, h, 9); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fill();
    rr(x, y + (hov ? 1 : 0), w, h, 9); ctx.fillStyle = o.dis ? "#9AA8B8" : o.on ? "#FFD86A" : (o.bg || "#FFFFFF"); ctx.fill(); ctx.strokeStyle = o.on ? "#B07A10" : "rgba(0,0,0,.2)"; ctx.lineWidth = o.on ? 3 : 1.5; ctx.stroke();
    txt(label, x + w / 2, y + h / 2 + 1 + (hov ? 1 : 0), o.fs || 14, o.fg || "#1E2A36");
  }
  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7CC4F0"); g.addColorStop(1, "#D8F0FF"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 5; i++) { const x = (i * 230 + clock * 8) % (W + 200) - 100, y = 70 + (i * 37) % 80; ctx.beginPath(); ctx.ellipse(x, y, 46, 14, 0, 0, TAU); ctx.ellipse(x - 24, y + 4, 26, 11, 0, 0, TAU); ctx.ellipse(x + 22, y - 6, 28, 13, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = "#A8C8E0"; ctx.beginPath(); ctx.moveTo(0, 420); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 330 - Math.sin(x * .01) * 40 - Math.sin(x * .023) * 20); ctx.lineTo(W, 600); ctx.lineTo(0, 600); ctx.fill();
  }
  function drawTerrain() {
    // su
    ctx.fillStyle = "#3A8AC8"; ctx.fillRect(0, WATER, W, H - WATER);
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = (i * 83 + clock * 20) % W; ctx.beginPath(); ctx.moveTo(x, WATER + 8 + (i % 3) * 12); ctx.lineTo(x + 24, WATER + 8 + (i % 3) * 12); ctx.stroke(); }
    // kayalıklar
    const cliff = (x0, x1, y, left) => {
      ctx.fillStyle = "#8A6A4A"; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1 + (left ? 0 : 0), H); ctx.lineTo(x0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#7A5A3A"; for (let k = 0; k < 14; k++) { const xx = x0 + ((k * 61) % Math.max(1, x1 - x0)), yy = y + 30 + (k * 47) % (H - y - 40); ctx.beginPath(); ctx.ellipse(xx, yy, 18, 8, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#6CC24A"; ctx.fillRect(x0, y - 6, x1 - x0, 10); ctx.fillStyle = "#4E9E34"; ctx.fillRect(x0, y + 2, x1 - x0, 3);
      ctx.fillStyle = "#4A4A54"; ctx.fillRect(x0, y - 4, x1 - x0, 5);
    };
    cliff(0, L.gL, L.yL, true); cliff(L.gR, W, L.yR, false);
    for (const p of L.pier || []) { ctx.fillStyle = "#9A8A7A"; ctx.fillRect(p - 22, 452, 44, H - 452); ctx.fillStyle = "#B8A898"; ctx.fillRect(p - 26, 446, 52, 10); ctx.strokeStyle = "rgba(0,0,0,.15)"; for (let y = 470; y < H; y += 18) { ctx.beginPath(); ctx.moveTo(p - 22, y); ctx.lineTo(p + 22, y); ctx.stroke(); } }
    for (const [x, y] of L.towers || []) { const base = x === L.gL ? L.yL : L.yR, side = x === L.gL ? -1 : 1; ctx.fillStyle = "#A8A0B8"; ctx.fillRect(x + side * 8 - 7, y, 14, base - y); ctx.fillStyle = "#8A82A0"; ctx.fillRect(x + side * 8 - 10, y - 8, 20, 10); }
    // bayrak
    const fx = L.gR + 150; ctx.strokeStyle = "#5A3A1E"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, L.yR - 4); ctx.lineTo(fx, L.yR - 60); ctx.stroke(); ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.moveTo(fx, L.yR - 60); ctx.lineTo(fx + 26, L.yR - 52 + Math.sin(clock * 5) * 2); ctx.lineTo(fx, L.yR - 44); ctx.fill();
  }
  function beamDraw(ax, ay, bx, by, m, stress, ghost, bad) {
    const M = MAT[m];
    ctx.lineCap = "round";
    let col = M.col;
    if (stress !== undefined && showStress) { const s = clamp(stress, 0, 1); col = s < .5 ? mix("#4CC84A", "#F2D23A", s * 2) : mix("#F2D23A", "#E8302A", (s - .5) * 2); }
    if (ghost) ctx.globalAlpha = .55;
    if (bad) col = "#E8302A";
    if (m === "road") { ctx.strokeStyle = "#1E1E24"; ctx.lineWidth = M.w + 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = stress !== undefined && showStress ? col : M.col; ctx.lineWidth = M.w; ctx.stroke(); ctx.strokeStyle = "#F2D23A"; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]); }
    else if (m === "rope") { ctx.strokeStyle = col; ctx.lineWidth = M.w; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
    else { ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = M.w + 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = M.w; ctx.stroke(); if (m === "steel") { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5; ctx.stroke(); } else { ctx.strokeStyle = "rgba(90,50,20,.4)"; ctx.lineWidth = 1; ctx.setLineDash([10, 5]); ctx.stroke(); ctx.setLineDash([]); } }
    ctx.globalAlpha = 1; ctx.lineCap = "butt";
  }
  function mix(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = Math.round(lerp(pa >> 16, pb >> 16, t)), g = Math.round(lerp(pa >> 8 & 255, pb >> 8 & 255, t)), bl = Math.round(lerp(pa & 255, pb & 255, t)); return "rgb(" + r + "," + g + "," + bl + ")"; }
  function vehicle(S) {
    const V = S.V, a = S.wheels[0], b = S.wheels[1], ang = Math.atan2(b.y - a.y, b.x - a.x), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    const L2 = V.gap / 2 + V.r + 6;
    if (L.veh === "car") { ctx.fillStyle = V.col; rr(-L2, -24, L2 * 2, 16, 6); ctx.fill(); ctx.beginPath(); ctx.moveTo(-14, -24); ctx.lineTo(-8, -36); ctx.lineTo(14, -36); ctx.lineTo(22, -24); ctx.fill(); ctx.fillStyle = "#BFE8FF"; ctx.beginPath(); ctx.moveTo(-9, -25); ctx.lineTo(-5, -33); ctx.lineTo(3, -33); ctx.lineTo(3, -25); ctx.moveTo(6, -25); ctx.lineTo(6, -33); ctx.lineTo(13, -33); ctx.lineTo(18, -25); ctx.fill(); ctx.fillStyle = "#FFE680"; ctx.fillRect(L2 - 4, -20, 4, 5); }
    else if (L.veh === "truck") { ctx.fillStyle = "#8A8A9A"; rr(-L2, -40, L2 * 2 - 30, 32, 4); ctx.fill(); ctx.fillStyle = "#6A6A7A"; for (let k = 0; k < 4; k++) ctx.fillRect(-L2 + 6 + k * 14, -36, 8, 24); ctx.fillStyle = V.col; rr(L2 - 30, -36, 30, 28, 5); ctx.fill(); ctx.fillStyle = "#BFE8FF"; ctx.fillRect(L2 - 18, -32, 14, 10); ctx.fillStyle = "#3A3A44"; ctx.fillRect(-L2, -12, L2 * 2, 5); }
    else { ctx.fillStyle = "#F2C230"; rr(-L2, -46, L2 * 2, 38, 8); ctx.fill(); ctx.fillStyle = "#BFE8FF"; for (let k = 0; k < 5; k++) ctx.fillRect(-L2 + 8 + k * 21, -40, 15, 12); ctx.fillStyle = "#3A3A44"; ctx.fillRect(-L2, -18, L2 * 2, 4); txt("OKUL", 0, -22, 9, "#3A3A44"); }
    ctx.restore();
    for (const w of S.wheels) { ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.rot); ctx.fillStyle = "#1E1E24"; ctx.beginPath(); ctx.arc(0, 0, V.r, 0, TAU); ctx.fill(); ctx.fillStyle = "#C8C8D0"; ctx.beginPath(); ctx.arc(0, 0, V.r * .45, 0, TAU); ctx.fill(); ctx.fillStyle = "#1E1E24"; ctx.fillRect(-1.5, -V.r * .45, 3, V.r * .9); ctx.restore(); }
  }
  function render() {
    btns.length = 0;
    drawBg(); if (!L) return; drawTerrain();
    if (mode === "build") {
      // ızgara
      ctx.fillStyle = "rgba(30,60,90,.22)"; for (let x = 0; x <= W; x += GRID) for (let y = 60; y < WATER; y += GRID) if (!solidAt(x, y)) ctx.fillRect(x - 1, y - 1, 2, 2);
      beams.forEach((b, i) => { const A = nodes[b.a], C = nodes[b.b], del = tool === "del" && hover && hover.beam === i; beamDraw(A.x, A.y, C.x, C.y, b.m, undefined, false, del); });
      // önizleme
      if (dragFrom !== null && hover) { const A = nodes[dragFrom], len = Math.hypot(hover.x - A.x, hover.y - A.y), bad = len > MAT[mat].max + .5 || solidAt(hover.x, hover.y) && nodeAt(hover.x, hover.y, 3) < 0; beamDraw(A.x, A.y, hover.x, hover.y, mat, undefined, true, bad); ctx.strokeStyle = "rgba(30,60,90,.3)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(A.x, A.y, MAT[mat].max, 0, TAU); ctx.stroke(); ctx.setLineDash([]); txt(Math.round(len / GRID) + "/" + MAT[mat].max / GRID, hover.x + 18, hover.y - 16, 13, bad ? "#C8302A" : "#1E3A5A"); }
      nodes.forEach((n, i) => { if (n.fixed) { ctx.fillStyle = "#E8463F"; rr(n.x - 7, n.y - 7, 14, 14, 3); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(n.x, n.y, 5.5, 0, TAU); ctx.fill(); ctx.strokeStyle = "#1E3A5A"; ctx.lineWidth = 2; ctx.stroke(); } if (hover && hover.node === i && tool === "draw") { ctx.strokeStyle = "#FFD86A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(n.x, n.y, 11, 0, TAU); ctx.stroke(); } });
      // durgun araç
      const V = VEH[L.veh]; sim0(V);
    } else if (sim) {
      const S = sim;
      S.B.forEach((b) => { if (b.broken) return; const A = S.N[b.a], C = S.N[b.b]; beamDraw(A.x, A.y, C.x, C.y, b.m, b.sf); });
      for (const n of S.N) { ctx.fillStyle = n.fixed ? "#E8463F" : "#fff"; ctx.beginPath(); ctx.arc(n.x, n.y, n.fixed ? 6 : 4, 0, TAU); ctx.fill(); }
      vehicle(S);
      for (const p of S.parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / 1.2); ctx.fillStyle = p.col; ctx.fillRect(p.x - 3, p.y - 3, 6, 6); } ctx.globalAlpha = 1;
    }
    drawHud();
  }
  function sim0(V) { const fake = { V, wheels: [{ x: 40, y: L.yL - V.r, rot: 0 }, { x: 40 + V.gap, y: L.yL - V.r, rot: 0 }] }; vehicle(fake); }
  function drawHud() {
    rr(8, 8, W - 16, 48, 10); ctx.fillStyle = "rgba(14,36,58,.82)"; ctx.fill();
    txt((li + 1) + ". " + L.n, 22, 32, 17, "#FFD86A", "left", 800);
    txt(VEH[L.veh].n, 22, 50, 11, "#CDE6FA", "left", 600);
    // bütçe
    const c = cost(), b = budget(), f = Math.min(1.2, c / b), bx = 200, bw = 220;
    rr(bx, 22, bw, 18, 9); ctx.fillStyle = "#2A4A6A"; ctx.fill(); rr(bx, 22, Math.max(18, bw * Math.min(1, f)), 18, 9); ctx.fillStyle = c > b ? "#E8463F" : c > b * .85 ? "#F2C230" : "#4CC84A"; ctx.fill();
    for (const k of [.7, .85]) { ctx.fillStyle = "#fff"; ctx.fillRect(bx + bw * k - 1, 18, 2, 26); }
    txt("₺" + c + " / " + b, bx + bw / 2, 31, 13, "#fff");
    txt("★★★", bx + bw * .7 - 18, 16, 9, "#FFD86A"); txt("★★", bx + bw * .85 - 10, 16, 9, "#FFD86A");
    if (mode === "build") {
      let x = 436;
      for (const k of L.mats) { const M = MAT[k]; btn(x, 14, 86, 36, M.n + " ₺" + M.price, () => { mat = k; tool = "draw"; }, { on: mat === k && tool === "draw", fs: 13 }); ctx.strokeStyle = M.col; ctx.lineWidth = Math.min(6, M.w); ctx.beginPath(); ctx.moveTo(x + 10, 46); ctx.lineTo(x + 76, 46); ctx.stroke(); x += 92; }
      btn(W - 150, 14, 40, 36, "🗑", () => { tool = tool === "del" ? "draw" : "del"; }, { on: tool === "del", fs: 16 });
      btn(W - 104, 14, 40, 36, "↶", doUndo, { fs: 18, dis: !undo.length });
      btn(W - 58, 14, 44, 36, "✖", () => { if (beams.length && confirm("Köprünün hepsi silinsin mi?")) clearAll(); }, { fs: 16 });
      btn(W - 170, H - 60, 156, 46, "▶ Test et", () => { if (!beams.some((b) => b.m === "road")) { tipMsg("Önce yol kirişi çiz!"); sfx.no(); return; } audio(); startSim(); }, { bg: "#4CC84A", fg: "#fff", fs: 18 });
      if (tipT && clock - tipT.t < 3) { rr(W / 2 - 200, H - 56, 400, 40, 10); ctx.fillStyle = "rgba(14,36,58,.85)"; ctx.fill(); txt(tipT.s, W / 2, H - 36, 15, "#FFD86A"); }
      else { txt(L.tip, 20, H - 26, 13, "rgba(14,36,58,.85)", "left", 600); }
    } else {
      btn(W - 170, H - 60, 156, 46, "■ Düzenle", stopSim, { bg: "#E8A23A", fg: "#fff", fs: 18 });
      btn(W - 330, H - 60, 150, 46, showStress ? "Gerilim: açık" : "Gerilim: kapalı", () => { showStress = !showStress; }, { fs: 14 });
      if (sim) txt("Kırılan: " + sim.broken, 20, H - 26, 14, "rgba(14,36,58,.85)", "left");
    }
    if (result && clock - result.t > .8) drawResult();
  }
  let tipT = null; function tipMsg(s) { tipT = { s, t: clock }; }
  function drawResult() {
    ctx.fillStyle = "rgba(10,30,50,.5)"; ctx.fillRect(0, 0, W, H);
    rr(280, 150, 400, 280, 16); ctx.fillStyle = "#FFFDF6"; ctx.fill(); ctx.strokeStyle = result.win ? "#4CC84A" : "#E8463F"; ctx.lineWidth = 4; ctx.stroke();
    if (result.win) {
      txt(result.over ? "Geçti ama bütçe aşıldı!" : "Başardın!", 480, 190, 26, result.over ? "#C8602A" : "#2E8A3A", "center", 800);
      txt("★".repeat(result.stars) + "☆".repeat(3 - result.stars), 480, 245, 44, "#F2B530");
      txt("Harcanan: ₺" + result.cost + " / ₺" + budget(), 480, 292, 16, "#1E2A36");
      if (result.over) txt("Bütçenin altında kalırsan yıldız kazanırsın.", 480, 318, 13, "#C8602A", "center", 600);
      else if (result.stars < 3) txt("Daha ucuza yaparsan daha çok yıldız!", 480, 318, 13, "#5A6A7A", "center", 600);
      btn(300, 360, 110, 46, "Düzenle", stopSim, { fs: 15 });
      btn(420, 360, 110, 46, "Bölümler", () => openMenu(), { fs: 15 });
      if (li < LEVELS.length - 1 && unlocked(li + 1)) btn(540, 360, 120, 46, "Sonraki ▶", () => { loadLevel(li + 1); }, { bg: "#4CC84A", fg: "#fff", fs: 15 });
    } else {
      txt("Köprü dayanamadı!", 480, 200, 26, "#C8302A", "center", 800);
      txt(result.why || "", 480, 240, 16, "#1E2A36");
      txt("Kırmızılaşan kirişlere bak; üçgen ekle ya da", 480, 280, 14, "#5A6A7A", "center", 600);
      txt("daha güçlü malzeme kullan.", 480, 300, 14, "#5A6A7A", "center", 600);
      btn(360, 350, 240, 50, "Düzenlemeye dön", stopSim, { bg: "#FFD86A", fs: 16 });
    }
  }

  /* ---------- giriş ---------- */
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  function beamAt(x, y) { let best = -1, bd = 9; beams.forEach((b, i) => { const A = nodes[b.a], C = nodes[b.b], ex = C.x - A.x, ey = C.y - A.y, l2 = ex * ex + ey * ey; let t = clamp(((x - A.x) * ex + (y - A.y) * ey) / l2, 0, 1); const d = Math.hypot(A.x + ex * t - x, A.y + ey * t - y); if (d < bd) { bd = d; best = i; } }); return best; }
  function updHover(p) {
    if (!L || mode !== "build") { hover = null; return; }
    const s = snap(p.x, p.y); const ni = nodeAt(p.x, p.y, 14);
    hover = { x: ni >= 0 && dragFrom !== null ? nodes[ni].x : s.x, y: ni >= 0 && dragFrom !== null ? nodes[ni].y : s.y, node: ni, beam: tool === "del" ? beamAt(p.x, p.y) : -1 };
    if (dragFrom !== null && ni < 0) { // en fazla uzunluğa kırp
      const A = nodes[dragFrom], dx = s.x - A.x, dy = s.y - A.y, l = Math.hypot(dx, dy), mx = MAT[mat].max;
      if (l > mx) { const k = mx / l; const q = snap(A.x + dx * k, A.y + dy * k); if (Math.hypot(q.x - A.x, q.y - A.y) <= mx + .5) { hover.x = q.x; hover.y = q.y; } else { const q2 = { x: A.x + Math.trunc(dx * k / GRID) * GRID, y: A.y + Math.trunc(dy * k / GRID) * GRID }; hover.x = q2.x; hover.y = q2.y; } }
    }
  }
  cv.addEventListener("pointermove", (e) => { const p = cpos(e); mouse.x = p.x; mouse.y = p.y; updHover(p); });
  cv.addEventListener("pointerdown", (e) => {
    audio(); const p = cpos(e); mouse.x = p.x; mouse.y = p.y;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    const b = btns.slice().reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (b) { if (b.fn) b.fn(); return; }
    if (!L || mode !== "build" || result) return;
    if (tool === "del") { const i = beamAt(p.x, p.y); if (i >= 0) delBeam(i); return; }
    const ni = nodeAt(p.x, p.y, 16);
    if (ni >= 0) { dragFrom = ni; updHover(p); }
  });
  cv.addEventListener("pointerup", (e) => {
    if (dragFrom === null) return; const p = cpos(e); updHover(p);
    if (hover && (hover.x !== nodes[dragFrom].x || hover.y !== nodes[dragFrom].y)) { const err = addBeam(dragFrom, hover.x, hover.y, mat); if (err) { sfx.no(); tipMsg({ uzun: MAT[mat].n + " en fazla " + MAT[mat].max / GRID + " kare olabilir.", yer: "Kayaya ya da suya bağlanamaz.", var: "Bu kiriş zaten var.", ayni: "" }[err] || ""); } }
    dragFrom = null;
  });
  cv.addEventListener("pointercancel", () => { dragFrom = null; });
  addEventListener("keydown", (e) => {
    if (!L || !$("setup").hidden) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (mode === "build") { if (beams.some((b) => b.m === "road")) startSim(); } else stopSim(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") doUndo();
    else if (mode === "build" && ["1", "2", "3", "4"].includes(e.key)) { const k = L.mats[+e.key - 1]; if (k) { mat = k; tool = "draw"; } }
    else if (e.key.toLowerCase() === "x" || e.key === "Delete") tool = tool === "del" ? "draw" : "del";
  });

  /* ---------- menü ---------- */
  const card = $("card"), cin = $("cin");
  function showCard(html, binds) { cin.innerHTML = html; card.hidden = false; for (const id in binds) { const el = cin.querySelector("#" + id); if (el) el.onclick = () => { audio(); binds[id](); }; } }
  const hideCard = () => { card.hidden = true; };
  function openMenu() {
    $("setup").hidden = false; result = null;
    $("levels").innerHTML = LEVELS.map((lv, i) => `<button class="lv" type="button" data-i="${i}" ${unlocked(i) ? "" : "disabled"}><span>${unlocked(i) ? "" : "🔒 "}${i + 1}. ${lv.n}</span><small>${VEH[lv.veh].n} · ₺${BUDGET[i]}</small><span class="st">${"★".repeat(sv.stars[i] || 0)}${"☆".repeat(3 - (sv.stars[i] || 0))}</span></button>`).join("");
    document.querySelectorAll(".lv").forEach((b) => b.onclick = () => { audio(); $("setup").hidden = true; loadLevel(+b.dataset.i); if (!sv.seen) { sv.seen = true; save(); help(); } });
  }
  function help() {
    showCard(`<h2>Nasıl oynanır?</h2><ul class="rules">
      <li>Kırmızı kareler sabit bağlantı noktalarıdır. Bir noktadan <b>sürükleyerek</b> kiriş çiz; ucunda yeni bir nokta oluşur.</li>
      <li>Araç yalnızca <b>yol</b> kirişinin üstünde gider. Yolu bir kıyıdan öbürüne ulaştır.</li>
      <li><b>Tahta</b> ucuz, <b>çelik</b> güçlü ama pahalı, <b>halat</b> sadece çekmeye dayanır (asma köprü için).</li>
      <li><b>Üçgenler</b> köprüyü sağlam yapar. Kare şekiller kolayca çöker.</li>
      <li>▶ Test et: araç geçer, kirişler yeşilden kırmızıya döner. Kırmızı = zorlanıyor!</li>
      <li>Bütçenin %70'inin altı ★★★, %85'inin altı ★★, bütçe içinde ★.</li>
      <li>🗑 ile kiriş sil, ↶ geri al. Klavye: 1-4 malzeme, X silme, Boşluk test.</li></ul>
      <button class="btn go" id="b1" type="button">Tamam</button>`, { b1: hideCard });
  }
  $("helpBtn").onclick = () => { audio(); help(); };
  $("menuBtn").onclick = () => { audio(); openMenu(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  loadLevel(0); openMenu();
  let last = performance.now();
  function frame(t) { const dt = Math.min(1 / 30, (t - last) / 1000); last = t; clock += dt; if (mode === "test" && sim && card.hidden) stepSim(1 / 60); render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  /* ---------- test kancası: referans köprüler ---------- */
  function build(spec) { // spec: [[x1,y1,x2,y2,mat],...]
    clearAll(); for (const [x1, y1, x2, y2, m] of spec) { let a = nodeAt(x1, y1, 2); if (a < 0) { nodes.push({ x: x1, y: y1, fixed: false }); a = nodes.length - 1; } const e = addBeam(a, x2, y2, m); if (e && e !== "var") return "hata " + e + " " + [x1, y1, x2, y2]; }
    return null;
  }
  function warren(xL, yL, xR, yR, depth, road, web, chord, ancDepth) {
    const out = [], n = Math.ceil((xR - xL) / 140), sp = (xR - xL) / n;
    const P = []; for (let k = 0; k <= n; k++) P.push([Math.round((xL + sp * k) / GRID) * GRID, Math.round(lerp(yL, yR, k / n) / GRID) * GRID]);
    for (let k = 0; k < n; k++) out.push([P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], road]);
    const Q = []; for (let k = 0; k < n; k++) Q.push([Math.round((P[k][0] + P[k + 1][0]) / 2 / GRID) * GRID, Math.round(((P[k][1] + P[k + 1][1]) / 2 + depth) / GRID) * GRID]);
    for (let k = 0; k < n; k++) { out.push([P[k][0], P[k][1], Q[k][0], Q[k][1], web]); out.push([P[k + 1][0], P[k + 1][1], Q[k][0], Q[k][1], web]); if (k) out.push([Q[k - 1][0], Q[k - 1][1], Q[k][0], Q[k][1], chord]); }
    if (ancDepth) { out.push([xL, yL + 80, Q[0][0], Q[0][1], chord]); out.push([xR, yR + 80, Q[n - 1][0], Q[n - 1][1], chord]); }
    return out;
  }
  window.__ku = {
    get L() { return L; }, get sim() { return sim; }, get nodes() { return nodes; }, get beams() { return beams; }, LEVELS, MAT, BUDGET, loadLevel, build, warren, cost, startSim, stopSim, stepSim, addBeam, nodeAt, sv: () => sv, setFast(v) { fast = v; },
    run(maxT) { startSim(); fast = true; let t = 0; while (!sim.done && t < (maxT || 32)) { stepSim(1 / 60); t += 1 / 60; } fast = false; const maxS = Math.max(...sim.B.map((b) => Math.abs(b.f) / MAT[b.m].str)); const r = { win: result && result.win, why: result && result.why, t: Math.round(t * 10) / 10, broken: sim.broken, cost: cost(), stars: result && result.stars }; return r; }
  };
})();
