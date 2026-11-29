(() => {
  "use strict";
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const W = 960, H = 600, stage = document.getElementById("stage"), screenEl = document.getElementById("screen");
  const KEY = "minik-kuafor";
  let X = ctx; // aktif çizim bağlamı (fotoğraf/portre için değişir)

  // ---------- ses ----------
  let ac = null, master = null, muted = false, fast = false, hiss = null;
  try { muted = localStorage.getItem(KEY + ":mute") === "1"; } catch (e) {}
  let nb = null;
  function noiseBuf() { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } return nb; }
  function audio() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(); s.loop = true; f.type = "bandpass"; f.frequency.value = 2000; f.Q.value = .7; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); hiss = { f, g };
    }
    if (ac.state === "suspended") ac.resume();
  }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide) { if (!ac || muted || fast || sN++ > 14) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
  function noise(d, vol, freq, q, when) { if (!ac || muted || fast) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = when || ac.currentTime; s.buffer = noiseBuf(); f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  let lastSnip = 0;
  const sfx = {
    snip() { if (clock - lastSnip < .07) return; lastSnip = clock; noise(.05, .18, 5200, 2.5); tone(2600, .03, "square", .025); },
    pop() { tone(520, .08, "sine", .08, 0, 1040); }, tap() { tone(700, .06, "triangle", .06); },
    boing() { tone(260, .25, "sine", .07, 0, 720); }, squish() { noise(.15, .12, 500, 2); },
    sparkle() { tone(1500 + Math.random() * 1200, .12, "sine", .03); },
    ding() { const t = now(); tone(1047, .15, "triangle", .08, t); tone(1568, .3, "triangle", .07, t + .1); },
    shutter() { noise(.08, .3, 3000, .8); tone(1800, .04, "square", .04, now() + .08); },
    star(i) { tone([784, 988, 1319][i], .35, "square", .06); },
    giggle() { const t = now(); [880, 1046, 880, 1175, 988].forEach((f, i) => tone(f, .07, "sine", .05, t + i * .07)); },
    whoosh() { noise(.4, .08, 900, .6); }
  };
  function setHiss(vol, freq) { if (!hiss) return; const t = ac.currentTime; hiss.g.gain.setTargetAtTime(muted || fast ? 0 : vol, t, .04); if (freq) hiss.f.frequency.setTargetAtTime(freq, t, .05); }

  const canSpeak = "speechSynthesis" in window; let trVoice = null;
  function pickVoice() { try { trVoice = speechSynthesis.getVoices().find(v => /^tr(-|_|$)/i.test(v.lang)) || null; } catch (e) {} }
  if (canSpeak) { pickVoice(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pickVoice); }
  let bubble = null;
  function say(t, quiet) { bubble = { t, time: 0 }; if (quiet || !canSpeak || muted || !trVoice || fast) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = trVoice; u.lang = trVoice.lang; u.rate = .95; u.pitch = 1.2; speechSynthesis.speak(u); } catch (e) {} }

  const muteBtn = document.getElementById("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; if (m && canSpeak) try { speechSynthesis.cancel(); } catch (e) {} try { localStorage.setItem(KEY + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };

  // ---------- renkler ve veriler ----------
  const PAL = ["#E8403A", "#F28A2A", "#F5CF34", "#4CC05A", "#3A8CE8", "#9A5AE0", "#F27AB0", "#8A5A30", "#2E2430", "#F8F4EE",
    "#E0892A", "#FFFDF6", "#D2D2D8", "#F6E2EA", "#5A6AE0", "#B8E890"];
  const PNAME = ["kırmızı", "turuncu", "sarı", "yeşil", "mavi", "mor", "pembe", "kahverengi", "siyah", "beyaz"];
  function hx2(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mixc(c, f) { const a = hx2(c).map(v => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))); return "rgb(" + a.join(",") + ")"; }
  const PD = PAL.map(c => mixc(c, -.35)), PL = PAL.map(c => mixc(c, .45)), PW = PAL.map(c => mixc(c, -.25));
  const ACC = ["🎀", "👑", "🌸", "⭐", "🎩", "🕶️", "🦋", "🍒"];
  const ANAME = ["kurdele", "taç", "çiçek", "yıldız", "şapka", "gözlük", "kelebek", "kiraz"];

  const CUST = [
    { id: "ela", name: "Ela", kind: "girl", skin: "#F8CDA8", hair: { arc: [-200, 20], n: 70, L: 120, base: 7, stiff: .08, grav: 1, curl: 0, w: 9 }, req: [["color", 6]], hi: "Merhaba! Ben Ela. Saçımı pembe yapar mısın?" },
    { id: "leo", name: "Aslan Leo", kind: "lion", skin: "#F2B24A", hair: { arc: [-250, 70], n: 84, L: 64, base: 10, stiff: .42, grav: .25, curl: .25, w: 11 }, req: [["short"]], hi: "Merhaba, ben Aslan Leo! Yelem çok uzadı. Kısaltır mısın?" },
    { id: "pamuk", name: "Pamuk", kind: "sheep", skin: "#6A5650", hair: { arc: [-215, 35], n: 74, L: 48, base: 11, stiff: .45, grav: .35, curl: 1, w: 13 }, req: [["color", 4], ["short"]], hi: "Meee! Ben koyun Pamuk. Yünümü kısa ve mavi yapar mısın?" },
    { id: "dede", name: "Hasan Dede", kind: "grandpa", skin: "#F2C6A0", hair: { arc: [-200, 20], n: 60, L: a => (a < -165 * Math.PI / 180 || a > -15 * Math.PI / 180) ? 30 : 0, base: 12, stiff: .15, grav: 1, curl: 0, w: 8 }, req: [["long"], ["acc", 4]], hi: "Merhaba evlat! Saçlarım uzasın istiyorum. Bir de şapka takar mısın?" },
    { id: "fifi", name: "Fifi", kind: "poodle", skin: "#FBF3F0", hair: { arc: [-200, 20], n: 64, L: 55, base: 13, stiff: .3, grav: .7, curl: .1, w: 11 }, req: [["curly"], ["acc", 0]], hi: "Hav hav! Ben Fifi. Kıvır kıvır saç ve kurdele istiyorum!" },
    { id: "mumu", name: "Mumu", kind: "monster", skin: "#9A6AD8", hair: { arc: [-240, 60], n: 78, L: 58, base: 14, stiff: .2, grav: .8, curl: .15, w: 10 }, req: [["spiky"], ["color", 3]], hi: "Gırrr! Ben canavar Mumu. Saçlarım yeşil ve diken diken olsun!" },
    { id: "lale", name: "Lale", kind: "girl2", skin: "#C88A5E", hair: { arc: [-200, 20], n: 70, L: 140, base: 8, stiff: .08, grav: 1, curl: 0, w: 9 }, req: [["curly"], ["acc", 1]], hi: "Merhaba, ben Lale. Kıvırcık saç ve bir taç istiyorum!" },
    { id: "zip", name: "Zıp", kind: "alien", skin: "#8ED86A", hair: { arc: [-200, 20], n: 56, L: 30, base: 15, stiff: .35, grav: .5, curl: 0, w: 9 }, req: [["rainbow"], ["spiky"]], hi: "Bip bop! Ben uzaylı Zıp. Gökkuşağı renkli, diken diken saç istiyorum!" }
  ];

  let store = { stars: [], photos: [] };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  function persist() {
    for (let k = 0; k < 20; k++) { try { localStorage.setItem(KEY, JSON.stringify(store)); return; } catch (e) { if (!store.photos.length) return; store.photos.shift(); } }
  }
  const unlocked = i => i === 0 || (store.stars[i - 1] || 0) > 0;

  // ---------- saç fiziği ----------
  const N = 10, R = 84, LMAX = 230, STOP = 12, NS = Math.ceil(LMAX / STOP) + 2;
  function makeCust(i) {
    const d = CUST[i], h = d.hair, S = [];
    const rows = [[.88, .45], [.99, .55]];
    for (const [rr, frac] of rows) {
      const cnt = Math.round(h.n * frac);
      for (let k = 0; k < cnt; k++) {
        const t = (k + (rr > .9 ? .5 : 0)) / cnt, a = (h.arc[0] + (h.arc[1] - h.arc[0]) * t) * Math.PI / 180 + (Math.random() - .5) * .04;
        const L = typeof h.L === "function" ? h.L(a) : h.L * (.88 + Math.random() * .24);
        S.push({ a, rr, L, L0: L, cs: new Int8Array(NS).fill(h.base), wet: 0, gel: 0, curl: h.curl, ph: Math.random() * 6.28, p: new Float32Array(2 * (N + 1)), o: new Float32Array(2 * (N + 1)), w: h.w * (.85 + Math.random() * .3) });
      }
    }
    const c = { i, d, S, x: 480, y: 228, acc: [], expr: "idle", et: 0, blink: 2, look: [0, 0], done: [], pieces: [] };
    for (const s of S) { const ca = Math.cos(s.a), sa = Math.sin(s.a); for (let k = 0; k <= N; k++) { const r = R * s.rr + s.L / N * k; s.p[2 * k] = s.o[2 * k] = c.x + ca * r; s.p[2 * k + 1] = s.o[2 * k + 1] = c.y + sa * r; } }
    for (let k = 0; k < 80; k++) simHair(c, 1 / 60);
    return c;
  }
  function simHair(c, dt) {
    const h = c.d.hair, hx = c.x, hy = c.y, Rc = R * 1.02 + 2, dt2 = dt * dt;
    for (const s of c.S) {
      const ca = Math.cos(s.a), sa = Math.sin(s.a), p = s.p, o = s.o;
      const rx = hx + ca * R * s.rr, ry = hy + sa * R * s.rr; p[0] = o[0] = rx; p[1] = o[1] = ry;
      const seg = s.L / N;
      if (seg < .25) { for (let k = 1; k <= N; k++) { p[2 * k] = o[2 * k] = rx; p[2 * k + 1] = o[2 * k + 1] = ry; } continue; }
      const gel = s.gel > .5, wet = s.wet > .3;
      const stiff = gel ? .88 : wet ? .03 : h.stiff, g = 900 * (gel ? .03 : wet ? 1.7 : h.grav);
      for (let k = 1; k <= N; k++) {
        const i = 2 * k, x = p[i], y = p[i + 1], vx = (x - o[i]) * .9, vy = (y - o[i + 1]) * .9;
        o[i] = x; o[i + 1] = y; p[i] = x + vx; p[i + 1] = y + vy + g * dt2;
      }
      let pdx = ca, pdy = sa;
      for (let k = 1; k <= N; k++) {
        const i = 2 * k, px = p[i - 2], py = p[i - 1];
        let ux = p[i] - px, uy = p[i + 1] - py; const dl = Math.hypot(ux, uy) || 1; ux /= dl; uy /= dl;
        let tx = gel ? ca : pdx + ca * .35, ty = gel ? sa : pdy + sa * .35; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const st = k === 1 ? Math.max(stiff, wet ? .15 : .3) : stiff;
        ux = ux * (1 - st) + tx * st; uy = uy * (1 - st) + ty * st; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
        let nx = px + ux * seg, ny = py + uy * seg;
        if (k >= 1) { const ddx = nx - hx, ddy = ny - hy, dh = Math.hypot(ddx, ddy); if (dh < Rc) { nx = hx + ddx / dh * Rc; ny = hy + ddy / dh * Rc; } }
        if (ny > 505) ny = 505;
        o[i] += (nx - p[i]) * .85; o[i + 1] += (ny - p[i + 1]) * .85; p[i] = nx; p[i + 1] = ny;
        pdx = nx - px; pdy = ny - py; const pl = Math.hypot(pdx, pdy) || 1; pdx /= pl; pdy /= pl;
      }
      if (s.wet > 0) s.wet = Math.max(0, s.wet - dt * .03);
    }
  }
  // kesme
  function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - dx * t, py - ay - dy * t); }
  function cutLine(c, ax, ay, bx, by, r) {
    let n = 0;
    for (const s of c.S) {
      if (s.L <= 3) continue; const seg = s.L / N, p = s.p;
      for (let k = 1; k <= N; k++) {
        const mx = (p[2 * k - 2] + p[2 * k]) / 2, my = (p[2 * k - 1] + p[2 * k + 1]) / 2;
        if (distSeg(p[2 * k], p[2 * k + 1], ax, ay, bx, by) < r || distSeg(mx, my, ax, ay, bx, by) < r) {
          const nl = Math.max(0, seg * (k - .6)); if (nl > s.L - 2) break;
          dropPiece(c, s, k - 1); s.L = nl; const base = c.d.hair.base;
          for (let q = Math.ceil(nl / STOP) + 1; q < NS; q++) s.cs[q] = base;
          n++; break;
        }
      }
    }
    return n;
  }
  function dropPiece(c, s, k0) {
    if (c.pieces.length > 260) c.pieces.shift();
    const pts = [], cols = [], seg = s.L / N, cx = s.p[2 * k0], cy = s.p[2 * k0 + 1];
    for (let k = k0; k <= N; k++) { pts.push(s.p[2 * k] - cx, s.p[2 * k + 1] - cy); cols.push(s.cs[Math.min(NS - 1, Math.floor(k * seg / STOP))]); }
    c.pieces.push({ pts, cols, x: cx, y: cy, vx: (Math.random() - .5) * 80, vy: -20 - Math.random() * 40, rot: 0, vr: (Math.random() - .5) * 4, land: 470 + Math.random() * 34, w: s.w * .9, on: false, wet: s.wet > .3 });
  }

  // ---------- değerlendirme ----------
  function evalReq(c, r) {
    const S = c.S;
    if (r[0] === "short" || r[0] === "long") {
      let a = 0, b = 0, n = 0; for (const s of S) { if (r[0] === "short" && s.L0 <= 0) continue; a += s.L; b += s.L0; n++; } if (!n) return false;
      return r[0] === "short" ? a / n <= .6 * b / n : a / n >= Math.max(1.4 * b / n, 75);
    }
    if (r[0] === "color" || r[0] === "rainbow") {
      const cnt = new Array(PAL.length).fill(0); let tot = 0;
      for (const s of S) { const m = Math.ceil(s.L / STOP); for (let q = 0; q < m; q++) { cnt[s.cs[q]]++; tot++; } }
      if (!tot) return false;
      if (r[0] === "color") return cnt[r[1]] / tot >= .55;
      let d = 0; for (let q = 0; q < 10; q++) if (cnt[q] / tot >= .08) d++; return d >= 3;
    }
    if (r[0] === "spiky" || r[0] === "curly") {
      let n = 0, y = 0; for (const s of S) { if (s.L < 8) continue; n++; if (r[0] === "spiky" ? s.gel >= .5 : s.curl >= .55) y++; } return n > 0 && y / n >= .5;
    }
    if (r[0] === "acc") return c.acc.some(a => a.t === r[1]);
    return false;
  }

  // ---------- çizim yardımcıları ----------
  function rr(x, y, w, h, r) { X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
  function circ(x, y, r, col) { X.fillStyle = col; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); }
  function ell(x, y, a, b, col, rot) { X.fillStyle = col; X.beginPath(); X.ellipse(x, y, a, b, rot || 0, 0, 7); X.fill(); }

  // saç telleri için örnek noktalar
  function samples(s) {
    if (s.L < 2) return null;
    const p = s.p, seg = s.L / N, out = [], amp = s.curl * (s.wet > .3 ? .35 : 1) * Math.min(9, 2 + s.L * .1), spiky = s.gel > .5;
    let arc = 0;
    for (let k = 1; k <= N; k++) {
      const ax = p[2 * k - 2], ay = p[2 * k - 1], bx = p[2 * k], by = p[2 * k + 1], dx = bx - ax, dy = by - ay, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
      const m = amp > .5 ? Math.max(1, Math.ceil(seg / 3.5)) : 1;
      for (let j = 0; j < m; j++) {
        const t = j / m, a2 = arc + seg * t, off = amp * Math.sin(a2 * .3 + s.ph) * Math.min(1, a2 / 10);
        out.push(ax + dx * t + nx * off, ay + dy * t + ny * off, s.cs[Math.min(NS - 1, Math.floor(a2 / STOP))]);
      }
      arc += seg;
    }
    out.push(p[2 * N], p[2 * N + 1], s.cs[Math.min(NS - 1, Math.floor(s.L / STOP))]);
    return out;
  }
  function drawHair(c) {
    const all = [];
    for (const s of c.S) { const sm = samples(s); if (sm) all.push([s, sm]); }
    X.lineCap = "round"; X.lineJoin = "round";
    // dış çizgi
    X.strokeStyle = "rgba(50,25,40,.55)";
    for (const [s, sm] of all) { X.lineWidth = s.w + 4; X.beginPath(); X.moveTo(sm[0], sm[1]); for (let q = 3; q < sm.length; q += 3) X.lineTo(sm[q], sm[q + 1]); X.stroke(); }
    // renk
    for (const [s, sm] of all) {
      const wet = s.wet > .3; X.lineWidth = s.gel > .5 ? s.w * .9 : s.w; let q = 0;
      while (q < sm.length - 3) {
        const col = sm[q + 2]; X.strokeStyle = wet ? PW[col] : PAL[col]; X.beginPath(); X.moveTo(sm[q], sm[q + 1]);
        let r2 = q + 3; while (r2 < sm.length) { X.lineTo(sm[r2], sm[r2 + 1]); if (sm[r2 + 2] !== col) break; r2 += 3; }
        X.stroke(); q = r2 >= sm.length ? sm.length : r2;
      }
    }
    // parlaklık
    for (const [s, sm] of all) {
      if (s.ph > 2.2 && s.gel <= .5 && s.wet <= .3) continue;
      const n = sm.length / 3, end = Math.max(2, Math.floor(n * (s.gel > .5 || s.wet > .3 ? .85 : .6)));
      X.lineWidth = Math.max(1.5, s.w * .28); X.strokeStyle = s.gel > .5 || s.wet > .3 ? "rgba(255,255,255,.55)" : PL[sm[2]];
      X.globalAlpha = .45; X.beginPath(); X.moveTo(sm[0] - 1.5, sm[1] - 1.5); for (let q = 1; q < end; q++) X.lineTo(sm[q * 3] - 1.5, sm[q * 3 + 1] - 1.5); X.stroke(); X.globalAlpha = 1;
    }
  }
  function drawPieces(c) {
    X.lineCap = "round"; X.lineJoin = "round";
    for (const pc of c.pieces) {
      X.save(); X.translate(pc.x, pc.y); X.rotate(pc.rot);
      X.strokeStyle = "rgba(50,25,40,.45)"; X.lineWidth = pc.w + 3; X.beginPath(); X.moveTo(pc.pts[0], pc.pts[1]); for (let q = 2; q < pc.pts.length; q += 2) X.lineTo(pc.pts[q], pc.pts[q + 1]); X.stroke();
      X.lineWidth = pc.w; for (let q = 2; q < pc.pts.length; q += 2) { X.strokeStyle = pc.wet ? PW[pc.cols[q / 2]] : PAL[pc.cols[q / 2]]; X.beginPath(); X.moveTo(pc.pts[q - 2], pc.pts[q - 1]); X.lineTo(pc.pts[q], pc.pts[q + 1]); X.stroke(); }
      X.restore();
    }
  }

  // ---------- müşteri çizimi ----------
  function eye(x, y, r, c, open) {
    if (!open) { X.strokeStyle = "#2A1A20"; X.lineWidth = 3.5; X.lineCap = "round"; X.beginPath(); X.arc(x, y + 2, r * .7, Math.PI * 1.1, Math.PI * 1.9); X.stroke(); return; }
    circ(x, y, r, "#fff"); X.strokeStyle = "rgba(40,20,30,.5)"; X.lineWidth = 1.5; X.stroke();
    const [lx, ly] = c.look; circ(x + lx * r * .35, y + ly * r * .35, r * .52, "#2A1A20"); circ(x + lx * r * .35 - r * .18, y + ly * r * .35 - r * .2, r * .17, "#fff");
  }
  function mouth(c, y, big) {
    const e = c.expr; X.strokeStyle = "#5A1A2A"; X.lineWidth = 4; X.lineCap = "round"; X.fillStyle = "#B8304A";
    if (e === "snip" || e === "wow") { X.beginPath(); X.ellipse(0, y + 4, 8, 10, 0, 0, 7); X.fill(); X.stroke(); return; }
    if (e === "giggle" || e === "love" || e === "wind") { X.beginPath(); X.moveTo(-18, y); X.quadraticCurveTo(0, y + 26, 18, y); X.closePath(); X.fill(); X.stroke(); X.fillStyle = "#F07A8A"; X.beginPath(); X.ellipse(0, y + 12, 7, 4, 0, 0, 7); X.fill(); return; }
    if (e === "wet") { X.beginPath(); X.moveTo(-14, y + 6); for (let k = 0; k < 4; k++) X.lineTo(-14 + 7 * k + 3.5, y + (k % 2 ? 6 : 2)); X.lineTo(14, y + 6); X.stroke(); return; }
    X.beginPath(); X.arc(0, y - 6, big || 16, Math.PI * .2, Math.PI * .8); X.stroke();
  }
  function drawBody(c) {
    const d = c.d;
    // koltuk
    X.fillStyle = "#B8487A"; rr(-120, 30, 240, 250, 40); X.fill(); X.fillStyle = "#D2629A"; rr(-104, 44, 208, 220, 32); X.fill();
    // boyun
    X.fillStyle = d.kind === "sheep" ? "#F6F0E4" : d.skin; X.fillRect(-22, 60, 44, 50);
    // pelerin
    X.fillStyle = "#7ACBE8"; X.beginPath(); X.moveTo(-160, 290); X.quadraticCurveTo(-150, 105, -30, 92); X.lineTo(30, 92); X.quadraticCurveTo(150, 105, 160, 290); X.closePath(); X.fill();
    X.save(); X.clip(); X.fillStyle = "#A8E0F2"; for (let k = -6; k < 7; k++) X.fillRect(k * 26, 80, 12, 220); X.restore();
    X.fillStyle = "#fff"; rr(-34, 86, 68, 16, 8); X.fill();
  }
  function drawHead(c) {
    const d = c.d, k = d.kind;
    // kulaklar (saçın arkasında)
    if (k === "girl" || k === "girl2" || k === "grandpa") { circ(-82, 10, 15, d.skin); circ(82, 10, 15, d.skin); circ(-82, 10, 8, mixc(d.skin, -.12)); circ(82, 10, 8, mixc(d.skin, -.12)); }
    if (k === "alien") { circ(-84, 4, 14, d.skin); circ(84, 4, 14, d.skin); }
    // kafa
    const skin = k === "sheep" ? "#F6F0E4" : d.skin;
    X.fillStyle = skin; X.beginPath(); X.ellipse(0, 0, R, R * 1.02, 0, 0, 7); X.fill();
    X.strokeStyle = "rgba(60,30,40,.25)"; X.lineWidth = 3; X.stroke();
    if (k === "sheep") ell(0, 14, 50, 62, d.skin);
    X.fillStyle = "rgba(255,255,255,.18)"; X.beginPath(); X.ellipse(-28, -40, 30, 18, -.4, 0, 7); X.fill();
  }
  function drawFace(c) {
    const d = c.d, k = d.kind, e = c.expr, closed = c.blink < .12 || e === "wet" || e === "wind" || e === "giggle";
    const ey = k === "sheep" ? 0 : -4;
    if (k === "lion") { ell(0, 30, 44, 30, "#FBE2B0"); }
    if (k === "poodle") { ell(0, 32, 34, 26, "#fff"); }
    // gözler
    const er = k === "alien" ? 0 : k === "monster" ? 17 : 13;
    if (k === "alien") {
      for (const sx of [-1, 1]) { X.fillStyle = "#1A1A2A"; X.beginPath(); X.ellipse(sx * 30, -6, 20, closed ? 4 : 26, sx * -.35, 0, 7); X.fill(); if (!closed) circ(sx * 30 - 6, -16, 6, "rgba(255,255,255,.8)"); }
    } else if (e === "love") { for (const sx of [-1, 1]) heart(sx * 30, ey, 14); }
    else { eye(-30, ey, er, c, !closed); eye(30, ey, er, c, !closed); }
    // kaşlar
    if (k === "grandpa") { X.strokeStyle = "#F4F4F4"; X.lineWidth = 7; X.lineCap = "round"; X.beginPath(); X.moveTo(-44, -26); X.lineTo(-18, -30); X.moveTo(44, -26); X.lineTo(18, -30); X.stroke(); X.strokeStyle = "#3A3A4A"; X.lineWidth = 3; X.beginPath(); X.arc(-30, ey, 19, 0, 7); X.moveTo(49, ey); X.arc(30, ey, 19, 0, 7); X.moveTo(-11, ey); X.lineTo(11, ey); X.stroke(); }
    // burun
    if (k === "lion") { X.fillStyle = "#6A3A20"; X.beginPath(); X.moveTo(-10, 16); X.lineTo(10, 16); X.lineTo(0, 27); X.closePath(); X.fill(); for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) circ(sx * (18 + j * 7), 34 + (j % 2) * 5, 2, "#8A5A30"); }
    else if (k === "poodle") { ell(0, 20, 11, 8, "#2A1A20"); }
    else if (k === "sheep") { ell(0, 30, 9, 6, "#F2A0B0"); }
    else if (k === "monster") { }
    else if (k !== "alien") { X.strokeStyle = mixc(d.skin, -.25); X.lineWidth = 3; X.lineCap = "round"; X.beginPath(); X.arc(0, 14, 6, Math.PI * .1, Math.PI * .9); X.stroke(); }
    // yanaklar
    if (k !== "sheep" && k !== "alien") { X.fillStyle = "rgba(255,110,130,.28)"; X.beginPath(); X.ellipse(-50, 24, 12, 8, 0, 0, 7); X.ellipse(50, 24, 12, 8, 0, 0, 7); X.fill(); }
    // ağız
    X.save(); X.translate(0, k === "lion" || k === "poodle" ? 44 : k === "sheep" ? 46 : 38); mouth(c, 0); X.restore();
    if (k === "grandpa") { X.fillStyle = "#F4F4F4"; X.beginPath(); X.ellipse(-14, 28, 18, 8, .2, 0, 7); X.ellipse(14, 28, 18, 8, -.2, 0, 7); X.fill(); }
    if (k === "monster") { X.fillStyle = "#fff"; X.beginPath(); X.moveTo(-12, 40); X.lineTo(-6, 52); X.lineTo(0, 40); X.moveTo(4, 40); X.lineTo(10, 52); X.lineTo(16, 40); X.fill(); }
  }
  function heart(x, y, s) { X.fillStyle = "#E8304A"; X.beginPath(); X.moveTo(x, y + s * .7); X.bezierCurveTo(x - s * 1.3, y - s * .2, x - s * .5, y - s * 1.1, x, y - s * .35); X.bezierCurveTo(x + s * .5, y - s * 1.1, x + s * 1.3, y - s * .2, x, y + s * .7); X.fill(); }
  function drawFront(c) {
    const d = c.d, k = d.kind;
    if (k === "lion") { for (const sx of [-1, 1]) { circ(sx * 62, -64, 17, "#C86A1A"); circ(sx * 62, -64, 9, "#F6C890"); } }
    if (k === "sheep") { for (const sx of [-1, 1]) ell(sx * 92, 4, 26, 11, d.skin, sx * .3); }
    if (k === "poodle") { for (const sx of [-1, 1]) { ell(sx * 84, 34, 22, 44, "#F2D2DE", sx * -.15); X.strokeStyle = "rgba(60,30,40,.3)"; X.lineWidth = 2; X.stroke(); } }
    if (k === "monster") { for (const sx of [-1, 1]) { X.fillStyle = "#F5D13A"; X.beginPath(); X.moveTo(sx * 30, -78); X.lineTo(sx * 58, -128); X.lineTo(sx * 58, -72); X.closePath(); X.fill(); X.strokeStyle = "#8A6A10"; X.lineWidth = 2; X.stroke(); } }
    if (k === "alien") { for (const sx of [-1, 1]) { X.strokeStyle = "#5AA83A"; X.lineWidth = 5; X.lineCap = "round"; X.beginPath(); X.moveTo(sx * 22, -78); X.quadraticCurveTo(sx * 30, -120, sx * 46, -136); X.stroke(); circ(sx * 46, -138, 9, "#F5D13A"); } }
  }
  function drawAcc(c) {
    X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#000";
    for (const a of c.acc) { const s = a.pop ? 1 + Math.sin(Math.min(1, a.pop) * Math.PI) * .4 : 1; X.font = Math.round(60 * s) + "px sans-serif"; X.fillText(ACC[a.t], c.x + a.dx, c.y + a.dy); }
  }
  function drawCustomer(c) {
    X.save(); X.translate(c.x, c.y); drawBody(c); drawHead(c); X.restore();
    drawHair(c);
    X.save(); X.translate(c.x, c.y); drawFace(c); drawFront(c); X.restore();
    drawAcc(c);
  }

  // ---------- salon ----------
  function drawSalon() {
    let g = X.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, "#FFE4EE"); g.addColorStop(1, "#FBC8DA"); X.fillStyle = g; X.fillRect(0, 0, W, 440);
    X.fillStyle = "rgba(255,255,255,.35)"; for (let x = 20; x < W; x += 60) for (let y = 20; y < 440; y += 60) { X.beginPath(); X.arc(x + ((y / 60) % 2) * 30, y, 5, 0, 7); X.fill(); }
    // ayna
    X.fillStyle = "#E8B84A"; X.beginPath(); X.ellipse(480, 220, 210, 205, 0, 0, 7); X.fill(); X.fillStyle = "#C8922A"; X.beginPath(); X.ellipse(480, 220, 196, 191, 0, 0, 7); X.fill();
    g = X.createLinearGradient(300, 40, 660, 400); g.addColorStop(0, "#DFF4FC"); g.addColorStop(1, "#A8D8EE"); X.fillStyle = g; X.beginPath(); X.ellipse(480, 220, 186, 181, 0, 0, 7); X.fill();
    X.strokeStyle = "rgba(255,255,255,.7)"; X.lineWidth = 10; X.lineCap = "round"; X.beginPath(); X.moveTo(360, 120); X.lineTo(400, 80); X.moveTo(372, 160); X.lineTo(440, 92); X.stroke();
    // raflar
    for (const sx of [80, 880]) {
      X.fillStyle = "#C88A5A"; X.fillRect(sx - 70, 170, 140, 12); X.fillRect(sx - 70, 290, 140, 12);
      const cols = sx < 480 ? ["#F27AB0", "#7ACBE8", "#F5CF34"] : ["#9A5AE0", "#4CC05A", "#F28A2A"];
      cols.forEach((cl, j) => { const bx = sx - 48 + j * 40; X.fillStyle = cl; rr(bx - 12, 128 + (j % 2) * 8, 24, 42 - (j % 2) * 8, 8); X.fill(); X.fillStyle = "#fff"; X.fillRect(bx - 5, 120 + (j % 2) * 8, 10, 10); X.fillStyle = "rgba(255,255,255,.4)"; X.fillRect(bx - 8, 140, 5, 20); });
      for (let j = 0; j < 3; j++) { X.fillStyle = ["#FFF", "#F6E2EA", "#E0F4FC"][j]; rr(sx - 56 + j * 38, 262, 32, 28, 6); X.fill(); X.strokeStyle = "rgba(0,0,0,.1)"; X.lineWidth = 2; X.stroke(); }
    }
    // bitki
    X.fillStyle = "#C8643A"; X.beginPath(); X.moveTo(28, 440); X.lineTo(36, 390); X.lineTo(104, 390); X.lineTo(112, 440); X.fill();
    for (let j = 0; j < 6; j++) ell(70 + Math.cos(j) * 20, 360 - j * 6, 12, 32, "#4CA05A", -.8 + j * .32);
    // zemin
    X.fillStyle = "#F8EEE4"; X.fillRect(0, 440, W, 70);
    X.fillStyle = "#E8D6C6"; for (let x = 0; x < W; x += 40) for (let y = 440; y < 510; y += 35) if (((x / 40) + Math.round((y - 440) / 35)) % 2) X.fillRect(x, y, 40, 35);
    X.fillStyle = "rgba(0,0,0,.08)"; X.fillRect(0, 440, W, 5);
  }

  // ---------- araçlar ----------
  const TOOLS = [
    { n: "Makas", k: "cut" }, { n: "Tarak", k: "comb" }, { n: "Su", k: "water" }, { n: "Fön", k: "dry" }, { n: "Uzatma iksiri", k: "grow" },
    { n: "Boya", k: "paint" }, { n: "Bigudi", k: "curl" }, { n: "Jöle", k: "gel" }, { n: "Süsler", k: "acc" }
  ];
  const TB = i => ({ x: 12 + i * 105, y: 512, w: 96, h: 82 });
  function toolIcon(i, x, y, s, extra) {
    X.save(); X.translate(x, y); X.scale(s, s); X.lineCap = "round"; X.lineJoin = "round";
    const k = TOOLS[i].k;
    if (k === "cut") {
      const op = extra ? .35 + Math.sin(clock * 18) * .2 : .3;
      X.rotate(-.8);
      for (const sg of [-1, 1]) { X.save(); X.rotate(sg * op / 2); X.fillStyle = "#C8D0DA"; X.beginPath(); X.moveTo(0, -2); X.lineTo(26, sg * 1); X.lineTo(0, 4); X.closePath(); X.fill(); X.strokeStyle = "#7A8494"; X.lineWidth = 1.5; X.stroke(); X.strokeStyle = "#E8403A"; X.lineWidth = 5; X.beginPath(); X.ellipse(-14, sg * 9, 8, 6, 0, 0, 7); X.stroke(); X.restore(); }
      circ(0, 1, 3, "#5A6474");
    } else if (k === "comb") {
      X.rotate(-.3); X.fillStyle = "#F27AB0"; rr(-26, -12, 52, 10, 4); X.fill(); X.fillStyle = "#F27AB0"; for (let j = 0; j < 9; j++) X.fillRect(-24 + j * 5.6, -4, 3, 16); X.strokeStyle = "rgba(120,30,70,.4)"; X.lineWidth = 1.5; rr(-26, -12, 52, 10, 4); X.stroke();
    } else if (k === "water") {
      X.fillStyle = "#7ACBE8"; rr(-12, -6, 24, 32, 7); X.fill(); X.fillStyle = "#3A8CE8"; X.fillRect(-12, 8, 24, 18); X.fillStyle = "#fff"; rr(-8, -18, 18, 12, 4); X.fill(); X.fillStyle = "#E8E8F0"; X.fillRect(8, -16, 12, 5); X.fillStyle = "#3A8CE8"; X.beginPath(); X.moveTo(-6, -6); X.lineTo(-14, 6); X.lineTo(-8, 6); X.fill();
    } else if (k === "dry") {
      X.fillStyle = "#9A5AE0"; rr(-6, 4, 12, 24, 5); X.fill(); circ(-6, -4, 15, "#B47AF0"); X.fillStyle = "#9A5AE0"; rr(-6, -12, 30, 16, 5); X.fill(); circ(-6, -4, 8, "#D8C0FA"); X.fillStyle = "#5A3A9A"; X.fillRect(22, -12, 5, 16);
    } else if (k === "grow") {
      X.fillStyle = "#D0E8F0"; X.fillRect(-5, -24, 10, 12); X.fillStyle = "#C8643A"; X.fillRect(-6, -28, 12, 6); circ(0, 4, 17, "#C8F0FF"); X.fillStyle = "#4CC05A"; X.beginPath(); X.arc(0, 4, 15, -.1, Math.PI + .1); X.fill(); circ(-5, 0, 3, "rgba(255,255,255,.8)"); circ(5, 9, 2, "rgba(255,255,255,.8)");
      X.fillStyle = "#F5CF34"; star(18, -18, 6);
    } else if (k === "paint") {
      const col = extra === undefined ? paintC : extra; X.fillStyle = "#D8D8E0"; X.fillRect(-11, -20, 22, 6); X.fillStyle = "#fff"; X.fillRect(-4, -26, 8, 6);
      if (col === 10) { const gg = X.createLinearGradient(-12, 0, 12, 0); ["#E8403A", "#F5CF34", "#4CC05A", "#3A8CE8", "#9A5AE0"].forEach((cc, j) => gg.addColorStop(j / 4, cc)); X.fillStyle = gg; } else X.fillStyle = PAL[col];
      rr(-12, -14, 24, 40, 6); X.fill(); X.fillStyle = "rgba(255,255,255,.4)"; X.fillRect(-8, -10, 5, 30);
    } else if (k === "curl") {
      X.fillStyle = "#F27AB0"; rr(-24, -10, 48, 20, 10); X.fill(); X.strokeStyle = "#C8487A"; X.lineWidth = 2; for (let j = -2; j <= 2; j++) { X.beginPath(); X.moveTo(j * 8, -9); X.lineTo(j * 8, 9); X.stroke(); }
      X.strokeStyle = "#8A5A30"; X.lineWidth = 3; X.beginPath(); for (let t = 0; t < 12; t++) { const a = t * .9; X.lineTo(-30 + t * 5, 18 + Math.sin(a) * 5); } X.stroke();
    } else if (k === "gel") {
      X.rotate(.5); X.fillStyle = "#4CC05A"; X.beginPath(); X.moveTo(-14, -18); X.lineTo(14, -18); X.lineTo(9, 16); X.lineTo(-9, 16); X.closePath(); X.fill(); X.fillStyle = "#2A8A3A"; X.fillRect(-6, 16, 12, 9); X.fillStyle = "rgba(255,255,255,.5)"; X.fillRect(-9, -15, 4, 26);
      circ(0, -24, 4, "#B8F0C0");
    } else if (k === "acc") {
      X.font = "40px sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("🎀", 0, 2);
    }
    X.restore();
  }
  function star(x, y, r) { X.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * .45 : r; X.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } X.closePath(); X.fill(); }

  // ---------- durum ----------
  let state = "menu", C = null, tool = 0, paintC = 6, accT = 0, clock = 0, idle = 0, done = null, flash = 0, leaving = 0;
  let parts = [], ptr = { x: 480, y: 300, down: false, px: 0, py: 0, in: false, mouse: false }, lastTB = -1;
  const portraits = [];
  function startCust(i) {
    C = makeCust(i); C.x = 1180; C.tx = 480; C.enter = 0; C.done = C.d.req.map(() => false);
    for (const s of C.S) { const ca = Math.cos(s.a), sa = Math.sin(s.a); for (let k = 0; k <= N; k++) { const r = R * s.rr + s.L / N * k; s.p[2 * k] = s.o[2 * k] = C.x + ca * r; s.p[2 * k + 1] = s.o[2 * k + 1] = C.y + sa * r; } }
    for (let k = 0; k < 40; k++) simHair(C, 1 / 60);
    state = "salon"; done = null; idle = 0; tool = 0; parts = []; leaving = 0; sfx.whoosh();
  }
  function finish() {
    if (!C || state !== "salon") return;
    const res = C.d.req.map(r => evalReq(C, r)), n = res.filter(Boolean).length, st = 1 + (n === res.length ? 2 : n > 0 ? 1 : 0);
    flash = 1; sfx.shutter();
    C.expr = st === 3 ? "love" : "giggle"; C.et = 99; C.blink = 3;
    const photo = takePhoto();
    store.stars[C.i] = Math.max(store.stars[C.i] || 0, st);
    if (photo) { store.photos.push({ c: C.i, d: photo }); if (store.photos.length > 16) store.photos.shift(); }
    persist();
    done = { st, res, t: 0, img: null };
    if (photo) { const im = new Image(); im.src = photo; done.img = im; }
    C.expr = st === 3 ? "love" : "giggle"; C.et = 99;
    setTimeout(() => { say(st === 3 ? "Harika! Bayıldım! Teşekkür ederim!" : st === 2 ? "Çok güzel olmuş! Teşekkürler!" : "Hihi, çok komik oldu! Teşekkürler!"); if (st === 3) burst(480, 200, 40); }, 450);
    state = "done";
  }
  function takePhoto() {
    try {
      const big = document.createElement("canvas"); big.width = W; big.height = H; const old = X; X = big.getContext("2d");
      drawSalon(); drawPieces(C); drawCustomer(C); X = old;
      const sm = document.createElement("canvas"); sm.width = 200; sm.height = 190; const sc = sm.getContext("2d");
      sc.drawImage(big, C.x - 200, 10, 400, 380, 0, 0, 200, 190);
      return sm.toDataURL("image/jpeg", .72);
    } catch (e) { return null; }
  }
  function makePortraits() {
    const big = document.createElement("canvas"); big.width = W; big.height = H; const old = X;
    for (let i = 0; i < CUST.length; i++) {
      const c = makeCust(i); for (let k = 0; k < 60; k++) simHair(c, 1 / 60);
      X = big.getContext("2d"); X.clearRect(0, 0, W, H); X.fillStyle = "#DFF4FC"; X.fillRect(0, 0, W, H); drawCustomer(c);
      const pc = document.createElement("canvas"); pc.width = 180; pc.height = 140; pc.getContext("2d").drawImage(big, 480 - 190, 50, 380, 296, 0, 0, 180, 140); portraits[i] = pc;
    }
    X = old;
  }
  function burst(x, y, n, col) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 80 + Math.random() * 220; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100, t: 0, life: 1.4, g: 300, k: "conf", col: col || ["#F27AB0", "#F5CF34", "#3A8CE8", "#4CC05A", "#9A5AE0"][k % 5], r: 3 + Math.random() * 3 }); } }

  // ---------- araç uygulama ----------
  function near(s, x, y, r) { const p = s.p; for (let k = 0; k <= N; k++) if (Math.hypot(p[2 * k] - x, p[2 * k + 1] - y) < r) return k; return -1; }
  function applyTool(dt) {
    const c = C, x = ptr.x, y = ptr.y, dx = x - ptr.px, dy = y - ptr.py, moving = Math.hypot(dx, dy) > .5, k = TOOLS[tool].k;
    let hiss = 0, hf = 2000;
    if (k === "cut") { if (moving) { const n = cutLine(c, ptr.px, ptr.py, x, y, 9); if (n) { sfx.snip(); expr("snip", .35); } } }
    else if (k === "comb") {
      let any = false;
      for (const s of c.S) for (let q = 1; q <= N; q++) { const px = s.p[2 * q], py = s.p[2 * q + 1], d = Math.hypot(px - x, py - y); if (d < 46) { const f = (1 - d / 46) * .7; s.o[2 * q] -= dx * f; s.o[2 * q + 1] -= dy * f; any = true; if (moving) { s.curl = Math.max(0, s.curl - dt * .5); s.gel = Math.max(0, s.gel - dt * 1.2); } } }
      if (any && moving && Math.random() < .15) { noise(.08, .05, 3000, 1.5); if (Math.random() < .2) expr("giggle", .6); }
    } else if (k === "water") {
      for (const s of c.S) if (near(s, x, y, 52) >= 0) { s.wet = 1; s.gel = Math.max(0, s.gel - dt * 2); }
      for (let q = 0; q < 3; q++) parts.push({ x: x + 30, y: y - 30, vx: -120 - Math.random() * 120 + (Math.random() - .5) * 80, vy: 100 + (Math.random() - .5) * 140, t: 0, life: .5, g: 400, k: "drop", col: "#7ACBE8", r: 2.5 + Math.random() * 2 });
      hiss = .12; hf = 3500; expr("wet", .4);
    } else if (k === "dry") {
      for (const s of c.S) for (let q = 1; q <= N; q++) { const px = s.p[2 * q], py = s.p[2 * q + 1], ex = px - x + 30, ey = py - y, d = Math.hypot(ex, ey); if (d < 150 && d > 1) { const m = 2600 * (1 - d / 150) * dt * dt * (1 + Math.random()); s.o[2 * q] -= ex / d * m; s.o[2 * q + 1] -= ey / d * m; if (q === N) s.wet = Math.max(0, s.wet - dt * 1.2); } }
      if (Math.random() < .5) parts.push({ x: x - 30, y: y + (Math.random() - .5) * 20, vx: -260 - Math.random() * 100, vy: (Math.random() - .5) * 60, t: 0, life: .35, g: 0, k: "air", col: "#fff", r: 2 });
      hiss = .1; hf = 900; expr("wind", .3);
    } else if (k === "grow") {
      let any = false;
      for (const s of c.S) { const rx = c.x + Math.cos(s.a) * R * s.rr, ry = c.y + Math.sin(s.a) * R * s.rr; if (near(s, x, y, 50) >= 0 || Math.hypot(rx - x, ry - y) < 50) { if (s.L < LMAX) { s.L = Math.min(LMAX, s.L + 110 * dt); any = true; } } }
      if (Math.random() < .5) parts.push({ x: x + (Math.random() - .5) * 60, y: y + (Math.random() - .5) * 60, vx: 0, vy: -40, t: 0, life: .7, g: 0, k: "spark", col: ["#F5CF34", "#fff", "#B8F0C0"][Math.floor(Math.random() * 3)], r: 5 });
      if (any && Math.random() < .2) sfx.sparkle(); if (any) expr("wow", .4);
    } else if (k === "paint") {
      const col = paintC === 10 ? [0, 1, 2, 3, 4, 5, 6][Math.floor(clock * 4) % 7] : paintC;
      for (const s of c.S) { const seg = s.L / N; for (let q = 0; q <= N; q++) { if (Math.hypot(s.p[2 * q] - x, s.p[2 * q + 1] - y) < 40) { const i0 = Math.floor(q * seg / STOP); for (let j = Math.max(0, i0 - 1); j <= Math.min(NS - 1, i0 + 1); j++) s.cs[j] = col; } } }
      for (let q = 0; q < 2; q++) parts.push({ x: x + 26, y: y - 26, vx: -150 + (Math.random() - .5) * 120, vy: 120 + (Math.random() - .5) * 120, t: 0, life: .45, g: 0, k: "mist", col: PAL[col], r: 6 + Math.random() * 6 });
      hiss = .08; hf = 5000;
    } else if (k === "curl") {
      let any = false; for (const s of c.S) if (near(s, x, y, 46) >= 0 && s.curl < 1) { s.curl = Math.min(1, s.curl + dt * 1.6); any = true; }
      if (any && Math.random() < .08) { sfx.boing(); expr("wow", .4); }
    } else if (k === "gel") {
      let any = false; for (const s of c.S) if (near(s, x, y, 46) >= 0 && s.gel < 1) { s.gel = Math.min(1, s.gel + dt * 2.2); s.wet = 0; any = true; }
      if (any && Math.random() < .1) sfx.squish();
      if (any && Math.random() < .3) parts.push({ x: x + (Math.random() - .5) * 40, y: y + (Math.random() - .5) * 40, vx: 0, vy: -20, t: 0, life: .5, g: 0, k: "spark", col: "#B8F0C0", r: 4 });
    }
    setHiss(hiss, hf);
  }
  function expr(e, d) { if (C.expr === "love") return; C.expr = e; C.et = d; }
  function placeAcc(x, y) {
    const c = C;
    for (let q = c.acc.length - 1; q >= 0; q--) { const a = c.acc[q]; if (Math.hypot(c.x + a.dx - x, c.y + a.dy - y) < 30) { c.acc.splice(q, 1); sfx.pop(); return; } }
    if (Math.hypot(x - c.x, y - c.y) > 200 || y > 440) { sfx.tap(); return; }
    if (c.acc.length >= 8) c.acc.shift();
    c.acc.push({ t: accT, dx: x - c.x, dy: y - c.y, pop: .01 }); sfx.pop(); expr("wow", .6);
    burst(x, y, 8);
  }

  // ---------- UI bölgeleri ----------
  const CAM = { x: 836, y: 16, w: 110, h: 80 };
  const palRect = j => ({ x: 214 + j * 48, y: 456, w: 44, h: 44 });
  const accRect = j => ({ x: 286 + j * 50, y: 456, w: 46, h: 44 });
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const menuCard = i => ({ x: 54 + (i % 4) * 218, y: 118 + Math.floor(i / 4) * 214, w: 200, h: 200 });
  const ALB = { x: 380, y: 540, w: 200, h: 50 };
  const DONEB = [{ k: "again", x: 560, y: 470, w: 100, h: 80 }, { k: "next", x: 680, y: 470, w: 140, h: 80 }, { k: "menu", x: 440, y: 470, w: 100, h: 80 }];
  const BACK = { x: 20, y: 530, w: 140, h: 56 };

  function needTools() {
    const s = new Set(); if (!C || state !== "salon") return s;
    C.d.req.forEach((r, j) => { if (C.done[j]) return; s.add({ color: 5, rainbow: 5, short: 0, long: 4, curly: 6, spiky: 7, acc: 8 }[r[0]]); });
    return s;
  }

  // ---------- giriş ----------
  function toC(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  cv.addEventListener("pointerdown", e => {
    audio(); e.preventDefault(); const [x, y] = toC(e); ptr.mouse = e.pointerType === "mouse";
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (state === "menu") {
      for (let i = 0; i < CUST.length; i++) if (inR(x, y, menuCard(i))) { if (unlocked(i)) { sfx.tap(); startCust(i); } else { sfx.squish(); say("Önce önceki müşteriyi mutlu et!"); } return; }
      if (inR(x, y, ALB) && store.photos.length) { sfx.tap(); state = "album"; }
      return;
    }
    if (state === "album") { if (inR(x, y, BACK)) { sfx.tap(); state = "menu"; } return; }
    if (state === "done") {
      if (done.t < .8) return;
      for (const b of DONEB) if (inR(x, y, b)) {
        sfx.tap();
        if (b.k === "again") startCust(C.i);
        else if (b.k === "menu") { state = "menu"; C = null; }
        else { const nx = (C.i + 1) % CUST.length; if (unlocked(nx)) { leaving = 1; C.tx = -260; state = "leave"; C.next = nx; } else state = "menu"; }
        return;
      }
      return;
    }
    if (state !== "salon" || C.enter < 1) return;
    for (let i = 0; i < TOOLS.length; i++) if (inR(x, y, TB(i))) { if (tool !== i) { tool = i; say(TOOLS[i].n, false); } sfx.tap(); return; }
    if (inR(x, y, CAM)) { finish(); return; }
    if (inR(x, y, { x: 40, y: 30, w: 330, h: 100 })) { say(C.d.hi); return; }
    if (TOOLS[tool].k === "paint") for (let j = 0; j < 11; j++) if (inR(x, y, palRect(j))) { paintC = j; sfx.tap(); say(j === 10 ? "Gökkuşağı" : PNAME[j], false); return; }
    if (TOOLS[tool].k === "acc") { for (let j = 0; j < ACC.length; j++) if (inR(x, y, accRect(j))) { accT = j; sfx.tap(); say(ANAME[j], false); return; } placeAcc(x, y); return; }
    ptr.down = true; ptr.x = ptr.px = x; ptr.y = ptr.py = y; idle = 0;
    if (TOOLS[tool].k === "cut") { const n = cutLine(C, x - 8, y - 8, x + 8, y + 8, 10); if (n) { sfx.snip(); expr("snip", .35); } }
  });
  cv.addEventListener("pointermove", e => { const [x, y] = toC(e); ptr.x = x; ptr.y = y; ptr.in = true; ptr.mouse = e.pointerType === "mouse"; });
  const up = () => { ptr.down = false; setHiss(0); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", () => { ptr.in = false; if (ptr.mouse) up(); });
  document.getElementById("homeBtn").onclick = () => { audio(); up(); state = "menu"; C = null; if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} };

  // ---------- güncelleme ----------
  let chk = 0;
  function update(dt) {
    clock += dt; if (bubble) bubble.time += dt;
    parts = parts.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; return p.t < p.life; });
    if (flash > 0) flash = Math.max(0, flash - dt * 2.5);
    if (!C) return;
    // giriş/çıkış kayması
    if (C.tx !== undefined && Math.abs(C.x - C.tx) > .5) { C.x += (C.tx - C.x) * Math.min(1, dt * 5); }
    if (state === "salon" && C.enter < 1 && Math.abs(C.x - C.tx) < 3) { C.enter = 1; C.x = C.tx; say(C.d.hi); }
    if (state === "leave" && C.x < -200) { startCust(C.next); return; }
    C.y = 228 + Math.sin(clock * 1.6) * 2;
    C.blink -= dt; if (C.blink < -.05) C.blink = 2 + Math.random() * 3;
    if (C.et > 0) { C.et -= dt; if (C.et <= 0) C.expr = "idle"; }
    const lx = ptr.x - C.x, ly = ptr.y - C.y, ll = Math.hypot(lx, ly) || 1; C.look = [lx / ll * Math.min(1, ll / 150), ly / ll * Math.min(1, ll / 150)];
    for (const a of C.acc) if (a.pop) { a.pop += dt * 3; if (a.pop >= 1) a.pop = 0; }
    if (state === "salon" && ptr.down && C.enter >= 1) applyTool(dt);
    ptr.px = ptr.x; ptr.py = ptr.y;
    const sub = Math.min(3, Math.max(1, Math.round(dt * 60))); for (let s = 0; s < sub; s++) simHair(C, 1 / 60);
    for (const pc of C.pieces) { if (pc.on) continue; pc.vy += 500 * dt; pc.x += pc.vx * dt; pc.y += pc.vy * dt; pc.rot += pc.vr * dt; pc.vx *= .98; if (pc.y > pc.land) { pc.y = pc.land; pc.on = true; } }
    if (state === "salon") {
      idle += dt; chk -= dt;
      if (chk <= 0) { chk = .3; C.d.req.forEach((r, j) => { const ok = evalReq(C, r); if (ok && !C.done[j]) { sfx.ding(); burst(700, 90, 12); C.done[j] = true; if (C.done.every(Boolean)) setTimeout(() => { if (state === "salon") say("Oley! Şimdi fotoğraf çek!"); }, 500); } else if (!ok) C.done[j] = false; }); }
    }
    if (done) done.t += dt;
  }

  // ---------- çizim ----------
  function drawParts() {
    for (const p of parts) {
      const a = Math.max(0, 1 - p.t / p.life); X.globalAlpha = a;
      if (p.k === "spark") { X.fillStyle = p.col; star(p.x, p.y, p.r * (1 + a)); }
      else if (p.k === "air") { X.strokeStyle = "rgba(255,255,255,.8)"; X.lineWidth = 3; X.beginPath(); X.moveTo(p.x, p.y); X.lineTo(p.x + 26, p.y); X.stroke(); }
      else if (p.k === "mist") { circ(p.x, p.y, p.r * (1.5 - a * .5), p.col); }
      else if (p.k === "conf") { X.fillStyle = p.col; X.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 1.4); }
      else circ(p.x, p.y, p.r, p.col);
    }
    X.globalAlpha = 1;
  }
  function reqIcon(r, x, y, s) {
    X.save(); X.translate(x, y); X.scale(s, s);
    if (r[0] === "color") { X.fillStyle = PAL[r[1]]; X.beginPath(); X.moveTo(0, -22); X.quadraticCurveTo(18, 0, 14, 10); X.arc(0, 8, 14, 0.1, Math.PI - .1); X.quadraticCurveTo(-18, 0, 0, -22); X.fill(); X.strokeStyle = "rgba(0,0,0,.25)"; X.lineWidth = 2; X.stroke(); circ(-5, 4, 4, "rgba(255,255,255,.6)"); }
    else if (r[0] === "rainbow") { ["#E8403A", "#F28A2A", "#F5CF34", "#4CC05A", "#3A8CE8", "#9A5AE0"].forEach((c, j) => { X.strokeStyle = c; X.lineWidth = 4; X.beginPath(); X.arc(0, 12, 24 - j * 4, Math.PI, 0); X.stroke(); }); }
    else if (r[0] === "short") { X.strokeStyle = "#8A5A30"; X.lineWidth = 7; X.lineCap = "round"; for (let j = -2; j <= 2; j++) { X.beginPath(); X.moveTo(j * 8, 14); X.lineTo(j * 8, 2); X.stroke(); } toolIcon(0, 4, -12, .7); }
    else if (r[0] === "long") { X.strokeStyle = "#8A5A30"; X.lineWidth = 6; X.lineCap = "round"; for (let j = -2; j <= 2; j++) { X.beginPath(); X.moveTo(j * 7, -20); X.quadraticCurveTo(j * 7 + 6, 0, j * 7, 22); X.stroke(); } X.fillStyle = "#F5CF34"; star(18, -16, 7); }
    else if (r[0] === "curly") { X.strokeStyle = "#8A5A30"; X.lineWidth = 5; X.lineCap = "round"; for (const sx of [-12, 0, 12]) { X.beginPath(); for (let t = 0; t < 16; t++) X.lineTo(sx + Math.sin(t * .9) * 6, -20 + t * 2.7); X.stroke(); } }
    else if (r[0] === "spiky") { X.fillStyle = "#4CC05A"; X.beginPath(); X.moveTo(-24, 16); for (let j = 0; j < 5; j++) { X.lineTo(-24 + j * 12 + 6, -20); X.lineTo(-24 + j * 12 + 12, 16); } X.closePath(); X.fill(); X.strokeStyle = "rgba(0,0,0,.3)"; X.lineWidth = 2; X.stroke(); }
    else if (r[0] === "acc") { X.font = "40px sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(ACC[r[1]], 0, 2); }
    X.restore();
  }
  function drawReqBubble() {
    const n = C.d.req.length, bw = 70 + n * 76, bx = 40, by = 30, bh = 100;
    X.fillStyle = "rgba(0,0,0,.12)"; rr(bx + 3, by + 5, bw, bh, 24); X.fill();
    X.fillStyle = "#fff"; rr(bx, by, bw, bh, 24); X.fill();
    X.beginPath(); X.moveTo(bx + bw - 70, by + bh - 2); X.lineTo(C.x - 96, 150); X.lineTo(bx + bw - 30, by + bh - 2); X.fill();
    X.strokeStyle = "#F27AB0"; X.lineWidth = 3; rr(bx, by, bw, bh, 24); X.stroke();
    X.font = "30px sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("💬", bx + 34, by + 50);
    C.d.req.forEach((r, j) => {
      const x = bx + 108 + j * 76, y = by + 50, ok = C.done[j];
      X.fillStyle = ok ? "#E4F8E8" : "#FFF0F6"; rr(x - 34, y - 38, 68, 76, 16); X.fill();
      reqIcon(r, x, y, 1);
      if (ok) { circ(x + 26, y - 30, 13, "#3DAE5A"); X.strokeStyle = "#fff"; X.lineWidth = 4; X.lineCap = "round"; X.beginPath(); X.moveTo(x + 20, y - 30); X.lineTo(x + 25, y - 25); X.lineTo(x + 33, y - 35); X.stroke(); }
    });
  }
  function drawToolbar() {
    let g = X.createLinearGradient(0, 508, 0, H); g.addColorStop(0, "#9A6AE8"); g.addColorStop(1, "#6A42C0"); X.fillStyle = g; X.fillRect(0, 508, W, H - 508);
    X.fillStyle = "#C8A8FA"; X.fillRect(0, 508, W, 4);
    const need = needTools();
    TOOLS.forEach((t, i) => {
      const r = TB(i), on = tool === i, lift = on ? -6 : 0, hint = need.has(i) && idle > 5;
      X.fillStyle = "rgba(40,20,80,.35)"; rr(r.x, r.y + 6, r.w, r.h - 4, 18); X.fill();
      X.fillStyle = on ? "#FFF6FB" : "#E8DCFA"; rr(r.x, r.y + lift, r.w, r.h - 6, 18); X.fill();
      if (on) { X.strokeStyle = "#F5CF34"; X.lineWidth = 4; X.stroke(); }
      if (hint) { X.strokeStyle = "rgba(255,255,255," + (.5 + .5 * Math.sin(clock * 6)) + ")"; X.lineWidth = 5; rr(r.x - 3, r.y + lift - 3, r.w + 6, r.h, 20); X.stroke(); }
      toolIcon(i, r.x + r.w / 2, r.y + 36 + lift + (hint ? Math.sin(clock * 8) * 3 : 0), 1.15);
    });
    const k = TOOLS[tool].k;
    if (k === "paint") {
      X.fillStyle = "rgba(255,255,255,.92)"; rr(204, 448, 548, 60, 20); X.fill(); X.strokeStyle = "#C8A8FA"; X.lineWidth = 3; X.stroke();
      for (let j = 0; j < 11; j++) {
        const r = palRect(j), cx = r.x + 22, cy = r.y + 22, rad = paintC === j ? 20 : 16;
        if (j === 10) { ["#E8403A", "#F5CF34", "#4CC05A", "#3A8CE8", "#9A5AE0"].forEach((c, q) => { X.fillStyle = c; X.beginPath(); X.moveTo(cx, cy); X.arc(cx, cy, rad, q * 1.2566, (q + 1) * 1.2566); X.fill(); }); }
        else circ(cx, cy, rad, PAL[j]);
        X.strokeStyle = paintC === j ? "#2A1A30" : "rgba(0,0,0,.2)"; X.lineWidth = paintC === j ? 3 : 1.5; X.beginPath(); X.arc(cx, cy, rad, 0, 7); X.stroke();
        if (need.has(5) && idle > 5 && C.d.req.some((r2, q) => !C.done[q] && ((r2[0] === "color" && r2[1] === j) || (r2[0] === "rainbow" && j === 10)))) { X.strokeStyle = "rgba(255,200,0," + (.5 + .5 * Math.sin(clock * 6)) + ")"; X.lineWidth = 4; X.beginPath(); X.arc(cx, cy, rad + 5, 0, 7); X.stroke(); }
      }
    }
    if (k === "acc") {
      X.fillStyle = "rgba(255,255,255,.92)"; rr(276, 448, 412, 60, 20); X.fill(); X.strokeStyle = "#C8A8FA"; X.lineWidth = 3; X.stroke();
      X.textAlign = "center"; X.textBaseline = "middle";
      for (let j = 0; j < ACC.length; j++) {
        const r = accRect(j); if (accT === j) { X.fillStyle = "#FCE0EE"; rr(r.x, r.y, r.w, r.h, 12); X.fill(); X.strokeStyle = "#F27AB0"; X.lineWidth = 3; X.stroke(); }
        const want = C.d.req.some((r2, q) => !C.done[q] && r2[0] === "acc" && r2[1] === j) && idle > 5;
        X.font = (want ? 34 + Math.sin(clock * 8) * 4 : 32) + "px sans-serif"; X.fillText(ACC[j], r.x + r.w / 2, r.y + r.h / 2 + 2);
      }
    }
  }
  function drawCam() {
    const all = C.done.length && C.done.every(Boolean), p = all ? 1 + Math.sin(clock * 6) * .06 : 1;
    X.save(); X.translate(CAM.x + CAM.w / 2, CAM.y + CAM.h / 2); X.scale(p, p);
    X.fillStyle = "rgba(0,0,0,.15)"; rr(-55, -36, 110, 80, 20); X.fill();
    X.fillStyle = all ? "#3DAE5A" : "#7A5AD8"; rr(-55, -40, 110, 78, 20); X.fill(); X.strokeStyle = "#fff"; X.lineWidth = 3; X.stroke();
    X.fillStyle = "#2E2430"; rr(-30, -20, 60, 40, 8); X.fill(); X.fillRect(-12, -26, 24, 8); circ(0, 0, 14, "#5A5A6A"); circ(0, 0, 9, "#8ACBF0"); circ(-3, -3, 3, "#fff"); circ(20, -12, 3, "#F5CF34");
    X.restore();
  }
  function drawCursor() {
    if (state !== "salon" || !ptr.in && !ptr.down) return; if (ptr.y > 444 && !ptr.down) return;
    const k = TOOLS[tool].k;
    if (k === "acc") { if (ptr.mouse) { X.globalAlpha = .6; X.font = "44px sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(ACC[accT], ptr.x, ptr.y); X.globalAlpha = 1; } return; }
    if (!ptr.mouse && !ptr.down) return;
    const off = { cut: [10, -10], comb: [0, -4], water: [32, -32], dry: [34, 4], grow: [0, -30], paint: [28, -28], curl: [0, 0], gel: [20, -20] }[k];
    X.save(); X.fillStyle = "rgba(255,255,255,.25)"; X.beginPath(); X.arc(ptr.x, ptr.y, k === "dry" ? 30 : 22, 0, 7); X.fill(); X.restore();
    toolIcon(tool, ptr.x + off[0], ptr.y + off[1], 1.5, k === "cut" ? ptr.down : undefined);
  }
  function drawBubbleText() {
    if (!bubble || bubble.time > 4.5 || state === "menu" || state === "album") return;
    const a = Math.min(1, bubble.time / .2, (4.5 - bubble.time) / .4);
    X.globalAlpha = a; X.font = "600 17px Fredoka,sans-serif"; const w = Math.min(560, X.measureText(bubble.t).width + 30);
    const x = 480 - w / 2, y = 446 - (state === "salon" && (TOOLS[tool].k === "paint" || TOOLS[tool].k === "acc") ? 60 : 0);
    X.fillStyle = "rgba(60,30,70,.85)"; rr(x, y - 40, w, 34, 17); X.fill(); X.fillStyle = "#fff"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(bubble.t, 480, y - 22, 540); X.globalAlpha = 1;
  }
  function drawMenu() {
    drawSalon(); X.fillStyle = "rgba(255,240,248,.6)"; X.fillRect(0, 0, W, H);
    X.fillStyle = "#B03A6A"; X.font = "700 46px Fredoka,sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("✂️ Minik Kuaför 💇", 480, 60);
    for (let i = 0; i < CUST.length; i++) {
      const r = menuCard(i), ok = unlocked(i), st = store.stars[i] || 0, bob = ok && !st && unlocked(i) ? Math.sin(clock * 3 + i) * 3 : 0;
      X.fillStyle = "rgba(120,40,80,.18)"; rr(r.x + 4, r.y + 8, r.w, r.h, 24); X.fill();
      X.fillStyle = ok ? "#fff" : "#E8DDE4"; rr(r.x, r.y + bob, r.w, r.h, 24); X.fill(); X.strokeStyle = ok ? "#F27AB0" : "#C8B8C0"; X.lineWidth = 4; X.stroke();
      X.save(); rr(r.x + 10, r.y + 10 + bob, 180, 140, 16); X.clip();
      if (portraits[i]) { if (!ok) X.filter = "brightness(.2)"; X.drawImage(portraits[i], r.x + 10, r.y + 10 + bob); X.filter = "none"; }
      X.restore();
      if (!ok) { X.font = "44px sans-serif"; X.fillText("🔒", r.x + 100, r.y + 80); }
      X.fillStyle = "#6A2A4A"; X.font = "700 19px Fredoka,sans-serif"; X.fillText(ok ? CUST[i].name : "?", r.x + 100, r.y + 166 + bob);
      X.fillStyle = "#F5CF34"; for (let k = 0; k < 3; k++) { X.fillStyle = k < st ? "#F5CF34" : "#E4D6DE"; star(r.x + 76 + k * 24, r.y + 188 + bob, 10); }
    }
    if (store.photos.length) { X.fillStyle = "#7A5AD8"; rr(ALB.x, ALB.y, ALB.w, ALB.h, 25); X.fill(); X.strokeStyle = "#fff"; X.lineWidth = 3; X.stroke(); X.fillStyle = "#fff"; X.font = "700 22px Fredoka,sans-serif"; X.fillText("📷 Albüm " + store.photos.length, 480, ALB.y + 26); }
  }
  function drawAlbum() {
    drawSalon(); X.fillStyle = "rgba(90,50,40,.55)"; X.fillRect(0, 0, W, H);
    X.fillStyle = "#fff"; X.font = "700 38px Fredoka,sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("📷 Fotoğraf Albümü", 480, 44);
    const ph = store.photos.slice(-8).reverse();
    ph.forEach((p, j) => {
      const x = 60 + (j % 4) * 220, y = 90 + Math.floor(j / 4) * 220, rot = ((j * 37) % 7 - 3) * .02;
      X.save(); X.translate(x + 100, y + 105); X.rotate(rot);
      X.fillStyle = "rgba(0,0,0,.25)"; X.fillRect(-96, -96, 200, 212); X.fillStyle = "#fff"; X.fillRect(-100, -100, 200, 212);
      if (!p.im) { p.im = new Image(); p.im.src = p.d; }
      if (p.im.complete) X.drawImage(p.im, -90, -90, 180, 171);
      X.fillStyle = "#5A3A4A"; X.font = "600 16px Fredoka,sans-serif"; X.fillText(CUST[p.c].name, 0, 98);
      X.restore();
    });
    X.fillStyle = "#F27AB0"; rr(BACK.x, BACK.y, BACK.w, BACK.h, 22); X.fill(); X.strokeStyle = "#fff"; X.lineWidth = 3; X.stroke(); X.fillStyle = "#fff"; X.font = "700 24px Fredoka,sans-serif"; X.fillText("← Geri", BACK.x + BACK.w / 2, BACK.y + 29);
  }
  function drawDone() {
    const t = done.t, a = Math.min(1, t / .4);
    X.fillStyle = "rgba(60,20,50," + (.45 * a) + ")"; X.fillRect(0, 0, W, H);
    // polaroid
    const px = 70 - (1 - a) * 300, py = 120;
    X.save(); X.translate(px + 150, py + 160); X.rotate(-.06);
    X.fillStyle = "rgba(0,0,0,.3)"; X.fillRect(-146, -150, 300, 330); X.fillStyle = "#fff"; X.fillRect(-150, -156, 300, 330);
    if (done.img && done.img.complete) X.drawImage(done.img, -136, -142, 272, 258);
    X.fillStyle = "#5A3A4A"; X.font = "700 24px Fredoka,sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(C.d.name, 0, 146);
    X.restore();
    // yıldızlar
    for (let k = 0; k < 3; k++) {
      const tt = t - .5 - k * .3; if (tt < 0) continue; if (!done["s" + k]) { done["s" + k] = 1; if (k < done.st) sfx.star(k); }
      const s = Math.min(1, tt * 4), sc = 1 + Math.max(0, 1 - tt * 3) * .5;
      X.save(); X.translate(560 + k * 110, 170 - (k === 1 ? 20 : 0)); X.scale(s * sc, s * sc);
      X.fillStyle = "rgba(0,0,0,.2)"; star(3, 5, 46); X.fillStyle = k < done.st ? "#F5CF34" : "#E4D6DE"; star(0, 0, 46); X.strokeStyle = k < done.st ? "#C8961A" : "#B8A8B0"; X.lineWidth = 4; X.stroke();
      X.restore();
    }
    C.d.req.forEach((r, j) => {
      const x = 560 + j * 110, y = 330; X.fillStyle = "#fff"; rr(x - 44, y - 44, 88, 88, 20); X.fill(); reqIcon(r, x, y, 1.1);
      const ok = done.res[j]; circ(x + 36, y - 36, 16, ok ? "#3DAE5A" : "#F28A2A"); X.fillStyle = "#fff"; X.font = "700 20px Fredoka,sans-serif"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(ok ? "✓" : "~", x + 36, y - 35);
    });
    if (t > .8) for (const b of DONEB) {
      X.fillStyle = "rgba(0,0,0,.2)"; rr(b.x, b.y + 6, b.w, b.h, 22); X.fill();
      X.fillStyle = b.k === "next" ? "#3DAE5A" : b.k === "again" ? "#F28A2A" : "#7A5AD8"; rr(b.x, b.y, b.w, b.h, 22); X.fill(); X.strokeStyle = "#fff"; X.lineWidth = 3; X.stroke();
      X.fillStyle = "#fff"; X.font = "700 40px Fredoka,sans-serif"; X.textAlign = "center"; X.textBaseline = "middle";
      X.fillText(b.k === "next" ? "▶" : b.k === "again" ? "↺" : "☰", b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
  }
  function render() {
    X = ctx;
    if (state === "menu") { drawMenu(); drawParts(); return; }
    if (state === "album") { drawAlbum(); return; }
    drawSalon(); if (C) { drawPieces(C); drawCustomer(C); }
    drawParts();
    if (state === "salon" && C.enter >= 1) { drawReqBubble(); drawCam(); }
    drawToolbar();
    drawBubbleText();
    drawCursor();
    if (state === "done") drawDone();
    if (flash > 0) { X.fillStyle = "rgba(255,255,255," + flash + ")"; X.fillRect(0, 0, W, H); }
    cv.style.cursor = state === "salon" && ptr.mouse && ptr.y < 444 && !inR(ptr.x, ptr.y, CAM) ? "none" : "default";
  }

  function fit() { const w = screenEl.clientWidth, h = screenEl.clientHeight; if (!w || !h) return; let sw = w, sh = w * H / W; if (sh > h) { sh = h; sw = h * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screenEl); fit();
  makePortraits();
  document.fonts && document.fonts.ready && document.fonts.ready.then(() => {});
  let last = performance.now();
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; update(dt); render(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  // ---------- test kancası ----------
  window.__mk = {
    get C() { return C; }, get state() { return state; }, get done() { return done; }, store: () => store, CUST, TOOLS, evalReq, startCust, finish, update, render, cutLine,
    setTool(i) { tool = i; }, setPaint(j) { paintC = j; }, setAcc(j) { accT = j; }, setFast(v) { fast = v; },
    // parmakla bir noktadan diğerine sürükle
    drag(x1, y1, x2, y2, sec) { ptr.down = true; ptr.x = ptr.px = x1; ptr.y = ptr.py = y1; const n = Math.max(2, Math.round(sec * 30)); for (let k = 1; k <= n; k++) { ptr.x = x1 + (x2 - x1) * k / n; ptr.y = y1 + (y2 - y1) * k / n; update(1 / 30); } ptr.down = false; setHiss(0); },
    place(x, y) { placeAcc(x, y); },
    step(sec) { for (let t = 0; t < sec; t += 1 / 30) update(1 / 30); }
  };
})();
