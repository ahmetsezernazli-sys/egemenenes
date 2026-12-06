// Maç motoru: 22 oyuncu gerçekten koşar, pas verir, şut çeker. Takım 0 hep sağa hücum eder.
(() => {
  "use strict";
  const L = 105, WY = 68, DT = .05, FULL = 170; // saha metre, maç FULL saniyede 90 dakika
  const FORMS = {
    "4-4-2": [[.04, .5, 0], [.23, .13, 1], [.18, .38, 1], [.18, .62, 1], [.23, .87, 1], [.5, .12, 2], [.42, .38, 2], [.42, .62, 2], [.5, .88, 2], [.71, .37, 3], [.71, .63, 3]],
    "4-3-3": [[.04, .5, 0], [.23, .13, 1], [.18, .38, 1], [.18, .62, 1], [.23, .87, 1], [.42, .26, 2], [.38, .5, 2], [.42, .74, 2], [.68, .15, 3], [.73, .5, 3], [.68, .85, 3]],
    "4-2-3-1": [[.04, .5, 0], [.23, .13, 1], [.18, .38, 1], [.18, .62, 1], [.23, .87, 1], [.35, .36, 2], [.35, .64, 2], [.56, .15, 2], [.55, .5, 2], [.56, .85, 2], [.74, .5, 3]],
    "3-5-2": [[.04, .5, 0], [.18, .25, 1], [.16, .5, 1], [.18, .75, 1], [.44, .08, 2], [.38, .33, 2], [.46, .5, 2], [.38, .67, 2], [.44, .92, 2], [.71, .37, 3], [.71, .63, 3]],
    "5-3-2": [[.04, .5, 0], [.25, .1, 1], [.17, .3, 1], [.15, .5, 1], [.17, .7, 1], [.25, .9, 1], [.42, .27, 2], [.4, .5, 2], [.42, .73, 2], [.69, .37, 3], [.69, .63, 3]]
  };
  const K = { gl: 1.5, len: .006, xd: 12.5, sp: 1.3, tk: .15, ic: .08, er: .062, prog: .7, mark: .65, shot: .76, sx: 4, drib: .44, acc: 6.5, att: .17, press: 1 }; // denge ayarları
  const R = Math.random, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, rf = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];

  // t: {name, form, style 0 kısa pas 1 kontra 2 pres 3 kanat, ment -1..1, boost, players:[11 oyuncu], bench:[]}
  function create(t0, t1, opt) {
    opt = opt || {};
    const m = { T: [t0, t1], P: [], ball: { x: L / 2, y: WY / 2, z: 0, vx: 0, vy: 0, vz: 0 }, own: null, t: 0, min: 0, half: 1, sc: [0, 0], ev: [], phase: "dead", wait: 1, over: false, last: 0, st: [0, 1].map(() => ({ sh: 0, on: 0, pos: 0, ps: 0, pok: 0, cor: 0, foul: 0, yc: 0, rc: 0 })), goals: [], subs: [0, 0], ord: [null, null], user: opt.user === undefined ? -1 : opt.user, inter: !!opt.inter, cup: !!opt.cup, pen: null, snaps: [], goalT: 0, shootout: null, notes: {} };
    for (let s = 0; s < 2; s++) { const T = m.T[s]; T.ment = T.ment || 0; FORMS[T.form].forEach((f, i) => m.P.push(mk(m, s, i, f, T.players[i]))); }
    m.next = () => kickoff(m, 0); place(m, 0);
    ev(m, "start", -1, "Hakem düdüğü çaldı, maç başladı!");
    return m;
  }
  const mk = (m, s, i, f, p) => ({ s, i, hu: f[0], hv: f[1], pos: f[2], p, x: X(s, f[0]), y: Y(s, f[1]), vx: 0, vy: 0, px: 0, py: 0, fx: s ? -1 : 1, fy: 0, r: 6, g: 0, as: 0, yc: 0, off: false, cd: 0, think: 0, tack: 0, mode: "", run: R() * 9, cel: 0, kick: 0, dist: 0 });
  const X = (s, u) => s ? (1 - u) * L : u * L, Y = (s, v) => s ? (1 - v) * WY : v * WY, U = (s, x) => s ? 1 - x / L : x / L, V = (s, y) => s ? 1 - y / WY : y / WY, GX = s => s ? 0 : L; // s takımının hücum ettiği kale
  function at(m, q, k) { const p = q.p, o = m.ord[q.s]; let v = p[k] + m.T[q.s].boost; if (o && o.t > 0) v += k === "d" ? o.d : k === "s" || k === "ps" ? o.a : 2; if (q.pos === 0 && k === "k") v += 0; return v * (.74 + .26 * p.f / 100); }
  function ev(m, t, s, txt, q) { m.ev.push({ t, s, txt, q, min: Math.min(m.half === 1 ? 45 : 90, Math.ceil(m.min) || 1), n: m.ev.length }); }
  const live = (m, s) => m.P.filter(q => !q.off && (s === undefined || q.s === s));
  const gk = (m, s) => m.P.find(q => q.s === s && q.pos === 0 && !q.off) || live(m, s)[0];
  const nm = q => q.p.n.split(" ").slice(-1)[0];
  function place(m, s) { for (const q of live(m)) { q.x = X(q.s, Math.min(q.hu * .62 + .01, .47)); q.y = Y(q.s, q.hv); q.vx = q.vy = 0; q.px = q.x; q.py = q.y; q.cel = 0; } const a = live(m, s).sort((a, b) => b.hu - a.hu)[0]; a.x = L / 2 - (s ? -1 : 1); a.y = WY / 2; Object.assign(m.ball, { x: L / 2, y: WY / 2, z: 0, vx: 0, vy: 0, vz: 0 }); m.own = a; m.tgt = null; }
  function kickoff(m, s) { place(m, s); give(m, m.own); m.phase = "play"; }
  function give(m, q) { m.own = q; q.think = U(q.s, q.x) > .82 ? rf(.12, .35) : rf(.3, .75); q.cd = .7; q.mode = ""; m.ball.z = 0; m.ball.vx = m.ball.vy = m.ball.vz = 0; m.tgt = null; m.fly = null; m.last = q.s; m.tried = {}; }
  function dead(m, w, next) { m.phase = "dead"; m.wait = w; m.next = next; m.fly = null; m.tgt = null; }

  function xgAt(x, y, s) { const dx = GX(s) - x, dy = WY / 2 - y, d = hyp(dx, dy), ang = Math.abs(dx) / (d || 1); return .95 * Math.exp(-d / K.xd) * (.35 + .65 * ang); }
  const near = (m, s, x, y, ex) => { let b = null, d = 1e9; for (const q of m.P) if (q.s === s && !q.off && q !== ex) { const e = hyp(q.x - x, q.y - y); if (e < d) { d = e; b = q; } } return [b, d]; };
  function lane(m, s, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, l = hyp(dx, dy) || 1; let b = 9; for (const q of m.P) if (q.s !== s && !q.off) { const k = ((q.x - x0) * dx + (q.y - y0) * dy) / l; if (k < 1 || k > l + 1) continue; const p = Math.abs((q.x - x0) * dy - (q.y - y0) * dx) / l - k * .05; if (p < b) b = p; } return b; }

  function think(m, q) {
    const s = q.s, T = m.T[s], u = U(s, q.x), dg = hyp(GX(s) - q.x, WY / 2 - q.y), press = near(m, 1 - s, q.x, q.y)[1], ps = at(m, q, "ps"); let best = { k: "drib", v: K.drib + u * u * .34 + clamp(press / 7, 0, 1) * .5 + (at(m, q, "h") - 50) * .003 + (T.ment > 0 ? .03 : 0) };
    if (q.pos === 0) best.v = -.4;
    const xg = xgAt(q.x, q.y, s) * (press < 1.6 ? .7 : 1); if (dg < 29 && q.pos) { const v = K.shot + xg * K.sx + (dg < 14 ? .25 : 0) + (at(m, q, "s") - 55) * .003 + rf(-.14, .14); if (v > best.v) best = { k: "shot", v, xg }; }
    for (const o of m.P) {
      if (o.s !== s || o === q || o.off) continue; if (o.pos === 0 && (u > .3 || press > 5)) continue;
      const ox = o.x + o.vx * .45, oy = o.y + o.vy * .45, d = hyp(ox - q.x, oy - q.y); if (d < 5 || d > 48) continue;
      const uo = U(s, ox), op = near(m, 1 - s, ox, oy)[1], loft = d > 25, sf = loft ? clamp((op - 1.5) / 6, 0, 1) * .75 : clamp((lane(m, s, q.x, q.y, ox, oy) - .7) / 2.8, 0, 1) * clamp(op / 3, .3, 1);
      let v = sf * (.4 + uo * uo * .5 + xgAt(ox, oy, s) * 1.9 + (uo - u) * K.prog) - d * K.len - (1 - sf) * .45 - (o.pos === 0 ? .25 : 0) + rf(-.16, .16) * (1.35 - ps / 130);
      if (T.style === 0) v += d < 18 ? .07 : -.06; else if (T.style === 1) v += uo > u + .1 ? .09 : -.03; else if (T.style === 3) v += Math.abs(oy - WY / 2) > 19 && u < .8 ? .1 : u > .75 && Math.abs(q.y - WY / 2) > 16 && Math.abs(oy - WY / 2) < 12 ? .15 : 0;
      if (v > best.v) best = { k: "pass", v, o, x: ox, y: oy, loft };
      if (o.hu > .4 && u > .25) { // ara pası
        const tx = clamp(ox + (s ? -1 : 1) * 9, 3, L - 3), ty = oy + (WY / 2 - oy) * .12, e = near(m, 1 - s, tx, ty)[1], d2 = hyp(tx - q.x, ty - q.y); if (d2 < 40 && e > 4) { const s2 = clamp((e - 4.5) / 6, 0, 1) * clamp((lane(m, s, q.x, q.y, tx, ty) - .7) / 2.4, d2 > 24 ? .4 : 0, 1), ut = U(s, tx); const w = s2 * (.42 + ut * ut * .55 + xgAt(tx, ty, s) * 1.6) - (1 - s2) * .42 + (T.style === 1 ? .1 : 0) + rf(-.14, .14); if (w > best.v) best = { k: "pass", v: w, o, x: tx, y: ty, loft: d2 > 24, thr: 1 }; }
      }
    }
    if (best.k === "shot") { const [o, e] = near(m, 1 - s, q.x, q.y); if (o && o.pos && e < 4 && U(s, q.x) > .843 && Math.abs(q.y - WY / 2) < 20 && R() < .05) foul(m, o, q); else shoot(m, q, best.xg); } else if (best.k === "pass") pass(m, q, best); else { q.mode = "drib"; q.think = rf(.3, .55); if (q.pos === 0) { const o = near(m, s, q.x, q.y, q)[0]; pass(m, q, { o, x: o.x, y: o.y }); } }
  }
  function pass(m, q, b) {
    const ps = at(m, q, "ps"), d = hyp(b.x - q.x, b.y - q.y), er = (1.18 - ps / 100) * d * K.er * (b.loft ? 1.5 : 1), tx = clamp(b.x + (R() + R() - 1) * er * 1.6, .5, L - .5), ty = clamp(b.y, 2.5, WY - 2.5) + (R() + R() - 1) * er * 1.6, dd = hyp(tx - q.x, ty - q.y) || 1, B = m.ball;
    q.kick = .25; q.fx = (tx - q.x) / dd; q.fy = (ty - q.y) / dd; B.x = q.x + q.fx * .9; B.y = q.y + q.fy * .9; B.z = 0; const v = b.loft ? 23 : Math.sqrt(80 + 12 * dd); B.vx = q.fx * v; B.vy = q.fy * v; B.vz = b.loft ? dd / v * 4.9 : 0;
    m.own = null; m.from = q; m.tgt = { q: b.o, x: tx, y: ty }; m.tried = {}; m.last = q.s; m.st[q.s].ps++; m.free = 0; q.cd = .5; q.r += .004; if (m.assist && m.assist.s !== q.s) m.assist = null;
  }
  function shoot(m, q, xg, head) {
    const s = q.s, g = gk(m, 1 - s), st = m.st[s]; st.sh++; const pg = clamp(xg * K.gl * (1 + ((head ? (at(m, q, "g") + at(m, q, "s")) / 2 : at(m, q, "s")) - at(m, g, "k")) / 52), .012, .82), r = R(); let res = r < pg ? "goal" : R() < .44 ? "save" : R() < .74 ? "off" : "block";
    const gy = WY / 2, sd = q.y > gy ? -1 : 1; let ty = gy + (R() < .62 ? sd : -sd) * rf(1.2, 3.2), tz = rf(.2, 1.9); if (res === "off") { if (R() < .45) tz = rf(3, 5); else ty = gy + (R() < .5 ? 1 : -1) * rf(4.2, 8); } if (res === "goal" || res === "save") st.on++;
    const tx = GX(s), d = hyp(tx - q.x, ty - q.y), v = head ? 17 : rf(24, 30), T = d / v; q.kick = .35; q.fx = (tx - q.x) / d; q.fy = (ty - q.y) / d; const B = m.ball; B.x = q.x + q.fx; B.y = q.y + q.fy; B.z = head ? 1.8 : .1; B.vx = q.fx * v; B.vy = q.fy * v; B.vz = (tz - B.z + 4.9 * T * T) / T;
    if (res === "block") { const b = near(m, 1 - s, q.x + q.fx * 4, q.y + q.fy * 4)[1]; if (b > 3.5) res = "off", ty += 6; }
    m.own = null; m.tgt = null; m.from = q; m.fly = { res, s, q, T: res === "block" ? Math.min(T, .18) : T, t: 0, ty, g, as: m.assist && m.assist.s === s && m.assist !== q ? m.assist : null, xg }; m.last = s; if (xg > .12) ev(m, "chance", s, pick([nm(q) + " vuruyor...", nm(q) + " kaleyle karşı karşıya!", "Tehlikeli! " + nm(q) + " şutunu çekti..."]), q);
  }
  function landShot(m) {
    const f = m.fly, s = f.s, q = f.q, B = m.ball; m.fly = null;
    if (f.res === "goal") { goal(m, q, f.as); return; }
    if (f.res === "save") { f.g.r += .28; q.r += .06; const hard = R() < .42; if (f.xg > .09) ev(m, "save", 1 - s, pick(["Kaleci " + nm(f.g) + " kurtardı!", nm(f.g) + " uçtu ve çıkardı!", "Harika kurtarış! " + nm(f.g)]), f.g); if (hard) corner(m, s); else { f.g.x += (clamp(B.x, 1, L - 1) - f.g.x) * .7; f.g.y += (B.y - f.g.y) * .8; give(m, f.g); f.g.think = 1.1; f.g.cd = 2; } return; }
    if (f.res === "off") { if (f.xg > .12) { q.r -= .12; ev(m, "miss", s, pick(["Top az farkla dışarı! " + nm(q), nm(q) + " kaçırdı!", "Auta gitti, yazık oldu."]), q); } const g = f.g; dead(m, 1.1, () => { g.x = X(1 - s, .05); g.y = WY / 2; give(m, g); g.cd = 2; m.phase = "play"; }); B.out = 1; return; }
    if (R() < .4) corner(m, s); else { const [b] = near(m, 1 - s, B.x, B.y); B.vx = rf(-7, 7); B.vy = rf(-7, 7); B.vz = 3; m.tried = {}; b.r += .08; m.last = 1 - s; m.free = 0; }
  }
  function goal(m, q, as) {
    const s = q.s; m.sc[s]++; q.g++; q.r += 1.1; if (as) { as.as++; as.r += .7; } for (const o of live(m, 1 - s)) o.r -= o.pos === 0 ? .25 : o.pos === 1 ? .14 : .05; for (const o of live(m, s)) o.r += .07;
    m.goals.push({ s, n: q.p.n, min: Math.max(1, Math.ceil(m.min)) }); ev(m, "goal", s, "GOOOL! " + q.p.n + " attı!" + (as ? " Asist: " + nm(as) : ""), q); m.gsnap = m.snaps.slice(-95); m.phase = "goal"; m.wait = 3.2; m.scorer = q; m.ball.vx *= .12; m.ball.vy *= .12; m.ball.vz = 0; q.cel = 3; m.assist = null; m.fly = null; m.next = () => { if (!checkTime(m)) kickoff(m, 1 - s); };
  }
  function corner(m, s) {
    m.st[s].cor++; const up = m.ball.y < WY / 2, cx = GX(s) + (s ? .5 : -.5), cy = up ? .5 : WY - .5; ev(m, "corner", s, m.T[s].name + " korner kullanıyor."); m.own = null; Object.assign(m.ball, { x: cx, y: cy, z: 0, vx: 0, vy: 0, vz: 0 });
    const A = live(m, s).filter(q => q.pos).sort((a, b) => at(m, b, "ps") - at(m, a, "ps")), tk = A[0], box = A.slice(1).sort((a, b) => b.p.g + b.hu * 30 - a.p.g - a.hu * 30).slice(0, 5); tk.ov = [cx + (s ? -.6 : .6) * -1, cy]; box.forEach((q, i) => q.ov = [X(s, .9 + (i % 3) * .028), WY / 2 - 9 + i * 4.4]); live(m, 1 - s).filter(q => q.pos).sort((a, b) => a.hu - b.hu).slice(0, 8).forEach((q, i) => q.ov = [X(s, .915 + (i % 3) * .025), WY / 2 - 10 + i * 2.8]);
    dead(m, 2.3, () => {
      for (const q of m.P) q.ov = null; m.phase = "play"; const a = pick(box) || tk, b = near(m, 1 - s, a.x, a.y)[0], T = .95; m.ball.vx = (a.x - m.ball.x) / T; m.ball.vy = (a.y - m.ball.y) / T; m.ball.vz = (1.9 + 4.9 * T * T) / T; tk.kick = .3; m.from = tk;
      m.cross = { t: T, a, b, tk, s };
    });
  }
  function landCross(m) { const c = m.cross; m.cross = null; const w = .44 + (at(m, c.a, "g") - at(m, c.b, "g")) / 130; if (R() < w) { m.assist = c.tk; shoot(m, c.a, .13, true); } else { c.b.r += .06; m.ball.vx = (c.s ? 1 : -1) * rf(9, 15); m.ball.vy = rf(-8, 8); m.ball.vz = 6; m.tried = {}; m.last = 1 - c.s; m.free = 0; m.tgt = null; } }
  function foul(m, d, o) {
    const s = o.s, dg = hyp(GX(s) - o.x, WY / 2 - o.y), box = U(s, o.x) > .843 && Math.abs(o.y - WY / 2) < 20; m.st[d.s].foul++; d.r -= .06; let card = R() < (box ? .4 : .2);
    if (card) { d.yc++; m.st[d.s].yc++; if (d.yc > 1) { d.off = true; d.r -= 1; m.st[d.s].rc++; ev(m, "red", d.s, "KIRMIZI KART! " + d.p.n + " oyundan atıldı!", d); } else ev(m, "yellow", d.s, "Sarı kart: " + d.p.n, d); } else ev(m, "foul", d.s, nm(d) + " faul yaptı.", d);
    if (box) { ev(m, "pen", s, "PENALTI! Hakem beyaz noktayı gösterdi!", o); penalty(m, s); return; }
    Object.assign(m.ball, { x: o.x, y: o.y, z: 0, vx: 0, vy: 0, vz: 0 }); m.own = null; const tk = dg < 28 ? live(m, s).filter(q => q.pos).sort((a, b) => at(m, b, "s") - at(m, a, "s"))[0] : o; tk.ov = [o.x - (s ? -1 : 1) * 1.2, o.y]; const fx = o.x, fy = o.y;
    dead(m, 1.5, () => { for (const q of m.P) q.ov = null; tk.x = fx; tk.y = fy; give(m, tk); tk.cd = 1.4; for (const q of live(m, 1 - s)) { const e = hyp(q.x - fx, q.y - fy); if (e < 7 && q.pos) { q.x = fx + (q.x - fx) / (e || 1) * 7; q.y = fy + (q.y - fy) / (e || 1) * 7; } } m.phase = "play"; if (dg < 28) { ev(m, "fk", s, nm(tk) + " serbest vuruşu kaleye gönderiyor...", tk); shoot(m, tk, Math.max(.055, xgAt(fx, fy, s) * .75)); } });
  }
  // ---- penaltı: bölge 0-2 sol/orta/sağ alt, 3-5 üst. kaleci 0-2 sütun
  function penalty(m, s, so) { const tk = so || live(m, s).filter(q => q.pos).sort((a, b) => at(m, b, "s") - at(m, a, "s"))[0]; m.pen = { s, tk, g: gk(m, 1 - s), t: 0, done: false, so: !!so }; m.phase = "pen"; m.own = null; Object.assign(m.ball, { x: X(s, .895), y: WY / 2, z: 0, vx: 0, vy: 0, vz: 0 }); for (const q of live(m)) { q.vx = q.vy = 0; if (q !== tk && q !== m.pen.g) { q.x = X(s, .78 - (q.s === s ? 0 : .06) - (q.i % 2) * .015); q.y = WY / 2 - 20 + q.i * 4 + (q.s === s ? 0 : 1.5); } } tk.x = X(s, .86); tk.y = WY / 2; m.pen.g.x = X(s, .995); m.pen.g.y = WY / 2; if (!(m.inter && m.user >= 0)) shootPen(m, null); }
  function shootPen(m, choice) {
    const P = m.pen; if (!P || P.done) return null; const mine = m.user === P.s, z = mine && choice !== null ? choice : Math.floor(R() * 6), c = !mine && choice !== null ? choice : Math.floor(R() * 3), col = z % 3, hi = z > 2, sk = (at(m, P.tk, "s") - at(m, P.g, "k")) / 220;
    const wide = R() < clamp((hi ? .13 : .04) - sk * .3, .01, .3), pg = wide ? 0 : c === col ? (hi ? .5 : .28) + sk : (hi ? .99 : .95); P.z = z; P.c = c; P.done = true; P.wide = wide; P.ok = R() < pg; P.t = 0; return P;
  }
  function endPen(m) {
    const P = m.pen; m.pen = null; const s = P.s, q = P.tk;
    if (P.so) { const S = m.shootout; S.k[s].push(P.ok ? 1 : 0); ev(m, P.ok ? "pgoal" : "pmiss", s, q.p.n + (P.ok ? " golü attı!" : " kaçırdı!"), q); nextSO(m); return; }
    m.st[s].sh++; if (P.ok) { m.st[s].on++; m.snaps = []; m.ball.x = GX(s); goal(m, q, null); m.gsnap = null; } else { q.r -= .6; P.g.r += P.wide ? .1 : .9; ev(m, "pmiss", s, P.wide ? q.p.n + " penaltıyı dışarı attı!" : "KURTARDI! " + P.g.p.n + " penaltıyı çıkardı!", P.wide ? q : P.g); give(m, P.g); P.g.think = 1; P.g.cd = 2; m.phase = "play"; }
  }
  function nextSO(m) {
    const S = m.shootout, [a, b] = S.k, n = a.length + b.length, sa = a.reduce((x, y) => x + y, 0), sb = b.reduce((x, y) => x + y, 0), ra = Math.max(0, 5 - a.length), rb = Math.max(0, 5 - b.length);
    if ((n < 10 && (sa > sb + rb || sb > sa + ra)) || (n >= 10 && a.length === b.length && sa !== sb)) { m.win = sa > sb ? 0 : 1; m.so = [sa, sb]; ev(m, "end", m.win, m.T[m.win].name + " penaltılarla turu geçti!"); m.over = true; m.phase = "over"; return; }
    const s = n % 2, k = S.k[s].length, o = live(m, s).filter(q => q.pos).sort((x, y) => at(m, y, "s") - at(m, x, "s")); penalty(m, s, o[k % o.length]);
  }
  function checkTime(m) {
    if (m.half === 1 && m.min >= 45) { m.min = 45; ev(m, "half", -1, "İlk yarı bitti: " + m.sc[0] + " - " + m.sc[1]); m.phase = "half"; m.own = null; for (const q of live(m)) q.p.f = Math.min(100, q.p.f + 4); m.next = () => { m.half = 2; m.t = FULL / 2; kickoff(m, 1); ev(m, "start", -1, "İkinci yarı başladı."); }; return true; }
    if (m.half === 2 && m.min >= 90) { m.min = 90; if (m.cup && m.sc[0] === m.sc[1]) { ev(m, "pens", -1, "Maç berabere! Penaltı atışlarına gidiliyor!"); m.shootout = { k: [[], []] }; nextSO(m); return true; } m.win = m.sc[0] > m.sc[1] ? 0 : m.sc[1] > m.sc[0] ? 1 : -1; ev(m, "end", -1, "Maç bitti: " + m.sc[0] + " - " + m.sc[1]); m.over = true; m.phase = "over"; return true; }
    return false;
  }
  function ai(m) { // bilgisayar takımının kararları
    const k = Math.floor(m.min / 5); if (m.aiK === k) return; m.aiK = k;
    for (let s = 0; s < 2; s++) { if (s === m.user) continue; const T = m.T[s], d = m.sc[s] - m.sc[1 - s]; if (m.min > 62) T.ment = d < 0 ? 1 : d > 0 && m.min > 75 ? -1 : T.ment0 || 0; if (m.min > 56 && m.subs[s] < 3 && T.bench.length) { const q = live(m, s).filter(q => q.pos).sort((a, b) => a.p.f - b.p.f)[0], o = T.bench.filter(b => b.p === q.p.p && !b.inj); if (q && q.p.f < 74 && o.length) sub(m, q, o.sort((a, b) => b.o - a.o)[0]); } }
  }
  function sub(m, q, p) { const T = m.T[q.s]; if (m.subs[q.s] >= 5 || q.off) return false; m.subs[q.s]++; T.bench = T.bench.filter(b => b !== p); T.used = T.used || []; T.used.push({ p: q.p, r: q.r, g: q.g, as: q.as, yc: q.yc }); ev(m, "sub", q.s, "Değişiklik: " + p.n + " girdi, " + q.p.n + " çıktı."); q.p = p; q.r = 6; q.g = 0; q.as = 0; q.yc = 0; return true; }
  function order(m, s, o) { m.ord[s] = { ...o, t: FULL / 9 }; ev(m, "order", s, o.txt); }

  function move(q, tx, ty, sp, dt) { const dx = tx - q.x, dy = ty - q.y, d = hyp(dx, dy), v = Math.min(sp, d * 2.6), k = 1 - Math.exp(-dt * K.acc); q.vx += ((d > .05 ? dx / d * v : 0) - q.vx) * k; q.vy += ((d > .05 ? dy / d * v : 0) - q.vy) * k; q.x += q.vx * dt; q.y += q.vy * dt; const w = hyp(q.vx, q.vy); q.dist += w * dt; if (w > .6) { q.fx += (q.vx / w - q.fx) * .25; q.fy += (q.vy / w - q.fy) * .25; } }
  function step(m) {
    const dt = DT, B = m.ball; if (m.over || m.phase === "half") return;
    for (const q of m.P) { q.px = q.x; q.py = q.y; q.cd -= dt; q.tack -= dt; q.kick -= dt; q.cel -= dt; } B.px = B.x; B.py = B.y; B.pz = B.z;
    if (m.phase === "pen") { const P = m.pen; if (P.done) { P.t += dt; if (P.t > (m.inter ? 2.4 : 0)) endPen(m); } return; }
    if (m.phase !== "goal") { m.t += dt; m.min = m.t / FULL * 90; }
    for (const o of m.ord) if (o && o.t > 0) o.t -= dt; ai(m);
    const A = live(m), ps = m.own ? m.own.s : m.last, att0 = ps; if (m.phase === "play") m.st[ps].pos += dt;
    if (m.phase === "goal") { m.wait -= dt; const q = m.scorer, cx = X(q.s, .97), cy = q.y < WY / 2 ? 5 : WY - 5; for (const o of A) { if (o.s === q.s && o.pos) move(o, cx + (o === q ? 0 : Math.cos(o.i) * 3.4), cy + (o === q ? 0 : Math.sin(o.i) * 3.4), 7.5, dt); else move(o, X(o.s, o.hu * .6), Y(o.s, o.hv), 2.2, dt); } if (m.wait <= 0) m.next(); return; }
    // top
    if (m.own) { const q = m.own; B.x = q.x + q.fx * .75; B.y = q.y + q.fy * .75; B.z = 0; } else if (m.phase === "play" || B.out) {
      B.x += B.vx * dt; B.y += B.vy * dt; B.z += B.vz * dt; B.vz -= 9.8 * dt; if (B.z < 0) { B.z = 0; if (!m.fly && B.vz < -3) { B.vx *= .42; B.vy *= .42; } B.vz = Math.abs(B.vz) > 2 ? -B.vz * .45 : 0; } if (B.z < .1 && !m.fly) { const v = hyp(B.vx, B.vy), k = v > 0 ? Math.max(0, v - 6 * dt) / v : 0; B.vx *= k; B.vy *= k; }
      if (m.fly) { m.fly.t += dt; if (m.fly.t >= m.fly.T) landShot(m); } else if (m.cross) { m.cross.t -= dt; if (m.cross.t <= 0) landCross(m); }
    }
    if (m.phase === "dead") { m.wait -= dt; }
    const line = [0, 1].map(s => { const a = A.filter(q => q.s !== s).map(q => U(s, q.x)).sort((x, y) => y - x); return Math.max(.5, a[1] || .5); });
    const bx = m.tgt && !m.own ? m.tgt.x : B.x + B.vx * .4, by = m.tgt && !m.own ? m.tgt.y : B.y + B.vy * .4;
    const ch = [0, 1].map(s => { const d = A.filter(q => q.s === s && q.pos && q !== m.own).map(q => [q, hyp(q.x - bx, q.y - by)]).sort((a, b) => a[1] - b[1]); const T = m.T[s]; let n = m.own ? (m.own.s === s ? 0 : T.style === 2 || U(s, B.x) < .32 ? 2 : 1) : 1; if (m.own && m.own.s !== s && m.own.pos === 0) n = 0; return d.slice(0, n).map(e => e[0]); });
    for (const q of A) {
      const s = q.s, T = m.T[s], vm = (5.5 + at(m, q, "h") * .034) * K.sp * (att0 === s ? 1.04 : 1), fit = q.p; fit.f = Math.max(25, fit.f - dt * (.13 + hyp(q.vx, q.vy) * .0155) * (T.style === 2 ? 1.18 : 1) * (1.32 - fit.g / 250) * (q.pos ? 1 : .3));
      if (q.ov && m.phase === "dead") { move(q, q.ov[0], q.ov[1], 9.5, dt); continue; }
      if (m.phase === "dead" && B.out) { move(q, X(s, q.hu * .8 + .06), Y(s, q.hv), 5, dt); continue; }
      if (q === m.own) {
        q.think -= dt; if (q.think <= 0) { think(m, q); if (m.own !== q) continue; }
        if (q.pos === 0) { move(q, X(s, .05), WY / 2, 3, dt); continue; }
        let dx = GX(s) - (s ? -5 : 5) - q.x, dy = (WY / 2 - q.y) * (U(s, q.x) > .7 ? 1 : .25), d = hyp(dx, dy) || 1; dx /= d; dy /= d; const [o, e] = near(m, 1 - s, q.x + dx * 2, q.y + dy * 2); if (o && e < 6) { const ax = q.x - o.x, ay = q.y - o.y, a = hyp(ax, ay) || 1, w = (6 - e) / 6 * .95; dx += ax / a * w; dy += ay / a * w + (ay >= 0 ? .25 : -.25) * w; } d = hyp(dx, dy) || 1; move(q, clamp(q.x + dx / d * 6, 1.5, L - 1.5), clamp(q.y + dy / d * 6, 1.5, WY - 1.5), vm * .86, dt); continue;
      }
      const att = ps === s, b = U(s, B.x), bv = V(s, B.y);
      if (q.pos === 0) { const sh = m.fly && m.fly.s !== s; move(q, X(s, clamp(.012 + b * .075, .015, .09)), sh ? clamp(m.fly.ty, WY / 2 - 3.6, WY / 2 + 3.6) : Y(s, .5 + (bv - .5) * .15), sh ? 8.5 : 5, dt); continue; }
      if (m.tgt && m.tgt.q === q && !m.own) { move(q, m.tgt.x, m.tgt.y, vm, dt); continue; }
      if (ch[s].includes(q)) { const o = m.own; if (o) { const k = .35; move(q, o.x + o.vx * k + (GX(1 - s) - o.x) * .012, o.y + o.vy * k, vm * (T.style === 2 ? 1.02 : .97), dt); } else move(q, bx, by, vm, dt); continue; }
      let u = q.hu * .56 + b * .44 + (att ? K.att : -.03) + T.ment * .035 + (!att && T.style === 2 ? .03 : 0) - (!att && T.style === 1 ? .035 : 0), v = q.hv + (bv - q.hv) * (att ? .13 : .34);
      if (att) { if (T.style === 3) v = .5 + (v - .5) * 1.12; u += Math.sin(m.t * .8 + q.run) * .028; v += Math.cos(m.t * .7 + q.run * 2) * .035; if (b > .6 && q.pos === 3) { u = Math.max(u, .88); v = .5 + (v - .5) * .72; } else if (b > .72 && q.pos === 2 && q.hu > .44) u = Math.max(u, .82); u = Math.min(u, Math.max(line[s] - .004, b)); }
      let tx = X(s, clamp(u, .06, .97)), ty = Y(s, clamp(v, .04, .96));
      if (!att) { let o = null, d = 11; for (const e of A) if (e.s !== s && e !== m.own && e.pos) { const w = hyp(e.x - tx, e.y - ty); if (w < d) { d = w; o = e; } } if (o) { const k = (q.pos === 1 ? .62 : .38) * K.mark, gx = GX(1 - s), gd = hyp(gx - o.x, WY / 2 - o.y) || 1; tx += (o.x + (gx - o.x) / gd * 1.7 - tx) * k; ty += (o.y + (WY / 2 - o.y) / gd * 1.7 - ty) * k; } }
      const d = hyp(tx - q.x, ty - q.y); move(q, tx, ty, d > 7 ? vm * .95 : vm * .62, dt);
    }
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy); if (d < 1 && d > 0) { const k = (1 - d) / d * .25; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
    m.snaps.push([B.x, B.y, B.z, ...m.P.flatMap(q => [q.x, q.y, q.kick > 0 ? 1 : 0])]); if (m.snaps.length > 130) m.snaps.splice(0, 30);
    if (m.phase === "dead") { if (m.wait <= 0) { B.out = 0; m.phase = "play"; m.next(); } return; }
    if (m.phase !== "play") return;
    // ikili mücadele
    if (m.own && m.own.pos) { const q = m.own; for (const o of ch[1 - q.s]) { if (q.cd > 0 || o.tack > 0 || m.own !== q) continue; if (hyp(o.x - q.x, o.y - q.y) < 1.7) { o.tack = .5; const w = clamp(K.tk + (at(m, o, "d") - (at(m, q, "h") * .45 + at(m, q, "ps") * .55)) / 125, .08, .72), r = R(); if (r < w) { o.r += .07; q.r -= .03; m.assist = null; give(m, o); o.cd = .9; } else if (r > 1 - (U(q.s, q.x) > .843 && Math.abs(q.y - WY / 2) < 20 ? .42 : .13)) foul(m, o, q); else q.cd = .35; } } }
    else if (!m.own && !m.fly && !m.cross) {
      m.free += dt; if (B.z < 2.1) for (const q of A.slice().sort((a, b) => hyp(a.x - B.x, a.y - B.y) - hyp(b.x - B.x, b.y - B.y))) { if (q === m.from && m.free < .6) continue; const tq = m.tgt && m.tgt.q === q, d = hyp(q.x - B.x, q.y - B.y), rr = tq ? 1.7 : q.pos ? 1.15 : 2; if (d > rr || m.tried[q.s * 11 + q.i]) continue; const v = hyp(B.vx, B.vy), same = m.from && q.s === m.from.s, p = v < 6 ? 1 : same ? .93 : clamp(K.ic + at(m, q, "d") / 210, .1, .75); m.tried[q.s * 11 + q.i] = 1; if (R() < p) { if (same) { m.st[q.s].pok++; m.from.r += .006; m.assist = m.from; } else { q.r += .03; m.assist = null; } give(m, q); if (q.pos === 0) { q.think = .8; q.cd = 1.6; } break; } }
      if (!m.own && (B.x < -.3 || B.x > L + .3 || B.y < -.3 || B.y > WY + .3)) { // dışarı
        const ls = m.from ? m.last : m.last; if (B.y < 0 || B.y > WY) { const s = 1 - ls, x = clamp(B.x, 2, L - 2), y = B.y < 0 ? .4 : WY - .4, q = near(m, s, x, y, gk(m, s))[0]; Object.assign(B, { x, y, z: 0, vx: 0, vy: 0, vz: 0 }); q.ov = [x, y]; dead(m, .9, () => { for (const o of m.P) o.ov = null; q.x = x; q.y = y; give(m, q); q.cd = 1.2; }); }
        else { const def = B.x < L / 2 ? 0 : 1; if (ls === def) corner(m, 1 - def); else { const g = gk(m, def); B.out = 1; dead(m, .9, () => { g.x = X(def, .05); g.y = WY / 2; give(m, g); g.cd = 2; }); } }
      }
      if (m.free > 6 && !m.own && m.phase === "play") give(m, near(m, m.last, B.x, B.y)[0]);
    }
    if (m.phase === "play" && !m.fly && !m.cross && !(m.own && U(m.own.s, m.own.x) > .8)) checkTime(m);
  }
  function runAll(m) { const i = m.inter; m.inter = false; let n = 0; if (m.phase === "pen" && !m.pen.done) shootPen(m, null); while (!m.over && n++ < 60000) { if (m.phase === "half") { m.phase = "play"; m.next(); } step(m); } m.inter = i; return m; }

  // ---------- çizim ----------
  let gr = null;
  function grass() { const c = document.createElement("canvas"), k = 12; c.width = (L + 16) * k; c.height = (WY + 20) * k; const g = c.getContext("2d"); g.scale(k, k); g.translate(8, 10); g.fillStyle = "#2C8A3E"; g.fillRect(-8, -10, L + 16, WY + 20); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? "#349A47" : "#2E9041"; g.fillRect(i * 7.5, -2, 7.5, WY + 4); } for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? "rgba(255,255,255,.035)" : "rgba(0,30,0,.05)"; g.fillRect(R() * (L + 16) - 8, R() * (WY + 4) - 2, .5, .12); }
    g.strokeStyle = "rgba(255,255,255,.88)"; g.lineWidth = .16; const r = (x, y, w, h) => g.strokeRect(x, y, w, h); r(0, 0, L, WY); r(0, WY / 2 - 20.15, 16.5, 40.3); r(L - 16.5, WY / 2 - 20.15, 16.5, 40.3); r(0, WY / 2 - 9.15, 5.5, 18.3); r(L - 5.5, WY / 2 - 9.15, 5.5, 18.3); g.beginPath(); g.moveTo(L / 2, 0); g.lineTo(L / 2, WY); g.stroke(); g.beginPath(); g.arc(L / 2, WY / 2, 9.15, 0, 7); g.stroke(); for (const [x, a, b] of [[11, -.925, .925], [L - 11, Math.PI - .925, Math.PI + .925]]) { g.beginPath(); g.arc(x, WY / 2, 9.15, a, b); g.stroke(); } g.fillStyle = "#fff"; for (const x of [11, L / 2, L - 11]) { g.beginPath(); g.arc(x, WY / 2, .28, 0, 7); g.fill(); } for (const x of [0, L]) for (const y of [0, WY]) { g.beginPath(); g.arc(x, y, 1, 0, 7); g.save(); g.clip(); g.beginPath(); g.arc(x, y, 1, x ? (y ? Math.PI : Math.PI / 2) : (y ? -Math.PI / 2 : 0), x ? (y ? Math.PI * 1.5 : Math.PI) : (y ? 0 : Math.PI / 2)); g.stroke(); g.restore(); }
    return c; }
  const cam = { x: L / 2, y: WY / 2, z: 1 };
  let crowd = null;
  function crowdTile(c) { const t = document.createElement("canvas"); t.width = 480; t.height = 110; const g = t.getContext("2d"); g.fillStyle = "#1A2436"; g.fillRect(0, 0, 480, 110); for (let r = 0; r < 6; r++) { g.fillStyle = r % 2 ? "#223049" : "#1E2A40"; g.fillRect(0, r * 18, 480, 18); for (let i = 0; i < 40; i++) { if (R() < .1) continue; const x = i * 12 + (r % 2) * 6 + 3, y = r * 18 + 6 + R() * 2; g.fillStyle = R() < .72 ? pick(c) : pick(["#E8E4DC", "#4A5A78", "#8A3A3A", "#3A6A8A"]); g.fillRect(x - 3.5, y + 3, 7.5, 8); g.fillStyle = pick(["#F2C9A0", "#D9A877", "#A8754A", "#F6D7B5"]); g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } } return t; }
  function draw(ctx, W, H, m, a, time, rp) { // a: ara kare 0..1, rp: tekrar karesi
    if (!gr) gr = grass(); if (!crowd || crowd.k !== m) { crowd = { k: m, c: crowdTile([m.T[0].kit.c1, m.T[0].kit.c1, m.T[0].kit.c2]) }; cam.x = L / 2; cam.y = WY / 2; }
    const lp = (p, q) => p + (q - p) * a, B = m.ball; let bx = lp(B.px === undefined ? B.x : B.px, B.x), by = lp(B.py === undefined ? B.y : B.py, B.y), bz = lp(B.pz || 0, B.z); if (rp) { bx = rp[0]; by = rp[1]; bz = rp[2]; }
    const zoom = rp ? 1.9 : m.phase === "pen" ? 1.7 : 1.28, k0 = Math.min(W / (L + 6), H / (WY + 12)), kk = Math.max(k0, W / 104); cam.z += (zoom - cam.z) * .06; const k = kk * cam.z * .9, vw = W / k, vh = H / k; const fx = m.phase === "goal" && !rp && m.scorer ? m.scorer.x : bx, fy = m.phase === "goal" && !rp && m.scorer ? m.scorer.y : by;
    const cx = vw > L + 12 ? L / 2 : Math.max(vw / 2 - 6, Math.min(L + 6 - vw / 2, fx)), cy = vh > WY + 18 ? WY / 2 : Math.max(vh / 2 - 9, Math.min(WY + 6 - vh / 2, fy)); cam.x += (cx - cam.x) * .07; cam.y += (cy - cam.y) * .07;
    ctx.save(); ctx.fillStyle = "#141C2B"; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2 - cam.x * k, H / 2 - cam.y * k); ctx.scale(k, k);
    ctx.drawImage(gr, -8, -10, L + 16, WY + 20); const jump = m.phase === "goal" ? Math.abs(Math.sin(time * 9)) * .5 : 0; for (let x = -40; x < L + 40; x += 32) { ctx.drawImage(crowd.c, x, -11.2 - jump, 32, 7.3); ctx.drawImage(crowd.c, x, WY + 4.6 + jump, 32, 7.3); }
    const ads = ["EGEMENENES.COM", "KÖSTEBEK KÖMÜR", "DERİN OLTA", "KART KULESİ"]; ctx.fillStyle = "#0E1728"; ctx.fillRect(-40, -3.9, L + 80, 1.9); ctx.font = "700 1.35px 'Barlow Condensed',sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "#FFD23F" : "#fff"; ctx.fillText(ads[i % 4], 6 + i * 14, -2.9); }
    for (const x of [0, L]) { const d = x ? 1 : -1; ctx.fillStyle = "rgba(240,246,255,.22)"; ctx.fillRect(x ? L : -2.2, WY / 2 - 3.66, 2.2, 7.32); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = .05; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const y = WY / 2 - 3.66 + i * .61; ctx.moveTo(x, y); ctx.lineTo(x + d * 2.2, y); } for (let i = 0; i < 5; i++) { ctx.moveTo(x + d * i * .55, WY / 2 - 3.66); ctx.lineTo(x + d * i * .55, WY / 2 + 3.66); } ctx.stroke(); ctx.strokeStyle = "#fff"; ctx.lineWidth = .26; ctx.beginPath(); ctx.moveTo(x, WY / 2 - 3.66); ctx.lineTo(x + d * 2.2, WY / 2 - 3.66); ctx.lineTo(x + d * 2.2, WY / 2 + 3.66); ctx.lineTo(x, WY / 2 + 3.66); ctx.stroke(); }
    const list = m.P.map((q, i) => ({ q, x: rp ? rp[3 + i * 3] : lp(q.px, q.x), y: rp ? rp[4 + i * 3] : lp(q.py, q.y), kick: rp ? rp[5 + i * 3] : q.kick > 0 })).filter(o => !o.q.off).sort((a, b) => a.y - b.y);
    if (m.own && !rp) { const o = list.find(o => o.q === m.own); ctx.strokeStyle = m.own.s === m.user ? "#FFD23F" : "rgba(255,255,255,.8)"; ctx.lineWidth = .16; ctx.beginPath(); ctx.ellipse(o.x, o.y + .1, 1.15, .62, 0, 0, 7); ctx.stroke(); }
    const ball = () => { if (m.phase === "pen" && m.pen.done) { const P = m.pen, t = Math.min(1, P.t / .42), d = P.s ? -1 : 1, gx = P.s ? 0 : L, ty = WY / 2 + (P.z % 3 - 1) * (P.wide ? 4.9 : 2.7), x0 = X(P.s, .895); let x = x0 + (gx + d * 1.3 - x0) * t, y = WY / 2 + (ty - WY / 2) * t; if (!P.ok && !P.wide && t >= 1) { const b = Math.min(1, (P.t - .42) * 2); x = gx - d * b * 7; y = ty + (P.z % 3 - 1 || 1) * b * 4; } bx = x; by = y; bz = (P.z > 2 ? 1.9 : .4) * t; } ctx.fillStyle = "rgba(0,0,0,.32)"; ctx.beginPath(); ctx.ellipse(bx + bz * .25, by + .12, .34, .2, 0, 0, 7); ctx.fill(); const y = by - bz * .9 - .25, r = .38 + bz * .025; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = "#222"; ctx.lineWidth = .07; ctx.stroke(); ctx.fillStyle = "#222"; const s = bx * 2.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(bx + Math.cos(s + i * 2.1) * r * .55, y + Math.sin(s + i * 2.1) * r * .55, r * .2, 0, 7); ctx.fill(); } };
    let bd = false; for (const o of list) { if (!bd && o.y > by) { ball(); bd = true; } man(ctx, m, o, time, rp); } if (!bd) ball();
    if (!rp && m.own) { const o = list.find(o => o.q === m.own); tag(ctx, o.x, o.y - 3.6, nm(m.own), m.T[m.own.s].kit); } if (m.phase === "goal" && !rp) { const o = list.find(o => o.q === m.scorer); if (o) tag(ctx, o.x, o.y - 4.4, nm(m.scorer), m.T[m.scorer.s].kit); }
    ctx.restore();
  }
  function tag(ctx, x, y, t, kit) { ctx.font = "600 1.25px Barlow,sans-serif"; const w = ctx.measureText(t).width + 1; ctx.fillStyle = "rgba(12,20,34,.82)"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - .9, w, 1.7, .4) : ctx.rect(x - w / 2, y - .9, w, 1.7); ctx.fill(); ctx.fillStyle = kit.c1; ctx.fillRect(x - w / 2 + .2, y + .6, w - .4, .18); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, x, y - .05); }
  function man(ctx, m, o, time, rp) {
    const q = o.q, kit = q.pos === 0 ? (q.s ? { c1: "#E8E23A", c2: "#222" } : { c1: "#F28A2A", c2: "#222" }) : m.T[q.s].kit, v = rp ? 4 : hyp(q.vx, q.vy), ph = q.dist * 1.9 + (rp ? time * 9 : 0), sw = Math.min(1, v / 5), cel = q.cel > 0 && !rp, hop = cel ? Math.abs(Math.sin(time * 9)) * .9 : 0, lk = q.p.lk || [0, 0, 0], dx = q.fx >= 0 ? 1 : -1; let x = o.x, y = o.y, rot = 0;
    if (m.phase === "pen" && m.pen.done && m.pen.g === q) { const t = Math.min(1, m.pen.t / .4); y += (m.pen.c - 1) * 2.4 * t; rot = (m.pen.c - 1) * 1.25 * t; } if (m.phase === "pen" && m.pen.done && m.pen.tk === q) x += (q.s ? -1 : 1) * Math.min(3, m.pen.t * 14); const dive = !rp && m.fly && m.fly.g === q && m.fly.t > m.fly.T * .45 ? Math.sign(m.fly.ty - y) * .9 : 0; if (dive) rot = dive;
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = "rgba(0,0,0,.26)"; ctx.beginPath(); ctx.ellipse(.15, .12, .85, .36, 0, 0, 7); ctx.fill(); ctx.translate(0, -hop); if (rot) ctx.rotate(rot); ctx.lineCap = "round";
    const sk = ["#F6D3B0", "#E8B98C", "#C68A5C", "#8A5A38"][lk[0] % 4], hr = ["#2A1C14", "#5A3A20", "#C89A4A", "#111", "#8A3A1E"][lk[1] % 5];
    for (const z of [-1, 1]) { const a = Math.sin(ph + (z > 0 ? Math.PI : 0)) * .55 * sw + (o.kick && z > 0 ? .9 : 0); ctx.strokeStyle = sk; ctx.lineWidth = .3; ctx.beginPath(); ctx.moveTo(z * .22, -.95); ctx.lineTo(z * .22 + a * dx * .5, -.45); ctx.stroke(); ctx.strokeStyle = kit.c1; ctx.lineWidth = .32; ctx.beginPath(); ctx.moveTo(z * .22 + a * dx * .5, -.5); ctx.lineTo(z * .22 + a * dx * .8, -.12); ctx.stroke(); ctx.strokeStyle = "#15151c"; ctx.lineWidth = .26; ctx.beginPath(); ctx.moveTo(z * .22 + a * dx * .8, -.08); ctx.lineTo(z * .22 + a * dx * .8 + dx * .2, -.08); ctx.stroke(); }
    ctx.fillStyle = kit.c2; ctx.fillRect(-.48, -1.28, .96, .48); for (const z of [-1, 1]) { ctx.strokeStyle = kit.c1; ctx.lineWidth = .34; const a = cel ? -1.2 : Math.sin(ph + (z > 0 ? 0 : Math.PI)) * .4 * sw; ctx.beginPath(); ctx.moveTo(z * .5, -2.05); ctx.lineTo(z * .78, cel ? -2.7 : -1.65); ctx.stroke(); ctx.strokeStyle = sk; ctx.lineWidth = .24; ctx.beginPath(); ctx.moveTo(z * .78, cel ? -2.7 : -1.65); ctx.lineTo(z * .72 + a * dx * .5, cel ? -3.2 : -1.2); ctx.stroke(); }
    ctx.fillStyle = kit.c1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-.6, -2.3, 1.2, 1.15, .25) : ctx.rect(-.6, -2.3, 1.2, 1.15); ctx.fill(); if (q.pos && kit.pat) { ctx.fillStyle = kit.c2; if (kit.pat === 1) { ctx.fillRect(-.34, -2.28, .2, 1.1); ctx.fillRect(.14, -2.28, .2, 1.1); } else if (kit.pat === 2) ctx.fillRect(0, -2.28, .58, 1.1); else if (kit.pat === 3) ctx.fillRect(-.6, -1.9, 1.2, .34); else { ctx.beginPath(); ctx.moveTo(-.6, -2.2); ctx.lineTo(-.25, -2.3); ctx.lineTo(.6, -1.4); ctx.lineTo(.6, -1.15); ctx.lineTo(.3, -1.15); ctx.fill(); } }
    ctx.fillStyle = sk; ctx.beginPath(); ctx.arc(0, -2.72, .46, 0, 7); ctx.fill(); if (lk[2] % 5 !== 4) { ctx.fillStyle = hr; ctx.beginPath(); ctx.arc(-dx * .06, -2.82, .48, Math.PI * .95, Math.PI * 2.05); ctx.fill(); if (lk[2] % 5 === 1) { ctx.beginPath(); ctx.arc(0, -3.1, .42, 0, 7); ctx.fill(); } if (lk[2] % 5 === 2) { ctx.fillRect(-dx * .3 - .2, -2.9, .4, .5); } } ctx.restore();
  }
  window.Mac = { FORMS, K, create, step, runAll, shootPen, sub, order, draw, live, DT, FULL };
})();
