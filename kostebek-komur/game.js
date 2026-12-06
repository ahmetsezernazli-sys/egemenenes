(() => {
  "use strict";
  const cv = document.getElementById("cv"), W = 960, H = 600;
  let ctx = cv.getContext("2d");
  const stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "kostebek-komur", PI = Math.PI, TAU = PI * 2;

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  const now = () => ac ? ac.currentTime : 0;
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) {
    if (!ac || muted || fast || sN++ > 18) return;
    const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02);
  }
  let nb = null;
  function noise(d, vol, freq, q) {
    if (!ac || muted || fast) return;
    if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5); s.stop(t + d);
  }
  const arp = (a, st, d, type, v) => { const t = now(); a.forEach((f, i) => tone(f, d, type, v, t + i * st)); };
  const sfx = {
    dig() { noise(.09, .13, 380 + Math.random() * 300, 1.2); }, gem() { arp([1175, 1568, 2093], .05, .14, "sine", .06); }, tap() { tone(700, .05, "triangle", .05); }, no() { tone(220, .16, "sine", .06); },
    baby() { arp([880, 1175, 988, 1319], .07, .12, "triangle", .07); }, key() { arp([1319, 1760], .07, .18, "square", .03); }, chest() { arp([392, 523, 659, 784, 1047], .09, .25, "triangle", .08); },
    crack() { noise(.12, .25, 2600, 3); tone(1800, .08, "square", .03, 0, 900); }, splash() { noise(.35, .14, 900, .6); }, grow() { tone(260, .9, "sine", .07, 0, 1040); },
    win() { arp([523, 659, 784, 1047, 784, 1047, 1319], .12, .28, "triangle", .08); }, giggle() { arp([1200, 1400, 1150, 1450], .07, .07, "sine", .06); }, door() { arp([660, 880], .08, .14, "triangle", .07); },
    listen() { arp([440, 440, 660], .16, .3, "sine", .05); }, buy() { arp([659, 784, 988, 1319], .07, .2, "triangle", .07); }, star() { arp([1047, 1568], .07, .3, "triangle", .08); }, light() { arp([784, 1175], .08, .35, "sine", .05); }
  };
  const TUNES = [[523, 0, 659, 784, 0, 659, 587, 0, 523, 0, 587, 659, 0, 392, 440, 0], [587, 740, 0, 880, 740, 0, 587, 0, 659, 0, 740, 0, 587, 440, 0, 0], [440, 0, 0, 523, 0, 0, 659, 0, 587, 0, 0, 494, 0, 0, 392, 0], [784, 0, 988, 0, 1175, 0, 988, 0, 880, 0, 784, 0, 659, 0, 0, 0]];
  let musT = 0, musI = 0;
  function music(dt) { if (!ac || muted || fast) return; musT -= dt; if (musT > 0) return; musT = .3; const z = G && phase === "play" ? G.L.z : 0, n = TUNES[z][musI % 16]; if (n) tone(n / 2, .5, "sine", .022); if (musI % 8 === 0) tone([131, 147, 110, 131][z] * (musI % 16 ? 1.335 : 1), 1.4, "triangle", .022); musI++; }
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find(v => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let bubble = null;
  function say(t) { bubble = { t, time: 0 }; if (!canSpeak || muted || !trVoice || fast) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.15; speechSynthesis.speak(u); } catch (e) {} }
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  const Z = [
    { n: "Bahçe", sky: ["#7CC8F4", "#DDF4FF"], soil: ["#A86C3E", "#7C4A2A", "#4E2E1C"], back: "#3A2216", back2: "#4A2E1E", rim: "#4A2A16", top: "#6CC24A", top2: "#4E9A34", hill: "#A4DC86", rock: ["#A8A49C", "#7C7870", "#C8C4BA"], dirt: "#8A5A34", pet: "rabbit", food: "carrot", petS: "Tavşan acıkmış! Ona bir havuç bul.", petOk: "Tavşan havuca bayıldı!" },
    { n: "Kumsal", sky: ["#58C4E8", "#FFF2CE"], soil: ["#F2D294", "#DCAE6A", "#A87A46"], back: "#7E5832", back2: "#8E683E", rim: "#A87C44", top: "#FBE8B8", top2: "#E8CC8C", hill: "#4AB4DC", rock: ["#C89A7A", "#9A6E54", "#E4BE9E"], dirt: "#E8C484", pet: "crab", food: "star", petS: "Yengeç denizyıldızını kaybetmiş! Onu bul.", petOk: "Yengeç denizyıldızına kavuştu!" },
    { n: "Kristal Mağara", sky: ["#2E2A6A", "#8A62B8"], soil: ["#7A5A9C", "#543A7C", "#34245A"], back: "#1E163C", back2: "#2A2050", rim: "#2A1C4C", top: "#3CB494", top2: "#288A74", hill: "#5A4A94", rock: ["#8A86B4", "#5E5A8C", "#B0ACD8"], dirt: "#7A5A9C", pet: "bat", food: "berry", petS: "Yarasa acıkmış! Ona bir çilek bul.", petOk: "Yarasa çileği çok sevdi!", dark: 1 },
    { n: "Kar Diyarı", sky: ["#8AB8E8", "#F0F8FF"], soil: ["#E2F0FB", "#AACAE6", "#6E92BE"], back: "#3C5C88", back2: "#4A6C98", rim: "#7EA2CA", top: "#FFFFFF", top2: "#D4E8F8", hill: "#CCE0F4", rock: ["#8C9CB8", "#66768F", "#B4C2DA"], dirt: "#D4E8F8", pet: "penguin", food: "fish", petS: "Penguen acıkmış! Ona bir balık bul.", petOk: "Penguen balığı yuttu!" }
  ];
  const LV = [
    { z: 0, w: 1400, h: 980, b: ["nest", "nest"], g: 8, r: 8 },
    { z: 0, w: 1600, h: 1080, b: ["nest", "pet"], g: 10, r: 11 },
    { z: 0, w: 1700, h: 1180, b: ["nest", "bud", "pet"], g: 11, r: 13 },
    { z: 1, w: 1700, h: 1080, b: ["nest", "pet", "nest"], g: 11, r: 14 },
    { z: 1, w: 1800, h: 1200, b: ["bud", "nest", "pet"], g: 12, r: 15 },
    { z: 1, w: 1900, h: 1300, b: ["pet", "bud", "nest", "nest"], g: 13, r: 17 },
    { z: 2, w: 1600, h: 1080, b: ["nest", "pet"], g: 11, r: 12, m: 7 },
    { z: 2, w: 1800, h: 1200, b: ["nest", "bud", "nest"], g: 12, r: 15, m: 9 },
    { z: 2, w: 1900, h: 1300, b: ["pet", "nest", "bud", "nest"], g: 14, r: 17, m: 11 },
    { z: 3, w: 1700, h: 1100, b: ["ice", "nest", "ice"], g: 12, r: 14 },
    { z: 3, w: 1800, h: 1240, b: ["ice", "pet", "nest"], g: 13, r: 16 },
    { z: 3, w: 2000, h: 1360, b: ["ice", "bud", "pet", "ice"], g: 15, r: 19 }
  ];
  const TRE = ["Eski çizme", "Altın kaşık", "Cep saati", "Dev deniz kabuğu", "Şişedeki mektup", "Korsan parası", "Kristal küre", "Dinozor yumurtası", "Sihirli lamba", "Kar küresi", "Mamut dişi", "Altın kazma"];
  const SIB = [{ n: "Pıtır", c: "#E8483A" }, { n: "Boncuk", c: "#3A8AE8" }, { n: "Minnak", c: "#F4B82A" }, { n: "Tombik", c: "#3DAE5A" }];
  const HATS = [{ id: "helmet", n: "Madenci kaskı", p: 0 }, { id: "straw", n: "Hasır şapka", p: 6 }, { id: "beanie", n: "Yün bere", p: 8 }, { id: "pirate", n: "Korsan şapkası", p: 10 }, { id: "wizard", n: "Sihirbaz külahı", p: 12 }, { id: "crown", n: "Altın taç", p: 16 }];
  const FURN = [
    { id: "rug", n: "Halı", p: 3, x: 480, y: 506, w: 300, h: 34, s: "Yumuşacık halı!" }, { id: "lamp", n: "Lamba", p: 4, x: 480, y: 140, w: 90, h: 90, s: "Işık!" },
    { id: "bed", n: "Yatak", p: 6, x: 116, y: 440, w: 170, h: 90, s: "Uyku zamanı. Hoor, pişş!" }, { id: "stove", n: "Soba", p: 8, x: 262, y: 425, w: 80, h: 120, s: "Soba ısıttı, sıcacık oldu!" },
    { id: "drum", n: "Davul", p: 8, x: 842, y: 290, w: 110, h: 80, s: "Güm güm, davul çalıyor!" }, { id: "swing", n: "Salıncak", p: 10, x: 706, y: 320, w: 76, h: 230, s: "Sallan bakalım!" },
    { id: "books", n: "Kitaplık", p: 10, x: 372, y: 425, w: 90, h: 120, s: "Hangi masalı okuyalım?" }, { id: "aqua", n: "Akvaryum", p: 12, x: 118, y: 285, w: 130, h: 90, s: "Balıklar yüzüyor!" },
    { id: "bath", n: "Küvet", p: 14, x: 846, y: 445, w: 150, h: 80, s: "Köpük köpük banyo!" }, { id: "piano", n: "Piyano", p: 16, x: 590, y: 430, w: 130, h: 110, s: "" }, { id: "disco", n: "Dans topu", p: 20, x: 190, y: 165, w: 76, h: 90, s: "Dans zamanı!" }
  ];
  let S = { lv: {}, gems: 0, furn: {}, hat: "helmet", hats: { helmet: 1 }, tre: {} };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  const open = i => i === 0 || !!S.lv[i - 1];

  // ---------- durum ----------
  let phase = "map", G = null, clock = 0, parts = [], ptr = null, keys = {}, fin = null, home = null, flashMap = -1;
  const rndF = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
  function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const CE = 10, GY = 240, MR = 20, DR = 28;

  // ---------- bölüm kurma ----------
  function build(i) {
    const L = LV[i], z = Z[L.z], R = rng(7001 + i * 97), C = Math.ceil(L.w / CE), Ro = Math.ceil(L.h / CE), occ = [], main = [];
    const g = { i, L, z, R, C, Ro, solid: new Uint8Array(C * Ro), water: new Uint8Array(C * Ro), dens: new Float32Array(C * Ro), rocks: [], gems: [], babies: [], shrooms: [], worms: [], keyIt: null, chest: null, food: null, pets: [], lake: null, got: 0, carry: {}, home: 0, done: 0, t: 0, idle: 0, hintT: 0, wet: 0, trail: [], told: {}, camX: 0, camY: 0, wT: 0, digT: 0, props: [], tre: false, flow: 0 };
    for (let r = 0; r < Ro; r++) for (let c = 0; c < C; c++) g.solid[r * C + c] = r * CE >= GY ? 1 : 0;
    const spot = (r, x0, x1, y0, y1, far, gap) => {
      let best = null, bs = -1; gap = gap || 40;
      for (let pass = 0; pass < 3 && !best; pass++) for (let n = 0; n < 160; n++) {
        const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); let m = 1e9; for (const o of occ) m = Math.min(m, hyp(x - o.x, y - o.y) - o.r - r); if (m < gap - pass * 14) continue;
        let s = 1; if (far) { s = 1e9; for (const o of main) s = Math.min(s, hyp(x - o.x, y - o.y)); } if (s > bs) { bs = s; best = { x, y, r }; } if (!far) break;
      }
      return best;
    };
    const add = (p, big) => { occ.push(p); if (big) main.push(p); return p; };
    g.door = add({ x: L.w / 2 + (R() - .5) * 300, y: GY + 92, r: 66 }, true); g.m = { x: g.door.x + 10, y: g.door.y + 16, vx: 0, vy: 0, f: 1, a: 0, dig: 0, w: 0 };
    const X0 = 100, X1 = L.w - 100, Y1 = L.h - 90;
    if (L.b.includes("bud")) { // göl yukarıda, tomurcuk aşağıda
      const s = g.door.x > L.w / 2 ? -1 : 1, lx = g.door.x + s * (330 + R() * 100); g.lake = { x: clamp(lx, 190, L.w - 190), y: GY + 190, rx: 120, ry: 52 };
      for (const d of [-70, 0, 70]) occ.push({ x: g.lake.x + d, y: g.lake.y, r: 62 }); main.push({ x: g.lake.x, y: g.lake.y });
      const bx = clamp(g.lake.x + (R() < .5 ? -1 : 1) * (90 + R() * 90), 130, L.w - 130); g.bud = add({ x: bx, y: g.lake.y + 330 + R() * 80, r: 62 }, true);
    }
    L.b.forEach((k, n) => {
      const p = k === "bud" ? g.bud : add(spot(58, X0, X1, GY + 230, Y1, true), true), b = { k, n, x: p.x, y: p.y + (k === "ice" ? 0 : 24), hx: p.x, hy: p.y, st: "wait", t: R() * 6, f: 1 }; g.babies.push(b);
      if (k === "ice") { b.hp = 5; g.rocks.push({ x: p.x, y: p.y, r: 44, ice: b }); }
      if (k === "pet") { g.pets.push({ x: p.x - 4, y: p.y + 30, b, fed: 0 }); g.food = add(Object.assign(spot(26, X0, X1, GY + 170, Y1, true), { on: 1 }), true); }
    });
    if (i === 0) g.chest = Object.assign(add(spot(50, X0, X1, GY + 250, Y1, true), true), { open: 0, t: 0, free: 1 });
    else { g.chest = Object.assign(add(spot(50, X0, X1, GY + 250, Y1, true), true), { open: 0, t: 0 }); g.keyIt = Object.assign(add(spot(26, X0, X1, GY + 170, Y1, true), true), { on: 1 }); }
    for (let n = 0; n < L.r; n++) { const r = 28 + R() * 34, p = spot(r, r + 66, L.w - r - 66, GY + 70 + r, L.h - r - 56, false, 66); if (p) { let free = occ.every(o => hyp(o.x - p.x, o.y - p.y) - o.r - r > 48); if (free) { g.rocks.push({ x: p.x, y: p.y, r, sd: R() * 99 }); occ.push(p); } } }
    for (let n = 0; n < (L.m || 0); n++) { const p = spot(24, 70, L.w - 70, GY + 120, L.h - 60, true, 26); if (p) { g.shrooms.push({ x: p.x, y: p.y, on: 0, c: ["#4AF0D8", "#F07AE8", "#8AF06A"][n % 3] }); occ.push(p); main.push(p); } }
    for (let n = 0; n < L.g; n++) { const p = spot(16, 60, L.w - 60, GY + 80, L.h - 50, false, 22); if (p) { g.gems.push({ x: p.x, y: p.y, c: n % 4, on: 1, t: R() * 6 }); occ.push(p); } }
    for (let n = 0; n < 4; n++) { const p = spot(24, 80, L.w - 80, GY + 90, L.h - 60, false, 18); if (p) { g.worms.push({ x: p.x, y: p.y, t: R() * 6, hi: 0, on: 1 }); occ.push(p); } }
    g.nGem = g.gems.length;
    for (const k of g.rocks) if (!k.ice) mark(g, k.x, k.y, k.r - 2, 2);
    for (let n = 0; n < 16; n++) g.props.push({ x: 40 + R() * (L.w - 80), k: R(), s: .8 + R() * .5 }); g.props.sort((a, b) => a.s - b.s);
    paintSoil(g);
    const hole = (x, y, r) => { carve(g, x, y, x, y, r); mark(g, x, y, r - 4, 0); };
    hole(g.door.x, g.door.y, 62); hole(g.chest.x, g.chest.y, 50); for (const b of g.babies) hole(b.hx, b.hy, b.k === "ice" ? 60 : 56);
    if (g.lake) { const k = g.lake; for (let d = -70; d <= 70; d += 10) hole(k.x + d, k.y, k.ry); for (let r = 0; r < Ro; r++) for (let c = 0; c < C; c++) if (!g.solid[r * C + c] && hyp((c * CE + 5 - k.x) / 125, (r * CE + 5 - k.y) / 54) < 1 && r * CE > k.y - 34) g.water[r * C + c] = 1; }
    g.wc = document.createElement("canvas"); g.wc.width = C; g.wc.height = Ro; g.wx = g.wc.getContext("2d"); g.wi = g.wx.createImageData(C, Ro);
    return g;
  }
  function mark(g, x, y, r, v) {
    const c0 = Math.max(0, Math.floor((x - r) / CE)), c1 = Math.min(g.C - 1, Math.floor((x + r) / CE)), r0 = Math.max(0, Math.floor((y - r) / CE)), r1 = Math.min(g.Ro - 1, Math.floor((y + r) / CE)); let n = 0;
    for (let a = r0; a <= r1; a++) for (let b = c0; b <= c1; b++) { const k = a * g.C + b; if (hyp(b * CE + 5 - x, a * CE + 5 - y) > r) continue; if (v === 0) { if (g.solid[k] === 1) { g.solid[k] = 0; n++; } } else g.solid[k] = v; }
    return n;
  }
  function carve(g, x0, y0, x1, y1, r) {
    const c = g.sx; c.lineCap = "round"; const ln = () => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + .01, y1); c.stroke(); };
    c.globalCompositeOperation = "source-atop"; c.globalAlpha = .4; c.strokeStyle = g.z.rim; c.lineWidth = r * 2 + 12; ln(); c.globalAlpha = 1;
    c.globalCompositeOperation = "destination-out"; c.strokeStyle = "#000"; c.lineWidth = r * 2; ln(); c.globalCompositeOperation = "source-over";
  }
  function paintSoil(g) {
    const { L, z } = g, s = document.createElement("canvas"); s.width = L.w; s.height = L.h; const c = g.sx = s.getContext("2d"), R = rng(g.i + 55); g.sc = s;
    const gr = c.createLinearGradient(0, GY, 0, L.h); gr.addColorStop(0, z.soil[0]); gr.addColorStop(.5, z.soil[1]); gr.addColorStop(1, z.soil[2]);
    const surf = x => GY + Math.sin(x * .011 + g.i) * 5 + Math.sin(x * .031) * 2; c.fillStyle = gr; c.beginPath(); c.moveTo(0, L.h); for (let x = 0; x <= L.w; x += 10) c.lineTo(x, surf(x)); c.lineTo(L.w, L.h); c.fill();
    c.globalCompositeOperation = "source-atop";
    for (let b = 0; b < 9; b++) { const y = GY + 70 + b * (L.h - GY) / 9, p = R() * 9, th = 10 + R() * 26; c.fillStyle = b % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.07)"; c.beginPath(); for (let x = 0; x <= L.w; x += 14) c.lineTo(x, y + Math.sin(x * .006 + p) * 22 + Math.sin(x * .02 + p) * 5); for (let x = L.w; x >= 0; x -= 14) c.lineTo(x, y + th + Math.sin(x * .006 + p + .3) * 24); c.fill(); }
    for (let n = 0; n < L.w * L.h / 900; n++) { const x = R() * L.w, y = GY + R() * (L.h - GY), r = .8 + R() * 2.6; c.fillStyle = R() < .5 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(x, y, r * 1.3, r, R() * 3, 0, TAU); c.fill(); }
    for (let n = 0; n < L.w * L.h / 26000; n++) { // gömülü süsler
      const x = R() * L.w, y = GY + 50 + R() * (L.h - GY - 60), k = R(); c.save(); c.translate(x, y); c.rotate(R() * TAU); c.globalAlpha = .5;
      if (L.z === 2 || (L.z === 3 && k < .5)) { c.fillStyle = L.z === 2 ? ["#B88AE8", "#6AB8F0", "#F08AD0"][Math.floor(k * 3)] : "#fff"; for (let q = -1; q < 2; q++) { c.save(); c.rotate(q * .5); c.beginPath(); c.moveTo(-4, 4); c.lineTo(-4, -10); c.lineTo(0, -17 + Math.abs(q) * 5); c.lineTo(4, -10); c.lineTo(4, 4); c.fill(); c.restore(); } }
      else if (L.z === 1 && k < .6) { c.fillStyle = k < .3 ? "#F8B8A8" : "#FFF4E0"; c.beginPath(); c.arc(0, 0, 10, PI, 0); c.lineTo(0, 9); c.fill(); c.strokeStyle = "rgba(150,90,60,.5)"; c.lineWidth = 1.2; for (let q = -2; q < 3; q++) { c.beginPath(); c.moveTo(0, 8); c.lineTo(q * 4, -8 + Math.abs(q)); c.stroke(); } }
      else if (k < .25) { c.strokeStyle = "#F2E6CC"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke(); c.fillStyle = "#F2E6CC"; for (const q of [[-11, -3], [-11, 3], [11, -3], [11, 3]]) { c.beginPath(); c.arc(q[0], q[1], 3.6, 0, TAU); c.fill(); } }
      else { c.fillStyle = z.rock[0]; c.beginPath(); c.ellipse(0, 0, 6 + k * 8, 5 + k * 4, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.ellipse(-2, -2, 3, 2, 0, 0, TAU); c.fill(); }
      c.restore();
    }
    if (L.z === 0 || L.z === 2) for (let n = 0; n < L.w / 90; n++) { let x = R() * L.w, y = GY; c.strokeStyle = L.z ? "rgba(140,220,200,.35)" : "rgba(236,206,160,.5)"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); const ln = 3 + R() * 4; for (let q = 0; q < ln; q++) { x += (R() - .5) * 26; y += 14; c.lineTo(x, y); } c.stroke(); }
    c.globalCompositeOperation = "source-over";
    c.fillStyle = z.top2; c.beginPath(); for (let x = 0; x <= L.w; x += 10) c.lineTo(x, surf(x) - 9); for (let x = L.w; x >= 0; x -= 12) c.lineTo(x, surf(x) + 14 + (x / 12 % 2 ? 8 : 0)); c.fill();
    c.fillStyle = z.top; c.beginPath(); for (let x = 0; x <= L.w; x += 10) c.lineTo(x, surf(x) - 10); for (let x = L.w; x >= 0; x -= 12) c.lineTo(x, surf(x) + 6 + (x / 12 % 2 ? 6 : 0)); c.fill();
    if (L.z === 0 || L.z === 2) { c.strokeStyle = z.top; c.lineWidth = 3; for (let x = 4; x < L.w; x += 9) { c.beginPath(); c.moveTo(x, surf(x) - 6); c.lineTo(x + (R() - .5) * 8, surf(x) - 15 - R() * 7); c.stroke(); } }
    g.surf = surf; const p = document.createElement("canvas"); p.width = p.height = 240; const q = p.getContext("2d"); q.fillStyle = z.back; q.fillRect(0, 0, 240, 240); q.fillStyle = z.back2; for (let n = 0; n < 46; n++) { q.beginPath(); q.ellipse(12 + R() * 216, 12 + R() * 216, 3 + R() * 8, 2 + R() * 5, 0, 0, TAU); q.fill(); } g.pat = p;
  }

  // ---------- oyun ----------
  function start(i) {
    G = build(i); parts = []; ptr = null; fin = null; phase = "play"; cam(1);
    const n = G.babies.length, w = ["", "Bir", "İki", "Üç", "Dört"][n];
    say(i === 0 ? "Kardeşlerim saklandı! Parmağını basılı tut, toprağı kazıp onları bulalım!" : i === 6 ? "Burası karanlık! Mantarlara dokun, ışık saçsınlar." : i === 9 ? "Kardeşlerim buzun içinde kalmış! Buzu iterek kır." : w + " kardeşim saklandı. Haydi bulalım!");
  }
  function cam(k) { const m = G.m, tx = clamp(m.x + m.vx * .25 - W / 2, 0, G.L.w - W), ty = clamp(m.y + m.vy * .25 - H / 2, 0, G.L.h - H); G.camX += (tx - G.camX) * k; G.camY += (ty - G.camY) * k; }
  function once(k, t) { if (G.told[k]) return false; G.told[k] = 1; say(t); return true; }
  function dirt(x, y, n, c) { if (fast) return; for (let k = 0; k < n; k++) parts.push({ x, y, vx: rndF(-110, 110), vy: rndF(-150, 20), g: 420, t: 0, l: rndF(.3, .6), r: rndF(2, 5), c }); if (parts.length > 260) parts.splice(0, parts.length - 260); }
  function spark(x, y, n, c) { if (fast) return; for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = rndF(40, 190); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, t: 0, l: rndF(.5, 1), r: rndF(2, 5), c: c || ["#FFE27A", "#fff", "#FF9AC8", "#8AE8FF"][k % 4], st: 1 }); } }
  const ready = b => b.k === "nest" || (b.k === "bud" && G.grow >= 1) || (b.k === "ice" && b.hp <= 0) || (b.k === "pet" && G.pets.find(p => p.b === b).fed);
  function goal() { // sıradaki en yakın hedef (kulak düğmesi ve robot için)
    const m = G.m, c = [], o = G.babies.filter(b => b.st === "wait");
    for (const b of o) { if (ready(b) || b.k === "ice") c.push(b.k === "ice" ? { x: b.hx, y: b.hy } : b); else if (b.k === "pet") c.push(G.carry.food || !G.food.on ? { x: b.hx, y: b.hy } : G.food); else if (b.k === "bud") c.push(G.wet > 0 || G.grow > .05 ? { x: b.hx, y: b.hy + 8 } : G.lake); }
    if (!o.length && G.home < G.babies.length) return G.door;
    if (!c.length) { if (!G.tre) c.push(G.carry.key || G.chest.free ? G.chest : G.keyIt); for (const q of G.gems) if (q.on) c.push(q); for (const q of G.worms) if (q.on && !c.length) c.push(q); }
    let t = null, d = 1e9; for (const q of c) { const e = hyp(q.x - m.x, q.y - m.y); if (e < d) { d = e; t = q; } } return t;
  }
  function freeBaby(b) { b.st = "follow"; b.ord = G.babies.filter(q => q.st === "follow").length; sfx.baby(); spark(b.x, b.y, 18); const left = G.babies.filter(q => q.st === "wait").length; say(SIB[b.n].n + " bulundu! " + (left ? "Kaldı " + ["", "bir", "iki", "üç"][left] + "." : "Haydi hepimiz eve!")); }
  function playStep(dt) {
    const g = G, m = g.m, L = g.L; g.t += dt; g.hintT = Math.max(0, g.hintT - dt); let dx = 0, dy = 0;
    if (ptr) { dx = ptr.x + g.camX - m.x; dy = ptr.y + g.camY - m.y; } const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0); if (kx || ky) { dx = kx * 99; dy = ky * 99; }
    if (g.bot) { dx = g.bot.x - m.x; dy = g.bot.y - m.y; }
    const d = hyp(dx, dy), go = d > 12; if (go) { dx /= d; dy /= d; g.idle = 0; } else g.idle += dt;
    const at = (x, y) => { const c = Math.floor(x / CE), r = Math.floor(y / CE); return c < 0 || r < 0 || c >= g.C || r >= g.Ro ? -1 : r * g.C + c; };
    const fr = at(m.x + dx * 26, m.y + dy * 26), inS = go && fr >= 0 && g.solid[fr] === 1, me = at(m.x, m.y), swim = me >= 0 && g.water[me]; if (swim) { if (!g.swim) { sfx.splash(); spark(m.x, m.y - 10, 8, "#A8E4FF"); } g.wet = 14; } else g.wet = Math.max(0, g.wet - dt); g.swim = swim;
    const sp = go ? (swim ? 165 : inS ? 175 : 245) : 0, ac2 = 1 - Math.exp(-dt * 10); m.vx += (dx * sp - m.vx) * ac2; m.vy += (dy * sp - m.vy) * ac2; const ox = m.x, oy = m.y;
    m.x += m.vx * dt; m.y += m.vy * dt;
    for (const k of g.rocks) { // kaya: kenarından kay
      const ex = m.x - k.x, ey = m.y - k.y, q = hyp(ex, ey) || 1, lim = k.r + MR; if (q >= lim) continue; const nx = ex / q, ny = ey / q; m.x = k.x + nx * lim; m.y = k.y + ny * lim;
      if (k.ice && go && k.ice.hp > 0) { k.hit = (k.hit || 0) + dt; if (k.hit > .32) { k.hit = 0; k.ice.hp--; k.shake = .2; sfx.crack(); dirt(m.x - nx * 18, m.y - ny * 18, 8, "#D8F2FF"); if (k.ice.hp <= 0) { k.dead = 1; spark(k.x, k.y, 24, "#CFF0FF"); } } continue; }
      if (go) { const dot = -ny * dx + nx * dy; if (k.side === undefined || g.t - (k.lt || 0) > .5) k.side = dot >= 0 ? 1 : -1; k.lt = g.t; m.x += -ny * k.side * sp * .75 * dt; m.y += nx * k.side * sp * .75 * dt; }
    }
    if (g.rocks.some(k => k.dead)) g.rocks = g.rocks.filter(k => !k.dead);
    m.x = clamp(m.x, 26, L.w - 26); m.y = clamp(m.y, g.surf(m.x) - 14, L.h - 28);
    const mv = hyp(m.x - ox, m.y - oy); m.w += mv * .09; if (Math.abs(dx) > .25 && go) m.f = dx > 0 ? 1 : -1; const ta = go ? clamp(Math.atan2(dy, Math.abs(dx)), -1.15, 1.15) : 0; m.a += (ta - m.a) * (1 - Math.exp(-dt * 9)); m.dig += ((inS ? 1 : 0) - m.dig) * .2;
    if (mv > .2) { const n = mark(g, m.x, m.y, DR - 1, 0); if (n) { carve(g, ox, oy, m.x, m.y, DR); g.digT -= dt; if (g.digT <= 0) { g.digT = .1; sfx.dig(); dirt(m.x + dx * 24, m.y + dy * 24, 5, g.z.dirt); } } const l = g.trail[0]; if (!l || hyp(l.x - m.x, l.y - m.y) > 4) { g.trail.unshift({ x: m.x, y: m.y }); if (g.trail.length > 70) g.trail.pop(); } }
    const near = (o, r) => hyp(o.x - m.x, o.y - m.y) < r;
    for (const q of g.gems) if (q.on && near(q, 40)) { q.on = 0; g.got++; sfx.gem(); spark(q.x, q.y, 10, GEMC[q.c][0]); S.gems++; persist(); once("gem", "Mücevher! Bunlarla yuvamızı süsleriz."); }
    for (const q of g.shrooms) if (!q.on && near(q, 62)) { q.on = .01; sfx.light(); spark(q.x, q.y - 10, 12, q.c); } else if (q.on && q.on < 1) q.on = Math.min(1, q.on + dt * 2);
    for (const q of g.worms) { q.hi = Math.max(0, q.hi - dt); if (near(q, 44) && q.hi <= 0) { q.hi = 2.5; sfx.giggle(); if (q.on) { q.on = 0; S.gems++; persist(); spark(q.x, q.y, 12); once("worm", "Solucan gıdıklandı, sana bir mücevher verdi!"); } } }
    if (g.keyIt && g.keyIt.on && near(g.keyIt, 44)) { g.keyIt.on = 0; g.carry.key = 1; sfx.key(); spark(g.keyIt.x, g.keyIt.y, 14, "#FFE27A"); say("Anahtarı buldun! Şimdi sandığı bulalım."); }
    if (!g.chest.open && near(g.chest, 62)) { if (g.carry.key || g.chest.free) { g.chest.open = 1; g.carry.key = 0; g.tre = true; S.tre[g.i] = 1; persist(); sfx.chest(); spark(g.chest.x, g.chest.y - 10, 30); say("Hazine! " + TRE[g.i] + "! Yuvadaki rafa koyduk."); } else once("chest", "Sandık kilitli! Bir yerde altın anahtar olmalı."); }
    if (g.chest.open) g.chest.t += dt;
    if (g.food && g.food.on && near(g.food, 46)) { g.food.on = 0; g.carry.food = 1; sfx.key(); spark(g.food.x, g.food.y, 12); say({ carrot: "Havuç! Bunu tavşana götürelim.", star: "Denizyıldızı! Yengece götürelim.", berry: "Çilek! Yarasaya götürelim.", fish: "Balık! Penguene götürelim." }[g.z.food]); }
    for (const p of g.pets) { if (p.fed) p.fed += dt; else if (near(p, 74)) { if (g.carry.food) { p.fed = .01; g.carry.food = 0; sfx.giggle(); spark(p.x, p.y - 20, 20, "#FF9AB8"); say(g.z.petOk); } else once("pet", g.z.petS); } }
    if (g.bud) {
      if (g.grow === undefined) g.grow = 0;
      if (g.grow < 1) { let n = 0; const c0 = Math.floor(g.bud.x / CE), r0 = Math.floor((g.bud.y + 20) / CE); for (let r = r0 - 4; r < r0 + 4; r++) for (let c = c0 - 5; c <= c0 + 5; c++) if (g.water[r * g.C + c]) n++; const wetM = g.wet > 0 && near(g.bud, 70); if (n >= 9 || wetM) { g.grow += dt * .55; if (!g.gs) { g.gs = 1; sfx.grow(); } if (g.grow >= 1) { g.grow = 1; sfx.baby(); spark(g.bud.x, g.bud.y, 30, "#FF9AD0"); say("Su geldi, tomurcuk açıldı!"); } } else if (near(g.bud, 130)) once("bud", "Tomurcuk susamış! Yukarıdaki gölden buraya tünel kaz, su aksın."); }
      if (near(g.lake, 150)) once("lake", g.grow < 1 ? "Yer altı gölü! Tomurcuğa doğru kaz, su aksın." : "Yer altı gölü!");
    }
    for (const b of g.babies) {
      b.t += dt; if (b.st === "wait") { if (ready(b) && hyp(b.x - m.x, b.y - m.y) < 62) freeBaby(b); else if (b.k === "ice" && hyp(b.x - m.x, b.y - m.y) < 110) once("ice", "Kardeşim buzun içinde! Buza doğru it, kıralım."); }
      else if (b.st === "follow") { const p = g.trail[Math.min(g.trail.length - 1, b.ord * 12)] || m, k = 1 - Math.exp(-dt * 12); if (Math.abs(p.x - b.x) > 2) b.f = p.x > b.x ? 1 : -1; b.x += (p.x - b.x) * k; b.y += (p.y + 5 - b.y) * k; if (hyp(m.x - g.door.x, m.y - g.door.y) < 74) { b.st = "enter"; b.e = -b.ord * .22; } }
      else if (b.st === "enter") { b.e += dt; if (b.e > 0) { b.x += (g.door.x - b.x) * .12; b.y += (g.door.y + 22 - b.y) * .12; } if (b.e > .6) { b.st = "home"; g.home++; sfx.door(); spark(g.door.x, g.door.y, 12); if (g.home === g.babies.length) { g.done = .01; sfx.win(); const all = g.tre && g.got === g.nGem; say(all ? "Hepsini buldun! Harikasın!" : "Herkes evde! Mücevher aramaya devam et ya da yeşil düğmeye dokun."); } } }
    }
    if (g.done) { g.done += dt; if (g.done > 2.6 && g.tre && g.got === g.nGem) finish(); }
    if (g.idle > 14 && g.hintT <= 0 && !g.done) { g.idle = 0; listen(); }
    g.wT += dt; let k = 0; while (g.wT > 1 / 40 && k++ < 3) { g.wT -= 1 / 40; waterStep(g); }
    cam(1 - Math.exp(-dt * 4.5));
  }
  function waterStep(g) {
    const { C, Ro, solid: s, water: w } = g; if (!g.lake) return; let n = 0; const lr = Math.random() < .5;
    for (let r = Ro - 2; r > 0; r--) for (let q = 1; q < C - 1; q++) {
      const c = lr ? q : C - 1 - q, i = r * C + c; if (!w[i]) continue; n++; const d = i + C, a = Math.random() < .5 ? 1 : -1;
      if (!s[d] && !w[d]) { w[i] = 0; w[d] = 1; } else if (!s[d + a] && !w[d + a] && !s[i + a]) { w[i] = 0; w[d + a] = 1; } else if (!s[d - a] && !w[d - a] && !s[i - a]) { w[i] = 0; w[d - a] = 1; }
      else if (w[i - C] || Math.random() < .5) { if (!s[i + a] && !w[i + a]) { w[i] = 0; w[i + a] = 1; } else if (!s[i - a] && !w[i - a]) { w[i] = 0; w[i - a] = 1; } }
    }
    g.nW = n; if (!g.nW0) g.nW0 = n;
    if (n < 1500 && (g.grow || 0) < 1 || n < g.nW0) { const k = g.lake, r = Math.floor((k.y - 30) / CE), c0 = Math.floor(k.x / CE); for (let q = 0; q < 5; q++) { const i = r * C + c0 - 3 + Math.floor(Math.random() * 7); if (!s[i] && !w[i]) w[i] = 1; } }
  }
  function listen() { const t = goal(); if (!t) return; G.hintT = 4; G.hint = t; sfx.listen(); }
  function finish() {
    if (phase !== "play") return; const st = [1, G.tre ? 1 : 0, G.got === G.nGem ? 1 : 0], o = S.lv[G.i] || [0, 0, 0]; const first = !S.lv[G.i]; S.lv[G.i] = o.map((v, k) => v || st[k] ? 1 : 0); persist(); fin = { st, t: 0, n: 0 }; phase = "fin"; ptr = null; flashMap = first && G.i < 11 ? G.i + 1 : -1;
    say(G.i === 11 && first ? "Bütün diyarları gezdin! Sen en büyük kâşifsin!" : "Aferin! Çok güzel kazdın!");
  }

  // ---------- yuva ----------
  function enterHome() { phase = "home"; ptr = null; parts = []; home = { an: {}, pn: 0, lampOff: 0, party: 0, k: SIB.map((s, i) => ({ i, x: 160 + i * 190, tx: 160 + i * 190, w: 0, f: 1, j: 0, wait: i })), me: { x: 650, tx: 650, w: 0, f: 1, j: 0 } }; say(S.gems >= 3 && !Object.keys(S.furn).length ? "Yuvamıza hoş geldin! Mücevherlerle eşya alalım. Parlayanlara dokun!" : "Yuvamıza hoş geldin!"); }
  const PIANO = [523, 523, 784, 784, 880, 880, 784, 698, 698, 659, 659, 587, 587, 523];
  function homeTap(x, y) {
    if (inR(x, y, BACKB)) { sfx.tap(); phase = "map"; return; }
    for (let i = 0; i < HATS.length; i++) if (hyp(x - hatX(i), y - 562) < 34) { const h = HATS[i]; if (S.hats[h.id]) { S.hat = h.id; sfx.tap(); say(h.n + "!"); home.me.j = .5; } else if (S.gems >= h.p) { S.gems -= h.p; S.hats[h.id] = 1; S.hat = h.id; sfx.buy(); spark(hatX(i), 550, 20); say("Yeni şapka: " + h.n + "!"); home.me.j = .5; } else { sfx.no(); say("Bunun için " + h.p + " mücevher gerek."); } persist(); return; }
    for (let i = 0; i < 12; i++) { const p = treP(i); if (hyp(x - p[0], y - p[1]) < 24) { if (S.tre[i]) { sfx.gem(); say(TRE[i] + "!"); } else { sfx.no(); say("Bu hazineyi daha bulmadık."); } return; } }
    for (const k of home.k) if (hyp(x - k.x, y - 478) < 30) { k.j = .5; sfx.giggle(); say("Ben " + SIB[k.i].n + "!"); return; }
    for (const f of FURN.slice().reverse()) if (Math.abs(x - f.x) < f.w / 2 + 6 && Math.abs(y - f.y) < f.h / 2 + 8) {
      if (!S.furn[f.id]) { if (S.gems >= f.p) { S.gems -= f.p; S.furn[f.id] = 1; persist(); home.an[f.id] = 1.5; sfx.buy(); spark(f.x, f.y, 34); for (const k of home.k) k.j = .5; say("Yeni eşya: " + f.n + "!"); } else { sfx.no(); say(f.n + " için " + f.p + " mücevher gerek. Biraz daha kazalım!"); } return; }
      home.an[f.id] = 1.8; if (f.s) say(f.s);
      if (f.id === "piano") { tone(PIANO[home.pn++ % PIANO.length], .6, "triangle", .12); spark(f.x + rndF(-40, 40), f.y - 50, 4); } else if (f.id === "drum") { tone(120, .25, "sine", .2, 0, 60); noise(.1, .12, 300, 1); } else if (f.id === "lamp") { home.lampOff ^= 1; sfx.tap(); } else if (f.id === "disco") { home.party = home.party ? 0 : 8; sfx.win(); } else if (f.id === "bath" || f.id === "aqua") sfx.splash(); else sfx.giggle();
      return;
    }
    home.me.tx = clamp(x, 50, 910); sfx.tap();
  }
  function homeStep(dt) {
    for (const k in home.an) home.an[k] = Math.max(0, home.an[k] - dt); home.party = Math.max(0, home.party - dt);
    for (const k of [...home.k, home.me]) { k.j = Math.max(0, k.j - dt); if (home.party && k.j <= 0) k.j = .5; const d = k.tx - k.x; if (Math.abs(d) > 4) { const v = Math.sign(d) * (k === home.me ? 170 : 60); k.x += v * dt; k.w += Math.abs(v) * dt * .1; k.f = Math.sign(d); } else if (k !== home.me && (k.wait -= dt) < 0) { k.wait = rndF(1.5, 5); k.tx = rndF(60, 900); } }
  }

  // ---------- girdi ----------
  const EARB = { x: 872, y: 12, w: 76, h: 64 }, OKB = { x: 380, y: 506, w: 200, h: 76 }, BACKB = { x: 14, y: 12, w: 86, h: 62 }, HOMEB = { x: 20, y: 468, w: 190, h: 118 }, FB = [{ x: 260, y: 462, w: 200, h: 72 }, { x: 500, y: 462, w: 200, h: 72 }];
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h, hatX = i => 290 + i * 76, treP = i => [345 + i % 6 * 54, 232 + Math.floor(i / 6) * 58];
  const node = i => { const z = Math.floor(i / 3), k = i % 3; return [z * 240 + [66, 168, 92][k] + (z === 0 ? 10 : 0), [250, 336, 424][z % 2 ? 2 - k : k]]; };
  const toC = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e); try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (phase === "map") { if (inR(x, y, HOMEB)) { sfx.tap(); enterHome(); return; } for (let i = 0; i < 12; i++) { const p = node(i); if (hyp(x - p[0], y - p[1]) < 42) { if (open(i)) { sfx.tap(); start(i); } else { sfx.no(); say("Önce önceki tüneli bitirelim."); } return; } } return; }
    if (phase === "home") { homeTap(x, y); return; }
    if (phase === "fin") { if (fin.t < 1) return; if (inR(x, y, FB[0])) { sfx.tap(); enterHome(); } else if (inR(x, y, FB[1])) { sfx.tap(); if (G.i < 11) start(G.i + 1); else phase = "map"; } return; }
    if (inR(x, y, EARB)) { listen(); say("Dinle! Ses oradan geliyor."); return; }
    if (G.done && inR(x, y, OKB)) { finish(); return; }
    ptr = { id: e.pointerId, x, y };
  });
  cv.addEventListener("pointermove", e => { if (ptr && ptr.id === e.pointerId) [ptr.x, ptr.y] = toC(e); });
  const up = e => { if (ptr && ptr.id === e.pointerId) ptr = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("contextmenu", e => e.preventDefault());
  addEventListener("keydown", e => { if (e.target.tagName === "BUTTON" && (e.code === "Enter" || e.code === "Space")) return; keys[e.code] = 1; if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault(); if (e.repeat) return; audio(); if (phase === "play") { if (e.code === "Space") listen(); if (e.code === "Enter" && G.done) finish(); } else if (phase === "fin" && e.code === "Enter" && fin.t > 1) { if (G.i < 11) start(G.i + 1); else phase = "map"; } });
  addEventListener("keyup", e => { keys[e.code] = 0; }); addEventListener("blur", () => { keys = {}; ptr = null; });
  document.getElementById("homeBtn").onclick = e => { audio(); sfx.tap(); e.currentTarget.blur(); if (phase === "play" && G.done) { finish(); } phase = "map"; ptr = null; };

  function update(dt) {
    clock += dt; if (bubble && (bubble.time += dt) > 5) bubble = null; music(dt);
    parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; return p.t < p.l; });
    if (phase === "play") playStep(dt); else if (phase === "home") homeStep(dt); else if (phase === "fin") { const a = fin.t; fin.t += dt; for (let k = 0; k < 3; k++) if (a < .5 + k * .45 && fin.t >= .5 + k * .45 && fin.st[k]) { sfx.star(); spark(380 + k * 100, 190, 20, "#FFE27A"); } }
  }

  // ---------- çizim yardımcıları ----------
  const F = (w, s) => w + " " + s + "px Fredoka,sans-serif";
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(t, x, y, f, c, al, st) { ctx.font = f; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; if (st) { ctx.lineJoin = "round"; ctx.strokeStyle = st; ctx.lineWidth = 5; ctx.strokeText(t, x, y); } ctx.fillStyle = c; ctx.fillText(t, x, y); }
  const el = (x, y, a, b, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, r || 0, 0, TAU); ctx.fill(); };
  const ln = (p, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); };
  const pg = (p, c) => { ctx.fillStyle = c; ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fill(); };
  const at = (x, y, s, f, a) => { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); ctx.scale(s, s); f(); ctx.restore(); };
  const GEMC = [["#FF5A7A", "#FFB0C0", "#C82A50"], ["#4AA8FF", "#B8E0FF", "#1E6AC8"], ["#5AD86A", "#C0F8C0", "#2A9A40"], ["#C07AFF", "#E6CCFF", "#8238C8"]];
  function gem(x, y, s, c) { const q = GEMC[c]; at(x, y, s, () => { pg([[-13, -4], [-7, -12], [7, -12], [13, -4], [0, 14]], q[0]); pg([[-13, -4], [-7, -12], [-4, -4]], q[1]); pg([[-4, -4], [4, -4], [0, 14]], q[1]); pg([[4, -4], [13, -4], [0, 14]], q[2]); ln([[-13, -4], [-7, -12], [7, -12], [13, -4], [0, 14], [-13, -4]], "rgba(40,20,50,.55)", 1.6); }); }
  function starP(x, y, r, c, s) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * .5 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fillStyle = c; ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke(); } }
  function key(x, y, s) { at(x, y, s, () => { ctx.strokeStyle = "#B87A10"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-9, 0, 7, 0, TAU); ctx.moveTo(-2, 0); ctx.lineTo(16, 0); ctx.moveTo(10, 0); ctx.lineTo(10, 7); ctx.moveTo(16, 0); ctx.lineTo(16, 7); ctx.stroke(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 4.5; ctx.stroke(); }); }
  function food(k, x, y, s) {
    at(x, y, s, () => {
      if (k === "carrot") { for (const q of [-.5, 0, .5]) at(0, -8, 1, () => el(0, -9, 3, 9, "#4EB044"), q); pg([[-8, -9], [8, -9], [2, 17], [-2, 17]], "#FF8A2A"); el(0, -8, 8, 4, "#FF8A2A"); ln([[-6, -3], [-1, -3]], "#D8661A", 1.8); ln([[5, 3], [1, 3]], "#D8661A", 1.8); }
      else if (k === "star") { starP(0, 0, 17, "#FF7A5A", "#D84E34"); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * TAU / 5; el(Math.cos(a) * 8, Math.sin(a) * 8, 1.8, 1.8, "#FFC8A8"); } el(-3, -2, 1.5, 2, "#3A1A1A"); el(3, -2, 1.5, 2, "#3A1A1A"); }
      else if (k === "berry") { pg([[-12, -6], [12, -6], [9, 5], [0, 15], [-9, 5]], "#F0304A"); el(0, -5, 12, 6, "#F0304A"); for (const q of [[-5, -2], [4, -1], [0, 5], [-4, 6], [5, 5]]) el(q[0], q[1], 1.1, 1.8, "#FFE08A"); for (const q of [-.9, -.3, .3, .9]) at(0, -10, 1, () => el(0, -4, 2.8, 6, "#4EB044"), q * 1.4); }
      else { el(0, 0, 15, 9, "#4AA0E0"); pg([[12, 0], [23, -9], [23, 9]], "#2E7AB8"); el(0, 4, 10, 4, "#B8E0F8"); el(-8, -2, 3, 3, "#fff"); el(-8.6, -2, 1.5, 1.7, "#123"); ln([[-2, -4], [0, 0], [-2, 4]], "#2E7AB8", 1.5); }
    });
  }
  function hat(id) { // başın tepesi (0,0)
    if (id === "helmet") { ctx.fillStyle = "#F4B82A"; ctx.beginPath(); ctx.arc(0, 2, 14, PI, 0); ctx.fill(); rr(-17, 0, 36, 5, 2.5); ctx.fillStyle = "#D8941A"; ctx.fill(); el(8, -5, 6, 6, "#7A7A8A"); el(9, -5, 4.2, 4.2, "#FFFBD0"); }
    else if (id === "straw") { el(0, 2, 23, 5, "#E8C46A"); ctx.fillStyle = "#F2D486"; ctx.beginPath(); ctx.arc(0, 1, 12, PI, 0); ctx.fill(); ctx.fillStyle = "#D8483A"; ctx.fillRect(-12, -3, 24, 4); }
    else if (id === "beanie") { ctx.fillStyle = "#3A8AE8"; ctx.beginPath(); ctx.arc(0, 2, 14, PI, 0); ctx.fill(); rr(-16, -1, 32, 7, 3.5); ctx.fillStyle = "#fff"; ctx.fill(); el(0, -14, 5, 5, "#fff"); ln([[-9, -4], [-4, -8], [0, -4], [4, -8], [9, -4]], "#fff", 2); }
    else if (id === "pirate") { ctx.fillStyle = "#2A2634"; ctx.beginPath(); ctx.moveTo(-21, 4); ctx.quadraticCurveTo(-16, -19, 0, -15); ctx.quadraticCurveTo(16, -19, 21, 4); ctx.quadraticCurveTo(0, -4, -21, 4); ctx.fill(); ln([[-20, 3], [0, -1.5], [20, 3]], "#F4C23A", 2); el(0, -8, 4, 3.6, "#fff"); el(-1.5, -8, 1, 1.2, "#222"); el(1.7, -8, 1, 1.2, "#222"); }
    else if (id === "wizard") { pg([[-14, 3], [14, 3], [5, -29], [-1, -24]], "#6A3AC0"); el(0, 3, 19, 4.5, "#532A9C"); starP(1, -9, 5, "#FFE27A"); el(6, -1, 1.5, 1.5, "#FFE27A"); el(-5, -3, 1.5, 1.5, "#FFE27A"); }
    else if (id === "crown") { pg([[-13, 4], [-15, -12], [-7, -5], [0, -16], [7, -5], [15, -12], [13, 4]], "#FFD23F"); ctx.fillStyle = "#E0A01A"; ctx.fillRect(-13, 0, 26, 4); el(0, -4, 2.6, 2.6, "#E8304A"); el(-8, -2, 2, 2, "#3A8AE8"); el(8, -2, 2, 2, "#3DAE5A"); }
  }
  function mole(x, y, s, o) { // o: f yön, a eğim, w yürüme, dig, hat, scarf, wet, blink
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.f || 1), s); ctx.rotate(o.a || 0);
    const w = o.w || 0, dk = o.scarf ? "#8E7FA6" : "#564C70", lt = o.scarf ? "#AC9EC2" : "#73688E", bel = o.scarf ? "#DCD0E4" : "#A99CBA", run = Math.sin(w), dg = o.dig || 0;
    ln([[-20, 5], [-28, 1 + Math.sin(clock * 5) * 3]], "#E89AA6", 3.5); el(-9 + run * 5, 17, 7, 4, "#E88A98"); el(8 - run * 5, 17, 7, 4, "#E88A98");
    ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-22, 8); ctx.bezierCurveTo(-25, -14, -8, -20, 5, -18); ctx.bezierCurveTo(16, -16, 21, -9, 26, 0); ctx.bezierCurveTo(27, 8, 16, 17, 0, 17); ctx.bezierCurveTo(-13, 17, -21, 15, -22, 8); ctx.fill();
    el(-5, -8, 13, 6, lt, -.25); el(0, 11, 14, 6, bel); el(20, 2, 8, 6.5, bel); el(27, -1 + Math.sin(clock * 7) * .6, 5, 4.4, "#FF8A9C"); el(28, -2.6, 1.7, 1.2, "#FFD0D8");
    ln([[21, 4], [30, 7]], "rgba(40,30,50,.45)", 1); ln([[20, 6], [28, 11]], "rgba(40,30,50,.45)", 1);
    if (o.sleep || (clock * .31 + x * .001) % 1 < .035) ln([[10, -6], [13, -4.5], [16, -6]], "#17121F", 2); else { el(13, -6, 4.6, 5, "#fff"); el(14.3, -5.6, 2.7, 3.3, "#17121F"); el(15.2, -7, 1, 1.1, "#fff"); }
    el(11, 2.5, 3.6, 2.2, "rgba(255,120,140,.45)"); ln([[17, 6.5], [20, 8.4], [23, 7]], "#3A2A3A", 1.6);
    if (o.scarf) { ln([[-3, -13], [3, 0], [1, 13]], o.scarf, 6.5); ln([[0, 9], [-7, 15]], o.scarf, 5.5); }
    const pa = dg > .1 ? Math.sin(clock * 26) * .9 * dg : run * .35; at(10, 10, 1, () => { el(7, 1, 9, 6, "#F08A9A"); for (let q = -1; q < 2; q++) ln([[12, q * 3.4 + 1], [18, q * 4.6 + 1]], "#FFF0E4", 2.8); }, pa + (dg > .1 ? 0 : .5));
    if (o.hat) at(3, -17, .95, () => hat(o.hat), .12);
    if (o.wet > 0) for (let q = 0; q < 3; q++) { const k = (clock * 1.4 + q / 3) % 1; el(-14 + q * 12, 12 + k * 16, 2, 3, "rgba(150,220,255," + (1 - k) + ")"); }
    ctx.restore();
  }
  function pet(k, x, y, f) {
    const b = f ? -Math.abs(Math.sin(clock * 7)) * 9 : Math.sin(clock * 2) * 1; at(x, y + b, 1.15, () => {
      const eye = (a, c) => { for (const q of [-1, 1]) { el(q * a, c, 3.4, 4, "#fff"); el(q * a, c + .5, 2, 2.7, "#1A1420"); el(q * a + .8, c - .8, .9, .9, "#fff"); } };
      if (k === "rabbit") { for (const q of [-1, 1]) at(q * 6, -30, 1, () => { el(0, -8, 5, 14, "#F4EEE8"); el(0, -8, 2.4, 10, "#FFB8C4"); }, q * .18); el(0, 4, 16, 15, "#F4EEE8"); el(0, 7, 10, 10, "#fff"); el(0, -18, 14, 12.5, "#F4EEE8"); eye(5.5, -20); el(0, -14, 2.6, 2, "#FF8AA0"); el(-9, -14, 3, 2, "rgba(255,140,160,.5)"); el(9, -14, 3, 2, "rgba(255,140,160,.5)"); el(-8, 18, 7, 4, "#E8DED4"); el(8, 18, 7, 4, "#E8DED4"); }
      else if (k === "crab") { for (const q of [-1, 1]) { for (let j = 0; j < 3; j++) ln([[q * 14, 6 + j * 3], [q * (24 - j), 10 + j * 4], [q * (25 - j * 2), 17]], "#D84A2E", 3); ln([[q * 15, -2], [q * 25, -11 + Math.sin(clock * 4 + q) * 2]], "#D84A2E", 4); at(q * 27, -18 + Math.sin(clock * 4 + q) * 2, 1, () => { el(0, 0, 8.5, 8, "#F0603E"); pg([[-3, -10], [3, -10], [0, 0]], Z[1].back); }); ln([[q * 6, -6], [q * 7, -16]], "#D84A2E", 3); } el(0, 4, 20, 14, "#F0603E"); el(0, 0, 14, 7, "#FF8A68"); eye(7, -17); ln([[-5, 6], [0, 9], [5, 6]], "#8A2412", 2); }
      else if (k === "bat") { const fl = Math.sin(clock * (f ? 16 : 3)) * .35; for (const q of [-1, 1]) at(q * 9, -8, 1, () => { ctx.scale(q, 1); ctx.fillStyle = "#6A4A9C"; ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(16, -22, 32, -8); ctx.quadraticCurveTo(27, -1, 25, 6); ctx.quadraticCurveTo(18, 0, 14, 8); ctx.quadraticCurveTo(8, 2, 0, 8); ctx.fill(); }, fl * q); for (const q of [-1, 1]) pg([[q * 3, -21], [q * 14, -33], [q * 14, -16]], "#8460BC"); el(0, -6, 16, 18, "#8460BC"); el(0, 0, 10, 10, "#B498DC"); eye(6, -12); pg([[-4, -3], [-1, -3], [-2.5, 1]], "#fff"); pg([[4, -3], [1, -3], [2.5, 1]], "#fff"); el(-7, 13, 4, 3, "#5A3A8A"); el(7, 13, 4, 3, "#5A3A8A"); }
      else { for (const q of [-1, 1]) at(q * 15, -4, 1, () => el(q * 2, 4, 4.5, 13, "#2A3246"), q * (f ? Math.sin(clock * 12) * .6 - .7 : -.2)); el(0, -4, 17, 23, "#2A3246"); el(0, 2, 12, 17, "#fff"); el(-5, -15, 6.5, 7, "#fff"); el(5, -15, 6.5, 7, "#fff"); eye(5, -16); pg([[-5, -11], [5, -11], [0, -5]], "#FFA62A"); el(-7, 19, 7, 3.6, "#FFA62A"); el(7, 19, 7, 3.6, "#FFA62A"); }
    });
  }
  function treasure(i, x, y, s) {
    at(x, y, s, () => {
      if (i === 0) { pg([[-9, -16], [3, -16], [4, 2], [15, 6], [15, 13], [-10, 13]], "#8A5A34"); ctx.fillStyle = "#4A2E1A"; ctx.fillRect(-11, 12, 27, 4); ln([[-2, -9], [4, -8]], "#E8C88A", 2); ln([[-1, -3], [4, -2]], "#E8C88A", 2); }
      else if (i === 1) { el(0, -10, 8, 10, "#F4C23A"); el(0, -10, 4.5, 6, "#FFE48A"); ln([[0, 0], [0, 17]], "#F4C23A", 4.5); }
      else if (i === 2) { el(0, 3, 14, 14, "#D89A2A"); el(0, 3, 10.5, 10.5, "#FFFBEA"); ln([[0, -4], [0, 3], [5, 5]], "#3A2A1A", 2); ctx.strokeStyle = "#D89A2A"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, -14, 4, 0, TAU); ctx.stroke(); }
      else if (i === 3) { ctx.fillStyle = "#FFB49A"; ctx.beginPath(); ctx.arc(0, 2, 16, PI, 0); ctx.lineTo(4, 14); ctx.lineTo(-4, 14); ctx.fill(); for (let q = -2; q < 3; q++) ln([[q * 1.2, 12], [q * 6.4, -10 + q * q * 2]], "#E07A5E", 1.8); }
      else if (i === 4) { rr(-8, -6, 16, 23, 6); ctx.fillStyle = "rgba(150,220,200,.9)"; ctx.fill(); ctx.fillStyle = "rgba(150,220,200,.9)"; ctx.fillRect(-3, -14, 6, 9); ctx.fillStyle = "#A8743E"; ctx.fillRect(-3.5, -18, 7, 5); ctx.fillStyle = "#FFF4D8"; ctx.fillRect(-4, -1, 8, 14); ln([[-4, 6], [4, 6]], "#D8483A", 2); }
      else if (i === 5) { el(0, 0, 16, 16, "#C88A1A"); el(0, 0, 13, 13, "#FFD23F"); el(0, -2, 6.5, 6, "#B87A10"); ctx.fillStyle = "#B87A10"; ctx.fillRect(-3.5, 3, 7, 4); el(-2.5, -2, 1.7, 2, "#FFD23F"); el(2.5, -2, 1.7, 2, "#FFD23F"); }
      else if (i === 6) { pg([[-11, 16], [11, 16], [6, 8], [-6, 8]], "#B8860B"); el(0, -3, 14, 14, "#9A7AF0"); el(2, -1, 9, 9, "#C8B0FF"); el(-5, -9, 4, 2.6, "#fff", -.6); starP(2, 0, 5, "#fff"); }
      else if (i === 7) { el(0, 2, 12, 16, "#B8E0A0"); for (const q of [[-4, -5], [5, 0], [-5, 7], [3, 11], [2, -9]]) el(q[0], q[1], 2.6, 2.6, "#5AA04A"); }
      else if (i === 8) { el(0, 5, 14, 7.5, "#F4C23A"); ln([[12, 3], [19, -5]], "#F4C23A", 4.5); ctx.strokeStyle = "#F4C23A"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-14, 3, 5, 0, TAU); ctx.stroke(); pg([[-6, 0], [6, 0], [0, -9]], "#D89A2A"); ctx.fillStyle = "#D89A2A"; ctx.fillRect(-8, 12, 16, 4); }
      else if (i === 9) { rr(-12, 9, 24, 8, 3); ctx.fillStyle = "#A83A3A"; ctx.fill(); el(0, -2, 14, 14, "#BCE2F8"); el(0, 7, 10, 4, "#fff"); pg([[-6, 6], [6, 6], [0, -8]], "#2E9A50"); for (const q of [[-8, -4], [7, -6], [-3, -11], [9, 2]]) el(q[0], q[1], 1.4, 1.4, "#fff"); }
      else if (i === 10) { ctx.strokeStyle = "#FFF2DA"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(-2, -8, 18, .2, 2.1); ctx.stroke(); ln([[14, -5], [14, -12]], "#E4CCA0", 5); }
      else { ln([[-10, 15], [8, -8]], "#9A6234", 5); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-8, -14); ctx.quadraticCurveTo(10, -14, 16, 6); ctx.stroke(); }
    });
  }
  function rock(k) {
    const c = G.z.rock; ctx.save(); ctx.translate(k.x + (k.shake > 0 ? Math.sin(clock * 80) * 3 : 0), k.y);
    if (k.ice) { const r = k.r, hp = k.ice.hp; rr(-r, -r, r * 2, r * 2, 16); ctx.fillStyle = "rgba(160,220,250,.55)"; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); pg([[-r + 10, -r + 8], [-r + 26, -r + 8], [-r + 8, -r + 34]], "rgba(255,255,255,.7)"); const cr = [[[-40, -10], [-14, -18], [-6, 4]], [[38, 14], [12, 10], [4, 34]], [[10, -42], [6, -16], [26, -6]], [[-30, 40], [-16, 18], [2, 12]]]; for (let q = 0; q < 5 - hp && q < 4; q++) ln(cr[q], "#fff", 3.5); ctx.restore(); return; }
    const R = rng(Math.floor(k.sd * 100)), p = []; for (let q = 0; q < 11; q++) { const a = q / 11 * TAU, r = k.r * (.95 + R() * .11); p.push([Math.cos(a) * r, Math.sin(a) * r]); }
    ctx.lineJoin = "round"; pg(p, c[1]); ctx.strokeStyle = c[1]; ctx.lineWidth = 6; ctx.stroke(); ctx.save(); ctx.translate(-k.r * .07, -k.r * .1); ctx.scale(.86, .84); pg(p, c[0]); ctx.restore(); el(-k.r * .3, -k.r * .45, k.r * .34, k.r * .17, c[2], -.5); ln([[k.r * .2, k.r * .05], [k.r * .42, k.r * .25], [k.r * .3, k.r * .5]], c[1], 2.5); el(k.r * -.35, k.r * .3, 3.4, 2.6, c[1]); ctx.restore();
  }
  function shroom(q) { at(q.x, q.y, 1, () => { const on = q.on > 0; if (on) { ctx.globalAlpha = .28 + Math.sin(clock * 2 + q.x) * .06; el(0, -8, 44, 40, q.c); ctx.globalAlpha = 1; } for (const k of [[-12, 4, .7], [9, 2, .85], [0, 0, 1.15]]) at(k[0], k[1] + 12, k[2], () => { rr(-4, -16, 8, 18, 4); ctx.fillStyle = "#EDE4F4"; ctx.fill(); ctx.fillStyle = on ? q.c : "#7C7494"; ctx.beginPath(); ctx.arc(0, -14, 13, PI, 0); ctx.quadraticCurveTo(0, -9, -13, -14); ctx.fill(); el(-4, -20, 2.6, 2, "rgba(255,255,255,.8)"); el(5, -18, 2, 1.6, "rgba(255,255,255,.8)"); }); }); }
  function chest(q, s) { at(q.x, q.y + 22, s || 1, () => { el(0, 16, 32, 6, "rgba(0,0,0,.3)"); rr(-27, -8, 54, 25, 5); ctx.fillStyle = "#A8622E"; ctx.fill(); ctx.save(); if (q.open) { ctx.translate(0, -22); ctx.scale(1, .55); } ctx.fillStyle = "#C07A3C"; ctx.beginPath(); ctx.moveTo(-28, -6); ctx.quadraticCurveTo(-28, -27, 0, -27); ctx.quadraticCurveTo(28, -27, 28, -6); ctx.fill(); ctx.restore(); if (q.open) { el(0, -9, 24, 7, "#3A1E10"); el(0, -8, 18, 5, "#FFD23F"); } ctx.fillStyle = "#F4C23A"; ctx.fillRect(-28, -8, 56, 4); ctx.fillRect(-20, -8, 5, 25); ctx.fillRect(15, -8, 5, 25); if (!q.open) { rr(-7, -11, 14, 14, 3); ctx.fill(); el(0, -5, 2.4, 2.4, "#5A3410"); ctx.fillStyle = "#5A3410"; ctx.fillRect(-1, -5, 2, 5); } }); }
  function bud(b, g) { // tomurcuk: g 0..1
    at(b.x, b.y + 50, 1, () => {
      ln([[0, 4], [-2, -12], [0, -24 - g * 8]], "#3E9A48", 7); at(-4, -8, 1, () => el(-12, 0, 13, 6, "#58BC58"), .4); at(4, -10, 1, () => el(12, 0, 13, 6, "#58BC58"), -.4);
      const y = -36 - g * 4; if (g < 1) { const s = 1 + g * .35 + (g > 0 ? Math.sin(clock * 12) * .03 : 0); at(0, y, s, () => { el(0, 0, 17, 22, "#E86AB0"); el(-8, 3, 9, 18, "#F48AC8", .2); el(8, 3, 9, 18, "#D8549C", -.2); ln([[-4, 4], [0, 6], [4, 4]], "#8A2A5E", 2); ln([[-7, -2], [-3, -2]], "#8A2A5E", 2); ln([[7, -2], [3, -2]], "#8A2A5E", 2); }); }
      else { for (let k = 0; k < 8; k++) at(0, y + 8, 1, () => el(0, -27, 11, 18, k % 2 ? "#FF9AD0" : "#F478BC"), k * TAU / 8 + Math.sin(clock) * .04); el(0, y + 8, 17, 17, "#FFE27A"); }
    });
    if (g < .02) think(b.x + 44, b.y - 44, () => { ctx.fillStyle = "#4AA8F0"; ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(13, 2, 9, 9); ctx.arc(0, 6, 9.6, .3, PI - .3); ctx.quadraticCurveTo(-13, 2, 0, -15); ctx.fill(); el(-3, 5, 2, 4, "#C8E8FF", .3); });
  }
  function think(x, y, f) { const b = Math.sin(clock * 2.4) * 3; el(x - 24, y + 27 + b, 4, 4, "#fff"); el(x - 16, y + 19 + b, 6, 6, "#fff"); el(x, y + b, 25, 22, "#fff"); at(x, y + b, 1, f); }
  function worm(q) { const n = 7, h = q.hi > 0; for (let k = n; k >= 0; k--) { const a = clock * (h ? 14 : 2.4) + q.t - k * .7; el(q.x - 18 + k * 5.4, q.y + Math.sin(a) * (h ? 6 : 3.5), 6, 6.5, k % 2 ? "#F498A0" : "#FFB0B4"); } const y = q.y + Math.sin(clock * (h ? 14 : 2.4) + q.t - n * .7) * (h ? 6 : 3.5), x = q.x + 21; el(x, y, 7.5, 8, "#FFB0B4"); el(x + 1, y - 2, 1.5, 2, "#2A1420"); el(x + 5, y - 2, 1.3, 1.8, "#2A1420"); ln([[x + 1, y + 3], [x + 3, y + 4.4], [x + 5, y + 3]], "#8A3440", 1.4); }
  function door(d, s) { at(d.x, d.y + 4, s || 1, () => { el(0, 2, 45, 48, "#5A3218"); el(0, 2, 39, 42, "#C88242"); for (const q of [-20, 0, 20]) ln([[q, -33 + Math.abs(q) * .4], [q, 37 - Math.abs(q) * .4]], "#A8662E", 2.5); el(0, -10, 14, 14, "#5A3218"); el(0, -10, 10.5, 10.5, "#FFE48A"); ln([[0, -20], [0, 0]], "#5A3218", 2.5); ln([[-10, -10], [10, -10]], "#5A3218", 2.5); el(24, 12, 4, 4, "#FFD23F"); }); }
  function props(z, x, y, k, s) {
    at(x, y, s, () => {
      if (z === 0) { if (k < .35) { ctx.fillStyle = "#8A5A34"; ctx.fillRect(-7, -60, 14, 62); el(0, -86, 42, 38, "#4E9E42"); el(-14, -96, 24, 22, "#66BC54"); for (const q of [[-20, -78], [14, -92], [4, -68]]) el(q[0], q[1], 5, 5, "#F0483A"); } else if (k < .7) { const c = ["#FF7AA8", "#FFD23F", "#8A7AF0"][Math.floor(k * 30) % 3]; ln([[0, 0], [0, -28]], "#3E9A48", 4); el(-7, -10, 7, 3, "#58BC58", .5); for (let q = 0; q < 6; q++) el(Math.cos(q * 1.047) * 8, -32 + Math.sin(q * 1.047) * 8, 6, 6, c); el(0, -32, 5, 5, "#fff"); } else { for (const q of [-12, 0, 12]) ln([[q * .3, 0], [q, -26]], "#4EB044", 5); el(0, 2, 10, 5, "#FF8A2A"); } }
      else if (z === 1) { if (k < .35) { ln([[0, 2], [6, -50], [16, -88]], "#B07A44", 10); for (let q = 0; q < 6; q++) at(16, -90, 1, () => el(26, 0, 30, 7, q % 2 ? "#3EA85A" : "#54C470"), -2.9 + q * .56); el(12, -82, 6, 6, "#7A4A24"); } else if (k < .6) { ln([[0, 0], [0, -70]], "#fff", 5); ctx.fillStyle = "#F0483A"; ctx.beginPath(); ctx.arc(0, -62, 44, PI, 0); ctx.fill(); ctx.fillStyle = "#fff"; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -106); ctx.lineTo(q * 14, -62); ctx.lineTo(q * 30, -62); ctx.fill(); } } else { pg([[-24, 2], [24, 2], [17, -18], [-17, -18]], "#F2D08A"); ctx.fillStyle = "#E8C070"; for (const q of [-17, -4, 9]) ctx.fillRect(q, -26, 8, 9); ln([[0, -24], [0, -44]], "#8A5A34", 2.5); pg([[0, -44], [15, -38], [0, -32]], "#F0483A"); } }
      else if (z === 2) { const c = ["#F078C8", "#58D8C8", "#A88AF8"][Math.floor(k * 30) % 3], h = 34 + k * 70; rr(-8, -h, 16, h + 3, 7); ctx.fillStyle = "#E8DCF4"; ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, -h + 4, 24 + k * 20, PI, 0); ctx.quadraticCurveTo(0, -h + 18, -24 - k * 20, -h + 4); ctx.fill(); for (const q of [[-12, -10], [10, -14], [0, -22]]) el(q[0], -h + q[1], 4.5, 3.5, "rgba(255,255,255,.75)"); }
      else if (k < .45) { ctx.fillStyle = "#7A5236"; ctx.fillRect(-6, -14, 12, 16); for (let q = 0; q < 3; q++) { const w = 40 - q * 9, y = -12 - q * 25; pg([[-w, y], [w, y], [0, y - 42]], "#3A8A66"); pg([[-w * .6, y - 17], [w * .6, y - 17], [0, y - 42]], "#fff"); } } else if (k < .75) { el(0, -14, 20, 18, "#fff"); el(0, -42, 14, 13, "#fff"); pg([[0, -42], [17, -39], [0, -37]], "#FF8A2A"); el(-5, -46, 2, 2, "#222"); el(5, -46, 2, 2, "#222"); ln([[-13, -31], [13, -31]], "#E8483A", 6); } else { ctx.fillStyle = "#F4FAFF"; ctx.beginPath(); ctx.arc(0, 2, 44, PI, 0); ctx.fill(); ctx.strokeStyle = "#B8D4EC"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 2, 30, PI, 0); ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.stroke(); ctx.fillStyle = "#5A7CA8"; ctx.beginPath(); ctx.arc(0, 2, 14, PI, 0); ctx.fill(); }
    });
  }
  function sky(z, w, cx, hor) {
    const g = ctx.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, Z[z].sky[0]); g.addColorStop(1, Z[z].sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, hor + 30);
    if (z === 2) { el(w - 110, 62, 30, 30, "#FFF4D0"); el(w - 98, 55, 26, 26, "#4A3C86"); for (let i = 0; i < 24; i++) el((i * 137) % w, (i * 53) % 150, 1.6, 1.6, "rgba(255,255,255," + (.5 + .4 * Math.sin(clock * 2 + i)) + ")"); } else { el(w - 110, 62, 46, 46, "rgba(255,244,190,.4)"); el(w - 110, 62, 32, 32, "#FFE27A"); for (let i = 0; i < 4; i++) { const x = ((i * 290 + clock * 6 - cx * .15) % (w + 240) + w + 240) % (w + 240) - 120, y = 40 + i * 37 % 80; el(x, y, 34, 14, "rgba(255,255,255,.9)"); el(x - 16, y - 7, 18, 14, "rgba(255,255,255,.9)"); el(x + 12, y - 10, 20, 17, "rgba(255,255,255,.9)"); } }
    ctx.fillStyle = Z[z].hill; ctx.beginPath(); ctx.moveTo(0, hor + 30); for (let x = 0; x <= w; x += 16) ctx.lineTo(x, z === 1 ? hor - 46 : hor - 46 + Math.sin((x + cx * .3) * .009) * 26 + Math.sin((x + cx * .3) * .021) * 9); ctx.lineTo(w, hor + 30); ctx.fill();
    if (z === 1) for (let i = 0; i < 7; i++) ln([[(i * 151 + clock * 14) % w, hor - 34 + i % 3 * 9], [(i * 151 + clock * 14) % w + 34, hor - 34 + i % 3 * 9]], "rgba(255,255,255,.5)", 2.5);
  }

  // ---------- bölüm çizimi ----------
  const dk = document.createElement("canvas"); dk.width = W / 2; dk.height = H / 2; const dx2 = dk.getContext("2d");
  function drawWater(g) {
    if (!g.lake) return; const d = g.wi.data, w = g.water, q = g.dens, C = g.C; for (let i = 0; i < w.length; i++) { const s = g.solid[i], t = w[i] || (s && (w[i + 1] || w[i - 1] || w[i - C] || w[i + C] || w[i - C - 1] || w[i - C + 1])) ? 1 : 0; q[i] += (t - q[i]) * .22; const a = q[i], k = i * 4, top = i >= C && w[i] && !w[i - C] && !g.solid[i - C]; d[k] = top ? 120 : 58; d[k + 1] = top ? 205 : 158; d[k + 2] = 245; d[k + 3] = a < .04 ? 0 : Math.min(225, a * 250); }
    g.wx.putImageData(g.wi, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(g.wc, 0, 0, C, g.Ro, 0, 0, C * CE, g.Ro * CE); 
  }
  function drawPlay() {
    const g = G, L = g.L, cx = g.camX, cy = g.camY, vis = (o, r) => o.x > cx - r && o.x < cx + W + r && o.y > cy - r && o.y < cy + H + r;
    ctx.save(); ctx.translate(0, -cy); if (cy < GY + 20) sky(L.z, W, cx, GY); ctx.restore();
    ctx.save(); ctx.translate(-cx, -cy);
    if (cy < GY + 20) for (const p of g.props) if (p.x > cx - 80 && p.x < cx + W + 80) props(L.z, p.x, g.surf(p.x) - 4, p.k, p.s);
    const py = Math.floor(Math.max(GY + 4, cy) / 240) * 240, px = Math.floor(cx / 240) * 240; ctx.save(); ctx.beginPath(); ctx.rect(cx, GY + 4, W, L.h); ctx.clip(); for (let y = py; y < cy + H; y += 240) for (let x = px; x < cx + W; x += 240) ctx.drawImage(g.pat, x, y); ctx.restore();
    drawWater(g); const sx = Math.floor(cx), sy = Math.floor(cy), sw = Math.min(W + 1, L.w - sx), sh = Math.min(H + 1, L.h - sy); ctx.drawImage(g.sc, sx, sy, sw, sh, sx, sy, sw, sh);
    door(g.door); for (const q of g.shrooms) if (vis(q, 60)) shroom(q); for (const q of g.worms) if (vis(q, 50)) worm(q);
    if (vis(g.chest, 90)) chest(g.chest); if (g.bud && vis(g.bud, 120)) bud(g.bud, g.grow || 0);
    for (const b of g.babies) if (b.st === "wait" && vis(b, 90)) {
      if (b.k === "nest") { el(b.hx, b.hy + 44, 36, 10, "#B88A4A"); for (let k = -3; k < 4; k++) ln([[b.hx + k * 10, b.hy + 38], [b.hx + k * 12 + 4, b.hy + 48]], "#E0B874", 3); mole(b.hx, b.hy + 24 - Math.abs(Math.sin(b.t * 3)) * 5, 1, { scarf: SIB[b.n].c, f: g.m.x > b.x ? 1 : -1, w: 0 }); }
      else if (b.k === "ice") { mole(b.hx, b.hy + 4, 1.05, { scarf: SIB[b.n].c, sleep: b.hp > 0, f: g.m.x > b.x ? 1 : -1 }); }
      else if (b.k === "pet") { mole(b.hx + 28, b.hy + 32, .85, { scarf: SIB[b.n].c, f: -1 }); }
      else if (g.grow >= 1) mole(b.hx, b.hy + 18, .95, { scarf: SIB[b.n].c, f: 1 });
    }
    for (const p of g.pets) if (vis(p, 100)) { pet(g.z.pet, p.x - 12, p.y - 2, p.fed > 0 && p.fed < 4); if (!p.fed) think(p.x + 26, p.y - 68, () => food(g.z.food, 0, 0, .85)); else if (p.fed < 4) food(g.z.food, p.x - 12, p.y - 2, .7); }
    for (const k of g.rocks) { if (k.shake > 0) k.shake -= .016; if (vis(k, 80)) rock(k); }
    for (const q of g.gems) if (q.on && vis(q, 30)) { const y = q.y + Math.sin(clock * 2 + q.t) * 2; el(q.x, q.y, 20, 20, "rgba(255,255,255,.14)"); gem(q.x, y, 1, q.c); const k = (clock * .7 + q.t) % 2; if (k < .4) starP(q.x + 8, y - 10, 7 * Math.sin(k / .4 * PI), "#fff"); }
    if (g.keyIt && g.keyIt.on && vis(g.keyIt, 40)) { el(g.keyIt.x, g.keyIt.y, 28, 28, "rgba(255,226,122,.3)"); key(g.keyIt.x, g.keyIt.y + Math.sin(clock * 3) * 3, 1.2); }
    if (g.food && g.food.on && vis(g.food, 40)) { el(g.food.x, g.food.y, 28, 28, "rgba(255,255,255,.25)"); food(g.z.food, g.food.x, g.food.y + Math.sin(clock * 3) * 3, 1.15); }
    for (const b of g.babies.slice().reverse()) if (b.st === "follow" || (b.st === "enter" && b.e < .6)) mole(b.x, b.y, b.st === "enter" && b.e > 0 ? .88 * Math.max(.1, 1 - b.e * 1.4) : .88, { scarf: SIB[b.n].c, f: b.f, w: g.m.w + b.ord });
    const m = g.m; mole(m.x, m.y - 2, 1.2, { f: m.f, a: m.a, w: m.w, dig: m.dig, hat: S.hat, wet: g.swim ? 0 : g.wet }); if (g.carry.food) food(g.z.food, m.x, m.y - 48, .75); if (g.carry.key) key(m.x + (g.carry.food ? 34 : 0), m.y - 46, .9);
    if (g.chest.open && g.chest.t < 3.2) { const y = g.chest.y - 50 - Math.min(40, g.chest.t * 60); el(g.chest.x, y, 46, 46, "rgba(255,236,160,.55)"); el(g.chest.x, y, 36, 36, "rgba(255,250,220,.85)"); treasure(g.i, g.chest.x, y, 1.7); }
    drawParts(); ctx.restore();
    if (g.z.dark) {
      dx2.globalCompositeOperation = "source-over"; dx2.clearRect(0, 0, W / 2, H / 2); dx2.fillStyle = "rgba(10,6,30,.76)"; dx2.fillRect(0, Math.max(0, (GY - cy) / 2 - 4), W / 2, H / 2); dx2.globalCompositeOperation = "destination-out";
      const li = (x, y, r, k) => { x = (x - cx) / 2; y = (y - cy) / 2; r /= 2; const q = dx2.createRadialGradient(x, y, r * .25, x, y, r); q.addColorStop(0, "rgba(0,0,0," + k + ")"); q.addColorStop(1, "rgba(0,0,0,0)"); dx2.fillStyle = q; dx2.fillRect(x - r, y - r, r * 2, r * 2); };
      li(m.x, m.y, 250, 1); li(g.door.x, g.door.y, 170, 1); for (const q of g.shrooms) if (vis(q, 260)) li(q.x, q.y, q.on ? 60 + 190 * q.on : 42, q.on ? 1 : .7); for (const q of g.gems) if (q.on && vis(q, 40)) li(q.x, q.y, 34, .75); for (const b of g.babies) if (b.st === "wait" && vis(b, 100)) li(b.hx, b.hy, 80, .6); if (g.grow >= 1) li(g.bud.x, g.bud.y, 170, 1);
      ctx.drawImage(dk, 0, 0, W, H);
    }
    // yön gösterme
    const h = g.hintT > 0 ? g.hint : (g.home < g.babies.length && !g.babies.some(b => b.st === "wait")) ? g.door : null;
    if (h) { const ax = h.x - m.x, ay = h.y - m.y, d = hyp(ax, ay), a = Math.atan2(ay, ax), mx = m.x - cx, my = m.y - cy; if (d > 90) { const r = 78 + Math.sin(clock * 6) * 7; at(mx + Math.cos(a) * r, my + Math.sin(a) * r, 1, () => { pg([[-14, -9], [4, -9], [4, -20], [26, 0], [4, 20], [4, 9], [-14, 9]], "#FFE27A"); ln([[-14, -9], [4, -9], [4, -20], [26, 0], [4, 20], [4, 9], [-14, 9], [-14, -9]], "#8A5A10", 3); }, a); } if (g.hintT > 0) for (let k = 0; k < 3; k++) { const q = (clock * .8 + k / 3) % 1; ctx.strokeStyle = "rgba(255,240,170," + (1 - q) * .8 + ")"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x - cx, h.y - cy, 30 + q * 60, 0, TAU); ctx.stroke(); } }
    // üst bilgi
    ctx.fillStyle = "rgba(50,28,16,.72)"; rr(12, 12, 26 + g.babies.length * 56, 62, 18); ctx.fill(); g.babies.forEach((b, k) => { const x = 52 + k * 56; ctx.globalAlpha = b.st === "wait" ? .32 : 1; mole(x - 2, 44, .72, { scarf: SIB[b.n].c, f: 1 }); ctx.globalAlpha = 1; if (b.st === "home") { el(x + 16, 60, 10, 10, "#3DAE5A"); ln([[x + 11, 60], [x + 15, 64], [x + 21, 56]], "#fff", 3); } });
    const bx = 50 + g.babies.length * 56; ctx.fillStyle = "rgba(50,28,16,.72)"; rr(bx, 12, 172, 62, 18); ctx.fill(); gem(bx + 26, 43, .95, 1); txt(g.got + "/" + g.nGem, bx + 72, 44, F(700, 23), "#fff"); ctx.globalAlpha = g.tre ? 1 : .35; if (g.tre) treasure(g.i, bx + 138, 43, 1.05); else chest({ x: bx + 138, y: 28, open: 0 }, .72); ctx.globalAlpha = 1;
    btn(EARB, "#F2A23A"); at(EARB.x + 38, EARB.y + 32, 1, () => { ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(-6, -5, 11, PI * .95, PI * .25); ctx.quadraticCurveTo(-2, 8, -4, 13); ctx.quadraticCurveTo(-9, 20, -14, 13); ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(8, -3, 10, -.8, .8); ctx.stroke(); ctx.beginPath(); ctx.arc(10, -3, 17, -.75, .75); ctx.stroke(); });
    if (g.done && phase === "play") { const k = 1 + Math.sin(clock * 5) * .03; at(480, 544, k, () => { ctx.translate(-480, -544); btn(OKB, "#3DAE5A"); ln([[416, 544], [428, 556], [448, 530]], "#fff", 8); txt("Bitir", 510, 545, F(700, 30), "#fff"); }); }
    if (g.i === 0 && g.t < 9 && !ptr && g.idle > .8) { const k = clock * .6 % 1, x = m.x - cx + 40 + k * 110, y = m.y - cy + 30 + k * 90; hand(x, y); }
  }
  function hand(x, y) { at(x, y, 1.2, () => { el(0, 0, 18, 18, "rgba(255,255,255,.35)"); ctx.fillStyle = "#FFE0C0"; ctx.strokeStyle = "#7A4A2A"; ctx.lineWidth = 3; rr(-6, -2, 12, 34, 6); ctx.fill(); ctx.stroke(); rr(-6, 20, 32, 26, 10); ctx.fill(); ctx.stroke(); ctx.fillRect(-4, 18, 8, 12); }); }
  function btn(r, c) { rr(r.x, r.y + 5, r.w, r.h, 18); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fill(); rr(r.x, r.y, r.w, r.h, 18); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); }
  function drawParts() { for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.l); if (p.st) starP(p.x, p.y, p.r * 1.7, p.c); else el(p.x, p.y, p.r, p.r, p.c); } ctx.globalAlpha = 1; }
  function drawBubble() { if (!bubble) return; const a = Math.min(1, bubble.time * 6, (5 - bubble.time) * 3); ctx.globalAlpha = a; ctx.font = F(600, 20); const w = Math.min(900, ctx.measureText(bubble.t).width + 44), y = phase === "play" ? 88 : phase === "home" ? 14 : 408; const yy = phase === "map" ? 540 : y, xx = phase === "map" ? Math.max(225, 590 - w / 2) : 480 - w / 2; rr(xx, yy, w, 42, 21); ctx.fillStyle = "rgba(255,250,236,.96)"; ctx.fill(); ctx.strokeStyle = "#8A5A34"; ctx.lineWidth = 3; ctx.stroke(); txt(bubble.t, xx + w / 2, yy + 22, F(600, 20), "#4A2A14"); ctx.globalAlpha = 1; }

  // ---------- harita ----------
  let mapC = null;
  function paintMap() {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const o = ctx; ctx = c.getContext("2d"); const ck = clock; clock = 3;
    for (let z = 0; z < 4; z++) {
      ctx.save(); ctx.beginPath(); ctx.rect(z * 240, 0, 241, H); ctx.clip(); ctx.translate(z * 240, 0); sky(z, 240, z * 70, 168); const R = rng(z + 9), y0 = 172;
      props(z, 46, y0, .2, .8); props(z, 196, y0, z === 2 ? .6 : .9, .85); props(z, 118, y0, z === 1 ? .5 : .55, .75);
      const g = ctx.createLinearGradient(0, y0, 0, H); Z[z].soil.forEach((s, k) => g.addColorStop(k / 2, s)); ctx.fillStyle = g; ctx.fillRect(0, y0, 241, H); for (let n = 0; n < 90; n++) el(R() * 240, y0 + 20 + R() * 400, 1 + R() * 3, 1 + R() * 2, R() < .5 ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.14)"); ctx.fillStyle = Z[z].top; ctx.beginPath(); ctx.moveTo(0, y0 - 6); ctx.lineTo(241, y0 - 6); for (let x = 240; x >= 0; x -= 12) ctx.lineTo(x, y0 + 8 + (x / 12 % 2 ? 7 : 0)); ctx.fill(); ctx.restore();
    }
    const p = []; for (let i = 0; i < 12; i++) p.push(node(i)); for (const [w, s] of [[52, "rgba(40,20,10,.35)"], [42, "#3A2218"]]) { ctx.strokeStyle = s; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(115, 500); ctx.quadraticCurveTo(10, 400, p[0][0], p[0][1]); for (let i = 1; i < 12; i++) { const a = p[i - 1], b = p[i]; ctx.quadraticCurveTo((a[0] + b[0]) / 2 + (i % 2 ? 14 : -14), (a[1] + b[1]) / 2 + 18, b[0], b[1]); } ctx.stroke(); }
    ctx = o; clock = ck; return c;
  }
  function drawMap() {
    if (!mapC) mapC = paintMap(); ctx.drawImage(mapC, 0, 0); let last = 0; for (let i = 0; i < 12; i++) if (open(i)) last = i;
    for (let z = 0; z < 4; z++) txt(Z[z].n, z * 240 + 120, 24, F(700, 21), "#fff", "center", "rgba(50,26,14,.75)");
    for (let i = 0; i < 12; i++) {
      const [x, y] = node(i), o = open(i), st = S.lv[i], pl = i === last && !st ? 1 + Math.sin(clock * 4) * .06 : 1; at(x, y, pl, () => { el(0, 4, 35, 35, "rgba(0,0,0,.35)"); el(0, 0, 34, 34, o ? "#FFE9C2" : "#8A7A6C"); el(0, 0, 28, 28, o ? (st ? "#3DAE5A" : "#F2A23A") : "#6A5A4E"); if (o) txt(i + 1, 0, 1, F(700, 27), "#fff"); else { ctx.strokeStyle = "#C8B8A8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -4, 7, PI, 0); ctx.stroke(); rr(-10, -4, 20, 15, 3); ctx.fillStyle = "#C8B8A8"; ctx.fill(); } });
      if (st) for (let k = 0; k < 3; k++) starP(x - 22 + k * 22, y + 40 - (k === 1 ? -4 : 0), 11, st[k] ? "#FFD23F" : "rgba(40,20,10,.6)", "#7A4A10");
    }
    const [mx, my] = node(last); mole(mx + 4, my - 48 - Math.abs(Math.sin(clock * 3)) * 6, 1.05, { f: 1, hat: S.hat });
    rr(HOMEB.x, HOMEB.y, HOMEB.w, HOMEB.h, 24); ctx.fillStyle = "rgba(50,28,16,.8)"; ctx.fill(); ctx.strokeStyle = "#FFE9C2"; ctx.lineWidth = 4; ctx.stroke(); door({ x: 78, y: 522 }, .92); txt("Yuva", 160, 500, F(700, 23), "#fff"); gem(144, 542, .9, 1); txt(S.gems, 177, 543, F(700, 22), "#FFE27A"); if (FURN.some(f => !S.furn[f.id] && S.gems >= f.p)) { const k = 1 + Math.sin(clock * 5) * .12; at(204, 474, k, () => { el(0, 0, 15, 15, "#E8403A"); txt("!", 0, 1, F(700, 20), "#fff"); }); }
    drawParts();
  }

  // ---------- yuva çizimi ----------
  function furn(f, an) {
    const q = Math.sin(clock * 14) * (an > 0 ? 1 : 0), x = f.x, y = f.y; at(x, y, 1, () => {
      if (f.id === "rug") { el(0, 0, 150, 17, "#B8323A"); el(0, 0, 130, 13, "#F4C86A"); el(0, 0, 110, 10, "#3A7AB8"); el(0, 0, 60, 6, "#F4E2C0"); }
      else if (f.id === "lamp") { ln([[0, -100], [0, -22]], "#5A3A24", 4); pg([[-38, 18], [38, 18], [20, -22], [-20, -22]], "#F0803A"); ctx.fillStyle = "#FFB070"; ctx.fillRect(-32, 8, 64, 5); el(0, 20, 13, 9, home.lampOff ? "#8A8070" : "#FFF6C0"); }
      else if (f.id === "bed") { rr(-85, -40, 12, 86, 5); ctx.fillStyle = "#8A5230"; ctx.fill(); rr(73, -16, 12, 62, 5); ctx.fill(); rr(-80, 10, 160, 24, 6); ctx.fillStyle = "#A8683E"; ctx.fill(); rr(-76, -10, 152, 24, 10); ctx.fillStyle = "#FFF6E6"; ctx.fill(); rr(-30, -16 - (an > 0 ? Math.abs(q) * 3 : 0), 108, 32, 12); ctx.fillStyle = "#5A8AE0"; ctx.fill(); for (let k = 0; k < 4; k++) starP(-10 + k * 24, 0, 6, "#FFE27A"); el(-54, -14, 20, 10, "#fff"); if (an > 0) txt("z Z z", 10, -44 - (1.8 - an) * 14, F(700, 24), "#fff"); }
      else if (f.id === "stove") { ctx.fillStyle = "#3A3A46"; ctx.fillRect(-9, -343, 18, 293); rr(-34, -54, 68, 92, 12); ctx.fillStyle = "#4A4A58"; ctx.fill(); rr(-22, -30, 44, 36, 8); ctx.fillStyle = "#1E1418"; ctx.fill(); for (const k of [-10, 0, 10]) { const h = 14 + Math.sin(clock * 9 + k) * 4 + (an > 0 ? 8 : 0); pg([[k - 8, 4], [k + 8, 4], [k, 4 - h]], "#FF8A2A"); pg([[k - 4, 4], [k + 4, 4], [k, 4 - h * .6]], "#FFE27A"); } ln([[-24, 38], [-28, 54]], "#3A3A46", 7); ln([[24, 38], [28, 54]], "#3A3A46", 7); }
      else if (f.id === "drum") { el(-18, 12 , 26, 26, "#E8483A"); el(-18, 12, 20, 20, "#FFF4E0"); starP(-18, 12, 10, "#F4B82A"); rr(14, -8, 36, 34, 6); ctx.fillStyle = "#3A8AE8"; ctx.fill(); el(32, -8, 18, 6, "#FFF4E0"); ln([[40, 34], [44, -34]], "#8A8A98", 3); at(44, -34, 1, () => el(0, 0, 20, 4, "#F4C23A"), q * .25); ln([[-40, -26 + q * 8], [-20, -8]], "#C88A4A", 4); }
      else if (f.id === "swing") { const a = an > 0 ? Math.sin(clock * 4) * .24 : Math.sin(clock) * .02; at(0, -190, 1, () => { ln([[-28, -56], [-28, 250]], "#8A5A2E", 5); ln([[28, -56], [28, 250]], "#8A5A2E", 5); rr(-38, 248, 76, 11, 5); ctx.fillStyle = "#C8683A"; ctx.fill(); if (an > 0) mole(0, 230, .78, { f: 1, scarf: SIB[0].c }); }, a); }
      else if (f.id === "books") { rr(-42, -60, 84, 114, 6); ctx.fillStyle = "#8A5230"; ctx.fill(); const c = ["#E8483A", "#3A8AE8", "#F4B82A", "#3DAE5A", "#A06AE0"]; for (let r = 0; r < 3; r++) { ctx.fillStyle = "#5A321C"; ctx.fillRect(-36, -54 + r * 35, 72, 30); for (let k = 0; k < 6; k++) { const h = 20 + (k * 7 + r * 5) % 9; ctx.fillStyle = c[(k + r * 2) % 5]; ctx.fillRect(-34 + k * 11.6, -24 + r * 35 - h - (an > 0 && k === 2 && r === 1 ? 8 + q * 3 : 0), 9.5, h); } } }
      else if (f.id === "aqua") { rr(-62, -32, 124, 76, 8); ctx.fillStyle = "rgba(90,190,240,.85)"; ctx.fill(); ctx.fillStyle = "#F2D294"; ctx.fillRect(-60, 32, 120, 10); for (const k of [-44, 38]) ln([[k, 34], [k + Math.sin(clock * 2) * 5, 14], [k, -4]], "#3DAE5A", 5); for (let k = 0; k < 3; k++) { const s = clock * (an > 0 ? 2.4 : .7) + k * 2.1, X = Math.sin(s) * 40, d = Math.cos(s) > 0 ? 1 : -1, Y = -12 + k * 16; el(X, Y, 10, 6.5, ["#FF8A2A", "#FFE27A", "#F07AC8"][k]); pg([[X - d * 8, Y], [X - d * 17, Y - 6], [X - d * 17, Y + 6]], ["#FF8A2A", "#FFE27A", "#F07AC8"][k]); el(X + d * 5, Y - 1.5, 1.6, 1.8, "#222"); } rr(-62, -32, 124, 76, 8); ctx.strokeStyle = "#E8F6FF"; ctx.lineWidth = 4; ctx.stroke(); }
      else if (f.id === "bath") { el(-40, 36, 9, 7, "#F4C23A"); el(40, 36, 9, 7, "#F4C23A"); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(-72, -12); ctx.quadraticCurveTo(-66, 36, -36, 36); ctx.lineTo(36, 36); ctx.quadraticCurveTo(66, 36, 72, -12); ctx.fill(); rr(-78, -18, 156, 11, 5); ctx.fillStyle = "#E4EEF6"; ctx.fill(); for (let k = 0; k < 8; k++) el(-56 + k * 16, -20 - (k % 3) * 4 + (an > 0 ? Math.sin(clock * 8 + k) * 4 : 0), 11, 10, "rgba(236,250,255,.95)"); el(30, -32 + Math.sin(clock * 2) * 2, 11, 8, "#FFD23F"); el(38, -41 + Math.sin(clock * 2) * 2, 6.5, 6.5, "#FFD23F"); pg([[43, -42], [51, -40], [43, -38]], "#F0803A"); el(40, -43, 1.3, 1.3, "#222"); if (an > 0) for (let k = 0; k < 6; k++) { const t = (clock * .6 + k / 6) % 1; ctx.strokeStyle = "rgba(255,255,255," + (1 - t) + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-50 + k * 20, -30 - t * 70, 5 + k % 3 * 2, 0, TAU); ctx.stroke(); } }
      else if (f.id === "piano") { rr(-64, -54, 128, 74, 8); ctx.fillStyle = "#6A3A22"; ctx.fill(); rr(-54, -46, 108, 28, 4); ctx.fillStyle = "#8A5230"; ctx.fill(); rr(-68, 6, 136, 18, 4); ctx.fillStyle = "#fff"; ctx.fill(); for (let k = 0; k < 14; k++) { ctx.fillStyle = an > 1.5 && k === (home.pn * 3) % 14 ? "#FFE27A" : "#fff"; ctx.fillRect(-66 + k * 9.5, 8, 8.5, 14); if (k % 7 !== 2 && k % 7 !== 6) { ctx.fillStyle = "#222"; ctx.fillRect(-60 + k * 9.5, 8, 5, 8); } } ctx.fillStyle = "#6A3A22"; ctx.fillRect(-62, 24, 10, 32); ctx.fillRect(52, 24, 10, 32); if (an > 0) txt("♪", 10 + q * 10, -76, F(700, 30), "#FFE27A"); }
      else { ln([[0, -110], [0, -28]], "#5A3A24", 3); el(0, 0, 30, 30, "#B8C4D8"); for (let r = -2; r < 3; r++) for (let k = -2; k < 3; k++) if (hyp(r, k) < 2.5) { ctx.fillStyle = "hsl(" + ((r * 70 + k * 50 + Math.floor(clock * (home.party ? 8 : 1)) * 40) % 360) + ",80%,78%)"; ctx.fillRect(k * 11 - 4.5, r * 11 - 4.5, 9, 9); } }
    });
  }
  function drawHome() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8A5632"); g.addColorStop(1, "#4A2A18"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const R = rng(4); for (let n = 0; n < 120; n++) el(R() * W, R() * H, 2 + R() * 4, 1.5 + R() * 3, R() < .5 ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.12)");
    rr(-10, 70, 980, 450, 90); ctx.fillStyle = "#3E2416"; ctx.fill(); rr(2, 82, 956, 428, 80); const q = ctx.createRadialGradient(480, 220, 60, 480, 300, 560), lit = S.furn.lamp && !home.lampOff; q.addColorStop(0, lit ? "#F8D69A" : "#C8986A"); q.addColorStop(1, lit ? "#B87E4C" : "#86583A"); ctx.fillStyle = q; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = "rgba(120,70,36,.14)"; for (let k = 0; k < 16; k++) for (let r = 0; r < 7; r++) { ctx.beginPath(); ctx.arc(30 + k * 62 + r % 2 * 31, 110 + r * 58, 6, 0, TAU); ctx.fill(); } ctx.fillStyle = "#9A6238"; ctx.fillRect(0, 480, W, 60); for (let x = 0; x < W; x += 80) ln([[x, 482], [x - 20, 530]], "#7E4C2A", 3); ctx.fillStyle = "#7E4C2A"; ctx.fillRect(0, 478, W, 5); ctx.restore();
    for (const x of [20, 742]) { rr(x, 330, 198, 14, 6); ctx.fillStyle = "#7A4828"; ctx.fill(); ln([[x + 30, 344], [x + (x < 99 ? 8 : 30), 372]], "#5E361E", 6); ln([[x + 168, 344], [x + (x < 99 ? 168 : 190), 372]], "#5E361E", 6); }
    rr(312, 196, 336, 130, 10); ctx.fillStyle = "#7A4828"; ctx.fill(); for (let r = 0; r < 2; r++) { rr(320, 204 + r * 58, 320, 54, 6); ctx.fillStyle = "#4E2C18"; ctx.fill(); } for (let i = 0; i < 12; i++) { const p = treP(i); if (S.tre[i]) treasure(i, p[0], p[1], 1); else txt("?", p[0], p[1] + 2, F(700, 24), "rgba(255,230,190,.25)"); }
    for (const f of FURN) { const own = S.furn[f.id]; if (!own) { const can = S.gems >= f.p; ctx.globalAlpha = can ? .42 + Math.sin(clock * 4) * .12 : .2; furn(f, 0); ctx.globalAlpha = 1; } else furn(f, home.an[f.id] || 0); }
    mole(452, 452, 1.5, { f: 1, scarf: "#E87AB0" }); for (const k of home.k) if (k.i || !(home.an.swing > 0)) mole(k.x, 486 - Math.sin(k.j / .5 * PI) * 26, .82, { scarf: SIB[k.i].c, f: k.f, w: k.w }); mole(home.me.x, 488 - Math.sin(home.me.j / .5 * PI) * 30, 1.15, { f: home.me.f, w: home.me.w, hat: S.hat });
    for (const f of FURN) if (!S.furn[f.id]) { const can = S.gems >= f.p, x = f.x, y = f.y + (f.id === "swing" ? 100 : 0); rr(x - 34, y - 15, 68, 30, 15); ctx.fillStyle = can ? "#3DAE5A" : "rgba(50,28,16,.8)"; ctx.fill(); if (can) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.stroke(); } gem(x - 16, y, .68, 1); txt(f.p, x + 11, y + 1, F(700, 18), "#fff"); }
    if (home.party) { ctx.globalCompositeOperation = "screen"; for (let k = 0; k < 5; k++) { const a = clock * 1.4 + k * 1.26, x = 480 + Math.cos(a) * 420, c = ["#8A2040", "#20508A", "#206A30", "#8A7010", "#60208A"][k]; pg([[190, 165], [x - 60, 510], [x + 60, 510]], c); } ctx.globalCompositeOperation = "source-over"; }
    for (let i = 0; i < HATS.length; i++) { const h = HATS[i], x = hatX(i), on = S.hat === h.id, own = S.hats[h.id]; el(x, 562, 33, 33, on ? "#FFD23F" : "#FFE9C2"); el(x, 562, 28, 28, on ? "#F2A23A" : "#A8744A"); ctx.globalAlpha = own ? 1 : .55; at(x, 568, 1.1, () => hat(h.id)); ctx.globalAlpha = 1; if (!own) { rr(x - 26, 576, 52, 22, 11); ctx.fillStyle = S.gems >= h.p ? "#3DAE5A" : "rgba(50,28,16,.9)"; ctx.fill(); gem(x - 11, 587, .5, 1); txt(h.p, x + 9, 588, F(700, 15), "#fff"); } }
    btn(BACKB, "#F2A23A"); ln([[70, 43], [42, 43]], "#fff", 7); ln([[54, 30], [41, 43], [54, 56]], "#fff", 7); rr(836, 14, 110, 50, 25); ctx.fillStyle = "rgba(50,28,16,.85)"; ctx.fill(); gem(864, 39, 1, 1); txt(S.gems, 908, 40, F(700, 25), "#FFE27A"); drawParts();
  }
  function drawFin() {
    drawPlay(); ctx.fillStyle = "rgba(30,14,6,.6)"; ctx.fillRect(0, 0, W, H); rr(190, 70, 580, 480, 34); ctx.fillStyle = "#FFF4DC"; ctx.fill(); ctx.strokeStyle = "#C88242"; ctx.lineWidth = 8; ctx.stroke(); txt("Aferin!", 480, 116, F(700, 40), "#B8582A");
    for (let k = 0; k < 3; k++) { const x = 380 + k * 100, t = clamp((fin.t - .5 - k * .45) * 4, 0, 1), on = fin.st[k]; starP(x, 190, 38, "#E8D8B8", "#CDB68C"); if (on && t > 0) starP(x, 190, 38 * (1 + Math.sin(t * PI) * .4) * t, "#FFD23F", "#D8941A"); if (k === 0) mole(x - 2, 256, .62, { scarf: SIB[0].c }); else if (k === 1) at(x, 255, .95, () => { ctx.globalAlpha = on ? 1 : .35; treasure(G.i, 0, 0, 1); ctx.globalAlpha = 1; }); else { gem(x - 22, 256, .75, 1); txt(G.got + "/" + G.nGem, x + 14, 257, F(700, 18), "#5A3420"); } }
    G.babies.forEach((b, k) => mole(480 + (k - (G.babies.length) / 2) * 84, 366 - Math.abs(Math.sin(clock * 5 + k)) * 18, 1.05, { scarf: SIB[b.n].c, f: 1 })); mole(480 + G.babies.length / 2 * 84, 358 - Math.abs(Math.sin(clock * 5 + 2)) * 22, 1.35, { hat: S.hat, f: -1 });
    btn(FB[0], "#C8783A"); door({ x: 302, y: 495 }, .52); txt("Yuva", 378, 499, F(700, 26), "#fff"); btn(FB[1], "#3DAE5A"); txt(G.i < 11 ? "Devam" : "Harita", 584, 499, F(700, 26), "#fff"); pg([[648, 484], [648, 514], [672, 499]], "#fff"); drawParts();
  }
  function render() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; if (phase === "map") drawMap(); else if (phase === "home") drawHome(); else if (phase === "fin") drawFin(); else drawPlay(); drawBubble(); }

  function fit() { const r = screenEl.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H); stage.style.width = Math.floor(W * s) + "px"; stage.style.height = Math.floor(H * s) + "px"; }
  addEventListener("resize", fit); fit();
  let lt = performance.now(); function loop(t) { const dt = Math.min(.05, (t - lt) / 1000); lt = t; if (dt > 0) update(dt); render(); requestAnimationFrame(loop); } requestAnimationFrame(loop);

  window.__kb = {
    get G() { return G; }, get phase() { return phase; }, get S() { return S; }, get parts() { return parts; }, start, update, render, goal, finish, enterHome, homeTap, node, LV, FURN, HATS, map() { phase = "map"; },
    run(s) { for (let t = 0; t < s; t += 1 / 60) update(1 / 60); render(); },
    bot(i, max, all) { // hedefe doğru giden test robotu
      fast = true; start(i); let t = 0, stuckT = 0, px = 0, py = 0, home = 0; while (t < (max || 400) && phase === "play") { G.bot = goal(); if (!home && G.done) { home = t; if (!all) break; } update(1 / 60); t += 1 / 60; if (Math.floor(t) !== Math.floor(t - 1 / 60)) { if (hyp(G.m.x - px, G.m.y - py) < 6) stuckT++; px = G.m.x; py = G.m.y; } }
      fast = false; const r = { i, t: Math.round(t), home: Math.round(home), gem: G.got + "/" + G.nGem, want: G.L.g, tre: G.tre, phase, stuckT, rocks: G.rocks.length, sh: G.shrooms.length }; G.bot = null; return r;
    }
  };
})();
