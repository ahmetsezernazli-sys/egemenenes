/* Pati Arenası — iki kişilik sevimli platform dövüşü */
(function () {
  "use strict";
  const W = 960, H = 600, TAU = Math.PI * 2, GRAV = 1750;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "pati-arenasi";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);

  /* ---------- veri ---------- */
  const CHARS = {
    ayi: { n: "Ayı Bulut", col: "#B8834E", dk: "#7A5230", belly: "#F0D4A8", ear: "round", w: 46, h: 58, weight: 1.3, sp: 215, jump: 650, jumps: 2, pow: 1.15, sn: "Yer Sarsıntısı" },
    tavsan: { n: "Tavşan Zıpzıp", col: "#F4F0F8", dk: "#C8BCD8", belly: "#FFFFFF", ear: "long", w: 36, h: 50, weight: .97, sp: 290, jump: 700, jumps: 3, pow: 1.06, sn: "Uçan Tekme" },
    kedi: { n: "Kedi Pamuk", col: "#F2A65A", dk: "#C8743A", belly: "#FFE8C8", ear: "cat", w: 40, h: 52, weight: 1, sp: 250, jump: 670, jumps: 2, pow: 1, sn: "Yün Yumağı" },
    penguen: { n: "Penguen Buzlu", col: "#2E3A5A", dk: "#1A2238", belly: "#FFFFFF", ear: "none", w: 42, h: 54, weight: 1.15, sp: 240, jump: 640, jumps: 2, pow: 1.12, sn: "Buz Kayışı" }
  };
  const CK = ["ayi", "tavsan", "kedi", "penguen"];
  const MOVES = {
    jab: { dmg: 3, base: 150, sc: 1.2, ang: 22, st: .05, ac: .08, en: .12, hb: [[32, -28, 20]] },
    side: { dmg: 11, base: 300, sc: 6.4, ang: 38, st: .16, ac: .1, en: .28, hb: [[46, -26, 26]] },
    up: { dmg: 9, base: 300, sc: 6, ang: 86, st: .1, ac: .14, en: .22, hb: [[6, -64, 28]] },
    down: { dmg: 7, base: 240, sc: 4, ang: 24, st: .1, ac: .1, en: .22, hb: [[34, -8, 22], [-34, -8, 22]] },
    nair: { dmg: 7, base: 220, sc: 4.5, ang: 45, st: .05, ac: .2, en: .15, hb: [[0, -26, 36]] },
    fair: { dmg: 9, base: 260, sc: 5.4, ang: 40, st: .09, ac: .1, en: .2, hb: [[42, -26, 26]] },
    uair: { dmg: 8, base: 260, sc: 5.4, ang: 88, st: .08, ac: .12, en: .2, hb: [[0, -64, 26]] },
    dair: { dmg: 10, base: 260, sc: 5.2, ang: -72, st: .12, ac: .12, en: .22, hb: [[0, 8, 24]] },
    upb: { dmg: 5, base: 220, sc: 3, ang: 80, st: 0, ac: .25, en: .1, hb: [[0, -50, 26]] },
    pound: { dmg: 12, base: 300, sc: 5.5, ang: 55, st: 0, ac: .12, en: .3, hb: [[56, -10, 34], [-56, -10, 34], [0, -10, 30]] },
    dash: { dmg: 9, base: 280, sc: 5.2, ang: 32, st: .05, ac: .3, en: .18, hb: [[30, -24, 24]] },
    slide: { dmg: 8, base: 260, sc: 4.8, ang: 40, st: .04, ac: .42, en: .16, hb: [[28, -12, 24]] }
  };
  const STAGES = [
    { n: "Bulut Adası", sky: ["#8ED4F8", "#E0F4FF"], main: { x0: 200, x1: 760, y: 430 }, plats: [{ x0: 290, x1: 420, y: 320 }, { x0: 540, x1: 670, y: 320 }, { x0: 415, x1: 545, y: 215 }] },
    { n: "Ağaç Evi", sky: ["#A8E0A0", "#F0FAE0"], main: { x0: 180, x1: 780, y: 450 }, plats: [{ x0: 230, x1: 360, y: 340 }, { x0: 600, x1: 730, y: 340 }, { x0: 400, x1: 540, y: 235, mx: 90, sp: .5 }] },
    { n: "Korsan Gemisi", sky: ["#F8B888", "#FFE8C8"], main: { x0: 170, x1: 790, y: 440 }, plats: [{ x0: 440, x1: 520, y: 200 }, { x0: 230, x1: 340, y: 330, my: 50, sp: .7 }, { x0: 620, x1: 730, y: 330, my: 50, sp: .7, ph: Math.PI }] }
  ];
  const ITEMS = { elma: { n: "Elma" }, yildiz: { n: "Yıldız" }, yastik: { n: "Yastık", throw: true }, balon: { n: "Balon bomba", throw: true } };
  const PCOL = ["#FF5A4E", "#3C9AF0", "#9A9AA8", "#B88AE8"];

  /* ---------- kayıt ---------- */
  let cfg = { names: ["Enes", "Egemen"], ch: ["kedi", "tavsan"], easy: [false, true], cpu: false, mode: "duel", stage: 0, stocks: 3, crowns: {}, best: 0 };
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
    jump() { tone(420, .12, "square", .04, 0, 760); }, swing() { noise(.08, .08, 2600, 1.5); },
    hit(k) { noise(.12, .12 + k * .06, 900, 1); tone(220 - k * 40, .12, "square", .06, 0, 90); },
    big() { noise(.25, .2, 500, .7); tone(150, .25, "sawtooth", .08, 0, 50); },
    ko() { noise(1, .2, 300, .5); const t = now(); [880, 660, 440, 220].forEach((f, i) => tone(f, .2, "square", .05, t + i * .08)); },
    spring() { tone(300, .25, "triangle", .08, 0, 1100); }, pound() { noise(.4, .22, 160, .6); tone(70, .35, "sine", .14, 0, 40); },
    throw() { noise(.12, .08, 1800, 2); }, pop() { tone(800, .1, "square", .05, 0, 1500); }, eat() { const t = now(); [523, 659, 784].forEach((f, i) => tone(f, .1, "triangle", .06, t + i * .06)); },
    star() { const t = now(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, "square", .04, t + i * .05)); }, boom() { noise(.6, .22, 220, .5); tone(60, .5, "sawtooth", .08, 0, 30); },
    balloon() { tone(600, .4, "sine", .06, 0, 900); }, go() { const t = now(); [392, 523, 659, 784].forEach((f, i) => tone(f, .2, "square", .06, t + i * .12)); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "square", .06, t + d); tone(f / 2, .3, "triangle", .06, t + d); }); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 150, lead: [72, 0, 76, 0, 79, 0, 76, 79, 81, 0, 79, 0, 76, 0, 74, 0, 72, 0, 76, 0, 79, 0, 84, 83, 81, 0, 79, 0, 81, 0, 0, 0], bass: [48, 48, 55, 48, 53, 53, 60, 53, 50, 50, 57, 50, 55, 55, 62, 55, 48, 48, 55, 48, 53, 53, 60, 53, 55, 55, 62, 55, 43, 43, 50, 43] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || document.hidden || !G || G.paused || G.over) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const d = 60 / SONG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SONG.lead[i]) tone(mf(SONG.lead[i]), d * 1.2, "square", .015, mNext, 0, mus); if (SONG.bass[i]) tone(mf(SONG.bass[i]), d * .9, "triangle", .06, mNext, 0, mus); if (i % 4 === 0) noise(.05, .05, 120, .7); if (i % 4 === 2) noise(.05, .03, 4000, .9); mStep++; mNext += d; } }, 90);

  /* ---------- girdi ---------- */
  const keys = {}, stickV = [{ x: 0, y: 0 }, { x: 0, y: 0 }], edge = [{ j: 0, a: 0, s: 0 }, { j: 0, a: 0, s: 0 }];
  const KM = { KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0], ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0] };
  const EK = { KeyW: [0, "j"], ArrowUp: [1, "j"], KeyF: [0, "a"], Space: [0, "a"], KeyG: [0, "s"], Enter: [1, "a"], NumpadEnter: [1, "a"], KeyL: [1, "a"], ShiftRight: [1, "s"], KeyK: [1, "s"], Numpad0: [1, "s"] };
  addEventListener("keydown", (e) => {
    if (e.target && e.target.tagName === "INPUT") return;
    if (KM[e.code] || EK[e.code]) e.preventDefault();
    if (!keys[e.code] && EK[e.code]) { const [p, k] = EK[e.code]; edge[p][k]++; }
    keys[e.code] = true;
    if ((e.code === "KeyP" || e.code === "Escape") && G && !G.over && card.hidden) togglePause();
  });
  addEventListener("keyup", (e) => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  function vec(i) { let x = 0, y = 0; for (const k in KM) if (keys[k] && KM[k][0] === i) { x += KM[k][1]; y += KM[k][2]; } x += stickV[i].x; y += stickV[i].y; return { x: clamp(x, -1, 1), y: clamp(y, -1, 1) }; }
  document.querySelectorAll(".stick").forEach((el) => { const i = +el.dataset.p, knob = el.querySelector("i"); let id = null, prevUp = false;
    const set = (e) => { const r = el.getBoundingClientRect(); if (!r.width) return; let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } stickV[i] = { x: dx, y: dy }; knob.style.transform = "translate(" + dx * 60 + "%," + dy * 60 + "%)"; const up = dy < -.6; if (up && !prevUp) edge[i].j++; prevUp = up; };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); id = e.pointerId; try { el.setPointerCapture(id); } catch (x) {} set(e); });
    el.addEventListener("pointermove", (e) => { if (e.pointerId === id) set(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; prevUp = false; stickV[i] = { x: 0, y: 0 }; knob.style.transform = ""; }; el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); });
  document.querySelectorAll(".act").forEach((b) => { const i = +b.dataset.p, a = b.dataset.a; b.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); edge[i][a]++; b.classList.add("on"); }); const off = () => b.classList.remove("on"); b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("pointerleave", off); });

  /* ---------- maç ---------- */
  let G = null;
  function mkF(i, ch, team, name, ctrl, cpuLv, easy, col) {
    const C = CHARS[ch];
    return { i, ch, C, team, name, ctrl, cpuLv, easy, col, x: 0, y: 0, vx: 0, vy: 0, face: 1, ground: null, jumps: C.jumps, dmg: 0, stocks: cfg.stocks, state: "idle", hit: 0, atk: null, inv: 0, upUsed: false, spCd: 0, dashUsed: false, dropT: 0, downT: 0, item: null, star: 0, balloon: easy ? 1 : 0, ko: 0, t: Math.random() * 5, ai: { t: 0, mx: 0, jump: 0, atk: 0, sp: 0, plan: null }, flash: 0, kos: 0, falls: 0 };
  }
  function newMatch(opt) {
    const S = STAGES[opt.stage];
    G = { S, si: opt.stage, fs: opt.fighters, items: [], shots: [], parts: [], pops: [], time: 0, over: false, paused: false, shake: 0, stop: 0, itemT: 6, start: 2.2, mode: opt.mode, slow: 0, winner: null, plats: S.plats.map((p) => ({ ...p, bx0: p.x0, bx1: p.x1, by: p.y, dx: 0, dy: 0 })) };
    const n = G.fs.length; G.fs.forEach((f, k) => { const s = S.main; f.x = lerp(s.x0 + 90, s.x1 - 90, n === 1 ? .5 : k / (n - 1)); f.y = s.y; f.face = f.x < 480 ? 1 : -1; f.ground = s; f.inv = 0; });
    sfx.go();
  }
  const mainP = () => G.S.main;
  const allPlats = () => [mainP(), ...G.plats];
  function enemies(f) { return G.fs.filter((o) => o !== f && o.team !== f.team && o.stocks > 0 && !(o.ko > 0)); }

  /* ---------- savaşçı güncelleme ---------- */
  function readInput(f, dt) {
    if (f.ctrl === "cpu") return cpuThink(f, dt);
    const v = vec(f.ctrl), e = edge[f.ctrl], r = { mx: v.x, my: v.y, jump: e.j > 0, atk: e.a > 0, sp: e.s > 0 };
    e.j = e.a = e.s = 0; return r;
  }
  function startMove(f, k, dirFace) {
    const M = MOVES[k]; f.atk = { k, M, t: 0, hits: new Set() }; f.state = "attack";
    if (dirFace) f.face = dirFace;
    if (k !== "upb" && k !== "pound") sfx.swing();
  }
  function special(f, inp) {
    if (inp.my < -.5) { if (!f.upUsed) { f.upUsed = true; f.vy = -920; f.ground = null; startMove(f, "upb"); sfx.spring(); for (let k = 0; k < 10; k++) G.parts.push({ x: f.x, y: f.y, vx: rnd(-80, 80), vy: rnd(50, 150), t: 0, d: .4, col: "#FFE680", s: 4 }); } return; }
    if (f.spCd > 0) return;
    const ch = f.ch;
    if (inp.mx) f.face = Math.sign(inp.mx);
    if (ch === "ayi") { f.spCd = 1.3; f.pound = true; if (f.ground) { f.vy = -420; f.ground = null; } else f.vy = 900; f.state = "attack"; f.atk = { k: "poundWait", M: { st: 99, ac: 0, en: 0, hb: [] }, t: 0, hits: new Set() }; }
    else if (ch === "tavsan") { if (!f.ground && f.dashUsed) return; f.dashUsed = !f.ground; f.spCd = .9; startMove(f, "dash"); f.vx = f.face * 620; f.vy = Math.min(f.vy, -80); }
    else if (ch === "kedi") { f.spCd = .85; startMove(f, "jab"); G.shots.push({ x: f.x + f.face * 26, y: f.y - 30, vx: f.face * 430, vy: -40, owner: f, k: "yarn", life: 1.4, r: 11, dmg: 6, base: 170, sc: 2.4, ang: 30, rot: 0 }); sfx.throw(); }
    else if (ch === "penguen") { f.spCd = 1.1; startMove(f, "slide"); f.vx = f.face * 560; if (!f.ground) f.vy = 380; }
  }
  function useItemAttack(f) {
    const it = f.item; f.item = null; sfx.throw();
    G.shots.push({ x: f.x + f.face * 24, y: f.y - 34, vx: f.face * 620, vy: -120, owner: f, k: it, life: 1.6, r: 14, dmg: it === "balon" ? 0 : 10, base: 320, sc: 6, ang: 35, rot: 0, grav: true });
  }
  function updateF(f, dt) {
    f.t += dt; f.inv = Math.max(0, f.inv - dt); f.spCd = Math.max(0, f.spCd - dt); f.star = Math.max(0, f.star - dt); f.flash = Math.max(0, f.flash - dt);
    if (f.stocks <= 0) return;
    if (f.ko > 0) { f.ko -= dt; if (f.ko <= 0) respawn(f); return; }
    if (f.float) { f.float -= dt; const inp = readInput(f, dt); f.vx = f.vy = 0; if (f.float <= 0 || Math.abs(inp.mx) > .3 || inp.jump || inp.atk) { f.float = 0; f.ground = null; } return; }
    const C = f.C, inp = G.start > 0 ? { mx: 0, my: 0 } : readInput(f, dt);
    // güvenlik balonu
    if (f.balloonT > 0) { f.balloonT -= dt; const m = mainP(); const tx = (m.x0 + m.x1) / 2, ty = m.y - 120; f.x = lerp(f.x, tx, dt * 2.2); f.y = lerp(f.y, ty, dt * 2.2); f.vx = f.vy = 0; f.hit = 0; f.state = "air"; if (f.balloonT <= 0) { f.jumps = C.jumps; f.upUsed = false; } return; }
    const grounded = !!f.ground;
    if (f.hit > 0) { f.hit -= dt; f.state = "hit"; if (!grounded) { f.vx *= Math.pow(.6, dt); } else f.vx *= Math.pow(.02, dt); }
    else if (f.atk) {
      const A = f.atk; A.t += dt;
      if (A.k === "poundWait") { if (f.ground) { f.pound = false; startMove(f, "pound"); f.atk.t = 0; G.shake = Math.max(G.shake, .35); sfx.pound(); for (let k = 0; k < 18; k++) G.parts.push({ x: f.x + rnd(-60, 60), y: f.y, vx: rnd(-200, 200), vy: rnd(-260, -60), t: 0, d: .5, col: "#C8A070", s: 5 }); } else f.vy = Math.max(f.vy, 700); }
      else {
        const M = A.M;
        if (A.t >= M.st && A.t <= M.st + M.ac) doHits(f, A);
        if (A.t > M.st + M.ac + M.en) { f.atk = null; f.state = grounded ? "idle" : "air"; }
        if (grounded && A.k !== "dash" && A.k !== "slide") f.vx *= Math.pow(.004, dt);
        else if (!grounded) f.vx = lerp(f.vx, inp.mx * C.sp * .8, Math.min(1, dt * 4));
        if (A.k === "slide" && grounded) f.vx = f.face * Math.max(Math.abs(f.vx) * Math.pow(.3, dt), 150);
      }
    } else {
      // hareket
      const acc = grounded ? 2600 : 1500, tv = inp.mx * C.sp * (f.star ? 1.15 : 1);
      if (Math.abs(inp.mx) > .15) { f.vx += clamp(tv - f.vx, -acc * dt, acc * dt); if (grounded) f.face = Math.sign(inp.mx); }
      else if (grounded) f.vx *= Math.pow(.0008, dt); else f.vx *= Math.pow(.4, dt);
      if (inp.jump) { if (grounded) { f.vy = -C.jump; f.ground = null; sfx.jump(); } else if (f.jumps > 0) { f.jumps--; f.vy = -C.jump * .92; sfx.jump(); for (let k = 0; k < 6; k++) G.parts.push({ x: f.x, y: f.y, vx: rnd(-90, 90), vy: rnd(40, 120), t: 0, d: .35, col: "#FFFFFF", s: 4 }); } }
      if (!grounded && inp.my > .6 && f.vy > -100) f.vy = Math.max(f.vy, 850);
      if (grounded && f.ground !== mainP() && inp.my > .7) { f.downT += dt; if (f.downT > .14) { f.dropT = .25; f.ground = null; f.y += 2; f.downT = 0; } } else f.downT = 0;
      if (inp.atk) {
        if (f.item && ITEMS[f.item].throw) useItemAttack(f);
        else if (grounded) { const k = inp.my < -.5 ? "up" : inp.my > .5 ? "down" : Math.abs(inp.mx) > .5 ? "side" : "jab"; startMove(f, k, Math.abs(inp.mx) > .5 ? Math.sign(inp.mx) : 0); }
        else { const k = inp.my < -.5 ? "uair" : inp.my > .5 ? "dair" : Math.abs(inp.mx) > .5 ? "fair" : "nair"; startMove(f, k, Math.abs(inp.mx) > .5 ? Math.sign(inp.mx) : 0); }
      }
      if (inp.sp) special(f, inp);
      f.state = !grounded ? "air" : Math.abs(f.vx) > 30 ? "run" : "idle";
    }
    // yerçekimi ve hareket
    if (!f.ground) { f.vy += GRAV * dt; f.vy = Math.min(f.vy, f.hit > 0 ? 1400 : 950); }
    const prevY = f.y;
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.ground) { if (f.ground.dx !== undefined) { f.x += f.ground.dx; f.y = f.ground.y; } if (f.x < f.ground.x0 - 6 || f.x > f.ground.x1 + 6) { f.ground = null; } else f.y = f.ground.y; }
    f.dropT = Math.max(0, f.dropT - dt);
    if (!f.ground && f.vy >= 0) {
      for (const p of allPlats()) {
        if (p !== mainP() && f.dropT > 0) continue;
        if (f.x >= p.x0 - 4 && f.x <= p.x1 + 4 && prevY <= p.y + 2 + Math.max(0, p.dy || 0) && f.y >= p.y) {
          if (f.hit > 0 && f.vy > 900 && p === mainP()) { f.vy = -f.vy * .45; G.parts.push({ x: f.x, y: p.y, vx: 0, vy: 0, t: 0, d: .3, col: "#fff", s: 12 }); break; }
          f.y = p.y; f.vy = 0; f.ground = p; f.jumps = C.jumps; f.upUsed = false; f.dashUsed = false; if (f.hit > 0) f.hit = Math.min(f.hit, .12); if (f.atk && /air|upb/.test(f.atk.k)) { f.atk = null; } break;
        }
      }
    }
    // ana platformun yanları
    const m = mainP();
    if (!f.ground && f.y > m.y + 4 && f.y - C.h < m.y + 60 && f.x > m.x0 - C.w / 2 && f.x < m.x1 + C.w / 2) { if (f.x < (m.x0 + m.x1) / 2) { f.x = m.x0 - C.w / 2; } else f.x = m.x1 + C.w / 2; f.vx = 0; }
    // eşya toplama
    for (const it of G.items) {
      if (it.taken || Math.abs(it.x - f.x) > 30 || Math.abs(it.y - (f.y - 20)) > 40) continue;
      if (it.k === "elma") { it.taken = true; f.dmg = Math.max(0, f.dmg - 20); sfx.eat(); pop(f.x, f.y - 70, "-20%", "#7CF07A"); }
      else if (it.k === "yildiz") { it.taken = true; f.star = 6; sfx.star(); pop(f.x, f.y - 70, "Yıldız!", "#FFD23F"); }
      else if (!f.item) { it.taken = true; f.item = it.k; sfx.pop(); }
    }
    // yıldız teması
    if (f.star > 0) for (const o of enemies(f)) if (!o.inv && Math.abs(o.x - f.x) < 40 && Math.abs(o.y - f.y) < 50) applyHit(f, o, { dmg: 8, base: 330, sc: 5, ang: 45 }, Math.sign(o.x - f.x) || 1);
    // dışarı uçma / balon
    if (f.easy && f.balloon > 0 && !f.balloonT && (f.y > m.y + 170 || f.x < -40 || f.x > W + 40)) { f.balloon--; f.balloonT = 1.6; sfx.balloon(); pop(f.x, clamp(f.y, 40, H - 40) - 30, "Balon!", "#FF8AA8"); }
    if (f.x < -150 || f.x > W + 150 || f.y > H + 160 || f.y < -260) ko(f);
  }
  function doHits(f, A) {
    const M = A.M, pw = f.C.pow;
    for (const o of G.fs) {
      if (o === f || o.team === f.team || o.stocks <= 0 || o.ko > 0 || A.hits.has(o) || o.inv > 0 || o.balloonT > 0) continue;
      for (const [hx, hy, hr] of M.hb) {
        const cx = f.x + hx * f.face, cy = f.y + hy;
        const rx = clamp(cx, o.x - o.C.w / 2, o.x + o.C.w / 2), ry = clamp(cy, o.y - o.C.h, o.y);
        if (Math.hypot(cx - rx, cy - ry) < hr) { A.hits.add(o); const dir = M.hb.length > 1 && hx !== 0 ? Math.sign(o.x - f.x) || f.face : f.face; applyHit(f, o, { dmg: Math.round(M.dmg * pw), base: M.base, sc: M.sc, ang: M.ang }, dir); break; }
      }
    }
  }
  function applyHit(att, o, mv, dir) {
    if (o.inv > 0 || o.star > 0) return;
    o.dmg = Math.min(999, o.dmg + mv.dmg);
    let kb = (mv.base + o.dmg * mv.sc * 1.35) / o.C.weight; if (o.easy) kb *= .78; if (att && att.easy && !o.easy) kb *= 1.05;
    const a = mv.ang * Math.PI / 180; o.vx = Math.cos(a) * kb * dir; o.vy = -Math.sin(a) * kb;
    if (o.vy < 0 || mv.ang < 0) o.ground = null;
    o.hit = clamp(kb * .00085, .12, 1.1); o.atk = null; o.flash = .15; o.face = -dir; o.pound = false;
    G.stop = clamp(kb / 9000, .03, .12); G.shake = Math.max(G.shake, clamp(kb / 2400, .05, .5));
    const big = kb > 900; (big ? sfx.big : sfx.hit)(Math.min(1, kb / 900));
    const hx = (att.x + o.x) / 2, hy = o.y - o.C.h / 2;
    for (let k = 0; k < (big ? 18 : 8); k++) { const an = Math.random() * TAU, s = rnd(80, big ? 380 : 220); G.parts.push({ x: hx, y: hy, vx: Math.cos(an) * s, vy: Math.sin(an) * s, t: 0, d: .35, col: pick(["#FFFFFF", "#FFE066", "#FF8A5A"]), s: rnd(3, 6) }); }
    G.parts.push({ x: hx, y: hy, vx: 0, vy: 0, t: 0, d: .18, col: "#FFF6C8", s: big ? 34 : 20, ring: true });
    if (att) att.lastHitT = G.time;
    o.lastBy = att; o.lastHitT = G.time;
  }
  function pop(x, y, t, col) { if (!fast) G.pops.push({ x, y, t, col, time: G.time }); }
  function ko(f) {
    f.stocks--; f.ko = f.stocks > 0 ? 1.6 : 99; f.falls++; if (!f.lastBy || G.time - (f.lastHitT || -9) > 4) f.sd = (f.sd || 0) + 1; if (f.lastBy && f.lastBy !== f) f.lastBy.kos++;
    sfx.ko(); G.shake = .6;
    const ex = clamp(f.x, 10, W - 10), ey = clamp(f.y - 20, 10, H - 10);
    G.parts.push({ x: ex, y: ey, vx: 0, vy: 0, t: 0, d: .9, col: f.col, s: 0, beam: Math.atan2(300 - ey, 480 - ex) });
    for (let k = 0; k < 30; k++) { const an = Math.random() * TAU, s = rnd(100, 500); G.parts.push({ x: ex, y: ey, vx: Math.cos(an) * s, vy: Math.sin(an) * s, t: 0, d: .7, col: pick([f.col, "#FFFFFF", "#FFE066"]), s: rnd(3, 7) }); }
    pop(clamp(f.x, 80, W - 80), clamp(f.y, 80, H - 80), "Uçtu!", f.col);
    f.vx = f.vy = 0; f.item = null; f.atk = null; f.hit = 0;
    checkEnd();
  }
  function respawn(f) { f.ko = 0; f.x = 480; f.y = 150; f.vx = f.vy = 0; f.dmg = 0; f.float = 2.2; f.inv = 2.4; f.ground = null; f.jumps = f.C.jumps; f.upUsed = false; f.balloon = f.easy ? 1 : 0; f.hit = 0; f.state = "air"; }
  function checkEnd() {
    const teams = new Set(G.fs.filter((f) => f.stocks > 0).map((f) => f.team));
    if (teams.size <= 1 && !G.over) { G.over = true; G.winner = [...teams][0]; G.slow = 1.2; setTimeout(showEnd, fast ? 0 : 1800); }
  }

  /* ---------- bilgisayar ---------- */
  const LV = [{ react: .42, acc: .45, rec: .6 }, { react: .25, acc: .7, rec: .85 }, { react: .13, acc: .9, rec: 1 }];
  function cpuThink(f, dt) {
    const out = cpuThink0(f, dt), m = mainP(), L = LV[f.cpuLv || 0];
    const onStage = f.x > m.x0 && f.x < m.x1 && f.y <= m.y + 2;
    if (onStage && Math.random() < .3 + L.rec * .7) {
      // kenar koruması
      if ((f.x < m.x0 + 40 && out.mx < 0) || (f.x > m.x1 - 40 && out.mx > 0)) out.mx = 0;
      if (out.sp && !(out.my < -.5)) { const d = f.face > 0 ? m.x1 - f.x : f.x - m.x0; if (d < 220 || (!f.ground && f.ch !== "kedi")) out.sp = false; }
    }
    if (!onStage && out.sp && !(out.my < -.5)) out.sp = false;
    return out;
  }
  function cpuThink0(f, dt) {
    const A = f.ai, L = LV[f.cpuLv || 0], m = mainP();
    A.t -= dt;
    const out = { mx: A.mx, my: A.my || 0, jump: false, atk: false, sp: false };
    // kurtarma her zaman öncelikli
    const off = f.x < m.x0 - 10 || f.x > m.x1 + 10 || (f.y > m.y + 30);
    if (off && !f.ground) {
      out.mx = f.x < (m.x0 + m.x1) / 2 ? 1 : -1; out.my = 0;
      if (f.vy > 0 && f.y > m.y - 60) { if (f.jumps > 0 && Math.random() < L.rec) out.jump = true; else if (!f.upUsed && f.y > m.y - 10) { out.sp = true; out.my = -1; } }
      return out;
    }
    if (A.t > 0) return out;
    A.t = L.react * rnd(.7, 1.3);
    const es = enemies(f); if (!es.length) { out.mx = 0; return out; }
    const tgt = es.sort((a, b) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y) - Math.abs(b.x - f.x) - Math.abs(b.y - f.y))[0];
    const tOff = tgt.x < m.x0 || tgt.x > m.x1 || tgt.y > m.y + 20;
    const dx = tgt.x - f.x, dy = (tgt.y - tgt.C.h / 2) - (f.y - f.C.h / 2);
    // yakındaki eşyayı geçerken al
    const it = !f.item && G.items.find((i) => !i.taken && i.ground && Math.abs(i.x - f.x) < 90 && Math.abs(i.y - f.y) < 30);
    let gx = tgt.x; if (it && Math.random() < .6) gx = it.x;
    if (tOff) gx = clamp(gx, m.x0 + 50, m.x1 - 50);
    A.mx = Math.abs(gx - f.x) > 24 ? Math.sign(gx - f.x) : 0; A.my = 0;
    out.mx = A.mx;
    if (dy < -60 && Math.abs(dx) < 240) { if (f.ground) out.jump = true; else if (f.jumps > 0 && f.vy > -100 && Math.random() < .5) out.jump = true; }
    if (dy > 70 && f.ground && f.ground !== m) { A.my = 1; out.my = 1; }
    const inR = Math.abs(dx) < 66 && Math.abs(dy) < 70;
    if (inR && Math.random() < L.acc) {
      f.face = Math.sign(dx) || f.face; out.atk = true;
      if (dy < -35) out.my = -1; else if (dy > 35 && !f.ground) out.my = 1; else if (Math.random() < .55) out.mx = Math.sign(dx); else out.mx = 0;
      if (Math.random() < .15 && f.ground) { out.atk = false; out.sp = true; out.my = 0; out.mx = Math.sign(dx); }
    } else if (f.ch === "kedi" && Math.abs(dy) < 40 && Math.abs(dx) < 380 && f.spCd <= 0 && Math.random() < .3 * L.acc) { out.sp = true; out.mx = Math.sign(dx); }
    if (f.item && Math.abs(dy) < 60 && Math.abs(dx) < 320) { out.atk = true; f.face = Math.sign(dx) || f.face; }
    return out;
  }

  /* ---------- eşyalar ve mermiler ---------- */
  function spawnItem() {
    const m = mainP(), k = pick(["elma", "yildiz", "yastik", "yastik", "balon", "balon"]);
    G.items.push({ k, x: rnd(m.x0 + 40, m.x1 - 40), y: -20, vy: 0, t: 0, ground: false });
  }
  function updateWorld(dt) {
    // platformlar
    for (const p of G.plats) { const ox = p.x0, oy = p.y; const s = Math.sin(G.time * (p.sp || 0) + (p.ph || 0)); if (p.mx) { p.x0 = p.bx0 + s * p.mx; p.x1 = p.bx1 + s * p.mx; } if (p.my) p.y = p.by + s * p.my; p.dx = p.x0 - ox; p.dy = p.y - oy; }
    G.itemT -= dt; if (G.itemT <= 0 && G.items.length < 3) { G.itemT = rnd(8, 12); spawnItem(); }
    for (const it of G.items) {
      it.t += dt;
      if (!it.ground) { it.vy += 900 * dt; it.y += it.vy * dt; for (const p of allPlats()) if (it.x > p.x0 && it.x < p.x1 && it.y >= p.y && it.y - it.vy * dt <= p.y + 2) { it.y = p.y; it.vy = 0; it.ground = p; } }
      else if (it.ground.dx !== undefined) { it.x += it.ground.dx; it.y = it.ground.y; }
      if (it.y > H + 50 || it.t > 20) it.taken = true;
    }
    G.items = G.items.filter((i) => !i.taken);
    for (const s of G.shots) {
      s.life -= dt; if (s.grav) s.vy += 700 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += dt * 12;
      for (const o of G.fs) {
        if (o === s.owner || o.team === s.owner.team || o.stocks <= 0 || o.ko > 0 || o.inv > 0) continue;
        if (Math.abs(o.x - s.x) < o.C.w / 2 + s.r && s.y > o.y - o.C.h - s.r && s.y < o.y + s.r) {
          if (s.k === "balon") explode(s); else applyHit(s.owner, o, s, Math.sign(s.vx) || 1);
          s.life = 0; break;
        }
      }
      if (s.k === "balon" && s.life > 0) { const m = mainP(); if (s.y >= m.y && s.x > m.x0 && s.x < m.x1) { explode(s); s.life = 0; } }
      if (s.life <= 0 && s.k === "balon" && !s.done) explode(s);
    }
    G.shots = G.shots.filter((s) => s.life > 0);
  }
  function explode(s) {
    if (s.done) return; s.done = true; sfx.boom(); G.shake = .5;
    for (let k = 0; k < 26; k++) { const an = Math.random() * TAU, sp = rnd(100, 420); G.parts.push({ x: s.x, y: s.y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, t: 0, d: .5, col: pick(["#FF5A4E", "#FFD23F", "#FF8AA8"]), s: rnd(3, 7) }); }
    G.parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, t: 0, d: .25, col: "#FFF0C0", s: 70, ring: true });
    for (const o of G.fs) { if (o.stocks <= 0 || o.ko > 0 || o.inv > 0) continue; const d = Math.hypot(o.x - s.x, o.y - o.C.h / 2 - s.y); if (d < 80 && o !== s.owner) applyHit(s.owner, o, { dmg: 14, base: 360, sc: 6.5, ang: 60 }, Math.sign(o.x - s.x) || 1); }
  }

  /* ---------- güncelleme ---------- */
  function update(dt) {
    if (!G || G.paused) return;
    if (G.slow > 0) { G.slow -= dt; dt *= .35; }
    if (G.stop > 0) { G.stop -= dt; return; }
    G.time += dt; G.shake = Math.max(0, G.shake - dt);
    if (G.start > 0) G.start -= dt;
    updateWorld(dt);
    for (const f of G.fs) updateF(f, dt);
    for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.ring || p.beam !== undefined ? 0 : 300) * dt; }
    G.parts = G.parts.filter((p) => p.t < p.d);
    G.pops = G.pops.filter((p) => G.time - p.time < 1.2);
  }

  /* ---------- çizim ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, stroke) { ctx.font = "700 " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = "rgba(60,20,10,.75)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  const OL = "#3A2418";
  function drawStage() {
    const S = G.S, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, S.sky[0]); g.addColorStop(1, S.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const m = S.main, t = G.time;
    if (G.si === 0) {
      ctx.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 6; i++) { const x = (i * 190 + t * 12) % (W + 200) - 100, y = 60 + (i * 53) % 200; ctx.beginPath(); ctx.ellipse(x, y, 60, 18, 0, 0, TAU); ctx.ellipse(x - 30, y + 5, 34, 14, 0, 0, TAU); ctx.ellipse(x + 30, y - 8, 36, 17, 0, 0, TAU); ctx.fill(); }
      // yüzen ada
      ctx.fillStyle = "#8A6A4A"; ctx.beginPath(); ctx.moveTo(m.x0, m.y); ctx.lineTo(m.x1, m.y); ctx.lineTo(m.x1 - 60, m.y + 70); ctx.lineTo(560, m.y + 140); ctx.lineTo(420, m.y + 150); ctx.lineTo(m.x0 + 60, m.y + 70); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6A4A2E"; ctx.beginPath(); ctx.moveTo(m.x0 + 60, m.y + 70); ctx.lineTo(420, m.y + 150); ctx.lineTo(480, m.y + 90); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6CC24A"; rr(m.x0, m.y - 4, m.x1 - m.x0, 20, 8); ctx.fill(); ctx.fillStyle = "#8AD860"; ctx.fillRect(m.x0 + 6, m.y - 4, m.x1 - m.x0 - 12, 5);
      for (const p of G.plats) cloudPlat(p);
    } else if (G.si === 1) {
      ctx.fillStyle = "#7AAA5A"; for (let i = 0; i < 8; i++) { const x = i * 140 - 20; ctx.beginPath(); ctx.arc(x, 520, 90, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#8A5A30"; ctx.fillRect(440, 150, 80, H); ctx.fillStyle = "#6A4020"; ctx.fillRect(470, 150, 10, H);
      ctx.fillStyle = "#3E8E3A"; ctx.beginPath(); ctx.arc(480, 120, 150, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(360, 150, 90, 0, TAU); ctx.arc(600, 150, 90, 0, TAU); ctx.fill();
      ctx.fillStyle = "#A8703A"; rr(m.x0, m.y - 4, m.x1 - m.x0, 26, 6); ctx.fill(); ctx.fillStyle = "#C8925A"; ctx.fillRect(m.x0 + 4, m.y - 4, m.x1 - m.x0 - 8, 6);
      ctx.strokeStyle = "#7A4A20"; ctx.lineWidth = 2; for (let x = m.x0 + 30; x < m.x1; x += 40) { ctx.beginPath(); ctx.moveTo(x, m.y); ctx.lineTo(x, m.y + 22); ctx.stroke(); }
      for (const p of G.plats) branch(p);
    } else {
      ctx.fillStyle = "#F8D080"; ctx.beginPath(); ctx.arc(780, 140, 60, 0, TAU); ctx.fill();
      ctx.fillStyle = "#3A8AC8"; ctx.fillRect(0, 500, W, 100); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = (i * 97 + t * 30) % W; ctx.beginPath(); ctx.moveTo(x, 520 + (i % 3) * 20); ctx.quadraticCurveTo(x + 15, 512 + (i % 3) * 20, x + 30, 520 + (i % 3) * 20); ctx.stroke(); }
      const bob = Math.sin(t * 1.2) * 3;
      ctx.fillStyle = "#8A4A2A"; ctx.beginPath(); ctx.moveTo(m.x0 - 20, m.y + bob); ctx.lineTo(m.x1 + 20, m.y + bob); ctx.lineTo(m.x1 - 40, m.y + 90 + bob); ctx.lineTo(m.x0 + 40, m.y + 90 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6A3A1A"; for (let k = 0; k < 4; k++) ctx.fillRect(m.x0 + 20, m.y + 20 + k * 18 + bob, m.x1 - m.x0 - 40, 3);
      ctx.fillStyle = "#C8925A"; rr(m.x0 - 20, m.y - 6 + bob, m.x1 - m.x0 + 40, 14, 4); ctx.fill();
      ctx.fillStyle = "#5A3A1E"; ctx.fillRect(474, 120, 12, m.y - 120);
      ctx.fillStyle = "#FFF6E0"; ctx.beginPath(); ctx.moveTo(488, 130); ctx.quadraticCurveTo(600 + Math.sin(t) * 6, 190, 488, 260); ctx.fill(); ctx.beginPath(); ctx.moveTo(472, 140); ctx.quadraticCurveTo(380 + Math.sin(t) * 6, 200, 472, 260); ctx.fill();
      ctx.fillStyle = "#1A1A1A"; ctx.beginPath(); ctx.moveTo(486, 110); ctx.lineTo(530, 120); ctx.lineTo(486, 130); ctx.fill(); txt("☠", 503, 120, 12, "#fff");
      for (const p of G.plats) plank(p);
    }
  }
  function cloudPlat(p) { const w = p.x1 - p.x0; ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.ellipse(p.x0 + w / 2, p.y + 8, w / 2 + 6, 14, 0, 0, TAU); ctx.ellipse(p.x0 + w * .3, p.y + 2, w * .22, 12, 0, 0, TAU); ctx.ellipse(p.x0 + w * .7, p.y + 2, w * .24, 13, 0, 0, TAU); ctx.fill(); }
  function branch(p) { ctx.fillStyle = "#8A5A30"; rr(p.x0, p.y - 2, p.x1 - p.x0, 14, 7); ctx.fill(); ctx.fillStyle = "#4E9E3A"; ctx.beginPath(); ctx.arc(p.x0 + 10, p.y - 4, 10, 0, TAU); ctx.arc(p.x1 - 10, p.y - 6, 12, 0, TAU); ctx.fill(); }
  function plank(p) { ctx.fillStyle = "#B07840"; rr(p.x0, p.y - 2, p.x1 - p.x0, 12, 3); ctx.fill(); ctx.strokeStyle = "#7A4A20"; ctx.lineWidth = 1.5; ctx.stroke(); if (p.my) { ctx.strokeStyle = "#5A3A1E"; ctx.beginPath(); ctx.moveTo(p.x0 + 6, p.y); ctx.lineTo(p.x0 + 6, 120); ctx.moveTo(p.x1 - 6, p.y); ctx.lineTo(p.x1 - 6, 120); ctx.stroke(); } }
  function drawFighter(f) {
    if (f.stocks <= 0 || f.ko > 0) return;
    const C = f.C, t = f.t, st = f.state, A = f.atk;
    if (f.inv > 0 && Math.floor(G.time * 14) % 2 && !f.float) ctx.globalAlpha = .5;
    ctx.save(); ctx.translate(f.x, f.y);
    // gölge
    if (f.ground) { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 2, C.w * .55, 6, 0, 0, TAU); ctx.fill(); }
    if (f.balloonT > 0) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -C.h); ctx.lineTo(0, -C.h - 40); ctx.stroke(); ctx.fillStyle = "#FF8AA8"; ctx.beginPath(); ctx.ellipse(0, -C.h - 58, 18, 22, 0, 0, TAU); ctx.fill(); }
    if (f.float) { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.ellipse(0, 4, 40, 10, 0, 0, TAU); ctx.fill(); }
    ctx.scale(f.face, 1);
    let lean = 0, sq = 1;
    if (st === "hit") lean = -.35 + Math.sin(t * 30) * .1; else if (st === "run") lean = .1; else if (st === "air") sq = f.vy < 0 ? 1.06 : .97;
    if (f.atk && (f.atk.k === "slide")) lean = 1.2;
    ctx.rotate(lean);
    const h = C.h, w = C.w, bob = st === "idle" ? Math.sin(t * 4) * 1.5 : st === "run" ? Math.abs(Math.sin(t * 14)) * 3 : 0;
    ctx.translate(0, -bob); ctx.scale(1, sq);
    const flash = f.flash > 0, col = flash ? "#FFFFFF" : C.col, dk = flash ? "#FFFFFF" : C.dk;
    // bacaklar
    const lg = st === "run" ? Math.sin(t * 14) * 6 : st === "air" ? 3 : 0;
    ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(-w * .22 + lg, -5, 8, 6, 0, 0, TAU); ctx.ellipse(w * .22 - lg, -5, 8, 6, 0, 0, TAU); ctx.fill();
    // kuyruk
    if (f.ch === "kedi") { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-w * .4, -h * .35); ctx.quadraticCurveTo(-w * .8, -h * .5 + Math.sin(t * 3) * 6, -w * .65, -h * .8); ctx.stroke(); ctx.lineCap = "butt"; }
    if (f.ch === "tavsan") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-w * .45, -h * .35, 7, 0, TAU); ctx.fill(); }
    // gövde
    ctx.fillStyle = col; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -h * .38, w * .45, h * .32, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? "#fff" : C.belly; ctx.beginPath(); ctx.ellipse(w * .06, -h * .34, w * .28, h * .22, 0, 0, TAU); ctx.fill();
    // kollar / vuruş
    let ax = w * .4, ay = -h * .42;
    if (A && A.M && A.t >= A.M.st - .02 && A.t <= A.M.st + A.M.ac + .04 && A.M.hb && A.M.hb[0]) { const hb = A.M.hb[0]; ax = hb[0] * .8; ay = hb[1] * .9; }
    else if (st === "hit") { ax = w * .3; ay = -h * .9; }
    ctx.strokeStyle = dk; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(w * .2, -h * .45); ctx.lineTo(ax, ay); ctx.moveTo(-w * .2, -h * .45); ctx.lineTo(-w * .45, -h * .3 + (st === "run" ? Math.sin(t * 14) * 5 : 0)); ctx.stroke(); ctx.lineCap = "butt";
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ax, ay, 7, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    // kafa
    const hy = -h * .78, hr = w * .42;
    if (C.ear === "long") { ctx.fillStyle = col; ctx.strokeStyle = OL; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * hr * .35, hy - hr * 1.3, 6, 17, s * .15 - (st === "air" ? .2 : 0), 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#FFC0D0"; ctx.beginPath(); ctx.ellipse(s * hr * .35, hy - hr * 1.3, 3, 12, s * .15, 0, TAU); ctx.fill(); ctx.fillStyle = col; } }
    if (C.ear === "round") { for (const s of [-1, 1]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(s * hr * .7, hy - hr * .7, 9, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = C.belly; ctx.beginPath(); ctx.arc(s * hr * .7, hy - hr * .7, 4.5, 0, TAU); ctx.fill(); } }
    if (C.ear === "cat") { ctx.fillStyle = col; ctx.strokeStyle = OL; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * hr * .9, hy - hr * .2); ctx.lineTo(s * hr * .7, hy - hr * 1.25); ctx.lineTo(s * hr * .1, hy - hr * .75); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    ctx.fillStyle = col; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, hy, hr, 0, TAU); ctx.fill(); ctx.stroke();
    if (f.ch === "penguen") { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(hr * .2, hy + 3, hr * .62, hr * .6, 0, 0, TAU); ctx.fill(); }
    // yüz
    const hurt = st === "hit";
    ctx.fillStyle = "#1A1010"; ctx.strokeStyle = "#1A1010"; ctx.lineWidth = 2;
    if (hurt) { for (const ex of [hr * .05, hr * .55]) { ctx.beginPath(); ctx.moveTo(ex - 4, hy - 7); ctx.lineTo(ex + 4, hy + 1); ctx.moveTo(ex + 4, hy - 7); ctx.lineTo(ex - 4, hy + 1); ctx.stroke(); } }
    else { for (const ex of [hr * .05, hr * .55]) { ctx.beginPath(); ctx.arc(ex, hy - 3, 3.2, 0, TAU); ctx.fill(); } ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(hr * .08, hy - 4.5, 1.2, 0, TAU); ctx.arc(hr * .58, hy - 4.5, 1.2, 0, TAU); ctx.fill(); }
    if (f.ch === "penguen") { ctx.fillStyle = "#F2A23A"; ctx.beginPath(); ctx.moveTo(hr * .3, hy + 2); ctx.lineTo(hr * 1.05, hy + 6); ctx.lineTo(hr * .3, hy + 10); ctx.fill(); }
    else { ctx.fillStyle = f.ch === "ayi" ? "#3A2418" : "#FF8AA8"; ctx.beginPath(); ctx.arc(hr * .32, hy + 4, 3, 0, TAU); ctx.fill(); ctx.strokeStyle = "#1A1010"; ctx.lineWidth = 1.5; ctx.beginPath(); if (hurt) ctx.arc(hr * .32, hy + 12, 3, 0, TAU); else ctx.arc(hr * .32, hy + 7, 4, .3, Math.PI - .3); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,110,110,.45)"; ctx.beginPath(); ctx.arc(hr * .75, hy + 5, 4, 0, TAU); ctx.fill();
    if (cfg.crowns[f.ch] && f.ctrl !== "cpu") { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(-9, hy - hr + 2); ctx.lineTo(-9, hy - hr - 10); ctx.lineTo(-4, hy - hr - 4); ctx.lineTo(0, hy - hr - 12); ctx.lineTo(4, hy - hr - 4); ctx.lineTo(9, hy - hr - 10); ctx.lineTo(9, hy - hr + 2); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
    if (f.portrait) return;
    // taşınan eşya
    if (f.item) drawItem(f.item, f.x + f.face * 20, f.y - C.h - 4, 0);
    if (f.star > 0) { ctx.strokeStyle = "hsl(" + (G.time * 400 % 360) + ",90%,65%)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(f.x, f.y - C.h / 2, C.w * .8, C.h * .7, 0, 0, TAU); ctx.stroke(); }
    // isim etiketi
    ctx.fillStyle = f.col; ctx.beginPath(); ctx.moveTo(f.x - 6, f.y - C.h - 22); ctx.lineTo(f.x + 6, f.y - C.h - 22); ctx.lineTo(f.x, f.y - C.h - 14); ctx.fill();
    txt(f.ctrl === "cpu" ? "CPU" : f.name, f.x, f.y - C.h - 30, 12, f.col, "center", 3);
    // ekran dışı göstergesi
    if (f.y < 0 || f.x < 0 || f.x > W) { const ix = clamp(f.x, 24, W - 24), iy = clamp(f.y - 30, 24, H - 24); ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(ix, iy, 16, 0, TAU); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); txt(Math.round(f.dmg) + "%", ix, iy + 1, 10, "#fff"); }
  }
  function drawItem(k, x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    if (k === "elma") { ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.arc(-4, 0, 9, 0, TAU); ctx.arc(4, 0, 9, 0, TAU); ctx.fill(); ctx.fillStyle = "#4CAF50"; ctx.beginPath(); ctx.ellipse(4, -11, 5, 2.5, -.5, 0, TAU); ctx.fill(); }
    else if (k === "yildiz") { ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = "#C88A00"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (k === "yastik") { ctx.fillStyle = "#FFF0F8"; ctx.strokeStyle = "#C8A0B8"; ctx.lineWidth = 2; rr(-16, -10, 32, 20, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#FF8AA8"; ctx.beginPath(); ctx.arc(0, 0, 3, 0, TAU); ctx.fill(); }
    else if (k === "balon" || k === "yarn") { if (k === "yarn") { ctx.fillStyle = "#FF8AA8"; ctx.beginPath(); ctx.arc(0, 0, 11, 0, TAU); ctx.fill(); ctx.strokeStyle = "#D85A88"; ctx.lineWidth = 1.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 9, i, i + 2); ctx.stroke(); } } else { ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.ellipse(0, -2, 12, 14, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#3A2418"; ctx.fillRect(-2, 11, 4, 4); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(6, 20, 3, 24); ctx.stroke(); if (Math.sin(G.time * 20) > 0) { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.arc(3, 25, 3, 0, TAU); ctx.fill(); } } }
    ctx.restore();
  }
  function drawHud() {
    const n = G.fs.length, cw = Math.min(210, (W - 40) / n);
    G.fs.forEach((f, k) => {
      const x = W / 2 - n * cw / 2 + k * cw + 6, y = H - 64;
      rr(x, y, cw - 12, 56, 12); ctx.fillStyle = "rgba(40,20,10,.55)"; ctx.fill(); ctx.strokeStyle = f.col; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(x + 28, y + 28, 22, 0, TAU); ctx.fillStyle = f.C.col; ctx.fill(); ctx.clip(); const fake = { ...f, x: x + 28, y: y + 58, state: "idle", atk: null, item: null, star: 0, flash: 0, inv: 0, ground: null, balloonT: 0, float: 0, face: 1, ko: 0, stocks: 1 }; drawPortrait(fake); ctx.restore();
      const d = Math.round(f.dmg), dc = d < 50 ? "#FFFFFF" : d < 100 ? "#FFD23F" : d < 150 ? "#FF8A3A" : "#FF3A2A";
      const shake = f.flash > 0 ? (Math.random() - .5) * 6 : 0;
      txt(f.stocks > 0 ? d + "%" : "—", x + 96 + shake, y + 24, 28, dc, "center", 4);
      for (let s = 0; s < f.stocks; s++) { ctx.fillStyle = f.col; ctx.beginPath(); ctx.arc(x + 64 + s * 14, y + 46, 5, 0, TAU); ctx.fill(); }
      txt(f.ctrl === "cpu" ? "CPU" : f.name, x + cw - 20, y + 46, 11, "#fff", "right");
      if (f.easy) txt("⭐", x + cw - 22, y + 14, 12, "#fff");
    });
  }
  function drawPortrait(f) { f.portrait = true; drawFighter(f); }
  function render() {
    if (!G) { ctx.fillStyle = "#FFB888"; ctx.fillRect(0, 0, W, H); return; }
    const sx = G.shake > 0 ? (Math.random() - .5) * G.shake * 22 : 0, sy = G.shake > 0 ? (Math.random() - .5) * G.shake * 22 : 0;
    ctx.save(); ctx.translate(sx, sy);
    drawStage();
    for (const it of G.items) drawItem(it.k, it.x, it.y - 14 + (it.ground ? Math.sin(G.time * 3 + it.x) * 2 : 0), 0);
    for (const f of G.fs) drawFighter(f);
    for (const s of G.shots) drawItem(s.k, s.x, s.y, s.rot);
    for (const p of G.parts) {
      const a = p.t / p.d;
      if (p.beam !== undefined) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.beam); ctx.globalAlpha = 1 - a; const g2 = ctx.createLinearGradient(0, 0, 700, 0); g2.addColorStop(0, "#FFFFFF"); g2.addColorStop(.3, p.col); g2.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(700, -60 * (1 - a)); ctx.lineTo(700, 60 * (1 - a)); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; continue; }
      if (p.ring) { ctx.strokeStyle = p.col; ctx.globalAlpha = 1 - a; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (.4 + a), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; continue; }
      ctx.globalAlpha = 1 - a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (const p of G.pops) { const a = G.time - p.time; ctx.globalAlpha = Math.max(0, 1 - a / 1.2); txt(p.t, p.x, p.y - a * 30, 22, p.col, "center", 5); ctx.globalAlpha = 1; }
    ctx.restore();
    drawHud();
    if (G.start > 0) { const n = Math.ceil(G.start - .2); txt(n > 0 ? String(n) : "Başla!", W / 2, H / 2 - 60, 80, "#FFD23F", "center", 8); }
    if (G.paused) { ctx.fillStyle = "rgba(40,20,10,.5)"; ctx.fillRect(0, 0, W, H); txt("Duraklatıldı", W / 2, H / 2, 44, "#fff", "center", 6); }
  }

  /* ---------- menü ve akış ---------- */
  const card = $("card"), cin = $("cin");
  function showCard(html, binds) { cin.innerHTML = html; card.hidden = false; for (const id in binds) { const el = cin.querySelector("#" + id); if (el) el.onclick = () => { audio(); binds[id](); }; } const f = cin.querySelector(".go") || cin.querySelector("button"); if (f) f.focus(); }
  const hideCard = () => { card.hidden = true; };
  function togglePause() { if (!G) return; G.paused = !G.paused; $("pauseBtn").setAttribute("aria-pressed", G.paused); }
  let tour = null;
  function fightersFor(mode) {
    const p = (i, team, ctrl, lv) => mkF(i, cfg.ch[i], team, cfg.names[i] || ("Oyuncu " + (i + 1)), ctrl, lv, cfg.easy[i], PCOL[i]);
    if (mode === "duel") return [p(0, 0, 0), cfg.cpu ? mkF(1, cfg.ch[1], 1, "CPU", "cpu", 1, false, PCOL[1]) : p(1, 1, 1)];
    if (mode === "team") { const others = CK.filter((k) => k !== cfg.ch[0] && k !== cfg.ch[1]); return [p(0, 0, 0), cfg.cpu ? mkF(1, cfg.ch[1], 0, "CPU", "cpu", 1, false, PCOL[1]) : p(1, 0, 1), mkF(2, others[0] || "ayi", 1, "CPU", "cpu", 1, false, "#8A8A98"), mkF(3, others[1] || "kedi", 1, "CPU", "cpu", 1, false, "#6A6A78")]; }
    // turnuva
    const opp = tour.order[tour.round], lv = [0, 1, 1, 2][tour.round];
    return [p(0, 0, 0), mkF(1, opp, 1, "CPU", "cpu", lv, false, "#9A9AA8")];
  }
  function startMatch() {
    $("setup").hidden = true; $("tpads").hidden = false;
    const mode = cfg.mode;
    if (mode === "tour" && !tour) tour = { round: 0, order: CK.filter((k) => k !== cfg.ch[0]).concat([cfg.ch[0]]).slice(0, 4) };
    const stg = mode === "tour" ? tour.round % 3 : cfg.stage;
    newMatch({ stage: stg, fighters: fightersFor(mode), mode });
    if (mode === "tour") G.banner = "Tur " + (tour.round + 1) + "/4";
  }
  function showEnd() {
    if (!G || !G.over) return; sfx.win();
    const win = G.fs.filter((f) => f.team === G.winner), names = win.map((f) => f.ctrl === "cpu" ? "CPU (" + CHARS[f.ch].n + ")" : f.name).join(" & ");
    const stats = G.fs.map((f) => `<b style="color:${f.col}">${esc(f.ctrl === "cpu" ? "CPU" : f.name)}</b>: ${f.kos} uçurdu`).join(" · ");
    if (G.mode === "tour") {
      const youWin = G.winner === 0;
      if (youWin && tour.round < 3) { showCard(`<h2>Tur ${tour.round + 1} kazanıldı!</h2><p>Sıradaki rakip: <b>${esc(CHARS[tour.order[tour.round + 1]].n)}</b></p><p>${stats}</p><button class="btn go" id="b1" type="button">Devam ▶</button>`, { b1: () => { hideCard(); tour.round++; startMatch(); } }); return; }
      if (youWin) { cfg.crowns[cfg.ch[0]] = true; saveCfg(); showCard(`<h2>🏆 Turnuva şampiyonu!</h2><p>${esc(cfg.names[0])} ve ${esc(CHARS[cfg.ch[0]].n)} dört rakibi de yendi. Artık başında bir taç var!</p><button class="btn go" id="b1" type="button">Menü</button>`, { b1: () => { hideCard(); tour = null; openMenu(); } }); return; }
      showCard(`<h2>Turnuva bitti</h2><p>${tour.round + 1}. turda kaybettin. Tekrar dene!</p><button class="btn go" id="b1" type="button">Baştan başla</button><button class="btn" id="b2" type="button">Menü</button>`, { b1: () => { hideCard(); tour = null; startMatch(); }, b2: () => { hideCard(); tour = null; openMenu(); } }); return;
    }
    showCard(`<h2>🏆 ${esc(names)} kazandı!</h2><p>${stats}</p><button class="btn go" id="b1" type="button">Rövanş ▶</button><button class="btn" id="b2" type="button">Menü</button>`, { b1: () => { hideCard(); startMatch(); }, b2: () => { hideCard(); openMenu(); } });
  }
  function openMenu() {
    G = null; tour = null; hideCard(); $("setup").hidden = false; $("tpads").hidden = true;
    $("modeSeg").innerHTML = [["duel", "⚔ Düello"], ["team", "🤝 Takım (ikiniz vs CPU)"], ["tour", "🏆 Turnuva (1 kişi)"]].map(([k, t]) => `<button class="tg" data-m="${k}" type="button" aria-pressed="${cfg.mode === k}">${t}</button>`).join("");
    for (let i = 0; i < 2; i++) {
      const hide = i === 1 && cfg.mode === "tour";
      $("pick" + i).style.display = hide ? "none" : "";
      $("pick" + i).style.setProperty("--pc", PCOL[i]);
      $("pick" + i).innerHTML = `<input data-n="${i}" maxlength="10" value="${esc(cfg.names[i])}" aria-label="${i + 1}. oyuncu adı">` + CK.map((k) => `<button class="ch" type="button" data-c="${k}" data-p="${i}" style="--cc:${CHARS[k].col === "#2E3A5A" ? "#8AB8E8" : CHARS[k].col}" aria-pressed="${cfg.ch[i] === k}">${cfg.crowns[k] ? "👑 " : ""}${CHARS[k].n}</button>`).join("") + `<button class="tg" data-e="${i}" type="button" aria-pressed="${cfg.easy[i]}" title="Kolay: güvenlik balonu ve daha az uçma">⭐ Kolay</button>` + (i === 1 ? `<button class="tg" id="cpuT" type="button" aria-pressed="${cfg.cpu}">${cfg.cpu ? "🤖 Bilgisayar" : "👤 İnsan"}</button>` : "");
    }
    $("stageSeg").innerHTML = STAGES.map((s, i) => `<button class="tg" data-s="${i}" type="button" aria-pressed="${cfg.stage === i}">${s.n}</button>`).join("");
    $("stockSeg").innerHTML = [2, 3, 4].map((n) => `<button class="tg" data-k="${n}" type="button" aria-pressed="${cfg.stocks === n}">${n} can</button>`).join("");
    document.querySelectorAll("#setup [data-m]").forEach((b) => b.onclick = () => { cfg.mode = b.dataset.m; saveCfg(); openMenu(); });
    document.querySelectorAll("#setup [data-c]").forEach((b) => b.onclick = () => { cfg.ch[+b.dataset.p] = b.dataset.c; saveCfg(); openMenu(); });
    document.querySelectorAll("#setup [data-e]").forEach((b) => b.onclick = () => { const i = +b.dataset.e; cfg.easy[i] = !cfg.easy[i]; saveCfg(); openMenu(); });
    document.querySelectorAll("#setup [data-s]").forEach((b) => b.onclick = () => { cfg.stage = +b.dataset.s; saveCfg(); openMenu(); });
    document.querySelectorAll("#setup [data-k]").forEach((b) => b.onclick = () => { cfg.stocks = +b.dataset.k; saveCfg(); openMenu(); });
    document.querySelectorAll("#setup [data-n]").forEach((el) => el.oninput = () => { cfg.names[+el.dataset.n] = el.value.trim().slice(0, 10); saveCfg(); });
    const ct = $("cpuT"); if (ct) ct.onclick = () => { cfg.cpu = !cfg.cpu; saveCfg(); openMenu(); };
  }
  $("startBtn").onclick = () => { audio(); startMatch(); };
  $("menuBtn").onclick = () => { audio(); openMenu(); };
  $("pauseBtn").onclick = () => { audio(); togglePause(); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);
  document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.paused && !G.over) togglePause(); });

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 50, 12, 19).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  openMenu();
  let last = performance.now();
  function frame(t) { const dt = Math.min(1 / 30, (t - last) / 1000); last = t; if (card.hidden) { const n = 2; for (let i = 0; i < n; i++) update(dt / n); } render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  window.__pa = {
    get G() { return G; }, cfg: () => cfg, update, render, CHARS, newMatch, mkF, startMatch, setFast(v) { fast = v; },
    // iki bilgisayar dövüşü
    sim(chA, chB, lvA, lvB, stg, easyA) {
      fast = true; newMatch({ stage: stg || 0, fighters: [mkF(0, chA, 0, "A", "cpu", lvA, !!easyA, PCOL[0]), mkF(1, chB, 1, "B", "cpu", lvB, false, PCOL[1])], mode: "sim" });
      let t = 0; while (!G.over && t < 240) { update(1 / 60); t += 1 / 60; } fast = false;
      const r = { win: G.winner, t: Math.round(t), stocks: G.fs.map((f) => f.stocks), sd: G.fs.map((f) => f.sd || 0), falls: G.fs.map((f) => f.falls) }; G = null; hideCard(); return r;
    }
  };
})();
