/* Neşeli Ev — Egemen için oyuncak ev (hayal oyunu) */
(function () {
  "use strict";
  const W = 960, H = 600, TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d"), stage = $("stage"), screenEl = $("screen");
  const SAVE = "neseli-ev";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- kayıt ---------- */
  let sv = { found: {}, night: false };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.found) sv = Object.assign(sv, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(sv)); } catch (e) {} };

  /* ---------- ses ---------- */
  let ac = null, master = null, muted = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || sN++ > 16) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q, when) { if (!ac || muted) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when || ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    pick() { tone(520, .08, "triangle", .06, 0, 780); }, drop() { tone(300, .1, "triangle", .06, 0, 180); noise(.06, .05, 600, 2); },
    sit() { noise(.12, .06, 400, 1.5); tone(220, .1, "sine", .05); }, pop() { tone(700, .12, "square", .04, 0, 1400); },
    giggle() { const t = now(); [880, 990, 880, 1100].forEach((f, i) => tone(f, .08, "triangle", .05, t + i * .07)); },
    meow() { tone(700, .35, "triangle", .08, 0, 450); tone(1050, .3, "sine", .03, 0, 700); }, woof() { tone(260, .12, "square", .07, 0, 160); tone(240, .14, "square", .06, now() + .16, 140); },
    chomp() { const t = now(); for (let i = 0; i < 3; i++) noise(.06, .1, 1200, 2, t + i * .14); }, ding() { tone(1568, .6, "sine", .08); tone(2093, .5, "sine", .04); },
    flush() { noise(1.2, .14, 600, .4); }, water() { noise(1, .08, 2500, .5); }, click() { tone(1200, .04, "square", .04); },
    tv() { const t = now(); [523, 659, 784, 659].forEach((f, i) => tone(f, .12, "square", .035, t + i * .1)); },
    boom() { noise(.25, .18, 150, .7); tone(80, .2, "sine", .12, 0, 50); }, snore() { noise(.8, .04, 300, 2); },
    note(f) { tone(f, .5, "triangle", .08); tone(f * 2, .3, "sine", .02); }, cuckoo() { const t = now(); tone(784, .2, "sine", .08, t); tone(622, .3, "sine", .08, t + .25); tone(784, .2, "sine", .08, t + .7); tone(622, .3, "sine", .08, t + .95); },
    surprise() { const t = now(); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tone(f, .2, "square", .04, t + i * .07); tone(f / 2, .25, "triangle", .05, t + i * .07); }); },
    bubbles() { const t = now(); for (let i = 0; i < 6; i++) tone(rnd(600, 1200), .08, "sine", .04, t + i * .08, rnd(1300, 1800)); }, swing() { tone(330, .3, "sine", .03, 0, 380); },
    night() { const t = now(); [784, 659, 523, 392].forEach((f, i) => tone(f, .3, "sine", .05, t + i * .15)); }, day() { const t = now(); [392, 523, 659, 784].forEach((f, i) => tone(f, .25, "triangle", .05, t + i * .1)); }
  };
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find((v) => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let lastSay = 0;
  function say(t, force) { if (!canSpeak || muted || !trVoice) return; if (!force && clock - lastSay < .6) return; lastSay = clock; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.2; speechSynthesis.speak(u); } catch (e) {} }

  /* ---------- ev ---------- */
  const ROOMS = [
    { id: "yatak", n: "Yatak odası", x: 30, y: 70, w: 300, h: 240, floor: 310, wall: "#C8D8F8", wall2: "#B4C8F0", pat: "stripe" },
    { id: "cocuk", n: "Çocuk odası", x: 330, y: 70, w: 300, h: 240, floor: 310, wall: "#D4F0C4", wall2: "#BEE6AA", pat: "dots" },
    { id: "oyun", n: "Oyun odası", x: 630, y: 70, w: 300, h: 240, floor: 310, wall: "#FBE4C8", wall2: "#F4D0A8", pat: "stars" },
    { id: "mutfak", n: "Mutfak", x: 30, y: 330, w: 300, h: 240, floor: 570, wall: "#FFF2B8", wall2: "#F8E08A", pat: "tiles" },
    { id: "salon", n: "Salon", x: 330, y: 330, w: 300, h: 240, floor: 570, wall: "#FAD4DC", wall2: "#F4BCCA", pat: "flowers" },
    { id: "banyo", n: "Banyo", x: 630, y: 330, w: 300, h: 240, floor: 570, wall: "#CDF2F2", wall2: "#AEE4E6", pat: "tiles" }
  ];
  const roomAt = (x, y) => ROOMS.find((r) => x >= r.x && x < r.x + r.w && y >= r.y - 10 && y < r.floor + 20) || (y < 320 ? ROOMS[x < 330 ? 0 : x < 630 ? 1 : 2] : ROOMS[x < 330 ? 3 : x < 630 ? 4 : 5]);
  const R = Object.fromEntries(ROOMS.map((r) => [r.id, r]));
  const light = { yatak: true, cocuk: true, oyun: true, mutfak: true, salon: true, banyo: true };
  // oturma / yatma yerleri
  const SEATS = [
    { id: "yatak1", x: 82, y: 266, kind: "sleep" }, { id: "yatak2", x: 150, y: 266, kind: "sleep" },
    { id: "ranzaAlt", x: 400, y: 272, kind: "sleep" }, { id: "ranzaUst", x: 400, y: 186, kind: "sleep" }, { id: "besik", x: 510, y: 278, kind: "sleep", small: true },
    { id: "salincak", x: 750, y: 262, kind: "swing" },
    { id: "tabure", x: 292, y: 545, kind: "sit" },
    { id: "kanepe1", x: 395, y: 528, kind: "sit" }, { id: "kanepe2", x: 450, y: 528, kind: "sit" }, { id: "kanepe3", x: 505, y: 528, kind: "sit" },
    { id: "kuvet", x: 718, y: 548, kind: "bath" }
  ];
  // yüzeyler (eşyalar üstünde durur)
  const SURF = [{ x0: 255, x1: 325, y: 506 }, { x0: 195, x1: 248, y: 498 }, { x0: 120, x1: 190, y: 482 }, { x0: 862, x1: 922, y: 500 }, { x0: 546, x1: 622, y: 480 }, { x0: 556, x1: 626, y: 258 }];
  const floorAt = (x, y) => { let f = roomAt(x, y).floor; for (const s of SURF) if (x > s.x0 && x < s.x1 && y <= s.y + 4 && s.y < f) f = s.y; return f; };

  /* ---------- karakterler ---------- */
  const DEFS = {
    anne: { n: "Anne", h: 1, skin: "#F3C49B", hair: "#7A3E1E", style: "long", shirt: "#E85A7A", pants: "#5A4A8A" },
    baba: { n: "Baba", h: 1.08, skin: "#E8B48A", hair: "#3A2A1A", style: "short", shirt: "#3C82D8", pants: "#3A3A4A", must: true },
    enes: { n: "Enes", h: .88, skin: "#F3C49B", hair: "#5A3A1E", style: "spiky", shirt: "#F2A23A", pants: "#3A5A8A" },
    egemen: { n: "Egemen", h: .76, skin: "#F6CDA8", hair: "#8A5A2E", style: "short", shirt: "#4CAF50", pants: "#3A5A8A" },
    bebek: { n: "Bebek", h: .56, skin: "#F8D4B8", hair: "#C89A60", style: "curl", shirt: "#FFE680", pants: "#FFE680", baby: true },
    kedi: { n: "Kedi", pet: "cat", col: "#F2A65A" },
    kopek: { n: "Köpek", pet: "dog", col: "#C8A070" }
  };
  let chars = [], items = [], fx = [], pops = [], clock = 0, drag = null, surprise = null, album = false, dance = 0;
  const state = { fridge: 0, toy: 0, hat: 0, oven: -1, bubbles: false, tv: 0, tvOn: false, piano: 0, curtain: false, water: { mutfak: 0, banyo: 0 }, flush: 0, cuckoo: -99, drum: -99, scope: -99, ghost: -99, moon: -99, squirrel: -99, mouse: -99, frog: -99, kitten: -99, spider: -99, clown: -99, duck: false, sinkTap: 0 };
  function resetHouse() {
    chars = [];
    const add = (id, x, y, seat) => { const c = { id, d: DEFS[id], x, y, pose: "stand", seat: null, hat: null, vy: 0, eat: 0, wave: 0, held: false, t: Math.random() * 10, rot: 0 }; chars.push(c); if (seat) sitAt(c, SEATS.find((s) => s.id === seat), true); return c; };
    add("anne", 220, 570); add("baba", 0, 0, "kanepe2"); add("enes", 495, 310); add("egemen", 0, 0, "salincak"); add("bebek", 0, 0, "besik"); add("kedi", 560, 570); add("kopek", 70, 310);
    items = [];
    addItem("elma", 280, 506); addItem("top", 470, 310); addItem("ayicik", 600, 260);
  }
  function seatOcc(s) { return chars.find((c) => c.seat === s); }
  function sitAt(c, s, quiet) {
    if (c.seat) c.seat = null;
    c.seat = s; c.pose = s.kind === "sit" ? "sit" : s.kind; c.x = s.x; c.y = s.y; c.vy = 0;
    if (!quiet) { if (s.kind === "sleep") { sfx.sit(); say(sv.night ? "İyi geceler!" : "Uyku zamanı!"); } else if (s.kind === "bath") { sfx.bubbles(); state.bubbles = true; say("Banyo zamanı!"); } else if (s.kind === "swing") { sfx.swing(); say("Salıncak!"); } else sfx.sit(); }
    checkSleep();
  }
  /* ---------- eşyalar ---------- */
  const IDEF = {
    elma: { n: "Elma", food: true }, peynir: { n: "Peynir", food: true }, sut: { n: "Süt", food: true }, havuc: { n: "Havuç", food: true }, balik: { n: "Balık", food: true, cat: true }, kemik: { n: "Kemik", food: true, dog: true }, kurabiye: { n: "Kurabiye", food: true }, pasta: { n: "Pasta", food: true },
    tac: { n: "Taç", hat: true }, sapka: { n: "Şapka", hat: true }, cicek: { n: "Çiçek", hat: true }, gozluk: { n: "Gözlük", hat: true }, kovboy: { n: "Kovboy şapkası", hat: true },
    top: { n: "Top", ball: true }, ayicik: { n: "Ayıcık" }, araba: { n: "Araba" }
  };
  const FRIDGE = ["elma", "peynir", "sut", "havuc", "balik", "kemik", "kurabiye"], HATS = ["tac", "sapka", "cicek", "gozluk", "kovboy"], TOYS = ["top", "ayicik", "araba"];
  function addItem(k, x, y, vx, vy) { const it = { k, d: IDEF[k], x, y, vx: vx || 0, vy: vy || 0, held: false, rot: 0, t: clock }; items.push(it); return it; }

  /* ---------- sürprizler ---------- */
  const SUR = [
    { id: "fare", n: "Fare", hint: "Mutfakta küçük bir delik" }, { id: "guguk", n: "Guguk kuşu", hint: "Salondaki saat" }, { id: "yavru", n: "Kedi yavrusu", hint: "Kanepenin altı" },
    { id: "ordek", n: "Lastik ördek", hint: "Köpüklü küvet" }, { id: "kurbaga", n: "Kurbağa", hint: "Banyo lavabosu" }, { id: "hayalet", n: "Tatlı hayalet", hint: "Gece dolap" },
    { id: "ay", n: "Ay dede", hint: "Gece pencere" }, { id: "sincap", n: "Sincap", hint: "Gündüz çocuk odası penceresi" }, { id: "palyaco", n: "Kutudan palyaço", hint: "Oyuncak kutusu" },
    { id: "yildiz", n: "Kayan yıldız", hint: "Gece teleskop" }, { id: "orumcek", n: "Örümcek", hint: "Oyun odası köşesi" }, { id: "parti", n: "Doğum günü", hint: "Pasta masada" },
    { id: "uyku", n: "Herkes uyudu", hint: "Gece herkes yatakta" }, { id: "dans", n: "Dans partisi", hint: "Piyanoda çok çal" }
  ];
  function found(id) {
    const s = SUR.find((x) => x.id === id); const isNew = !sv.found[id];
    sv.found[id] = true; save();
    surprise = { s, t: clock, isNew };
    sfx.surprise(); say(s.n + "! " + (isNew ? "Sürpriz buldun!" : ""), true);
    for (let i = 0; i < 40; i++) fx.push({ k: "conf", x: 480, y: 260, vx: rnd(-300, 300), vy: rnd(-420, -120), t: clock, d: rnd(1.2, 2), col: pick(["#FF5A6A", "#FFD23F", "#5BB4EA", "#7CF07A", "#B98CFF"]) });
  }
  function checkSleep() {
    if (!sv.night) return;
    const humans = chars.filter((c) => !c.d.pet);
    if (humans.every((c) => c.pose === "sleep") && clock - (state.sleepT || -99) > 20) { state.sleepT = clock; setTimeout(() => found("uyku"), 800); }
  }

  /* ---------- dokunma hedefleri (mobilya) ---------- */
  const TAPS = [
    { x: 40, y: 430, w: 66, h: 140, n: "Buzdolabı", fn: () => { state.fridgeOpen = clock; const k = FRIDGE[state.fridge++ % FRIDGE.length]; addItem(k, 95, 470, rnd(80, 160), -260); sfx.pop(); say(IDEF[k].n + "!"); } },
    { x: 104, y: 548, w: 18, h: 22, n: "Delik", fn: () => { state.mouse = clock; found("fare"); } },
    { x: 120, y: 500, w: 70, h: 70, n: "Fırın", fn: () => { if (state.oven >= 0) return; state.oven = clock; sfx.click(); say("Fırın ısınıyor!"); } },
    { x: 195, y: 470, w: 52, h: 34, n: "Lavabo", fn: () => { state.water.mutfak = clock; sfx.water(); say("Su!"); } },
    { x: 346, y: 470, w: 26, h: 100, n: "Lamba", fn: () => toggleLight("salon") },
    { x: 425, y: 360, w: 50, h: 70, n: "Saat", fn: () => { state.cuckoo = clock; sfx.cuckoo(); found("guguk"); } },
    { x: 380, y: 548, w: 150, h: 20, n: "Kanepe altı", fn: () => { state.kitten = clock; sfx.meow(); found("yavru"); } },
    { x: 548, y: 402, w: 72, h: 66, n: "Televizyon", fn: () => { state.tvOn = true; state.tv = (state.tv + 1) % 4; sfx.tv(); say(["Balıklar!", "Çizgi film!", "Futbol!", "Uzay!"][state.tv]); } },
    { x: 645, y: 505, w: 145, h: 65, n: "Küvet", fn: () => { state.bubbles = !state.bubbles; sfx.bubbles(); if (state.bubbles) { say("Köpük!"); if (!state.duck) { state.duck = true; found("ordek"); } } } },
    { x: 800, y: 496, w: 52, h: 74, n: "Klozet", fn: () => { state.flush = clock; sfx.flush(); say("Şırrr!"); } },
    { x: 862, y: 470, w: 60, h: 34, n: "Lavabo", fn: () => { state.water.banyo = clock; sfx.water(); if (clock - state.frog > 30) { state.frog = clock; found("kurbaga"); } } },
    { x: 240, y: 140, w: 82, h: 170, n: "Dolap", fn: () => { state.wardrobe = clock; if (sv.night && clock - state.ghost > 20) { state.ghost = clock; found("hayalet"); return; } const k = HATS[state.hat++ % HATS.length]; addItem(k, 280, 230, rnd(-160, -60), -200); sfx.pop(); say(IDEF[k].n + "!"); } },
    { x: 100, y: 92, w: 90, h: 76, n: "Pencere", fn: () => { if (sv.night) { state.moon = clock; found("ay"); } else { state.curtain = !state.curtain; sfx.click(); } } },
    { x: 470, y: 92, w: 76, h: 70, n: "Pencere", fn: () => { if (!sv.night) { state.squirrel = clock; found("sincap"); } else { sfx.click(); say("Yıldızlar!"); } } },
    { x: 558, y: 258, w: 66, h: 52, n: "Oyuncak kutusu", fn: () => { state.toyT = clock; state.toy++; if (state.toy % 4 === 0) { state.clown = clock; found("palyaco"); return; } const k = TOYS[state.toy % 3]; addItem(k, 575, 250, rnd(-280, -180), -320); sfx.pop(); say(IDEF[k].n + "!"); } },
    { x: 645, y: 200, w: 60, h: 110, n: "Teleskop", fn: () => { if (sv.night) { state.scope = clock; found("yildiz"); } else { sfx.click(); say("Gece bakınca yıldız görürsün!"); } } },
    { x: 790, y: 262, w: 54, h: 48, n: "Davul", fn: () => { state.drum = clock; sfx.boom(); } },
    { x: 852, y: 226, w: 74, h: 84, n: "Piyano", fn: (x) => { const k = clamp(Math.floor((x - 856) / 66 * 8), 0, 7); sfx.note([523, 587, 659, 698, 784, 880, 988, 1047][k]); state.key = { k, t: clock }; state.piano++; if (state.piano % 10 === 0) { dance = clock; found("dans"); } } },
    { x: 880, y: 74, w: 48, h: 44, n: "Örümcek ağı", fn: () => { state.spider = clock; found("orumcek"); } }
  ];
  // her odanın tavan lambası
  for (const r of ROOMS) TAPS.push({ x: r.x + r.w / 2 - 22, y: r.y, w: 44, h: 46, n: "Lamba", fn: () => toggleLight(r.id) });
  function toggleLight(id) { light[id] = !light[id]; sfx.click(); }

  /* ---------- güncelleme ---------- */
  function update(dt) {
    clock += dt;
    // fırın
    if (state.oven >= 0 && clock - state.oven > 3) { state.oven = -1; sfx.ding(); addItem("pasta", 155, 470, 0, -120); say("Pasta pişti!"); }
    for (const c of chars) {
      c.t += dt; c.eat = Math.max(0, c.eat - dt); c.wave = Math.max(0, c.wave - dt);
      if (c.held) continue;
      if (!c.seat) { const f = floorAt(c.x, c.y - 2); c.vy += 1600 * dt; c.y += c.vy * dt; if (c.y >= f) { if (c.vy > 300) sfx.drop(); c.y = f; c.vy = 0; } c.pose = "stand"; }
      if (dance && clock - dance < 6 && c.pose === "stand") c.danceK = Math.sin(clock * 10 + c.x); else c.danceK = 0;
    }
    for (const it of items) {
      if (it.held) continue;
      const f = floorAt(it.x, it.y - 2);
      it.vy += 1400 * dt; it.x += it.vx * dt; it.y += it.vy * dt;
      const rm = it.rm || (it.rm = roomAt(it.x, it.y - 5)); if (it.x < rm.x + 12) { it.x = rm.x + 12; it.vx = Math.abs(it.vx) * .5; } if (it.x > rm.x + rm.w - 12) { it.x = rm.x + rm.w - 12; it.vx = -Math.abs(it.vx) * .5; }
      if (it.y >= f) { it.y = f; if (it.d.ball && it.vy > 120) { it.vy = -it.vy * .6; sfx.drop(); } else { it.vy = 0; } it.vx *= Math.pow(it.d.ball ? .5 : .02, dt); }
      if (it.d.ball) it.rot += it.vx * dt / 14;
      it.vx *= Math.pow(.9, dt);
    }
    // pasta masada → parti
    const cake = items.find((i) => i.k === "pasta" && !i.held && i.x > 255 && i.x < 325 && Math.abs(i.y - 506) < 3);
    if (cake && clock - (state.partyT || -99) > 15) { state.partyT = clock; found("parti"); dance = clock; }
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; if (clock - f.t > f.d) { fx.splice(i, 1); continue; } if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 500 * dt; } }
    for (let i = pops.length - 1; i >= 0; i--) if (clock - pops[i].t > 1.4) pops.splice(i, 1);
    if (Math.random() < dt * .7) { const s = chars.filter((c) => c.pose === "sleep"); if (s.length) { const c = pick(s); fx.push({ k: "z", x: c.x + 20, y: c.y - 20, t: clock, d: 2 }); } }
    if (state.bubbles && Math.random() < dt * 6) fx.push({ k: "bub", x: rnd(655, 780), y: 515, t: clock, d: 2, r: rnd(4, 10) });
    if (surprise && clock - surprise.t > 3.2) surprise = null;
  }

  /* ---------- çizim yardımcıları ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function txt(s, x, y, size, col, align, stroke) { ctx.font = "700 " + size + "px Fredoka, Rubik, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle"; if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = "rgba(60,40,30,.7)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  const OL = "#5A3A2A";
  function box(x, y, w, h, col, r) { rr(x, y, w, h, r || 4); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); }
  function circ(x, y, r, col, stroke) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); if (stroke !== false) { ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); } }

  /* ---------- ev çizimi ---------- */
  function drawSky() {
    const n = sv.night, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, n ? "#1A2050" : "#8ED4F8"); g.addColorStop(1, n ? "#3A3A7A" : "#D8F2FF"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (n) { ctx.fillStyle = "#fff"; for (let i = 0; i < 40; i++) { const x = (i * 137) % W, y = (i * 53) % 90; ctx.globalAlpha = .5 + .5 * Math.sin(clock * 2 + i); ctx.fillRect(x, y, 2, 2); } ctx.globalAlpha = 1; }
    ctx.fillStyle = "#7CC05A"; ctx.fillRect(0, 590, W, 10);
  }
  function wallPattern(r) {
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.floor - r.y); ctx.clip();
    ctx.fillStyle = r.wall; ctx.fillRect(r.x, r.y, r.w, r.floor - r.y);
    ctx.fillStyle = r.wall2; ctx.strokeStyle = r.wall2;
    if (r.pat === "stripe") for (let x = r.x; x < r.x + r.w; x += 24) ctx.fillRect(x, r.y, 10, r.h);
    else if (r.pat === "dots") for (let y = r.y + 12; y < r.floor; y += 26) for (let x = r.x + ((y / 26) % 2 ? 12 : 0); x < r.x + r.w; x += 26) { ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); }
    else if (r.pat === "stars") for (let y = r.y + 16; y < r.floor; y += 34) for (let x = r.x + ((y / 34) % 2 ? 18 : 0); x < r.x + r.w; x += 36) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? 2.5 : 6; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.fill(); }
    else if (r.pat === "tiles") { ctx.lineWidth = 1.5; for (let y = r.y + (r.floor - r.y) * .45; y < r.floor; y += 22) { ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); ctx.stroke(); } for (let x = r.x; x < r.x + r.w; x += 22) { ctx.beginPath(); ctx.moveTo(x, r.y + (r.floor - r.y) * .45); ctx.lineTo(x, r.floor); ctx.stroke(); } }
    else if (r.pat === "flowers") for (let y = r.y + 20; y < r.floor; y += 40) for (let x = r.x + ((y / 40) % 2 ? 20 : 0); x < r.x + r.w; x += 40) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 0, TAU); ctx.fill(); } }
    // süpürgelik
    ctx.fillStyle = "rgba(120,80,50,.35)"; ctx.fillRect(r.x, r.floor - 8, r.w, 8);
    ctx.restore();
  }
  function drawHouse() {
    // çatı
    ctx.fillStyle = "#C84A3A"; ctx.beginPath(); ctx.moveTo(8, 72); ctx.lineTo(200, 6); ctx.lineTo(760, 6); ctx.lineTo(952, 72); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#9A3020"; ctx.lineWidth = 2; for (let y = 18; y < 72; y += 12) { const k = (y - 6) / 66, x0 = lerp(200, 8, k), x1 = lerp(760, 952, k); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
    ctx.fillStyle = "#8A4A3A"; ctx.fillRect(650, -4, 40, 40); ctx.fillStyle = "#6A3A2A"; ctx.fillRect(644, -4, 52, 8);
    if (!sv.night) { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(670 + Math.sin(clock) * 3, -10 - (clock * 10) % 20, 8, 0, TAU); ctx.fill(); }
    // dış duvar
    ctx.fillStyle = "#F6E2C0"; ctx.fillRect(20, 70, 920, 520);
    for (const r of ROOMS) wallPattern(r);
    // döşemeler
    ctx.fillStyle = "#B07A4A"; ctx.fillRect(20, 310, 920, 20); ctx.fillRect(20, 570, 920, 20);
    ctx.fillStyle = "#8A5A30"; for (let x = 20; x < 940; x += 46) { ctx.fillRect(x, 312, 2, 16); ctx.fillRect(x + 23, 572, 2, 16); }
    ctx.fillStyle = "#E8CCA0"; ctx.fillRect(20, 70, 10, 520); ctx.fillRect(930, 70, 10, 520); ctx.fillRect(326, 70, 8, 240); ctx.fillRect(626, 70, 8, 240); ctx.fillRect(326, 330, 8, 240); ctx.fillRect(626, 330, 8, 240);
    // merdiven izlenimi (salon-çocuk odası arası yok; dekor)
  }
  function lampAt(r) {
    const x = r.x + r.w / 2, y = r.y; const on = light[r.id];
    ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 18); ctx.stroke();
    ctx.fillStyle = ["#F2A65A", "#7CC0E8", "#B98CFF", "#F28A8A", "#FFD23F", "#7CD8C8"][ROOMS.indexOf(r)]; ctx.beginPath(); ctx.moveTo(x - 18, y + 34); ctx.lineTo(x - 8, y + 18); ctx.lineTo(x + 8, y + 18); ctx.lineTo(x + 18, y + 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (on && sv.night) { const g = ctx.createRadialGradient(x, y + 36, 4, x, y + 60, 150); g.addColorStop(0, "rgba(255,240,170,.45)"); g.addColorStop(1, "rgba(255,240,170,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 16, y + 34); ctx.lineTo(x + 16, y + 34); ctx.lineTo(x + 120, r.floor); ctx.lineTo(x - 120, r.floor); ctx.closePath(); ctx.fill(); }
    circ(x, y + 36, 5, on ? "#FFF2A0" : "#C8C0B0");
  }
  function drawFurniture() {
    const n = sv.night;
    // --- yatak odası
    // pencere
    win(100, 92, 90, 76, state.curtain, n, () => { if (n && clock - state.moon < 4) { circ(145, 130, 22, "#FFF2B8"); ctx.fillStyle = "#3A2A1A"; ctx.beginPath(); ctx.arc(138, 126, 2.5, 0, TAU); ctx.arc(152, 126, 2.5, 0, TAU); ctx.fill(); ctx.strokeStyle = "#3A2A1A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(145, 134, 8, .2, Math.PI - .2); ctx.stroke(); } else if (n) { circ(165, 112, 10, "#FFF2B8", false); } else { circ(170, 110, 10, "#FFE066", false); } });
    // büyük yatak
    box(46, 236, 16, 74, "#8A5A30"); box(212, 256, 12, 54, "#8A5A30");
    box(56, 262, 160, 30, "#FFFFFF", 8); box(56, 276, 160, 22, "#7CA8E8", 6);
    box(64, 252, 40, 16, "#FFF6E0", 8); box(128, 252, 40, 16, "#FFF6E0", 8);
    // dolap
    box(240, 140, 82, 170, "#C8925A"); ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(281, 144); ctx.lineTo(281, 300); ctx.stroke(); circ(274, 220, 3, "#FFD23F"); circ(288, 220, 3, "#FFD23F");
    if (state.wardrobe && clock - state.wardrobe < .4) { ctx.fillStyle = "#3A2A1A"; ctx.fillRect(282, 146, 36, 150); }
    if (clock - state.ghost < 3.5) ghost(281, 200 - (clock - state.ghost) * 10);
    // --- çocuk odası
    win(470, 92, 76, 70, false, n, () => { if (!n && clock - state.squirrel < 4) squirrel(508, 140); });
    // ranza
    box(342, 150, 10, 160, "#5AA0D8"); box(452, 150, 10, 160, "#5AA0D8");
    box(350, 190, 104, 14, "#FFFFFF", 6); box(350, 198, 104, 12, "#F2A65A", 5);
    box(350, 276, 104, 14, "#FFFFFF", 6); box(350, 284, 104, 12, "#7CC05A", 5);
    ctx.strokeStyle = "#5AA0D8"; ctx.lineWidth = 4; for (let y = 210; y < 300; y += 16) { ctx.beginPath(); ctx.moveTo(436, y); ctx.lineTo(452, y); ctx.stroke(); }
    // beşik
    box(476, 282, 70, 18, "#FFE0E8", 6); ctx.strokeStyle = "#E88AA8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(472, 300); ctx.lineTo(472, 252); ctx.moveTo(550, 300); ctx.lineTo(550, 252); ctx.stroke();
    // oyuncak kutusu
    const tb = state.toyT && clock - state.toyT < .3 ? -8 : 0;
    box(558, 268, 66, 42, "#E8463F"); box(554, 258 + tb, 74, 14, "#FFD23F"); txt("★", 591, 290, 16, "#FFD23F");
    if (clock - state.clown < 3.5) clown(591, 258 - Math.min(1, (clock - state.clown) * 3) * 40);
    // --- oyun odası
    win(650, 92, 60, 60, false, n, () => { if (n && clock - state.scope < 3) { const k = (clock - state.scope) / 3; ctx.strokeStyle = "#FFF6A0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(655 + k * 60, 100 + k * 30); ctx.lineTo(645 + k * 60, 95 + k * 30); ctx.stroke(); } }, true);
    // teleskop
    ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(660, 310); ctx.lineTo(675, 250); ctx.lineTo(690, 310); ctx.stroke();
    ctx.save(); ctx.translate(675, 250); ctx.rotate(-.7); box(-8, -40, 16, 52, "#5A6AB8", 5); box(-10, -46, 20, 10, "#3A4A8A", 3); ctx.restore();
    // salıncak ipleri
    const sw = Math.sin(clock * 2) * .18, sOcc = seatOcc(SEATS[5]);
    ctx.save(); ctx.translate(750, 70); ctx.rotate(sOcc ? sw : 0); ctx.strokeStyle = "#8A5A30"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, 192); ctx.moveTo(22, 0); ctx.lineTo(22, 192); ctx.stroke(); box(-28, 190, 56, 8, "#C8925A", 3); ctx.restore();
    // davul
    const db = clock - state.drum < .2 ? 3 : 0; box(790, 270 + db, 54, 40, "#E8463F", 6); ctx.fillStyle = "#FFF6E0"; ctx.beginPath(); ctx.ellipse(817, 270 + db, 27, 7, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(792, 280); ctx.lineTo(842, 300); ctx.moveTo(842, 280); ctx.lineTo(792, 300); ctx.stroke();
    // piyano
    box(852, 226, 74, 84, "#3A2A3A"); box(856, 262, 66, 16, "#FFFFFF", 2);
    for (let k = 0; k < 8; k++) { if (state.key && state.key.k === k && clock - state.key.t < .25) { ctx.fillStyle = "#FFD23F"; ctx.fillRect(856 + k * 8.25, 262, 8, 16); } ctx.strokeStyle = "#8A8A8A"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(856 + k * 8.25, 262); ctx.lineTo(856 + k * 8.25, 278); ctx.stroke(); }
    for (const k of [1, 2, 4, 5, 6]) { ctx.fillStyle = "#1A1A1A"; ctx.fillRect(853 + k * 8.25, 262, 5, 9); }
    // örümcek ağı
    ctx.strokeStyle = "rgba(90,90,110,.6)"; ctx.lineWidth = 1.2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(928, 72); ctx.lineTo(928 - Math.cos(i * .39) * 46, 72 + Math.sin(i * .39) * 46); ctx.stroke(); } for (let r2 = 12; r2 < 46; r2 += 11) { ctx.beginPath(); ctx.arc(928, 72, r2, Math.PI / 2, Math.PI); ctx.stroke(); }
    if (clock - state.spider < 4) { const yy = 80 + Math.min(1, (clock - state.spider) * 2) * 50; ctx.strokeStyle = "#5A5A6A"; ctx.beginPath(); ctx.moveTo(905, 72); ctx.lineTo(905, yy); ctx.stroke(); circ(905, yy + 8, 8, "#3A3A4A"); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(902, yy + 6, 2.5, 0, TAU); ctx.arc(908, yy + 6, 2.5, 0, TAU); ctx.fill(); ctx.strokeStyle = "#3A3A4A"; ctx.lineWidth = 2; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(905 + s * 6, yy + 6 + k * 3); ctx.lineTo(905 + s * 15, yy + 2 + k * 6); ctx.stroke(); } }
    // --- mutfak
    const fo = state.fridgeOpen && clock - state.fridgeOpen < .5;
    box(40, 430, 66, 140, "#E8F4FF", 8); ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(42, 480); ctx.lineTo(104, 480); ctx.stroke(); ctx.fillStyle = "#8A9AAA"; ctx.fillRect(94, 445, 4, 22); ctx.fillRect(94, 495, 4, 30);
    if (fo) { ctx.fillStyle = "#FFFDE0"; ctx.fillRect(44, 484, 58, 82); }
    // fare deliği
    ctx.fillStyle = "#3A2A1A"; ctx.beginPath(); ctx.moveTo(106, 570); ctx.lineTo(106, 558); ctx.arc(113, 558, 7, Math.PI, 0); ctx.lineTo(120, 570); ctx.fill();
    if (clock - state.mouse < 3) mouse(113 + Math.min(1, (clock - state.mouse) * 2) * 40, 568);
    // ocak / fırın
    box(120, 482, 70, 88, "#F4F4F8"); box(128, 506, 54, 40, "#3A3A4A", 4);
    if (state.oven >= 0) { ctx.fillStyle = "rgba(255,140,40," + (.5 + .3 * Math.sin(clock * 8)) + ")"; ctx.fillRect(131, 509, 48, 34); }
    circ(140, 490, 4, "#3A3A4A", false); circ(170, 490, 4, "#3A3A4A", false);
    box(132, 462, 34, 20, "#C83A3A", 5); ctx.fillStyle = "rgba(255,255,255,.6)"; if (Math.sin(clock * 3) > 0) { ctx.beginPath(); ctx.arc(144, 456 - (clock * 20) % 14, 4, 0, TAU); ctx.fill(); }
    // lavabo tezgâhı
    box(195, 498, 54, 72, "#7CC0A8"); ctx.fillStyle = "#C8E8F0"; ctx.fillRect(203, 498, 38, 6); ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(222, 498); ctx.lineTo(222, 478); ctx.lineTo(232, 478); ctx.stroke();
    if (clock - state.water.mutfak < 1.5) { ctx.fillStyle = "rgba(90,180,240,.8)"; ctx.fillRect(230, 480, 4, 18); }
    // masa ve tabure
    box(255, 506, 70, 10, "#C8925A", 3); ctx.fillStyle = "#8A5A30"; ctx.fillRect(262, 516, 6, 54); ctx.fillRect(312, 516, 6, 54);
    box(274, 548, 36, 8, "#E8A060", 3); ctx.fillStyle = "#8A5A30"; ctx.fillRect(278, 556, 4, 14); ctx.fillRect(302, 556, 4, 14);
    // --- salon
    // ayaklı lamba
    ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(359, 570); ctx.lineTo(359, 486); ctx.stroke(); ctx.fillStyle = light.salon ? "#FFE8A0" : "#D8C8A8"; ctx.beginPath(); ctx.moveTo(346, 492); ctx.lineTo(352, 470); ctx.lineTo(366, 470); ctx.lineTo(372, 492); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
    // guguklu saat
    box(430, 366, 40, 54, "#8A5A30", 4); ctx.fillStyle = "#8A5A30"; ctx.beginPath(); ctx.moveTo(424, 370); ctx.lineTo(450, 350); ctx.lineTo(476, 370); ctx.fill(); ctx.stroke(); circ(450, 396, 14, "#FFF6E0");
    ctx.strokeStyle = OL; ctx.beginPath(); ctx.moveTo(450, 396); ctx.lineTo(450 + Math.cos(clock * .5) * 10, 396 + Math.sin(clock * .5) * 10); ctx.moveTo(450, 396); ctx.lineTo(450, 388); ctx.stroke();
    if (clock - state.cuckoo < 2) { const o = Math.min(1, (clock - state.cuckoo) * 4) * 16; bird(450, 372 - o * .3, o); }
    // kanepe
    box(372, 490, 168, 34, "#E85A7A", 10); box(366, 510, 22, 48, "#D8486A", 8); box(524, 510, 22, 48, "#D8486A", 8); box(380, 520, 152, 26, "#F27A92", 8);
    ctx.fillStyle = "#8A5A30"; ctx.fillRect(382, 556, 8, 14); ctx.fillRect(522, 556, 8, 14);
    if (clock - state.kitten < 3) kitten(455, 566);
    // televizyon
    box(546, 480, 76, 90, "#8A5A30"); box(548, 402, 72, 66, "#2A2A3A", 6);
    if (state.tvOn) tvScreen(552, 406, 64, 56);
    // --- banyo
    // ayna
    box(866, 412, 52, 52, "#C8E8F8", 20); ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(876, 420, 6, 30);
    // lavabo
    box(862, 500, 60, 12, "#FFFFFF", 5); box(880, 512, 24, 58, "#F0F0F4", 3); ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(892, 500); ctx.lineTo(892, 486); ctx.lineTo(900, 486); ctx.stroke();
    if (clock - state.water.banyo < 1.5) { ctx.fillStyle = "rgba(90,180,240,.8)"; ctx.fillRect(898, 488, 4, 12); }
    if (clock - state.frog < 3.5) frog(892, 496 - Math.abs(Math.sin((clock - state.frog) * 5)) * 20);
    // klozet
    box(806, 470, 36, 34, "#FFFFFF", 5); box(802, 520, 46, 18, "#FFFFFF", 8); box(810, 536, 30, 34, "#F0F0F4", 4); circ(834, 478, 3, "#C8C8D8", false);
    if (clock - state.flush < 1.2) { ctx.strokeStyle = "rgba(90,180,240,.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(825, 528, 8 + (clock - state.flush) * 6, clock * 10, clock * 10 + 4); ctx.stroke(); }
    // küvetin arkası
    box(646, 515, 144, 55, "#FFFFFF", 14);
  }
  function drawFront() {
    // küvet ön yüzü (yıkanan karakterin önünde)
    ctx.fillStyle = "#F4FAFF"; rr(646, 530, 144, 40, 12); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#F2C94C"; for (const x of [660, 776]) { ctx.fillRect(x - 3, 566, 6, 6); }
    if (state.bubbles) { for (let i = 0; i < 12; i++) circ(656 + i * 11.5, 530 + Math.sin(clock * 2 + i) * 2, 9, "rgba(255,255,255,.95)", false); if (state.duck) duck(760 + Math.sin(clock) * 6, 522); }
    // beşik parmaklıkları
    ctx.strokeStyle = "#E88AA8"; ctx.lineWidth = 2.5; for (let x = 480; x < 548; x += 10) { ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 268); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(472, 268); ctx.lineTo(550, 268); ctx.stroke();
    // yorganlar
    for (const s of SEATS) { const c = seatOcc(s); if (!c || s.kind !== "sleep" || c.d.pet) continue; const big = s.id.startsWith("yatak"); ctx.fillStyle = big ? "#7CA8E8" : s.id === "besik" ? "#FFC8D8" : s.id === "ranzaUst" ? "#F2A65A" : "#7CC05A"; rr(s.x + 8, s.y - 16, big ? 44 : s.small ? 30 : 44, 22, 9); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function win(x, y, w, h, curtain, n, inner, round) {
    ctx.save(); if (round) { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, TAU); } else { ctx.beginPath(); ctx.rect(x, y, w, h); }
    ctx.fillStyle = n ? "#2A3070" : "#A8E0FF"; ctx.fill(); ctx.clip(); inner(); ctx.restore();
    ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 6; if (round) { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.lineWidth = 3; ctx.stroke(); return; }
    ctx.strokeRect(x, y, w, h); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
    ctx.fillStyle = "#E85A7A"; const cw = curtain ? w / 2 : 12; ctx.fillRect(x - 6, y - 6, cw, h + 12); ctx.fillRect(x + w + 6 - cw, y - 6, cw, h + 12);
  }
  function tvScreen(x, y, w, h) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const ch = state.tv;
    if (ch === 0) { ctx.fillStyle = "#3A8AD8"; ctx.fillRect(x, y, w, h); for (let i = 0; i < 3; i++) { const fx2 = x + ((clock * 30 + i * 30) % (w + 20)) - 10, fy = y + 14 + i * 16; ctx.fillStyle = ["#FF8A2A", "#FFD23F", "#FF5A8A"][i]; ctx.beginPath(); ctx.ellipse(fx2, fy, 8, 5, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(fx2 - 7, fy); ctx.lineTo(fx2 - 13, fy - 5); ctx.lineTo(fx2 - 13, fy + 5); ctx.fill(); } }
    else if (ch === 1) { ctx.fillStyle = "#FFE680"; ctx.fillRect(x, y, w, h); const bx = x + w / 2 + Math.sin(clock * 3) * 14; circ(bx, y + h / 2 + Math.abs(Math.sin(clock * 6)) * -8, 12, "#FF8AA8"); ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(bx - 4, y + h / 2 - 3, 2, 0, TAU); ctx.arc(bx + 4, y + h / 2 - 3, 2, 0, TAU); ctx.fill(); }
    else if (ch === 2) { ctx.fillStyle = "#4CAF50"; ctx.fillRect(x, y, w, h); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.strokeRect(x + 4, y + 4, w - 8, h - 8); ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke(); circ(x + w / 2 + Math.sin(clock * 2) * 24, y + h / 2 + Math.cos(clock * 3) * 12, 4, "#fff", false); }
    else { ctx.fillStyle = "#1A1A40"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#fff"; for (let i = 0; i < 12; i++) ctx.fillRect(x + (i * 17) % w, y + (i * 11) % h, 1.5, 1.5); ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(clock); circ(18, 0, 6, "#F2A65A", false); ctx.restore(); circ(x + w / 2, y + h / 2, 9, "#5AB4EA", false); }
    ctx.restore();
  }
  /* ---------- küçük yaratıklar ---------- */
  function mouse(x, y) { ctx.fillStyle = "#9A9AAA"; ctx.beginPath(); ctx.ellipse(x, y - 6, 10, 6, 0, 0, TAU); ctx.fill(); circ(x - 8, y - 12, 4, "#B8B8C8", false); circ(x + 9, y - 8, 1.5, "#000", false); ctx.strokeStyle = "#C8A8A8"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 10, y - 4); ctx.quadraticCurveTo(x - 22, y - 2, x - 24, y - 10); ctx.stroke(); }
  function bird(x, y, o) { circ(x, y, 7, "#FFD23F"); ctx.fillStyle = "#F2803A"; ctx.beginPath(); ctx.moveTo(x - 3, y + 1); ctx.lineTo(x - 3 - o * .3, y + 3); ctx.lineTo(x - 3, y + 5); ctx.fill(); circ(x + 1, y - 2, 1.5, "#000", false); }
  function kitten(x, y) { ctx.fillStyle = "#F8C890"; ctx.beginPath(); ctx.ellipse(x, y - 5, 10, 6, 0, 0, TAU); ctx.fill(); circ(x - 9, y - 9, 6, "#F8C890", false); ctx.beginPath(); ctx.moveTo(x - 14, y - 13); ctx.lineTo(x - 13, y - 19); ctx.lineTo(x - 9, y - 14); ctx.moveTo(x - 7, y - 14); ctx.lineTo(x - 4, y - 19); ctx.lineTo(x - 4, y - 12); ctx.fill(); circ(x - 11, y - 10, 1.3, "#000", false); circ(x - 6, y - 10, 1.3, "#000", false); }
  function ghost(x, y) { ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.beginPath(); ctx.arc(x, y, 18, Math.PI, 0); ctx.lineTo(x + 18, y + 22); for (let i = 0; i < 4; i++) ctx.lineTo(x + 18 - (i + .5) * 9, y + 22 - (i % 2 ? 0 : 6)); ctx.lineTo(x - 18, y + 22); ctx.fill(); ctx.fillStyle = "#3A3A5A"; ctx.beginPath(); ctx.arc(x - 6, y - 2, 3, 0, TAU); ctx.arc(x + 6, y - 2, 3, 0, TAU); ctx.fill(); ctx.strokeStyle = "#3A3A5A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 5, 5, .2, Math.PI - .2); ctx.stroke(); }
  function squirrel(x, y) { ctx.fillStyle = "#C8743A"; ctx.beginPath(); ctx.ellipse(x - 12, y - 14, 9, 16, -.4, 0, TAU); ctx.fill(); circ(x, y - 6, 10, "#D8844A", false); circ(x + 4, y - 18, 7, "#D8844A", false); circ(x + 6, y - 19, 1.5, "#000", false); ctx.fillStyle = "#8A5A30"; ctx.beginPath(); ctx.arc(x + 9, y - 6, 4, 0, TAU); ctx.fill(); }
  function clown(x, y) { ctx.strokeStyle = "#8A8A9A"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(x + (i % 2 ? 6 : -6), y + 14 + i * 5); ctx.stroke(); circ(x, y, 13, "#FFF6E0"); circ(x, y + 2, 4, "#E8463F", false); circ(x - 5, y - 4, 2, "#000", false); circ(x + 5, y - 4, 2, "#000", false); ctx.fillStyle = "#7CC05A"; ctx.beginPath(); ctx.moveTo(x - 10, y - 9); ctx.lineTo(x, y - 30); ctx.lineTo(x + 10, y - 9); ctx.fill(); circ(x, y - 30, 4, "#FFD23F", false); }
  function frog(x, y) { ctx.fillStyle = "#5AC85A"; ctx.beginPath(); ctx.ellipse(x, y, 13, 9, 0, 0, TAU); ctx.fill(); circ(x - 6, y - 8, 5, "#5AC85A", false); circ(x + 6, y - 8, 5, "#5AC85A", false); circ(x - 6, y - 8, 2.2, "#000", false); circ(x + 6, y - 8, 2.2, "#000", false); ctx.strokeStyle = "#2A6A2A"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 6, .2, Math.PI - .2); ctx.stroke(); }
  function duck(x, y) { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.ellipse(x, y, 12, 8, 0, 0, TAU); ctx.fill(); circ(x + 8, y - 9, 7, "#FFD23F", false); ctx.fillStyle = "#F2803A"; ctx.beginPath(); ctx.moveTo(x + 14, y - 9); ctx.lineTo(x + 21, y - 7); ctx.lineTo(x + 14, y - 5); ctx.fill(); circ(x + 10, y - 11, 1.4, "#000", false); }

  /* ---------- karakter çizimi ---------- */
  function human(c) {
    const D = c.d, k = D.h, pose = c.pose, t = c.t;
    if (pose === "sleep" && !c.held) { sleepHead(c); return; }
    ctx.save(); ctx.translate(c.x, c.y);
    if (c.held) { ctx.rotate(Math.sin(t * 6) * .12); }
    if (pose === "sleep") { ctx.translate(14, -4); ctx.rotate(-Math.PI / 2); ctx.translate(0, 40 * k); }
    if (pose === "swing") { ctx.translate(-c.x, -c.y); ctx.translate(750, 70); ctx.rotate(Math.sin(clock * 2) * .18); ctx.translate(0, 192); }
    const legH = pose === "stand" ? 34 * k : 16 * k, hip = pose === "stand" ? -34 * k : 0;
    const bob = pose === "stand" && !c.held ? (c.danceK ? -Math.abs(c.danceK) * 8 : Math.sin(t * 2) * .8) : 0;
    ctx.translate(0, bob + (c.wave > 0 && pose === "stand" ? -Math.abs(Math.sin(c.wave * 12)) * 10 : 0));
    // bacaklar
    if (!D.baby) { const sp = c.held ? Math.sin(t * 8) * 4 : 0; ctx.fillStyle = D.pants; rr(-11 * k, hip, 9 * k, legH, 3); ctx.fill(); rr(2 * k, hip, 9 * k, legH, 3); ctx.fill(); ctx.fillStyle = "#3A2A2A"; rr(-12 * k + sp, hip + legH - 5, 12 * k, 6, 3); ctx.fill(); rr(1 * k - sp, hip + legH - 5, 12 * k, 6, 3); ctx.fill(); }
    else { ctx.fillStyle = D.shirt; rr(-12 * k, hip, 24 * k, legH, 6); ctx.fill(); }
    // gövde
    const bodyH = 34 * k, by = hip - bodyH;
    ctx.fillStyle = D.shirt; rr(-15 * k, by, 30 * k, bodyH + 4, 8 * k); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    // kollar
    const wave = c.wave > 0 || c.held || c.danceK; ctx.strokeStyle = D.shirt; ctx.lineWidth = 8 * k; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-14 * k, by + 6 * k); ctx.lineTo(-20 * k, wave ? by - 14 * k + Math.sin(t * 12) * 4 : by + 26 * k); ctx.moveTo(14 * k, by + 6 * k);
    const eating = c.eat > 0; ctx.lineTo(eating ? 6 * k : 20 * k, wave ? by - 14 * k - Math.sin(t * 12) * 4 : eating ? by - 8 * k : by + 26 * k); ctx.stroke(); ctx.lineCap = "butt";
    ctx.fillStyle = D.skin; ctx.beginPath(); ctx.arc(-20 * k, wave ? by - 16 * k + Math.sin(t * 12) * 4 : by + 28 * k, 4.5 * k, 0, TAU); ctx.arc(eating ? 6 * k : 20 * k, wave ? by - 16 * k - Math.sin(t * 12) * 4 : eating ? by - 10 * k : by + 28 * k, 4.5 * k, 0, TAU); ctx.fill();
    // kafa
    const hy = by - 15 * k, hr = (D.baby ? 17 : 15) * k;
    if (D.style === "long") { ctx.fillStyle = D.hair; rr(-hr - 2, hy - 4, hr * 2 + 4, hr + 22 * k, 8); ctx.fill(); }
    ctx.fillStyle = D.skin; ctx.beginPath(); ctx.arc(0, hy, hr, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    // saç
    ctx.fillStyle = D.hair;
    if (D.style === "short" || D.style === "long") { ctx.beginPath(); ctx.arc(0, hy - 2, hr + 1, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(hr * .7, hy - hr * .35); ctx.lineTo(-hr * .2, hy - hr * .55); ctx.lineTo(-hr * .9, hy - hr * .2); ctx.closePath(); ctx.fill(); }
    else if (D.style === "spiky") { ctx.beginPath(); ctx.moveTo(-hr, hy - 2); for (let i = 0; i <= 6; i++) { const a = Math.PI + i * Math.PI / 6; ctx.lineTo(Math.cos(a) * (hr + (i % 2 ? 7 : 1)), hy + Math.sin(a) * (hr + (i % 2 ? 7 : 1))); } ctx.closePath(); ctx.fill(); }
    else if (D.style === "curl") { ctx.strokeStyle = D.hair; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(2, hy - hr - 2, 5, Math.PI * .2, Math.PI * 1.6); ctx.stroke(); }
    // yüz
    const sleeping = pose === "sleep";
    ctx.fillStyle = "#2A1A10"; ctx.strokeStyle = "#2A1A10"; ctx.lineWidth = 2;
    if (sleeping || Math.sin(t * 1.3) > .985) { ctx.beginPath(); ctx.arc(-5 * k, hy - 1, 3 * k, .2, Math.PI - .2); ctx.moveTo(8 * k, hy - 1); ctx.arc(5 * k, hy - 1, 3 * k, .2, Math.PI - .2); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(-5 * k, hy - 2, 2.4 * k, 0, TAU); ctx.arc(5 * k, hy - 2, 2.4 * k, 0, TAU); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-4.2 * k, hy - 3, .9 * k, 0, TAU); ctx.arc(5.8 * k, hy - 3, .9 * k, 0, TAU); ctx.fill(); }
    ctx.fillStyle = "rgba(255,120,120,.4)"; ctx.beginPath(); ctx.arc(-9 * k, hy + 4, 3 * k, 0, TAU); ctx.arc(9 * k, hy + 4, 3 * k, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#2A1A10"; ctx.lineWidth = 1.8;
    if (eating) { ctx.fillStyle = "#8A2A2A"; ctx.beginPath(); ctx.ellipse(0, hy + 6 * k, 3.5 * k, (2 + Math.abs(Math.sin(c.eat * 14)) * 3) * k, 0, 0, TAU); ctx.fill(); }
    else if (sleeping) { ctx.beginPath(); ctx.arc(0, hy + 7 * k, 2 * k, 0, TAU); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(0, hy + 3 * k, 5 * k, .25, Math.PI - .25); ctx.stroke(); }
    if (D.must) { ctx.fillStyle = D.hair; ctx.beginPath(); ctx.ellipse(-3.5 * k, hy + 3.5 * k, 4 * k, 2 * k, .2, 0, TAU); ctx.ellipse(3.5 * k, hy + 3.5 * k, 4 * k, 2 * k, -.2, 0, TAU); ctx.fill(); }
    if (D.baby && !sleeping) { ctx.fillStyle = "#8AC8FF"; ctx.beginPath(); ctx.arc(0, hy + 8 * k, 3.5 * k, 0, TAU); ctx.fill(); }
    if (c.hat) hatDraw(c.hat, 0, hy - hr + 2, k);
    ctx.restore();
  }
  function sleepHead(c) {
    const D = c.d, k = Math.max(.75, D.h), x = c.x - 4, y = c.y - 9, hr = (D.baby ? 15 : 14) * k;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-.25);
    if (D.style === "long") { ctx.fillStyle = D.hair; ctx.beginPath(); ctx.ellipse(-4, 2, hr + 6, hr + 2, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = D.skin; ctx.beginPath(); ctx.arc(0, 0, hr, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = D.hair; if (D.style === "curl") { ctx.strokeStyle = D.hair; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(2, -hr - 2, 5, .2, 4.8); ctx.stroke(); } else { ctx.beginPath(); ctx.arc(0, -2, hr + 1, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = "#2A1A10"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-5 * k, 0, 3 * k, .2, Math.PI - .2); ctx.moveTo(8 * k, 0); ctx.arc(5 * k, 0, 3 * k, .2, Math.PI - .2); ctx.stroke();
    ctx.fillStyle = "rgba(255,120,120,.45)"; ctx.beginPath(); ctx.arc(-9 * k, 5, 3, 0, TAU); ctx.arc(9 * k, 5, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 8 * k, 2, 0, TAU); ctx.stroke();
    if (D.must) { ctx.fillStyle = D.hair; ctx.beginPath(); ctx.ellipse(-3.5, 4.5, 4, 2, .2, 0, TAU); ctx.ellipse(3.5, 4.5, 4, 2, -.2, 0, TAU); ctx.fill(); }
    if (c.hat) hatDraw(c.hat, 0, -hr + 2, k);
    ctx.restore();
  }
  function pet(c) {
    const D = c.d, cat = D.pet === "cat", t = c.t, pose = c.pose;
    ctx.save(); ctx.translate(c.x, c.y);
    if (c.held) ctx.rotate(Math.sin(t * 6) * .15);
    if (pose === "swing") { ctx.translate(-c.x, -c.y); ctx.translate(750, 70); ctx.rotate(Math.sin(clock * 2) * .18); ctx.translate(0, 192); }
    const col = D.col, dk = cat ? "#D8803A" : "#9A7A4A";
    const hop = c.wave > 0 ? -Math.abs(Math.sin(c.wave * 12)) * 12 : c.danceK ? -Math.abs(c.danceK) * 8 : 0; ctx.translate(0, hop);
    if (pose === "sleep") {
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -9, 22, 11, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
      circ(-14, -12, 10, col); ctx.strokeStyle = "#2A1A10"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-17, -12, 2.5, .2, Math.PI - .2); ctx.moveTo(-9, -12); ctx.arc(-11, -12, 2.5, .2, Math.PI - .2); ctx.stroke();
      ear(-14, -12, cat, col);
      ctx.restore(); return;
    }
    // gövde (oturur)
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -16, 14, 17, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = cat ? "#FFE8C8" : "#F0E0C0"; ctx.beginPath(); ctx.ellipse(0, -12, 8, 11, 0, 0, TAU); ctx.fill();
    // kuyruk
    ctx.strokeStyle = col; ctx.lineWidth = cat ? 6 : 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(10, -6); ctx.quadraticCurveTo(26, -10 + Math.sin(t * (cat ? 2 : 9)) * 6, 22, -26 + Math.sin(t * (cat ? 2 : 9)) * 6); ctx.stroke(); ctx.lineCap = "butt";
    // ayaklar
    circ(-6, -1, 5, col); circ(6, -1, 5, col);
    // kafa
    const hy = -38; circ(0, hy, 14, col); ear(0, hy, cat, col);
    ctx.fillStyle = "#2A1A10"; ctx.beginPath(); ctx.arc(-5, hy - 2, 2.5, 0, TAU); ctx.arc(5, hy - 2, 2.5, 0, TAU); ctx.fill();
    if (cat) { ctx.fillStyle = "#FF8AA8"; ctx.beginPath(); ctx.moveTo(-2, hy + 3); ctx.lineTo(2, hy + 3); ctx.lineTo(0, hy + 5); ctx.fill(); ctx.strokeStyle = "#5A3A2A"; ctx.lineWidth = 1; for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(s * 4, hy + 4 + k * 2); ctx.lineTo(s * 15, hy + 2 + k * 4); ctx.stroke(); } }
    else { ctx.fillStyle = "#F0E0C0"; ctx.beginPath(); ctx.ellipse(0, hy + 6, 7, 5, 0, 0, TAU); ctx.fill(); circ(0, hy + 3, 3, "#2A1A10", false); if (c.eat <= 0) { ctx.fillStyle = "#FF8AA8"; ctx.beginPath(); ctx.ellipse(2, hy + 11, 3, 4 + Math.sin(t * 8), 0, 0, TAU); ctx.fill(); } }
    if (c.eat > 0) { ctx.fillStyle = "#8A2A2A"; ctx.beginPath(); ctx.ellipse(0, hy + 8, 3, 1.5 + Math.abs(Math.sin(c.eat * 14)) * 2.5, 0, 0, TAU); ctx.fill(); }
    if (c.hat) hatDraw(c.hat, 0, hy - 12, .8);
    ctx.restore();
  }
  function ear(x, y, cat, col) { ctx.fillStyle = cat ? col : "#8A6A3A"; if (cat) { ctx.beginPath(); ctx.moveTo(x - 12, y - 6); ctx.lineTo(x - 9, y - 18); ctx.lineTo(x - 3, y - 11); ctx.moveTo(x + 12, y - 6); ctx.lineTo(x + 9, y - 18); ctx.lineTo(x + 3, y - 11); ctx.fill(); } else { ctx.beginPath(); ctx.ellipse(x - 12, y + 1, 5, 11, .3, 0, TAU); ctx.ellipse(x + 12, y + 1, 5, 11, -.3, 0, TAU); ctx.fill(); } }
  function hatDraw(h, x, y, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (h === "tac") { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(-12, -12); ctx.lineTo(-6, -6); ctx.lineTo(0, -15); ctx.lineTo(6, -6); ctx.lineTo(12, -12); ctx.lineTo(12, 2); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#B07A10"; ctx.lineWidth = 1.5; ctx.stroke(); circ(0, -3, 2.5, "#E8463F", false); }
    else if (h === "sapka") { ctx.fillStyle = "#3C82D8"; ctx.beginPath(); ctx.arc(0, 2, 13, Math.PI, 0); ctx.fill(); ctx.fillRect(0, -1, 20, 4); circ(0, -11, 3, "#fff", false); }
    else if (h === "cicek") { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circ(8 + Math.cos(a) * 5, -2 + Math.sin(a) * 5, 4, ["#FF8AA8", "#FFE066", "#B98CFF", "#fff", "#7CC8F0"][i], false); } circ(8, -2, 3, "#F2A23A", false); }
    else if (h === "gozluk") { ctx.strokeStyle = "#2A2A3A"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-6, 13, 5, 0, TAU); ctx.moveTo(11, 13); ctx.arc(6, 13, 5, 0, TAU); ctx.moveTo(-1, 13); ctx.lineTo(1, 13); ctx.stroke(); }
    else if (h === "kovboy") { ctx.fillStyle = "#A8703A"; ctx.beginPath(); ctx.ellipse(0, 1, 20, 5, 0, 0, TAU); ctx.fill(); rr(-10, -14, 20, 16, 5); ctx.fill(); ctx.fillStyle = "#6A3A1A"; ctx.fillRect(-10, -3, 20, 3); }
    ctx.restore();
  }
  function itemDraw(it) {
    const k = it.k, x = it.x, y = it.y;
    ctx.save(); ctx.translate(x, y); if (it.held) ctx.scale(1.2, 1.2);
    switch (k) {
      case "elma": circ(0, -9, 9, "#E8463F"); ctx.strokeStyle = "#6B4524"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(1, -22); ctx.stroke(); ctx.fillStyle = "#4CAF50"; ctx.beginPath(); ctx.ellipse(5, -21, 4, 2, -.5, 0, TAU); ctx.fill(); break;
      case "peynir": ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.lineTo(12, -12); ctx.lineTo(-12, -4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 1.5; ctx.stroke(); circ(-2, -4, 2, "#E8B820", false); circ(6, -6, 2.5, "#E8B820", false); break;
      case "sut": box(-7, -22, 14, 22, "#FFFFFF", 3); ctx.fillStyle = "#5AB4EA"; ctx.fillRect(-6, -12, 12, 6); box(-4, -28, 8, 6, "#5AB4EA", 2); break;
      case "havuc": ctx.fillStyle = "#F2803A"; ctx.beginPath(); ctx.moveTo(-4, -18); ctx.lineTo(4, -18); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#4CAF50"; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-4, -26); ctx.lineTo(0, -22); ctx.lineTo(4, -26); ctx.fill(); break;
      case "balik": ctx.fillStyle = "#7CC8F0"; ctx.beginPath(); ctx.ellipse(0, -7, 12, 6, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -7); ctx.lineTo(17, -12); ctx.lineTo(17, -2); ctx.fill(); circ(-6, -8, 1.5, "#000", false); break;
      case "kemik": ctx.fillStyle = "#FFF6E0"; ctx.fillRect(-10, -9, 20, 5); for (const s of [-1, 1]) { circ(s * 11, -10, 3.5, "#FFF6E0", false); circ(s * 11, -4, 3.5, "#FFF6E0", false); } break;
      case "kurabiye": circ(0, -8, 9, "#D8A060"); for (const [a, b] of [[-3, -10], [3, -6], [2, -12]]) circ(a, b, 1.6, "#5A3A2A", false); break;
      case "pasta": box(-16, -18, 32, 18, "#FFC8D8", 5); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-16, -18, 32, 5); ctx.fillStyle = "#E8463F"; ctx.fillRect(-1.5, -28, 3, 10); ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.ellipse(0, -31, 2.5, 4 + Math.sin(clock * 12), 0, 0, TAU); ctx.fill(); break;
      case "top": ctx.rotate(it.rot); circ(0, -11, 11, "#FFFFFF"); ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.arc(0, -11, 11, -.6, .6); ctx.lineTo(0, -11); ctx.fill(); ctx.fillStyle = "#3C82D8"; ctx.beginPath(); ctx.arc(0, -11, 11, Math.PI - .6, Math.PI + .6); ctx.lineTo(0, -11); ctx.fill(); break;
      case "ayicik": circ(0, -10, 10, "#C8925A"); circ(0, -24, 8, "#C8925A"); circ(-6, -30, 3.5, "#C8925A"); circ(6, -30, 3.5, "#C8925A"); circ(-3, -25, 1.3, "#000", false); circ(3, -25, 1.3, "#000", false); circ(0, -21, 2, "#5A3A2A", false); break;
      case "araba": box(-14, -14, 28, 10, "#E8463F", 4); box(-8, -21, 16, 8, "#E8463F", 3); circ(-8, -3, 4, "#2A2A3A"); circ(8, -3, 4, "#2A2A3A"); ctx.fillStyle = "#A8E0FF"; ctx.fillRect(-5, -19, 10, 4); break;
      default: hatDraw(k, 0, -6, 1);
    }
    ctx.restore();
  }

  /* ---------- etkileşim ---------- */
  function bbox(c) {
    if (c.d.pet) return c.pose === "sleep" ? { x: c.x - 26, y: c.y - 24, w: 52, h: 26 } : { x: c.x - 18, y: c.y - 54, w: 36, h: 56 };
    const k = c.d.h;
    if (c.pose === "sleep") return { x: c.x - 22, y: c.y - 30, w: 76, h: 36 };
    if (c.pose === "swing") return { x: 726, y: 262 - 84 * k, w: 48, h: 100 * k };
    if (c.pose === "stand") return { x: c.x - 20 * k, y: c.y - 100 * k, w: 40 * k, h: 100 * k };
    return { x: c.x - 20 * k, y: c.y - 84 * k, w: 40 * k, h: 100 * k };
  }
  const inB = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  function hitEntity(x, y) {
    for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; if (Math.abs(it.x - x) < 20 && y < it.y + 6 && y > it.y - 32) return { k: "item", o: it }; }
    for (let i = chars.length - 1; i >= 0; i--) { const c = chars[i]; if (inB(bbox(c), x, y)) return { k: "char", o: c }; }
    return null;
  }
  function tapChar(c) {
    c.wave = .6;
    if (c.d.pet === "cat") { sfx.meow(); say("Miyav!"); } else if (c.d.pet === "dog") { sfx.woof(); say("Hav hav!"); }
    else { sfx.giggle(); if (c.pose === "sleep") say(c.d.n + " uyuyor. Şşş!"); else say(pick(["Merhaba!", "Ben " + c.d.n + "!", "Hihi!", "Yaşasın!"])); }
    pops.push({ x: c.x, y: bbox(c).y - 10, t: clock, s: c.d.pet === "cat" ? "Miyav!" : c.d.pet === "dog" ? "Hav!" : "♥" });
  }
  function dropChar(c) {
    c.held = false;
    let best = null, bd = 70;
    for (const s of SEATS) { if (seatOcc(s)) continue; const d = Math.hypot(s.x - c.x, s.y - (c.y - 20)); if (d < bd) { bd = d; best = s; } }
    if (best) sitAt(c, best); else { c.seat = null; c.pose = "stand"; c.vy = 0; sfx.drop(); }
  }
  function dropItem(it) {
    it.held = false; it.rm = null;
    // karaktere ver
    for (const c of chars) {
      if (!inB(bbox(c), it.x, it.y - 10)) continue;
      if (it.d.food) { c.eat = 1.4; sfx.chomp(); items.splice(items.indexOf(it), 1); const love = (it.d.cat && c.d.pet === "cat") || (it.d.dog && c.d.pet === "dog"); say(love ? (c.d.pet === "cat" ? "Miyav! En sevdiğim!" : "Hav! En sevdiğim!") : "Mmm, " + it.d.n.toLowerCase() + "!"); for (let i = 0; i < 10; i++) fx.push({ k: "crumb", x: c.x, y: bbox(c).y + 30, vx: rnd(-80, 80), vy: rnd(-150, -40), t: clock, d: .7, col: "#D8A060" }); pops.push({ x: c.x, y: bbox(c).y - 10, t: clock, s: love ? "♥♥" : "Mmm!" }); return; }
      if (it.d.hat) { if (c.hat) addItem(c.hat, c.x + 20, bbox(c).y, 60, -200); c.hat = it.k; items.splice(items.indexOf(it), 1); sfx.pop(); say(c.d.n + " " + it.d.n.toLowerCase() + " taktı!"); return; }
    }
    sfx.drop();
  }

  /* ---------- çizim ---------- */
  const btns = []; const mouseP = { x: -1, y: -1 };
  function render() {
    btns.length = 0;
    drawSky(); drawHouse();
    for (const r of ROOMS) lampAt(r);
    drawFurniture();
    // derinlik: yatan ve oturan önce, duran sonra
    const order = chars.slice().sort((a, b) => (a.held - b.held) || ((a.pose === "stand") - (b.pose === "stand")) || a.y - b.y);
    for (const c of order) { if (c.held) continue; if (c.d.pet) pet(c); else human(c); }
    for (const it of items) if (!it.held) itemDraw(it);
    drawFront();
    // gece karanlığı
    if (sv.night) for (const r of ROOMS) if (!light[r.id]) { ctx.fillStyle = "rgba(10,14,50,.5)"; ctx.fillRect(r.x, r.y, r.w, r.floor - r.y); }
    // efektler
    for (const f of fx) {
      const a = (clock - f.t) / f.d;
      if (f.k === "z") { ctx.globalAlpha = 1 - a; txt("z", f.x + a * 20, f.y - a * 40, 14 + a * 10, "#5A6AB8"); ctx.globalAlpha = 1; }
      else if (f.k === "bub") { ctx.globalAlpha = 1 - a; ctx.strokeStyle = "#8AD8FF"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(f.x + Math.sin(clock * 3 + f.x) * 6, f.y - a * 90, f.r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      else { ctx.globalAlpha = Math.max(0, 1 - a); ctx.fillStyle = f.col; ctx.fillRect(f.x - 3, f.y - 3, 6, 6); ctx.globalAlpha = 1; }
    }
    for (const p of pops) { const a = clock - p.t; ctx.globalAlpha = Math.max(0, 1 - a / 1.4); txt(p.s, p.x, p.y - a * 26, 20, "#FF5A7A", "center", 4); ctx.globalAlpha = 1; }
    // sürüklenen en üstte
    for (const c of chars) if (c.held) { if (c.d.pet) pet(c); else human(c); }
    for (const it of items) if (it.held) itemDraw(it);
    // düğmeler: gece/gündüz ve albüm
    const n = sv.night;
    roundBtn(52, 34, 26, n ? "#3A4A9A" : "#FFD23F", () => { sv.night = !sv.night; save(); (sv.night ? sfx.night : sfx.day)(); say(sv.night ? "Gece oldu!" : "Günaydın!"); if (sv.night) { for (const k in light) light[k] = Math.random() < .5; } checkSleep(); }, () => { if (n) { circ(52, 34, 13, "#FFF2B8", false); ctx.fillStyle = "#3A4A9A"; ctx.beginPath(); ctx.arc(58, 30, 11, 0, TAU); ctx.fill(); } else { circ(52, 34, 11, "#FFF6C8", false); ctx.strokeStyle = "#FFF6C8"; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + clock * .5; ctx.beginPath(); ctx.moveTo(52 + Math.cos(a) * 15, 34 + Math.sin(a) * 15); ctx.lineTo(52 + Math.cos(a) * 20, 34 + Math.sin(a) * 20); ctx.stroke(); } } });
    const nf = Object.keys(sv.found).length;
    roundBtn(908, 34, 26, "#FF8A5A", () => { album = true; sfx.pop(); say("Sürpriz albümü! " + nf + " sürpriz buldun."); }, () => { txt("★", 908, 31, 22, "#FFF6C8"); txt(nf + "/" + SUR.length, 908, 50, 10, "#fff"); });
    if (surprise) drawSurprise();
    if (album) drawAlbum();
  }
  function roundBtn(x, y, r, col, fn, inner) { btns.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, fn }); ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.arc(x, y + 3, r, 0, TAU); ctx.fill(); circ(x, y, r, col); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); inner(); }
  function creature(id, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ({ fare: () => mouse(10, 10), guguk: () => bird(0, 0, 16), yavru: () => kitten(8, 10), ordek: () => duck(-4, 6), kurbaga: () => frog(0, 4), hayalet: () => ghost(0, -6), ay: () => { circ(0, 0, 16, "#FFF2B8"); ctx.fillStyle = "#3A2A1A"; ctx.beginPath(); ctx.arc(-5, -3, 2, 0, TAU); ctx.arc(5, -3, 2, 0, TAU); ctx.fill(); ctx.strokeStyle = "#3A2A1A"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 3, 6, .2, Math.PI - .2); ctx.stroke(); }, sincap: () => squirrel(4, 14), palyaco: () => clown(0, 4), yildiz: () => { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? 6 : 15; ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); } ctx.fill(); }, orumcek: () => { circ(0, 0, 9, "#3A3A4A"); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-3, -2, 2.5, 0, TAU); ctx.arc(3, -2, 2.5, 0, TAU); ctx.fill(); ctx.strokeStyle = "#3A3A4A"; ctx.lineWidth = 2; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(sd * 6, -2 + k * 3); ctx.lineTo(sd * 16, -6 + k * 6); ctx.stroke(); } }, parti: () => { itemDrawAt("pasta", 0, 12); }, uyku: () => { txt("z z z", 0, 0, 16, "#5A6AB8"); }, dans: () => { txt("♪ ♫", 0, 0, 22, "#E85A7A"); } })[id]();
    ctx.restore();
  }
  function itemDrawAt(k, x, y) { itemDraw({ k, x, y, rot: 0, held: false }); }
  function drawSurprise() {
    const a = clock - surprise.t, k = Math.min(1, a / .3), al = Math.min(1, (3.2 - a) / .4);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(480, 250); ctx.scale(k, k);
    ctx.fillStyle = "rgba(255,250,236,.97)"; rr(-170, -110, 340, 220, 26); ctx.fill(); ctx.strokeStyle = "#FF8A5A"; ctx.lineWidth = 6; ctx.stroke();
    txt(surprise.isNew ? "Sürpriz buldun!" : "Yine buldun!", 0, -78, 26, "#E8603A");
    creature(surprise.s.id, 0, 0, 3);
    txt(surprise.s.n, 0, 80, 24, "#5A3A2A");
    ctx.restore();
    for (const f of fx) if (f.k === "conf") { const b = (clock - f.t) / f.d; ctx.globalAlpha = Math.max(0, 1 - b); ctx.fillStyle = f.col; ctx.fillRect(f.x, f.y, 7, 7); ctx.globalAlpha = 1; }
  }
  function drawAlbum() {
    btns.length = 0;
    ctx.fillStyle = "rgba(40,30,20,.6)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8E8"; rr(80, 40, 800, 520, 26); ctx.fill(); ctx.strokeStyle = "#FF8A5A"; ctx.lineWidth = 6; ctx.stroke();
    txt("Sürpriz Albümü  ★ " + Object.keys(sv.found).length + "/" + SUR.length, 480, 82, 28, "#E8603A");
    SUR.forEach((s, i) => {
      const x = 160 + (i % 5) * 160, y = 160 + Math.floor(i / 5) * 140, f = sv.found[s.id];
      ctx.fillStyle = f ? "#FFE8B8" : "#EDE4D4"; rr(x - 62, y - 50, 124, 118, 16); ctx.fill();
      if (f) { creature(s.id, x, y, 2); txt(s.n, x, y + 48, 14, "#5A3A2A"); }
      else { txt("?", x, y - 4, 40, "#C8B8A0"); txt(s.hint, x, y + 48, 11, "#A08A70"); }
      btns.push({ x: x - 62, y: y - 50, w: 124, h: 118, fn: () => say(f ? s.n : s.hint, true) });
    });
    btns.push({ x: 0, y: 0, w: W, h: H, fn: () => { album = false; } });
    txt("Kapatmak için boş bir yere dokun", 480, 540, 14, "#A08A70");
  }

  /* ---------- giriş ---------- */
  function cpos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  let down = null;
  cv.addEventListener("pointerdown", (e) => {
    audio(); const p = cpos(e); mouseP.x = p.x; mouseP.y = p.y;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (album) { const b = btns.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) b.fn(); return; }
    if (surprise && clock - surprise.t > .6) { surprise = null; return; }
    const b = btns.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h); if (b) { b.fn(); return; }
    const h = hitEntity(p.x, p.y);
    down = { x: p.x, y: p.y, h, moved: false, id: e.pointerId };
  });
  cv.addEventListener("pointermove", (e) => {
    const p = cpos(e); mouseP.x = p.x; mouseP.y = p.y;
    if (!down || down.id !== e.pointerId) return;
    if (!down.moved && Math.hypot(p.x - down.x, p.y - down.y) > 8 && down.h) {
      down.moved = true; const o = down.h.o; o.held = true; sfx.pick();
      if (down.h.k === "char") { o.seat = null; o.pose = "stand"; o.vy = 0; drag = { o, k: "char", ox: o.x - down.x, oy: o.y - down.y + 30 }; }
      else { o.rm = null; o.vx = o.vy = 0; drag = { o, k: "item", ox: o.x - down.x, oy: o.y - down.y }; }
    }
    if (drag) { const o = drag.o; const nx = clamp(p.x + drag.ox, 40, 920), ny = clamp(p.y + drag.oy, 90, 575); if (drag.k === "item") { o.vx = (nx - o.x) * 8; } o.x = nx; o.y = ny; }
  });
  function up(e) {
    if (!down || down.id !== e.pointerId) return;
    const p = cpos(e), d = down; down = null;
    if (drag) { const o = drag.o; if (drag.k === "char") dropChar(o); else { o.vx = o.d.ball ? clamp(o.vx, -400, 400) : clamp(o.vx * .15, -60, 60); dropItem(o); } drag = null; return; }
    if (d.h) { if (d.h.k === "char") tapChar(d.h.o); else { const it = d.h.o; sfx.pop(); say(it.d.n + "!"); if (it.d.ball) { it.vy = -420; it.vx = rnd(-160, 160); } } return; }
    for (const t of TAPS) if (p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h) { t.fn(p.x); return; }
    const r = roomAt(p.x, p.y); if (r && p.y > 70) say(r.n);
  }
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", (e) => { if (drag) { const o = drag.o; if (drag.k === "char") dropChar(o); else dropItem(o); drag = null; } down = null; });
  $("resetBtn").onclick = () => { audio(); resetHouse(); sfx.pop(); say("Ev toparlandı!"); };
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  muteBtn.onclick = () => { audio(); setMute(!muted); }; setMute(muted);

  /* ---------- döngü ---------- */
  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  resetHouse();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  window.__ne = { get chars() { return chars; }, get items() { return items; }, state, sv: () => sv, SEATS, TAPS, update, render, sitAt, dropItem, dropChar, found, addItem, setNight(v) { sv.night = v; }, closeSurprise() { surprise = null; album = false; } };
})();
