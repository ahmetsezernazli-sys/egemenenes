/* Fabrika Ustası — Enes için fabrika otomasyon bulmacası */
(function () {
  "use strict";
  const W = 960, H = 600, GW = 12, GH = 8, CS = 50, BX = 22, BY = 88, TAU = Math.PI * 2;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], ARR = ["→", "↓", "←", "↑"];
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "fabrika-ustasi";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);

  /* ---------- veri ---------- */
  const COL = { gri: "#A8B0BC", kirmizi: "#E8463F", mavi: "#3C82D8", sari: "#F2C230", mor: "#8A4AC8", turuncu: "#F28A2A", yesil: "#4CAF50" };
  const CNAME = { gri: "gri", kirmizi: "kırmızı", mavi: "mavi", sari: "sarı", mor: "mor", turuncu: "turuncu", yesil: "yeşil" };
  const SNAME = { kare: "kare", daire: "daire", ucgen: "üçgen" };
  function mix(a, b) {
    if (a === "gri" || a === b) return b;
    const k = [a, b].sort().join("+");
    return { "kirmizi+mavi": "mor", "kirmizi+sari": "turuncu", "mavi+sari": "yesil" }[k] || b;
  }
  const TOOLS = {
    bant: { n: "Bant", d: "Parçayı ok yönüne taşır." },
    boyaK: { n: "Kırmızı boya", paint: "kirmizi", d: "Parçayı kırmızıya boyar. Renkler karışır!" },
    boyaM: { n: "Mavi boya", paint: "mavi", d: "Parçayı maviye boyar." },
    boyaS: { n: "Sarı boya", paint: "sari", d: "Parçayı sarıya boyar." },
    presK: { n: "Kare pres", shape: "kare", d: "Parçayı kareye çevirir." },
    presD: { n: "Daire pres", shape: "daire", d: "Parçayı daireye çevirir." },
    presU: { n: "Üçgen pres", shape: "ucgen", d: "Parçayı üçgene çevirir." },
    ayir: { n: "Ayırıcı", d: "Parçaları sırayla sola ve sağa gönderir." },
    filtreK: { n: "Kırmızı filtre", filter: "kirmizi", d: "Kırmızılar düz geçer, diğerleri sağa döner." },
    filtreM: { n: "Mavi filtre", filter: "mavi", d: "Maviler düz geçer, diğerleri sağa döner." },
    filtreS: { n: "Sarı filtre", filter: "sari", d: "Sarılar düz geçer, diğerleri sağa döner." }
  };
  const it = (s) => { const [a, b] = s.split("-"); return { s: a, c: b }; };
  const E8 = "............";
  const LEVELS = [
    { n: "İlk Bant", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 3, d: 0, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 10, y: 5, need: "kare-gri", n: 5 }], tools: ["bant"], tip: "Bantları sürükleyerek çiz. Gri kareleri teslim noktasına götür." },
    { n: "İlk Boya", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 1, d: 1, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 10, y: 6, need: "kare-kirmizi", n: 5 }], tools: ["bant", "boyaK"], tip: "Boya makinesi, içinden geçen parçayı boyar. Kırmızı kare isteniyor!" },
    { n: "İki Hat", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 2, d: 0, items: ["daire-gri"], rate: 2 }, { x: 1, y: 5, d: 0, items: ["daire-gri"], rate: 2 }], tgt: [{ x: 10, y: 2, need: "daire-kirmizi", n: 4 }, { x: 10, y: 5, need: "daire-mavi", n: 4 }], tools: ["bant", "boyaK", "boyaM"], tip: "İki ayrı hat kur." },
    { n: "Pres", grid: [E8, E8, "....##......", "....##......", "....##......", E8, E8, E8], src: [{ x: 2, y: 1, d: 1, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 9, y: 6, need: "ucgen-gri", n: 5 }], tools: ["bant", "presU"], tip: "Pres makinesi parçanın şeklini değiştirir. Duvarların etrafından dolaş." },
    { n: "Sarı Daireler", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 6, d: 3, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 10, y: 1, need: "daire-sari", n: 5 }], tools: ["bant", "boyaS", "presD", "presU"], tip: "Hem şekil hem renk değişmeli." },
    { n: "Ayırıcı", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 3, d: 0, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 10, y: 1, need: "kare-kirmizi", n: 4 }, { x: 10, y: 6, need: "kare-mavi", n: 4 }], tools: ["bant", "boyaK", "boyaM", "ayir"], tip: "Ayırıcı parçaları sırayla sola ve sağa gönderir. Okun yönüne göre sol ve sağ!" },
    { n: "Filtre", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 3, d: 0, items: ["daire-kirmizi", "daire-mavi"], rate: 2 }], tgt: [{ x: 10, y: 1, need: "daire-kirmizi", n: 4 }, { x: 10, y: 6, need: "daire-mavi", n: 4 }], tools: ["bant", "filtreK", "filtreM"], tip: "Filtre kendi rengini düz geçirir, diğerlerini sağa çevirir." },
    { n: "Labirent", grid: ["...#........", "...#..#####.", "...#..#.....", "......#.###.", "####..#...#.", "......###.#.", ".####.....#.", "..........#."], src: [{ x: 0, y: 0, d: 1, items: ["ucgen-gri"], rate: 2 }], tgt: [{ x: 11, y: 7, need: "ucgen-mavi", n: 5 }], tools: ["bant", "boyaM"], tip: "Duvarlar arasında yol bul." },
    { n: "Renk Karışımı", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 4, d: 0, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 10, y: 4, need: "kare-mor", n: 5 }], tools: ["bant", "boyaK", "boyaM", "boyaS"], tip: "Kırmızı ile mavi karışınca mor olur!" },
    { n: "Turuncu Daire", grid: [E8, E8, "......#.....", "......#.....", "......#.....", "......#.....", E8, E8], src: [{ x: 1, y: 1, d: 0, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 10, y: 6, need: "daire-turuncu", n: 6 }], tools: ["bant", "boyaK", "boyaM", "boyaS", "presD", "presU"], tip: "Kırmızı + sarı = turuncu." },
    { n: "Üç Teslimat", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 1, d: 0, items: ["ucgen-gri"], rate: 2 }, { x: 1, y: 6, d: 0, items: ["kare-gri"], rate: 2 }], tgt: [{ x: 10, y: 1, need: "ucgen-yesil", n: 4 }, { x: 10, y: 4, need: "kare-kirmizi", n: 4 }, { x: 10, y: 7, need: "daire-sari", n: 4 }], tools: ["bant", "boyaK", "boyaM", "boyaS", "presD", "ayir"], tip: "Bir hattı ayırıcıyla ikiye böl." },
    { n: "Dar Fabrika", grid: ["############", "#..........#", "#.########.#", "............", "#.########.#", "#..........#", "##########.#", "##########.."], src: [{ x: 0, y: 3, d: 0, items: ["daire-gri"], rate: 2 }], tgt: [{ x: 11, y: 3, need: "daire-turuncu", n: 3 }, { x: 11, y: 7, need: "daire-mor", n: 3 }], tools: ["bant", "boyaK", "boyaM", "boyaS", "ayir"], tip: "Az yer var, makineleri akıllıca yerleştir." },
    { n: "Ayıklama", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 4, d: 0, items: ["kare-kirmizi", "daire-mavi", "ucgen-sari"], rate: 2 }], tgt: [{ x: 10, y: 1, need: "kare-kirmizi", n: 3 }, { x: 10, y: 4, need: "daire-mavi", n: 3 }, { x: 10, y: 7, need: "ucgen-sari", n: 3 }], tools: ["bant", "filtreK", "filtreM", "filtreS"], tip: "Karışık parçaları filtrelerle ayır." },
    { n: "Renk Laboratuvarı", grid: [E8, E8, E8, E8, E8, E8, E8, E8], src: [{ x: 1, y: 4, d: 0, items: ["daire-gri"], rate: 2 }], tgt: [{ x: 11, y: 1, need: "daire-mor", n: 3 }, { x: 11, y: 4, need: "daire-turuncu", n: 3 }, { x: 11, y: 7, need: "daire-yesil", n: 3 }], tools: ["bant", "boyaK", "boyaM", "boyaS", "ayir"], tip: "Üç ikincil renk: mor, turuncu, yeşil." },
    { n: "Büyük Fabrika", grid: [E8, E8, ".....##.....", ".....##.....", E8, E8, E8, E8], src: [{ x: 0, y: 1, d: 0, items: ["kare-gri"], rate: 2 }, { x: 0, y: 6, d: 0, items: ["daire-kirmizi", "daire-mavi"], rate: 2 }], tgt: [{ x: 11, y: 0, need: "ucgen-mor", n: 3 }, { x: 11, y: 3, need: "kare-yesil", n: 3 }, { x: 11, y: 7, need: "daire-turuncu", n: 3 }], tools: ["bant", "boyaK", "boyaM", "boyaS", "presK", "presD", "presU", "ayir", "filtreK", "filtreM"], tip: "Son sınav! Bütün makineler senin." }
  ];
  const PAR = [10, 13, 16, 11, 13, 20, 20, 23, 8, 13, 26, 27, 33, 35, 45];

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
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 12) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    place() { noise(.06, .1, 800, 1.5); tone(220, .06, "square", .04); }, rot() { tone(900, .05, "square", .03); }, del() { tone(300, .1, "triangle", .05, 0, 150); },
    ok() { tone(880, .1, "triangle", .06); tone(1320, .12, "triangle", .05, now() + .06); }, bad() { tone(200, .14, "square", .05); },
    paint() { noise(.08, .05, 3000, 2); }, press() { noise(.06, .08, 300, 1); tone(120, .06, "square", .04); },
    run() { const t = now(); tone(392, .1, "square", .04, t); tone(523, .12, "square", .04, t + .08); }, stop() { tone(392, .1, "square", .04, 0, 260); },
    win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38], [988, .56], [1047, .68], [1319, .84]].forEach(([f, d]) => { tone(f, .3, "square", .05, t + d); tone(f / 2, .3, "triangle", .06, t + d); }); }, no() { tone(160, .12, "square", .05); }
  };

  /* ---------- durum ---------- */
  let L = null, li = 0, mach = {}, run = null, tool = "bant", dir = 0, speed = 1, hover = null, drag = null, clock = 0, msg = null, result = null;
  const key = (x, y) => x + "," + y;
  const wall = (x, y) => x < 0 || y < 0 || x >= GW || y >= GH || L.grid[y][x] === "#";
  const srcAt = (x, y) => L.src.find((s) => s.x === x && s.y === y);
  const tgtAt = (x, y) => L.tgt.find((s) => s.x === x && s.y === y);
  const free = (x, y) => !wall(x, y) && !srcAt(x, y) && !tgtAt(x, y);
  function loadLevel(i) {
    li = i; L = LEVELS[i]; run = null; result = null; mach = {}; tool = L.tools[0]; dir = 0;
    const d = sv.designs[i]; if (d) for (const k in d) { const [x, y] = k.split(",").map(Number); if (free(x, y) && L.tools.includes(d[k].t)) mach[k] = { t: d[k].t, d: d[k].d }; }
    msg = { t: L.tip, time: clock };
  }
  function saveDesign() { const o = {}; for (const k in mach) o[k] = { t: mach[k].t, d: mach[k].d }; sv.designs[li] = o; save(); }
  const nMach = () => Object.keys(mach).length;

  /* ---------- simülasyon ---------- */
  function startRun() {
    run = { items: [], tick: 0, tt: 0, got: L.tgt.map(() => 0), bad: L.tgt.map(() => 0), srcIdx: L.src.map(() => 0), tog: {}, pops: [], won: false, id: 1 };
    sfx.run();
  }
  function outDirs(it) {
    const s = srcAt(it.x, it.y); if (s) return [s.d];
    const m = mach[key(it.x, it.y)]; if (!m) return [];
    const T = TOOLS[m.t];
    if (m.t === "ayir") { const k = key(it.x, it.y), t = run.tog[k] || 0, l = (m.d + 3) % 4, r = (m.d + 1) % 4; return t ? [r, l] : [l, r]; }
    if (T.filter) return [it.c === T.filter ? m.d : (m.d + 1) % 4];
    return [m.d];
  }
  function canEnter(x, y) { if (wall(x, y) || srcAt(x, y)) return false; return !!mach[key(x, y)] || !!tgtAt(x, y); }
  function step() {
    const R = run; R.tick++;
    const occ = new Map(); for (const i of R.items) { i.px = i.x; i.py = i.y; i.moved = false; occ.set(key(i.x, i.y), i); }
    let prog = true;
    while (prog) {
      prog = false;
      for (const i of R.items) {
        if (i.moved || i.gone) continue;
        for (const d of outDirs(i)) {
          const nx = i.x + DX[d], ny = i.y + DY[d], k = key(nx, ny);
          if (!canEnter(nx, ny)) continue;
          if (occ.has(k)) continue;
          const from = key(i.x, i.y), m = mach[from];
          if (m && m.t === "ayir") R.tog[from] = (R.tog[from] || 0) ^ 1;
          occ.delete(from); i.x = nx; i.y = ny; i.moved = true; occ.set(k, i); prog = true;
          // varış
          const tg = tgtAt(nx, ny);
          if (tg) { const ti = L.tgt.indexOf(tg), nd = it(tg.need); i.gone = true; occ.delete(k); if (i.s === nd.s && i.c === nd.c) { if (R.got[ti] < tg.n) R.got[ti]++; R.pops.push({ x: nx, y: ny, t: "+1", col: "#7CF07A", time: clock }); sfx.ok(); } else { R.bad[ti]++; R.pops.push({ x: nx, y: ny, t: "✗", col: "#FF6A5A", time: clock }); sfx.bad(); } }
          else { const mm = mach[k]; if (mm) { const T = TOOLS[mm.t]; if (T.paint) { const nc = mix(i.c, T.paint); if (nc !== i.c) { i.c = nc; i.fx = clock; sfx.paint(); } } if (T.shape && i.s !== T.shape) { i.s = T.shape; i.fx = clock; sfx.press(); } } }
          break;
        }
      }
    }
    R.items = R.items.filter((i) => !i.gone);
    // üretim
    L.src.forEach((s, k) => { if ((R.tick - 1) % s.rate === 0 && !R.items.some((i) => i.x === s.x && i.y === s.y)) { const sp = it(s.items[R.srcIdx[k]++ % s.items.length]); R.items.push({ id: R.id++, x: s.x, y: s.y, px: s.x, py: s.y, s: sp.s, c: sp.c, born: true }); } });
    if (!R.won && L.tgt.every((t, k) => R.got[k] >= t.n)) { R.won = true; win(); }
  }
  function win() {
    const n = nMach(), par = PAR[li], st = n <= par ? 3 : n <= Math.ceil(par * 1.4) ? 2 : 1;
    sv.stars[li] = Math.max(sv.stars[li] || 0, st); sv.best[li] = Math.min(sv.best[li] || 999, n); save();
    result = { st, n, par, t: clock }; if (!fast) sfx.win();
  }
  function update(dt) {
    clock += dt;
    if (run && !result) { run.tt += dt * speed / .45; while (run.tt >= 1) { run.tt -= 1; step(); if (result) break; } }
  }

  /* ---------- çizim ---------- */
  const btns = []; const mouse = { x: -1, y: -1 };
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, weight) { ctx.font = (weight || 700) + " " + size + "px Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function btn(x, y, w, h, label, fn, o) {
    o = o || {}; btns.push({ x, y, w, h, fn: o.dis ? null : fn, tip: o.tip });
    const hov = !o.dis && mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
    rr(x, y, w, h, 9); ctx.fillStyle = o.dis ? "#3A444E" : o.on ? "#F2C230" : hov ? "#4A5A6A" : (o.bg || "#36424E"); ctx.fill();
    ctx.strokeStyle = o.on ? "#FFF0B0" : "#5A6A7A"; ctx.lineWidth = o.on ? 3 : 1.5; ctx.stroke();
    if (o.icon) o.icon(x + 22, y + h / 2);
    txt(label, o.icon ? x + 42 : x + w / 2, y + h / 2 + 1, o.fs || 14, o.on ? "#3A2400" : o.dis ? "#6A7480" : "#EAF0F6", o.icon ? "left" : "center");
  }
  function shape(s, c, x, y, r) {
    ctx.fillStyle = COL[c]; ctx.strokeStyle = "rgba(20,24,30,.8)"; ctx.lineWidth = 2;
    ctx.beginPath();
    if (s === "kare") ctx.rect(x - r, y - r, r * 2, r * 2);
    else if (s === "daire") ctx.arc(x, y, r * 1.1, 0, TAU);
    else { ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r * 1.2, y + r * .9); ctx.lineTo(x - r * 1.2, y + r * .9); ctx.closePath(); }
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.arc(x - r * .35, y - r * .35, r * .25, 0, TAU); ctx.fill();
  }
  function arrow(x, y, d, s, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(d * Math.PI / 2); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * .4, -s * .7); ctx.lineTo(-s * .4, s * .7); ctx.closePath(); ctx.fill(); ctx.restore(); }
  function machineIcon(t, x, y, s, d) {
    const T = TOOLS[t]; s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (t === "bant") { ctx.fillStyle = "#4A5662"; ctx.fillRect(-20, -20, 40, 40); ctx.save(); ctx.rotate((d || 0) * Math.PI / 2); ctx.strokeStyle = "#F2C230"; ctx.lineWidth = 3; const o = (clock * (run ? speed * 22 : 0)) % 12; for (let k = -24; k < 24; k += 12) { ctx.beginPath(); ctx.moveTo(k + o - 4, -8); ctx.lineTo(k + o + 2, 0); ctx.lineTo(k + o - 4, 8); ctx.stroke(); } ctx.restore(); }
    else {
      ctx.fillStyle = T.paint ? COL[T.paint] : T.shape ? "#7A8A9A" : T.filter ? "#2A3440" : "#9A6AD8"; rr(-20, -20, 40, 40, 8); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; ctx.stroke();
      if (T.paint) { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(6, -12); ctx.lineTo(9, 2); ctx.quadraticCurveTo(0, 14, -9, 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = COL[T.paint]; ctx.beginPath(); ctx.arc(0, 4, 5, 0, TAU); ctx.fill(); }
      else if (T.shape) { ctx.fillStyle = "#C8D0D8"; ctx.fillRect(-14, -16, 28, 6); shape(T.shape, "gri", 0, 5, 8); }
      else if (T.filter) { ctx.strokeStyle = COL[T.filter]; ctx.lineWidth = 4; ctx.beginPath(); for (let k = -12; k <= 12; k += 8) { ctx.moveTo(k, -14); ctx.lineTo(k, 14); } ctx.stroke(); }
      else { ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(0, 0); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke(); }
    }
    ctx.restore();
  }
  function cellXY(x, y) { return { x: BX + x * CS + CS / 2, y: BY + y * CS + CS / 2 }; }
  function render() {
    btns.length = 0;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2A3440"); g.addColorStop(1, "#1A2028"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!L) return;
    // üst bilgi
    txt((li + 1) + ". " + L.n, 22, 30, 20, "#F2C230", "left", 800);
    txt("Makine: " + nMach() + "  ·  3★ için en fazla " + PAR[li], 22, 58, 13, "#A8B8C8", "left", 600);
    L.tgt.forEach((t, k) => { const x = 330 + k * 110, n = it(t.need), got = run ? run.got[k] : 0; rr(x, 14, 100, 56, 10); ctx.fillStyle = got >= t.n ? "rgba(76,175,80,.35)" : "rgba(255,255,255,.08)"; ctx.fill(); ctx.strokeStyle = "#5A6A7A"; ctx.lineWidth = 1.5; ctx.stroke(); txt(String(k + 1), x + 12, 26, 12, "#A8B8C8"); shape(n.s, n.c, x + 30, 44, 10); txt(got + "/" + t.n, x + 70, 44, 17, got >= t.n ? "#7CF07A" : "#EAF0F6"); });
    // tahta
    rr(BX - 6, BY - 6, GW * CS + 12, GH * CS + 12, 10); ctx.fillStyle = "#151B22"; ctx.fill();
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const px = BX + x * CS, py = BY + y * CS;
      if (wall(x, y)) { ctx.fillStyle = "#3A3A44"; ctx.fillRect(px + 1, py + 1, CS - 2, CS - 2); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 4, py + 4); ctx.lineTo(px + CS - 4, py + CS - 4); ctx.moveTo(px + CS - 4, py + 4); ctx.lineTo(px + 4, py + CS - 4); ctx.stroke(); continue; }
      ctx.fillStyle = (x + y) % 2 ? "#283038" : "#2C343E"; ctx.fillRect(px + 1, py + 1, CS - 2, CS - 2);
    }
    // kaynaklar ve hedefler
    for (const s of L.src) { const p = cellXY(s.x, s.y); rr(p.x - 23, p.y - 23, 46, 46, 8); ctx.fillStyle = "#2E6A9A"; ctx.fill(); ctx.strokeStyle = "#8AC8FF"; ctx.lineWidth = 2; ctx.stroke(); arrow(p.x + DX[s.d] * 16, p.y + DY[s.d] * 16, s.d, 7, "#8AC8FF"); const n = it(s.items[0]); shape(n.s, n.c, p.x - DX[s.d] * 4, p.y - DY[s.d] * 4, 7); if (s.items.length > 1) txt("+" + (s.items.length - 1), p.x + 12, p.y - 14, 10, "#fff"); }
    L.tgt.forEach((t, k) => { const p = cellXY(t.x, t.y), n = it(t.need), done = run && run.got[k] >= t.n; rr(p.x - 23, p.y - 23, 46, 46, 23); ctx.fillStyle = done ? "#2E7A3A" : "#4A3A2A"; ctx.fill(); ctx.strokeStyle = done ? "#7CF07A" : "#F2C230"; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = .9; shape(n.s, n.c, p.x, p.y, 9); ctx.globalAlpha = 1; txt(String(k + 1), p.x + 16, p.y - 16, 11, "#F2C230"); });
    // makineler
    for (const k in mach) { const [x, y] = k.split(",").map(Number), p = cellXY(x, y), m = mach[k]; machineIcon(m.t, p.x, p.y, 1, m.d); if (m.t !== "bant") { const ds = m.t === "ayir" ? [(m.d + 3) % 4, (m.d + 1) % 4] : [m.d]; for (const d of ds) arrow(p.x + DX[d] * 17, p.y + DY[d] * 17, d, 6, "#FFFFFF"); if (TOOLS[m.t].filter) arrow(p.x + DX[(m.d + 1) % 4] * 17, p.y + DY[(m.d + 1) % 4] * 17, (m.d + 1) % 4, 5, "rgba(255,255,255,.5)"); } }
    // önizleme
    if (!run && hover && free(hover.x, hover.y) && tool !== "sil") { const p = cellXY(hover.x, hover.y); ctx.globalAlpha = .45; machineIcon(tool, p.x, p.y, 1, dir); ctx.globalAlpha = 1; arrow(p.x + DX[dir] * 17, p.y + DY[dir] * 17, dir, 6, "#F2C230"); }
    if (!run && hover && tool === "sil" && mach[key(hover.x, hover.y)]) { const p = cellXY(hover.x, hover.y); ctx.strokeStyle = "#FF6A5A"; ctx.lineWidth = 3; ctx.strokeRect(p.x - 22, p.y - 22, 44, 44); }
    // parçalar
    if (run) {
      const f = clamp(run.tt, 0, 1);
      for (const i of run.items) { const a = cellXY(i.px, i.py), b = cellXY(i.x, i.y), x = lerp(a.x, b.x, f), y = lerp(a.y, b.y, f); const pulse = i.fx && clock - i.fx < .3 ? 1.3 : 1; shape(i.s, i.c, x, y, 11 * pulse); }
      for (const p of run.pops) { const a = clock - p.time; if (a > 1) continue; const q = cellXY(p.x, p.y); ctx.globalAlpha = 1 - a; txt(p.t, q.x, q.y - 26 - a * 20, 18, p.col); ctx.globalAlpha = 1; }
      run.pops = run.pops.filter((p) => clock - p.time < 1);
    }
    // sağ panel
    const PX = 650; rr(PX, 84, 296, 412, 12); ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fill();
    txt("Makineler", PX + 14, 104, 14, "#A8B8C8", "left");
    const list = L.tools.concat(["sil"]);
    list.forEach((t, k) => { const x = PX + 10 + (k % 2) * 142, y = 120 + Math.floor(k / 2) * 50; btn(x, y, 134, 42, t === "sil" ? "Sil" : TOOLS[t].n, () => { tool = t; sfx.rot(); msg = { t: t === "sil" ? "Silmek istediğin makineye dokun (sağ tık da siler)." : TOOLS[t].d, time: clock }; }, { on: tool === t, dis: !!run, fs: 12.5, icon: (ix, iy) => t === "sil" ? txt("🗑", ix, iy, 16, "#fff") : machineIcon(t, ix, iy, .45, 0) }); });
    const ry = 120 + Math.ceil(list.length / 2) * 50 + 6;
    btn(PX + 10, ry, 134, 42, "Yön " + ARR[dir] + " (R)", () => { dir = (dir + 1) % 4; sfx.rot(); }, { dis: !!run, fs: 14 });
    btn(PX + 152, ry, 134, 42, "Temizle", () => { if (nMach() && confirm("Bütün makineler silinsin mi?")) { mach = {}; saveDesign(); sfx.del(); } }, { dis: !!run, fs: 14 });
    // alt düğmeler
    btn(PX, 506, 140, 52, run ? "■ Durdur" : "▶ Çalıştır", () => { if (run) { run = null; result = null; sfx.stop(); } else startRun(); }, { bg: run ? "#A84A3A" : "#2E7A3A", fs: 18 });
    [1, 2, 4].forEach((s, k) => btn(PX + 150 + k * 50, 506, 44, 52, s + "×", () => { speed = s; sfx.rot(); }, { on: speed === s, fs: 15 }));
    // mesaj
    if (msg && clock - msg.time < 6) { ctx.globalAlpha = Math.min(1, (6 - msg.time + clock - clock) || 1); rr(BX - 6, H - 92 + 0, GW * CS + 12, 0, 0); rr(BX - 6, 506, GW * CS + 12, 52, 10); ctx.fillStyle = "rgba(242,194,48,.15)"; ctx.fill(); txt(msg.t, BX + 8, 532, 14, "#F2E0A0", "left", 600); ctx.globalAlpha = 1; }
    else txt(run ? "Çalışıyor… Düzenlemek için durdur." : "Sürükleyerek bant çiz · makineye tekrar dokun: döndür · sağ tık: sil", BX + 8, 532, 13, "#7A8A9A", "left", 600);
    if (result && clock - result.t > .6) drawResult();
  }
  function drawResult() {
    btns.length = 0;
    ctx.fillStyle = "rgba(10,14,20,.6)"; ctx.fillRect(0, 0, W, H);
    rr(270, 150, 420, 300, 16); ctx.fillStyle = "#F6F8FA"; ctx.fill(); ctx.strokeStyle = "#F2C230"; ctx.lineWidth = 4; ctx.stroke();
    txt("Üretim tamam!", 480, 192, 28, "#B07A10", "center", 800);
    txt("★".repeat(result.st) + "☆".repeat(3 - result.st), 480, 248, 46, "#F2B530");
    txt(result.n + " makine kullandın (3★ için en fazla " + result.par + ")", 480, 298, 15, "#1E2630", "center", 600);
    if (result.st < 3) txt("Daha az makineyle dene!", 480, 322, 13, "#6A7480", "center", 600);
    btn(300, 370, 110, 50, "Düzenle", () => { result = null; run = null; }, { bg: "#5A6A7A", fs: 15 });
    btn(420, 370, 110, 50, "Bölümler", () => openMenu(), { bg: "#5A6A7A", fs: 15 });
    if (li < LEVELS.length - 1) btn(540, 370, 120, 50, "Sonraki ▶", () => loadLevel(li + 1), { bg: "#2E7A3A", fs: 15 });
  }

  /* ---------- giriş ---------- */
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  const cellAt = (p) => { const x = Math.floor((p.x - BX) / CS), y = Math.floor((p.y - BY) / CS); return x >= 0 && y >= 0 && x < GW && y < GH ? { x, y } : null; };
  function place(c, t, d) { if (!free(c.x, c.y)) return false; mach[key(c.x, c.y)] = { t, d }; return true; }
  cv.addEventListener("contextmenu", (e) => { e.preventDefault(); if (run || !L) return; const c = cellAt(cpos(e)); if (c && mach[key(c.x, c.y)]) { delete mach[key(c.x, c.y)]; sfx.del(); saveDesign(); } });
  cv.addEventListener("pointerdown", (e) => {
    audio(); const p = cpos(e); mouse.x = p.x; mouse.y = p.y;
    if (e.button === 2) return;
    const b = btns.slice().reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) { if (b.fn) b.fn(); return; }
    if (!L || result) return;
    const c = cellAt(p); if (!c) return;
    if (run) { msg = { t: "Düzenlemek için önce ■ Durdur'a bas.", time: clock }; sfx.no(); return; }
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    const k = key(c.x, c.y), m = mach[k];
    if (tool === "sil") { if (m) { delete mach[k]; sfx.del(); saveDesign(); } drag = { erase: true, last: c }; return; }
    if (m && m.t === tool) { m.d = (m.d + 1) % 4; dir = m.d; sfx.rot(); saveDesign(); drag = { last: c, rotOnly: true }; return; }
    if (!free(c.x, c.y)) { sfx.no(); return; }
    place(c, tool, m ? m.d : dir); sfx.place(); saveDesign(); drag = { last: c };
  });
  cv.addEventListener("pointermove", (e) => {
    const p = cpos(e); mouse.x = p.x; mouse.y = p.y; hover = cellAt(p);
    if (!drag || run || !hover) return;
    const c = hover, l = drag.last; if (c.x === l.x && c.y === l.y) return;
    if (drag.erase) { const k = key(c.x, c.y); if (mach[k]) { delete mach[k]; sfx.del(); saveDesign(); } drag.last = c; return; }
    if (drag.rotOnly) return;
    if (Math.abs(c.x - l.x) + Math.abs(c.y - l.y) !== 1) { drag.last = c; return; }
    const d = c.x > l.x ? 0 : c.y > l.y ? 1 : c.x < l.x ? 2 : 3;
    const lm = mach[key(l.x, l.y)]; if (lm) lm.d = d;
    dir = d;
    const k = key(c.x, c.y);
    if (!mach[k] && free(c.x, c.y)) { place(c, tool === "bant" || !TOOLS[tool] ? "bant" : tool, d); sfx.place(); }
    else if (mach[k] && mach[k].t === "bant") mach[k].d = d;
    drag.last = c; saveDesign();
  });
  const endDrag = () => { drag = null; }; cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag);
  cv.addEventListener("pointerleave", () => { hover = null; });
  addEventListener("keydown", (e) => {
    if (!L || !$("setup").hidden || !card.hidden) return;
    const k = e.key.toLowerCase();
    if (k === "r") { dir = (dir + 1) % 4; sfx.rot(); }
    else if (k === " ") { e.preventDefault(); if (run) { run = null; result = null; } else startRun(); }
    else if (/^[1-9]$/.test(k)) { const t = L.tools[+k - 1]; if (t && !run) tool = t; }
    else if (k === "x" || k === "delete") tool = "sil";
  });

  /* ---------- menü ---------- */
  const card = $("card"), cin = $("cin");
  function showCard(html, binds) { cin.innerHTML = html; card.hidden = false; for (const id in binds) { const el = cin.querySelector("#" + id); if (el) el.onclick = () => { audio(); binds[id](); }; } }
  const hideCard = () => { card.hidden = true; };
  function openMenu() {
    $("setup").hidden = false; result = null; run = null;
    $("levels").innerHTML = LEVELS.map((lv, i) => `<button class="lv" type="button" data-i="${i}" ${unlocked(i) ? "" : "disabled"}><span>${unlocked(i) ? "" : "🔒 "}${i + 1}. ${esc(lv.n)}</span><small>${sv.best[i] ? sv.best[i] + " makine" : "3★: ≤ " + PAR[i]}</small><span class="st">${"★".repeat(sv.stars[i] || 0)}${"☆".repeat(3 - (sv.stars[i] || 0))}</span></button>`).join("");
    document.querySelectorAll(".lv").forEach((b) => b.onclick = () => { audio(); $("setup").hidden = true; loadLevel(+b.dataset.i); if (!sv.seen) { sv.seen = true; save(); help(); } });
  }
  function help() {
    showCard(`<h2>Nasıl oynanır?</h2><ul class="rules">
      <li>Mavi kutular <b>kaynak</b>tır: gri parçalar üretir. Yuvarlak sarı çerçeveler <b>teslim noktası</b>dır; üstteki kartlarda ne istendiği yazar.</li>
      <li><b>Bant</b>ları sürükleyerek çiz; parçalar ok yönünde ilerler. Bir makineye aynı aletle tekrar dokunursan döner.</li>
      <li><b>Boya</b> parçayı boyar. Renkler karışır: kırmızı + mavi = <b>mor</b>, kırmızı + sarı = <b>turuncu</b>, mavi + sarı = <b>yeşil</b>.</li>
      <li><b>Pres</b> parçanın şeklini değiştirir. <b>Ayırıcı</b> parçaları sırayla sola ve sağa gönderir. <b>Filtre</b> kendi rengini düz geçirir, diğerlerini sağa çevirir.</li>
      <li>▶ Çalıştır. Bütün siparişler tamamlanınca bölüm biter. Daha az makine kullanırsan daha çok yıldız!</li>
      <li>Klavye: R yön, 1-9 makine, X sil, Boşluk çalıştır/durdur, sağ tık sil.</li></ul>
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
  openMenu();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; if (card.hidden) update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  /* ---------- test kancası ---------- */
  window.__fu = {
    get L() { return L; }, get mach() { return mach; }, set mach(v) { mach = v; }, get run() { return run; }, get result() { return result; }, LEVELS, PAR, loadLevel, startRun, step, free, wall, sv: () => sv, setFast(v) { fast = v; },
    // yol bul: (x,y) hücresinden hedef hücreye BFS; boş hücrelerden geçer
    route(sx, sy, tx, ty, ops, avoid) {
      const av = new Set(avoid || []), prev = new Map([[key(sx, sy), null]]), q = [[sx, sy]];
      while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (let d = 0; d < 4; d++) { const nx = x + DX[d], ny = y + DY[d], k = key(nx, ny); if (prev.has(k)) continue; if (!(nx === tx && ny === ty) && (!free(nx, ny) || mach[k] || av.has(k))) continue; prev.set(k, [x, y, d]); q.push([nx, ny]); } }
      if (!prev.has(key(tx, ty))) return false;
      const path = []; let k = key(tx, ty); while (prev.get(k)) { const [x, y, d] = prev.get(k); path.unshift({ x, y, d }); k = key(x, y); }
      // path[0] başlangıç hücresi (kaynak/ayırıcı çıkışı değil) — başlangıç hücresi zaten doluysa atla
      ops = ops || [];
      let oi = 0;
      path.forEach((p, i) => { if (i === 0 && (srcAt(p.x, p.y) || mach[key(p.x, p.y)])) return; mach[key(p.x, p.y)] = { t: oi < ops.length ? ops[oi++] : "bant", d: p.d }; });
      return path.length;
    },
    sim(maxTicks) { fast = true; startRun(); let n = 0; while (!result && n < (maxTicks || 400)) { step(); n++; } fast = false; const r = { won: !!result, ticks: n, got: run.got.join(","), bad: run.bad.join(","), mach: Object.keys(mach).length, stars: result && result.st }; run = null; result = null; return r; }
  };
})();
