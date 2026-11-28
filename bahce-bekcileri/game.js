/* Bahçe Bekçileri — iki kardeş için ortak bahçe savunması */
(function () {
  "use strict";
  const W = 960, H = 600, TAU = Math.PI * 2, OL = "#2A1A10", WAVES = 8;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"); let ctx = cv.getContext("2d");
  const SAVE = "bahce-bekcileri";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const COLS = ["#E8463F", "#2E86DE"];

  /* ---------- haritalar ---------- */
  const MAPS = [
    { n: "Sebze Bahçesi", d: "2 yol · salyangoz, fare, tavşan", paths: [[[0, 130], [200, 130], [290, 250], [520, 250], [640, 300], [790, 300]], [[0, 470], [190, 470], [310, 400], [560, 400], [680, 330], [790, 310]]], pads: [[140, 210], [300, 170], [420, 180], [420, 320], [580, 330], [250, 330], [200, 400], [690, 230], [700, 410], [450, 470]], types: ["salyangoz", "fare", "tavsan"], crows: 0 },
    { n: "Meyve Bahçesi", d: "3 yol · köstebek ve kargalar", paths: [[[420, 40], [420, 170], [600, 200], [790, 280]], [[0, 300], [240, 300], [400, 280], [560, 330], [790, 310]], [[0, 560], [160, 520], [360, 470], [600, 420], [790, 330]]], pads: [[330, 120], [510, 130], [660, 190], [160, 240], [320, 360], [470, 370], [660, 380], [250, 450], [480, 520], [130, 380]], types: ["salyangoz", "fare", "kostebek", "tavsan"], crows: 1 },
    { n: "Çiçek Serası", d: "3 yol · hepsi birden, dev kirpi", paths: [[[250, 40], [250, 180], [470, 180], [620, 260], [790, 290]], [[0, 330], [210, 330], [420, 300], [790, 305]], [[300, 600], [300, 470], [520, 450], [650, 350], [790, 320]]], pads: [[160, 120], [360, 110], [530, 120], [360, 240], [560, 250], [150, 410], [400, 390], [570, 370], [420, 520], [700, 420], [700, 210]], types: ["salyangoz", "fare", "kostebek", "tavsan"], crows: 2 }
  ];
  const GARDEN = { x: 800, y: 180, w: 150, h: 260 };
  const SHED = { x: 640, y: 500 };
  const ITEMS = [
    { k: "fiskiye", n: "Fıskiye", cost: 20, x: 600, y: 535 }, { k: "korkuluk", n: "Korkuluk", cost: 15, x: 652, y: 535 }, { k: "kedi", n: "Kedi", cost: 30, x: 704, y: 535 },
    { k: "kovan", n: "Arı Kovanı", cost: 35, x: 756, y: 535 }, { k: "alet", n: "Alet Çantası", cost: 25, x: 808, y: 535 }
  ];
  const EN = {
    salyangoz: { hp: 30, sp: 26, eat: 1, seeds: 3, r: 16 }, fare: { hp: 13, sp: 72, eat: 1, seeds: 2, r: 12 }, kostebek: { hp: 26, sp: 40, eat: 1, seeds: 4, r: 14 },
    tavsan: { hp: 34, sp: 54, eat: 2, seeds: 5, r: 15 }, karga: { hp: 18, sp: 58, eat: 1, seeds: 3, r: 14, fly: 1 }, kirpi: { hp: 520, sp: 20, eat: 3, seeds: 40, r: 30, boss: 1 }
  };

  /* ---------- kayıt ---------- */
  let SV = { stars: [0, 0, 0], cfg: { n0: "Enes", n1: "Egemen", cpu: false, easy: true } };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.stars) SV = Object.assign(SV, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(SV)); } catch (e) {} };

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .4; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 12) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast || sN++ > 12) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    bonk() { tone(260, .1, "square", .07, 0, 130); noise(.06, .08, 900); }, seed() { tone(1100 + rnd(0, 300), .06, "sine", .05); }, pick() { tone(660, .08, "triangle", .07); tone(990, .1, "triangle", .06, now() + .06); },
    build() { noise(.15, .1, 600, 1.5); const t = now(); [523, 659, 784].forEach((f, i) => tone(f, .14, "triangle", .08, t + .08 + i * .06)); }, up() { const t = now(); [659, 880, 1175].forEach((f, i) => tone(f, .14, "square", .05, t + i * .06)); },
    spray() { noise(.12, .04, 4500, 1); }, meow() { tone(700, .25, "triangle", .06, 0, 500); }, buzz() { tone(220 + rnd(0, 40), .15, "sawtooth", .02); }, crow() { tone(420, .15, "square", .04, 0, 300); },
    eat() { noise(.12, .12, 700, 2); tone(180, .2, "square", .06, 0, 100); }, die() { tone(500, .12, "triangle", .05, 0, 200); }, no() { tone(180, .15, "square", .05); },
    wave() { const t = now(); [392, 523, 659].forEach((f, i) => tone(f, .2, "square", .06, t + i * .1)); }, win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .4], [784, .6], [1047, .72]].forEach(([f, d]) => { tone(f, .28, "triangle", .11, t + d); tone(f / 2, .28, "sine", .05, t + d); }); }, lose() { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, .35, "triangle", .09, t + i * .2)); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 120, lead: [72, 0, 76, 0, 79, 0, 76, 0, 77, 0, 74, 0, 72, 0, 0, 0, 72, 0, 76, 0, 79, 81, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0], bass: [48, 0, 55, 0, 48, 0, 55, 0, 41, 0, 48, 0, 41, 0, 48, 0, 48, 0, 55, 0, 45, 0, 52, 0, 43, 0, 50, 0, 48, 0, 43, 0] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || !G || G.over || paused) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.4, "triangle", .028, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d, "triangle", .05, mNext, 0, mus); mStep++; mNext += d; } }, 90);

  /* ---------- yol yardımcıları ---------- */
  function buildPath(pts) { const seg = []; let L = 0; for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], l = Math.hypot(x2 - x1, y2 - y1); seg.push({ x1, y1, x2, y2, l, s: L }); L += l; } return { pts, seg, L }; }
  function pathPos(P, s) { s = clamp(s, 0, P.L); for (const g of P.seg) if (s <= g.s + g.l) { const t = (s - g.s) / g.l; return { x: g.x1 + (g.x2 - g.x1) * t, y: g.y1 + (g.y2 - g.y1) * t }; } const g = P.seg[P.seg.length - 1]; return { x: g.x2, y: g.y2 }; }

  /* ---------- durum ---------- */
  let G = null, paused = false, cfg = SV.cfg;
  function startMap(mi) {
    const M = MAPS[mi];
    G = { mi, M, paths: M.paths.map(buildPath), pads: M.pads.map(([x, y]) => ({ x, y, h: null })), veg: [], seeds: 45 + mi * 30, wave: 0, waveT: 8, spawnQ: [], spawnT: 0, enemies: [], bees: [], drops: [], fx: [], floats: [], sprays: [], over: false, banner: null, t: 0,
      players: [0, 1].map((i) => ({ i, x: 560 + i * 60, y: 470, vx: 0, vy: 0, carry: null, cd: 0, face: 1, walk: 0, name: cfg["n" + i] || (i ? "Egemen" : "Enes"), cpu: i === 1 && cfg.cpu, easy: i === 1 && cfg.easy, bonkT: 0, task: null })) };
    for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) G.veg.push({ x: GARDEN.x + 40 + c * 66, y: GARDEN.y + 34 + r * 48, kind: (r + c) % 3, alive: true, wob: 0 });
    bg = renderBg(M); $("setup").hidden = true; $("card").hidden = true; paused = false; banner(M.n + "! İlk dalga 8 saniye sonra.");
  }
  function planWave() {
    const w = G.wave, m = G.mi, M = G.M, n = 8 + w * 3 + m * 6, types = M.types.filter((t, i) => i <= Math.min(M.types.length - 1, Math.floor((w - 1) / 2) + (m > 0 ? 1 : 0)));
    const q = []; for (let i = 0; i < n; i++) q.push({ k: pick(types), p: i % G.paths.length, d: .9 + Math.random() * .8 - w * .04 });
    if (M.crows) for (let i = 0; i < Math.floor(w * M.crows * .8); i++) q.splice(Math.floor(Math.random() * q.length), 0, { k: "karga", d: .8 });
    if (w === WAVES) q.push({ k: "kirpi", p: 0, d: 2 });
    if (w >= 6 && m === 2) q.push({ k: "kirpi", p: 1, d: 3 });
    G.spawnQ = q; G.spawnT = 1; sfx.wave(); banner("Dalga " + w + "/" + WAVES + (w === WAVES ? " · Dev Kirpi geliyor!" : ""));
  }
  function spawn(o) {
    const d = EN[o.k], mul = 1 + (G.wave - 1) * .36 + G.mi * 1.0, e = { k: o.k, hp: d.hp * mul, max: d.hp * mul, sp: d.sp * (1 + G.mi * .12), r: d.r, eat: d.eat, seeds: d.seeds, fly: !!d.fly, boss: !!d.boss, s: 0, p: o.p, x: 0, y: 0, slow: 0, stun: 0, ph: rnd(0, 6), under: false, hitT: 0 };
    if (e.fly) { const side = Math.random() < .5; e.x = side ? -20 : rnd(100, 700); e.y = side ? rnd(80, 520) : -20; const tv = G.veg.filter((v) => v.alive); const t = tv.length ? pick(tv) : { x: 870, y: 300 }; e.tx = t.x; e.ty = t.y; }
    else { const P = G.paths[e.p % G.paths.length]; const pp = pathPos(P, 0); e.x = pp.x; e.y = pp.y; }
    G.enemies.push(e);
  }

  /* ---------- girdi ---------- */
  const keys = {}, stickV = [{ x: 0, y: 0 }, { x: 0, y: 0 }], actP = [0, 0];
  const KM = { KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0], ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0] };
  addEventListener("keydown", (e) => { if (e.target && e.target.tagName === "INPUT") return; if (KM[e.code] || ["KeyF", "Space", "Enter", "KeyL", "NumpadEnter"].includes(e.code)) e.preventDefault(); if (!keys[e.code]) { if (e.code === "KeyF" || e.code === "Space") actP[0]++; if (e.code === "Enter" || e.code === "KeyL" || e.code === "NumpadEnter") actP[1]++; } keys[e.code] = true; if ((e.code === "KeyP" || e.code === "Escape") && G && !G.over) paused = !paused; });
  addEventListener("keyup", (e) => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  function vec(i) { let x = 0, y = 0; for (const k in KM) if (keys[k] && KM[k][0] === i) { x += KM[k][1]; y += KM[k][2]; } x += stickV[i].x; y += stickV[i].y; const m = Math.hypot(x, y); return m > 1 ? { x: x / m, y: y / m } : { x, y }; }
  document.querySelectorAll(".stick").forEach((el) => { const i = +el.dataset.p, knob = el.querySelector("i"); let id = null;
    const set = (e) => { const r = el.getBoundingClientRect(); if (!r.width) return; let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } stickV[i] = { x: dx, y: dy }; knob.style.transform = "translate(" + dx * 60 + "%," + dy * 60 + "%)"; };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); id = e.pointerId; try { el.setPointerCapture(id); } catch (x) {} set(e); });
    el.addEventListener("pointermove", (e) => { if (e.pointerId === id) set(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; stickV[i] = { x: 0, y: 0 }; knob.style.transform = ""; }; el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); });
  document.querySelectorAll(".act").forEach((b) => { const i = +b.dataset.p; b.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); actP[i]++; b.classList.add("on"); }); const off = () => b.classList.remove("on"); b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("pointerleave", off); });

  /* ---------- eylemler ---------- */
  const helperAt = (p, r) => G.pads.find((q) => q.h && Math.hypot(q.x - p.x, q.y - p.y) < (r || 40));
  function act(p) {
    if (p.carry) {
      const pad = G.pads.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 38);
      if (p.carry === "alet") { const h = helperAt(p, 44); if (h && h.h.lv < 3) { h.h.lv++; p.carry = null; sfx.up(); burstAt(h.x, h.y, ["#FFD23F", "#fff"], 14); floatT(h.x, h.y - 40, "Seviye " + h.h.lv + "!", "#FFE14A"); return; } if (h) { floatT(h.x, h.y - 40, "En üst seviye", "#fff"); return; } }
      else if (pad && !pad.h) { pad.h = { k: p.carry, lv: 1, cd: 0, a: 0, anim: 0 }; p.carry = null; sfx.build(); burstAt(pad.x, pad.y, ["#8BD96A", "#fff", "#C8A060"], 16); return; }
      if (Math.hypot(p.x - SHED.x - 60, p.y - 540) < 120) { const it = ITEMS.find((q) => q.k === p.carry); G.seeds += it.cost; p.carry = null; sfx.pick(); floatT(p.x, p.y - 40, "Geri kondu", "#fff"); return; }
      floatT(p.x, p.y - 44, p.carry === "alet" ? "Bir yardımcıya götür" : "Taş kürsüye götür", "#fff"); sfx.no(); return;
    }
    const it = ITEMS.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 30);
    if (it) { if (G.seeds >= it.cost) { G.seeds -= it.cost; p.carry = it.k; sfx.pick(); } else { floatT(p.x, p.y - 44, it.cost + " tohum lazım", "#FFB0A0"); sfx.no(); } return; }
    // vur
    const R = p.easy ? 64 : 50; let best = null, bd = R; for (const e of G.enemies) { if (e.dead || e.under) continue; const d = Math.hypot(e.x - p.x, e.y - p.y) - e.r; if (d < bd) { bd = d; best = e; } }
    if (best && p.cd <= 0) { p.cd = .32; p.bonkT = .2; hurt(best, p.easy ? 11 : 9); best.stun = .6; sfx.bonk(); burstAt(best.x, best.y, ["#fff", "#FFE14A"], 6); } else if (!best) p.bonkT = .15;
  }
  function hurt(e, d) { if (e.dead) return; e.hp -= d; e.hitT = .12; if (e.hp <= 0) { e.dead = true; sfx.die(); burstAt(e.x, e.y, ["#fff", "#C8A060", "#8BD96A"], 10); const n = Math.ceil(e.seeds / 2); for (let k = 0; k < n; k++) G.drops.push({ x: e.x + rnd(-14, 14), y: e.y + rnd(-14, 14), v: e.seeds * .75 / n, t: 0 }); } }

  /* ---------- güncelleme ---------- */
  function update(dt) {
    if (!G || G.over || paused || !$("card").hidden) return; G.t += dt;
    if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
    // dalga akışı
    if (!G.spawnQ.length && !G.enemies.length) { if (G.wave >= WAVES) { endMap(true); return; } G.waveT -= dt; if (G.waveT <= 0) { G.wave++; planWave(); } }
    if (G.spawnQ.length) { G.spawnT -= dt; if (G.spawnT <= 0) { const o = G.spawnQ.shift(); spawn(o); G.spawnT = Math.max(.35, o.d); if (!G.spawnQ.length) G.waveT = 7; } }
    // oyuncular
    for (const p of G.players) {
      p.cd -= dt; p.bonkT = Math.max(0, p.bonkT - dt);
      let v = p.cpu ? cpu(p) : vec(p.i); const sp = 200; p.x = clamp(p.x + v.x * sp * dt, 16, W - 16); p.y = clamp(p.y + v.y * sp * dt, 56, H - 14); if (Math.abs(v.x) > .1) p.face = Math.sign(v.x); if (Math.hypot(v.x, v.y) > .1) p.walk += dt * 12;
      if (actP[p.i] > 0) { actP[p.i] = 0; if (!p.cpu) act(p); }
      // tohum toplama
      for (const s of G.drops) { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < 90) { s.x += (p.x - s.x) * dt * 6; s.y += (p.y - s.y) * dt * 6; } if (d < 20 && !s.got) { s.got = 1; G.seeds += s.v; sfx.seed(); } }
    }
    G.drops = G.drops.filter((s) => !s.got); for (const s of G.drops) s.t += dt;
    // yardımcılar
    for (const pad of G.pads) { const h = pad.h; if (!h) continue; h.cd -= dt; h.anim = Math.max(0, h.anim - dt); const lv = h.lv;
      if (h.k === "fiskiye") { const R = 100 + lv * 15; h.a += dt * 2; if (h.cd <= 0) { const tg = G.enemies.filter((e) => !e.dead && !e.fly && !e.under && Math.hypot(e.x - pad.x, e.y - pad.y) < R + e.r); if (tg.length) { h.cd = .8; for (const e of tg) { hurt(e, 4 + lv * 3); if (!e.boss) e.s = Math.max(0, e.s - 14); } G.sprays.push({ x: pad.x, y: pad.y, R, t: 0 }); sfx.spray(); } } }
      if (h.k === "korkuluk") { const R = 110 + lv * 22; if (h.cd <= 0) { h.cd = .5; for (const e of G.enemies) if (!e.dead && Math.hypot(e.x - pad.x, e.y - pad.y) < R + e.r) { e.slow = Math.max(e.slow, .6); if (e.fly) { hurt(e, 2 + lv * 2); } } } }
      if (h.k === "kedi") { const R = 82 + lv * 15; if (h.cd <= 0) { let tg = null, bd = 1e9; for (const e of G.enemies) { if (e.dead || e.fly) continue; const d = Math.hypot(e.x - pad.x, e.y - pad.y); if (d < R + e.r && d < bd) { bd = d; tg = e; } } if (tg) { h.cd = 1.7 - lv * .2; h.anim = .35; h.tx = tg.x; h.ty = tg.y; hurt(tg, 14 + lv * 13); tg.stun = .5; if (tg.under) tg.under = false; sfx.meow(); } } }
      if (h.k === "kovan") { const R = 150 + lv * 20; if (h.cd <= 0) { let tg = null, bd = 1e9; for (const e of G.enemies) { if (e.dead || e.under) continue; const d = Math.hypot(e.x - pad.x, e.y - pad.y); if (d < R && d < bd) { bd = d; tg = e; } } if (tg) { h.cd = 1.2 - lv * .2; G.bees.push({ x: pad.x, y: pad.y - 14, tg, dmg: 4 + lv * 3, life: 4 }); sfx.buzz(); } } }
    }
    for (const b of G.bees) { b.life -= dt; if (!b.tg || b.tg.dead) { const n = G.enemies.find((e) => !e.dead && !e.under && Math.hypot(e.x - b.x, e.y - b.y) < 200); if (n) b.tg = n; else { b.life = 0; continue; } } const dx = b.tg.x - b.x, dy = b.tg.y - b.y, d = Math.hypot(dx, dy); b.x += dx / d * 260 * dt + Math.sin(G.t * 20 + b.life * 9) * 1.5; b.y += dy / d * 260 * dt; if (d < b.tg.r) { hurt(b.tg, b.dmg); b.life = 0; } }
    G.bees = G.bees.filter((b) => b.life > 0);
    for (const s of G.sprays) s.t += dt; G.sprays = G.sprays.filter((s) => s.t < .4);
    // düşmanlar
    for (const e of G.enemies) {
      if (e.dead) continue; e.ph += dt * 6; e.hitT = Math.max(0, e.hitT - dt); e.slow = Math.max(0, e.slow - dt); e.stun = Math.max(0, e.stun - dt);
      let sp = e.sp * (e.slow > 0 ? .55 : 1); if (e.stun > 0) sp = 0;
      if (e.k === "kostebek") e.under = Math.sin(G.t * 1.3 + e.ph * .1) > .2 && e.stun <= 0;
      if (e.boss) { e.roll = (e.roll || 0) + dt; if (e.roll > 6) { if (e.roll < 7.4) sp *= 3.2; else e.roll = 0; } }
      if (e.fly) { const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy); if (d < 18) { eat(e); continue; } e.x += dx / d * sp * dt; e.y += dy / d * sp * dt + Math.sin(e.ph) * .6; }
      else { const P = G.paths[e.p % G.paths.length]; e.s += sp * dt; if (e.s >= P.L) { eat(e); continue; } const pp = pathPos(P, e.s); e.x = pp.x; e.y = pp.y; }
    }
    G.enemies = G.enemies.filter((e) => !e.dead);
    for (const f of G.fx) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; } G.fx = G.fx.filter((f) => f.life > 0);
    for (const f of G.floats) f.t += dt; G.floats = G.floats.filter((f) => f.t < 1.3);
    if (!G.veg.some((v) => v.alive)) endMap(false);
  }
  function eat(e) { e.dead = true; let n = e.eat; for (const v of G.veg) { if (n <= 0) break; if (v.alive) { v.alive = false; n--; burstAt(v.x, v.y, ["#FF8A2A", "#3FA34D", "#fff"], 10); } } sfx.eat(); floatT(e.x, e.y - 30, "Hap!", "#FF8A80"); G.shake = .3; }
  function cpu(p) {
    // bekçi yapay zekâsı: tohum topla, sebzeye yaklaşan düşmana vur, tohum çoksa kedi/fıskiye kur
    const T = p.task;
    if (!p.carry && G.seeds >= 50 && G.pads.some((q) => !q.h) && Math.random() < .02) { const it = ITEMS[pick([0, 2, 3])]; p.task = { k: "fetch", it }; }
    if (p.task && p.task.k === "fetch") { const it = p.task.it; if (p.carry) { const pad = G.pads.filter((q) => !q.h).sort((a, b) => Math.hypot(a.x - 700, a.y - 300) - Math.hypot(b.x - 700, b.y - 300))[0]; if (!pad) { act(p); p.task = null; return { x: 0, y: 0 }; } if (Math.hypot(pad.x - p.x, pad.y - p.y) < 20) { act(p); p.task = null; return { x: 0, y: 0 }; } return toward(p, pad); } if (Math.hypot(it.x - p.x, it.y - p.y) < 18) { act(p); if (!p.carry) p.task = null; return { x: 0, y: 0 }; } return toward(p, it); }
    let tg = null, bd = 1e9; for (const e of G.enemies) { if (e.dead || e.under) continue; const d = Math.hypot(e.x - 870, e.y - 300) - (e.boss ? 200 : 0); if (d < bd) { bd = d; tg = e; } }
    if (tg && bd < 420) { if (Math.hypot(tg.x - p.x, tg.y - p.y) < 44 && p.cd <= 0) act(p); return toward(p, tg); }
    let s = null; bd = 1e9; for (const d of G.drops) { const q = Math.hypot(d.x - p.x, d.y - p.y); if (q < bd) { bd = q; s = d; } } if (s) return toward(p, s);
    return toward(p, { x: 720, y: 330 });
  }
  function toward(p, t) { const dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy); return d < 8 ? { x: 0, y: 0 } : { x: dx / d, y: dy / d }; }
  function endMap(win) {
    if (G.over) return; G.over = true; const left = G.veg.filter((v) => v.alive).length, stars = !win ? 0 : left >= 8 ? 3 : left >= 5 ? 2 : 1;
    if (win) { SV.stars[G.mi] = Math.max(SV.stars[G.mi], stars); save(); sfx.win(); } else sfx.lose();
    const nextOk = win && G.mi < MAPS.length - 1;
    card("<h2>" + (win ? "🎉 Bahçe kurtuldu!" : "🥕 Sebzeler bitti…") + "</h2>" + (win ? "<div class='stars'>" + "⭐".repeat(stars) + "☆".repeat(3 - stars) + "</div>" : "") + "<p>" + (win ? left + " sebze kurtarıldı. Harika bir ekip oldunuz!" : "Dalga " + G.wave + "'e kadar dayandınız. Yardımcıları daha erken kurup tekrar deneyin!") + "</p>",
      nextOk ? ["Sonraki bahçe ▶", "Tekrar", "Menü"] : ["Tekrar", "Menü"]).then((k) => { if (nextOk) { if (k === 0) startMap(G.mi + 1); else if (k === 1) startMap(G.mi); else showSetup(); } else { if (k === 0) startMap(G.mi); else showSetup(); } });
  }
  function card(html, buttons) { return new Promise((res) => { const c = $("card"), cin = $("cin"); cin.innerHTML = html; const bx = document.createElement("div"); bx.className = "menu-btns"; buttons.forEach((b, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "btn" + (i === 0 ? " go" : ""); e.textContent = b; e.onclick = () => { audio(); c.hidden = true; res(i); }; bx.appendChild(e); }); cin.appendChild(bx); c.hidden = false; bx.querySelector("button").focus(); }); }
  function banner(s) { G.banner = { s, t: 2.6 }; }
  function floatT(x, y, s, col) { if (!fast) G.floats.push({ x, y, s, col, t: 0 }); }
  function burstAt(x, y, cols, n) { if (fast) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(40, 180); G.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rnd(.3, .7), c: pick(cols), s: rnd(2, 5) }); } }

  /* ---------- çizim ---------- */
  let bg = null;
  function circle(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); } }
  function ell(c, x, y, rx, ry, rot, fill, lw) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = OL; c.lineWidth = lw; c.stroke(); } }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(s, x, y, size, col, al, stroke) { ctx.font = "700 " + size + "px Fredoka, sans-serif"; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; if (stroke !== false) { ctx.lineWidth = Math.max(3, size * .18); ctx.strokeStyle = "rgba(20,40,10,.85)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function renderBg(M) {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
    x.fillStyle = M === MAPS[2] ? "#7CC85E" : "#6CBF4F"; x.fillRect(0, 0, W, H); for (let i = 0; i < 1400; i++) { x.fillStyle = Math.random() < .5 ? "#5DAF45" : "#7CCB5E"; x.fillRect(rnd(0, W), rnd(0, H), 2, 5); }
    for (let i = 0; i < 40; i++) { const fx = rnd(0, W), fy = rnd(50, H); x.fillStyle = pick(["#FF7AA2", "#FFD23F", "#fff", "#B98CFF"]); for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(fx + Math.cos(k * 1.26) * 3.5, fy + Math.sin(k * 1.26) * 3.5, 2.5, 0, TAU); x.fill(); } }
    if (M === MAPS[2]) { x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 3; for (let k = 0; k < W; k += 120) { x.beginPath(); x.moveTo(k, 40); x.lineTo(k, H); x.stroke(); } }
    // yollar
    x.lineCap = "round"; x.lineJoin = "round"; for (const P of M.paths) { x.strokeStyle = "#A8784A"; x.lineWidth = 50; x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.strokeStyle = "#C8986A"; x.lineWidth = 40; x.stroke(); }
    x.fillStyle = "rgba(120,80,40,.4)"; for (const P of M.paths) { const BP = buildPath(P); for (let s = 0; s < BP.L; s += 26) { const p = pathPos(BP, s); x.beginPath(); x.ellipse(p.x + rnd(-12, 12), p.y + rnd(-12, 12), 4, 3, 0, 0, TAU); x.fill(); } }
    // bahçe
    x.fillStyle = "#7A5230"; rr(x, GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h, 14); x.fill(); x.fillStyle = "#8A6038"; for (let r = 0; r < 5; r++) x.fillRect(GARDEN.x + 10, GARDEN.y + 22 + r * 48, GARDEN.w - 20, 24);
    x.strokeStyle = "#F2E2C8"; x.lineWidth = 6; rr(x, GARDEN.x - 8, GARDEN.y - 8, GARDEN.w + 16, GARDEN.h + 16, 16); x.stroke(); x.fillStyle = "#F2E2C8"; for (let k = 0; k < 10; k++) { x.fillRect(GARDEN.x - 12, GARDEN.y - 8 + k * 28, 8, 14); }
    // kulübe
    x.fillStyle = "rgba(0,0,0,.2)"; x.fillRect(SHED.x - 60, H - 16, 260, 10); x.fillStyle = "#9A6234"; x.fillRect(SHED.x - 64, 500, 248, 92); x.fillStyle = "#C84A3A"; x.beginPath(); x.moveTo(SHED.x - 76, 506); x.lineTo(SHED.x + 60, 466); x.lineTo(SHED.x + 196, 506); x.closePath(); x.fill(); x.strokeStyle = OL; x.lineWidth = 3; x.stroke(); x.strokeStyle = "rgba(0,0,0,.2)"; x.lineWidth = 2; for (let k = 0; k < 10; k++) { x.beginPath(); x.moveTo(SHED.x - 64 + k * 25, 506); x.lineTo(SHED.x - 64 + k * 25, 592); x.stroke(); }
    // kürsüler
    for (const [px, py] of M.pads) { x.fillStyle = "rgba(0,0,0,.2)"; x.beginPath(); x.ellipse(px + 3, py + 5, 26, 12, 0, 0, TAU); x.fill(); x.fillStyle = "#B8B8C4"; x.beginPath(); x.ellipse(px, py, 26, 13, 0, 0, TAU); x.fill(); x.strokeStyle = OL; x.lineWidth = 2.5; x.stroke(); x.fillStyle = "#D8D8E0"; x.beginPath(); x.ellipse(px, py - 2, 18, 8, 0, 0, TAU); x.fill(); }
    return c;
  }
  function drawVeg(v) { if (!v.alive) { ell(ctx, v.x, v.y + 6, 12, 5, 0, "rgba(60,30,10,.5)"); return; } const b = Math.sin(G.t * 2 + v.x) * 1.5; ctx.save(); ctx.translate(v.x, v.y + b);
    if (v.kind === 0) { ctx.fillStyle = "#3FA34D"; for (const a of [-.4, 0, .4]) { ctx.save(); ctx.rotate(a); ell(ctx, 0, -16, 4, 10, 0, "#3FA34D"); ctx.restore(); } ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, -6); ctx.lineTo(0, 16); ctx.closePath(); ctx.fillStyle = "#FF8A2A"; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); }
    else if (v.kind === 1) { circle(ctx, 0, 2, 13, "#8BD96A", 2); circle(ctx, -4, 0, 7, "#B8F08A"); circle(ctx, 4, 4, 6, "#6CBF4F"); }
    else { circle(ctx, 0, 2, 11, "#E8463F", 2); ctx.fillStyle = "#3FA34D"; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(0, -4); ctx.lineTo(6, -8); ctx.lineTo(0, -12); ctx.fill(); }
    ctx.restore(); }
  function drawHelper(pad) {
    const h = pad.h, x = pad.x, y = pad.y; ctx.save(); ctx.translate(x, y - 6); ctx.lineWidth = 2.5; ctx.strokeStyle = OL;
    if (h.k === "fiskiye") { ctx.fillStyle = "#6A7A8A"; ctx.fillRect(-4, -22, 8, 22); ctx.strokeRect(-4, -22, 8, 22); ctx.save(); ctx.translate(0, -24); ctx.rotate(h.a); ctx.fillStyle = "#4DA3E0"; ctx.fillRect(-14, -4, 28, 8); ctx.strokeRect(-14, -4, 28, 8); ctx.restore(); circle(ctx, 0, -24, 5, "#9FD8FF", 2); }
    else if (h.k === "korkuluk") { ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -44); ctx.moveTo(-22, -30); ctx.lineTo(22, -30); ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = OL; ctx.fillStyle = "#C84A3A"; rr(ctx, -12, -34, 24, 22, 4); ctx.fill(); ctx.stroke(); circle(ctx, 0, -46, 9, "#F2D58A", 2.5); ctx.fillStyle = "#6A4A2A"; ctx.beginPath(); ctx.moveTo(-14, -50); ctx.lineTo(14, -50); ctx.lineTo(8, -62); ctx.lineTo(-8, -62); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#E8C870"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 22, -30); ctx.lineTo(sd * 28, -24); ctx.lineTo(sd * 26, -32); ctx.fill(); } circle(ctx, -3, -47, 1.5, OL); circle(ctx, 3, -47, 1.5, OL); }
    else if (h.k === "kedi") { const jump = h.anim > 0 ? Math.sin(h.anim / .35 * Math.PI) : 0; const ox = h.anim > 0 ? (h.tx - x) * jump * .7 : 0, oy = h.anim > 0 ? (h.ty - y) * jump * .7 - jump * 20 : 0; ctx.translate(ox, oy); ell(ctx, 0, -10, 14, 11, 0, "#FF9A3D", 2.5); circle(ctx, 0, -26, 10, "#FF9A3D", 2.5); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 3, -33); ctx.lineTo(sd * 9, -41); ctx.lineTo(sd * 10, -30); ctx.fillStyle = "#FF9A3D"; ctx.fill(); ctx.stroke(); } circle(ctx, -4, -27, 2, OL); circle(ctx, 4, -27, 2, OL); ctx.strokeStyle = "#FF9A3D"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(12, -6); ctx.quadraticCurveTo(24, -14, 20, -28); ctx.stroke(); ctx.strokeStyle = "rgba(160,80,20,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-2, -6); ctx.moveTo(4, -16); ctx.lineTo(6, -6); ctx.stroke(); }
    else { ctx.fillStyle = "#E8B84A"; ctx.beginPath(); ctx.ellipse(0, -18, 18, 20, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "rgba(120,80,20,.6)"; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-16 + Math.abs(k) * 2, -18 + k * 7); ctx.lineTo(16 - Math.abs(k) * 2, -18 + k * 7); ctx.stroke(); } circle(ctx, 0, -10, 4, "#3A2A1A"); for (let k = 0; k < 2; k++) { const a = G.t * 4 + k * 3; circle(ctx, Math.cos(a) * 22, -24 + Math.sin(a) * 10, 3, "#FFD23F", 1.5); } }
    ctx.restore();
    for (let k = 0; k < h.lv; k++) circle(ctx, x - 10 + k * 10, y + 14, 4, "#FFD23F", 1.5);
  }
  function drawEnemy(e) {
    ctx.save(); ctx.translate(e.x, e.y); ctx.lineWidth = 2.5; ctx.strokeStyle = OL; const hit = e.hitT > 0, b = Math.sin(e.ph) * 2;
    if (e.under) { ctx.fillStyle = "#8A6038"; ctx.beginPath(); ctx.ellipse(0, 4, 16, 8, 0, 0, TAU); ctx.fill(); for (let k = 0; k < 4; k++) circle(ctx, Math.cos(k * 1.6 + e.ph) * 12, 2 + Math.sin(k * 1.6) * 4, 3, "#A8784A"); ctx.restore(); return; }
    ell(ctx, 0, e.r * .7, e.r, e.r * .35, 0, "rgba(0,0,0,.2)");
    const C = (n) => hit ? "#fff" : n;
    if (e.k === "salyangoz") { ell(ctx, 4, 4, 18, 7, 0, C("#C8B090"), 2.5); circle(ctx, -2, -6 + b * .3, 12, C("#C86A3A"), 2.5); ctx.strokeStyle = "#8A3A1A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, -6, 6, 0, 4.5); ctx.stroke(); ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(20, -12); ctx.moveTo(19, 1); ctx.lineTo(26, -10); ctx.stroke(); circle(ctx, 20, -13, 2.5, OL); circle(ctx, 26, -11, 2.5, OL); }
    else if (e.k === "fare") { ell(ctx, 0, 0, 14, 9, 0, C("#9A9AA8"), 2.5); circle(ctx, 12, -3, 7, C("#9A9AA8"), 2.5); circle(ctx, 9, -10, 5, C("#FFB8C8"), 2); circle(ctx, 15, -4, 1.8, OL); ctx.strokeStyle = "#FF9AB0"; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-24, -8 + b, -28, 2); ctx.stroke(); }
    else if (e.k === "kostebek") { ell(ctx, 0, 0, 14, 12, 0, C("#5A4A3E"), 2.5); circle(ctx, 0, -6, 9, C("#6A5A4E"), 2.5); ell(ctx, 0, -2, 5, 4, 0, "#FFB8C8"); circle(ctx, -4, -9, 1.6, OL); circle(ctx, 4, -9, 1.6, OL); for (const sd of [-1, 1]) ell(ctx, sd * 13, 4, 5, 4, 0, "#FFB8C8", 1.5); }
    else if (e.k === "tavsan") { for (const sd of [-1, 1]) ell(ctx, sd * 5, -20 + b * .5, 4, 11, sd * .2, C("#F2EEE6"), 2); ell(ctx, 0, 2, 13, 11, 0, C("#F2EEE6"), 2.5); circle(ctx, 0, -9, 9, C("#F2EEE6"), 2.5); circle(ctx, -3, -10, 1.8, OL); circle(ctx, 3, -10, 1.8, OL); circle(ctx, 0, -6, 2, "#FF8AA8"); }
    else if (e.k === "karga") { const f = Math.sin(e.ph * 2) * .6; ctx.fillStyle = C("#2A2A38"); for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd, 1); ctx.rotate(f); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(26, -8); ctx.lineTo(18, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } ell(ctx, 0, 0, 10, 12, 0, C("#2A2A38"), 2.5); circle(ctx, 0, -12, 7, C("#2A2A38"), 2.5); ctx.fillStyle = "#FFB020"; ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(0, -4); ctx.lineTo(3, -12); ctx.fill(); circle(ctx, -3, -14, 1.6, "#fff"); circle(ctx, 3, -14, 1.6, "#fff"); }
    else { const roll = e.roll > 6 && e.roll < 7.4; ctx.rotate(roll ? G.t * 12 : 0); ctx.fillStyle = C("#6A4A3A"); ctx.beginPath(); for (let k = 0; k < 22; k++) { const a = k / 22 * TAU, r = k % 2 ? e.r : e.r + 10; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); if (!roll) { ell(ctx, e.r * .5, 6, e.r * .5, e.r * .4, 0, C("#E8C8A0"), 2.5); circle(ctx, e.r * .6, 0, 3, OL); circle(ctx, e.r * .95, 8, 3.5, OL); } }
    ctx.restore();
    if (e.hp < e.max) { const w = e.boss ? 70 : 30; ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(e.x - w / 2, e.y - e.r - 14, w, 5); ctx.fillStyle = "#FF5A4A"; ctx.fillRect(e.x - w / 2, e.y - e.r - 14, w * e.hp / e.max, 5); }
    if (e.slow > 0) { ctx.fillStyle = "rgba(255,220,120,.25)"; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 4, 0, TAU); ctx.fill(); }
  }
  function drawItemIcon(k, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (k === "alet") { ctx.fillStyle = "#E8463F"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; rr(ctx, -14, -8, 28, 18, 4); ctx.fill(); ctx.stroke(); ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-6, -13); ctx.lineTo(6, -13); ctx.lineTo(6, -8); ctx.stroke(); ctx.fillStyle = "#C8C8D0"; ctx.fillRect(-14, -1, 28, 3); } else { drawHelper({ x: 0, y: 14, h: { k, lv: 0, a: G ? G.t : 0, anim: 0 } }); } ctx.restore(); }
  function drawKid(p) {
    const x = p.x, y = p.y, b = Math.abs(Math.sin(p.walk)) * 3; ctx.save(); ctx.translate(x, y); ell(ctx, 0, 14, 14, 5, 0, "rgba(0,0,0,.25)"); ctx.scale(p.face, 1); ctx.lineWidth = 2.5; ctx.strokeStyle = OL;
    ctx.fillStyle = "#3A4A7A"; ctx.fillRect(-7, 2, 5, 12 - b * .5); ctx.fillRect(2, 2, 5, 12 + b * .5 - 1.5);
    ctx.fillStyle = COLS[p.i]; rr(ctx, -10, -16 - b, 20, 20, 6); ctx.fill(); ctx.stroke(); circle(ctx, 0, -25 - b, 10, "#F3C49B", 2.5); circle(ctx, 4, -26 - b, 1.8, OL); ctx.beginPath(); ctx.arc(2, -22 - b, 3, .2, Math.PI - .2); ctx.stroke();
    ctx.fillStyle = COLS[p.i]; ctx.beginPath(); ctx.arc(0, -28 - b, 10, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(0, -30 - b, 14, 4);
    // kürek
    const sw = p.bonkT > 0 ? -1.4 * Math.sin(p.bonkT / .2 * Math.PI) : 0; ctx.save(); ctx.translate(10, -8 - b); ctx.rotate(.3 + sw); ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(18, -16); ctx.stroke(); ctx.fillStyle = "#A8B0C0"; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(21, -19, 6, 8, -.8, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.restore();
    if (p.carry) { drawItemIcon(p.carry, x, y - 58 - b, .7); }
    txt(p.name, x, y + 26, 12, "#fff");
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!G) { if (!bg) bg = renderBg(MAPS[0]); ctx.drawImage(bg, 0, 0); return; }
    const sh = (G.shake || 0) > 0 ? (G.shake -= 1 / 60, 4) : 0; ctx.save(); ctx.translate(rnd(-sh, sh), rnd(-sh, sh));
    ctx.drawImage(bg, 0, 0);
    for (const v of G.veg) drawVeg(v);
    // kulübe sandıkları
    for (const it of ITEMS) { const can = G.seeds >= it.cost; ctx.fillStyle = can ? "#C8925A" : "#8A6A4A"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; rr(ctx, it.x - 22, it.y - 22, 44, 44, 6); ctx.fill(); ctx.stroke(); ctx.globalAlpha = can ? 1 : .5; drawItemIcon(it.k, it.x, it.y + 2, .6); ctx.globalAlpha = 1; txt(it.cost + "🌰", it.x, it.y + 32, 12, can ? "#FFE14A" : "#D8C8B8"); }
    txt("KULÜBE", SHED.x + 60, 482, 14, "#FFF6DE");
    for (const pad of G.pads) if (pad.h) drawHelper(pad);
    for (const s of G.sprays) { ctx.globalAlpha = 1 - s.t / .4; ctx.strokeStyle = "#9FD8FF"; ctx.lineWidth = 4; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(s.x, s.y - 20, s.R * (s.t / .4), 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    for (const d of G.drops) { const b = Math.sin(d.t * 6) * 2; ell(ctx, d.x, d.y + b, 5, 7, .3, "#B8864E", 1.8); }
    const vis = G.enemies.slice().sort((a, b) => a.y - b.y); for (const e of vis) drawEnemy(e);
    for (const p of G.players) drawKid(p);
    for (const b of G.bees) { circle(ctx, b.x, b.y, 4, "#FFD23F", 1.5); ctx.fillStyle = OL; ctx.fillRect(b.x - 1, b.y - 4, 2, 8); ell(ctx, b.x - 3, b.y - 5, 3, 2, 0, "rgba(255,255,255,.8)"); }
    for (const f of G.fx) { ctx.globalAlpha = Math.min(1, f.life * 3); circle(ctx, f.x, f.y, f.s, f.c); } ctx.globalAlpha = 1;
    for (const f of G.floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.3); txt(f.s, f.x, f.y - f.t * 30, 15, f.col); } ctx.globalAlpha = 1;
    // yakın ipuçları
    for (const p of G.players) { if (p.cpu) continue; const it = !p.carry && ITEMS.find((q) => Math.hypot(q.x - p.x, q.y - p.y) < 30); if (it) txt(it.n + " · ✋", p.x, p.y - 50, 13, "#fff"); else if (p.carry) { const pad = G.pads.find((q) => !q.h && Math.hypot(q.x - p.x, q.y - p.y) < 38); if (pad && p.carry !== "alet") txt("✋ Kur!", pad.x, pad.y - 30, 15, "#FFE14A"); } }
    ctx.restore();
    // HUD
    ctx.fillStyle = "rgba(20,50,20,.75)"; ctx.fillRect(0, 0, W, 40);
    txt("🥕 " + G.veg.filter((v) => v.alive).length, 20, 20, 18, "#FFB070", "left"); txt("🌰 " + Math.floor(G.seeds), 110, 20, 18, "#FFE14A", "left"); txt(G.M.n + " · Dalga " + Math.max(1, G.wave) + "/" + WAVES, W / 2, 20, 17, "#fff");
    if (!G.spawnQ.length && !G.enemies.length && G.wave < WAVES) txt("Sonraki dalga: " + Math.ceil(G.waveT), W - 16, 20, 16, "#DFF5C8", "right");
    G.players.forEach((p, i) => txt(p.name + (p.cpu ? " 🤖" : ""), 190 + i * 92, 20, 14, COLS[i], "left"));
    if (G.banner) { ctx.globalAlpha = Math.min(1, G.banner.t * 2); txt(G.banner.s, W / 2, 90, 30, "#FFE14A"); ctx.globalAlpha = 1; }
    if (G.wave === 0 && G.t < 8) { ctx.globalAlpha = .9; txt("Kulübeden sandık al (✋), taş kürsüye götür, yine ✋ ile kur!", W / 2, 130, 17, "#fff"); ctx.globalAlpha = 1; }
    if (paused) { ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(0, 0, W, H); txt("Mola", W / 2, H / 2, 56, "#fff"); }
  }

  /* ---------- menü ---------- */
  function showSetup() {
    G = null; $("card").hidden = true; $("setup").hidden = false; $("n0").value = cfg.n0; $("n1").value = cfg.n1;
    const ct = $("cpuT"), et = $("easyT"); ct.setAttribute("aria-pressed", cfg.cpu ? "true" : "false"); ct.textContent = cfg.cpu ? "🤖 Bilgisayar" : "👤 İnsan"; et.setAttribute("aria-pressed", cfg.easy ? "true" : "false"); et.textContent = cfg.easy ? "⭐ Kolay" : "Normal";
    const box = $("maps"); box.innerHTML = ""; MAPS.forEach((M, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "mapb"; const st = SV.stars[i] || 0, open = i === 0 || SV.stars[i - 1] > 0; b.innerHTML = (open ? "" : "🔒 ") + M.n + "<small>" + M.d + "</small><span class='st'>" + "⭐".repeat(st) + "☆".repeat(3 - st) + "</span>"; b.disabled = !open; b.onclick = () => { audio(); readCfg(); startMap(i); }; box.append(b); });
  }
  function readCfg() { cfg.n0 = $("n0").value.trim() || "Enes"; cfg.n1 = $("n1").value.trim() || "Egemen"; SV.cfg = cfg; save(); }
  $("cpuT").onclick = () => { cfg.cpu = !cfg.cpu; showSetup(); };
  $("easyT").onclick = () => { cfg.easy = !cfg.easy; showSetup(); };
  $("menuBtn").onclick = () => { if (G && !G.over && !confirm("Oyun bitsin mi?")) return; showSetup(); };
  $("pauseBtn").onclick = () => { if (G && !G.over) paused = !paused; };
  document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.over) paused = true; });
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };
  function drawLogo() { const c = $("logoCv"), x = c.getContext("2d"); x.clearRect(0, 0, 440, 150); const old = ctx; ctx = x; const fakeG = G; G = { t: 1 }; drawKid({ x: 120, y: 110, i: 0, face: 1, walk: 0, name: "", bonkT: 0, carry: null }); drawKid({ x: 330, y: 110, i: 1, face: -1, walk: 0, name: "", bonkT: 0, carry: null }); drawHelper({ x: 225, y: 120, h: { k: "korkuluk", lv: 0, a: 0, anim: 0 } }); drawEnemy({ k: "salyangoz", x: 40, y: 125, r: 16, ph: 0, hitT: 0, hp: 1, max: 1, slow: 0 }); drawEnemy({ k: "tavsan", x: 400, y: 125, r: 15, ph: 0, hitT: 0, hp: 1, max: 1, slow: 0 }); G = fakeG; ctx = old; }

  /* ---------- ölçek, döngü ---------- */
  const stage = $("stage"), screen = $("screen");
  function fit() { const cs = getComputedStyle(screen), w = screen.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = screen.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 11, 18).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screen); fit();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!fast) update(dt); draw(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLogo); drawLogo(); showSetup();

  window.__bb = { get G() { return G; }, SV, cfg, startMap, update, setFast(v) { fast = v; }, act, ITEMS, MAPS, keys, actP, cpu };
})();
