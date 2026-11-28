/* Korsan Denizi — iki kardeş için ortak korsan macerası */
(function () {
  "use strict";
  const W = 960, H = 600, WW = 3600, WH = 2400, TAU = Math.PI * 2, OL = "#2A1A10";
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"); let ctx = cv.getContext("2d");
  const SAVE = "korsan-denizi";
  const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const angD = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
  const COLS = ["#E8463F", "#2E86DE"], SAIL = ["#FFF3E8", "#F2FAFF"];

  /* ---------- dünya ---------- */
  const PORT = { x: 640, y: 1220 }, DOCK = { x: 860, y: 1220, r: 110 };
  const ISL = [
    { x: 560, y: 1220, r: 220, kind: "port", name: "Liman" },
    { x: 1720, y: 470, r: 170, kind: "village", name: "Balıkçı Köyü" },
    { x: 3050, y: 380, r: 130, kind: "light", name: "Fener Adası" },
    { x: 2980, y: 1960, r: 200, kind: "enemy", name: "Kara Bayrak Koyu" },
    { x: 1780, y: 2020, r: 160, kind: "treasure", name: "Hazine Adası" },
    { x: 1200, y: 760, r: 90, kind: "small" }, { x: 2320, y: 1180, r: 120, kind: "small" }, { x: 1260, y: 1760, r: 100, kind: "small" },
    { x: 2560, y: 640, r: 95, kind: "small" }, { x: 380, y: 2060, r: 110, kind: "small" }, { x: 900, y: 300, r: 85, kind: "small" }, { x: 2150, y: 1650, r: 70, kind: "small" }, { x: 1500, y: 1250, r: 60, kind: "small" }
  ];
  const VILLAGE_DOCK = { x: 1720, y: 690, r: 110 }, LIGHT = { x: 3050, y: 560, r: 300 }, XSPOT = { x: 1780, y: 1820, r: 130 }, LAIR = { x: 3150, y: 1200 };
  ISL.forEach((s, i) => { s.seed = i * 97 + 13; s.pts = []; const n = 22; for (let k = 0; k < n; k++) { const a = k / n * TAU, w = 1 + .12 * Math.sin(a * 3 + s.seed) + .08 * Math.sin(a * 5 + s.seed * 2); s.pts.push([Math.cos(a) * s.r * w, Math.sin(a) * s.r * w * .82]); } });
  function hash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function renderIsland(s) {
    const pad = 70, sz = Math.ceil(s.r * 2.3 + pad * 2), c = document.createElement("canvas"); c.width = sz; c.height = sz; const x = c.getContext("2d"); x.translate(sz / 2, sz / 2);
    const path = (k) => { x.beginPath(); s.pts.forEach(([a, b], i) => { const px = a * k, py = b * k; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); };
    x.fillStyle = "rgba(120,220,230,.45)"; path(1.32); x.fill(); x.fillStyle = "rgba(160,235,235,.55)"; path(1.16); x.fill();
    x.fillStyle = "#F2D58A"; path(1.04); x.fill(); x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 4; x.stroke();
    x.fillStyle = s.kind === "enemy" ? "#6A8A4A" : "#6CBF4F"; path(.82); x.fill();
    x.fillStyle = "rgba(0,0,0,.08)"; for (let i = 0; i < 40; i++) { const a = hash(s.seed, i) * TAU, r = Math.sqrt(hash(i, s.seed)) * s.r * .7; x.fillRect(Math.cos(a) * r, Math.sin(a) * r * .8, 3, 6); }
    const palm = (px, py, sc) => { x.save(); x.translate(px, py); x.scale(sc, sc); x.fillStyle = "rgba(0,0,0,.18)"; x.beginPath(); x.ellipse(10, 6, 26, 10, 0, 0, TAU); x.fill(); x.strokeStyle = "#8A5A2E"; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(6, -18, 2, -36); x.stroke(); for (let k = 0; k < 6; k++) { x.save(); x.translate(2, -36); x.rotate(k * 1.05); x.fillStyle = k % 2 ? "#3FA34D" : "#4FB85A"; x.beginPath(); x.ellipse(18, 0, 20, 6, 0, 0, TAU); x.fill(); x.restore(); } x.restore(); };
    const hut = (px, py, col) => { x.save(); x.translate(px, py); x.fillStyle = "rgba(0,0,0,.2)"; x.fillRect(-20, 4, 46, 12); x.fillStyle = "#C8925A"; x.fillRect(-20, -18, 40, 28); x.fillStyle = col || "#C84A3A"; x.beginPath(); x.moveTo(-26, -16); x.lineTo(0, -40); x.lineTo(26, -16); x.closePath(); x.fill(); x.fillStyle = "#5A3A1E"; x.fillRect(-6, -6, 12, 16); x.restore(); };
    const n = Math.max(2, Math.round(s.r / 45));
    if (s.kind === "port") { hut(-60, -40, "#C84A3A"); hut(10, -90, "#2E86DE"); hut(-120, 40, "#3FA34D"); hut(40, 10, "#F2B530"); x.fillStyle = "#8A5A2E"; x.fillRect(150, -16, 140, 32); x.strokeStyle = "#5A3A1E"; x.lineWidth = 2; for (let k = 0; k < 10; k++) { x.beginPath(); x.moveTo(150 + k * 14, -16); x.lineTo(150 + k * 14, 16); x.stroke(); } x.fillStyle = "#5A3A1E"; for (const yy of [-20, 16]) for (let k = 0; k < 5; k++) x.fillRect(158 + k * 30, yy, 6, 6); palm(-150, -60, 1); palm(90, 80, .9); }
    else if (s.kind === "village") { hut(-50, -30, "#F2B530"); hut(30, -60, "#C84A3A"); hut(-10, 30, "#2E86DE"); x.fillStyle = "#8A5A2E"; x.fillRect(-14, 120, 28, 110); palm(90, -30, .9); }
    else if (s.kind === "light") { x.fillStyle = "#9AA0AE"; x.beginPath(); x.ellipse(0, 10, 40, 22, 0, 0, TAU); x.fill(); palm(-70, 20, .8); }
    else if (s.kind === "enemy") { for (const [a, b] of [[-60, -40], [50, -60], [0, 50]]) { x.save(); x.translate(a, b); x.fillStyle = "#3A3A3A"; x.fillRect(-14, -30, 28, 34); x.fillStyle = "#1E1E1E"; x.beginPath(); x.moveTo(-18, -30); x.lineTo(0, -48); x.lineTo(18, -30); x.fill(); x.restore(); } x.fillStyle = "#5A4A3A"; x.fillRect(-4, -120, 6, 60); x.fillStyle = "#1E1E1E"; x.fillRect(2, -120, 34, 22); x.fillStyle = "#fff"; x.beginPath(); x.arc(19, -109, 6, 0, TAU); x.fill(); }
    else if (s.kind === "treasure") { for (let k = 0; k < 4; k++) palm(Math.cos(k * 1.6 + 1) * s.r * .45, Math.sin(k * 1.6 + 1) * s.r * .35, .9); x.fillStyle = "#8A8A9A"; x.beginPath(); x.ellipse(-30, -10, 28, 18, 0, 0, TAU); x.fill(); }
    else { for (let k = 0; k < n; k++) { const a = hash(s.seed, k + 50) * TAU, r = hash(k, s.seed + 3) * s.r * .45; palm(Math.cos(a) * r, Math.sin(a) * r * .8, .7 + hash(k, k) * .3); } if (hash(s.seed, 7) > .5) { x.fillStyle = "#8A8A9A"; x.beginPath(); x.ellipse(s.r * .3, s.r * .2, 16, 11, 0, 0, TAU); x.fill(); } }
    s.cv = c; s.sz = sz;
  }

  /* ---------- görevler ---------- */
  const BOTTLES = [{ x: 1140, y: 520 }, { x: 2060, y: 1460 }, { x: 2650, y: 920 }];
  const QUESTS = [
    { id: "harita", title: "Kayıp harita", short: "3 harita şişesini topla", say: "Ahoy tayfalar! Rüzgâr eski bir hazine haritasını üç parçaya bölüp denize savurmuş. Şişelerin içindeler. Denizde dolaşıp üçünü de bulun!", reward: 40 },
    { id: "erzak", title: "Erzak taşıma", short: "Erzakları Balıkçı Köyü'ne götür", say: "Balıkçı Köyü'nde yiyecek bitmiş. Gemilerinize birer sandık erzak yükledim. Kuzeydeki köyün iskelesine götürün. Köpekbalıklarına dikkat!", reward: 50 },
    { id: "korsan", title: "Kara Bayrak", short: "3 korsan gemisini batır", say: "Kara Bayrak korsanları köylülerin balıklarını çalıyor! Güneydoğudaki koylarından çıkan üç korsan gemisini batırın. Birbirinizi koruyun!", reward: 70 },
    { id: "kurtar", title: "Kayıp balıkçı", short: "Balıkçı teknesini köye götür", say: "Yaşlı balıkçı Hasan Dede fırtınada kayboldu! Teknesi kuzeydoğuda bir adanın yanında. Onu bulun ve köpekbalıklarından koruyarak Balıkçı Köyü'ne götürün.", reward: 70 },
    { id: "fener", title: "Fenerin ışığı", short: "Fener Adası'na git ve 30 sn koru", say: "Fener söndü, gemiler kayalara çarpıyor! Kuzeydoğudaki Fener Adası'na gidin. Ben feneri yakana kadar 30 saniye adayı koruyun.", reward: 80 },
    { id: "kale", title: "Kara Bayrak Kalesi", short: "Kara Bayrak'ın 4 topçu kulesini yık", say: "Korsanlar koylarına dört topçu kulesi dikmiş! Kuleleri yıkarsanız denizler güvende olur. Kuleler uzaktan ateş eder, bloklarınızı… yani gemilerinizi koruyun!", reward: 100 },
    { id: "hazine", title: "Gömülü hazine", short: "Hazine Adası'ndaki X'te birlikte kazın", say: "Harita tamamlandı! Hazine güneydeki adada, X işaretinin altında. Kazmak için İKİ gemi de X'in yanında beklemeli!", reward: 130 },
    { id: "yilan", title: "Deniz Yılanı", short: "Güneybatıdaki Deniz Yılanı'nı yen", say: "Hazineyi çıkarırken gürültü yaptınız, güneybatıdaki Deniz Yılanı uyandı! Zehir tükürür ve dalıp çıkar. Onu birlikte yenin!", reward: 160 },
    { id: "kraken", title: "Dev Kraken", short: "Doğudaki girdaptaki Kraken'i yen", say: "Yılanın midesinden bir not çıktı: “Denizin kralı Kraken'dir.” Doğudaki girdapta uyanmış! Önce kollarını, sonra kafasını vurun. Bu son ve en büyük macera!", reward: 300 }
  ];
  const RESCUE = { x: 2420, y: 830 }, SERP = { x: 720, y: 1900 };
  const KALE_T = [[2760, 1830], [3200, 1820], [2790, 2120], [3190, 2110]];

  /* ---------- kayıt ---------- */
  let S = null;
  function fresh() { return { q: 0, qState: 0, gold: 0, up: { hull: 0, gun: 0, sail: 0 }, bottles: [], got: 0, kills: 0, chests: [], won: false }; }
  function save() { if (!S) return; try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }
  function load() { try { const s = JSON.parse(localStorage.getItem(SAVE) || "null"); if (s && s.up) return s; } catch (e) {} return null; }
  let setupCfg = { n0: "Enes", n1: "Egemen", cpu: false, easy: true };
  try { const c = JSON.parse(localStorage.getItem(SAVE + ":cfg") || "null"); if (c) setupCfg = Object.assign(setupCfg, c); } catch (e) {}

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .4; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 12) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    cannon() { noise(.3, .14, 300, .7); tone(90, .25, "square", .06, 0, 40); }, hit() { noise(.15, .12, 1200, 1); tone(200, .1, "square", .05); }, splash() { noise(.25, .07, 2500, .6); },
    coin() { const t = now(); tone(1319, .07, "square", .04, t); tone(1760, .1, "square", .04, t + .06); }, hurt() { tone(220, .2, "sawtooth", .06, 0, 110); noise(.15, .1, 600); },
    sink() { noise(.8, .12, 400, .5); tone(300, .8, "triangle", .07, 0, 60); }, quest() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .4]].forEach(([f, d]) => { tone(f, .3, "triangle", .1, t + d); tone(f / 2, .3, "sine", .05, t + d); }); },
    pick() { const t = now(); [784, 988, 1319].forEach((f, i) => tone(f, .12, "triangle", .07, t + i * .06)); }, dig() { noise(.12, .1, 900, 2); }, roar() { tone(80, 1.2, "sawtooth", .08, 0, 50); noise(1, .1, 200, .5); }, bell() { tone(880, .8, "sine", .06); tone(1320, .6, "sine", .03); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONG = { bpm: 118, lead: [69, 0, 72, 74, 76, 0, 74, 72, 74, 0, 71, 67, 69, 0, 0, 0, 69, 0, 72, 74, 76, 0, 79, 76, 74, 0, 72, 71, 69, 0, 0, 0], bass: [45, 0, 52, 0, 45, 0, 52, 0, 43, 0, 50, 0, 43, 0, 50, 0, 41, 0, 48, 0, 41, 0, 48, 0, 40, 0, 47, 0, 45, 0, 52, 0] };
  const BOSSSONG = { bpm: 140, lead: [64, 0, 64, 67, 0, 64, 63, 0, 62, 0, 62, 65, 0, 62, 61, 0, 64, 0, 64, 67, 0, 71, 70, 0, 69, 0, 67, 64, 63, 0, 0, 0], bass: [40, 40, 52, 40, 40, 40, 52, 40, 38, 38, 50, 38, 38, 38, 50, 38, 36, 36, 48, 36, 36, 36, 48, 36, 35, 35, 47, 35, 35, 35, 47, 35] };
  let mStep = 0, mNext = 0;
  setInterval(() => { if (!ac || muted || state !== "play" || paused) { if (ac) mNext = Math.max(mNext, ac.currentTime); return; } const SG = boss || serp ? BOSSSONG : SONG, d = 60 / SG.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05; while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (SG.lead[i]) tone(mf(SG.lead[i]), d * 1.4, "square", .016, mNext, 0, mus); if (SG.bass[i]) tone(mf(SG.bass[i]), d * .9, "triangle", .055, mNext, 0, mus); mStep++; mNext += d; } }, 90);

  /* ---------- durum ---------- */
  let state = "setup", paused = false, clock = 0, ships = [], enemies = [], balls = [], parts = [], floats = [], loot = [], wakes = [], cam = { x: PORT.x + 300, y: PORT.y }, boss = null, dockArmed = [true, true], villageCD = 0, defendT = 0, digT = 0, msg = null, shake = 0, cfg = null;
  let escort = null, serp = null;
  const shipMaxHp = () => 100 + S.up.hull * 30, gunDmg = () => 11 + S.up.gun * 3, shipSpeed = () => 210 * (1 + S.up.sail * .13);
  function mkShip(i) { return { i, x: DOCK.x + 40, y: DOCK.y + (i ? 60 : -60), a: 0, v: 0, hp: shipMaxHp(), cd: 0, dead: 0, hurtT: 0, lastHurt: 9, cargo: false, name: cfg["n" + i] || (i ? "Egemen" : "Enes"), cpu: i === 1 && cfg.cpu, easy: i === 1 && cfg.easy, roll: 0 }; }
  function startGame(fresh2) {
    if (fresh2 || !S) S = fresh(); ships = [mkShip(0), mkShip(1)]; enemies = []; balls = []; loot = []; parts = []; floats = []; boss = null; escort = null; serp = null; cam = { x: DOCK.x, y: DOCK.y };
    seedLoot(); state = "play"; paused = false; $("setup").hidden = true; save(); dockArmed = [false, false]; openPort();
  }
  function seedLoot() { loot = []; for (let i = 0; i < 26; i++) { let p; do p = { x: rnd(200, WW - 200), y: rnd(200, WH - 200) }; while (onLand(p.x, p.y, 70) || dist(p, PORT) < 500); loot.push({ x: p.x, y: p.y, kind: "barrel", v: 6, t: rnd(0, 6) }); }
    ISL.forEach((s, i) => { if (s.kind === "small" && !S.chests.includes(i)) { const a = hash(i, 3) * TAU; loot.push({ x: s.x + Math.cos(a) * (s.r * 1.12), y: s.y + Math.sin(a) * (s.r * .92), kind: "chest", v: 30, isl: i, t: 0 }); } });
    if (S.q === 0) BOTTLES.forEach((b, i) => { if (!S.bottles.includes(i)) loot.push({ x: b.x, y: b.y, kind: "bottle", id: i, t: 0 }); }); }
  function onLand(x, y, m) { for (const s of ISL) { const dx = (x - s.x), dy = (y - s.y) / .82; if (Math.hypot(dx, dy) < s.r * 1.08 + (m || 0)) return s; } return null; }

  /* ---------- girdi ---------- */
  const keys = {}, fireK = [false, false], stickV = [{ x: 0, y: 0 }, { x: 0, y: 0 }], fireT = [false, false];
  const KM = { KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0], ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0] };
  addEventListener("keydown", (e) => { if (e.target && e.target.tagName === "INPUT") return; if (KM[e.code] || ["KeyF", "Space", "Enter", "KeyL", "NumpadEnter"].includes(e.code)) e.preventDefault(); keys[e.code] = true; if (e.code === "KeyP" || e.code === "Escape") { if (state === "play" && $("panel").hidden) paused = !paused; } });
  addEventListener("keyup", (e) => { keys[e.code] = false; });
  addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
  function inputVec(i) { let x = 0, y = 0; for (const k in KM) if (keys[k] && KM[k][0] === i) { x += KM[k][1]; y += KM[k][2]; } x += stickV[i].x; y += stickV[i].y; const m = Math.hypot(x, y); return m > 1 ? { x: x / m, y: y / m } : { x, y }; }
  const firing = (i) => i === 0 ? (keys.KeyF || keys.Space || fireT[0]) : (keys.Enter || keys.KeyL || keys.NumpadEnter || fireT[1]);
  document.querySelectorAll(".stick").forEach((el) => { const i = +el.dataset.p, knob = el.querySelector("i"); let id = null;
    const set = (e) => { const r = el.getBoundingClientRect(); let dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2); const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } stickV[i] = { x: dx, y: dy }; knob.style.transform = "translate(" + dx * 60 + "%," + dy * 60 + "%)"; };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); id = e.pointerId; try { el.setPointerCapture(id); } catch (x) {} set(e); });
    el.addEventListener("pointermove", (e) => { if (e.pointerId === id) set(e); });
    const end = (e) => { if (e.pointerId !== id) return; id = null; stickV[i] = { x: 0, y: 0 }; knob.style.transform = ""; }; el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); });
  document.querySelectorAll(".fire").forEach((b) => { const i = +b.dataset.p; b.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); fireT[i] = true; b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch (x) {} }); const off = () => { fireT[i] = false; b.classList.remove("on"); }; b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("lostpointercapture", off); });

  /* ---------- güncelleme ---------- */
  function update(dt) {
    clock += dt; shake = Math.max(0, shake - dt);
    for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .97; p.vy *= .97; } parts = parts.filter((p) => p.life > 0); if (parts.length > 600) parts.splice(0, parts.length - 600);
    for (const f of floats) f.t += dt; floats = floats.filter((f) => f.t < 1.4);
    for (const w of wakes) w.t += dt; wakes = wakes.filter((w) => w.t < 1.6);
    if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
    if (state !== "play" || paused || !$("panel").hidden) return;
    for (const s of ships) updShip(s, dt);
    // kamera ve tasma
    const al = ships.filter((s) => !s.dead), mid = al.length ? { x: al.reduce((a, s) => a + s.x, 0) / al.length, y: al.reduce((a, s) => a + s.y, 0) / al.length } : cam;
    if (al.length === 2) { const mx = W / 2 - 60, my = H / 2 - 60; for (const s of al) { if (s.x - mid.x > mx) s.x = mid.x + mx; if (mid.x - s.x > mx) s.x = mid.x - mx; if (s.y - mid.y > my) s.y = mid.y + my; if (mid.y - s.y > my) s.y = mid.y - my; } }
    cam.x += (clamp(mid.x, W / 2, WW - W / 2) - cam.x) * Math.min(1, dt * 4); cam.y += (clamp(mid.y, H / 2, WH - H / 2) - cam.y) * Math.min(1, dt * 4);
    updEnemies(dt); updBalls(dt); updLoot(dt); updQuest(dt); if (boss) updBoss(dt);
    spawnAmbient(dt);
  }
  function updShip(s, dt) {
    s.cd -= dt; s.hurtT = Math.max(0, s.hurtT - dt); s.lastHurt += dt;
    if (s.dead) { s.dead -= dt; if (s.dead <= 0) respawn(s); return; }
    if (s.lastHurt > 4 && s.hp < shipMaxHp()) s.hp = Math.min(shipMaxHp(), s.hp + 3 * dt);
    let v = s.cpu ? cpuVec(s) : inputVec(s.i); let fire = s.cpu ? s.cpuFire : firing(s.i);
    if (s.easy && !s.cpu && Math.hypot(v.x, v.y) < .1) { const o = ships[1 - s.i]; if (!o.dead && dist(s, o) > 220) { const a = Math.atan2(o.y - s.y, o.x - s.x); v = { x: Math.cos(a) * .7, y: Math.sin(a) * .7 }; } }
    const m = Math.hypot(v.x, v.y), max = shipSpeed() * (s.cargo ? .9 : 1);
    if (m > .15) { const ta = Math.atan2(v.y, v.x), d = angD(s.a, ta); s.a += clamp(d, -3.4 * dt, 3.4 * dt); s.roll = clamp(d, -1, 1); const align = Math.max(.25, Math.cos(d)); s.v += (max * m * align - s.v) * Math.min(1, dt * 1.6); }
    else { s.v *= Math.pow(.35, dt); s.roll *= .9; }
    s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt;
    s.x = clamp(s.x, 40, WW - 40); s.y = clamp(s.y, 40, WH - 40);
    const land = onLand(s.x, s.y, 22); if (land) { const dx = s.x - land.x, dy = (s.y - land.y) / .82, d = Math.hypot(dx, dy) || 1, R = land.r * 1.08 + 22; s.x = land.x + dx / d * R; s.y = land.y + dy / d * R * .82; s.v *= .5; }
    if (s.v > 40 && Math.random() < dt * 9) wakes.push({ x: s.x - Math.cos(s.a) * 30, y: s.y - Math.sin(s.a) * 30, t: 0 });
    if (fire && s.cd <= 0) shoot(s);
    // liman
    if (dist(s, DOCK) < DOCK.r) { if (dockArmed[s.i] && s.v < 160) { dockArmed[s.i] = false; dockArmed[1 - s.i] = false; openPort(); } } else if (dist(s, DOCK) > DOCK.r + 120) dockArmed[s.i] = true;
  }
  function respawn(s) { const o = ships[1 - s.i]; const base = !o.dead && !boss ? o : { x: DOCK.x + 40, y: DOCK.y }; s.x = base.x + rnd(-60, 60); s.y = base.y + rnd(-60, 60); if (onLand(s.x, s.y, 30)) { s.x = DOCK.x + 40; s.y = DOCK.y; } s.hp = shipMaxHp(); s.dead = 0; s.v = 0; s.lastHurt = 0; floatText(s.x, s.y - 40, "Geri döndü!", "#fff"); }
  function nearestEnemy(p, range) { let best = null, bd = range; for (const e of enemies) { if (e.dead || e.sub) continue; const d = dist(p, e); if (d < bd) { bd = d; best = e; } } for (const t of bigTargets()) { const d = dist(p, t); if (d < bd) { bd = d; best = t; } } return best; }
  function shoot(s) {
    const t = nearestEnemy(s, 430); let a = s.a; if (t) { const tt = dist(s, t) / 460; a = Math.atan2(t.y + (t.vy || 0) * tt - s.y, t.x + (t.vx || 0) * tt - s.x); }
    const n = S.up.gun >= 2 ? 2 : 1; for (let k = 0; k < n; k++) { const sa = a + (n > 1 ? (k - .5) * .12 : 0); balls.push({ x: s.x + Math.cos(sa) * 26, y: s.y + Math.sin(sa) * 26, vx: Math.cos(sa) * 460, vy: Math.sin(sa) * 460, life: .95, own: "p", dmg: gunDmg(), from: s.i }); }
    s.cd = S.up.gun >= 3 ? .45 : .58; sfx.cannon(); for (let k = 0; k < 6; k++) parts.push({ x: s.x + Math.cos(a) * 28, y: s.y + Math.sin(a) * 28, vx: Math.cos(a) * 60 + rnd(-30, 30), vy: Math.sin(a) * 60 + rnd(-30, 30), life: .5, c: "rgba(230,230,230,.8)", s: rnd(4, 8) });
  }
  function hurtShip(s, d) { if (s.dead) return; d *= 1 + Math.min(S.q, 8) * .07; if (s.easy || (cfg.easy && s.i === 1)) d *= .5; s.hp -= d; s.hurtT = .3; s.lastHurt = 0; sfx.hurt(); shake = .2; floatText(s.x, s.y - 30, "-" + Math.round(d), "#FF8A80");
    if (s.hp <= 0) { s.hp = 0; s.dead = 3.5; sfx.sink(); burst(s.x, s.y, ["#8A5A2E", "#fff", "#BFE8FF"], 30); if (s.cargo) { s.cargo = false; say(s.name + " battı, erzak sandığı denize düştü! Limandan yenisini al."); } else say(s.name + " battı! Birazdan arkadaşının yanında geri gelecek."); } }
  function cpuVec(s) {
    const o = ships[0]; let tx = o.x, ty = o.y, want = 140; s.cpuFire = false;
    const e = nearestEnemy(s, 380); if (e) { s.cpuFire = true; tx = e.x; ty = e.y; want = 230; }
    const q = QUESTS[S.q]; if (q && S.qState === 1) { const z = q.id === "hazine" ? XSPOT : q.id === "erzak" && s.cargo ? VILLAGE_DOCK : null; if (z && dist(o, z) < 500) { tx = z.x; ty = z.y; want = 40; } }
    const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy); if (d < want) return e ? { x: -dy / d * .6, y: dx / d * .6 } : { x: 0, y: 0 };
    let v = { x: dx / d, y: dy / d }; const ahead = onLand(s.x + v.x * 90, s.y + v.y * 90, 30); if (ahead) { const side = { x: -v.y, y: v.x }; v = { x: v.x * .3 + side.x, y: v.y * .3 + side.y }; }
    return v;
  }

  /* ---------- düşmanlar ---------- */
  function spawnEnemy(kind, x, y, extra) { const base = { shark: { hp: 22, sp: 150, r: 22 }, pirate: { hp: 55, sp: 95, r: 28 }, tower: { hp: 90, sp: 0, r: 26 } }[kind]; const mul = 1 + (S ? Math.min(S.q, 8) : 0) * .1; const e = Object.assign({ kind, x, y, vx: 0, vy: 0, a: rnd(0, TAU), hp: Math.round(base.hp * mul), max: Math.round(base.hp * mul), sp: base.sp, r: base.r, cd: rnd(1, 2.5), bite: 0, dead: false, hurtT: 0 }, extra || {}); enemies.push(e); return e; }
  function offscreen() { for (let g = 0; g < 30; g++) { const a = rnd(0, TAU), d = rnd(620, 820), x = cam.x + Math.cos(a) * d, y = cam.y + Math.sin(a) * d * .7; if (x > 100 && y > 100 && x < WW - 100 && y < WH - 100 && !onLand(x, y, 60) && dist({ x, y }, PORT) > 700) return { x, y }; } return null; }
  let ambT = 6;
  function spawnAmbient(dt) {
    ambT -= dt; if (ambT > 0) return; ambT = rnd(5, 9);
    const nearPort = dist(cam, PORT) < 650; if (nearPort || boss) return;
    const cap = 2 + Math.min(3, S.q); if (enemies.filter((e) => !e.dead && !e.quest && e.kind !== "tower").length >= cap) return;
    const p = offscreen(); if (!p) return; spawnEnemy(S.q >= 2 && Math.random() < .45 ? "pirate" : "shark", p.x, p.y);
  }
  function updEnemies(dt) {
    const al = ships.filter((s) => !s.dead);
    for (const e of enemies) {
      if (e.dead) continue; e.hurtT = Math.max(0, e.hurtT - dt); e.cd -= dt; e.bite = Math.max(0, e.bite - dt);
      let tgt = null, td = 1e9; for (const s of al) { const d = dist(e, s); if (d < td) { td = d; tgt = s; } } if (e.prey && escort && escort.on) { tgt = escort; td = dist(e, escort); }
      if (e.kind === "tower") { if (tgt && td < 400 && e.cd <= 0) { e.cd = 2.4; enemyShot(e, tgt, 9); } continue; }
      if (!tgt || td > 1400) { e.a += rnd(-1, 1) * dt; } else {
        const ta = Math.atan2(tgt.y - e.y, tgt.x - e.x);
        if (e.kind === "shark") { e.a += clamp(angD(e.a, ta), -3 * dt, 3 * dt); if (td < e.r + 30 && e.bite <= 0) { e.bite = 1.1; if (tgt === escort) hurtEscort(7); else hurtShip(tgt, 7); } }
        else { const want = td > 260 ? ta : td < 180 ? ta + Math.PI : ta + Math.PI / 2; e.a += clamp(angD(e.a, want), -1.8 * dt, 1.8 * dt); if (td < 380 && e.cd <= 0) { e.cd = rnd(1.8, 2.6); enemyShot(e, tgt, 8); } }
      }
      const sp = e.sp * (e.kind === "shark" && td > 500 ? .6 : 1); e.vx = Math.cos(e.a) * sp; e.vy = Math.sin(e.a) * sp; let nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
      if (onLand(nx, ny, e.r)) { e.a += Math.PI * .6; } else { e.x = nx; e.y = ny; }
      if (e.kind === "pirate" && Math.random() < dt * 12) wakes.push({ x: e.x - Math.cos(e.a) * 28, y: e.y - Math.sin(e.a) * 28, t: 0 });
      if (!e.quest && td > 1800) e.dead = true;
    }
    enemies = enemies.filter((e) => !e.dead || e.kind === "tower");
  }
  function enemyShot(e, s, d) { const t = dist(e, s) / 300, a = Math.atan2(s.y + Math.sin(s.a) * s.v * t - e.y, s.x + Math.cos(s.a) * s.v * t - e.x); balls.push({ x: e.x, y: e.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 1.5, own: "e", dmg: d }); sfx.cannon(); }
  function damageEnemy(e, d, from) {
    e.hp -= d; e.hurtT = .2; sfx.hit(); floatText(e.x, e.y - 30, "-" + d, "#FFE14A");
    if (e.hp <= 0 && !e.dead) { e.dead = true; S.kills++; burst(e.x, e.y, e.kind === "shark" ? ["#9AB0C0", "#fff", "#BFE8FF"] : ["#8A5A2E", "#3A2A1A", "#FFB020", "#fff"], 26); sfx.sink();
      const g = e.kind === "pirate" ? 15 : e.kind === "tower" ? 20 : 5; for (let k = 0; k < Math.ceil(g / 5); k++) loot.push({ x: e.x + rnd(-30, 30), y: e.y + rnd(-30, 30), kind: "coin", v: 5, t: 0, life: 25 });
      if (e.kale && QUESTS[S.q].id === "kale") { S.got++; floatText(e.x, e.y - 60, "Kule " + S.got + "/4", "#FFD23F"); if (S.got >= 4) questDone(); }
      if (e.quest && QUESTS[S.q].id === "korsan" && e.kind === "pirate") { S.got++; floatText(e.x, e.y - 60, "Korsan " + S.got + "/3", "#FFD23F"); if (S.got >= 3) questDone(); }
    }
  }
  function updBalls(dt) {
    for (const b of balls) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      if (b.own === "p") { for (const e of enemies) { if (e.dead) continue; if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 8) { damageEnemy(e, b.dmg, b.from); b.life = 0; break; } } if (b.life > 0) for (const t of bigTargets()) if (Math.hypot(t.x - b.x, t.y - b.y) < t.r + 8) { hitBoss(t, b.dmg); b.life = 0; break; } }
      else { for (const s of ships) { if (!s.dead && Math.hypot(s.x - b.x, s.y - b.y) < 26) { hurtShip(s, b.dmg); b.life = 0; break; } } if (b.life > 0 && escort && escort.on && Math.hypot(escort.x - b.x, escort.y - b.y) < 22) { hurtEscort(b.dmg); b.life = 0; } }
      if (b.life > 0 && onLand(b.x, b.y, -10)) { b.life = 0; burst(b.x, b.y, ["#C8A878", "#8A6A4A"], 6); }
      if (b.life <= 0 && !b.hitDone) { b.hitDone = 1; if (!onLand(b.x, b.y)) { for (let k = 0; k < 6; k++) parts.push({ x: b.x, y: b.y, vx: rnd(-60, 60), vy: rnd(-60, 60), life: .5, c: "rgba(220,245,255,.9)", s: rnd(2, 5) }); } } }
    balls = balls.filter((b) => b.life > 0);
  }
  function updLoot(dt) {
    for (const l of loot) { l.t += dt; if (l.life) { l.life -= dt; if (l.life <= 0) l.gone = 1; } if (l.gone) continue;
      for (const s of ships) { if (s.dead) continue; const d = dist(s, l); if (l.kind === "coin" && d < 120) { l.x += (s.x - l.x) * dt * 6; l.y += (s.y - l.y) * dt * 6; } if (d < 36) { l.gone = 1;
        if (l.kind === "bottle") { S.bottles.push(l.id); sfx.pick(); floatText(l.x, l.y - 40, "Harita parçası " + S.bottles.length + "/3", "#FFD23F"); burst(l.x, l.y, ["#FFD23F", "#fff"], 16); if (QUESTS[S.q].id === "harita" && S.qState === 1 && S.bottles.length >= 3) questDone(); else if (S.qState !== 1) say("Bir harita parçası! Limandaki Kaptan Papağan'a göstermeyi unutma."); }
        else { S.gold += l.v; sfx.coin(); floatText(l.x, l.y - 30, "+" + l.v, "#FFD23F"); if (l.kind === "chest") { S.chests.push(l.isl); burst(l.x, l.y, ["#FFD23F", "#fff"], 16); say("Hazine sandığı! +30 altın"); } }
        save(); break; } } }
    loot = loot.filter((l) => !l.gone);
    if (loot.filter((l) => l.kind === "barrel").length < 14 && Math.random() < dt * .2) { const p = offscreen(); if (p) loot.push({ x: p.x, y: p.y, kind: "barrel", v: 6, t: 0 }); }
  }

  /* ---------- görev akışı ---------- */
  function questTarget() {
    const q = QUESTS[S.q]; if (!q) return null; if (S.qState === 2 || S.qState === 0) return { x: DOCK.x, y: DOCK.y, label: "Liman" };
    if (q.id === "harita") { const left = BOTTLES.map((b, i) => ({ b, i })).filter((o) => !S.bottles.includes(o.i)); if (!left.length) return null; const al = ships.find((s) => !s.dead) || cam; left.sort((a, b) => dist(al, a.b) - dist(al, b.b)); return { x: left[0].b.x, y: left[0].b.y, label: "Şişe" }; }
    if (q.id === "erzak") return ships.some((s) => s.cargo) ? { x: VILLAGE_DOCK.x, y: VILLAGE_DOCK.y, label: "Balıkçı Köyü" } : { x: DOCK.x, y: DOCK.y, label: "Liman (erzak)" };
    if (q.id === "korsan") { const e = enemies.find((e) => e.quest && !e.dead); return e ? { x: e.x, y: e.y, label: "Korsan" } : { x: 2900, y: 1700, label: "Kara Bayrak" }; }
    if (q.id === "kurtar") return escort && escort.on ? { x: VILLAGE_DOCK.x, y: VILLAGE_DOCK.y, label: "Balıkçı Köyü" } : { x: escort ? escort.x : RESCUE.x, y: escort ? escort.y : RESCUE.y, label: "Hasan Dede" };
    if (q.id === "kale") { const tw = enemies.filter((e) => e.kale && !e.dead); const al = ships.find((s) => !s.dead) || cam; tw.sort((a, b) => dist(al, a) - dist(al, b)); return tw.length ? { x: tw[0].x, y: tw[0].y, label: "Kule" } : { x: 2980, y: 1960, label: "Kale" }; }
    if (q.id === "yilan") return serp ? { x: serp.x, y: serp.y, label: "Yılan" } : { x: SERP.x, y: SERP.y, label: "Deniz Yılanı" };
    if (q.id === "fener") return { x: LIGHT.x, y: LIGHT.y, label: "Fener" };
    if (q.id === "hazine") return { x: XSPOT.x, y: XSPOT.y, label: "X" };
    if (q.id === "kraken") return { x: LAIR.x, y: LAIR.y, label: "Kraken" };
  }
  function acceptQuest() {
    const q = QUESTS[S.q]; S.qState = 1; S.got = 0; defendT = 0; digT = 0; save();
    if (q.id === "harita") { loot = loot.filter((l) => l.kind !== "bottle"); BOTTLES.forEach((b, i) => { if (!S.bottles.includes(i)) loot.push({ x: b.x, y: b.y, kind: "bottle", id: i, t: 0 }); }); if (S.bottles.length >= 3) questDone(); }
    if (q.id === "erzak") { ships.forEach((s) => s.cargo = true); S.got = 0; }
    if (q.id === "korsan") { enemies = enemies.filter((e) => !(e.quest)); spawnQuestPirates(); }
    if (q.id === "fener") S.got = 0;
    if (q.id === "kurtar") { escort = { x: RESCUE.x, y: RESCUE.y, a: 0, v: 0, hp: 60, max: 60, on: false, hurtT: 0 }; villageCD = 3; }
    if (q.id === "kale") { enemies = enemies.filter((e) => e.kind !== "tower"); S.got = 0; spawnKale(); }
  }
  function spawnQuestPirates() { const alive = enemies.filter((e) => e.quest && !e.dead).length; for (let k = alive + S.got; k < 3; k++) spawnEnemy("pirate", 2700 + k * 90, 1680 - k * 40, { quest: true, hp: 70, max: 70 }); if (!enemies.some((e) => e.kind === "tower")) for (const [x, y] of [[2860, 1780], [3140, 1860]]) spawnEnemy("tower", x, y); }
  function updQuest(dt) {
    const q = QUESTS[S.q]; if (!q || S.qState !== 1) return;
    if (q.id === "erzak") { for (const s of ships) if (!s.dead && s.cargo && dist(s, VILLAGE_DOCK) < VILLAGE_DOCK.r) { s.cargo = false; S.got++; sfx.pick(); floatText(s.x, s.y - 40, "Erzak teslim! " + S.got + "/2", "#FFD23F"); if (S.got >= 2) questDone(); else say("Bir sandık teslim edildi. Diğer gemi de getirsin!"); }
      for (const s of ships) if (!s.dead && !s.cargo && dist(s, DOCK) < DOCK.r && S.got + ships.filter((o) => o.cargo).length < 2) { s.cargo = true; floatText(s.x, s.y - 40, "Erzak yüklendi", "#fff"); }
      villageCD -= dt; if (villageCD <= 0 && ships.some((s) => s.cargo)) { villageCD = 6; const p = offscreen(); if (p) spawnEnemy("shark", p.x, p.y); } }
    if (q.id === "korsan") { if (!enemies.some((e) => e.quest && !e.dead) && S.got < 3) spawnQuestPirates(); }
    if (q.id === "fener") { const inZ = ships.some((s) => !s.dead && dist(s, LIGHT) < LIGHT.r); if (inZ) { if (defendT === 0) { say("Feneri yakıyorum! 30 saniye dayanın!"); sfx.bell(); } defendT += dt; villageCD -= dt; if (villageCD <= 0) { villageCD = 3.2; const p = offscreen(); if (p) spawnEnemy(Math.random() < .4 ? "pirate" : "shark", p.x, p.y, { quest: true }); } if (defendT >= 30) { enemies.forEach((e) => { if (e.quest) e.dead = true; }); questDone(); } } }
    if (q.id === "hazine") { const both = ships.every((s) => !s.dead && dist(s, XSPOT) < XSPOT.r); if (both) { digT += dt; if (Math.random() < dt * 6) { sfx.dig(); burst(XSPOT.x + rnd(-20, 20), XSPOT.y + rnd(-10, 10), ["#C8A878", "#8A6A4A"], 4); } if (digT >= 4) { for (let k = 0; k < 14; k++) loot.push({ x: XSPOT.x + rnd(-50, 50), y: XSPOT.y + rnd(-40, 40), kind: "coin", v: 5, t: 0, life: 40 }); questDone(); } } else if (ships.some((s) => !s.dead && dist(s, XSPOT) < XSPOT.r) && Math.random() < dt * .4) say("Kazmak için iki gemi de X'in yanında olmalı!"); }
    if (q.id === "kurtar") { if (!escort) escort = { x: RESCUE.x, y: RESCUE.y, a: 0, v: 0, hp: 60, max: 60, on: false, hurtT: 0 }; updEscort(dt); }
    if (q.id === "kale") spawnKale();
    if (q.id === "yilan") { if (!serp && ships.some((s) => !s.dead && dist(s, SERP) < 650)) startSerp(); if (serp) updSerp(dt); }
    if (q.id === "kraken") { if (!boss && ships.some((s) => !s.dead && dist(s, LAIR) < 700)) startBoss(); }
  }
  function questDone() { const q = QUESTS[S.q]; S.qState = 2; S.gold += q.reward; sfx.quest(); banner("Görev tamam! +" + q.reward + " altın"); say(q.id === "kraken" ? "Kraken yenildi! Limana dön, Kaptan Papağan sizi bekliyor!" : "Harika iş! Limana dönüp Kaptan Papağan'a haber verin."); ships.forEach((s) => s.cargo = false); save(); }
  function banner(t) { msg = { text: t, t: 3 }; }
  function say(t) { floats.push({ x: 0, y: 0, s: t, t: 0, tip: true }); tipText = t; tipT = 5; }
  let tipText = "", tipT = 0;
  function floatText(x, y, s, col) { if (!fast) floats.push({ x, y, s, col, t: 0 }); }
  function burst(x, y, cols, n) { if (fast) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(40, 220); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.4, 1), c: pick(cols), s: rnd(2, 6) }); } }

  /* ---------- kurtarma, kale, yılan ---------- */
  function hurtEscort(d) { if (!escort) return; escort.hp -= d; escort.hurtT = .3; sfx.hurt(); floatText(escort.x, escort.y - 30, "-" + Math.round(d), "#FF8A80");
    if (escort.hp <= 0) { burst(escort.x, escort.y, ["#F2B530", "#fff", "#BFE8FF"], 20); sfx.sink(); say("Eyvah, Hasan Dede'nin teknesi su aldı! Yüzerek adasına döndü, onu yeniden alın."); escort = { x: RESCUE.x, y: RESCUE.y, a: 0, v: 0, hp: 60, max: 60, on: false, hurtT: 0 }; enemies.forEach((e) => { if (e.prey) e.dead = true; }); } }
  function updEscort(dt) {
    const e = escort; e.hurtT = Math.max(0, e.hurtT - dt); const al = ships.filter((s) => !s.dead);
    if (!e.on) { if (al.some((s) => dist(s, e) < 170)) { e.on = true; say("Hasan Dede: Kurtarıcılarım! Beni köye götürün, ben arkanızdan gelirim."); sfx.pick(); } return; }
    let lead = null, ld = 1e9; for (const s of al) { const d = dist(s, e); if (d < ld) { ld = d; lead = s; } }
    if (lead && ld > 100) { const ta = Math.atan2(lead.y - e.y, lead.x - e.x); e.a += clamp(angD(e.a, ta), -2.6 * dt, 2.6 * dt); e.v += (Math.min(180, ld * 1.2) - e.v) * Math.min(1, dt * 2); } else e.v *= Math.pow(.3, dt);
    const nx = e.x + Math.cos(e.a) * e.v * dt, ny = e.y + Math.sin(e.a) * e.v * dt; if (onLand(nx, ny, 16)) e.a += 4 * dt; else { e.x = nx; e.y = ny; }
    if (e.v > 40 && Math.random() < dt * 6) wakes.push({ x: e.x - Math.cos(e.a) * 18, y: e.y - Math.sin(e.a) * 18, t: 0 });
    villageCD -= dt; if (villageCD <= 0) { villageCD = 5.5; const p = offscreen(); if (p) spawnEnemy("shark", p.x, p.y, { prey: true, quest: true }); }
    if (dist(e, VILLAGE_DOCK) < VILLAGE_DOCK.r) { escort = null; enemies.forEach((x) => { if (x.prey) x.dead = true; }); questDone(); say("Hasan Dede: Sağ olun çocuklar! Bütün köy size minnettar."); }
  }
  function spawnKale() { const alive = enemies.filter((e) => e.kale && !e.dead).length; if (alive + S.got >= 4) return; const used = new Set(enemies.filter((e) => e.kale && !e.dead).map((e) => e.slot)); KALE_T.forEach(([x, y], i) => { if (!used.has(i) && enemies.filter((e) => e.kale && !e.dead).length + S.got < 4) spawnEnemy("tower", x, y, { kale: true, quest: true, slot: i, hp: 150, max: 150 }); }); }
  function startSerp() { serp = { t: 0, ang: 0, x: SERP.x + 250, y: SERP.y, vx: 0, vy: 0, hp: 850, max: 850, r: 42, hist: [], dive: 0, diveCD: 7, cd: 2.5, bite: 0, hurtT: 0, kind: "serp", dead: false }; sfx.roar(); shake = .5; banner("DENİZ YILANI!"); say("Kafasına ateş edin! Dalınca kaybolur, sonra başka yerden çıkar. Yeşil zehirden kaçın!"); }
  function updSerp(dt) {
    const s = serp; s.t += dt; s.hurtT = Math.max(0, s.hurtT - dt); s.cd -= dt; s.bite = Math.max(0, s.bite - dt); s.diveCD -= dt;
    if (s.dive > 0) { s.dive -= dt; s.ang += 1.2 * dt; if (s.dive <= 0) { burst(s.x, s.y, ["#BFE8FF", "#fff", "#5AD0A0"], 20); sfx.splash(); } }
    else if (s.diveCD <= 0) { s.dive = 1.8; s.diveCD = rnd(6, 9); sfx.splash(); }
    s.ang += .5 * dt; const px = SERP.x + Math.cos(s.ang) * 250 + Math.sin(s.t * 1.7) * 30, py = SERP.y + Math.sin(s.ang) * 170;
    s.vx = (px - s.x) / Math.max(dt, .001); s.vy = (py - s.y) / Math.max(dt, .001); s.x = px; s.y = py; s.hist.unshift({ x: px, y: py }); if (s.hist.length > 130) s.hist.pop();
    if (s.dive > 0) return; const al = ships.filter((q) => !q.dead); let tg = null, td = 1e9; for (const q of al) { const d = dist(q, s); if (d < td) { td = d; tg = q; } }
    if (tg && td < 520 && s.cd <= 0) { s.cd = 2.3; const a = Math.atan2(tg.y - s.y, tg.x - s.x); for (const o of [-.25, 0, .25]) balls.push({ x: s.x, y: s.y, vx: Math.cos(a + o) * 260, vy: Math.sin(a + o) * 260, life: 2.2, own: "e", dmg: 9, venom: 1 }); sfx.cannon(); }
    for (const q of al) if (dist(q, s) < 60 && s.bite <= 0) { s.bite = 1.2; hurtShip(q, 12); }
  }
  function serpDefeated() { const s = serp; serp = null; for (let k = 0; k < 16; k++) loot.push({ x: s.x + rnd(-60, 60), y: s.y + rnd(-50, 50), kind: "coin", v: 5, t: 0, life: 40 }); burst(s.x, s.y, ["#5AD0A0", "#fff", "#FFD23F"], 50); questDone(); }
  function bigTargets() { const t = bossTargets(); if (serp && serp.dive <= 0) t.push(serp); return t; }
  function drawSerp() {
    const s = serp, segs = []; for (let k = 6; k < s.hist.length; k += 9) segs.push(s.hist[k]);
    for (let k = segs.length - 1; k >= 0; k--) { const p = segs[k], r = 30 - k * 1.6; if (r < 6) continue; ctx.globalAlpha = s.dive > 0 ? .35 : 1; ctx.fillStyle = k % 2 ? "#2E9A7A" : "#3FB88E"; ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(p.x - 5, p.y - r + 2); ctx.lineTo(p.x, p.y - r - 10); ctx.lineTo(p.x + 5, p.y - r + 2); ctx.fill(); }
    ctx.globalAlpha = 1; const a = Math.atan2(s.vy, s.vx);
    if (s.dive > 0) { for (let k = 0; k < 3; k++) { ctx.strokeStyle = "rgba(255,255,255," + (.5 - k * .15) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, 20 + k * 16 + Math.sin(clock * 6) * 4, 0, TAU); ctx.stroke(); } return; }
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a); ctx.fillStyle = s.hurtT > 0 ? "#fff" : "#3FB88E"; ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(6, 0, 48, 34, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#2E9A7A"; ctx.beginPath(); ctx.ellipse(36, 0, 18, 22, 0, 0, TAU); ctx.fill(); for (const sd of [-1, 1]) { ctx.fillStyle = "#FFE14A"; ctx.beginPath(); ctx.ellipse(14, sd * 17, 9, 7, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = OL; ctx.fillRect(13, sd * 17 - 5, 3, 10); ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.moveTo(-14, sd * 24); ctx.lineTo(-34, sd * 46); ctx.lineTo(-4, sd * 30); ctx.fill(); ctx.stroke(); } ctx.fillStyle = "#fff"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(50, sd * 6); ctx.lineTo(58, sd * 2); ctx.lineTo(50, sd * 1); ctx.fill(); } ctx.restore();
    bar(s.x, s.y - 58, 120, s.hp / s.max, "#FF5A4A");
  }

  /* ---------- Kraken ---------- */
  function startBoss() { boss = { phase: 1, t: 0, tent: [], head: null, slams: [], ink: 2, regrow: 0 }; for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .4; boss.tent.push({ x: LAIR.x + Math.cos(a) * 210, y: LAIR.y + Math.sin(a) * 170, r: 34, hp: 150, max: 150, cd: rnd(1.5, 3), sway: rnd(0, 6), hurtT: 0, kind: "tent", dead: false }); } enemies = enemies.filter((e) => e.kind === "tower"); sfx.roar(); shake = .6; banner("DEV KRAKEN UYANDI!"); say("Önce dört kolu vurun! Sudaki kırmızı halkalardan kaçın!"); }
  function bossTargets() { if (!boss) return []; const t = boss.tent.filter((x) => !x.dead); if (boss.head && !boss.head.dead) t.push(boss.head); return t; }
  function hitBoss(t, d) { t.hp -= d; t.hurtT = .2; sfx.hit(); floatText(t.x, t.y - 40, "-" + d, "#FFE14A"); if (t.hp <= 0 && !t.dead) { t.dead = true; burst(t.x, t.y, ["#B04A8A", "#E87AB8", "#fff"], 26); sfx.sink(); if (t.kind === "serp") serpDefeated(); else if (t.kind === "head") bossDefeated(); else if (boss.tent.every((x) => x.dead) && boss.phase === 1) { boss.phase = 2; boss.head = { x: LAIR.x, y: LAIR.y, r: 70, hp: 900, max: 900, hurtT: 0, kind: "head", dead: false }; sfx.roar(); shake = .6; banner("KRAKEN'İN KAFASI ÇIKTI!"); say("Şimdi kafasına ateş edin! Mürekkep toplarından kaçın!"); } } }
  function updBoss(dt) {
    const b = boss; b.t += dt; const al = ships.filter((s) => !s.dead);
    for (const t of b.tent) { if (t.dead) continue; t.hurtT = Math.max(0, t.hurtT - dt); t.cd -= dt; if (t.cd <= 0 && al.length) { t.cd = rnd(2.8, 4); const s = pick(al); b.slams.push({ x: s.x, y: s.y, t: 1.3, r: 70 }); } }
    for (const sl of b.slams) { sl.t -= dt; if (sl.t <= 0 && !sl.done) { sl.done = 1; shake = .3; sfx.splash(); burst(sl.x, sl.y, ["#BFE8FF", "#fff", "#B04A8A"], 20); for (const s of al) if (dist(s, sl) < sl.r + 18) hurtShip(s, 16); } } b.slams = b.slams.filter((s) => s.t > -.4);
    if (b.phase === 2 && b.head && !b.head.dead) { b.head.hurtT = Math.max(0, b.head.hurtT - dt); b.ink -= dt; if (b.ink <= 0) { b.ink = 3; const n = 12, off = rnd(0, 1); for (let k = 0; k < n; k++) { const a = (k + off) / n * TAU; balls.push({ x: LAIR.x, y: LAIR.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: 3.5, own: "e", dmg: 9, ink: 1 }); } sfx.cannon(); }
      b.regrow += dt; if (b.regrow > 14) { b.regrow = 0; const dead = b.tent.filter((t) => t.dead).slice(0, 2); dead.forEach((t) => { t.dead = false; t.hp = 90; t.max = 90; }); if (dead.length) say("Kraken'in kolları yeniden çıktı!"); } }
    // girdap: gemileri yavaşça çeker
    for (const s of al) { const d = dist(s, LAIR); if (d < 300 && d > 120) { s.x += (LAIR.x - s.x) / d * 30 * dt; s.y += (LAIR.y - s.y) / d * 30 * dt; } if (d < 110) { s.x += (s.x - LAIR.x) / d * 120 * dt; s.y += (s.y - LAIR.y) / d * 120 * dt; } }
  }
  function bossDefeated() { boss = null; for (let k = 0; k < 30; k++) loot.push({ x: LAIR.x + rnd(-120, 120), y: LAIR.y + rnd(-100, 100), kind: "coin", v: 5, t: 0, life: 60 }); S.won = true; questDone(); burst(LAIR.x, LAIR.y, ["#FFD23F", "#fff", "#E87AB8"], 60); }

  /* ---------- liman paneli ---------- */
  const panel = $("panel"), pin = $("pin");
  function parrotCanvas() { const c = document.createElement("canvas"); c.width = 176; c.height = 176; const x = c.getContext("2d"); x.scale(1.6, 1.6); x.lineWidth = 3; x.strokeStyle = OL; x.lineJoin = "round";
    x.fillStyle = "#3FA34D"; x.beginPath(); x.ellipse(55, 70, 26, 32, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#E8463F"; x.beginPath(); x.arc(55, 40, 24, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#FFD23F"; x.beginPath(); x.ellipse(40, 75, 12, 22, .3, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#4DA3FF"; x.beginPath(); x.ellipse(70, 78, 12, 22, -.3, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(62, 36, 8, 0, TAU); x.fill(); x.stroke(); x.fillStyle = OL; x.beginPath(); x.arc(64, 37, 4, 0, TAU); x.fill(); x.fillStyle = "#FFD23F"; x.beginPath(); x.moveTo(72, 42); x.quadraticCurveTo(92, 44, 80, 62); x.quadraticCurveTo(76, 52, 68, 50); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = "#1E1E1E"; x.beginPath(); x.moveTo(28, 26); x.lineTo(82, 26); x.lineTo(70, 6); x.lineTo(40, 6); x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.beginPath(); x.arc(55, 16, 4, 0, TAU); x.fill(); return c; }
  function openPort() {
    if (!S) return; ships.forEach((s) => { if (!s.dead) s.hp = shipMaxHp(); s.v = 0; }); const q = QUESTS[S.q];
    pin.innerHTML = ""; const h = document.createElement("h2"); h.textContent = "⚓ Liman"; pin.append(h);
    const talk = document.createElement("div"); talk.className = "talk"; talk.append(parrotCanvas()); const p = document.createElement("p"); talk.append(p); pin.append(talk);
    let btnLabel = "Denize açıl", act = null;
    if (S.won && S.q >= QUESTS.length - 1 && S.qState === 2) { p.innerHTML = "<b>Kaptan Papağan:</b> Kraken'i yendiniz! Siz bu denizlerin en cesur kaptanlarısınız. Artık serbestçe dolaşabilir, korsan avlayıp hazine toplayabilirsiniz. Ahoy!"; S.q = QUESTS.length; S.qState = 0; save(); }
    else if (!q) p.innerHTML = "<b>Kaptan Papağan:</b> Denizler sizden sorulur kaptanlar! Korsanlar yine ortalıkta, sandıklar sizi bekliyor.";
    else if (S.qState === 2) { p.innerHTML = "<b>Kaptan Papağan:</b> Aferin tayfalar! “" + q.title + "” görevi tamamlandı. Ödülünüz kesenize kondu. Sıradaki göreve hazır mısınız?"; S.q++; S.qState = 0; save(); act = () => {}; btnLabel = "Sıradaki görev"; }
    else if (S.qState === 0) { p.innerHTML = "<b>Görev " + (S.q + 1) + "/" + QUESTS.length + " · " + q.title + "</b><br>" + q.say; btnLabel = "Görevi kabul et ⚓"; act = acceptQuest; }
    else p.innerHTML = "<b>Kaptan Papağan:</b> Görevin hâlâ sürüyor: " + q.short + ". Gemileriniz onarıldı, haydi!";
    if (q && S.qState === 0 && p.innerHTML.includes("Aferin")) {}
    const g = document.createElement("p"); g.innerHTML = "Ortak kese: <b class='gold'>" + S.gold + " altın</b> · Gemiler tamir edildi."; pin.append(g);
    const ups = document.createElement("div"); ups.className = "ups";
    const UP = [{ k: "hull", ic: "🛡️", n: "Gövde", d: "+30 can", p: [90, 170, 280] }, { k: "gun", ic: "💣", n: "Toplar", d: ["+3 hasar", "çift gülle", "hızlı atış"], p: [80, 160, 260] }, { k: "sail", ic: "⛵", n: "Yelken", d: "+%13 hız", p: [70, 140, 220] }];
    for (const u of UP) { const lv = S.up[u.k], b = document.createElement("button"); b.type = "button"; b.className = "up"; const price = u.p[lv]; b.innerHTML = "<span class='ic'>" + u.ic + "</span><b>" + u.n + "</b><small>" + (lv < 3 ? (Array.isArray(u.d) ? u.d[lv] : u.d) : "en üst seviye") + "</small><span class='lv'>" + [0, 1, 2].map((i) => "<i class='" + (i < lv ? "on" : "") + "'></i>").join("") + "</span><span class='pr'>" + (lv < 3 ? price + " altın" : "✓") + "</span>"; b.disabled = lv >= 3 || S.gold < price; b.onclick = () => { if (S.gold < price) return; S.gold -= price; S.up[u.k]++; sfx.coin(); ships.forEach((s) => s.hp = shipMaxHp()); save(); openPort2(); }; ups.append(b); }
    pin.append(ups);
    const bx = document.createElement("div"); bx.className = "menu-btns"; const go = document.createElement("button"); go.type = "button"; go.className = "btn go big"; go.textContent = btnLabel; go.onclick = () => { audio(); if (act) { act(); if (btnLabel === "Sıradaki görev") { openPort2(); return; } } panel.hidden = true; ships.forEach((s) => { if (dist(s, DOCK) < DOCK.r + 40) { s.x = DOCK.x + 130; s.a = 0; } }); }; bx.append(go); pin.append(bx);
    panel.hidden = false; go.focus(); if (fast) { /* testte panel açık kalır */ }
  }
  function openPort2() { openPort(); }

  /* ---------- çizim ---------- */
  function drawShip(c, s, x, y) {
    c.save(); c.translate(x, y); c.rotate(s.a); c.scale(1.15, 1.15); const bob = Math.sin(clock * 3 + s.i) * .04;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(6, 8, 40, 18, 0, 0, TAU); c.fill();
    c.lineWidth = 3; c.strokeStyle = OL; c.lineJoin = "round";
    c.beginPath(); c.moveTo(42, 0); c.quadraticCurveTo(26, -20, -30, -17); c.lineTo(-36, -12); c.lineTo(-36, 12); c.lineTo(-30, 17); c.quadraticCurveTo(26, 20, 42, 0); c.closePath(); c.fillStyle = "#9A6234"; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(34, 0); c.quadraticCurveTo(20, -13, -26, -11); c.lineTo(-30, 0); c.lineTo(-26, 11); c.quadraticCurveTo(20, 13, 34, 0); c.closePath(); c.fillStyle = "#C8925A"; c.fill();
    c.strokeStyle = "rgba(90,50,20,.45)"; c.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(-26, k * 4.5); c.lineTo(28 - Math.abs(k) * 5, k * 4.5); c.stroke(); }
    c.fillStyle = "#3A3A3A"; for (const sd of [-1, 1]) for (const px of [-12, 6]) { c.fillRect(px - 4, sd * 17 - 3, 8, 6); }
    if (s.cargo) { c.fillStyle = "#B8862E"; c.fillRect(-24, -7, 14, 14); c.strokeStyle = OL; c.lineWidth = 2; c.strokeRect(-24, -7, 14, 14); c.beginPath(); c.moveTo(-24, 0); c.lineTo(-10, 0); c.stroke(); }
    // yelken
    c.save(); const bill = 14 + Math.min(10, (s.v || 0) / 20) + bob * 40; for (const [px, w] of [[-8, 27], [14, 20]]) { c.fillStyle = "#5A3A1E"; c.fillRect(px - 2, -w - 3, 4, w * 2 + 6); c.beginPath(); c.moveTo(px - 3, -w); c.quadraticCurveTo(px + bill + 4, 0, px - 3, w); c.quadraticCurveTo(px + bill * .4, 0, px - 3, -w); c.fillStyle = s.col || SAIL[s.i || 0]; c.fill(); c.strokeStyle = OL; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, -w * .5); c.quadraticCurveTo(px + bill * .8, 0, px, w * .5); c.stroke(); } c.fillStyle = s.flag || COLS[s.i || 0]; c.beginPath(); c.arc(-8 + bill * .55, 0, 6, 0, TAU); c.fill(); if (s.col) { c.fillStyle = "#fff"; c.beginPath(); c.arc(-8 + bill * .55, 0, 2.5, 0, TAU); c.fill(); } c.fillStyle = "#3A2A1A"; c.beginPath(); c.arc(-8, 0, 3.5, 0, TAU); c.arc(14, 0, 3, 0, TAU); c.fill(); c.restore();
    c.fillStyle = s.flag || COLS[s.i || 0]; c.beginPath(); c.moveTo(-34, -3); c.lineTo(-48, -8 + Math.sin(clock * 8) * 2); c.lineTo(-48, 2 + Math.sin(clock * 8) * 2); c.lineTo(-34, 3); c.fill();
    c.restore();
  }
  function drawEnemy(c, e, x, y) {
    if (e.kind === "shark") { c.save(); c.translate(x, y); c.rotate(e.a); c.scale(1.7, 1.7); c.fillStyle = "rgba(40,60,80,.35)"; c.beginPath(); c.ellipse(-4, 0, 30, 12, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-22, -6); c.quadraticCurveTo(-40, 0, -22, 6); c.stroke(); c.fillStyle = e.hurtT > 0 ? "#fff" : "#5A6A7A"; c.strokeStyle = OL; c.lineWidth = 2.5; c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(-4, -4, -12, -1); c.lineTo(-6, 0); c.lineTo(-12, 1); c.quadraticCurveTo(-4, 4, 10, 0); c.fill(); c.beginPath(); c.moveTo(4, 0); c.lineTo(-8, -16); c.lineTo(-10, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); return; }
    if (e.kind === "tower") { c.save(); c.translate(x, y); c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(6, 8, 28, 12, 0, 0, TAU); c.fill(); c.fillStyle = e.hurtT > 0 ? "#fff" : "#6A6A7A"; c.strokeStyle = OL; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "#4A4A5A"; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.fillRect(Math.cos(a) * 20 - 4, Math.sin(a) * 20 - 4, 8, 8); } c.fillStyle = "#2A2A2A"; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.fillStyle = "#1E1E1E"; c.fillRect(-2, -34, 4, 16); c.fillStyle = "#111"; c.fillRect(2, -34, 16, 10); c.restore(); return; }
    drawShip(c, { a: e.a, v: Math.hypot(e.vx, e.vy), i: 0, col: "#3A3A3A", flag: "#1E1E1E" }, x, y);
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + Math.cos(e.a) * 4, y + Math.sin(e.a) * 4, 4, 0, TAU); c.fill();
  }
  function bar(x, y, w, f, col) { ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(x - w / 2, y, w, 6); ctx.fillStyle = col; ctx.fillRect(x - w / 2 + 1, y + 1, (w - 2) * clamp(f, 0, 1), 4); }
  function txt(s, x, y, size, col, al, stroke) { ctx.font = "700 " + size + "px Fredoka, sans-serif"; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; if (stroke !== false) { ctx.lineWidth = Math.max(3, size * .18); ctx.strokeStyle = "rgba(10,30,50,.85)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ox = Math.round(cam.x - W / 2 + (shake > 0 ? rnd(-5, 5) * shake * 4 : 0)), oy = Math.round(cam.y - H / 2 + (shake > 0 ? rnd(-5, 5) * shake * 4 : 0));
    // deniz
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2E8AD0"); g.addColorStop(1, "#1E6FA8"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 2.5; const gs = 90, sx0 = Math.floor(ox / gs) - 1, sy0 = Math.floor(oy / gs) - 1;
    for (let gx = sx0; gx < sx0 + W / gs + 3; gx++) for (let gy = sy0; gy < sy0 + H / gs + 3; gy++) { const hsh = hash(gx, gy); if (hsh > .55) continue; const wx = gx * gs + hsh * 60 + Math.sin(clock * .8 + gy) * 10 - ox, wy = gy * gs + hash(gy, gx) * 60 - oy; ctx.beginPath(); ctx.arc(wx, wy, 10, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    if (ox < 0 || oy < 0 || ox + W > WW || oy + H > WH) { ctx.fillStyle = "rgba(10,30,60,.5)"; if (ox < 0) ctx.fillRect(0, 0, -ox, H); if (oy < 0) ctx.fillRect(0, 0, W, -oy); }
    ctx.save(); ctx.translate(-ox, -oy);
    // girdap
    if (S && S.q >= QUESTS.length - 1) { ctx.save(); ctx.translate(LAIR.x, LAIR.y); for (let k = 0; k < 5; k++) { ctx.strokeStyle = "rgba(20,60,110," + (.35 - k * .05) + ")"; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, 60 + k * 50, clock * (1 + k * .2), clock * (1 + k * .2) + 4.2); ctx.stroke(); } ctx.restore(); }
    // dümen izleri
    for (const w of wakes) { ctx.globalAlpha = Math.max(0, .32 - w.t * .2); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w.x, w.y, 4 + w.t * 12, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1;
    // adalar
    for (const s of ISL) { if (!s.cv) renderIsland(s); if (s.x + s.sz / 2 < ox || s.x - s.sz / 2 > ox + W || s.y + s.sz / 2 < oy || s.y - s.sz / 2 > oy + H) continue; ctx.drawImage(s.cv, s.x - s.sz / 2, s.y - s.sz / 2); if (s.name && s.kind !== "port") txt(s.name, s.x, s.y + s.r * .95 + 16, 16, "#FFF6DE"); }
    // fener
    { const on = S && (S.q > 4 || (QUESTS[S.q] && QUESTS[S.q].id === "fener" && defendT > 0)); ctx.save(); ctx.translate(3050, 380); ctx.fillStyle = "#fff"; ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(-10, -60); ctx.lineTo(10, -60); ctx.lineTo(16, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#E8463F"; ctx.fillRect(-12, -40, 24, 10); ctx.fillRect(-14, -14, 28, 10); ctx.fillStyle = on ? "#FFE14A" : "#6A6A7A"; ctx.fillRect(-10, -76, 20, 16); ctx.strokeRect(-10, -76, 20, 16); ctx.fillStyle = "#E8463F"; ctx.beginPath(); ctx.moveTo(-13, -76); ctx.lineTo(0, -90); ctx.lineTo(13, -76); ctx.fill(); if (on) { ctx.globalAlpha = .25; ctx.fillStyle = "#FFF4A0"; const a = clock; ctx.beginPath(); ctx.moveTo(0, -68); ctx.arc(0, -68, 380, a, a + .35); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -68); ctx.arc(0, -68, 380, a + Math.PI, a + Math.PI + .35); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; } ctx.restore(); }
    // X
    if (S && QUESTS[S.q] && QUESTS[S.q].id === "hazine" && S.qState === 1) { ctx.strokeStyle = "#C8302A"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(XSPOT.x - 18, XSPOT.y + 85 - 18); ctx.lineTo(XSPOT.x + 18, XSPOT.y + 85 + 18); ctx.moveTo(XSPOT.x + 18, XSPOT.y + 85 - 18); ctx.lineTo(XSPOT.x - 18, XSPOT.y + 85 + 18); ctx.stroke(); ctx.setLineDash([10, 10]); ctx.strokeStyle = "rgba(255,225,74,.7)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(XSPOT.x, XSPOT.y, XSPOT.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); if (digT > 0) { bar(XSPOT.x, XSPOT.y - 40, 120, digT / 4, "#FFD23F"); } }
    // bölge halkaları
    const q = S && QUESTS[S.q]; if (q && S.qState === 1) { const z = q.id === "erzak" ? VILLAGE_DOCK : q.id === "fener" ? LIGHT : null; if (z) { ctx.setLineDash([12, 12]); ctx.strokeStyle = "rgba(255,225,74,.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); } }
    ctx.setLineDash([10, 10]); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(DOCK.x, DOCK.y, DOCK.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); txt("⚓ Liman", DOCK.x, DOCK.y - DOCK.r - 12, 16, "#FFF6DE");
    // ganimet
    for (const l of loot) { const b = Math.sin(l.t * 3 + l.x) * 3; if (l.kind === "barrel") { ctx.save(); ctx.translate(l.x, l.y + b); ctx.fillStyle = "#9A6234"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 13, 10, Math.sin(l.t) * .3, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#3A2A1A"; ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-6, 8); ctx.moveTo(6, -8); ctx.lineTo(6, 8); ctx.stroke(); ctx.restore(); }
      else if (l.kind === "coin") { ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(l.x, l.y + b, 7 * Math.abs(Math.cos(l.t * 4)) + 1, 7, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
      else if (l.kind === "chest") { ctx.save(); ctx.translate(l.x, l.y); ctx.fillStyle = "#8A5A2E"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.fillRect(-16, -10, 32, 20); ctx.strokeRect(-16, -10, 32, 20); ctx.fillStyle = "#FFD23F"; ctx.fillRect(-16, -3, 32, 4); ctx.fillRect(-3, -6, 6, 9); ctx.globalAlpha = .5 + .5 * Math.sin(clock * 4); ctx.fillStyle = "#FFF4A0"; ctx.beginPath(); ctx.arc(14, -14, 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.restore(); }
      else if (l.kind === "bottle") { ctx.save(); ctx.translate(l.x, l.y + b); ctx.rotate(.6 + Math.sin(l.t) * .2); ctx.globalAlpha = .4 + .3 * Math.sin(clock * 5); ctx.fillStyle = "#FFE14A"; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = "rgba(160,230,200,.85)"; ctx.strokeStyle = OL; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 4, 9, 14, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#8A5A2E"; ctx.fillRect(-4, -16, 8, 7); ctx.fillStyle = "#F2E2B8"; ctx.fillRect(-4, 0, 8, 9); ctx.restore(); } }
    // düşmanlar
    for (const e of enemies) { if (e.dead) continue; if (e.x < ox - 60 || e.x > ox + W + 60 || e.y < oy - 60 || e.y > oy + H + 60) continue; drawEnemy(ctx, e, e.x, e.y); if (e.hp < e.max) bar(e.x, e.y - 40, 50, e.hp / e.max, "#FF5A4A"); }
    if (boss) drawBoss();
    if (serp) drawSerp();
    if (escort) { ctx.save(); ctx.translate(escort.x, escort.y); ctx.scale(.72, .72); if (escort.hurtT > 0) ctx.globalAlpha = .6; drawShip(ctx, { a: escort.a, v: escort.v, i: 0, col: "#FFE08A", flag: "#F2B530" }, 0, 0); ctx.restore(); ctx.globalAlpha = 1; txt("Hasan Dede", escort.x, escort.y - 36, 13, "#FFE08A"); bar(escort.x, escort.y - 28, 44, escort.hp / escort.max, "#5AD07A"); if (!escort.on) { ctx.globalAlpha = .5 + .5 * Math.sin(clock * 5); txt("İmdat!", escort.x, escort.y - 56, 16, "#fff"); ctx.globalAlpha = 1; } }
    // gemiler
    for (const s of ships) { if (s.dead) { ctx.globalAlpha = .5; ctx.fillStyle = "#fff"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(s.x + Math.sin(clock * 3 + k) * 12, s.y - k * 10, 8 - k * 2, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; txt(Math.ceil(s.dead) + "", s.x, s.y - 40, 18, "#fff"); continue; }
      if (s.hurtT > 0) ctx.globalAlpha = .6; drawShip(ctx, s, s.x, s.y); ctx.globalAlpha = 1; txt(s.name, s.x, s.y - 44, 14, COLS[s.i]); bar(s.x, s.y - 34, 54, s.hp / shipMaxHp(), s.hp / shipMaxHp() > .35 ? "#5AD07A" : "#FF5A4A");
      if (s.hp / shipMaxHp() < .3 && Math.random() < .3) parts.push({ x: s.x, y: s.y, vx: rnd(-10, 10), vy: -30, life: .8, c: "rgba(60,60,60,.6)", s: 6 }); }
    // gülleler
    for (const b of balls) { ctx.fillStyle = b.ink ? "#3A1A4A" : b.venom ? "#5AD07A" : "#2A2A2A"; ctx.beginPath(); ctx.arc(b.x, b.y, b.ink ? 9 : 6, 0, TAU); ctx.fill(); if (b.own === "p") { ctx.fillStyle = "rgba(255,200,80,.5)"; ctx.beginPath(); ctx.arc(b.x - b.vx * .02, b.y - b.vy * .02, 4, 0, TAU); ctx.fill(); } }
    for (const p of parts) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    for (const f of floats) { if (f.tip) continue; ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4); txt(f.s, f.x, f.y - f.t * 30, 18, f.col); ctx.globalAlpha = 1; }
    ctx.restore();
    if (state === "play") hud();
    if (paused) { ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(0, 0, W, H); txt("Mola", W / 2, H / 2, 60, "#fff"); }
  }
  function drawBoss() {
    const b = boss;
    for (const sl of b.slams) { if (sl.t <= 0) continue; ctx.strokeStyle = "rgba(255,60,60," + (.4 + .4 * Math.sin(clock * 20)) + ")"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r, 0, TAU); ctx.stroke(); ctx.fillStyle = "rgba(255,60,60,.15)"; ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r * (1 - sl.t / 1.3), 0, TAU); ctx.fill(); }
    for (const t of b.tent) { if (t.dead) { ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.arc(t.x, t.y, 20, 0, TAU); ctx.fill(); continue; } const sw = Math.sin(clock * 2 + t.sway) * 18; ctx.lineCap = "round"; ctx.strokeStyle = OL; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(t.x, t.y + 20); ctx.quadraticCurveTo(t.x + sw, t.y - 40, t.x - sw * .6, t.y - 90); ctx.stroke(); ctx.strokeStyle = t.hurtT > 0 ? "#fff" : "#B04A8A"; ctx.lineWidth = 28; ctx.stroke(); ctx.fillStyle = "#E87AB8"; for (let k = 0; k < 4; k++) { const tt = k / 4; ctx.beginPath(); ctx.arc(t.x + sw * tt * 1.2 - 8, t.y + 10 - tt * 90, 5, 0, TAU); ctx.fill(); } ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.ellipse(t.x, t.y + 22, 30, 9, 0, 0, TAU); ctx.fill(); bar(t.x, t.y + 38, 60, t.hp / t.max, "#FF5A4A"); }
    const hd = b.head; if (hd && !hd.dead) { const rise = Math.min(1, b.t), y = hd.y - 20 * rise; ctx.save(); ctx.translate(hd.x, y); ctx.fillStyle = hd.hurtT > 0 ? "#fff" : "#B04A8A"; ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -30, 70, 86, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#E87AB8"; for (const [a, c2] of [[-30, -70], [24, -86], [36, -40], [-40, -20]]) { ctx.beginPath(); ctx.arc(a, c2, 9, 0, TAU); ctx.fill(); } for (const sd of [-1, 1]) { ctx.fillStyle = "#FFE14A"; ctx.beginPath(); ctx.ellipse(sd * 26, 4, 16, 20, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = OL; ctx.fillRect(sd * 26 - 3, -10, 6, 28); } ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.ellipse(0, 50, 90, 16, 0, 0, TAU); ctx.fill(); ctx.restore(); bar(hd.x, hd.y + 70, 140, hd.hp / hd.max, "#FF5A4A"); }
  }
  function hud() {
    ctx.fillStyle = "rgba(8,30,50,.72)"; ctx.fillRect(0, 0, W, 40);
    ships.forEach((s, i) => { const x = 12 + i * 220; ctx.fillStyle = COLS[i]; ctx.beginPath(); ctx.arc(x + 12, 20, 10, 0, TAU); ctx.fill(); txt(s.name, x + 28, 20, 15, "#fff", "left"); ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(x + 100, 13, 100, 14); ctx.fillStyle = s.dead ? "#888" : s.hp / shipMaxHp() > .35 ? "#5AD07A" : "#FF5A4A"; ctx.fillRect(x + 102, 15, 96 * (s.dead ? 0 : s.hp / shipMaxHp()), 10); if (s.cargo) txt("📦", x + 210, 20, 15, "#fff", "center", false); });
    ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(470, 20, 9, 0, TAU); ctx.fill(); ctx.stroke(); txt(String(S.gold), 484, 20, 17, "#FFE14A", "left");
    const q = QUESTS[S.q]; const qt = !q ? "Serbest dolaşım" : S.qState === 1 ? (q.id === "fener" && defendT > 0 ? "Feneri koru: " + Math.max(0, Math.ceil(30 - defendT)) + " sn" : q.id === "harita" ? q.short + " (" + S.bottles.length + "/3)" : q.id === "korsan" ? q.short + " (" + S.got + "/3)" : q.id === "erzak" ? q.short + " (" + S.got + "/2)" : q.id === "kale" ? q.short + " (" + S.got + "/4)" : q.id === "kurtar" && escort && escort.on ? "Hasan Dede'yi köye götür" : q.short) : S.qState === 2 ? "Limana dön, ödülünü anlat!" : "Limana git: yeni görev";
    txt("🗺️ " + qt, 948, 20, 15, "#FFF6DE", "right");
    // görev oku
    const t = questTarget(); if (t) { const sx = t.x - (cam.x - W / 2), sy = t.y - (cam.y - H / 2); if (sx < 30 || sx > W - 30 || sy < 60 || sy > H - 30) { const a = Math.atan2(sy - H / 2, sx - W / 2); const ex = clamp(W / 2 + Math.cos(a) * 1000, 40, W - 40), ey = clamp(H / 2 + Math.sin(a) * 1000, 70, H - 40); ctx.save(); ctx.translate(ex, ey); ctx.rotate(a); ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-10, -15); ctx.lineTo(-4, 0); ctx.lineTo(-10, 15); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); txt(t.label, ex - Math.cos(a) * 34, ey - Math.sin(a) * 30, 13, "#FFE14A"); } }
    // mini harita
    const mw = 180, mh = 120, mx = W - mw - 10, my = H - mh - 10, k = mw / WW; ctx.fillStyle = "rgba(10,50,90,.75)"; ctx.fillRect(mx, my, mw, mh); ctx.strokeStyle = "#F2E2B8"; ctx.lineWidth = 2; ctx.strokeRect(mx, my, mw, mh);
    for (const s of ISL) { ctx.fillStyle = s.kind === "enemy" ? "#6A8A4A" : "#E8D08A"; ctx.beginPath(); ctx.ellipse(mx + s.x * k, my + s.y * k, Math.max(2, s.r * k), Math.max(2, s.r * k * .82), 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.strokeRect(mx + (cam.x - W / 2) * k, my + (cam.y - H / 2) * k, W * k, H * k);
    if (t) { ctx.fillStyle = "#FFD23F"; ctx.beginPath(); ctx.arc(mx + t.x * k, my + t.y * k, 3.5 + Math.sin(clock * 6), 0, TAU); ctx.fill(); }
    ships.forEach((s) => { if (s.dead) return; ctx.fillStyle = COLS[s.i]; ctx.beginPath(); ctx.arc(mx + s.x * k, my + s.y * k, 3.5, 0, TAU); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.stroke(); });
    // ipucu, afiş
    if (tipT > 0 && tipText) { tipT -= 1 / 60; ctx.font = "600 16px Fredoka, sans-serif"; const words = tipText.split(" "), lines = []; let cur = ""; for (const w of words) { const tt = cur ? cur + " " + w : w; if (ctx.measureText(tt).width > 520 && cur) { lines.push(cur); cur = w; } else cur = tt; } lines.push(cur); const w2 = Math.min(560, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30), hh = lines.length * 21 + 14; ctx.globalAlpha = Math.min(1, tipT * 2); ctx.fillStyle = "rgba(255,246,222,.95)"; ctx.fillRect(W / 2 - w2 / 2, 50, w2, hh); ctx.strokeStyle = "#8A5A2E"; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - w2 / 2, 50, w2, hh); ctx.fillStyle = "#3A2410"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; lines.forEach((l, i) => ctx.fillText(l, W / 2, 50 + 17 + i * 21)); ctx.globalAlpha = 1; }
    if (msg) { ctx.globalAlpha = Math.min(1, msg.t * 2); txt(msg.text, W / 2, H / 2 - 80, 40, "#FFD23F"); ctx.globalAlpha = 1; }
  }

  /* ---------- kurulum ---------- */
  function drawLogo() { const c = $("logoCv"), x = c.getContext("2d"); x.clearRect(0, 0, 440, 160); const g = x.createLinearGradient(0, 80, 0, 160); g.addColorStop(0, "rgba(46,138,208,0)"); g.addColorStop(1, "rgba(46,138,208,.8)"); x.fillStyle = g; x.fillRect(0, 80, 440, 80); const old = ctx; ctx = x; x.save(); x.translate(150, 96); x.scale(1.6, 1.6); drawShip(x, { a: -.3, v: 200, i: 0 }, 0, 0); x.restore(); x.save(); x.translate(300, 100); x.scale(1.6, 1.6); drawShip(x, { a: -.1, v: 200, i: 1 }, 0, 0); x.restore(); ctx = old; }
  function cfgUI() { $("n0").value = setupCfg.n0; $("n1").value = setupCfg.n1; const ct = $("cpuT"), et = $("easyT"); ct.setAttribute("aria-pressed", setupCfg.cpu ? "true" : "false"); ct.textContent = setupCfg.cpu ? "🤖 Bilgisayar" : "👤 İnsan"; et.setAttribute("aria-pressed", setupCfg.easy ? "true" : "false"); et.textContent = setupCfg.easy ? "⭐ Kolay" : "Normal"; $("cont").hidden = !load(); }
  $("cpuT").onclick = () => { setupCfg.cpu = !setupCfg.cpu; cfgUI(); };
  $("easyT").onclick = () => { setupCfg.easy = !setupCfg.easy; cfgUI(); };
  function readCfg() { setupCfg.n0 = $("n0").value.trim() || "Enes"; setupCfg.n1 = $("n1").value.trim() || "Egemen"; cfg = Object.assign({}, setupCfg); try { localStorage.setItem(SAVE + ":cfg", JSON.stringify(setupCfg)); } catch (e) {} }
  $("start").onclick = () => { audio(); if (load() && !confirm("Kayıtlı macera silinip baştan başlansın mı?")) return; readCfg(); S = fresh(); startGame(true); };
  $("cont").onclick = () => { audio(); readCfg(); S = load(); startGame(false); };
  $("menuBtn").onclick = () => { save(); state = "setup"; panel.hidden = true; $("setup").hidden = false; cfgUI(); };
  $("pauseBtn").onclick = () => { if (state === "play" && panel.hidden) paused = !paused; };
  document.addEventListener("visibilitychange", () => { if (document.hidden && state === "play") { paused = true; save(); } });
  addEventListener("pagehide", save);
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  /* ---------- ölçek ve döngü ---------- */
  const stage = $("stage"), screen = $("screen");
  function fit() { const cs = getComputedStyle(screen), w = screen.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = screen.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 52, 11, 18).toFixed(1) + "px"); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screen); fit();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!fast) update(dt); draw(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawLogo); drawLogo(); cfgUI();
  setInterval(() => { if (state === "play") save(); }, 10000);

  window.__kd = { get serp() { return serp; }, get escort() { return escort; }, SERP, RESCUE, get S() { return S; }, set S(v) { S = v; }, get ships() { return ships; }, get enemies() { return enemies; }, get boss() { return boss; }, get loot() { return loot; }, update, setFast(v) { fast = v; }, keys, startGame, acceptQuest, questTarget, QUESTS, openPort, DOCK, VILLAGE_DOCK, LIGHT, XSPOT, LAIR, BOTTLES, get state() { return state; }, cam, spawnEnemy, readCfg, setupCfg };
})();
