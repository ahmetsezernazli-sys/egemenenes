(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "minik-lunapark";

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 18) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const TUNE = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 784, 659, 587];
  const sfx = {
    tune(dur) { if (!ac) return; const t = now(); for (let i = 0; i < Math.floor(dur / .28); i++) tone(TUNE[i % TUNE.length], .25, "sine", .045, t + i * .28); },
    ticket() { tone(1319, .06, "square", .035); tone(1760, .1, "square", .035, now() + .05); }, pop() { tone(900 + Math.random() * 400, .06, "square", .05, 0, 200); noise(.06, .15, 2500, 1); },
    whoosh() { noise(.6, .1, 700, .5); }, build() { const t = now(); for (let i = 0; i < 4; i++) { noise(.05, .2, 1200, 3); tone(300, .05, "square", .04, t + i * .18); } },
    done() { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, "triangle", .08, t + i * .1)); }, tap() { tone(700, .05, "triangle", .05); }, no() { tone(220, .15, "sine", .06); },
    boom() { noise(.6, .25, 500, .6); const t = now(); for (let i = 0; i < 6; i++) noise(.08, .06, 4000, 2); tone(160, .3, "sine", .08, t, 60); }, swoosh() { tone(300, .5, "sine", .05, 0, 1200); },
    happy() { const t = now(); [880, 1175].forEach((f, i) => tone(f, .1, "sine", .05, t + i * .08)); }
  };
  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find(v => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let bubble = null;
  function say(t) { bubble = { t, time: 0 }; if (!canSpeak || muted || !trVoice || fast) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.15; speechSynthesis.speak(u); } catch (e) {} }
  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- veriler ----------
  const RIDES = {
    carousel: { n: "Atlıkarınca", price: 0, seats: 4, dur: 6, say: "Atlıkarınca dönüyor!" },
    balloon: { n: "Balon Patlat", price: 5, stand: true, say: "Balonları patlat!" },
    wheel: { n: "Dönme Dolap", price: 8, seats: 6, dur: 8, say: "Dönme dolap! Yükseklere çıkıyoruz!" },
    candy: { n: "Pamuk Şeker", price: 10, stand: true, say: "Pamuk şeker yapalım!" },
    swing: { n: "Salıncaklı Kule", price: 14, seats: 6, dur: 6, say: "Salıncaklar uçuyor!" },
    coaster: { n: "Hız Treni", price: 18, seats: 4, dur: 7, say: "Hız treni! Sıkı tutunun!" },
    ship: { n: "Korsan Gemisi", price: 24, seats: 5, dur: 6, say: "Korsan gemisi sallanıyor!" }
  };
  const ORDER = ["carousel", "balloon", "wheel", "candy", "swing", "coaster", "ship"];
  const PLOTS = [380, 760, 1140, 1520, 1900, 2280, 2660], WW = 2900, GY = 480, PATHY = 508;
  const ANIM = [
    { n: "tavşan", c: "#F2F2F2", d: "#D8C8C8", ear: "long" }, { n: "ayı", c: "#A8724A", d: "#7A4A2A", ear: "round" }, { n: "tilki", c: "#F28A3A", d: "#B85A1A", ear: "tri" },
    { n: "kedi", c: "#9A9AAA", d: "#6A6A7A", ear: "tri" }, { n: "domuz", c: "#F8B8C8", d: "#D88A9A", ear: "pig" }, { n: "panda", c: "#FBFBFB", d: "#2A2A2A", ear: "panda" }
  ];
  let S = { tickets: 4, built: { 0: "carousel" }, night: false, seen: 0 };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  // ---------- dünya durumu ----------
  let camX = 0, camV = 0, clock = 0, visitors = [], spawnT = 1, coins = [], parts = [], fireworks = [], rides = {}, menu = null, mini = null, celebrate = 0;
  function rideState(i) { if (!rides[i]) rides[i] = { run: 0, t: 0, riders: [], build: 0, ang: 0 }; return rides[i]; }
  for (const k in S.built) rideState(k);
  const builtKeys = () => Object.keys(S.built).map(Number);

  // ---------- ziyaretçiler ----------
  function spawn() {
    const kinds = builtKeys().filter(i => !RIDES[S.built[i]].stand && rideState(i).build <= 0); if (!kinds.length) return;
    const target = kinds[Math.floor(Math.random() * kinds.length)];
    visitors.push({ a: Math.floor(Math.random() * ANIM.length), x: 60, y: PATHY + (Math.random() - .5) * 14, target, state: "walk", t: Math.random() * 6, happy: 0, bal: Math.random() < .3 ? ["#E8403A", "#3A86E0", "#F2C230", "#3DAE5A"][Math.floor(Math.random() * 4)] : null, rides: 0 });
  }
  function queueOf(i) { return visitors.filter(v => v.target === i && v.state === "queue"); }
  function startRide(i) {
    const R = RIDES[S.built[i]], st = rideState(i); if (st.run > 0 || st.build > 0) return;
    const q = queueOf(i).slice(0, R.seats); st.riders = q.map(v => v); q.forEach((v, k) => { v.state = "ride"; v.seat = k; });
    st.run = R.dur; st.t = 0; say(R.say); if (S.built[i] === "carousel") sfx.tune(R.dur); else sfx.whoosh();
  }
  function endRide(i) {
    const st = rideState(i), px = PLOTS[i];
    st.riders.forEach((v, k) => { v.state = "walk"; v.happy = 2.5; v.rides++; v.x = px - 60 + k * 26; v.y = PATHY + (Math.random() - .5) * 14; const others = builtKeys().filter(j => j !== i && !RIDES[S.built[j]].stand && rideState(j).build <= 0); v.target = v.rides >= 3 || !others.length || Math.random() < .3 ? -1 : others[Math.floor(Math.random() * others.length)]; giveTicket(px + (k - 1) * 30, GY - 100, 1, true); });
    if (st.riders.length) setTimeout(() => sfx.happy(), 100);
    st.riders = [];
  }
  function giveTicket(wx, wy, n, add) { for (let k = 0; k < n; k++) coins.push({ x: wx - camX, y: wy, t: -k * .12, add }); }

  // ---------- giriş ----------
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const NIGHTB = { x: 870, y: 14, w: 76, h: 56 }, LEFTB = { x: 6, y: 250, w: 52, h: 90 }, RIGHTB = { x: 902, y: 250, w: 52, h: 90 };
  let drag = null;
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (mini) { mini.down(x, y); return; }
    if (menu) { menuClick(x, y); return; }
    drag = { x0: x, y0: y, cam0: camX, moved: false, x, t: performance.now() };
  });
  cv.addEventListener("pointermove", e => { const [x, y] = toC(e); if (mini && mini.move) mini.move(x, y); if (drag) { if (Math.abs(x - drag.x0) > 12) drag.moved = true; if (drag.moved) { camV = (drag.x - x) / Math.max(.016, (performance.now() - drag.t) / 1000); drag.t = performance.now(); drag.x = x; camX = clamp(drag.cam0 - (x - drag.x0)); } } });
  cv.addEventListener("pointerup", e => { const [x, y] = toC(e); if (mini) { if (mini.up) mini.up(x, y); return; } if (drag) { if (!drag.moved) worldTap(x, y); else camV *= .3; drag = null; } });
  cv.addEventListener("pointercancel", () => { drag = null; if (mini && mini.up) mini.up(); });
  const clamp = c => Math.max(0, Math.min(WW - W, c));
  document.getElementById("homeBtn").onclick = () => { audio(); mini = null; menu = null; camX = 0; };
  function worldTap(x, y) {
    if (inR(x, y, NIGHTB)) { S.night = !S.night; persist(); sfx.tap(); say(S.night ? "İyi geceler! Gökyüzüne dokun: havai fişek!" : "Günaydın!"); return; }
    if (inR(x, y, LEFTB)) { camV = -1400; sfx.tap(); return; }
    if (inR(x, y, RIGHTB)) { camV = 1400; sfx.tap(); return; }
    const wx = x + camX;
    for (let i = 0; i < PLOTS.length; i++) {
      const k = S.built[i], hgt = { carousel: 290, wheel: 350, swing: 320, coaster: 210, ship: 250, balloon: 230, candy: 240 }[k] || 190;
      if (Math.abs(wx - PLOTS[i]) > 165 || y < GY - hgt || y > 560) continue;
      if (!k) { openMenu(i); return; }
      const R = RIDES[k], st = rideState(i); if (st.build > 0) return;
      if (R.stand) { openMini(k, i); return; }
      startRide(i); return;
    }
    if (S.night && y < 300) { firework(x, y); return; }
    // ziyaretçiye dokun
    for (const v of visitors) if (Math.hypot(v.x - camX - x, v.y - 30 - y) < 30) { v.happy = 1.5; v.jump = .5; sfx.happy(); return; }
  }
  function firework(x, y) { sfx.boom(); const col = ["#FF5A7A", "#FFD23F", "#5AF0FF", "#9AFF5A", "#C88AFF"][Math.floor(Math.random() * 5)]; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.28, v = 120 + Math.random() * 60; fireworks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, col }); } }

  // ---------- kurma menüsü ----------
  function openMenu(i) { menu = { plot: i, t: 0 }; sfx.tap(); say("Ne kuralım?"); }
  const menuCards = () => { const ks = ORDER.filter(k => !Object.values(S.built).includes(k)); return ks.map((k, j) => ({ k, x: 480 - (ks.length * 140 - 12) / 2 + j * 140, y: 200, w: 128, h: 200 })); };
  const CLOSEB = { x: 420, y: 440, w: 120, h: 50 };
  function menuClick(x, y) {
    for (const c of menuCards()) if (inR(x, y, c)) { const R = RIDES[c.k]; if (S.tickets < R.price) { sfx.no(); say("Biletin yetmiyor. Biraz daha bilet topla!"); return; } S.tickets -= R.price; S.built[menu.plot] = c.k; const st = rideState(menu.plot); st.build = 1.6; sfx.build(); say(R.n + " kuruluyor!"); persist(); menu = null; checkDone(); return; }
    if (inR(x, y, CLOSEB)) { menu = null; sfx.tap(); }
  }
  function checkDone() { if (Object.keys(S.built).length === 7 && !S.done) { S.done = 1; persist(); setTimeout(() => { celebrate = 4; sfx.done(); say("Harika! Lunapark tamamlandı!"); for (let k = 0; k < 5; k++) setTimeout(() => firework(150 + Math.random() * 660, 100 + Math.random() * 150), k * 400); }, 1800); } }

  // ---------- mini oyunlar ----------
  function openMini(k, i) { say(RIDES[k].say); if (k === "balloon") mini = balloonGame(i); else mini = candyGame(i); }
  function balloonGame(plot) {
    const g = { k: "balloon", t: 20, bs: [], got: 0, spawn: 0, end: 0 };
    g.down = (x, y) => { if (g.end) { if (g.end > 1) finish(); return; } for (let i = g.bs.length - 1; i >= 0; i--) { const b = g.bs[i]; if (Math.hypot(x - b.x, y - b.y) < 40) { g.bs.splice(i, 1); sfx.pop(); const n = b.gold ? 3 : 1; g.got += n; for (let k = 0; k < 10; k++) parts.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 300, vy: (Math.random() - .5) * 300, t: 0, life: .5, col: b.col }); floats.push({ x: b.x, y: b.y, m: "+" + n, t: 0 }); return; } } };
    const finish = () => { const n = Math.min(8, g.got); S.tickets += n; persist(); giveTicket(PLOTS[plot], 300, n); mini = null; };
    g.update = dt => { if (g.end) { g.end += dt; return; } g.t -= dt; g.spawn -= dt; if (g.spawn <= 0) { g.spawn = .6; const gold = Math.random() < .1; g.bs.push({ x: 120 + Math.random() * 720, y: 660, v: 70 + Math.random() * 60, col: gold ? "#F2C230" : ["#E8403A", "#3A86E0", "#3DAE5A", "#9A5AD8", "#F27AB0"][Math.floor(Math.random() * 5)], gold, ph: Math.random() * 6 }); } for (const b of g.bs) { b.y -= b.v * dt; b.x += Math.sin(clock * 2 + b.ph) * 20 * dt; } g.bs = g.bs.filter(b => b.y > -60); if (g.t <= 0) { g.end = .01; sfx.done(); say(Math.min(8, g.got) + " bilet kazandın!"); } };
    g.draw = () => {
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#FFE0F0"); gr.addColorStop(1, "#F8B8D8"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#E8503A"; for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 20, 60); ctx.fill(); }
      for (const b of g.bs) balloon(b.x, b.y, b.col, 1.3, b.gold);
      hudMini("🎈 " + g.got + " bilet", Math.ceil(Math.max(0, g.t)) + " sn");
      if (g.end) endPanel("🎈 " + Math.min(8, g.got) + " bilet kazandın!", g.end > 1);
    };
    return g;
  }
  function candyGame(plot) {
    const cols = ["#F8A8D0", "#A8D8FA", "#FAE890"];
    const g = { k: "candy", col: 0, size: 0, hold: false, served: 0, end: 0, eat: 0, a: Math.floor(Math.random() * 6) };
    const BTNS = cols.map((c, i) => ({ x: 120, y: 160 + i * 110, w: 90, h: 90, i }));
    const MACH = { x: 340, y: 230, w: 320, h: 300 };
    g.down = (x, y) => {
      if (g.end) { if (g.end > 1) { S.tickets += g.served * 3; persist(); giveTicket(PLOTS[plot], 300, g.served * 3); mini = null; } return; }
      if (g.eat > 0) return;
      for (const b of BTNS) if (inR(x, y, b)) { g.col = b.i; sfx.tap(); return; }
      if (inR(x, y, MACH)) { g.hold = true; }
    };
    g.up = () => { g.hold = false; if (g.size >= .6 && g.eat <= 0) { g.eat = 2; g.served++; sfx.done(); say(["Teşekkürler! Çok tatlı!", "Mmm, nefis!", "Yaşasın, pamuk şeker!"][g.served % 3]); } };
    g.update = dt => {
      if (g.end) { g.end += dt; return; }
      if (g.hold && g.size < 1) { g.size = Math.min(1, g.size + dt * .4); if (Math.random() < .3) tone(400 + g.size * 300, .05, "sine", .03); }
      if (g.eat > 0) { g.eat -= dt; if (g.eat <= 0) { g.eat = 0; g.size = 0; g.a = Math.floor(Math.random() * 6); if (g.served >= 3) { g.end = .01; say((g.served * 3) + " bilet kazandın!"); } } }
    };
    g.draw = () => {
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#C8F0FF"); gr.addColorStop(1, "#8ACDF2"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#F2C690"; ctx.fillRect(0, 520, W, 80);
      BTNS.forEach(b => { ctx.fillStyle = cols[b.i]; rr(b.x, b.y, b.w, b.h, 20); ctx.fill(); ctx.strokeStyle = g.col === b.i ? "#5A2AA8" : "#fff"; ctx.lineWidth = g.col === b.i ? 6 : 3; ctx.stroke(); });
      // makine
      ctx.fillStyle = "#E8503A"; rr(380, 400, 240, 120, 20); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(380, 440, 240, 16);
      ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.ellipse(500, 400, 150, 40, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#ccc"; ctx.lineWidth = 3; ctx.stroke();
      const spin = g.hold ? clock * 20 : 0; ctx.strokeStyle = cols[g.col]; ctx.lineWidth = 3; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(500, 392, 30 + k * 18, spin + k, spin + k + 1.4); ctx.stroke(); }
      // çubuk ve pamuk
      const s = g.size, cy = 300 - s * 20;
      ctx.fillStyle = "#F2E8D0"; ctx.fillRect(496, cy, 8, 120);
      if (s > 0) { ctx.fillStyle = cols[g.col]; for (let k = 0; k < 9; k++) { const a = k * .7, r = 20 + s * 70; ctx.beginPath(); ctx.arc(500 + Math.cos(a) * r * .5, cy - 10 + Math.sin(a) * r * .4, r * .55, 0, 7); ctx.fill(); } }
      // ziyaretçi
      animal(ANIM[g.a], 780, 450, 1.8, g.eat > 0 ? 1 : 0, clock, g.eat > 0);
      if (g.eat > 0 && s > 0) { ctx.fillStyle = cols[g.col]; ctx.beginPath(); ctx.arc(760, 330, 36, 0, 7); ctx.fill(); }
      hudMini("🍭 " + g.served + "/3", g.size < .6 ? "Makineye basılı tut!" : "Bırak!");
      ctx.fillStyle = "rgba(0,0,0,.15)"; rr(380, 560, 240, 18, 9); ctx.fill(); ctx.fillStyle = g.size >= .6 ? "#3DAE5A" : "#F2A23A"; rr(380, 560, 240 * g.size, 18, 9); ctx.fill();
      if (g.end) endPanel("🍭 " + g.served * 3 + " bilet kazandın!", g.end > 1);
    };
    return g;
  }
  let floats = [];
  function hudMini(a, b) { ctx.fillStyle = "rgba(255,255,255,.85)"; rr(20, 14, 260, 56, 20); ctx.fill(); ctx.fillStyle = "#5A2AA8"; ctx.font = "700 26px Fredoka,sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(a, 36, 43); ctx.fillStyle = "rgba(255,255,255,.85)"; rr(680, 14, 260, 56, 20); ctx.fill(); ctx.fillStyle = "#C8307A"; ctx.textAlign = "center"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.fillText(b, 810, 43); }
  function endPanel(m, ready) { ctx.fillStyle = "rgba(60,20,90,.55)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#FFF8FF"; rr(260, 190, 440, 220, 28); ctx.fill(); ctx.fillStyle = "#5A2AA8"; ctx.font = "700 30px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(m, 480, 270); if (ready) { ctx.fillStyle = "#3DAE5A"; rr(390, 320, 180, 56, 20); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 24px Fredoka,sans-serif"; ctx.fillText("Tamam ✓", 480, 349); } }

  // ---------- güncelleme ----------
  function update(dt) {
    clock += dt; if (bubble) bubble.time += dt; if (celebrate > 0) celebrate -= dt;
    coins = coins.filter(c => { c.t += dt; if (c.t > .8 && !c.done) { c.done = 1; if (c.add) { S.tickets++; persist(); } sfx.ticket(); } return c.t < .85; });
    parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; return p.t < p.life; });
    floats = floats.filter(f => (f.t += dt) < 1);
    fireworks = fireworks.filter(f => { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 60 * dt; f.vx *= .98; return f.t < 1.6; });
    if (mini) { mini.update(dt); return; }
    if (menu) { menu.t += dt; return; }
    if (!drag) { camX = clamp(camX + camV * dt); camV *= Math.pow(.04, dt); if (Math.abs(camV) < 5) camV = 0; }
    // aletler
    for (const k in rides) { const st = rides[k]; if (st.build > 0) { st.build -= dt; if (Math.random() < .3) parts.push({ x: PLOTS[k] + (Math.random() - .5) * 200, y: GY - Math.random() * 200, vx: 0, vy: -40, t: 0, life: .6, col: "#FFE27A", world: 1 }); if (st.build <= 0) { sfx.done(); for (let q = 0; q < 30; q++) parts.push({ x: PLOTS[k], y: GY - 120, vx: (Math.random() - .5) * 400, vy: -Math.random() * 400, t: 0, life: 1, col: ["#FF5A7A", "#FFD23F", "#5AF0FF"][q % 3], world: 1 }); } }
      if (st.run > 0) { st.t += dt; st.run -= dt; if (st.run <= 0) { st.run = 0; endRide(+k); } } }
    // ziyaretçiler
    spawnT -= dt; if (spawnT <= 0) { spawnT = 3 + Math.random() * 2; if (visitors.length < 12) spawn(); }
    for (const v of visitors) {
      v.t += dt; if (v.happy > 0) v.happy -= dt; if (v.jump > 0) v.jump -= dt;
      if (v.state === "walk") {
        const tx = v.target < 0 ? WW + 80 : PLOTS[v.target] - 130 - queueOf(v.target).length * 30;
        const d = tx - v.x; v.x += Math.sign(d) * Math.min(Math.abs(d), 80 * dt); v.dir = Math.sign(d) || v.dir;
        if (Math.abs(d) < 2) { if (v.target < 0) v.gone = 1; else v.state = "queue"; }
      }
    }
    visitors = visitors.filter(v => !v.gone);
  }

  // ---------- çizim ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function balloon(x, y, col, s, gold) { ctx.strokeStyle = "rgba(80,60,60,.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 26 * s); ctx.quadraticCurveTo(x + 6, y + 40 * s, x, y + 56 * s); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 20 * s, 25 * s, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 4, y + 24 * s); ctx.lineTo(x + 4, y + 24 * s); ctx.lineTo(x, y + 30 * s); ctx.fill(); circ(x - 7 * s, y - 9 * s, 5 * s, "rgba(255,255,255,.55)"); if (gold) { ctx.fillStyle = "#fff"; ctx.font = "700 " + Math.round(14 * s) + "px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("+3", x, y + 2); } }
  function animal(A, x, y, s, happy, t, open) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = A.c; ctx.beginPath(); ctx.ellipse(0, -10, 11, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = A.d; if (A.ear === "long") { ctx.beginPath(); ctx.ellipse(-5, -46, 3.5, 11, -.15, 0, 7); ctx.ellipse(5, -46, 3.5, 11, .15, 0, 7); ctx.fill(); ctx.fillStyle = A.c; ctx.beginPath(); ctx.ellipse(-5, -46, 2, 8, -.15, 0, 7); ctx.ellipse(5, -46, 2, 8, .15, 0, 7); ctx.fill(); }
    else if (A.ear === "round" || A.ear === "panda") { circ(-9, -38, 5, A.d); circ(9, -38, 5, A.d); }
    else if (A.ear === "tri") { ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(-9, -45); ctx.lineTo(-3, -36); ctx.moveTo(12, -32); ctx.lineTo(9, -45); ctx.lineTo(3, -36); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-12, -34); ctx.lineTo(-11, -42); ctx.lineTo(-5, -37); ctx.moveTo(12, -34); ctx.lineTo(11, -42); ctx.lineTo(5, -37); ctx.fill(); }
    circ(0, -30, 12, A.c);
    if (A.ear === "panda") { ctx.fillStyle = A.d; ctx.beginPath(); ctx.ellipse(-5, -31, 3.5, 4.5, -.4, 0, 7); ctx.ellipse(5, -31, 3.5, 4.5, .4, 0, 7); ctx.fill(); circ(-5, -31, 1.4, "#fff"); circ(5, -31, 1.4, "#fff"); }
    else { if (happy) { ctx.strokeStyle = "#2A1A20"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-5, -30, 2.5, Math.PI * 1.1, Math.PI * 1.9); ctx.moveTo(7.5, -30); ctx.arc(5, -30, 2.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } else { circ(-5, -31, 1.8, "#2A1A20"); circ(5, -31, 1.8, "#2A1A20"); } }
    if (A.ear === "pig") { ctx.fillStyle = A.d; ctx.beginPath(); ctx.ellipse(0, -25, 4.5, 3.5, 0, 0, 7); ctx.fill(); } else circ(0, -26, 1.8, "#3A2A2A");
    ctx.strokeStyle = "#5A1A2A"; ctx.lineWidth = 1.8; ctx.beginPath(); if (open) { ctx.fillStyle = "#B8304A"; ctx.ellipse(0, -21, 3, 3.5, 0, 0, 7); ctx.fill(); } else { ctx.arc(0, -23, 3.5, .2, Math.PI - .2); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,110,130,.35)"; ctx.beginPath(); ctx.arc(-8, -26, 2.5, 0, 7); ctx.arc(8, -26, 2.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function bulbs(pts, on) { for (const [x, y] of pts) { circ(x, y, on ? 4 : 3, on ? ["#FFE27A", "#FF8AB0", "#8AE8FF"][Math.floor(x + y) % 3] : "#E8E0C8"); if (on) { ctx.globalAlpha = .25; circ(x, y, 9, "#FFF2A0"); ctx.globalAlpha = 1; } } }
  // her alet: çiz ve binicilerin yerini ver
  function drawRide(k, cx, st, night) {
    const run = st.run > 0, t = st.t, seats = [];
    if (k === "carousel") {
      st.ang += run ? .03 : 0; const a0 = st.ang;
      ctx.fillStyle = "#C8A86A"; ctx.beginPath(); ctx.ellipse(cx, GY - 6, 130, 22, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#E8C890"; ctx.beginPath(); ctx.ellipse(cx, GY - 12, 124, 18, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#D8B040"; ctx.fillRect(cx - 7, GY - 200, 14, 190);
      const items = []; for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2, x = cx + Math.cos(a) * 100, z = Math.sin(a), y = GY - 60 + (run ? Math.sin(t * 5 + i * 1.6) * 12 : 0) + z * 8; items.push({ x, y, z, i }); }
      items.sort((p, q) => p.z - q.z);
      for (const it of items) { ctx.strokeStyle = "#D8B040"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(it.x, GY - 196); ctx.lineTo(it.x, GY - 14); ctx.stroke(); const s = .9 + it.z * .12; horse(it.x, it.y, s, ["#FFF6F0", "#F8D0E8", "#D0E8FA", "#FAF0B8"][it.i]); seats[it.i] = [it.x, it.y - 20 * s, s, it.z]; }
      ctx.fillStyle = "#E8503A"; ctx.beginPath(); ctx.moveTo(cx - 150, GY - 190); ctx.lineTo(cx, GY - 270); ctx.lineTo(cx + 150, GY - 190); ctx.fill();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "#fff" : "#E8503A"; ctx.beginPath(); ctx.moveTo(cx - 150 + i * 50, GY - 190); ctx.lineTo(cx, GY - 270); ctx.lineTo(cx - 100 + i * 50, GY - 190); ctx.fill(); }
      ctx.fillStyle = "#F2C230"; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(cx - 150 + i * 50, GY - 190, 25, 0, Math.PI); ctx.fill(); }
      circ(cx, GY - 274, 8, "#F2C230");
      bulbs(Array.from({ length: 13 }, (_, i) => [cx - 150 + i * 25, GY - 168]), night);
    } else if (k === "wheel") {
      st.ang += run ? .012 : 0; const wy = GY - 190, R = 140;
      ctx.strokeStyle = "#5A6A9A"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx - 90, GY); ctx.lineTo(cx, wy); ctx.lineTo(cx + 90, GY); ctx.stroke();
      ctx.strokeStyle = "#E8E8F4"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, wy, R, 0, 7); ctx.stroke(); ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const a = st.ang + i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(cx, wy); ctx.lineTo(cx + Math.cos(a) * R, wy + Math.sin(a) * R); ctx.stroke(); }
      circ(cx, wy, 14, "#F2C230");
      if (night) bulbs(Array.from({ length: 24 }, (_, i) => [cx + Math.cos(i * .2618 + st.ang) * R, wy + Math.sin(i * .2618 + st.ang) * R]), true);
      for (let i = 0; i < 6; i++) { const a = st.ang + i * Math.PI / 3, gx = cx + Math.cos(a) * R, gy = wy + Math.sin(a) * R; ctx.strokeStyle = "#888"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + 14); ctx.stroke(); const col = ["#E8503A", "#3A86E0", "#F2C230", "#3DAE5A", "#9A5AD8", "#F27AB0"][i]; seats[i] = [gx, gy + 34, .8, 1]; gondolaBack[i] = { gx, gy, col }; }
    } else if (k === "swing") {
      const sp = run ? Math.min(1, t / 1.5, st.run / 1.2) : 0; st.ang += sp * .05; const top = GY - 250, out = 40 + sp * 70;
      ctx.fillStyle = "#9A5AD8"; ctx.fillRect(cx - 10, top, 20, 250); ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.ellipse(cx, top, 100, 20, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#E8503A"; ctx.beginPath(); ctx.moveTo(cx - 100, top); ctx.lineTo(cx, top - 60); ctx.lineTo(cx + 100, top); ctx.fill();
      bulbs(Array.from({ length: 9 }, (_, i) => [cx - 96 + i * 24, top + 4]), night);
      const items = []; for (let i = 0; i < 6; i++) { const a = st.ang + i * Math.PI / 3, z = Math.sin(a), x = cx + Math.cos(a) * (80 + out), y = top + 120 - sp * 30 + z * 14; items.push({ i, x, y, z, ax: cx + Math.cos(a) * 80, ay: top + z * 10 }); }
      items.sort((p, q) => p.z - q.z);
      for (const it of items) { ctx.strokeStyle = "#555"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(it.ax, it.ay); ctx.lineTo(it.x, it.y); ctx.stroke(); ctx.fillStyle = "#3A86E0"; rr(it.x - 14, it.y, 28, 8, 3); ctx.fill(); seats[it.i] = [it.x, it.y + 2, .9, it.z]; }
    } else if (k === "coaster") {
      const path = u => { const x = cx - 140 + u * 280, y = GY - 60 - Math.max(0, Math.sin(u * Math.PI * 2.5)) * 130 - (u < .2 ? u * 300 : 0) * 0; return [x, y]; };
      ctx.strokeStyle = "#8A5A3A"; ctx.lineWidth = 4; for (let u = 0; u <= 1; u += .05) { const [x, y] = path(u); ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, GY); ctx.stroke(); }
      ctx.strokeStyle = "#E8503A"; ctx.lineWidth = 7; ctx.beginPath(); for (let u = 0; u <= 1.001; u += .01) { const [x, y] = path(u); if (!u) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      if (night) bulbs(Array.from({ length: 15 }, (_, i) => path(i / 14)).map(([x, y]) => [x, y - 6]), true);
      const u0 = run ? (t / RIDES.coaster.dur * 2.2) % 1 : .02;
      for (let c = 0; c < 2; c++) { const u = Math.max(0, Math.min(1, u0 - c * .07)), [x, y] = path(u), [x2, y2] = path(Math.min(1, u + .01)), a = Math.atan2(y2 - y, x2 - x); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c ? "#3A86E0" : "#F2C230"; rr(-24, -24, 48, 20, 6); ctx.fill(); ctx.restore(); seats[c * 2] = [x - 10, y - 18, .8, 1]; seats[c * 2 + 1] = [x + 10, y - 18, .8, 1]; }
      ctx.fillStyle = "#3A86E0"; ctx.fillRect(cx - 160, GY - 46, 50, 46); ctx.fillStyle = "#fff"; ctx.font = "700 12px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText("🎢", cx - 135, GY - 24);
    } else if (k === "ship") {
      const amp = run ? Math.min(1.05, t * .35, st.run * .5) : 0, a = Math.sin(t * 2.2) * amp, py = GY - 220;
      ctx.strokeStyle = "#6A4A2A"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx - 110, GY); ctx.lineTo(cx, py); ctx.lineTo(cx + 110, GY); ctx.stroke();
      ctx.save(); ctx.translate(cx, py); ctx.rotate(a);
      ctx.strokeStyle = "#555"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, 140); ctx.moveTo(0, 0); ctx.lineTo(60, 140); ctx.stroke();
      ctx.fillStyle = "#8A4A2A"; ctx.beginPath(); ctx.moveTo(-110, 130); ctx.quadraticCurveTo(0, 210, 110, 130); ctx.lineTo(90, 150); ctx.quadraticCurveTo(0, 200, -90, 150); ctx.fill(); ctx.beginPath(); ctx.moveTo(-110, 130); ctx.lineTo(110, 130); ctx.quadraticCurveTo(0, 210, -110, 130); ctx.fill();
      ctx.fillStyle = "#F2C230"; ctx.fillRect(-100, 128, 200, 6); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(0, 40); ctx.lineTo(0, 120); ctx.lineTo(50, 110); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#2A2A2A"; ctx.fillRect(-2, 20, 4, 110); ctx.fillStyle = "#2A2A2A"; ctx.beginPath(); ctx.moveTo(2, 22); ctx.lineTo(26, 30); ctx.lineTo(2, 38); ctx.fill();
      ctx.restore();
      if (night) bulbs([[cx - 110, GY - 10], [cx + 110, GY - 10], [cx, py - 6]], true);
      for (let i = 0; i < 5; i++) { const lx = -80 + i * 40, ly = 128, x = cx + Math.cos(a) * lx - Math.sin(a) * ly, y = py + Math.sin(a) * lx + Math.cos(a) * ly; seats[i] = [x, y, .85, 1]; }
    } else if (k === "balloon") {
      ctx.fillStyle = "#fff"; ctx.fillRect(cx - 100, GY - 150, 200, 150); ctx.fillStyle = "#F27AB0"; for (let i = 0; i < 5; i++) ctx.fillRect(cx - 100 + i * 40, GY - 150, 20, 150);
      ctx.fillStyle = "#3A86E0"; ctx.beginPath(); ctx.moveTo(cx - 120, GY - 150); ctx.lineTo(cx, GY - 220); ctx.lineTo(cx + 120, GY - 150); ctx.fill();
      ctx.fillStyle = "#F2E8D0"; ctx.fillRect(cx - 80, GY - 130, 160, 70);
      for (let i = 0; i < 6; i++) balloon(cx - 60 + (i % 3) * 60, GY - 110 + Math.floor(i / 3) * 30 + Math.sin(clock * 2 + i) * 2, ["#E8403A", "#3A86E0", "#F2C230", "#3DAE5A", "#9A5AD8", "#F27AB0"][i], .55);
      ctx.fillStyle = "#8A5A3A"; ctx.fillRect(cx - 110, GY - 50, 220, 50); ctx.font = "28px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.fillText("🎯", cx, GY - 26);
      bulbs(Array.from({ length: 9 }, (_, i) => [cx - 100 + i * 25, GY - 150]), night);
    } else if (k === "candy") {
      ctx.fillStyle = "#F8A8D0"; rr(cx - 90, GY - 110, 180, 110, 16); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(cx - 90, GY - 70, 180, 14);
      ctx.fillStyle = "#E8503A"; ctx.beginPath(); ctx.moveTo(cx - 110, GY - 160); ctx.quadraticCurveTo(cx, GY - 230, cx + 110, GY - 160); ctx.lineTo(cx + 110, GY - 150); ctx.lineTo(cx - 110, GY - 150); ctx.fill();
      ctx.fillStyle = "#888"; ctx.fillRect(cx - 86, GY - 150, 6, 40); ctx.fillRect(cx + 80, GY - 150, 6, 40);
      for (let i = 0; i < 3; i++) { const x = cx - 50 + i * 50; ctx.fillStyle = "#F2E8D0"; ctx.fillRect(x - 2, GY - 140, 4, 34); circ(x, GY - 150, 20, ["#F8A8D0", "#A8D8FA", "#FAE890"][i]); }
      circ(cx - 60, GY, 16, "#555"); circ(cx + 60, GY, 16, "#555");
      bulbs(Array.from({ length: 9 }, (_, i) => [cx - 100 + i * 25, GY - 152]), night);
    }
    return seats;
  }
  const gondolaBack = [];
  function horse(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 26, 12, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(30, -26); ctx.lineTo(38, -22); ctx.lineTo(26, 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(38, -24, 9, 6, .3, 0, 7); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-14, 8); ctx.lineTo(-20, 24); ctx.moveTo(14, 8); ctx.lineTo(20, 22); ctx.stroke(); ctx.fillStyle = "#F27AB0"; ctx.fillRect(-10, -12, 20, 6); ctx.fillStyle = "#C8A040"; ctx.beginPath(); ctx.moveTo(28, -30); ctx.lineTo(22, -10); ctx.lineTo(18, -26); ctx.fill(); circ(40, -26, 1.5, "#222"); ctx.restore(); }
  function drawWorld() {
    const night = S.night, g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, night ? "#141438" : "#7EC8F0"); g.addColorStop(1, night ? "#3A2A6A" : "#D8F0FC"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, GY + 20);
    if (night) { ctx.fillStyle = "#fff"; for (let k = 0; k < 70; k++) { ctx.globalAlpha = .4 + .5 * Math.abs(Math.sin(clock + k)); ctx.fillRect(((k * 193 - camX * .1) % W + W) % W, (k * 61) % 300, 2, 2); } ctx.globalAlpha = 1; circ(820 - camX * .05, 90, 34, "#F4F0C8"); }
    else { circ(820 - camX * .05, 90, 40, "#FFF2A0"); ctx.fillStyle = "rgba(255,255,255,.85)"; for (let k = 0; k < 5; k++) { const x = ((k * 330 - camX * .2 + clock * 8) % 1300 + 1300) % 1300 - 160, y = 70 + (k % 2) * 60; ctx.beginPath(); ctx.ellipse(x, y, 60, 18, 0, 0, 7); ctx.ellipse(x + 34, y - 12, 34, 18, 0, 0, 7); ctx.fill(); } }
    // uzak tepeler ve ağaçlar
    ctx.fillStyle = night ? "#2A3A4A" : "#9AD08A"; ctx.beginPath(); ctx.moveTo(0, GY); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, GY - 60 - Math.sin((x + camX * .3) * .006) * 30); ctx.lineTo(W, GY); ctx.fill();
    // çimen ve yol
    ctx.fillStyle = night ? "#2E5A3A" : "#6AB84A"; ctx.fillRect(0, GY, W, H - GY);
    ctx.fillStyle = night ? "#8A7A6A" : "#E8D8B0"; ctx.fillRect(0, PATHY - 18, W, 40);
    ctx.fillStyle = night ? "#7A6A5A" : "#D8C8A0"; for (let x = -(camX % 60); x < W; x += 60) ctx.fillRect(x, PATHY - 4, 30, 6);
    ctx.save(); ctx.translate(-camX, 0);
    // giriş kapısı
    ctx.fillStyle = "#E8503A"; ctx.fillRect(20, GY - 200, 22, 220); ctx.fillRect(160, GY - 200, 22, 220); ctx.fillStyle = "#F2C230"; rr(4, GY - 250, 194, 60, 20); ctx.fill(); ctx.fillStyle = "#E8503A"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("LUNAPARK", 101, GY - 220);
    bulbs(Array.from({ length: 8 }, (_, i) => [16 + i * 24, GY - 252]), night);
    // arsalar ve aletler
    PLOTS.forEach((px, i) => {
      if (px < camX - 240 || px > camX + W + 240) return;
      const k = S.built[i];
      if (!k) {
        ctx.fillStyle = night ? "rgba(255,255,255,.08)" : "rgba(255,255,255,.35)"; rr(px - 140, GY - 40, 280, 50, 14); ctx.fill(); ctx.setLineDash([10, 8]); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
        const b = Math.sin(clock * 3 + i) * 4; ctx.fillStyle = "#8A5A3A"; ctx.fillRect(px - 4, GY - 120, 8, 100); ctx.fillStyle = "#F2C230"; rr(px - 50, GY - 170 + b, 100, 64, 14); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = "700 44px Fredoka,sans-serif"; ctx.fillText("+", px, GY - 140 + b);
        return;
      }
      const st = rideState(i);
      if (st.build > 0) { const p = 1 - st.build / 1.6; ctx.strokeStyle = "#C8A040"; ctx.lineWidth = 6; for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.moveTo(px - 120 + q * 80, GY); ctx.lineTo(px - 120 + q * 80, GY - 200 * p); ctx.stroke(); } ctx.font = "40px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText("🔨", px + Math.sin(clock * 12) * 20, GY - 220 * p - 30); return; }
      const seats = drawRide(k, px, st, night);
      st.riders.forEach((v, j) => { const s = seats[j]; if (!s) return; animal(ANIM[v.a], s[0], s[1], s[2] * .9, 1, clock, st.run > 0 && Math.sin(clock * 6 + j) > 0); });
      if (k === "wheel") { gondolaBack.forEach((gb, j) => { if (!gb) return; ctx.fillStyle = gb.col; rr(gb.gx - 22, gb.gy + 14, 44, 28, 8); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(gb.gx - 18, gb.gy + 18, 36, 5); }); }
      // sıra tabelası
      if (!RIDES[k].stand) { const q = queueOf(i).length; ctx.fillStyle = "rgba(90,42,168,.85)"; rr(px - 160, GY - 30, 46, 26, 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka,sans-serif"; ctx.fillText("👥" + q, px - 137, GY - 17); if (q > 0 && st.run <= 0) { const b = Math.sin(clock * 6) * 5; ctx.font = "34px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText("👆", px + 10, GY - 290 + b); } }
      else if (st.run <= 0) { const b = Math.sin(clock * 5 + i) * 5; ctx.font = "30px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText("👆", px + 60, GY - 200 + b); }
    });
    // ziyaretçiler
    for (const v of visitors) { if (v.state === "ride") continue; const hop = v.state === "walk" ? Math.abs(Math.sin(v.t * 8)) * 4 : 0, j = v.jump > 0 ? Math.sin(v.jump * Math.PI * 2) * 14 : 0; if (v.bal) { balloon(v.x + 12, v.y - 70 - hop, v.bal, .5); } animal(ANIM[v.a], v.x, v.y - hop - Math.abs(j), 1, v.happy > 0, v.t); if (v.happy > 0) { ctx.font = "16px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText("❤️", v.x + 12, v.y - 58 - (2.5 - v.happy) * 10); } }
    for (const p of parts) if (p.world) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); circ(p.x, p.y, 3, p.col); }
    ctx.globalAlpha = 1; ctx.restore();
    for (const f of fireworks) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.6); circ(f.x, f.y, 3, f.col); } ctx.globalAlpha = 1;
    // HUD
    ctx.fillStyle = "rgba(255,255,255,.9)"; rr(14, 14, 200, 56, 20); ctx.fill(); ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000"; ctx.fillText("🎟️", 48, 43); ctx.fillStyle = "#C8307A"; ctx.font = "700 28px Fredoka,sans-serif"; ctx.fillText(S.tickets, 118, 44);
    ctx.fillStyle = "rgba(255,255,255,.9)"; rr(230, 14, 150, 56, 20); ctx.fill(); ctx.fillStyle = "#5A2AA8"; ctx.font = "700 22px Fredoka,sans-serif"; ctx.fillText("🎡 " + Object.keys(S.built).length + "/7", 305, 44);
    ctx.fillStyle = S.night ? "#2A2A6A" : "#F2C230"; rr(NIGHTB.x, NIGHTB.y, NIGHTB.w, NIGHTB.h, 18); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); ctx.font = "30px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText(S.night ? "🌙" : "☀️", NIGHTB.x + 38, NIGHTB.y + 30);
    if (camX > 10) { ctx.fillStyle = "rgba(255,255,255,.7)"; rr(LEFTB.x, LEFTB.y, LEFTB.w, LEFTB.h, 16); ctx.fill(); ctx.fillStyle = "#5A2AA8"; ctx.font = "700 34px Fredoka,sans-serif"; ctx.fillText("‹", LEFTB.x + 26, LEFTB.y + 44); }
    if (camX < WW - W - 10) { ctx.fillStyle = "rgba(255,255,255,.7)"; rr(RIGHTB.x, RIGHTB.y, RIGHTB.w, RIGHTB.h, 16); ctx.fill(); ctx.fillStyle = "#5A2AA8"; ctx.font = "700 34px Fredoka,sans-serif"; ctx.fillText("›", RIGHTB.x + 26, RIGHTB.y + 44); }
    // yeni alet ipucu
    const cheap = ORDER.filter(k => !Object.values(S.built).includes(k)).map(k => RIDES[k].price); const empty = PLOTS.map((p, i) => i).filter(i => !S.built[i]);
    if (cheap.length && S.tickets >= Math.min(...cheap) && empty.length) { const px = PLOTS[empty[0]] - camX, b = Math.sin(clock * 6) * 8; if (px > W) { ctx.font = "40px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText("👉", 880 + b, 200); } else if (px < 0) { ctx.font = "40px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText("👈", 80 - b, 200); } }
    for (const c of coins) { if (c.t < 0) continue; const t = Math.min(1, c.t / .8), x = c.x + (48 - c.x) * t, y = c.y + (43 - c.y) * t - Math.sin(t * Math.PI) * 80; ctx.font = "26px sans-serif"; ctx.fillStyle = "#000"; ctx.fillText("🎟️", x, y); }
    if (celebrate > 0) { ctx.globalAlpha = Math.min(1, celebrate); ctx.fillStyle = "rgba(255,255,255,.9)"; rr(250, 100, 460, 80, 30); ctx.fill(); ctx.fillStyle = "#C8307A"; ctx.font = "700 32px Fredoka,sans-serif"; ctx.fillText("🎉 Lunapark tamam! 🎉", 480, 141); ctx.globalAlpha = 1; }
  }
  function drawMenu() {
    ctx.fillStyle = "rgba(60,20,90,.6)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFF8FF"; rr(40, 110, 880, 400, 30); ctx.fill(); ctx.strokeStyle = "#C8307A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#5A2AA8"; ctx.font = "700 30px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Ne kuralım?  🎟️ " + S.tickets, 480, 158);
    for (const c of menuCards()) {
      const R = RIDES[c.k], ok = S.tickets >= R.price, b = ok ? Math.sin(clock * 3 + c.x) * 3 : 0;
      ctx.fillStyle = ok ? "#F2E8FF" : "#E8E0E8"; rr(c.x, c.y + b, c.w, c.h, 18); ctx.fill(); ctx.strokeStyle = ok ? "#9A5AD8" : "#C8C0C8"; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); rr(c.x, c.y + b, c.w, c.h - 50, 18); ctx.clip(); ctx.translate(c.x + c.w / 2, c.y + b + 142); ctx.scale(.4, .4); ctx.translate(-c.x - c.w / 2, -GY); drawRide(c.k, c.x + c.w / 2, { run: 0, t: 0, riders: [], ang: 0 }, false); ctx.restore();
      ctx.fillStyle = "#3A2A5A"; ctx.font = "700 15px Fredoka,sans-serif"; ctx.fillText(R.n, c.x + c.w / 2, c.y + c.h - 38 + b);
      ctx.fillStyle = ok ? "#C8307A" : "#9A8A9A"; ctx.font = "700 18px Fredoka,sans-serif"; ctx.fillText("🎟️ " + R.price, c.x + c.w / 2, c.y + c.h - 14 + b);
    }
    ctx.fillStyle = "#9A8AAA"; rr(CLOSEB.x, CLOSEB.y, CLOSEB.w, CLOSEB.h, 16); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 20px Fredoka,sans-serif"; ctx.fillText("✕ Kapat", 480, CLOSEB.y + 26);
  }
  function render() {
    if (mini) { mini.draw(); for (const p of parts) if (!p.world) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); circ(p.x, p.y, 4, p.col); } ctx.globalAlpha = 1; for (const f of floats) { ctx.globalAlpha = 1 - f.t; ctx.fillStyle = "#5A2AA8"; ctx.font = "700 26px Fredoka,sans-serif"; ctx.textAlign = "center"; ctx.fillText(f.m, f.x, f.y - f.t * 40); } ctx.globalAlpha = 1; return; }
    drawWorld(); if (menu) drawMenu();
    if (bubble && bubble.time < 3.5) { const a = Math.min(1, bubble.time / .2, (3.5 - bubble.time) / .4); ctx.globalAlpha = a; ctx.font = "600 18px Fredoka,sans-serif"; const w = ctx.measureText(bubble.t).width + 34; ctx.fillStyle = "rgba(90,42,168,.88)"; rr(480 - w / 2, 80, w, 36, 18); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(bubble.t, 480, 99); ctx.globalAlpha = 1; }
  }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  setTimeout(() => { if (!S.seen) { S.seen = 1; persist(); say("Lunaparka hoş geldin! Ziyaretçiler sıraya girince atlıkarıncaya dokun."); } }, 800);

  window.__lp = {
    get S() { return S; }, get visitors() { return visitors; }, get mini() { return mini; }, get menu() { return menu; }, rides, update, render, startRide, worldTap, openMenu, menuClick, menuCards, openMini, setFast(v) { fast = v; },
    step(sec) { for (let t = 0; t < sec; t += 1 / 30) update(1 / 30); }, setCam(x) { camX = clamp(x); }, PLOTS
  };
})();
