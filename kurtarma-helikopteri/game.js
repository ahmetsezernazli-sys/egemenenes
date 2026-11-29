(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "kurtarma-helikopteri";

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false, rotorG = null, rotorF = null;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  let nb = null;
  function noiseBuf() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } return nb; }
  function audio() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      s.buffer = noiseBuf(); s.loop = true; f.type = "lowpass"; f.frequency.value = 260; g.gain.value = 0; lfo.frequency.value = 14; lg.gain.value = .5; lfo.connect(lg); lg.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(master); s.start(); lfo.start(); rotorG = g; rotorF = f;
    }
    if (ac.state === "suspended") ac.resume();
  }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf(); f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    pick() { const t = now(); [660, 880, 1100].forEach((f, i) => tone(f, .12, "triangle", .07, t + i * .06)); },
    save() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, "triangle", .08, t + i * .08)); },
    bump() { noise(.2, .2, 300, 1); tone(110, .15, "square", .06); }, splash() { noise(.3, .12, 1200, .8); },
    hiss() { noise(.35, .1, 3000, .6); }, out() { tone(880, .1, "sine", .06); tone(1320, .2, "sine", .05, now() + .08); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); }, tap() { tone(700, .05, "triangle", .05); },
    win() { const t = now(); [[523, 0], [659, .14], [784, .28], [1047, .44], [988, .6], [1047, .72], [1319, .9]].forEach(([f, d]) => { tone(f, .3, "triangle", .08, t + d); tone(f / 2, .3, "sine", .05, t + d); }); }
  };
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- kayıt ----------
  let store = { stars: [], best: [], color: 0, easy: true };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  const totalStars = () => store.stars.reduce((a, b) => a + (b || 0), 0);
  const COLORS = [{ c: "#E8403A", d: "#A8241E", need: 0, n: "Kırmızı" }, { c: "#F2B21E", d: "#B07A0A", need: 8, n: "Sarı" }, { c: "#3A9A5A", d: "#1E6A3A", need: 18, n: "Yeşil" }, { c: "#7A4AD8", d: "#4A2A98", need: 28, n: "Mor" }];

  // ---------- görevler ----------
  const REG = [
    { n: "Sel", sky: ["#8AA8C0", "#D0DCE6"], hill: "#6AA85A", soil: "#7A5A3A", far: "#9AB0C4" },
    { n: "Orman Yangını", sky: ["#F0A060", "#FCE0B0"], hill: "#5A9A4A", soil: "#6A4A2E", far: "#C89070" },
    { n: "Dağ ve Deniz", sky: ["#5A8AA8", "#B8D4E4"], hill: "#8A9AA0", soil: "#5A5A66", far: "#7A94A8" }
  ];
  const LV = [
    { n: "Sel Başladı", r: 0, w: 2200, g: [[0, 420], [300, 420], [500, 560], [1700, 560], [1900, 430], [2200, 430]], water: [[0, 2200, 480]], houses: [[700, 140, 150], [1100, 160, 130], [1450, 140, 170]], pad: 2050, start: 150, res: [[760, "person"], [1170, "cat"], [1510, "dog"]] },
    { n: "Çatıda Bekleyenler", r: 0, w: 2600, g: [[0, 430], [260, 430], [420, 560], [2300, 560], [2420, 420], [2600, 420]], water: [[0, 2600, 485]], houses: [[600, 150, 150], [900, 130, 120], [1250, 180, 160], [1650, 150, 130], [2000, 140, 175]], pad: 2510, start: 130, res: [[660, "kid"], [960, "sheep"], [1330, "cow"], [1720, "person"], [2060, "cat"]] },
    { n: "Ada Çiftliği", r: 0, w: 2800, g: [[0, 430], [250, 430], [400, 560], [700, 470], [850, 470], [1000, 560], [1500, 560], [1650, 450], [1850, 450], [2000, 560], [2500, 560], [2650, 430], [2800, 430]], water: [[0, 2800, 490]], houses: [[1180, 160, 140], [2230, 150, 150]], pad: 2720, start: 120, res: [[770, "cow"], [1250, "person"], [1700, "sheep"], [1800, "dog"], [2300, "kid"]] },
    { n: "Fırtınalı Sel", r: 0, w: 3000, g: [[0, 420], [240, 420], [400, 560], [2700, 560], [2850, 420], [3000, 420]], water: [[0, 3000, 488]], houses: [[550, 150, 140], [850, 140, 170], [1150, 170, 120], [1500, 150, 160], [1850, 160, 140], [2200, 150, 175]], pad: 2925, start: 120, wind: .35, rain: 1, res: [[620, "person"], [915, "cat"], [1230, "cow"], [1570, "kid"], [1930, "dog"], [2270, "person"]] },
    { n: "Orman Yangını", r: 1, w: 2200, g: [[0, 470], [600, 470], [700, 560], [1000, 560], [1100, 470], [2200, 470]], water: [[640, 1060, 500]], pad: 140, start: 140, fires: [1400, 1800], res: [] },
    { n: "Kaçan Hayvanlar", r: 1, w: 2600, g: [[0, 470], [500, 470], [600, 560], [950, 560], [1050, 460], [1800, 440], [2600, 470]], water: [[540, 1010, 500]], pad: 150, start: 150, fires: [1300, 1700, 2250], res: [[1500, "cat"], [2050, "sheep"]] },
    { n: "Rüzgârlı Tepe", r: 1, w: 2800, g: [[0, 470], [400, 470], [600, 380], [800, 380], [950, 470], [1150, 560], [1500, 560], [1650, 470], [2100, 420], [2800, 470]], water: [[1100, 1550, 500]], pad: 150, start: 150, wind: .3, fires: [650, 760, 1950, 2450], res: [] },
    { n: "Büyük Yangın", r: 1, w: 3000, g: [[0, 470], [300, 470], [400, 560], [700, 560], [800, 460], [1600, 440], [1700, 560], [2000, 560], [2100, 460], [3000, 470]], water: [[350, 750, 500], [1650, 2050, 500]], pad: 140, start: 140, wind: .15, fires: [1000, 1350, 2400, 2750], res: [[1200, "dog"], [2600, "kid"]] },
    { n: "Dağcılar", r: 2, w: 2600, g: [[0, 480], [300, 480], [500, 300], [650, 300], [800, 420], [1100, 250], [1250, 250], [1450, 450], [1800, 330], [1950, 330], [2200, 480], [2600, 480]], water: [], pad: 2450, start: 120, wind: .4, res: [[575, "person"], [1175, "person"], [1875, "kid"]] },
    { n: "Batan Tekne", r: 2, w: 2600, g: [[0, 400], [250, 400], [400, 580], [2300, 580], [2450, 400], [2600, 400]], water: [[0, 2600, 450]], pad: 2525, start: 125, wind: .25, rain: 1, boat: { x: 1300, a: 250, w: 220 }, res: [[-60, "person", 1], [0, "kid", 1], [60, "dog", 1]] },
    { n: "Fener Kayalığı", r: 2, w: 2900, g: [[0, 400], [250, 400], [400, 580], [1100, 580], [1200, 420], [1450, 420], [1550, 580], [2500, 580], [2650, 400], [2900, 400]], water: [[0, 2900, 450]], pad: 2780, start: 125, wind: .3, fires: [1260, 1390], boat: { x: 2000, a: 200, w: 200 }, res: [[-40, "person", 1], [40, "cat", 1]] },
    { n: "Büyük Fırtına", r: 2, w: 3300, g: [[0, 400], [250, 400], [400, 580], [900, 580], [1000, 430], [1250, 430], [1350, 580], [2000, 580], [2100, 440], [2350, 440], [2450, 580], [3000, 580], [3080, 400], [3300, 400]], water: [[0, 3300, 450]], pad: 3160, start: 125, wind: .45, rain: 1, fires: [1060, 1190, 2180], boat: { x: 1680, a: 220, w: 220 }, res: [[2300, "sheep"], [-60, "person", 1], [0, "kid", 1], [60, "dog", 1]] }
  ];
  const WEIGHT = { cow: 2 };

  // ---------- seviye kurulumu ----------
  let L = null;
  function buildLevel(i) {
    const d = LV[i], n = Math.ceil(d.w / 4) + 2, base = new Float32Array(n), gh = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const x = k * 4; let j = 0; while (j < d.g.length - 2 && d.g[j + 1][0] < x) j++;
      const [x0, y0] = d.g[j], [x1, y1] = d.g[j + 1], t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
      base[k] = gh[k] = y0 + (y1 - y0) * (1 - Math.cos(Math.PI * t)) / 2;
    }
    for (const [hx, hw, hh] of d.houses || []) for (let k = Math.floor(hx / 4); k <= Math.ceil((hx + hw) / 4); k++) gh[k] = Math.min(gh[k], base[k] - hh);
    const boat = d.boat ? { x: d.boat.x, cx: d.boat.x, a: d.boat.a, w: d.boat.w, y: 0, t: 0 } : null;
    const res = d.res.map(([x, type, onBoat]) => ({ x, ox: x, type, onBoat: !!onBoat, state: "wait", y: 0, t: Math.random() * 6, hop: 0 }));
    const fires = (d.fires || []).map(x => ({ x, hp: 100, y: 0 }));
    L = { i, d, w: d.w, base, gh, boat, res, fires, saved: 0, crowd: [], drops: [], parts: [], time: 0, done: false, doneT: 0, wind: 0, windT: 0, rain: [] };
    if (boat) boatUpdate(0);
    for (const r of res) placeRes(r);
    for (const f of fires) f.y = groundAt(f.x);
    const ix = Math.floor(d.start / 4);
    heli = { x: d.start, y: gh[ix] - 120, vx: 0, vy: 0, tilt: 0, bumpT: 0 };
    rope = { len: 50, pts: [], water: 0, pax: [], pour: 0 };
    for (let k = 0; k <= RN; k++) rope.pts.push({ x: heli.x, y: heli.y + 22 + k * 5, px: heli.x, py: heli.y + 22 + k * 5 });
    if (d.rain) for (let k = 0; k < 120; k++) L.rain.push({ x: Math.random() * W, y: Math.random() * H, s: 600 + Math.random() * 300 });
  }
  function terrAt(x) { const k = Math.max(0, Math.min(L.gh.length - 2, x / 4)), i = Math.floor(k), f = k - i; return L.gh[i] * (1 - f) + L.gh[i + 1] * f; }
  function baseAt(x) { const k = Math.max(0, Math.min(L.base.length - 2, x / 4)), i = Math.floor(k), f = k - i; return L.base[i] * (1 - f) + L.base[i + 1] * f; }
  function boatDeck(x) { const b = L.boat; if (!b || Math.abs(x - b.x) > b.w / 2) return 1e9; return b.y; }
  function groundAt(x) { return Math.min(terrAt(x), boatDeck(x)); }
  function waterLevel(x) { for (const [a, b, y] of L.d.water) if (x >= a && x <= b) return y; return null; }
  function boatUpdate(t) { const b = L.boat; b.t = t; b.x = b.cx + Math.sin(t * .35) * b.a; b.y = 450 - 18 + Math.sin(t * 1.6) * 4; b.rock = Math.sin(t * 1.3) * .05; }
  function placeRes(r) { if (r.onBoat) { r.x = L.boat.x + r.ox; r.y = L.boat.y; } else r.y = groundAt(r.x); }

  // ---------- helikopter + ip ----------
  const RN = 8, DT = 1 / 60;
  let heli = null, rope = null;
  const inp = { ix: 0, iy: 0, lower: false, pourReq: false };
  const load = () => rope.pax.reduce((a, p) => a + (WEIGHT[p.type] || 1), 0) + rope.water * 1.3;
  function step(dt) {
    const d = L.d, easy = store.easy;
    L.time += dt;
    if (L.boat) { boatUpdate(L.time); for (const r of L.res) if (r.onBoat && r.state === "wait") placeRes(r); }
    // rüzgâr
    L.windT += dt; L.wind = (d.wind || 0) * (Math.sin(L.windT * .5) * .7 + Math.sin(L.windT * 1.7 + 1) * .3);
    // helikopter
    const ACC = easy ? 760 : 1050, DAMP = easy ? 3.4 : 2.2;
    let ax = inp.ix * ACC - heli.vx * DAMP + L.wind * 320, ay = inp.iy * ACC - heli.vy * DAMP + load() * 55;
    if (easy && !inp.iy) ay -= heli.vy * 2;
    heli.vx += ax * dt; heli.vy += ay * dt; heli.x += heli.vx * dt; heli.y += heli.vy * dt;
    heli.tilt += (Math.max(-.35, Math.min(.35, heli.vx / 700)) - heli.tilt) * Math.min(1, dt * 6);
    if (heli.x < 50) { heli.x = 50; heli.vx = Math.abs(heli.vx) * .3; } if (heli.x > L.w - 50) { heli.x = L.w - 50; heli.vx = -Math.abs(heli.vx) * .3; }
    if (heli.y < 80) { heli.y = 80; heli.vy = Math.abs(heli.vy) * .2; }
    let gmin = 1e9; for (let o = -34; o <= 34; o += 17) gmin = Math.min(gmin, groundAt(heli.x + o));
    if (heli.y + 26 > gmin) { heli.y = gmin - 26; if (heli.vy > 60 || Math.abs(heli.vx) > 200) { if (heli.bumpT <= 0) { sfx.bump(); shake = .25; heli.bumpT = .5; } } heli.vy = -Math.abs(heli.vy) * .3 - 30; heli.vx *= .7; }
    if (heli.bumpT > 0) heli.bumpT -= dt;
    // vinç
    if (inp.lower) rope.len = Math.min(300, rope.len + 170 * dt); else rope.len = Math.max(40, rope.len - 220 * dt);
    // ip (verlet)
    const P = rope.pts, ax0 = heli.x + Math.sin(heli.tilt) * 22, ay0 = heli.y + Math.cos(heli.tilt) * 22, seg = rope.len / RN;
    for (let k = 1; k <= RN; k++) { const p = P[k], vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985; p.px = p.x; p.py = p.y; p.x += vx + L.wind * 160 * dt * dt; p.y += vy + 900 * dt * dt; }
    P[0].x = ax0; P[0].y = ay0; P[0].px = ax0; P[0].py = ay0;
    for (let it = 0; it < 10; it++) {
      for (let k = 1; k <= RN; k++) {
        const a = P[k - 1], b = P[k], dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy) || 1, df = (dl - seg) / dl;
        if (k === 1) { b.x -= dx * df; b.y -= dy * df; } else { const wb = k === RN ? .3 : .5; a.x += dx * df * (1 - wb); a.y += dy * df * (1 - wb); b.x -= dx * df * wb; b.y -= dy * df * wb; }
      }
      for (let k = 1; k <= RN; k++) { const p = P[k], g = groundAt(p.x); if (p.y > g) { p.y = g; p.px += (p.x - p.px) * .4; } }
    }
    const E = P[RN];
    // ipin helikopteri çekmesi (yük)
    { const dx = E.x - ax0, dy = E.y - ay0, dl = Math.hypot(dx, dy); if (dl > rope.len * .98 && load() > 0) { heli.vx += dx / dl * load() * 18 * dt; } }
    // sepet: su
    const wl = waterLevel(E.x);
    if (wl !== null && E.y > wl + 4) { if (rope.water < 1 && L.fires.some(f => f.hp > 0)) { rope.water = Math.min(1, rope.water + dt * .9); if (Math.random() < .2) bubble(E.x, wl); } if (!rope.inWater) { rope.inWater = true; sfx.splash(); splash(E.x, wl); } } else rope.inWater = false;
    // dök
    if (inp.pourReq) { inp.pourReq = false; if (rope.water > .05 && !rope.pour) { rope.pour = 1; sfx.hiss(); } }
    if (rope.pour) { const amt = Math.min(rope.water, dt * 2); rope.water -= amt; for (let k = 0; k < 3; k++) L.drops.push({ x: E.x + (Math.random() - .5) * 16, y: E.y - 4, vx: (E.x - E.px) / dt * .6 + (Math.random() - .5) * 40, vy: 40 + Math.random() * 60, t: 0 }); if (rope.water <= .01) { rope.water = 0; rope.pour = 0; } }
    // su damlaları
    for (const q of L.drops) {
      q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.t += dt;
      for (const f of L.fires) if (f.hp > 0 && Math.abs(q.x - f.x) < 44 && q.y > f.y - 70 && q.y < f.y + 10) { f.hp -= 3.2; q.dead = 1; if (Math.random() < .3) steam(f.x + (Math.random() - .5) * 40, f.y - 30); if (f.hp <= 0) { f.hp = 0; sfx.out(); for (let k = 0; k < 14; k++) steam(f.x + (Math.random() - .5) * 60, f.y - 20); } break; }
      if (!q.dead && q.y > groundAt(q.x)) { q.dead = 1; if (Math.random() < .3) L.parts.push({ x: q.x, y: groundAt(q.x), vx: (Math.random() - .5) * 60, vy: -60, t: 0, life: .3, col: "#9AD8FF", r: 2 }); }
    }
    L.drops = L.drops.filter(q => !q.dead && q.t < 3);
    // kurtarılacaklar
    const cap = 2 - rope.pax.reduce((a, p) => a + (WEIGHT[p.type] || 1), 0);
    for (const r of L.res) {
      r.t += dt;
      if (r.state === "wait" && rope.water < .05 && cap >= (WEIGHT[r.type] || 1) && Math.abs(E.x - r.x) < 30 && Math.abs(E.y - r.y) < 18) { r.state = "in"; rope.pax.push(r); sfx.pick(); burst(r.x, r.y - 20, "#FFD23F", 10); say(r.type); }
    }
    // pist: indir
    if (rope.pax.length && Math.abs(E.x - L.d.pad) < 90 && E.y >= groundAt(E.x) - 8) {
      for (const r of rope.pax) { r.state = "saved"; L.saved++; L.crowd.push({ type: r.type, x: E.x, tx: L.d.pad - 70 + L.crowd.length * 22 - Math.floor(L.crowd.length / 7) * 154, t: 0 }); }
      rope.pax = []; sfx.save(); burst(E.x, E.y - 20, "#7AE07A", 20);
    }
    for (const c of L.crowd) { c.t += dt; c.x += Math.sign(c.tx - c.x) * Math.min(Math.abs(c.tx - c.x), 60 * dt); }
    // parçacıklar
    L.parts = L.parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g === undefined ? 300 : p.g) * dt; return p.t < p.life; });
    for (const f of L.fires) if (f.hp > 0 && Math.random() < .3) L.parts.push({ x: f.x + (Math.random() - .5) * 30 * (f.hp / 100), y: f.y - 40 * (f.hp / 100) - 20, vx: L.wind * 40 + (Math.random() - .5) * 10, vy: -30, t: 0, life: 2, col: "smoke", r: 8, g: -10 });
    // bitiş
    if (!L.done && L.res.every(r => r.state === "saved") && L.fires.every(f => f.hp <= 0)) { L.done = true; L.doneT = 0; }
  }
  function burst(x, y, col, n) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 160; L.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: 0, life: .9, col, r: 3 }); } }
  function splash(x, y) { for (let k = 0; k < 12; k++) L.parts.push({ x, y, vx: (Math.random() - .5) * 160, vy: -80 - Math.random() * 140, t: 0, life: .6, col: "#BFE8FF", r: 3 }); }
  function bubble(x, y) { L.parts.push({ x: x + (Math.random() - .5) * 20, y, vx: 0, vy: -30, t: 0, life: .4, col: "#E0F6FF", r: 2, g: 0 }); }
  function steam(x, y) { L.parts.push({ x, y, vx: (Math.random() - .5) * 30, vy: -50 - Math.random() * 40, t: 0, life: 1.2, col: "steam", r: 10, g: -20 }); }
  const SAY = { person: "Teşekkürler!", kid: "Yaşasın!", cat: "Miyav!", dog: "Hav hav!", sheep: "Meee!", cow: "Möö!" };
  function say(type) { if (!L) return; L.bub = { m: SAY[type], t: 0 }; }

  // ---------- durum ----------
  let state = "map", paused = false, clock = 0, acc = 0, camX = 0, shake = 0, result = null, brief = null, touchUI = false, bot = null;
  function startLevel(i) { buildLevel(i); state = "brief"; brief = { t: 0 }; paused = false; result = null; camX = Math.max(0, Math.min(L.w - W, heli.x - W / 2)); setPauseIcon(); }
  function go() { state = "play"; acc = 0; }
  function par() { return LV[L.i].par || 60; }
  function finishLevel() {
    const t = L.time, p = PAR[L.i], st = t <= p ? 3 : t <= p * 1.6 ? 2 : 1;
    store.stars[L.i] = Math.max(store.stars[L.i] || 0, st); store.best[L.i] = store.best[L.i] ? Math.min(store.best[L.i], t) : t; persist();
    result = { st, t, p, b: store.best[L.i], tt: 0 }; state = "result"; sfx.win(); if (rotorG) rotorG.gain.setTargetAtTime(0, ac.currentTime, .1);
  }
  // süre hedefleri (kolay uçuşta bot süresi × 1.6)
  const PAR = [30, 60, 70, 100, 85, 190, 190, 165, 40, 45, 65, 120];
  const unlocked = i => i === 0 || (store.stars[i - 1] || 0) > 0;

  // ---------- giriş ----------
  const keys = {};
  addEventListener("keydown", e => {
    audio(); keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if ((e.code === "KeyB" || e.code === "Enter" || e.code === "KeyE") && !e.repeat) { if (state === "play") inp.pourReq = true; else if (state === "brief") go(); else if (state === "result") startLevel(Math.min(11, L.i + (result.st ? 1 : 0))); }
    if (e.code === "Space" && state === "brief" && !e.repeat) go();
    if (e.code === "KeyP" || e.code === "Escape") togglePause();
  });
  addEventListener("keyup", e => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  const BTN = { lower: { x: 856, y: 480, r: 74 }, pour: { x: 700, y: 520, r: 50 } };
  let joy = null; const held = {};
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e); if (e.pointerType !== "mouse") touchUI = true;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (state === "map") return mapClick(x, y);
    if (state === "brief") { if (brief.t > .4) go(); return; }
    if (state === "result") return resultClick(x, y);
    if (state !== "play") return;
    if (paused) { togglePause(); return; }
    if (Math.hypot(x - BTN.lower.x, y - BTN.lower.y) < BTN.lower.r + 10) { held[e.pointerId] = "lower"; return; }
    if (Math.hypot(x - BTN.pour.x, y - BTN.pour.y) < BTN.pour.r + 10) { held[e.pointerId] = "pour"; inp.pourReq = true; return; }
    if (x < 560) { joy = { id: e.pointerId, x0: x, y0: y, x, y }; held[e.pointerId] = "joy"; }
  });
  cv.addEventListener("pointermove", e => { if (joy && e.pointerId === joy.id) { const [x, y] = toC(e); joy.x = x; joy.y = y; } });
  const rel = e => { if (joy && joy.id === e.pointerId) joy = null; delete held[e.pointerId]; };
  cv.addEventListener("pointerup", rel); cv.addEventListener("pointercancel", rel);
  function readInput() {
    if (bot) return;
    let ix = 0, iy = 0;
    if (keys.ArrowLeft || keys.KeyA) ix -= 1; if (keys.ArrowRight || keys.KeyD) ix += 1; if (keys.ArrowUp || keys.KeyW) iy -= 1; if (keys.ArrowDown || keys.KeyS) iy += 1;
    if (joy) { const dx = joy.x - joy.x0, dy = joy.y - joy.y0, m = Math.hypot(dx, dy); if (m > 8) { const k = Math.min(1, m / 70) / m; ix = dx * k; iy = dy * k; } }
    inp.ix = ix; inp.iy = iy;
    inp.lower = !!(keys.Space || Object.values(held).includes("lower"));
  }
  function setPauseIcon() { const b = document.getElementById("pauseBtn"); b.textContent = paused ? "▶" : "❚❚"; b.setAttribute("aria-label", paused ? "Devam et" : "Duraklat"); }
  function togglePause() { if (state !== "play") return; paused = !paused; setPauseIcon(); }
  document.getElementById("pauseBtn").onclick = () => { audio(); togglePause(); };
  document.getElementById("mapBtn").onclick = () => { audio(); state = "map"; paused = false; setPauseIcon(); if (rotorG) rotorG.gain.setTargetAtTime(0, ac.currentTime, .1); };

  const node = i => { const r = Math.floor(i / 4), k = i % 4; return { x: 90 + k * 210 + (r % 2 ? 50 : 0), y: 150 + r * 135, w: 170, h: 100 }; };
  const EASYB = { x: 40, y: 538, w: 250, h: 46 };
  const colRect = i => ({ x: 520 + i * 100, y: 538, w: 86, h: 46 });
  function mapClick(x, y) {
    for (let i = 0; i < 12; i++) if (inR(x, y, node(i))) { if (unlocked(i)) { sfx.tap(); startLevel(i); } else tone(200, .12, "square", .05); return; }
    if (inR(x, y, EASYB)) { store.easy = !store.easy; persist(); sfx.tap(); return; }
    for (let i = 0; i < 4; i++) if (inR(x, y, colRect(i))) { if (totalStars() >= COLORS[i].need) { store.color = i; persist(); sfx.tap(); } else tone(200, .12, "square", .05); }
  }
  const RB = [{ k: "map", x: 260, y: 440, w: 130, h: 64 }, { k: "again", x: 410, y: 440, w: 140, h: 64 }, { k: "next", x: 570, y: 440, w: 130, h: 64 }];
  function resultClick(x, y) {
    if (result.tt < .8) return;
    for (const b of RB) if (inR(x, y, b)) { sfx.tap(); if (b.k === "map") state = "map"; else if (b.k === "again") startLevel(L.i); else if (L.i < 11) startLevel(L.i + 1); else state = "map"; }
  }

  // ---------- bot (test ve süre ayarı) ----------
  function botInput() {
    const E = rope.pts[RN]; let tx, ty, mode;
    const pax = rope.pax.length, cap = 2 - rope.pax.reduce((a, p) => a + (WEIGHT[p.type] || 1), 0);
    const wait = L.res.filter(r => r.state === "wait" && (WEIGHT[r.type] || 1) <= cap);
    const fires = L.fires.filter(f => f.hp > 0);
    if (rope.water > .05) { const f = fires.reduce((a, b) => !a || Math.abs(b.x - heli.x) < Math.abs(a.x - heli.x) ? b : a, null); if (f) { tx = f.x; ty = f.y - 150; mode = "pour"; } }
    if (!mode && wait.length && rope.water <= .05) { const r = wait.reduce((a, b) => Math.abs(b.x - heli.x) < Math.abs(a.x - heli.x) ? b : a); tx = r.x; ty = r.y; mode = "pick"; }
    if (!mode && pax) { tx = L.d.pad; ty = groundAt(L.d.pad); mode = "drop"; }
    if (!mode && fires.length) { let bx = null; for (const [a, b, y] of L.d.water) for (let x = a + 30; x <= b - 30; x += 20) if (baseAt(x) > y + 40 && (bx === null || Math.abs(x - heli.x) < Math.abs(bx - heli.x))) { bx = x; ty = y + 20; } tx = bx; mode = "fill"; }
    if (!mode) { inp.ix = 0; inp.iy = 0; inp.lower = false; return; }
    // güvenli yükseklik
    let safe = 1e9; const lo = Math.min(heli.x, tx) - 60, hi = Math.max(heli.x, tx) + 60; for (let x = lo; x <= hi; x += 20) safe = Math.min(safe, groundAt(x));
    const dx = tx - heli.x, near = Math.abs(dx) < 30;
    let hy = near ? Math.min(ty - 150, groundAt(heli.x) - 70) : Math.min(safe - 110 - (pax ? 40 : 0), ty - 150);
    if (mode === "pour") hy = Math.min(ty - 90, safe - 120);
    hy = Math.max(100, hy);
    const dvx = Math.max(-380, Math.min(380, dx * 2.2)) - L.wind * 80; inp.ix = Math.max(-1, Math.min(1, (dvx - heli.vx) / 160));
    const dvy = Math.max(-300, Math.min(300, (hy - heli.y) * 2.5)); inp.iy = Math.max(-1, Math.min(1, (dvy - heli.vy) / 160 + load() * .05));
    const stable = Math.abs(E.x - tx) < 24 && Math.abs(heli.vx) < 70;
    inp.lower = mode !== "pour" && stable;
    if (mode === "pour" && Math.abs(E.x - tx) < 18 && Math.abs(heli.vx) < 60) inp.pourReq = true;
  }
  function runBot(i, limit) {
    buildLevel(i); const was = fast; fast = true; bot = true; let t = 0;
    while (!L.done && t < (limit || 400)) { botInput(); step(DT); t += DT; }
    fast = was; bot = null; return { done: L.done, t: Math.round(t), saved: L.saved, fires: L.fires.map(f => Math.round(f.hp)) };
  }

  // ---------- güncelleme ----------
  function update(dt) {
    clock += dt; if (shake > 0) shake -= dt;
    if (brief) brief.t += dt; if (result) result.tt += dt;
    if (state !== "play" || paused) { if (rotorG && state !== "play") rotorG.gain.setTargetAtTime(0, ac.currentTime, .1); return; }
    readInput();
    acc += dt; let n = 0; while (acc >= DT && n++ < 5) { acc -= DT; if (bot) botInput(); step(DT); } if (acc > DT * 5) acc = 0;
    if (L.bub && (L.bub.t += dt) > 1.6) L.bub = null;
    if (rotorG && !muted) { rotorG.gain.setTargetAtTime(.18 + Math.abs(inp.iy) * .08, ac.currentTime, .1); rotorF.frequency.setTargetAtTime(240 + load() * 30 + Math.abs(heli.vy) * .2, ac.currentTime, .1); }
    const tx = Math.max(0, Math.min(L.w - W, heli.x - W / 2 + heli.vx * .35)); camX += (tx - camX) * Math.min(1, dt * 3);
    for (const r of L.rain) { r.y += r.s * dt; r.x += (L.wind * 200 - 60) * dt; if (r.y > H) { r.y = -10; r.x = Math.random() * W; } if (r.x < 0) r.x += W; if (r.x > W) r.x -= W; }
    if (L.done) { L.doneT += dt; if (L.doneT > 1.6 && state === "play") finishLevel(); }
  }

  // ---------- çizim ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); }
  const hash = n => { n = (n * 374761393 + 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  function drawCreature(type, x, y, s, wave, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = wave ? Math.sin(t * 8) * .6 : 0;
    if (type === "person" || type === "kid") {
      const k = type === "kid" ? .8 : 1, sh = type === "kid" ? "#F2B21E" : "#3A8AD8";
      ctx.scale(k, k);
      ctx.strokeStyle = "#2A3A5A"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-5, 0); ctx.moveTo(4, -14); ctx.lineTo(5, 0); ctx.stroke();
      ctx.fillStyle = sh; rr(-8, -32, 16, 20, 6); ctx.fill();
      ctx.strokeStyle = sh; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(6, -28); ctx.lineTo(14 + w * 3, -42 + w * 4); ctx.moveTo(-6, -28); ctx.lineTo(-13, wave ? -40 : -18); ctx.stroke();
      circ(0, -40, 8, "#F2C6A0"); ctx.fillStyle = type === "kid" ? "#8A4A20" : "#3A2A20"; ctx.beginPath(); ctx.arc(0, -42, 8.5, Math.PI, 0); ctx.fill();
      circ(-3, -40, 1.3, "#222"); circ(3, -40, 1.3, "#222");
    } else if (type === "cat" || type === "dog") {
      const c = type === "cat" ? "#F29A3A" : "#C8925A";
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -10, 14, 9, 0, 0, 7); ctx.fill(); circ(12, -20, 8, c);
      if (type === "cat") { ctx.beginPath(); ctx.moveTo(7, -26); ctx.lineTo(9, -33); ctx.lineTo(13, -27); ctx.moveTo(13, -27); ctx.lineTo(17, -33); ctx.lineTo(18, -24); ctx.fill(); }
      else { ctx.fillStyle = "#8A5A30"; ctx.beginPath(); ctx.ellipse(8, -20, 3.5, 7, .3, 0, 7); ctx.fill(); }
      ctx.strokeStyle = c; ctx.lineWidth = 3.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-13, -12); ctx.quadraticCurveTo(-22, -22 + w * 6, -18, -28); ctx.stroke();
      ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-8, 0); ctx.moveTo(8, -4); ctx.lineTo(8, 0); ctx.stroke();
      circ(14, -21, 1.4, "#222"); circ(19, -19, 1.6, "#3A2A20");
    } else if (type === "sheep") {
      ctx.fillStyle = "#FBF8F0"; for (const [a, b] of [[-8, -12], [0, -16], [8, -12], [0, -8], [-10, -6], [10, -6]]) { ctx.beginPath(); ctx.arc(a, b, 8, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#3A3036"; ctx.beginPath(); ctx.ellipse(15, -16, 6, 7, 0, 0, 7); ctx.fill(); ctx.fillRect(-8, -4, 3, 6); ctx.fillRect(6, -4, 3, 6); circ(16, -17, 1.2, "#fff");
    } else if (type === "cow") {
      ctx.fillStyle = "#FBF8F0"; rr(-20, -24, 34, 18, 8); ctx.fill(); ctx.fillStyle = "#2A2A2A"; ctx.beginPath(); ctx.ellipse(-8, -18, 6, 4, 0, 0, 7); ctx.ellipse(4, -12, 5, 3, 0, 0, 7); ctx.fill();
      ctx.fillRect(-16, -8, 4, 8); ctx.fillRect(6, -8, 4, 8); ctx.fillStyle = "#FBF8F0"; rr(10, -32, 14, 14, 5); ctx.fill(); ctx.fillStyle = "#F2B0B8"; rr(13, -23, 12, 7, 3); ctx.fill(); circ(17, -28, 1.4, "#222");
      ctx.strokeStyle = "#D8C8A0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(12, -32); ctx.lineTo(9, -37); ctx.moveTo(22, -32); ctx.lineTo(25, -37); ctx.stroke();
    }
    ctx.restore();
  }
  function drawBG() {
    const R = REG[L.d.r], g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, R.sky[0]); g.addColorStop(1, R.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // bulutlar
    ctx.fillStyle = L.d.rain ? "rgba(120,130,150,.6)" : "rgba(255,255,255,.7)";
    for (let k = 0; k < 8; k++) { const x = ((hash(k) * 2400 - camX * .2 + clock * 8) % 2400 + 2400) % 2400 - 200, y = 60 + hash(k + 9) * 120, s = .7 + hash(k + 3) * .8; ctx.beginPath(); ctx.ellipse(x, y, 70 * s, 22 * s, 0, 0, 7); ctx.ellipse(x + 40 * s, y - 14 * s, 40 * s, 22 * s, 0, 0, 7); ctx.fill(); }
    // uzak tepeler
    ctx.fillStyle = R.far; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) { const wx = x + camX * .3; ctx.lineTo(x, 330 - Math.sin(wx * .004) * 50 - Math.sin(wx * .011) * 20 - (L.d.r === 2 ? Math.abs(Math.sin(wx * .002)) * 90 : 0)); }
    ctx.lineTo(W, H); ctx.fill();
  }
  function drawTerrain() {
    const R = REG[L.d.r], x0 = Math.max(0, Math.floor(camX / 4) - 2), x1 = Math.min(L.gh.length - 1, Math.ceil((camX + W) / 4) + 2);
    // evler
    for (const [hx, hw, hh] of L.d.houses || []) {
      if (hx + hw < camX - 20 || hx > camX + W + 20) continue; const by = baseAt(hx + hw / 2), top = by - hh, sx = hx - camX;
      ctx.fillStyle = ["#E8C8A0", "#C8D8E8", "#F2D2C0", "#D8E8C8"][Math.floor(hx / 7) % 4]; ctx.fillRect(sx, top, hw, hh);
      ctx.fillStyle = "#A8483A"; ctx.fillRect(sx - 8, top - 8, hw + 16, 10); ctx.fillStyle = "#8A3A2E"; ctx.fillRect(sx + hw - 34, top - 26, 16, 20);
      ctx.fillStyle = "#6AA8D8"; for (let r = 0; r < Math.floor(hh / 46); r++) for (let c = 0; c < Math.floor(hw / 44); c++) { ctx.fillRect(sx + 14 + c * 44, top + 18 + r * 46, 22, 24); ctx.fillStyle = "#fff"; ctx.fillRect(sx + 24 + c * 44, top + 18 + r * 46, 2, 24); ctx.fillStyle = "#6AA8D8"; }
    }
    // zemin
    ctx.beginPath(); ctx.moveTo(x0 * 4 - camX, H);
    for (let k = x0; k <= x1; k++) ctx.lineTo(k * 4 - camX, L.base[k]);
    ctx.lineTo(x1 * 4 - camX, H); ctx.closePath();
    const g = ctx.createLinearGradient(0, 300, 0, H); g.addColorStop(0, R.soil); g.addColorStop(1, "#3A2A1E"); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = R.hill; ctx.lineWidth = 10; ctx.lineJoin = "round"; ctx.beginPath(); for (let k = x0; k <= x1; k++) { const y = L.base[k] + 3; if (k === x0) ctx.moveTo(k * 4 - camX, y); else ctx.lineTo(k * 4 - camX, y); } ctx.stroke();
    // ağaçlar
    for (let k = 0; k < L.w / 90; k++) {
      const x = k * 90 + hash(k + L.i * 50) * 50; if (x < camX - 40 || x > camX + W + 40) continue;
      const gy = baseAt(x), wl = waterLevel(x); if (wl !== null && gy > wl - 10) continue; if (Math.abs(x - L.d.pad) < 110) continue; if (L.fires.some(f => Math.abs(f.x - x) < 60)) continue; if ((L.d.houses || []).some(([hx, hw]) => x > hx - 20 && x < hx + hw + 20)) continue;
      const s = .7 + hash(k * 3) * .5, sx = x - camX;
      if (L.d.r === 2 && gy < 400) { ctx.fillStyle = "#6A7A80"; ctx.beginPath(); ctx.moveTo(sx - 16 * s, gy + 4); ctx.lineTo(sx, gy - 26 * s); ctx.lineTo(sx + 18 * s, gy + 4); ctx.fill(); continue; }
      ctx.fillStyle = "#6A4A2A"; ctx.fillRect(sx - 4, gy - 36 * s, 8, 36 * s);
      ctx.fillStyle = L.d.r === 1 ? "#3A7A3A" : "#4A9A4A"; ctx.beginPath(); ctx.moveTo(sx - 24 * s, gy - 26 * s); ctx.lineTo(sx, gy - 80 * s); ctx.lineTo(sx + 24 * s, gy - 26 * s); ctx.fill();
    }
  }
  function drawWater() {
    for (const [a, b, y] of L.d.water) {
      if (b < camX || a > camX + W) continue; const x0 = Math.max(a, camX - 10), x1 = Math.min(b, camX + W + 10);
      ctx.fillStyle = "rgba(40,120,190,.62)"; ctx.beginPath(); ctx.moveTo(x0 - camX, H);
      for (let x = x0; x <= x1; x += 16) ctx.lineTo(x - camX, y + Math.sin(x * .03 + clock * 2) * 3); ctx.lineTo(x1 - camX, H); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; ctx.beginPath(); for (let x = x0; x <= x1; x += 16) { const yy = y + Math.sin(x * .03 + clock * 2) * 3; if (x === x0) ctx.moveTo(x - camX, yy); else ctx.lineTo(x - camX, yy); } ctx.stroke();
    }
  }
  function drawBoat() {
    const b = L.boat; if (!b) return; const sx = b.x - camX;
    ctx.save(); ctx.translate(sx, b.y); ctx.rotate(b.rock);
    ctx.fillStyle = "#8A4A2A"; ctx.beginPath(); ctx.moveTo(-b.w / 2 - 14, 0); ctx.lineTo(b.w / 2 + 20, 0); ctx.lineTo(b.w / 2 - 10, 34); ctx.lineTo(-b.w / 2 + 6, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#F2F2E8"; ctx.fillRect(-b.w / 2 - 14, -3, b.w + 34, 6); ctx.fillStyle = "#E8403A"; ctx.fillRect(-b.w / 2 - 4, 10, b.w + 10, 5);
    ctx.fillStyle = "#5A3A2A"; ctx.fillRect(-4, -80, 6, 80); ctx.fillStyle = "rgba(240,240,230,.8)"; ctx.beginPath(); ctx.moveTo(4, -76); ctx.lineTo(4, -20); ctx.lineTo(60, -24); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawFire(f) {
    if (f.hp <= 0) { ctx.fillStyle = "#3A2A20"; ctx.fillRect(f.x - camX - 4, f.y - 30, 8, 30); return; }
    const sx = f.x - camX, s = .5 + f.hp / 200;
    ctx.fillStyle = "#4A3020"; ctx.fillRect(sx - 5, f.y - 40, 10, 40);
    for (let k = 0; k < 7; k++) {
      const ph = clock * 9 + k * 1.7, h = (40 + Math.sin(ph) * 12 + k * 6) * s, ox = (k - 3) * 9 * s;
      ctx.fillStyle = k % 2 ? "#FF7A1A" : "#FFC43A"; ctx.beginPath(); ctx.moveTo(sx + ox - 12 * s, f.y - 6); ctx.quadraticCurveTo(sx + ox + Math.sin(ph) * 6, f.y - h * 1.3, sx + ox + 12 * s, f.y - 6); ctx.fill();
    }
    ctx.fillStyle = "#FFF2A0"; ctx.beginPath(); ctx.ellipse(sx, f.y - 14, 10 * s, 14 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.4)"; rr(sx - 26, f.y - 92 * s - 14, 52, 7, 3); ctx.fill(); ctx.fillStyle = "#FF7A1A"; rr(sx - 26, f.y - 92 * s - 14, 52 * f.hp / 100, 7, 3); ctx.fill();
  }
  function drawPad() {
    const sx = L.d.pad - camX, y = groundAt(L.d.pad); if (sx < -150 || sx > W + 150) return;
    ctx.fillStyle = "#5A5A66"; rr(sx - 80, y - 8, 160, 12, 4); ctx.fill(); ctx.fillStyle = "#F2F2E8"; ctx.beginPath(); ctx.ellipse(sx, y - 6, 46, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#E8403A"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("H", sx, y - 6);
    // çadır
    ctx.fillStyle = "#F2F2E8"; ctx.beginPath(); ctx.moveTo(sx + 50, y - 8); ctx.lineTo(sx + 80, y - 48); ctx.lineTo(sx + 110, y - 8); ctx.fill(); ctx.fillStyle = "#E8403A"; ctx.fillRect(sx + 76, y - 36, 8, 18); ctx.fillRect(sx + 71, y - 31, 18, 8);
    // bayrak
    ctx.fillStyle = "#4A4A5A"; ctx.fillRect(sx - 90, y - 70, 3, 64); ctx.fillStyle = "#F2B21E"; ctx.beginPath(); ctx.moveTo(sx - 87, y - 70); ctx.lineTo(sx - 60 + Math.sin(clock * 6) * 3, y - 63); ctx.lineTo(sx - 87, y - 56); ctx.fill();
    if (rope.pax.length) { const a = .5 + .5 * Math.sin(clock * 6); ctx.strokeStyle = "rgba(122,224,122," + a + ")"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(sx, y - 6, 90, 16, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = "rgba(122,224,122," + a + ")"; ctx.font = "700 26px Fredoka,sans-serif"; ctx.fillText("⬇", sx, y - 100 + Math.sin(clock * 5) * 6); }
    for (const c of L.crowd) drawCreature(c.type, c.x - camX, y - 6 - Math.abs(Math.sin(c.t * 6 + c.tx)) * 6, .8, true, c.t);
  }
  function drawHeli() {
    const C = COLORS[store.color], sx = heli.x - camX, sy = heli.y;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(heli.tilt); const face = heli.vx < -20 ? -1 : 1; ctx.scale(face, 1);
    // kuyruk
    ctx.fillStyle = C.d; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(-86, -12); ctx.lineTo(-86, -2); ctx.lineTo(-26, 6); ctx.fill();
    ctx.fillStyle = C.c; ctx.beginPath(); ctx.moveTo(-84, -12); ctx.lineTo(-96, -30); ctx.lineTo(-88, -30); ctx.lineTo(-78, -12); ctx.fill();
    ctx.save(); ctx.translate(-90, -8); ctx.rotate(clock * 40); ctx.fillStyle = "rgba(60,60,70,.7)"; ctx.fillRect(-12, -2, 24, 4); ctx.restore();
    // kızaklar
    ctx.strokeStyle = "#4A4A5A"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-30, 24); ctx.lineTo(34, 24); ctx.moveTo(-16, 14); ctx.lineTo(-18, 24); ctx.moveTo(18, 14); ctx.lineTo(20, 24); ctx.stroke();
    // gövde
    ctx.fillStyle = C.c; ctx.beginPath(); ctx.ellipse(0, 0, 40, 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.ellipse(-6, -9, 26, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#BFE8FF"; ctx.beginPath(); ctx.moveTo(8, -16); ctx.quadraticCurveTo(38, -14, 38, 4); ctx.lineTo(8, 4); ctx.closePath(); ctx.fill();
    // pilot ve vinççi
    circ(22, -4, 6, "#F2C6A0"); ctx.fillStyle = "#3A2A20"; ctx.beginPath(); ctx.arc(22, -6, 6.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#2A2A3A"; ctx.fillRect(-14, -10, 16, 20); circ(-6, -2, 5.5, "#F2C6A0"); ctx.fillStyle = "#8A4A20"; ctx.beginPath(); ctx.arc(-6, -4, 6, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 10px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("✚", -24, 6);
    // rotor
    ctx.fillStyle = "#4A4A5A"; ctx.fillRect(-3, -26, 6, 8);
    const rl = 58 * Math.abs(Math.cos(clock * 30)); ctx.fillStyle = "rgba(40,40,50,.75)"; rr(-rl, -29, rl * 2, 4, 2); ctx.fill();
    ctx.fillStyle = "rgba(40,40,50,.15)"; ctx.beginPath(); ctx.ellipse(0, -27, 60, 4, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawRope() {
    const P = rope.pts, E = P[RN];
    ctx.strokeStyle = "#5A4A3A"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(P[0].x - camX, P[0].y); for (let k = 1; k <= RN; k++) ctx.lineTo(P[k].x - camX, P[k].y); ctx.stroke();
    const sx = E.x - camX, y = E.y, ang = Math.atan2(E.x - P[RN - 1].x, -(E.y - P[RN - 1].y)) * .3;
    ctx.save(); ctx.translate(sx, y); ctx.rotate(ang);
    // yolcular
    rope.pax.forEach((p, i) => drawCreature(p.type, (i - (rope.pax.length - 1) / 2) * 16, -10, .7, true, clock + i));
    ctx.fillStyle = "#C8924A"; ctx.beginPath(); ctx.moveTo(-18, -20); ctx.lineTo(18, -20); ctx.lineTo(14, 0); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8A5A2A"; ctx.lineWidth = 1.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-17 + k, -15 + k * 4); ctx.lineTo(17 - k, -15 + k * 4); ctx.stroke(); }
    if (rope.water > 0) { ctx.fillStyle = "rgba(90,180,255,.9)"; const h = 18 * rope.water; ctx.fillRect(-13, -2 - h, 26, h); }
    ctx.strokeStyle = "#5A4A3A"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-18, -20); ctx.lineTo(0, -34); ctx.lineTo(18, -20); ctx.stroke();
    ctx.restore();
  }
  function drawWorld() {
    drawBG(); drawTerrain();
    for (const f of L.fires) drawFire(f);
    drawPad();
    for (const r of L.res) if (r.state === "wait") {
      drawCreature(r.type, r.x - camX, r.y + (r.onBoat ? 0 : 0), 1, true, r.t);
      if (Math.sin(r.t * 1.3) > .6) { ctx.fillStyle = "#fff"; rr(r.x - camX - 28, r.y - 78, 56, 22, 10); ctx.fill(); ctx.fillStyle = "#E8403A"; ctx.font = "700 13px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("İmdat!", r.x - camX, r.y - 67); }
    }
    drawBoat();
    for (const r of L.res) if (r.state === "wait" && r.onBoat) drawCreature(r.type, r.x - camX, r.y, 1, true, r.t);
    drawRope(); drawHeli();
    drawWater();
    for (const q of L.drops) circ(q.x - camX, q.y, 3, "#7AC8FF");
    for (const p of L.parts) {
      const a = Math.max(0, 1 - p.t / p.life);
      if (p.col === "smoke") { ctx.fillStyle = "rgba(90,80,80," + a * .35 + ")"; ctx.beginPath(); ctx.arc(p.x - camX, p.y, p.r * (2 - a), 0, 7); ctx.fill(); }
      else if (p.col === "steam") { ctx.fillStyle = "rgba(240,240,250," + a * .6 + ")"; ctx.beginPath(); ctx.arc(p.x - camX, p.y, p.r * (2 - a), 0, 7); ctx.fill(); }
      else { ctx.globalAlpha = a; circ(p.x - camX, p.y, p.r, p.col); ctx.globalAlpha = 1; }
    }
    if (L.rain.length) { ctx.strokeStyle = "rgba(200,220,240,.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); for (const r of L.rain) { ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + (L.wind * 200 - 60) * .03, r.y + 14); } ctx.stroke(); }
    if (L.bub) { const E = rope.pts[RN]; ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka,sans-serif"; const w = ctx.measureText(L.bub.m).width + 20; rr(E.x - camX - w / 2, E.y - 80, w, 26, 12); ctx.fill(); ctx.fillStyle = "#3A2A20"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(L.bub.m, E.x - camX, E.y - 67); }
  }
  function drawHUD() {
    ctx.fillStyle = "rgba(20,40,60,.55)"; rr(10, 10, 260, 46, 14); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 17px Fredoka,sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(LV[L.i].n, 22, 26);
    const t = L.time, p = PAR[L.i]; ctx.font = "600 13px Fredoka,sans-serif"; ctx.fillStyle = t <= p ? "#FFE27A" : t <= p * 1.6 ? "#FFC07A" : "#FFAAAA"; ctx.fillText("⏱ " + fmt(t) + "   ⭐⭐⭐ " + fmt(p), 22, 45);
    // hedefler
    let x = 290; const tot = L.res.length;
    if (tot) { ctx.fillStyle = "rgba(20,40,60,.55)"; rr(x, 10, 150, 46, 14); ctx.fill(); ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🙋", x + 28, 34); ctx.fillStyle = "#fff"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.fillText(L.saved + "/" + tot, x + 96, 34); x += 162; }
    if (L.fires.length) { const out = L.fires.filter(f => f.hp <= 0).length; ctx.fillStyle = "rgba(20,40,60,.55)"; rr(x, 10, 150, 46, 14); ctx.fill(); ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🔥", x + 28, 34); ctx.fillStyle = "#fff"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.fillText(out + "/" + L.fires.length, x + 96, 34); x += 162; }
    // mini harita
    const mx = 640, mw = 300; ctx.fillStyle = "rgba(20,40,60,.55)"; rr(mx, 10, mw, 46, 14); ctx.fill();
    const toM = wx => mx + 10 + (wx / L.w) * (mw - 20);
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(toM(camX), 16, (W / L.w) * (mw - 20), 34);
    for (const r of L.res) if (r.state === "wait") circ(toM(r.x), 40, 4, "#FFD23F");
    for (const f of L.fires) if (f.hp > 0) circ(toM(f.x), 40, 4, "#FF5A2A");
    ctx.fillStyle = "#7AE07A"; ctx.fillRect(toM(L.d.pad) - 5, 44, 10, 4);
    for (const [a, b] of L.d.water) { ctx.fillStyle = "rgba(90,180,255,.5)"; ctx.fillRect(toM(a), 48, toM(b) - toM(a), 3); }
    circ(toM(heli.x), 26, 5, COLORS[store.color].c);
    if (L.wind && Math.abs(L.wind) > .05) { ctx.fillStyle = "#fff"; ctx.font = "600 13px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Rüzgâr " + (L.wind > 0 ? "→" : "←").repeat(Math.ceil(Math.abs(L.wind) * 6)), 480, 72); }
    // dokunmatik
    if (touchUI) {
      const lo = Object.values(held).includes("lower");
      ctx.globalAlpha = lo ? .95 : .7; circ(BTN.lower.x, BTN.lower.y, BTN.lower.r, "#E8503A"); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(BTN.lower.x, BTN.lower.y, BTN.lower.r, 0, 7); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "700 34px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("⬇", BTN.lower.x, BTN.lower.y - 12); ctx.font = "700 17px Fredoka,sans-serif"; ctx.fillText("İNDİR", BTN.lower.x, BTN.lower.y + 24);
      const can = rope.water > .05; ctx.globalAlpha = can ? .85 : .35; circ(BTN.pour.x, BTN.pour.y, BTN.pour.r, "#2E8AD8"); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(BTN.pour.x, BTN.pour.y, BTN.pour.r, 0, 7); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "26px sans-serif"; ctx.fillText("💧", BTN.pour.x, BTN.pour.y - 8); ctx.font = "700 14px Fredoka,sans-serif"; ctx.fillText("DÖK", BTN.pour.x, BTN.pour.y + 22);
      ctx.globalAlpha = 1;
      if (joy) { ctx.globalAlpha = .5; circ(joy.x0, joy.y0, 70, "rgba(255,255,255,.35)"); const dx = joy.x - joy.x0, dy = joy.y - joy.y0, m = Math.hypot(dx, dy), k = m > 70 ? 70 / m : 1; circ(joy.x0 + dx * k, joy.y0 + dy * k, 30, "#fff"); ctx.globalAlpha = 1; }
      else { ctx.globalAlpha = .4; ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("✈ Pilot: buraya dokunup sürükle", 220, 560); ctx.globalAlpha = 1; }
    } else if (L.time < 12) {
      ctx.fillStyle = "rgba(20,40,60,.6)"; rr(150, 560, 660, 30, 15); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "600 14px Fredoka,sans-serif"; ctx.textAlign = "center";
      ctx.fillText("Pilot: ok tuşları / WASD   ·   Vinççi: BOŞLUK basılı = sepeti indir, B = su dök", 480, 575);
    }
    if (rope.water > 0) { const E = rope.pts[RN]; ctx.fillStyle = "#fff"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("💧 " + Math.round(rope.water * 100) + "%", E.x - camX, E.y + 16); }
  }
  const fmt = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  function drawMap() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8ACDF2"); g.addColorStop(1, "#E6F4FC"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#6AA85A"; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 520 - Math.sin(x * .01) * 20); ctx.lineTo(W, H); ctx.fill();
    ctx.fillStyle = "#A8301E"; ctx.font = "700 38px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🚁 Kurtarma Helikopteri", 480, 46);
    ctx.fillStyle = "#1E4A6A"; ctx.font = "600 16px Fredoka,sans-serif"; ctx.fillText("Biri uçurur, biri kurtarır!   ★ " + totalStars() + " / 36", 480, 82);
    for (let r = 0; r < 3; r++) { ctx.fillStyle = "rgba(30,74,106,.75)"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.textAlign = "left"; ctx.fillText(REG[r].n, 18 + (r % 2 ? 50 : 0), 128 + r * 135); }
    for (let i = 0; i < 12; i++) {
      const b = node(i), ok = unlocked(i), st = store.stars[i] || 0, R = REG[LV[i].r];
      ctx.fillStyle = "rgba(0,0,0,.15)"; rr(b.x + 3, b.y + 5, b.w, b.h, 16); ctx.fill();
      const gg = ctx.createLinearGradient(0, b.y, 0, b.y + b.h); gg.addColorStop(0, ok ? R.sky[0] : "#9AA"); gg.addColorStop(1, ok ? R.sky[1] : "#BBC"); ctx.fillStyle = gg; rr(b.x, b.y, b.w, b.h, 16); ctx.fill();
      ctx.strokeStyle = ok ? "#fff" : "rgba(255,255,255,.5)"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = ok ? "#1E3A5A" : "#667"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText((ok ? "" : "🔒 ") + (i + 1) + ". " + LV[i].n, b.x + b.w / 2, b.y + 24);
      ctx.font = "22px sans-serif"; ctx.fillText((LV[i].res.length ? "🙋" : "") + ((LV[i].fires || []).length ? "🔥" : "") + (LV[i].wind ? "💨" : ""), b.x + b.w / 2, b.y + 52);
      for (let s = 0; s < 3; s++) { ctx.fillStyle = s < st ? "#FFD23F" : "rgba(255,255,255,.55)"; star(b.x + b.w / 2 - 26 + s * 26, b.y + 82, 10); ctx.fill(); }
    }
    ctx.fillStyle = store.easy ? "#3A9A5A" : "#8A8A9A"; rr(EASYB.x, EASYB.y, EASYB.w, EASYB.h, 14); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "700 17px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText((store.easy ? "✓ " : "") + "Kolay uçuş " + (store.easy ? "açık" : "kapalı"), EASYB.x + EASYB.w / 2, EASYB.y + 24);
    ctx.fillStyle = "#1E4A6A"; ctx.font = "600 15px Fredoka,sans-serif"; ctx.textAlign = "right"; ctx.fillText("Renk:", 510, 562);
    COLORS.forEach((c, i) => { const r = colRect(i), open = totalStars() >= c.need; ctx.fillStyle = open ? c.c : "#AAB"; rr(r.x, r.y, r.w, r.h, 12); ctx.fill(); if (store.color === i) { ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 4; ctx.stroke(); } ctx.fillStyle = "#fff"; ctx.font = "700 13px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText(open ? c.n : "🔒 " + c.need + "★", r.x + r.w / 2, r.y + 24); });
  }
  function drawBrief() {
    const a = Math.min(1, brief.t / .3); ctx.fillStyle = "rgba(10,30,50," + .6 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8E6"; rr(170, 90, 620, 420, 26); ctx.fill(); ctx.strokeStyle = "#E8503A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#A8301E"; ctx.font = "700 32px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText((L.i + 1) + ". " + LV[L.i].n, 480, 136);
    const d = LV[L.i], goals = []; if (d.res.length) goals.push("🙋 " + d.res.length + " dostu kurtarıp pistteki çadıra getirin"); if ((d.fires || []).length) goals.push("🔥 " + d.fires.length + " yangını söndürün: sepetle gölden su alın"); if (d.wind) goals.push("💨 Dikkat: rüzgâr var!");
    ctx.fillStyle = "#4A2C14"; ctx.font = "600 19px Fredoka,sans-serif"; goals.forEach((g, i) => ctx.fillText(g, 480, 190 + i * 34));
    ctx.fillStyle = "#E8F4FC"; rr(200, 300, 270, 130, 18); ctx.fill(); rr(490, 300, 270, 130, 18); ctx.fill();
    ctx.fillStyle = "#1E4A6A"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.fillText("✈ Pilot", 335, 326); ctx.fillText("🧺 Vinççi", 625, 326);
    ctx.font = "500 15px Fredoka,sans-serif"; ctx.fillStyle = "#3A4A5A";
    const tp = touchUI ? ["Sol tarafa dokunup sürükle:", "helikopter o yöne uçar"] : ["Ok tuşları veya WASD", "ile helikopteri uçur"];
    const tv = touchUI ? ["İNDİR'e basılı tut: sepet iner,", "bırakınca çıkar. 💧 DÖK: su dök"] : ["BOŞLUK basılı: sepet iner,", "bırakınca çıkar. B: su dök"];
    ctx.fillText(tp[0], 335, 362); ctx.fillText(tp[1], 335, 386); ctx.fillText(tv[0], 625, 362); ctx.fillText(tv[1], 625, 386);
    ctx.fillStyle = "#3A9A5A"; rr(380, 446, 200, 50, 18); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.fillText("Başla ▶", 480, 472);
  }
  function drawResult() {
    const t = result.tt, a = Math.min(1, t / .3); ctx.fillStyle = "rgba(10,30,50," + .6 * a + ")"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8E6"; rr(220, 90, 520, 440, 26); ctx.fill(); ctx.strokeStyle = "#3A9A5A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#2A7A3A"; ctx.font = "700 34px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Görev tamam! 🎉", 480, 140);
    ctx.fillStyle = "#4A2C14"; ctx.font = "600 18px Fredoka,sans-serif"; ctx.fillText(LV[L.i].n, 480, 178);
    for (let k = 0; k < 3; k++) {
      const tt = t - .4 - k * .3; if (tt < 0) continue; if (!result["s" + k]) { result["s" + k] = 1; if (k < result.st) sfx.star(k); }
      const s = Math.min(1, tt * 4) * (1 + Math.max(0, .35 - tt)); ctx.save(); ctx.translate(380 + k * 100, 250 - (k === 1 ? 14 : 0)); ctx.scale(s, s); ctx.fillStyle = k < result.st ? "#FFD23F" : "#E4DCD0"; star(0, 0, 40); ctx.fill(); ctx.strokeStyle = k < result.st ? "#C8961A" : "#C8BCB0"; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = "#4A2C14"; ctx.font = "600 20px Fredoka,sans-serif"; ctx.fillText("Süre " + fmt(result.t) + "   (3 yıldız: " + fmt(result.p) + ")", 480, 330);
    ctx.font = "500 16px Fredoka,sans-serif"; ctx.fillStyle = "#7A5A3A"; ctx.fillText("En iyi süre " + fmt(result.b) + (result.st < 3 ? "  ·  Daha hızlı olursanız daha çok yıldız!" : ""), 480, 362);
    if (t > .8) RB.forEach(b => { const dis = b.k === "next" && L.i >= 11; ctx.fillStyle = dis ? "#AAA" : b.k === "next" ? "#3A9A5A" : b.k === "again" ? "#E8503A" : "#2E7DB8"; rr(b.x, b.y, b.w, b.h, 18); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 19px Fredoka,sans-serif"; ctx.fillText(b.k === "next" ? "Sonraki ▶" : b.k === "again" ? "↺ Tekrar" : "☰ Görevler", b.x + b.w / 2, b.y + b.h / 2 + 1); });
  }
  function render() {
    if (state === "map") { drawMap(); return; }
    ctx.save(); if (shake > 0) ctx.translate((Math.random() - .5) * 12 * shake, (Math.random() - .5) * 12 * shake);
    drawWorld(); ctx.restore(); drawHUD();
    if (paused) { ctx.fillStyle = "rgba(10,30,50,.55)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.font = "700 42px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("Duraklatıldı", 480, 290); ctx.font = "500 18px Fredoka,sans-serif"; ctx.fillText("Devam etmek için dokun", 480, 330); }
    if (state === "brief") drawBrief();
    if (state === "result") drawResult();
  }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  if (window.matchMedia && matchMedia("(pointer:coarse)").matches) touchUI = true;
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  window.__kh = {
    get L() { return L; }, get heli() { return heli; }, get rope() { return rope; }, get state() { return state; }, get result() { return result; }, store: () => store, inp, PAR,
    buildLevel, startLevel, go, step, update, render, runBot,
    // gerçek döngüde bot oynat
    autoplay(sec) { bot = true; for (let t = 0; t < sec && state === "play"; t += DT) { acc = 0; update(DT); } bot = null; return { state, t: L.time, saved: L.saved }; }
  };
})();
