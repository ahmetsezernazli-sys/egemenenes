/* Kano Macerası — iki kişilik ortak kano oyunu */
(function () {
  "use strict";
  const W = 960, H = 600, TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "kano-macerasi";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  const RIVERS = [
    { n: "Orman Deresi", bank: "#5EAE48", bank2: "#4A9A3A", water: "#3AA8D8", water2: "#2E94C8", rock: "#8A8478" },
    { n: "Kanyon Nehri", bank: "#D88A50", bank2: "#B86A3A", water: "#3A9AC8", water2: "#2A82B0", rock: "#9A6A4A" },
    { n: "Buzul Nehri", bank: "#F2F6FA", bank2: "#C8D8E8", water: "#5AB4E0", water2: "#3A98CC", rock: "#A8B8C8", ice: true }
  ];
  const LNAMES = ["İlk Kürek", "Söğüt Kıvrımı", "Kunduz Barajı", "Kızıl Kayalar", "Coşkun Akıntı", "Girdap Geçidi", "Buz Kütleleri", "Kutup Kıvrımı", "Büyük Şelale"];

  /* ---------- kayıt ---------- */
  let cfg = { names: ["Enes", "Egemen"], cpu: [false, false], easy: true, stars: {}, best: {} };
  try { const c = JSON.parse(localStorage.getItem(SAVE) || "null"); if (c && c.names) cfg = Object.assign(cfg, c); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(cfg)); } catch (e) {} };
  const unlocked = (i) => i === 0 || (cfg.stars[i - 1] || 0) > 0;
  const totalStars = () => Object.values(cfg.stars).reduce((a, b) => a + b, 0);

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
    stroke(s) { noise(.18, .1, s ? 900 : 700, 1.2); }, bump() { noise(.18, .14, 400, 1); tone(150, .15, "square", .05, 0, 90); },
    coin() { tone(1319, .07, "square", .04); tone(1760, .1, "square", .04, now() + .06); }, duck() { const t = now(); [880, 1175, 880, 1175].forEach((f, i) => tone(f, .08, "square", .04, t + i * .07)); },
    splash() { noise(.5, .1, 1500, .6); }, win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); },
    tap() { tone(660, .06, "triangle", .05); }, no() { tone(200, .14, "square", .05); }, star(i) { tone([784, 988, 1319][i], .35, "square", .06); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 112, lead: [67, 0, 72, 0, 76, 74, 72, 0, 69, 0, 72, 0, 74, 0, 0, 0, 67, 0, 72, 0, 76, 79, 76, 0, 74, 0, 72, 0, 72, 0, 0, 0], bass: [48, 0, 55, 0, 48, 0, 55, 0, 45, 0, 52, 0, 43, 0, 50, 0, 48, 0, 55, 0, 41, 0, 48, 0, 43, 0, 50, 0, 48, 0, 55, 0] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || document.hidden || state !== "play" || paused) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.4, "triangle", .025, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d * 1.2, "sine", .06, mNext, 0, mus); mStep++; mNext += d; } }, 90);

  /* ---------- nehir ---------- */
  let state = "map", L = null, B = null, clock = 0, paused = false;
  function cx(y) { const r = L.rv; return W / 2 + Math.sin(y * r.f1 + r.p1) * r.a1 + Math.sin(y * r.f2 + r.p2) * r.a2 * Math.min(1, -y / 1200); }
  function hw(y) { const r = L.rv; return r.w + Math.sin(y * .0021 + r.p2) * r.wv + (cfg.easy ? 45 : 0) + (y > -500 ? 40 : 0); }
  function tangent(y) { const d = (cx(y - 4) - cx(y + 4)) / 8; const m = Math.hypot(d, 1); return { x: d / m, y: -1 / m }; }
  function rapidAt(y) { return L.rapids.some((r) => y < r.y0 && y > r.y1); }
  function buildLevel(idx) {
    const rv = Math.floor(idx / 3), R = mulberry(500 + idx * 97), lvl = idx;
    const len = 4200 + idx * 450;
    L = { idx, R: RIVERS[rv], rvi: rv, len, rv: { f1: .0011 + R() * .0006, p1: R() * 6, a1: 120 + lvl * 8, f2: .0029 + R() * .001, p2: R() * 6, a2: 40 + lvl * 4, w: 205 - lvl * 6, wv: 30 },
      rocks: [], coins: [], ducks: [], whirls: [], floes: [], rapids: [], splashes: [], t: 0, got: 0, duckN: 0, bumps: 0, done: false, doneT: 0, deco: [] };
    // akıntılı bölümler
    const nr = idx < 2 ? 0 : 1 + Math.floor(idx / 4); for (let i = 0; i < nr; i++) { const y0 = -900 - (i + 1) * len / (nr + 1.5); L.rapids.push({ y0, y1: y0 - 380 }); }
    // kütükler (2. bölümden sonra)
    const logYs = [];
    if (idx >= 2) for (let k = 0; k < 2 + idx; k++) { const y = -1200 - k * (len - 1500) / (2 + idx), side = k % 2 ? 1 : -1, x0 = cx(y) + side * hw(y); logYs.push(y); for (let j = 0; j < 4; j++) L.rocks.push({ x: x0 - side * (j * 24 + 10), y: y + j * 6, r: 13, log: true }); }
    // kayalar: kıyıdan ve birbirinden uzak, kütüklerin yanına değil
    for (let y = -700; y > -len + 300; y -= 260 - idx * 12) {
      if (logYs.some((ly) => Math.abs(ly - y) < 220)) continue;
      const n = 1 + (R() < .3 + idx * .04 ? 1 : 0), row = [];
      for (let k = 0; k < n * 3 && row.length < n; k++) { const r = 18 + R() * 14, yy = y + R() * 60, lim = hw(yy) - r - 75; if (lim < 20) continue; const x = cx(yy) + (R() * 2 - 1) * lim; if (row.some((q) => Math.abs(q.x - x) < q.r + r + 110)) continue; row.push({ x, y: yy, r }); }
      L.rocks.push(...row);
    }
    // girdaplar
    if (idx >= 4) for (let k = 0; k < idx - 2; k++) { const y = -1500 - k * 900; L.whirls.push({ x: cx(y) + (R() - .5) * hw(y), y, r: 70 }); }
    // buz kütleleri
    if (rv === 2) for (let k = 0; k < 10 + idx * 2; k++) { const y = -800 - R() * (len - 1200); L.floes.push({ x: cx(y) + (R() - .5) * hw(y) * 1.4, y, r: 22 + R() * 18, vx: 0, vy: 0, rot: R() * 6 }); }
    // altınlar
    for (let y = -400; y > -len + 200; y -= 150) { const off = Math.sin(y * .004) * hw(y) * .55; if (!L.rocks.some((r) => Math.hypot(r.x - cx(y) - off, r.y - y) < r.r + 30)) L.coins.push({ x: cx(y) + off, y, got: false }); }
    // ördek yavruları
    for (let k = 0; k < 3; k++) { const y = -len * (k + 1) / 4, side = k % 2 ? 1 : -1; L.ducks.push({ x: cx(y) + side * (hw(y) - 60), y, got: false, ph: R() * 6 }); }
    // kıyı süsleri
    for (let y = 200; y > -len - 800; y -= 70) for (const s of [-1, 1]) L.deco.push({ s, y: y + R() * 40, d: 30 + R() * 120, k: R(), sz: .7 + R() * .6 });
    B = { x: cx(0), y: 0, a: 0, vx: 0, vy: 0, w: 0, cd: [0, 0], anim: [0, 0], cpuT: [0, 0], bump: 0, tilt: 0 };
    state = "play"; paused = false; $("tpads").hidden = false;
    say(idx === 0 ? "Sol kürek kanoyu sağa, sağ kürek sola çevirir. Birlikte çekin!" : RIVERS[rv].n + ": " + LNAMES[idx]);
  }

  /* ---------- kürek ---------- */
  function stroke(side) {
    if (state !== "play" || !B || L.done || paused) return;
    if (B.cd[side] > 0) return;
    B.cd[side] = .32; B.anim[side] = .32;
    const fx = Math.sin(B.a), fy = -Math.cos(B.a);
    B.vx += fx * 48; B.vy += fy * 48;
    B.w += side === 0 ? 1.35 : -1.35;
    sfx.stroke(side);
    if (!fast) { const sx = B.x + Math.cos(B.a) * (side ? 26 : -26), sy = B.y + Math.sin(B.a) * (side ? 26 : -26); for (let i = 0; i < 6; i++) L.splashes.push({ x: sx, y: sy, vx: rnd(-40, 40), vy: rnd(-40, 40) + 40, t: 0, d: .5 }); }
  }
  function cpu(side, dt) {
    B.cpuT[side] -= dt; if (B.cpuT[side] > 0 || B.cd[side] > 0) return;
    // ileri bakış: nehir ortası, kayalardan kaç
    const ly = B.y - 230; let tx = cx(ly);
    for (const r of L.rocks) { if (r.y < B.y && r.y > B.y - 320) { const d = tx - r.x; if (Math.abs(d) < r.r + 50) tx = r.x + (d >= 0 ? 1 : -1) * (r.r + 60); } }
    const want = Math.atan2(tx - B.x, -(ly - B.y)), err = angDiff(want, B.a + B.w * .25);
    const ok = side === 0 ? err > -.12 : err < .12;
    if (ok) stroke(side); B.cpuT[side] = .05 + Math.random() * .08;
  }

  /* ---------- güncelleme ---------- */
  const keys = {};
  function update(dt) {
    clock += dt;
    if (state !== "play" || paused) return;
    L.t += dt;
    for (let s = 0; s < 2; s++) { B.cd[s] -= dt; B.anim[s] = Math.max(0, B.anim[s] - dt); if (cfg.cpu[s] && !L.done) cpu(s, dt); }
    // akıntı
    const tg = tangent(B.y), cur = (rapidAt(B.y) ? 150 : 62);
    let cvx = tg.x * cur, cvy = tg.y * cur;
    for (const wh of L.whirls) { const dx = B.x - wh.x, dy = B.y - wh.y, d = Math.hypot(dx, dy); if (d < wh.r * 1.6) { const k = (1 - d / (wh.r * 1.6)); cvx += -dy / d * 120 * k - dx / d * 40 * k; cvy += dx / d * 120 * k - dy / d * 40 * k; B.w += 1.6 * k * dt; } }
    // sürtünme (yanlara güçlü, ileri zayıf)
    // kanoya göre ileri ve yan hız: yana kayma çabuk söner (omurga etkisi)
    const fx = Math.sin(B.a), fy = -Math.cos(B.a), rx = B.vx - cvx, ry = B.vy - cvy;
    const nf = (rx * fx + ry * fy) * Math.exp(-.9 * dt);
    const px = -fy, py = fx, nl = (rx * px + ry * py) * Math.exp(-3.5 * dt);
    B.vx = cvx + fx * nf + px * nl; B.vy = cvy + fy * nf + py * nl;
    const sp = Math.hypot(B.vx, B.vy); if (sp > 340) { B.vx *= 340 / sp; B.vy *= 340 / sp; }
    B.w *= Math.exp(-2.6 * dt); B.w = clamp(B.w, -3, 3);
    if (cfg.easy) { const ta = Math.atan2(tg.x, -tg.y); B.w += angDiff(ta, B.a) * 1.1 * dt; }
    B.a += B.w * dt; B.x += B.vx * dt; B.y += B.vy * dt;
    // çarpışmalar
    B.bump = Math.max(0, B.bump - dt);
    const pts = [-26, 0, 26].map((o) => ({ x: B.x + fx * o, y: B.y + fy * o }));
    for (const p of pts) {
      const c = cx(p.y), h = hw(p.y) - 14, d = p.x - c;
      if (Math.abs(d) > h) { const push = (Math.abs(d) - h) * Math.sign(d); B.x -= push; B.vx = -B.vx * .3 - Math.sign(d) * 30; B.w *= .5; hit(); }
      for (const r of L.rocks.concat(L.floes)) { const dx = p.x - r.x, dy = p.y - r.y, dd = Math.hypot(dx, dy), m = r.r + 12; if (dd < m && dd > .01) { const nx = dx / dd, ny = dy / dd; B.x += nx * (m - dd); B.y += ny * (m - dd); const vn = B.vx * nx + B.vy * ny; if (vn < 0) { B.vx -= nx * vn * 1.5; B.vy -= ny * vn * 1.5; } B.w += (p === pts[0] ? 1 : -1) * .8 * Math.sign(nx * fy - ny * fx); if (r.vx !== undefined) { r.vx -= nx * 40; r.vy -= ny * 40; } hit(); } }
    }
    // buz kütleleri hareketi
    for (const f of L.floes) { const t = tangent(f.y); f.vx = lerp(f.vx, t.x * 45, dt * .5); f.vy = lerp(f.vy, t.y * 45, dt * .5); f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * .2; const c = cx(f.y), h = hw(f.y) - f.r; if (Math.abs(f.x - c) > h) f.x = c + Math.sign(f.x - c) * h; }
    // toplama
    for (const c of L.coins) if (!c.got && Math.hypot(c.x - B.x, c.y - B.y) < 40) { c.got = true; L.got++; sfx.coin(); }
    for (const d of L.ducks) if (!d.got && Math.hypot(d.x - B.x, d.y - B.y) < 60) { d.got = true; L.duckN++; sfx.duck(); say("Ördek yavrusu kanoya bindi! (" + L.duckN + "/3)"); }
    for (const s of L.splashes) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; }
    L.splashes = L.splashes.filter((s) => s.t < s.d);
    // sıkışma kurtarıcısı: 3 sn ilerleme yoksa dalga ortaya iter
    if (B.y < (B.bestY || 0) - 40) { B.bestY = B.y; B.bestT = L.t; }
    if (!L.done && L.t - (B.bestT || 0) > 3) { const c = cx(B.y - 60), dx = c - B.x; B.vx += Math.sign(dx) * 140; B.vy -= 120; B.w += angDiff(Math.atan2(tangent(B.y).x, -tangent(B.y).y), B.a) * 2; B.bestT = L.t - 1.5; say("Bir dalga sizi kurtardı!"); if (!fast) sfx.splash(); }
    if (!L.done && B.y < -L.len) finish();
    if (L.done) L.doneT += dt;
  }
  function hit() { if (B.bump > 0) return; B.bump = .5; L.bumps++; sfx.bump(); if (!fast) for (let i = 0; i < 8; i++) L.splashes.push({ x: B.x, y: B.y, vx: rnd(-90, 90), vy: rnd(-90, 90), t: 0, d: .5 }); }
  function finish() {
    L.done = true; L.doneT = 0;
    const coinF = L.got / Math.max(1, L.coins.length); let st = 1; if (coinF >= .6) st++; if (L.duckN >= 3) st++;
    L.stars = st; L.coinF = coinF;
    cfg.stars[L.idx] = Math.max(cfg.stars[L.idx] || 0, st); cfg.best[L.idx] = Math.min(cfg.best[L.idx] || 999, Math.round(L.t)); save();
    sfx.win(); say(st === 3 ? "Muhteşem kürek! Bütün ördekler kurtuldu!" : "Varış! Harika bir takımsınız!");
  }

  /* ---------- çizim ---------- */
  let bubble = null; function say(t) { bubble = { t, time: clock }; }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, stroke) { ctx.font = "700 " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = "rgba(20,40,60,.75)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  const OL = "#2A2030";
  function circ(x, y, r, col, st) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); if (st !== false) { ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); } }
  function drawRiver() {
    const R = L.R, camY = B.y - 400, sy = (y) => y - camY;
    // kıyı zemini
    ctx.fillStyle = R.bank; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = R.bank2; for (let i = 0; i < 40; i++) { const y = ((i * 97 - camY * 1) % (H + 60) + H + 60) % (H + 60) - 30; ctx.beginPath(); ctx.ellipse((i * 211) % W, y, 26, 10, 0, 0, TAU); ctx.fill(); }
    // su
    ctx.beginPath(); for (let y = -20; y <= H + 20; y += 10) { const wy = y + camY; ctx.lineTo(cx(wy) - hw(wy), y); } for (let y = H + 20; y >= -20; y -= 10) { const wy = y + camY; ctx.lineTo(cx(wy) + hw(wy), y); } ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, R.water2); g.addColorStop(.5, R.water); g.addColorStop(1, R.water2); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = R.ice ? "#FFFFFF" : "#E8D8A0"; ctx.lineWidth = 6; ctx.stroke();
    // akıntı çizgileri
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const ph = (i * 53 + clock * 70) % (H + 40); const y = H + 20 - ph, wy = y + camY, x = cx(wy) + Math.sin(i * 2.3) * hw(wy) * .7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tangent(wy).x * 18, y - 18); ctx.stroke(); }
    // akıntılı bölgeler
    for (const r of L.rapids) { if (sy(r.y0) < -50 || sy(r.y1) > H + 50) continue; ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3; for (let y = r.y0; y > r.y1; y -= 22) { const s = sy(y); if (s < -10 || s > H + 10) continue; for (let k = -3; k <= 3; k++) { const x = cx(y) + k * hw(y) / 4 + Math.sin(clock * 6 + y + k) * 8; ctx.beginPath(); ctx.moveTo(x - 10, s); ctx.quadraticCurveTo(x, s - 6, x + 10, s); ctx.stroke(); } } txt("≈ Akıntı ≈", cx(r.y0), sy(r.y0) - 10, 16, "#fff", "center", 4); }
    // girdaplar
    for (const wh of L.whirls) { const s = sy(wh.y); if (s < -100 || s > H + 100) continue; ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3; ctx.beginPath(); for (let a = 0; a < 18; a += .3) { const r = wh.r * (1 - a / 18); ctx.lineTo(wh.x + Math.cos(a + clock * 3) * r, s + Math.sin(a + clock * 3) * r); } ctx.stroke(); }
    // kıyı süsleri
    for (const d of L.deco) { const s = sy(d.y); if (s < -60 || s > H + 60) continue; const x = cx(d.y) + d.s * (hw(d.y) + d.d); if (L.rvi === 0) { circ(x, s, 22 * d.sz, d.k > .5 ? "#3E8E3A" : "#2E7A30", false); circ(x - 6 * d.sz, s - 6 * d.sz, 10 * d.sz, "rgba(255,255,255,.12)", false); } else if (L.rvi === 1) { ctx.fillStyle = d.k > .5 ? "#A85A2A" : "#C8784A"; ctx.beginPath(); ctx.ellipse(x, s, 30 * d.sz, 18 * d.sz, d.k, 0, TAU); ctx.fill(); } else { if (d.k > .6) { ctx.fillStyle = "#3E6A5A"; ctx.beginPath(); ctx.moveTo(x, s - 26 * d.sz); ctx.lineTo(x - 16 * d.sz, s + 12 * d.sz); ctx.lineTo(x + 16 * d.sz, s + 12 * d.sz); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x, s - 26 * d.sz); ctx.lineTo(x - 7 * d.sz, s - 10 * d.sz); ctx.lineTo(x + 7 * d.sz, s - 10 * d.sz); ctx.fill(); } else { circ(x, s, 14 * d.sz, "#E0EAF4", false); } } }
    // bitiş iskelesi
    { const s = sy(-L.len); if (s > -80 && s < H + 80) { ctx.fillStyle = "#A8703A"; ctx.fillRect(cx(-L.len) - hw(-L.len), s - 8, hw(-L.len) * 2, 16); for (let x = -hw(-L.len); x < hw(-L.len); x += 40) { ctx.fillStyle = (Math.floor(x / 40) % 2) ? "#fff" : "#2A2030"; ctx.fillRect(cx(-L.len) + x, s - 26, 40, 12); } txt("VARIŞ", cx(-L.len), s - 44, 26, "#fff", "center", 5); } }
    // kayalar ve kütükler
    for (const r of L.rocks) { const s = sy(r.y); if (s < -40 || s > H + 40) continue; if (r.log) { circ(r.x, s, r.r, "#8A5A30"); ctx.strokeStyle = "#6A4020"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, s, r.r * .5, 0, TAU); ctx.stroke(); } else { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.ellipse(r.x, s + 4, r.r + 8 + Math.sin(clock * 4 + r.x) * 2, r.r * .7 + 6, 0, 0, TAU); ctx.fill(); circ(r.x, s, r.r, L.R.rock); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.arc(r.x - r.r * .3, s - r.r * .3, r.r * .35, 0, TAU); ctx.fill(); } }
    for (const f of L.floes) { const s = sy(f.y); if (s < -50 || s > H + 50) continue; ctx.save(); ctx.translate(f.x, s); ctx.rotate(f.rot); ctx.fillStyle = "#F4FAFF"; ctx.strokeStyle = "#A8C8E0"; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, rr2 = f.r * (.8 + (k % 3) * .12); ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    // altınlar
    for (const c of L.coins) { if (c.got) continue; const s = sy(c.y); if (s < -20 || s > H + 20) continue; const k = Math.abs(Math.cos(clock * 3 + c.y)); ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.ellipse(c.x, s, 10 * k + 2, 11, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "#B08A10"; ctx.lineWidth = 2; ctx.stroke(); }
    // ördekler
    for (const d of L.ducks) { if (d.got) continue; const s = sy(d.y) + Math.sin(clock * 3 + d.ph) * 3; if (s < -30 || s > H + 30) continue; duck(d.x, s, 1.2); ctx.strokeStyle = "rgba(255,255,255," + (.4 + .3 * Math.sin(clock * 5)) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(d.x, s, 26, 0, TAU); ctx.stroke(); }
    // kano
    canoe(B.x, sy(B.y), B.a);
    for (const p of L.splashes) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.d); circ(p.x, sy(p.y), 4, "#FFFFFF", false); } ctx.globalAlpha = 1;
  }
  function duck(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#FFE066"; ctx.beginPath(); ctx.ellipse(0, 2, 10, 7, 0, 0, TAU); ctx.fill(); circ(5, -6, 6, "#FFE066", false); ctx.fillStyle = "#F2803A"; ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(16, -4); ctx.lineTo(10, -2); ctx.fill(); circ(7, -8, 1.4, "#1A1010", false); ctx.restore(); }
  function kid(x, y, shirt, hair, ph, side, anim) {
    circ(x, y, 9, shirt); circ(x, y - 2, 7, "#F3C49B"); ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(x, y - 3, 7.5, Math.PI * .9, Math.PI * 2.1); ctx.fill();
    // kürek
    const k = anim > 0 ? Math.sin((1 - anim / .32) * Math.PI) : 0, sd = side ? 1 : -1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sd * (.5 - k * .9)); ctx.strokeStyle = "#8A5A30"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-sd * 12, 0); ctx.lineTo(sd * 34, 0); ctx.stroke(); ctx.fillStyle = shirt; ctx.beginPath(); ctx.ellipse(sd * 38, 0, 9, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  function canoe(x, y, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = "rgba(0,40,80,.25)"; ctx.beginPath(); ctx.ellipse(4, 6, 20, 44, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#E8703A"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -46); ctx.quadraticCurveTo(20, -20, 17, 18); ctx.quadraticCurveTo(12, 42, 0, 46); ctx.quadraticCurveTo(-12, 42, -17, 18); ctx.quadraticCurveTo(-20, -20, 0, -46); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#8A4A20"; ctx.beginPath(); ctx.ellipse(0, 0, 11, 34, 0, 0, TAU); ctx.fill();
    // ördek yolcular
    for (let i = 0; i < L.duckN; i++) duck(-4 + (i % 2) * 6, -4 + i * 6, .7);
    kid(0, -20, "#E8463F", "#5A3A1E", 0, 0, B.anim[0]);
    kid(0, 22, "#2E86DE", "#8A5A2E", 0, 1, B.anim[1]);
    ctx.restore();
  }
  const btns = [];
  function btn(x, y, w, h, label, fn, o) { o = o || {}; btns.push({ x, y, w, h, fn }); rr(x, y + 4, w, h, h / 2.4); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fill(); rr(x, y, w, h, h / 2.4); ctx.fillStyle = o.bg || "#FFD23F"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); txt(label, x + w / 2, y + h / 2 + 2, o.fs || 20, o.fg || "#5A3A00"); }
  function drawHud() {
    rr(12, 10, 330, 46, 23); ctx.fillStyle = "rgba(255,255,255,.88)"; ctx.fill();
    ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.arc(38, 33, 10, 0, TAU); ctx.fill(); txt(L.got + "/" + L.coins.length, 56, 34, 18, "#8A6A10", "left");
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < L.duckN ? 1 : .3; duck(170 + i * 34, 36, 1.1); } ctx.globalAlpha = 1;
    txt(Math.floor(L.t) + " sn", 300, 34, 16, "#3A5A7A");
    // ilerleme
    const f = clamp(-B.y / L.len, 0, 1); rr(W - 34, 70, 14, 380, 7); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fill(); rr(W - 34, 70 + 380 * (1 - f), 14, 380 * f, 7); ctx.fillStyle = "#4CAF50"; ctx.fill(); txt("🏁", W - 27, 56, 18, "#fff");
    txt((L.idx + 1) + ". " + LNAMES[L.idx], W - 50, 32, 18, "#fff", "right", 4);
    // oyuncu etiketleri
    const lab = (s, x) => { const on = B.anim[s] > 0; rr(x, H - 56, 210, 44, 22); ctx.fillStyle = on ? (s ? "#2E86DE" : "#E8463F") : "rgba(20,40,60,.6)"; ctx.fill(); txt((s ? "Sağ: " : "Sol: ") + (cfg.cpu[s] ? "🤖 Bilgisayar" : cfg.names[s]) + (cfg.cpu[s] ? "" : s ? "  (L / Enter)" : "  (A / F)"), x + 105, H - 33, 14, "#fff"); };
    lab(0, 14); lab(1, W - 260);
    if (bubble && clock - bubble.time < 4) { const a = clock - bubble.time; ctx.globalAlpha = Math.min(1, (4 - a) / .5); ctx.font = "700 18px Fredoka, Rubik, sans-serif"; const w = ctx.measureText(bubble.t).width + 50; rr(W / 2 - w / 2, 70, w, 40, 20); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fill(); txt(bubble.t, W / 2, 91, 18, "#1E4A6A"); ctx.globalAlpha = 1; }
    if (paused) { ctx.fillStyle = "rgba(20,40,60,.5)"; ctx.fillRect(0, 0, W, H); txt("Duraklatıldı", W / 2, H / 2, 44, "#fff", "center", 6); }
    if (L.done && L.doneT > 1) drawEnd();
  }
  function drawEnd() {
    btns.length = 0;
    ctx.fillStyle = "rgba(20,40,60,.45)"; ctx.fillRect(0, 0, W, H);
    rr(220, 100, 520, 400, 28); ctx.fillStyle = "#FFFBEE"; ctx.fill(); ctx.strokeStyle = "#2E9AC8"; ctx.lineWidth = 6; ctx.stroke();
    txt("Varış!", W / 2, 146, 40, "#2E9AC8");
    const a = L.doneT - 1;
    for (let i = 0; i < 3; i++) { const on = i < L.stars && a > .3 + i * .3; star(W / 2 - 70 + i * 70, 210, on ? 28 : 24, on ? "#FFD23F" : "#E4E4E4"); }
    txt("Altın: " + L.got + " / " + L.coins.length + (L.coinF >= .6 ? "  ✓" : "  (%60 lazım)"), W / 2, 270, 18, "#5A3A2A");
    txt("Ördek yavrusu: " + L.duckN + " / 3" + (L.duckN >= 3 ? "  ✓" : ""), W / 2, 300, 18, "#5A3A2A");
    txt("Süre: " + Math.round(L.t) + " sn · Çarpma: " + L.bumps, W / 2, 330, 16, "#7A6A5A");
    txt(cfg.names[0] + " ve " + cfg.names[1] + " harika bir takım!", W / 2, 362, 16, "#2E9AC8");
    if (L.idx < 8) btn(W / 2 + 20, 400, 200, 62, "Sonraki ▶", () => { sfx.tap(); buildLevel(L.idx + 1); }, { bg: "#4CAF50", fg: "#fff", fs: 24 });
    btn(L.idx < 8 ? W / 2 - 220 : W / 2 - 210, 400, 100, 62, "↻", () => { sfx.tap(); buildLevel(L.idx); }, { fs: 28 });
    btn(L.idx < 8 ? W / 2 - 110 : W / 2 + 10, 400, L.idx < 8 ? 110 : 200, 62, L.idx < 8 ? "Harita" : "Harita", () => { sfx.tap(); toMap(); }, { bg: "#5BB4EA", fg: "#fff", fs: 20 });
  }
  function star(x, y, r, col) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = "#C88A00"; ctx.lineWidth = 2; ctx.stroke(); }
  const NODES = []; for (let i = 0; i < 9; i++) { const r = Math.floor(i / 3), j = i % 3; NODES.push({ x: 200 + r * 280 + (j - 1) * 66, y: 300 + Math.sin(i * 1.3) * 40 + (j === 1 ? -36 : 0) }); }
  function drawMap() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8ADCF8"); g.addColorStop(1, "#5AB46A"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    txt("Kano Macerası", W / 2, 50, 44, "#fff", "center", 8); txt("Bir nehir bölümü seç!", W / 2, 90, 18, "#FFF6C8", "center", 5);
    // nehir yolu
    ctx.strokeStyle = "#3AA8D8"; ctx.lineWidth = 34; ctx.lineCap = "round"; ctx.beginPath(); NODES.forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x - 60, n.y + 20)); ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; ctx.setLineDash([10, 12]); ctx.beginPath(); NODES.forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x - 60, n.y + 20)); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = "butt";
    RIVERS.forEach((R, r) => txt(R.n, 200 + r * 280, 400, 18, "#fff", "center", 5));
    NODES.forEach((n, i) => { const un = unlocked(i), st = cfg.stars[i] || 0; btns.push({ x: n.x - 28, y: n.y - 28, w: 56, h: 56, fn: () => { if (un) { sfx.tap(); buildLevel(i); } else sfx.no(); } }); circ(n.x, n.y, 26, !un ? "#9AA8B8" : st ? "#4CAF50" : "#FFD23F"); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); txt(un ? String(i + 1) : "🔒", n.x, n.y + 2, un ? 22 : 16, st ? "#fff" : "#5A3A00"); for (let k = 0; k < st; k++) star(n.x - 16 + k * 16, n.y + 38, 7, "#FFD23F"); });
    // ayarlar
    const tg = (x, y, w, label, on, fn) => btn(x, y, w, 50, label, fn, { bg: on ? "#FFD23F" : "#FFFFFF", fs: 16 });
    tg(30, H - 80, 250, "Sol (öndeki): " + (cfg.cpu[0] ? "🤖 Bilgisayar" : "👤 " + cfg.names[0]), !cfg.cpu[0], () => { cfg.cpu[0] = !cfg.cpu[0]; if (cfg.cpu[0] && cfg.cpu[1]) cfg.cpu[1] = false; save(); sfx.tap(); });
    tg(290, H - 80, 250, "Sağ (arkadaki): " + (cfg.cpu[1] ? "🤖 Bilgisayar" : "👤 " + cfg.names[1]), !cfg.cpu[1], () => { cfg.cpu[1] = !cfg.cpu[1]; if (cfg.cpu[0] && cfg.cpu[1]) cfg.cpu[0] = false; save(); sfx.tap(); });
    tg(550, H - 80, 190, cfg.easy ? "⭐ Kolay: açık" : "Kolay: kapalı", cfg.easy, () => { cfg.easy = !cfg.easy; save(); sfx.tap(); });
    rr(760, H - 80, 170, 50, 25); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fill(); star(790, H - 55, 14, "#FFD23F"); txt(totalStars() + " / 27", 812, H - 54, 20, "#C88A00", "left");
    canoeMini(NODES[Math.max(0, [...Array(9).keys()].filter(unlocked).pop())]);
  }
  function canoeMini(n) { ctx.save(); ctx.translate(n.x - 4, n.y - 52 + Math.sin(clock * 3) * 4); ctx.rotate(.3); ctx.scale(.6, .6); ctx.fillStyle = "#E8703A"; ctx.beginPath(); ctx.ellipse(0, 0, 16, 40, 0, 0, TAU); ctx.fill(); circ(0, -14, 8, "#E8463F"); circ(0, 16, 8, "#2E86DE"); ctx.restore(); }
  function render() {
    btns.length = 0;
    if (state === "play" && L) { drawRiver(); drawHud(); } else drawMap();
  }
  function toMap() { state = "map"; L = null; $("tpads").hidden = true; paused = false; }

  /* ---------- giriş ---------- */
  const K0 = ["KeyA", "KeyF", "KeyS", "KeyD"], K1 = ["KeyL", "Enter", "NumpadEnter", "ArrowRight", "ArrowLeft", "KeyK"];
  addEventListener("keydown", (e) => {
    if (K0.includes(e.code) || K1.includes(e.code) || e.code === "Space") e.preventDefault();
    if (e.repeat) return; audio();
    if (K0.includes(e.code) && !cfg.cpu[0]) stroke(0);
    if (K1.includes(e.code) && !cfg.cpu[1]) stroke(1);
    if ((e.code === "KeyP" || e.code === "Escape") && state === "play") togglePause();
  });
  document.querySelectorAll(".pad").forEach((b) => { const s = +b.dataset.p; b.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); if (!cfg.cpu[s]) stroke(s); b.classList.add("on"); }); const off = () => b.classList.remove("on"); b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("pointerleave", off); });
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener("pointerdown", (e) => {
    audio(); const p = cpos(e);
    const b = btns.slice().reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) { b.fn(); return; }
    // dokunmatik: ekranın sol yarısı sol kürek, sağ yarısı sağ kürek
    if (state === "play" && e.pointerType !== "mouse") { const s = p.x < W / 2 ? 0 : 1; if (!cfg.cpu[s]) stroke(s); }
  });
  function togglePause() { if (state !== "play") return; paused = !paused; $("pauseBtn").setAttribute("aria-pressed", paused); }
  $("pauseBtn").onclick = () => { audio(); togglePause(); };
  $("mapBtn").onclick = () => { audio(); sfx.tap(); toMap(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);
  document.addEventListener("visibilitychange", () => { if (document.hidden && state === "play" && !paused && L && !L.done) togglePause(); });

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.04, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__km = {
    get L() { return L; }, get B() { return B; }, cfg: () => cfg, buildLevel, toMap, update, render, stroke, setFast(v) { fast = v; },
    // iki bilgisayar kürekçiyle otomatik oyna
    auto(idx, easy) {
      const old = { cpu: cfg.cpu.slice(), easy: cfg.easy }; cfg.cpu = [true, true]; cfg.easy = easy; fast = true; buildLevel(idx);
      let t = 0; while (!L.done && t < 300) { update(1 / 60); t += 1 / 60; }
      fast = false; const r = { done: L.done, t: Math.round(t), bumps: L.bumps, coins: L.got + "/" + L.coins.length, ducks: L.duckN, stars: L.stars };
      cfg.cpu = old.cpu; cfg.easy = old.easy; return r;
    }
  };
})();
