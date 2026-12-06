// Zirve İkilisi: çizimler (arazi, dağcılar, ip, gökyüzü). Oyun durumunu değiştirmez.
window.Ciz = (() => {
  "use strict";
  const { T, GW, HH } = Dag, TAU = Math.PI * 2, Q = 1.5;
  const PAL = [
    { sky: ["#6FC3F2", "#BFE9F5", "#F3F9DC"], far: ["#9CC4DC", "#7FB0C4"], mid: "#5E9A7A", near: "#3F7F5A", rock: "#8C6B50", lite: "#A78565", dark: "#5F4636", cap: "#69C148", cap2: "#4E9E36", txt: "#1E4A2A" },
    { sky: ["#F2895A", "#FFC27A", "#FFEBC0"], far: ["#E0A07C", "#CC7F60"], mid: "#B8603F", near: "#97472E", rock: "#B65A3B", lite: "#D57D55", dark: "#7C3524", cap: "#F0B066", cap2: "#D98E48", txt: "#5A2414" },
    { sky: ["#0E1B40", "#1E3A74", "#3A6CA8"], far: ["#1C3466", "#24427C"], mid: "#1A2F5C", near: "#142550", rock: "#4B689C", lite: "#6C8CC0", dark: "#2C416E", cap: "#E4F5FF", cap2: "#A9D0EE", txt: "#E4F5FF" },
    { sky: ["#2B2F5E", "#6E6AA6", "#F0B9A8"], far: ["#8480B4", "#6A6898"], mid: "#4C4C7A", near: "#383A62", rock: "#62678A", lite: "#858BAE", dark: "#3D4160", cap: "#F8FBFF", cap2: "#C6D0E8", txt: "#FFFFFF" }
  ];
  const PC = [{ c: "#E8483A", d: "#B02C22", l: "#FF8A74" }, { c: "#2F7DE0", d: "#1C559E", l: "#7DB4FF" }];
  const HATS = [["Kask", 0], ["Bere", 0], ["Güneş şapkası", 4], ["Tavşan kulak", 9], ["Geyik boynuzu", 15], ["Pilot", 21], ["Sihirbaz", 28], ["Altın taç", 36]];
  const ROPES = [["Sarı", 0, "#FFD24A"], ["Yeşil", 6, "#6EE07A"], ["Pembe", 12, "#FF8AC8"], ["Turuncu", 18, "#FF9A3C"], ["Buz", 25, "#A8F0FF"], ["Mor", 32, "#B890FF"], ["Gökkuşağı", 45, ""]];
  const rng = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  const circ = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const ell = (c, x, y, a, b, f, r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); c.fill(); };
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const poly = (c, a, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.closePath(); c.fill(); };
  const line = (c, a, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]); c.stroke(); };

  // ---------- arka plan ----------
  const bgs = {};
  function layer(z, k) { // k: 0 uzak dağ, 1 orta, 2 yakın orman
    const id = z + "_" + k; if (bgs[id]) return bgs[id]; const c = document.createElement("canvas"); c.width = 960; c.height = 520; const x = c.getContext("2d"), P = PAL[z], r = rng(77 + z * 31 + k * 7);
    if (z === 2) { // mağara: katman katman kaya ve kristaller
      const col = [P.far[1], P.mid, P.near][k]; x.fillStyle = col; x.beginPath(); x.moveTo(0, 520); for (let i = 0; i <= 24; i++) x.lineTo(i * 40, 240 + k * 70 + r() * 90 * (i % 2 ? 1 : -.6)); x.lineTo(960, 520); x.fill(); for (let i = 0; i < 9 - k * 2; i++) { const X = r() * 960, Y = 320 + k * 60 + r() * 60, h = 26 + r() * 50, cc = ["#6FE8FF", "#B48CFF", "#7CFFC8"][i % 3]; x.globalAlpha = .16; circ(x, X, Y - h / 2, h, cc); x.globalAlpha = .55 - k * .1; poly(x, [X - 8, Y, X - 5, Y - h * .8, X + 1, Y - h, X + 6, Y - h * .7, X + 9, Y], cc); poly(x, [X + 1, Y - h, X + 6, Y - h * .7, X + 9, Y, X + 2, Y], "#fff"); x.globalAlpha = 1; }
      return bgs[id] = c;
    }
    if (k < 2) {
      const n = k ? 5 : 4; for (let i = 0; i < n; i++) { const cx = (i + .5) * 960 / n + (r() - .5) * 90, h = (k ? 220 : 330) + r() * 110, w = 190 + r() * 90, b = 520, col = k ? P.far[1] : P.far[0]; if (z === 1) { poly(x, [cx - w * .8, b, cx - w * .55, b - h * .7, cx - w * .45, b - h * .72, cx - w * .38, b - h, cx + w * .36, b - h, cx + w * .46, b - h * .66, cx + w * .56, b - h * .64, cx + w * .8, b], col); x.globalAlpha = .25; for (let q = 1; q < 5; q++) x.fillStyle = q % 2 ? "#fff" : P.dark, x.fillRect(cx - w * .36, b - h * (1 - q * .13), w * .7, 7); x.globalAlpha = 1; }
        else { poly(x, [cx - w, b, cx - w * .4, b - h * .62, cx, b - h, cx + w * .34, b - h * .6, cx + w, b], col); x.globalAlpha = .28; poly(x, [cx, b - h, cx + w * .34, b - h * .6, cx + w, b, cx + w * .2, b], "#1A2A4A"); x.globalAlpha = .92; poly(x, [cx, b - h, cx - w * .2, b - h * .81, cx - w * .1, b - h * .84, cx - w * .03, b - h * .76, cx + w * .07, b - h * .84, cx + w * .17, b - h * .8], "#fff"); x.globalAlpha = 1; } }
      const g = x.createLinearGradient(0, 260, 0, 520); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, z === 3 ? "rgba(240,200,200,.55)" : "rgba(255,255,255,.55)"); x.globalCompositeOperation = "source-atop"; x.fillStyle = g; x.fillRect(0, 0, 960, 520);
    } else {
      x.fillStyle = P.mid; x.beginPath(); x.moveTo(0, 520); for (let i = 0; i <= 12; i++) x.lineTo(i * 80, 390 + Math.sin(i * 1.3 + z) * 26); x.lineTo(960, 520); x.fill();
      for (let i = 0; i < 46; i++) { const X = r() * 960, Y = 410 + r() * 90, h = 40 + r() * 50; if (z === 1) { if (i % 3) continue; x.strokeStyle = P.near; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - h); x.moveTo(X, Y - h * .4); x.quadraticCurveTo(X + 17, Y - h * .4, X + 17, Y - h * .75); x.stroke(); } else for (let q = 0; q < 3; q++) poly(x, [X - h * (.34 - q * .07), Y - h * q * .26, X, Y - h * (.5 + q * .25), X + h * (.34 - q * .07), Y - h * q * .26], z === 3 && q === 2 ? "#E8EEFF" : q % 2 ? P.mid : P.near); }
    }
    return bgs[id] = c;
  }
  function sky(x, z, cy, H, t) {
    const P = PAL[z], g = x.createLinearGradient(0, 0, 0, 600); P.sky.forEach((c, i) => g.addColorStop(i / 2, c)); x.fillStyle = g; x.fillRect(0, 0, 960, 600); const k = H > 600 ? cy / (H - 600) : 1; // 1 altta, 0 zirvede
    if (z === 2) { for (let i = 0; i < 30; i++) { x.globalAlpha = .25 + .25 * Math.sin(t * 1.5 + i * 2); circ(x, (i * 173) % 960, (i * 97 + (1 - k) * 60) % 420, 1.6, "#BFEFFF"); } x.globalAlpha = 1; }
    else { const sx = z === 3 ? 760 : 730, sy = z === 1 ? 170 : 110; x.globalAlpha = .22; circ(x, sx, sy + (1 - k) * 70, 96, "#FFF6C8"); x.globalAlpha = .35; circ(x, sx, sy + (1 - k) * 70, 66, "#FFF6C8"); x.globalAlpha = 1; circ(x, sx, sy + (1 - k) * 70, 42, z === 3 ? "#FFE4D0" : "#FFF3B0"); }
    const cl = (X, Y, s, a) => { x.globalAlpha = a; ell(x, X, Y, 62 * s, 17 * s, "#fff"); ell(x, X - 20 * s, Y - 13 * s, 26 * s, 19 * s, "#fff"); ell(x, X + 18 * s, Y - 17 * s, 31 * s, 24 * s, "#fff"); x.globalAlpha = 1; };
    if (z !== 2) for (let i = 0; i < 4; i++) cl(((i * 290 + t * (5 + i * 2)) % 1200) - 120, 70 + i * 46 + (1 - k) * (50 + i * 24), .7 + i * .14, z === 3 ? .35 : .75);
    x.drawImage(layer(z, 0), 0, 80 + (1 - k) * 110); x.drawImage(layer(z, 1), 0, 80 + (1 - k) * 200); x.drawImage(layer(z, 2), 0, 80 + (1 - k) * 360);
    if (z !== 2 && k < .5) for (let i = 0; i < 5; i++) cl(((i * 240 + t * 9) % 1200) - 120, 590 - (.5 - k) * 130 + (i % 2) * 34, 1.7, .5);
  }

  // ---------- arazi (bir kez çizilir) ----------
  function terrain(L) {
    const c = document.createElement("canvas"); c.width = 960 * Q; c.height = L.H * T * Q; const x = c.getContext("2d"); x.scale(Q, Q); const z = L.d.z, P = PAL[z], r = rng(500 + L.i * 97), s = (a, b) => L.st(a, b), g = L.g; const ice = (a, b) => g[b] && g[b][a] === "~";
    const draw = new Path2D(); for (let y = 0; y < L.H; y++) for (let X = 0; X < GW; X++) if (s(X, y)) { const u = s(X, y - 1), d = s(X, y + 1), l = X === 0 || s(X - 1, y), rt = X === GW - 1 || s(X + 1, y), R = 11; draw.roundRect(X * T - (l ? .6 : 0), y * T - (u ? .6 : 0), T + (l ? .6 : 0) + (rt ? .6 : 0), T + (u ? .6 : 0) + (d ? .6 : 0), [!u && !l ? R : 0, !u && !rt ? R : 0, !d && !rt ? R : 0, !d && !l ? R : 0]); }
    x.fillStyle = P.rock; x.fill(draw); x.save(); x.clip(draw);
    for (let y = 0; y < L.H; y++) for (let X = 0; X < GW; X++) if (s(X, y)) { // taş dokusu
      const px = X * T, py = y * T; for (let i = 0; i < 2; i++) { const a = px + r() * T, b = py + r() * T, w = 9 + r() * 20, h = 7 + r() * 13; x.globalAlpha = .28; poly(x, [a - w / 2, b, a - w * .2, b - h / 2, a + w * .4, b - h * .4, a + w / 2, b + h * .2, a, b + h / 2], r() < .5 ? P.lite : P.dark); } x.globalAlpha = 1;
      if (!s(X, y + 1)) { x.globalAlpha = .5; x.fillStyle = P.dark; x.fillRect(px, py + T - 9, T, 9); } if (X && !s(X - 1, y)) { x.globalAlpha = .55; x.fillStyle = P.lite; x.fillRect(px, py, 5, T); } if (X < GW - 1 && !s(X + 1, y)) { x.globalAlpha = .4; x.fillStyle = P.dark; x.fillRect(px + T - 6, py, 6, T); }
      let deep = true; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!(X + a < 0 || X + a >= GW) && !s(X + a, y + b)) deep = false; if (deep) { x.globalAlpha = .22; x.fillStyle = P.dark; x.fillRect(px, py, T, T); } x.globalAlpha = 1;
      if (ice(X, y)) { const q = x.createLinearGradient(0, py, 0, py + T); q.addColorStop(0, "#D8F6FF"); q.addColorStop(1, "#7CC4EE"); x.fillStyle = q; x.fillRect(px, py, T, T); x.globalAlpha = .6; line(x, [px + 8, py + 30, px + 24, py + 9], "#fff", 4); line(x, [px + 22, py + 33, px + 33, py + 19], "#fff", 2.5); x.globalAlpha = 1; }
    }
    x.restore();
    for (let y = 1; y < L.H; y++) for (let X = 0; X < GW; X++) if (s(X, y) && !s(X, y - 1)) { // çimen / kar
      const px = X * T, py = y * T, l = s(X - 1, y) && !s(X - 1, y - 1) && X > 0, rt = X < GW - 1 && s(X + 1, y) && !s(X + 1, y - 1); if (ice(X, y)) { x.fillStyle = "rgba(255,255,255,.9)"; x.beginPath(); x.roundRect(px + (l ? 0 : 1), py - 1, T - (l ? 0 : 1) - (rt ? 0 : 1), 5, 3); x.fill(); continue; }
      const a = px - (l ? 0 : 3), b = px + T + (rt ? 0 : 3), snow = z > 1; x.fillStyle = P.cap2; x.beginPath(); x.moveTo(a, py + 3); for (let i = 0; i <= 5; i++) { const X1 = a + (b - a) * i / 5; x.lineTo(X1, py + (snow ? 10 : 9) + (i % 2 ? 6 : 0)); } x.lineTo(b, py + 3); x.fill(); x.fillStyle = P.cap; x.beginPath(); x.roundRect(a, py - (snow ? 6 : 4), b - a, snow ? 14 : 11, [l ? 0 : 7, rt ? 0 : 7, rt ? 0 : 5, l ? 0 : 5]); x.fill();
      const up = g[y - 1][X], q = r(); if (up !== "." || y - 1 <= 1) continue; const D = px + 8 + r() * 24; // süs
      if (z === 0) { if (q < .4) for (let i = 0; i < 4; i++) line(x, [D + i * 4 - 6, py - 2, D + i * 5 - 9, py - 10 - r() * 5], i % 2 ? P.cap2 : "#8ADB62", 2.4); else if (q < .52) { line(x, [D, py, D, py - 12], "#3F8A30", 2); for (let i = 0; i < 5; i++) circ(x, D + Math.cos(i * 1.26) * 3.6, py - 14 + Math.sin(i * 1.26) * 3.6, 2.6, ["#FFD24A", "#FF8AB0", "#fff"][X % 3]); circ(x, D, py - 14, 2, "#FF9A2A"); } else if (q < .58) ell(x, D, py - 5, 13, 9, "#5AA83E"); }
      else if (z === 1) { if (q < .16) { line(x, [D, py, D, py - 22], "#5E9A4A", 7); line(x, [D, py - 10, D + 9, py - 10, D + 9, py - 17], "#5E9A4A", 5); } else if (q < .3) ell(x, D, py - 4, 8, 5, "#C9774C"); }
      else if (q < .16) { for (let i = 0; i < 3; i++) poly(x, [D - 12 + i * 3, py - 4 - i * 9, D, py - 20 - i * 9, D + 12 - i * 3, py - 4 - i * 9], z === 2 ? "#7CE8FF" : i === 2 ? "#fff" : "#3F6A64"); } else if (q < .3) ell(x, D, py - 5, 11, 7, "#fff");
    }
    for (let y = 0; y < L.H; y++) for (let X = 0; X < GW; X++) { const ch = g[y][X], px = X * T, py = y * T, cx = px + 20;
      if (ch === "=") { const l = g[y][X - 1] === "=", q = g[y][X + 1] === "="; rr(x, px + (l ? 0 : 1), py + 1, T - (l ? 0 : 1) - (q ? 0 : 1), 11, 3, "#8A5A30"); rr(x, px + (l ? 0 : 1), py, T - (l ? 0 : 1) - (q ? 0 : 1), 7, 3, "#C48A4C"); x.globalAlpha = .4; line(x, [px + 6, py + 3.5, px + 30, py + 3.5], "#8A5A30", 1.3); x.globalAlpha = 1; circ(x, px + 8, py + 8, 1.8, "#4A2E16"); circ(x, px + 32, py + 8, 1.8, "#4A2E16"); }
      if (ch === "V") { const v = z === 2 ? ["#3E8FA8", "#6FE0E8", "#A8FFF4"] : z === 1 ? ["#6E7A34", "#9AAA48", "#C4D06A"] : ["#2F7A34", "#46A844", "#7ADB5E"]; x.globalAlpha = .3; rr(x, px + 1, py, 38, T, 6, v[0]); x.globalAlpha = 1; line(x, [cx - 9, py, cx - 5, py + 13, cx - 11, py + 27, cx - 9, py + 40], v[0], 4); line(x, [cx + 9, py, cx + 12, py + 14, cx + 6, py + 28, cx + 9, py + 40], v[0], 4); for (let i = 0; i < 6; i++) ell(x, px + 6 + r() * 28, py + 5 + i * 6, 6.5, 3.8, v[1 + i % 2], r() * 3); line(x, [px + 8, py + 12, px + 32, py + 12], "#E8C48A", 3.5); line(x, [px + 8, py + 32, px + 32, py + 32], "#E8C48A", 3.5); }
      if (ch === "^") for (let i = 0; i < 3; i++) { const a = px + 7 + i * 13, h = 19 + r() * 8; if (z === 2) poly(x, [a - 7, py + 41, a + 1, py + 41 - h, a + 7, py + 41], i % 2 ? "#FF7AA8" : "#FF9CC0"); else { x.strokeStyle = z === 1 ? "#7A3048" : "#6A2C5E"; x.lineWidth = 5; x.beginPath(); x.moveTo(a - 6, py + 41); x.quadraticCurveTo(a - 4, py + 34 - h, a + 8, py + 39); x.stroke(); for (let q = 0; q < 3; q++) poly(x, [a - 5 + q * 4, py + 34 - h * .35, a - 4 + q * 5, py + 26 - h * .6, a - 1 + q * 4, py + 33 - h * .35], "#E8588A"); } }
      if (ch === "o") { line(x, [cx, py - 2, cx, py + 8], "#4A4E5E", 6); x.strokeStyle = "#3A3E50"; x.lineWidth = 8; x.beginPath(); x.arc(cx, py + 20, 11, 0, TAU); x.stroke(); x.strokeStyle = "#FFC83A"; x.lineWidth = 5; x.stroke(); x.strokeStyle = "#FFF0B0"; x.lineWidth = 2; x.beginPath(); x.arc(cx, py + 20, 12, 3.4, 4.9); x.stroke(); if (s(X, y - 1) === false) { x.globalAlpha = .7; line(x, [cx, py, cx, py - 26], "#5A5E70", 3); circ(x, cx, py - 28, 5, P.dark); x.globalAlpha = 1; } }
    }
    return c;
  }

  // ---------- hareketli parçalar ----------
  function dyn(x, w, t, y0, y1, sq) {
    const L = w.L, z = L.d.z, P = PAL[z], a = Math.max(0, Math.floor(y0 / T) - 1), b = Math.min(L.H - 1, Math.ceil(y1 / T) + 1);
    for (let y = a; y <= b; y++) for (let X = 0; X < GW; X++) { const ch = L.g[y][X]; if (ch === "." || ch === "#") continue; const px = X * T, py = y * T, cx = px + 20;
      if (ch === "c") { const k = w.cr[y * GW + X]; if (k < 0) { x.globalAlpha = .18; rr(x, px + 2, py, 36, 9, 3, "#fff"); x.globalAlpha = 1; } else { const j = k !== undefined ? Math.sin(t * 60) * 2 : 0; rr(x, px + 1 + j, py + 1, 38, 11, 3, "#6E5A44"); rr(x, px + 1 + j, py, 38, 7, 3, "#A99070"); line(x, [cx - 8 + j, py, cx - 3 + j, py + 6, cx - 7 + j, py + 11], "#4A3A2A", 2); line(x, [cx + 9 + j, py + 1, cx + 5 + j, py + 8], "#4A3A2A", 2); } }
      else if (ch === "b") { const k = sq[px + "," + (py + 40)] || 0, h = 20 - k * 12; rr(x, cx - 6, py + 40 - h * .7, 12, h * .7, 3, "#F4E2C0"); x.fillStyle = "#E8483A"; x.beginPath(); x.ellipse(cx, py + 40 - h * .6, 19 + k * 4, h * .72, 0, Math.PI, TAU); x.fill(); for (const [q, e] of [[-9, .75], [0, 1.02], [9, .75]]) circ(x, cx + q, py + 40 - h * e, 3, "#fff"); }
      else if (ch === "p") { const on = w.open[L.sec[y]] && w.p.some(p => Math.abs(p.x - cx) < 22 && Math.abs(p.y + HH - py - 40) < 8); rr(x, px + 2, py + 35, 36, 6, 2, "#4A4E60"); rr(x, px + 5, py + (on ? 33 : 28), 30, on ? 4 : 8, 3, on ? "#6EF08A" : "#FFC83A"); }
      else if (ch === "G") { const o = w.open[L.sec[y]]; x.globalAlpha = o ? .16 : 1; rr(x, px + 8, py, 24, T, 0, "#5A4632"); rr(x, px + 12, py, 6, T, 0, "#8E7050"); rr(x, px + 23, py, 5, T, 0, "#8E7050"); rr(x, px + 5, py + 14, 30, 8, 2, "#FFC83A"); x.globalAlpha = 1; }
      else if (ch === "u") { x.globalAlpha = .1; x.fillStyle = "#fff"; x.fillRect(px, py, T, T); x.globalAlpha = .55; const q = (t * 1.6 + X * .37 + y * .11) % 1; line(x, [cx + Math.sin(X * 3 + y) * 10, py + 34 - q * 40, cx + Math.sin(X * 3 + y) * 10, py + 20 - q * 40], "#fff", 2.5); x.globalAlpha = 1; }
    }
    L.ic.forEach(([X, Y], k) => { const s = w.ic[k]; if (Y < y0 - 60 || Y > y1 + 300 || s[0] === 3) { if (s[0] === 3 && s[1] < .6) { x.globalAlpha = 1 - s[1] / .6; ici(x, X, Y, z, .6); x.globalAlpha = 1; } return; } ici(x, X + (s[0] === 1 ? Math.sin(t * 70) * 2.5 : 0), Y + (s[0] === 2 ? s[2] : 0), z, 1); });
    L.fl.forEach((f, k) => { if (f[1] < y0 - 30 || f[1] > y1 + 30) return; if (w.fl[k]) return; const Y = f[1] + Math.sin(t * 2.4 + k) * 4; x.globalAlpha = (w.old || 0) >> k & 1 ? .5 : 1; flower(x, f[0], Y, 1, t); x.globalAlpha = 1; });
  }
  function ici(x, X, Y, z, s) { if (z === 1 || z === 0) { circ(x, X, Y - 6, 14 * s, "#8A4630"); circ(x, X - 3, Y - 9, 9 * s, "#C0704C"); } else { poly(x, [X - 11 * s, Y - 21, X + 11 * s, Y - 21, X + 2, Y + 16 * s, X - 1, Y + 16 * s], "#8CD4F8"); poly(x, [X - 7 * s, Y - 21, X, Y - 21, X - 1, Y + 8 * s], "#E8FAFF"); } }
  function flower(x, X, Y, s, t) { x.save(); x.translate(X, Y); x.scale(s, s); x.globalAlpha *= .3; circ(x, 0, 0, 21 + Math.sin(t * 3) * 2, "#FFF8C0"); x.globalAlpha /= .3; x.rotate(Math.sin(t * 1.4) * .15); for (let i = 0; i < 6; i++) ell(x, Math.cos(i * TAU / 6) * 8, Math.sin(i * TAU / 6) * 8, 8, 4.6, i % 2 ? "#FFFFFF" : "#E6EEFF", i * TAU / 6); circ(x, 0, 0, 5.2, "#FFC83A"); circ(x, -1.5, -1.5, 2, "#FFF0A0"); x.restore(); }
  function camp(x, X, Y, on, t, side) {
    const d = side ? -1 : 1; x.save(); x.translate(X, Y); x.scale(d, 1); poly(x, [-34, 0, -6, -38, 22, 0], on ? "#FF9A3C" : "#9AA0B0"); poly(x, [-6, -38, 22, 0, 30, -5, 4, -38], on ? "#D8701E" : "#747A8C"); poly(x, [-16, 0, -6, -24, 5, 0], on ? "#5A2A10" : "#4A4E5E"); if (on) { x.globalAlpha = .7; poly(x, [-13, 0, -6, -17, 2, 0], "#FFE48A"); x.globalAlpha = 1; } line(x, [40, 0, 40, -54], "#E8E0D0", 3.5); const f = Math.sin(t * 5) * 3, h = on ? -54 : -26; poly(x, [40, h, 62, h + 6 + f, 40, h + 15], on ? "#4AD86A" : "#B0B4C0"); x.restore();
  }
  function lantern(x, X, Y, lit, t) {
    if (lit > 0) { for (let i = 3; i > 0; i--) { x.globalAlpha = .13 * lit; circ(x, X, Y - 92, (46 + i * 38) * lit + Math.sin(t * 5) * 4, "#FFE88A"); } x.globalAlpha = 1; }
    poly(x, [X - 34, Y, X - 24, Y - 14, X + 24, Y - 14, X + 34, Y], "#6E7288"); rr(x, X - 9, Y - 62, 18, 50, 2, "#8A8EA4"); rr(x, X - 9, Y - 62, 6, 50, 2, "#A8ACC0"); rr(x, X - 25, Y - 70, 50, 10, 3, "#6E7288"); rr(x, X - 19, Y - 112, 38, 43, 4, lit > 0 ? "#FFD75A" : "#3A3E54"); if (lit > 0) { const f = Math.sin(t * 13) * 2; poly(x, [X - 9, Y - 74, X - 10, Y - 88, X + f, Y - 107, X + 10, Y - 87, X + 9, Y - 74], "#FF7A2A"); poly(x, [X - 5, Y - 74, X - 5, Y - 84, X + f * .6, Y - 96, X + 5, Y - 84, X + 5, Y - 74], "#FFF6C0"); } x.strokeStyle = "#565A70"; x.lineWidth = 4; x.strokeRect(X - 19, Y - 112, 38, 43); line(x, [X, Y - 112, X, Y - 69], "#565A70", 2.5); poly(x, [X - 32, Y - 110, X, Y - 136, X + 32, Y - 110], "#7E5A4A"); circ(x, X, Y - 137, 5, "#FFC83A");
  }
  function goat(x, X, Y, s, t, d, col) {
    x.save(); x.translate(X, Y - Math.abs(Math.sin(t * 4)) * 5 * s); x.scale(s * (d || 1), s); const c = col || "#F8F4EA", k = "#C8BEA8"; for (const q of [-11, -5, 7, 12]) line(x, [q, -12, q, 0], k, 4); for (const q of [-11, -5, 7, 12]) line(x, [q, -2, q, 0], "#4A4038", 4.5); ell(x, 0, -19, 18, 11, c); for (let i = 0; i < 5; i++) circ(x, -13 + i * 6.5, -14, 5, c); ell(x, -18, -24, 4, 6, c, -.6); ell(x, 17, -31, 8.5, 9, c); ell(x, 23, -28, 6, 4.5, "#EBDCC8"); line(x, [13, -39, 8, -46, 3, -46], "#9A8058", 3.6); line(x, [18, -40, 15, -48, 10, -49], "#9A8058", 3.6); ell(x, 9, -33, 6.5, 2.8, k, .5); circ(x, 18, -33, 1.9, "#2A2420"); line(x, [23, -23, 22, -17], c, 3); circ(x, 11, -20, 3.2, "#FFC83A"); line(x, [8, -24, 13, -21], "#E8483A", 2.4); x.restore();
  }
  function hat(x, h, C) { // başın üstü, merkez (0,-11), yarıçap 10
    if (h === 0) { x.fillStyle = C.c; x.beginPath(); x.arc(0, -13, 11.5, Math.PI, TAU); x.fill(); rr(x, -13, -14.5, 27, 4, 2, C.d); rr(x, 3, -22, 7, 6, 2, "#FFF6C0"); line(x, [-4, -24, -4, -15], C.l, 2); }
    else if (h === 1) { x.fillStyle = C.c; x.beginPath(); x.arc(0, -13, 11, Math.PI, TAU); x.fill(); rr(x, -12.5, -16, 25, 6, 3, "#fff"); circ(x, 0, -25, 4.5, "#fff"); }
    else if (h === 2) { ell(x, 0, -15, 18, 4, "#E8C070"); x.fillStyle = "#F4D48C"; x.beginPath(); x.ellipse(0, -16, 10, 10, 0, Math.PI, TAU); x.fill(); rr(x, -10, -18.5, 20, 3.5, 1, C.c); }
    else if (h === 3) { for (const d of [-1, 1]) { ell(x, d * 5, -30, 4, 11, "#F8F0F4", d * .2); ell(x, d * 5, -29, 2, 8, "#FF9ABC", d * .2); } x.fillStyle = "#F8F0F4"; x.beginPath(); x.arc(0, -13, 11, Math.PI, TAU); x.fill(); }
    else if (h === 4) { x.fillStyle = "#8A5A34"; x.beginPath(); x.arc(0, -13, 11, Math.PI, TAU); x.fill(); for (const d of [-1, 1]) { line(x, [d * 6, -21, d * 12, -32, d * 11, -38], "#D8A868", 3.4); line(x, [d * 11, -30, d * 18, -33], "#D8A868", 3); } }
    else if (h === 5) { x.fillStyle = "#7A4A28"; x.beginPath(); x.arc(0, -12, 11.7, Math.PI, TAU); x.fill(); rr(x, -12, -13, 5, 11, 3, "#7A4A28"); rr(x, -11, -20, 23, 6, 3, "#3A2414"); circ(x, 7, -17, 5, "#FFC83A"); circ(x, 7, -17, 3.3, "#8AE0FF"); circ(x, -3, -17, 5, "#FFC83A"); circ(x, -3, -17, 3.3, "#8AE0FF"); }
    else if (h === 6) { poly(x, [-11, -15, -4, -40, 12, -15], "#5A3AB0"); ell(x, 0, -15, 17, 3.6, "#6E4AD0"); circ(x, -1, -24, 2.2, "#FFE45A"); circ(x, 4, -19, 1.6, "#FFE45A"); circ(x, -4, -40, 3, "#FFE45A"); }
    else { poly(x, [-11, -14, -12, -27, -5, -20, 0, -30, 5, -20, 12, -27, 11, -14], "#FFC83A"); circ(x, 0, -18, 2.3, "#E8483A"); circ(x, -7, -17, 1.6, "#4AC8FF"); circ(x, 7, -17, 1.6, "#4AC8FF"); }
  }
  function climber(x, p, i, h, t, rope, o) { // rope: ipin gittiği nokta
    const C = PC[i], f = p.f || 1; x.save(); x.translate(p.x, p.y + HH); if (p.inv > 0 && !p.man && Math.floor(t * 12) % 2) x.globalAlpha = .55;
    const st = p.man ? (p.man.b ? "bal" : "man") : p.st, hang = st === "air" && p.hang, w = p.walk ? Math.sin(t * 15 + i) : 0, skin = "#F8CDA4"; let tilt = 0, ax = [0, 0], ay = [0, 0], lx = [-4, 4], ly = [0, 0], by = 0;
    const rd = rope ? Math.atan2(rope[1] - p.y, (rope[0] - p.x) * f) : -1.57;
    if (st === "gnd") { if (p.pull) { tilt = -.28; ax = [13, 15]; ay = [-17 + Math.sin(t * 14) * 3, -14 - Math.sin(t * 14) * 3]; lx = [-8, 7]; } else { lx = [-4 + w * 8, 4 - w * 8]; ly = [-Math.max(0, w) * 4, -Math.max(0, -w) * 4]; ax = [-10 - w * 4, 10 - w * 4]; ay = [-12, -12]; by = p.walk ? -Math.abs(w) * 2 : Math.sin(t * 2.6 + i) * .7; } }
    else if (st === "vine") { const q = p.walk ? Math.sin(t * 12 + i) * 6 : 0; ax = [-10, 10]; ay = [-31 + q, -31 - q]; lx = [-7, 7]; ly = [-3 - q * .6, -3 + q * .6]; }
    else if (st === "hook") { ax = [0, -11]; ay = [-44, -14]; lx = [-5 + Math.sin(t * 3) * 2, 5 + Math.sin(t * 3) * 2]; if (p.pull) { ax = [0, 12]; ay = [-44, -10]; } }
    else if (st === "man") { ax = [11, 13]; ay = [-30, -27]; lx = [-8, 6]; ly = [2, -8]; tilt = .22; }
    else if (st === "bal") { ax = [-4, 4]; ay = [-40, -40]; lx = [-5, 5]; ly = [Math.sin(t * 6) * 3, -Math.sin(t * 6) * 3]; line(x, [0, -40, 0, -66], "#fff", 1.6); ell(x, 0, -88, 20, 24, "#FF6A8A"); ell(x, -7, -96, 5, 8, "#FFC0D0", .4); poly(x, [-4, -63, 4, -63, 0, -68], "#E0486A"); }
    else if (hang) { tilt = Math.max(-.5, Math.min(.5, (rope ? (rope[0] - p.x) / 220 : 0) * f)); ax = [Math.cos(rd) * 17, Math.cos(rd) * 11]; ay = [-17 + Math.sin(rd) * 20, -17 + Math.sin(rd) * 14]; const q = p.vx * f / 60; lx = [-4 - q, 4 - q]; ly = [1, -1]; }
    else { const up = p.vy < 0; ax = up ? [-9, 12] : [-14, 14]; ay = up ? [-14, -32] : [-29, -29]; lx = up ? [-7, 6] : [-8, 8]; ly = up ? [1, -8] : [-2, -2]; if (p.stun > 0) tilt = t * 9; }
    x.scale(f, 1); x.translate(0, -15); x.rotate(tilt); x.translate(0, 15 + by);
    if (st === "gnd") { x.globalAlpha *= .25; ell(x, 0, 1 - by, 13, 3, "#000"); x.globalAlpha *= 4; }
    rr(x, -15, -24, 9, 15, 4, C.d); rr(x, -14, -21, 3, 8, 2, "#FFC83A"); // çanta
    for (const k of [0, 1]) { line(x, [k ? 4 : -4, -10, (lx[k] + (k ? 4 : -4)) / 2, -5 + ly[k] / 2, lx[k], -3 + ly[k]], "#3A4460", 6.5); rr(x, lx[k] - 4, -4 + ly[k], 10, 5, 2.5, "#6A3E22"); }
    line(x, [-6, -19, ax[0] * .6 - 3, (ay[0] - 19) / 2, ax[0], ay[0]], C.d, 5.5); circ(x, ax[0], ay[0], 3.5, skin);
    rr(x, -9, -24, 18, 17, 7, C.c); rr(x, -9, -13, 18, 4, 1, "#FFC83A"); line(x, [0, -23, 0, -14], C.l, 1.8);
    x.save(); x.translate(0, -19); circ(x, 0, -11, 10.5, skin); circ(x, 9.5, -10, 1.8, "#F0B088"); const bl = Math.sin(t * 1.3 + i * 2) > .985, sc = st === "air" && !hang && p.vy > 350; if (bl) { line(x, [1, -11, 4, -11], "#2A2030", 1.8); line(x, [7, -11, 9, -11], "#2A2030", 1.8); } else { circ(x, 2.6, -11, sc ? 3 : 2, "#2A2030"); circ(x, 7.6, -11, sc ? 2.7 : 1.8, "#2A2030"); circ(x, 3.2, -11.8, .8, "#fff"); circ(x, 8.1, -11.8, .7, "#fff"); } x.globalAlpha *= .6; circ(x, -.5, -7, 2.2, "#FF9A8A"); x.globalAlpha /= .6; if (sc) ell(x, 5, -5.5, 2, 2.8, "#7A2A2A"); else { x.strokeStyle = "#8A3A2A"; x.lineWidth = 1.5; x.beginPath(); x.arc(5, -7.5, 2.8, .3, 2.6); x.stroke(); } hat(x, h, C); x.restore();
    rr(x, -8, -22, 16, 5, 2.5, i ? "#FFD24A" : "#fff"); line(x, [-7, -19, -14 - Math.abs(p.vx) * .03, -18 + Math.sin(t * 9) * 2], i ? "#FFD24A" : "#fff", 4);
    line(x, [6, -19, ax[1] * .6 + 3, (ay[1] - 19) / 2, ax[1], ay[1]], C.c, 5.5); circ(x, ax[1], ay[1], 3.6, skin);
    if (p.stun > 0) for (let k = 0; k < 3; k++) circ(x, Math.cos(t * 8 + k * 2.1) * 14, -42 + Math.sin(t * 8 + k * 2.1) * 4, 2.4, "#FFE45A"); x.restore();
  }
  function rope(x, w, col, t, sag) {
    const [a, b] = w.p, n = [[a.x, a.y + 6], ...((w.path && w.path.pts) || []), [b.x, b.y + 6]], P = []; const m = n.length - 1;
    for (let i = 0; i < m; i++) { const [x0, y0] = n[i], [x1, y1] = n[i + 1], d = Math.hypot(x1 - x0, y1 - y0), k = Math.max(2, Math.ceil(d / 12)), s = m === 1 ? sag : sag * .2; for (let j = i ? 1 : 0; j <= k; j++) { const u = j / k; let X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * s; if (s > 2) { let q = 0; while (q++ < 4 && w.L.st(Math.floor(X / T), Math.floor((Y + 2) / T)) && Y > Math.min(y0, y1)) Y = Math.floor((Y + 2) / T) * T - 3; } P.push(X, Y); } }
    line(x, P, "rgba(40,24,10,.75)", 6.5); if (col) line(x, P, col, 3.8); else { x.lineWidth = 3.8; const k = P.length / 2; for (let i = 0; i < k - 1; i++) line(x, [P[i * 2], P[i * 2 + 1], P[i * 2 + 2], P[i * 2 + 3]], `hsl(${(i * 24 + t * 90) % 360} 95% 65%)`, 3.8); } x.setLineDash([3, 7]); line(x, P, "rgba(255,255,255,.55)", 1.6); x.setLineDash([]);
  }
  return { PAL, PC, HATS, ROPES, Q, sky, terrain, dyn, camp, lantern, goat, climber, rope, flower, hat, circ, ell, rr, poly, line, layer };
})();
