/* Kart Kulesi — Enes için kart-zindan oyunu */
(function () {
  "use strict";
  const { CARDS, BYID, STARTER, HEROES, EN, ENC, RELICS, POTIONS, EVENTS } = window.KK;
  const A = window.KKArt;
  const W = 960, H = 600, TAU = Math.PI * 2, OL = "#1E1428", ROWS = 9;
  const $ = (id) => document.getElementById(id);
  const cv = $("cv"), ctx = cv.getContext("2d");
  const SAVE = "kart-kulesi";
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);

  /* ---------- kayıt ---------- */
  let R = null, META = { wins: { k: 0, m: 0 }, runs: 0, best: 0, seenTut: 0 };
  try { const m = JSON.parse(localStorage.getItem(SAVE + ":meta") || "null"); if (m) META = Object.assign(META, m); } catch (e) {}
  function saveRun() { try { if (R) localStorage.setItem(SAVE, JSON.stringify(R)); else localStorage.removeItem(SAVE); localStorage.setItem(SAVE + ":meta", JSON.stringify(META)); } catch (e) {} }
  function loadRun() { try { const r = JSON.parse(localStorage.getItem(SAVE) || "null"); if (r && r.deck) return r; } catch (e) {} return null; }

  /* ---------- ses ---------- */
  let ac = null, master = null, mus = null, muted = false, fast = false;
  try { muted = localStorage.getItem(SAVE + ":mute") === "1"; } catch (e) {}
  function audio() { if (!ac) { const Cx = window.AudioContext || window.webkitAudioContext; if (!Cx) return; ac = new Cx(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .4; mus.connect(master); } if (ac.state === "suspended") ac.resume(); }
  let sN = 0; setInterval(() => sN = 0, 80);
  function tone(f, d, type, vol, when, slide, dest) { if (!ac || muted || fast || sN++ > 12) return; const t = when || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || "triangle"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .1, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + .02); }
  let nb = null;
  function noise(d, vol, freq, q) { if (!ac || muted || fast) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = nb; f.type = "bandpass"; f.frequency.value = freq || 1500; f.Q.value = q || 1; g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d); }
  const now = () => ac ? ac.currentTime : 0;
  const sfx = {
    card() { noise(.08, .06, 2500, 2); }, hit() { noise(.12, .14, 900, 1); tone(140, .12, "square", .06, 0, 70); }, heavy() { noise(.25, .18, 500, .8); tone(90, .25, "square", .08, 0, 45); },
    block() { tone(500, .1, "square", .05); noise(.08, .06, 4000, 3); }, poison() { tone(300, .2, "sine", .07, 0, 600); }, buff() { const t = now(); [392, 523, 659].forEach((f, i) => tone(f, .14, "triangle", .07, t + i * .05)); },
    debuff() { tone(400, .25, "sawtooth", .04, 0, 150); }, heal() { const t = now(); [523, 784, 1047].forEach((f, i) => tone(f, .18, "sine", .08, t + i * .07)); }, gold() { const t = now(); tone(1319, .08, "square", .04, t); tone(1760, .12, "square", .04, t + .06); },
    draw() { noise(.05, .03, 5000, 3); }, turn() { tone(660, .12, "triangle", .06); }, win() { const t = now(); [[523, 0], [659, .12], [784, .24], [1047, .38]].forEach(([f, d]) => { tone(f, .3, "triangle", .1, t + d); tone(f / 2, .3, "sine", .05, t + d); }); },
    lose() { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, .35, "triangle", .09, t + i * .2)); }, click() { tone(1200, .04, "square", .03); }, no() { tone(180, .15, "square", .05); }, death() { noise(.4, .12, 600, .7); tone(300, .4, "sawtooth", .05, 0, 60); }
  };
  const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SONGS = {
    map: { bpm: 96, lead: [69, 0, 72, 0, 76, 0, 74, 72, 71, 0, 72, 0, 74, 0, 0, 0, 67, 0, 71, 0, 74, 0, 72, 71, 69, 0, 71, 0, 72, 0, 0, 0], bass: [45, 0, 52, 0, 45, 0, 52, 0, 48, 0, 55, 0, 48, 0, 55, 0, 43, 0, 50, 0, 43, 0, 50, 0, 45, 0, 52, 0, 45, 0, 40, 0] },
    battle: { bpm: 138, lead: [69, 72, 76, 72, 69, 0, 81, 0, 79, 77, 76, 74, 76, 0, 0, 0, 67, 71, 74, 71, 67, 0, 79, 0, 77, 76, 74, 72, 74, 0, 0, 0], bass: [45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 41, 41, 53, 41, 43, 43, 55, 43, 43, 43, 55, 43, 40, 40, 52, 40, 44, 44, 56, 44] },
    boss: { bpm: 150, lead: [64, 0, 67, 68, 0, 67, 64, 0, 71, 0, 68, 67, 64, 0, 63, 0, 64, 0, 67, 68, 0, 72, 71, 0, 68, 0, 67, 64, 63, 0, 0, 0], bass: [40, 40, 52, 40, 40, 40, 51, 40, 40, 40, 52, 40, 38, 38, 50, 38, 36, 36, 48, 36, 36, 36, 47, 36, 35, 35, 47, 35, 35, 35, 47, 35] }
  };
  let mStep = 0, mNext = 0;
  setInterval(() => {
    if (!ac || muted || scene === "title") { if (ac) mNext = Math.max(mNext, ac.currentTime); return; }
    const S = SONGS[scene === "battle" ? (B && B.boss ? "boss" : "battle") : "map"], d = 60 / S.bpm / 2; if (mNext < ac.currentTime) mNext = ac.currentTime + .05;
    while (mNext < ac.currentTime + .3) { const i = mStep % 32; if (S.lead[i]) tone(mf(S.lead[i]), d * 1.5, "square", .014, mNext, 0, mus); if (S.bass[i]) tone(mf(S.bass[i]), d * .9, "triangle", .05, mNext, 0, mus); if (scene === "battle" && i % 4 === 0) noise(.05, .03, 120, .5); mStep++; mNext += d; }
  }, 90);

  /* ---------- kartlar ---------- */
  let uidN = 1;
  const mk = (id, up) => ({ id, up: !!up, uid: uidN++ });
  function vals(ci) { const d = BYID[ci.id]; const v = Object.assign({ cost: d.cost }, d.x, ci.up ? d.u : {}); return v; }
  function cardText(ci, forB) {
    const d = BYID[ci.id], v = vals(ci), out = [];
    const dmgShow = (n) => { if (!forB || !B) return n; let a = n + B.p.st.str; if (B.p.st.weak > 0) a = Math.floor(a * .75); return Math.max(0, a); };
    if (v.hpLoss) out.push(v.hpLoss + " can kaybet.");
    if (v.dmg) { const n = dmgShow(v.dmg); if (v.rnd) out.push("Rastgele düşmanlara " + v.hits + " kez " + n + " hasar."); else if (v.all) out.push("Tüm düşmanlara " + n + " hasar."); else if (v.hits > 1) out.push(n + " hasar, " + v.hits + " kez."); else out.push(n + " hasar ver."); }
    if (v.blk) out.push(v.blk + " blok kazan.");
    const tg = v.all ? "Tüm düşmanlara " : "";
    if (v.vuln) out.push(tg + v.vuln + " kırılgan.");
    if (v.weak) out.push(tg + v.weak + " zayıf.");
    if (v.poison) out.push(tg + v.poison + " zehir.");
    if (v.str) out.push("+" + v.str + " güç.");
    if (v.thorns) out.push(v.thorns + " diken kazan.");
    if (v.en) out.push("+" + v.en + " enerji.");
    if (v.draw) out.push(v.draw + " kart çek.");
    if (d.txt) out.push(d.txt.replace("{pv}", v.pv).replace("{mul}", v.mul));
    if (v.ex) out.push("Tükenir.");
    return out.join(" ");
  }
  function cardVis(ci, extra) { const d = BYID[ci.id], v = vals(ci); return Object.assign({ n: d.n, cost: v.cost, t: d.t, r: d.r, g: d.g, text: cardText(ci, extra && extra.forB), up: ci.up }, extra || {}); }
  function cardCanvas(ci, w, extra) { const c = document.createElement("canvas"), sc = 2; c.width = (w + 8) * sc; c.height = (w * 1.42 + 10) * sc; c.style.width = (w + 8) + "px"; c.style.height = (w * 1.42 + 10) + "px"; const x = c.getContext("2d"); x.scale(sc, sc); A.card(x, cardVis(ci, extra), 2, 2, w); return c; }
  const canUpgrade = (ci) => !ci.up;
  function cardPool(h, r) { return CARDS.filter((c) => c.h === h && c.r === r); }
  function rollRarity(kind) { const x = Math.random() * 100; if (kind === "boss") return 3; if (kind === "elite") return x < 15 ? 3 : x < 58 ? 2 : 1; return x < 6 ? 3 : x < 38 ? 2 : 1; }
  function rollCards(n, kind) { const out = [], used = new Set(); let g = 0; while (out.length < n && g++ < 60) { const r = rollRarity(kind), c = pick(cardPool(R.hero, r)); if (!used.has(c.id)) { used.add(c.id); out.push(mk(c.id, false)); } } return out; }

  /* ---------- koşu ---------- */
  function newRun(h) {
    const He = HEROES[h];
    R = { hero: h, hp: He.hp, maxHp: He.hp, gold: 99, deck: STARTER[h].map((id) => mk(id)), relics: [He.relic], potions: ["can", null, null], act: 1, map: null, pos: null, row: -1, fights: 0, floor: 0, kills: 0, node: null, uid: uidN };
    META.runs++; genMap(); saveRun(); showMap(); say("Kulenin ilk katı. Haritadan bir yol seç!");
  }
  const hasRelic = (id) => R.relics.includes(id);

  /* ---------- harita ---------- */
  function genMap() {
    const COLS = 7, nodes = {}, key = (r, c) => r + ":" + c;
    const addNode = (r, c) => { const k = key(r, c); if (!nodes[k]) nodes[k] = { id: k, r, c, to: [], t: null, x: 0, y: 0 }; return nodes[k]; };
    const starts = shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4); starts.push(starts[0]);
    for (const s of starts) { let c = s; addNode(0, c); for (let r = 1; r < ROWS; r++) { let nc = clamp(c + ri(-1, 1), 0, COLS - 1); const a = nodes[key(r - 1, c)]; // çapraz kesişme kontrolü
        const crossing = Object.values(nodes).some((n) => n.r === r - 1 && n.to.some((k2) => { const b = nodes[k2]; return b && ((n.c === c + 1 && b.c === nc - 1 && nc > c) || (n.c === c - 1 && b.c === nc + 1 && nc < c)); })); if (crossing) nc = c;
        const b = addNode(r, nc); if (!a.to.includes(b.id)) a.to.push(b.id); c = nc; } }
    const boss = { id: "boss", r: ROWS, c: 3, to: [], t: "boss", x: 480, y: 70 }; nodes.boss = boss;
    Object.values(nodes).forEach((n) => { if (n.r === ROWS - 1) n.to.push("boss"); });
    // türler
    const list = Object.values(nodes).filter((n) => n !== boss);
    for (const n of list) {
      if (n.r === 0) n.t = "B"; else if (n.r === 4) n.t = "T"; else if (n.r === ROWS - 1) n.t = "C";
      else { const x = Math.random(); n.t = x < .46 ? "B" : x < .68 ? "E" : x < .78 ? "S" : x < .88 ? "C" : "L"; if (n.t === "L" && n.r < 3) n.t = "B"; if (n.t === "C" && n.r === ROWS - 2) n.t = "B"; }
      n.x = 150 + n.c * 110 + rnd(-14, 14); n.y = 556 - n.r * 54 + rnd(-6, 6);
    }
    // bir dükkân ve bir elit garanti
    if (!list.some((n) => n.t === "S")) { const c = list.filter((n) => n.r > 1 && n.r < ROWS - 1 && n.r !== 4); if (c.length) pick(c).t = "S"; }
    if (!list.some((n) => n.t === "L")) { const c = list.filter((n) => n.r >= 3 && n.r < ROWS - 1 && n.r !== 4 && n.t !== "S"); if (c.length) pick(c).t = "L"; }
    R.map = nodes; R.pos = null; R.row = -1; R.fights = 0;
  }
  function available() { if (!R.pos) return Object.values(R.map).filter((n) => n.r === 0); const n = R.map[R.pos]; return n.to.map((k) => R.map[k]); }
  function enterNode(n) {
    R.pos = n.id; R.row = n.r; R.floor++; R.node = n.t; saveRun(); sfx.click();
    if (n.t === "B") startBattle(encounter(R.fights < 3 ? "easy" : "hard"), "normal");
    else if (n.t === "L") startBattle(encounter("elite"), "elite");
    else if (n.t === "boss") startBattle([ENC[R.act].boss[0]], "boss");
    else if (n.t === "E") doEvent();
    else if (n.t === "S") doShop();
    else if (n.t === "C") doCamp();
    else if (n.t === "T") doTreasure();
  }
  function encounter(kind) { return pick(ENC[R.act][kind]).slice(); }
  function nodeDone() { R.node = null; saveRun(); showMap(); }

  /* ---------- savaş ---------- */
  let B = null, Q = [], selIdx = -1, tgtIdx = 0, hoverCard = -1, hoverEn = -1, mouse = { x: 0, y: 0 }, floats = [], parts = [], shake = 0, heroAnim = { lunge: 0, swing: 0 }, tip = null;
  const st0 = () => ({ str: 0, weak: 0, vuln: 0, poison: 0, thorns: 0 });
  function startBattle(keys, kind) {
    const pos = { 1: [650], 2: [570, 790], 3: [520, 680, 840] }[keys.length];
    const hpMul = 1;
    B = { kind, boss: kind === "boss", turn: 0, en: 0, maxEn: 3, draw: [], hand: [], disc: [], exh: [], over: false,
      p: { blk: 0, st: st0(), pw: {} }, firstAtk: hasRelic("yay"),
      enemies: keys.map((k, i) => { const d = EN[k]; const hp = Math.round(ri(d.hp[0], d.hp[1]) * hpMul); return { key: k, n: d.n, hp, max: hp, blk: 0, st: st0(), ai: d.ai, aiI: d.boss ? 0 : ri(0, d.ai.length - 1), art: d.art, s: d.s, x: pos[i], y: 334, hurt: 0, dead: false, fade: 1, big: k === "dbalcik" }; }) };
    B.draw = shuffle(R.deck.map((c) => ({ id: c.id, up: c.up, uid: c.uid })));
    if (hasRelic("bilezik")) B.p.blk = 10; if (hasRelic("tuy")) B.p.st.str += 1; if (hasRelic("kolye")) B.p.st.thorns += 3;
    B.enemies.forEach(nextMove); scene = "battle"; selIdx = -1; tgtIdx = 0; Q = []; floats = []; hidePanel();
    if (B.boss) say(EN[keys[0]].n + " kapıyı kapattı. Kaçış yok!"); else if (kind === "elite") say("Güçlü bir düşman! Dikkatli ol.");
    startTurn();
  }
  function nextMove(e) { const d = EN[e.key]; e.move = d.moves[e.ai[e.aiI % e.ai.length]]; e.aiI++; }
  function drawCards(n) { for (let i = 0; i < n; i++) { if (B.hand.length >= 10) break; if (!B.draw.length) { if (!B.disc.length) break; B.draw = shuffle(B.disc); B.disc = []; } B.hand.push(B.draw.pop()); } sfx.draw(); }
  function startTurn() {
    B.turn++; const p = B.p;
    p.blk = hasRelic("rune") ? Math.min(10, p.blk) : 0; if (B.turn === 1 && hasRelic("bilezik")) p.blk = 10;
    if (p.st.poison > 0) { hurtPlayer(p.st.poison, true); p.st.poison--; if (R.hp <= 0) return lose(); }
    if (p.pw.str_turn) p.st.str += p.pw.str_turn;
    if (p.pw.blk_start) gainBlock(p.pw.blk_start);
    if (hasRelic("kristal")) B.enemies.forEach((e) => { if (!e.dead) applyStatus(e, "poison", 1); });
    if (p.pw.poison_all) B.enemies.forEach((e) => { if (!e.dead) applyStatus(e, "poison", p.pw.poison_all); });
    B.maxEn = 3 + (hasRelic("enerji") ? 1 : 0); B.en = B.maxEn + (p.pw.en_turn || 0) + (B.turn === 1 && hasRelic("kristal") ? 1 : 0) + (hasRelic("kumsaati") && B.turn % 3 === 0 ? 1 : 0);
    drawCards(5 + (hasRelic("kitap") ? 1 : 0) + (B.turn === 1 && hasRelic("gozluk") ? 2 : 0));
    B.playerTurn = true; sfx.turn(); checkWin();
    if (!META.seenTut && R.floor <= 1 && B.turn === 1) say("Bir kartı seç, sonra düşmana dokun. Düşmanın üstündeki işaret bir sonraki hamlesini gösterir.");
  }
  function calcDmg(src, tgt, base) { let a = base + src.st.str; if (src.st.weak > 0) a *= .75; if (tgt.st.vuln > 0) a *= 1.5; return Math.max(0, Math.floor(a)); }
  function hitEnemy(e, amount, opts) {
    if (e.dead) return; const blocked = Math.min(e.blk, amount); e.blk -= blocked; const lost = amount - blocked; e.hp -= lost; e.hurt = .35;
    floatNum(e.x, e.y - hOf(e) - 10, lost > 0 ? "-" + lost : "Blok!", lost > 0 ? "#FF5A4A" : "#9FD0FF");
    if (!opts || !opts.silent) (amount >= 15 ? sfx.heavy : sfx.hit)();
    slash(e.x, e.y - hOf(e) * .5);
    if (e.hp <= 0) killEnemy(e);
  }
  function killEnemy(e) { e.hp = 0; e.dead = true; R.kills++; sfx.death(); burst(e.x, e.y - hOf(e) * .5, ["#fff", "#FFD23F", "#B98CFF"], 30); }
  function hurtPlayer(amount, ignoreBlock) { const p = B.p; let lost = amount; if (!ignoreBlock) { const b = Math.min(p.blk, amount); p.blk -= b; lost = amount - b; if (b > 0 && lost === 0) sfx.block(); } R.hp = Math.max(0, R.hp - lost); if (lost > 0) { shake = .3; floatNum(210, 130, "-" + lost, "#FF5A4A"); heroAnim.hurt = .3; } else floatNum(210, 130, "Blok!", "#9FD0FF"); }
  function gainBlock(n) { B.p.blk += n; floatNum(210, 160, "+" + n, "#9FD0FF"); sfx.block(); }
  function applyStatus(t, k, n) { if (k === "poison" && t !== B.p && hasRelic("zehirdis")) n += 1; t.st[k] = (t.st[k] || 0) + n; const isP = t === B.p; floatNum(isP ? 210 : t.x, isP ? 100 : t.y - hOf(t) - 30, (k === "poison" ? "Zehir " : k === "weak" ? "Zayıf " : k === "vuln" ? "Kırılgan " : k === "str" ? "Güç " : "Diken ") + "+" + n, k === "poison" ? "#7AE06A" : k === "str" ? "#FF8A3D" : "#C89BFF"); (k === "poison" ? sfx.poison : k === "str" || k === "thorns" ? sfx.buff : sfx.debuff)(); }
  const hOf = (e) => Math.min(222, A.MON_H[e.art] * e.s);
  const alive = () => B.enemies.filter((e) => !e.dead);
  function needsTarget(ci) { const d = BYID[ci.id], v = vals(ci); return !!d.tgt && !v.all && alive().length > 1; }
  function playable(ci) { return B && B.playerTurn && !Q.length && vals(ci).cost <= B.en; }
  function playCard(i, target) {
    const ci = B.hand[i]; if (!ci) return false; const d = BYID[ci.id], v = vals(ci);
    if (v.cost > B.en) { sfx.no(); say("Yeterli enerjin yok!"); return false; }
    let tg = target; if (d.tgt && !v.all) { if (!tg || tg.dead) tg = alive()[0]; if (!tg) return false; }
    B.en -= v.cost; B.hand.splice(i, 1); sfx.card();
    if (d.t === "p") B.exh.push(ci); else if (v.ex) B.exh.push(ci); else B.disc.push(ci);
    const p = B.p; let dblHit = false; if (d.t === "a" && B.firstAtk) { B.firstAtk = false; dblHit = true; }
    if (d.t === "a") { heroAnim.lunge = .25; heroAnim.swing = 1; }
    if (v.hpLoss) { R.hp = Math.max(1, R.hp - v.hpLoss); floatNum(210, 130, "-" + v.hpLoss, "#FF5A4A"); }
    if (v.blk) gainBlock(v.blk);
    if (v.sp === "blockdmg") hitEnemy(tg, calcDmg(p, tg, p.blk) * (dblHit ? 2 : 1));
    if (v.sp === "harvest") hitEnemy(tg, calcDmg(p, tg, (tg.st.poison || 0) * v.mul) * (dblHit ? 2 : 1));
    if (v.dmg) { const hits = v.hits || 1;
      for (let h = 0; h < hits; h++) { if (v.rnd) { const a = alive(); if (!a.length) break; const t = pick(a); hitEnemy(t, calcDmg(p, t, v.dmg) * (dblHit ? 2 : 1), { silent: h > 0 }); } else if (v.all) alive().forEach((e) => hitEnemy(e, calcDmg(p, e, v.dmg) * (dblHit ? 2 : 1), { silent: h > 0 })); else if (!tg.dead) hitEnemy(tg, calcDmg(p, tg, v.dmg) * (dblHit ? 2 : 1), { silent: h > 0 }); } }
    const deb = (k, n) => { if (!n) return; if (v.all) alive().forEach((e) => applyStatus(e, k, n)); else if (tg && !tg.dead) applyStatus(tg, k, n); };
    deb("vuln", v.vuln); deb("weak", v.weak); deb("poison", v.poison);
    if (v.sp === "dblpoison" && tg && !tg.dead) { const add = tg.st.poison; if (add) applyStatus(tg, "poison", add); }
    if (v.sp === "dblblock") gainBlock(p.blk);
    if (v.str) applyStatus(p, "str", v.str);
    if (v.thorns) applyStatus(p, "thorns", v.thorns);
    if (v.en) { B.en += v.en; floatNum(70, 430, "+" + v.en + " enerji", "#FFD23F"); }
    if (v.draw) drawCards(v.draw);
    if (v.pw) { p.pw[v.pw] = (p.pw[v.pw] || 0) + v.pv; sfx.buff(); floatNum(210, 90, d.n + "!", "#E8C8FF"); }
    selIdx = -1; META.seenTut = 1; checkWin(); return true;
  }
  function endTurn() {
    if (!B || !B.playerTurn || Q.length || B.over) return; B.playerTurn = false; selIdx = -1; const p = B.p;
    if (p.pw.blk_end) gainBlock(p.pw.blk_end);
    B.disc.push(...B.hand); B.hand = [];
    if (p.st.weak > 0) p.st.weak--; if (p.st.vuln > 0) p.st.vuln--;
    const order = alive();
    order.forEach((e, i) => {
      Q.push({ t: i === 0 ? .35 : .55, fn: () => {
        if (e.dead || B.over) return; e.blk = 0;
        if (e.st.poison > 0) { hitEnemy(e, e.st.poison, { silent: true }); floatNum(e.x + 30, e.y - hOf(e) - 30, "zehir", "#7AE06A"); e.st.poison--; sfx.poison(); if (e.dead) { checkWin(); return; } }
        const m = e.move; e.act = .4;
        if (m.blk) { e.blk += m.blk; floatNum(e.x, e.y - hOf(e) - 30, "+" + m.blk + " blok", "#9FD0FF"); sfx.block(); }
        if (m.heal) { e.hp = Math.min(e.max, e.hp + m.heal); floatNum(e.x, e.y - hOf(e) - 50, "+" + m.heal, "#7AE06A"); }
        if (m.str) applyStatus(e, "str", m.str);
        if (m.dmg) { for (let h = 0; h < (m.hits || 1); h++) { hurtPlayer(calcDmg(e, p, m.dmg)); if (p.st.thorns > 0 && !e.dead) hitEnemy(e, p.st.thorns, { silent: true }); if (R.hp <= 0) break; } sfx.hit(); }
        if (m.weak) applyStatus(p, "weak", m.weak); if (m.vuln) applyStatus(p, "vuln", m.vuln); if (m.poison) applyStatus(p, "poison", m.poison);
        if (e.st.weak > 0) e.st.weak--; if (e.st.vuln > 0) e.st.vuln--;
        nextMove(e);
        if (R.hp <= 0) lose();
      } });
    });
    Q.push({ t: .45, fn: () => { if (!B.over && R.hp > 0) startTurn(); } });
    if (fast) flush();
  }
  function flush() { let g = 0; while (Q.length && g++ < 200) { const q = Q.shift(); q.fn(); } }
  function checkWin() { if (!B || B.over) return; if (B.enemies.every((e) => e.dead)) { B.over = true; B.playerTurn = false; Q = []; Q.push({ t: fast ? 0 : .9, fn: winBattle }); if (fast) flush(); } }
  function lose() { if (B.over) return; B.over = true; Q = []; sfx.lose(); const fl = R.floor; META.best = Math.max(META.best, (R.act - 1) * (ROWS + 1) + R.row + 1); const run = R; R = null; saveRun(); setTimeout(() => showEnd(false, run, fl), fast ? 0 : 1200); }
  function winBattle() {
    sfx.win(); const kind = B.kind; R.fights++;
    if (hasRelic("madalya")) R.hp = Math.min(R.maxHp, R.hp + 6);
    let gold = kind === "boss" ? ri(90, 110) : kind === "elite" ? ri(30, 40) : ri(13, 20); if (hasRelic("ugur")) gold = Math.round(gold * 1.3);
    const rew = { gold, cards: rollCards(hasRelic("top") ? 4 : 3, kind), potion: Math.random() < (kind === "normal" ? .38 : .7) ? pick(Object.keys(POTIONS)) : null, relic: kind === "elite" || B.relicReward ? randomRelic() : null, boss: kind === "boss" };
    B = null; showReward(rew);
  }
  function randomRelic(boss) { const own = new Set(R.relics); const pool = Object.keys(RELICS).filter((k) => !own.has(k) && !RELICS[k].start && !!RELICS[k].boss === !!boss); return pool.length ? pick(pool) : null; }
  function addRelic(k) { if (!k) return; R.relics.push(k); if (k === "elma") { R.maxHp += 10; R.hp += 10; } if (k === "ejderkalp") { R.maxHp += 25; R.hp = R.maxHp; } sfx.buff(); }
  function addPotion(k) { const i = R.potions.indexOf(null); if (i < 0) return false; R.potions[i] = k; return true; }
  function usePotion(i, target) {
    const k = R.potions[i]; if (!k || !B || !B.playerTurn || Q.length) return; const p = B.p;
    if (POTIONS[k].tgt) { const tg = target && !target.dead ? target : alive()[0]; if (!tg) return; if (k === "ates") hitEnemy(tg, 20); else applyStatus(tg, "poison", 9); }
    else if (k === "can") { R.hp = Math.min(R.maxHp, R.hp + 20); floatNum(210, 130, "+20", "#7AE06A"); sfx.heal(); }
    else if (k === "guc") applyStatus(p, "str", 2); else if (k === "blok") gainBlock(12); else if (k === "enerji") { B.en += 2; sfx.buff(); }
    R.potions[i] = null; checkWin();
  }

  /* ---------- efektler ---------- */
  function floatNum(x, y, s, col) { if (!fast) floats.push({ x: x + rnd(-10, 10), y, s, col, t: 0 }); }
  function burst(x, y, cols, n) { if (fast) return; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(60, 260); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(.4, .9), c: pick(cols), s: rnd(2, 5) }); } }
  function slash(x, y) { if (fast) return; parts.push({ slash: 1, x, y, a: rnd(-.8, -.4), life: .25 }); }

  /* ---------- paneller (DOM) ---------- */
  const panel = $("panel"), pin = $("pin");
  function showPanel(html, cls) { pin.innerHTML = html; pin.className = "pin " + (cls || ""); panel.hidden = false; pin.scrollTop = 0; }
  function hidePanel() { panel.hidden = true; pin.innerHTML = ""; }
  function btn(label, fn, cls) { const b = document.createElement("button"); b.type = "button"; b.className = "btn " + (cls || ""); b.innerHTML = label; b.onclick = () => { audio(); sfx.click(); fn(); }; return b; }
  function cardBtn(ci, onPick, extra) { const d = document.createElement("button"); d.type = "button"; d.className = "cardb"; d.appendChild(cardCanvas(ci, 132, extra)); d.setAttribute("aria-label", BYID[ci.id].n + (ci.up ? "+" : "") + ": " + cardText(ci)); if (onPick) d.onclick = () => { audio(); sfx.click(); onPick(ci); }; return d; }
  function relicChip(k) { const d = document.createElement("div"); d.className = "relic"; const c = document.createElement("canvas"); c.width = 80; c.height = 80; c.style.width = "40px"; c.style.height = "40px"; const x = c.getContext("2d"); x.scale(2, 2); A.relicIcon(x, RELICS[k].g, 20, 20, 1); d.append(c); const t = document.createElement("div"); t.innerHTML = "<b>" + esc(RELICS[k].n) + "</b><span>" + esc(RELICS[k].d) + "</span>"; d.append(t); return d; }
  function potionChip(k) { const d = document.createElement("div"); d.className = "relic"; const c = document.createElement("canvas"); c.width = 80; c.height = 80; c.style.width = "40px"; c.style.height = "40px"; const x = c.getContext("2d"); x.scale(2, 2); A.potion(x, POTIONS[k].col, 20, 22, 1); d.append(c); const t = document.createElement("div"); t.innerHTML = "<b>" + esc(POTIONS[k].n) + "</b><span>" + esc(POTIONS[k].d) + "</span>"; d.append(t); return d; }
  function grid(items) { const g = document.createElement("div"); g.className = "grid"; items.forEach((i) => g.appendChild(i)); return g; }
  function row(items) { const g = document.createElement("div"); g.className = "row"; items.forEach((i) => g.appendChild(i)); return g; }
  function h(txt, sub) { const d = document.createElement("div"); d.innerHTML = "<h2>" + txt + "</h2>" + (sub ? "<p class='sub'>" + sub + "</p>" : ""); return d; }

  function showReward(rew) {
    scene = "reward"; R.gold += rew.gold; let potionGot = rew.potion ? addPotion(rew.potion) : false; if (rew.relic) addRelic(rew.relic); saveRun(); sfx.gold();
    const box = document.createElement("div"); box.append(h("Zafer! 🏆", "+" + rew.gold + " altın" + (potionGot ? " · " + POTIONS[rew.potion].n : "")));
    if (rew.relic) { box.append(h("<small>Yeni tılsım</small>")); box.append(row([relicChip(rew.relic)])); }
    if (potionGot) box.append(row([potionChip(rew.potion)]));
    box.append(h("<small>Destene bir kart ekle</small>"));
    box.append(grid(rew.cards.map((ci) => cardBtn(ci, (c) => { R.deck.push(mk(c.id, c.up)); after(); }))));
    box.append(row([btn("Kart alma, geç", after, "ghost")]));
    function after() { if (rew.boss) bossReward(); else nodeDone(); }
    pin.innerHTML = ""; pin.append(box); pin.className = "pin"; panel.hidden = false; pin.scrollTop = 0;
  }
  function bossReward() {
    const opts = []; for (let i = 0; i < 3; i++) { const k = randomRelic(true); if (k && !opts.includes(k)) opts.push(k); }
    pin.innerHTML = ""; const box = document.createElement("div"); box.append(h("Boss tılsımı seç", "Kat " + R.act + " tamamlandı!"));
    const items = opts.map((k) => { const b = document.createElement("button"); b.type = "button"; b.className = "relicb"; b.append(relicChip(k)); b.onclick = () => { addRelic(k); nextAct(); }; return b; });
    if (!items.length) items.push(btn("Devam", nextAct, "go")); box.append(grid(items)); pin.append(box); panel.hidden = false;
  }
  function nextAct() {
    if (R.act >= 3) { META.wins[R.hero]++; META.best = Math.max(META.best, 3 * (ROWS + 1)); const run = R; R = null; saveRun(); showEnd(true, run, run.floor); return; }
    R.act++; R.hp = Math.min(R.maxHp, R.hp + Math.ceil((R.maxHp - R.hp) * .75)); genMap(); saveRun(); showMap(); say(R.act === 2 ? "İkinci kat: Gölge Koridorları. Düşmanlar daha güçlü!" : "Son kat: Ejderhanın Tahtı. Sonuna kadar dayan!");
  }
  function showEnd(win, run, floor) {
    scene = "end"; const box = document.createElement("div");
    box.append(h(win ? "🏆 Kuleyi fethettin!" : "💀 Yenildin…", win ? "Ejderha Kral yenildi. " + HEROES[run.hero].n + " efsane oldu!" : "Kat " + run.act + ", " + (run.row + 1) + ". basamakta düştün."));
    const st = document.createElement("div"); st.className = "stats"; st.innerHTML = "<div><b>" + run.kills + "</b><span>yenilen düşman</span></div><div><b>" + run.deck.length + "</b><span>kartlık deste</span></div><div><b>" + run.relics.length + "</b><span>tılsım</span></div><div><b>" + run.gold + "</b><span>altın</span></div>"; box.append(st);
    box.append(row([btn("Yeni macera", showTitle, "go")])); pin.innerHTML = ""; pin.append(box); pin.className = "pin"; panel.hidden = false; void floor;
  }
  // kamp
  function doCamp() {
    scene = "camp"; const heal = Math.round(R.maxHp * .35) + (hasRelic("sifa") ? 15 : 0); const box = document.createElement("div");
    box.append(h("🔥 Kamp Ateşi", "Biraz soluklan. Ne yapacaksın?"));
    box.append(row([btn("Dinlen<br><small>+" + heal + " can</small>", () => { R.hp = Math.min(R.maxHp, R.hp + heal); sfx.heal(); nodeDone(); }, "go big"), btn("Kartı güçlendir<br><small>bir kartı yükselt</small>", () => pickCard("Hangi kart güçlensin?", R.deck.filter(canUpgrade), (c) => { c.up = true; sfx.buff(); nodeDone(); }, true, doCamp), "big")]));
    pin.innerHTML = ""; pin.append(box); pin.className = "pin"; panel.hidden = false;
  }
  function pickCard(title, list, fn, showUp, back) {
    const box = document.createElement("div"); box.append(h(title));
    box.append(grid(list.map((ci) => { const b = cardBtn(showUp ? { id: ci.id, up: true, uid: ci.uid } : ci, () => fn(ci)); return b; })));
    if (!list.length) box.append(h("<small>Uygun kart yok.</small>"));
    box.append(row([btn("Geri", back || nodeDone, "ghost")])); pin.innerHTML = ""; pin.append(box); panel.hidden = false; pin.scrollTop = 0;
  }
  // hazine
  function doTreasure() { scene = "treasure"; const k = randomRelic(), g = ri(25, 45); R.gold += g; addRelic(k); saveRun(); sfx.gold(); const box = document.createElement("div"); box.append(h("💰 Hazine Sandığı", "+" + g + " altın")); if (k) box.append(row([relicChip(k)])); box.append(row([btn("Harika!", nodeDone, "go")])); pin.innerHTML = ""; pin.append(box); panel.hidden = false; }
  // dükkân
  function price(base) { return Math.round(base * (hasRelic("kese") ? .75 : 1)); }
  function doShop() {
    scene = "shop"; if (!R.shop || R.shop.at !== R.pos) { const cards = rollCards(5, "normal").map((ci) => ({ ci, p: price([0, 48, 74, 145][BYID[ci.id].r] + ri(-5, 5)) })); const rel = [randomRelic(), randomRelic()].filter((k, i, a) => k && a.indexOf(k) === i).map((k) => ({ k, p: price(ri(140, 170)) })); const pots = [pick(Object.keys(POTIONS)), pick(Object.keys(POTIONS))].map((k) => ({ k, p: price(ri(45, 60)) })); R.shop = { at: R.pos, cards, rel, pots, removed: false }; }
    renderShop();
  }
  function renderShop() {
    const S = R.shop, box = document.createElement("div"); box.append(h("🛒 Gezgin Tüccar", "Altının: <b class='gold'>" + R.gold + "</b>"));
    const buy = (cost, fn) => () => { if (R.gold < cost) { sfx.no(); return; } R.gold -= cost; sfx.gold(); fn(); saveRun(); renderShop(); };
    box.append(grid(S.cards.map((it) => { const w = document.createElement("div"); w.className = "shopit"; if (it.sold) { w.innerHTML = "<div class='sold'>Satıldı</div>"; return w; } const b = cardBtn(it.ci, buy(it.p, () => { R.deck.push(mk(it.ci.id)); it.sold = 1; })); w.append(b); const pr = document.createElement("div"); pr.className = "price" + (R.gold < it.p ? " no" : ""); pr.textContent = it.p + " altın"; w.append(pr); return w; })));
    const extras = [];
    S.rel.forEach((it) => { if (it.sold) return; const b = document.createElement("button"); b.type = "button"; b.className = "relicb"; b.append(relicChip(it.k)); const pr = document.createElement("div"); pr.className = "price" + (R.gold < it.p ? " no" : ""); pr.textContent = it.p + " altın"; b.append(pr); b.onclick = buy(it.p, () => { addRelic(it.k); it.sold = 1; }); extras.push(b); });
    S.pots.forEach((it) => { if (it.sold) return; const b = document.createElement("button"); b.type = "button"; b.className = "relicb"; b.append(potionChip(it.k)); const pr = document.createElement("div"); pr.className = "price" + (R.gold < it.p ? " no" : ""); pr.textContent = it.p + " altın"; b.append(pr); b.onclick = () => { if (R.potions.indexOf(null) < 0) { sfx.no(); say("İksir çantan dolu!"); return; } buy(it.p, () => { addPotion(it.k); it.sold = 1; })(); }; extras.push(b); });
    if (!S.removed) { const rp = price(75); const b = btn("🗑️ Kart çıkar<br><small>" + rp + " altın</small>", () => { if (R.gold < rp) { sfx.no(); return; } pickCard("Hangi kartı desteden çıkaralım?", R.deck, (c) => { R.gold -= rp; R.deck = R.deck.filter((x) => x !== c); S.removed = true; sfx.gold(); saveRun(); renderShop(); }, false, renderShop); }, "relicb"); extras.push(b); }
    if (extras.length) box.append(grid(extras));
    box.append(row([btn("Dükkândan çık", nodeDone, "go")])); pin.innerHTML = ""; pin.append(box); pin.className = "pin"; panel.hidden = false;
  }
  // olay
  function doEvent() {
    scene = "event"; if (Math.random() < .18) { say("Pusu! Bir düşman saklanıyormuş."); startBattle(encounter(R.fights < 3 ? "easy" : "hard"), "normal"); return; }
    const ev = pick(EVENTS), box = document.createElement("div"); box.append(h("❔ " + ev.n)); const p = document.createElement("p"); p.className = "story"; p.textContent = ev.d; box.append(p);
    const done = (msg) => { saveRun(); const b2 = document.createElement("div"); b2.append(h(ev.n)); const q = document.createElement("p"); q.className = "story"; q.textContent = msg; b2.append(q); b2.append(row([btn("Devam", nodeDone, "go")])); pin.innerHTML = ""; pin.append(b2); };
    const fx = {
      healfull: () => { R.hp = R.maxHp; sfx.heal(); done("Su bütün yaralarını iyileştirdi. Canın doldu!"); },
      potion: () => { const k = pick(Object.keys(POTIONS)); done(addPotion(k) ? POTIONS[k].n + " aldın." : "İksir çantan dolu, şişe yere düştü."); },
      buyrelic: (c) => { if (R.gold < c.cost) { sfx.no(); say("Yeterli altının yok!"); return; } R.gold -= c.cost; const k = randomRelic(); addRelic(k); done(k ? "Kedi sana " + RELICS[k].n + " verdi: " + RELICS[k].d : "Kedinin çantası boşmuş!"); },
      cardpick: () => { const cs = rollCards(3, "elite"); pin.innerHTML = ""; const b2 = document.createElement("div"); b2.append(h("Bir kitap seç")); b2.append(grid(cs.map((ci) => cardBtn(ci, (c) => { R.deck.push(mk(c.id)); done(BYID[c.id].n + " destene eklendi."); })))); pin.append(b2); },
      heal15: () => { R.hp = Math.min(R.maxHp, R.hp + 15); sfx.heal(); done("Biraz kestirdin. +15 can."); },
      cursedgold: () => { R.gold += 90; R.hp = Math.max(1, R.hp - 9); sfx.gold(); done("Altınları kaptın ama mor duman canını yaktı. +90 altın, -9 can."); },
      upgrade2: () => { const c = shuffle(R.deck.filter(canUpgrade)).slice(0, 2); c.forEach((x) => x.up = true); sfx.buff(); done(c.length ? "Yükseltilen kartlar: " + c.map((x) => BYID[x.id].n).join(", ") + "." : "Yükseltilecek kart kalmamış!"); },
      remove: () => pickCard("Hangi kartı çıkaralım?", R.deck, (c) => { R.deck = R.deck.filter((x) => x !== c); done(BYID[c.id].n + " desteden çıkarıldı."); }, false, doEvent),
      fightrelic: () => { startBattle(encounter("hard"), "normal"); B.relicReward = true; },
      maxhp5: () => { R.maxHp += 5; R.hp += 5; sfx.heal(); done("Heykel gülümsedi. Maksimum canın +5."); },
      none: () => done("Yoluna devam ettin.")
    };
    box.append(row(ev.ch.map((c) => btn(esc(c.n), () => fx[c.fx](c), c.cost && R.gold < c.cost ? "ghost dis" : ""))));
    pin.innerHTML = ""; pin.append(box); pin.className = "pin"; panel.hidden = false;
  }
  function showDeck() { if (!R) return; const box = document.createElement("div"); box.append(h("Destem (" + R.deck.length + ")")); const sorted = R.deck.slice().sort((a, b) => BYID[a.id].t.localeCompare(BYID[b.id].t) || BYID[a.id].n.localeCompare(BYID[b.id].n, "tr")); box.append(grid(sorted.map((ci) => cardBtn(ci, null)))); const rl = document.createElement("div"); rl.className = "grid relics"; R.relics.forEach((k) => rl.append(relicChip(k))); box.append(h("<small>Tılsımlar</small>")); box.append(rl); box.append(row([btn("Kapat", () => { if (deckBack) deckBack(); else hidePanel(); }, "go")])); pin.innerHTML = ""; pin.append(box); pin.className = "pin"; panel.hidden = false; pin.scrollTop = 0; }
  let deckBack = null;

  /* ---------- ekranlar ---------- */
  let scene = "title", clock = 0, tipText = "", tipT = 0;
  function say(t) { tipText = t; tipT = 5; }
  function showMap() { scene = "map"; B = null; hidePanel(); }
  function showTitle() {
    scene = "title"; hidePanel(); R = R || loadRun(); const t = $("title"); t.hidden = false; const hs = $("heroes"); hs.innerHTML = "";
    for (const k of ["k", "m"]) { const He = HEROES[k], b = document.createElement("button"); b.type = "button"; b.className = "herob"; const c = document.createElement("canvas"); c.width = 240; c.height = 280; c.style.width = "120px"; c.style.height = "140px"; const x = c.getContext("2d"); x.scale(1, 1); A.hero(x, k, 120, 262, 1, 1); b.append(c); const d = document.createElement("div"); d.innerHTML = "<b>" + He.n + "</b><span>" + He.hp + " can · " + esc(He.desc) + "</span><em>" + RELICS[He.relic].n + ": " + RELICS[He.relic].d + "</em>" + (META.wins[k] ? "<i>🏆 " + META.wins[k] + " zafer</i>" : ""); b.append(d); b.onclick = () => { audio(); if (R && !confirm("Devam eden macera silinsin mi?")) return; t.hidden = true; newRun(k); }; hs.append(b); }
    const cont = $("cont"); cont.hidden = !R; if (R) cont.textContent = "▶ Devam et (" + HEROES[R.hero].n + ", Kat " + R.act + ")";
    $("bestTxt").textContent = META.runs ? "Toplam macera: " + META.runs + " · Zafer: " + (META.wins.k + META.wins.m) : "";
  }
  $("cont").onclick = () => { audio(); $("title").hidden = true; if (R.node && R.pos) { const n = R.map[R.pos]; R.floor--; enterNode(n); } else showMap(); };

  /* ---------- girdi ---------- */
  function toC(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  let lastType = "mouse";
  cv.addEventListener("pointermove", (e) => { const p = toC(e); mouse = p; lastType = e.pointerType; });
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); const p = toC(e); mouse = p; lastType = e.pointerType; click(p.x, p.y, e.pointerType !== "mouse"); });
  cv.addEventListener("contextmenu", (e) => { e.preventDefault(); selIdx = -1; });
  addEventListener("keydown", (e) => {
    if (!panel.hidden || scene !== "battle" || !B) return;
    if (/^Digit[0-9]$/.test(e.code)) { const n = e.code === "Digit0" ? 9 : +e.code.slice(5) - 1; if (B.hand[n]) { const a = alive(); tryPlay(n, a[clamp(tgtIdx, 0, a.length - 1)]); } }
    else if (e.code === "ArrowLeft") tgtIdx = Math.max(0, tgtIdx - 1); else if (e.code === "ArrowRight") tgtIdx = Math.min(alive().length - 1, tgtIdx + 1);
    else if (e.code === "KeyE" || e.code === "Enter") endTurn(); else if (e.code === "Escape") selIdx = -1;
  });
  function tryPlay(i, target) { const ci = B.hand[i]; if (!playable(ci)) { sfx.no(); if (ci && vals(ci).cost > B.en) say("Yeterli enerjin yok! Turu bitir."); return; } playCard(i, target); }
  let hits = [];
  function click(x, y, touch) {
    for (let i = hits.length - 1; i >= 0; i--) { const h2 = hits[i]; if (x >= h2.x && x <= h2.x + h2.w && y >= h2.y && y <= h2.y + h2.h) { h2.fn(); return; } }
    if (scene === "map") { for (const n of available()) if (Math.hypot(x - n.x, y - n.y) < (n.t === "boss" ? 50 : 26)) { enterNode(n); return; } return; }
    if (scene !== "battle" || !B) return;
    const ci = cardAt(x, y);
    if (ci >= 0) { if (!playable(B.hand[ci])) { sfx.no(); if (B.playerTurn && vals(B.hand[ci]).cost > B.en) say("Yeterli enerjin yok! Turu bitir."); return; }
      if (selIdx === ci) { if (!needsTarget(B.hand[ci])) tryPlay(ci); return; }
      if (!touch && !needsTarget(B.hand[ci])) { tryPlay(ci); return; }
      selIdx = ci; sfx.click(); if (touch && !needsTarget(B.hand[ci])) say("Oynamak için karta tekrar dokun ya da yukarı dokun."); return; }
    if (selIdx >= 0) { const e = enemyAt(x, y); if (needsTarget(B.hand[selIdx])) { if (e) tryPlay(selIdx, e); else selIdx = -1; } else if (y < 420) tryPlay(selIdx); else selIdx = -1; }
  }
  function enemyAt(x, y) { for (const e of alive()) { const hh = hOf(e); if (Math.abs(x - e.x) < Math.max(55, hh * .4) && y < e.y + 30 && y > e.y - hh - 40) return e; } return null; }
  function handLayout() { const n = B.hand.length, w = 116, sp = n > 1 ? Math.min(w + 6, 600 / (n - 1)) : 0, x0 = 480 - (sp * (n - 1)) / 2 - w / 2; return B.hand.map((c, i) => ({ x: x0 + i * sp, y: 438, w, a: (i - (n - 1) / 2) * .03 })); }
  function cardAt(x, y) { if (!B || !B.hand.length) return -1; const L = handLayout(); for (let i = L.length - 1; i >= 0; i--) { const l = L[i], lift = (i === selIdx || i === hoverCard) ? 40 : 0; if (x >= l.x && x <= l.x + l.w && y >= l.y - lift && y <= H) return i; } return -1; }

  /* ---------- güncelleme ---------- */
  function update(dt) {
    clock += dt; tipT -= dt; shake = Math.max(0, shake - dt);
    heroAnim.lunge = Math.max(0, heroAnim.lunge - dt); heroAnim.swing = Math.max(0, heroAnim.swing - dt * 4); heroAnim.hurt = Math.max(0, (heroAnim.hurt || 0) - dt);
    for (const f of floats) f.t += dt; floats = floats.filter((f) => f.t < 1.1);
    for (const p of parts) { p.life -= dt; if (!p.slash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; } } parts = parts.filter((p) => p.life > 0);
    if (B) { for (const e of B.enemies) { e.hurt = Math.max(0, e.hurt - dt); e.act = Math.max(0, (e.act || 0) - dt); if (e.dead) e.fade = Math.max(0, e.fade - dt * 1.5); }
      if (Q.length) { Q[0].t -= dt; if (Q[0].t <= 0) { const q = Q.shift(); q.fn(); } } }
    if (scene === "battle" && B) { hoverCard = lastType === "mouse" ? cardAt(mouse.x, mouse.y) : -1; const e = enemyAt(mouse.x, mouse.y); hoverEn = e ? B.enemies.indexOf(e) : -1; }
  }

  /* ---------- çizim ---------- */
  const ACTBG = { 1: ["#3A4A6A", "#1E2440", "#5A6A8A"], 2: ["#3A2A5A", "#1A1230", "#5A4A7A"], 3: ["#6A2A2A", "#2A1010", "#8A4A3A"] };
  let bgCache = {};
  function battleBg(act) {
    if (bgCache[act]) return bgCache[act]; const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); const [a, b, br] = ACTBG[act];
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 2; for (let r = 0; r < 12; r++) { const y = 40 + r * 32; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); for (let k = 0; k < 14; k++) { const xx = k * 72 + (r % 2) * 36; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 32); x.stroke(); } }
    x.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < 40; i++) x.fillRect(rnd(0, W), rnd(40, 320), rnd(20, 60), rnd(8, 20));
    for (const tx of [90, 870]) { x.fillStyle = "#3A2A1A"; x.fillRect(tx - 6, 150, 12, 40); const r2 = x.createRadialGradient(tx, 140, 4, tx, 140, 120); r2.addColorStop(0, act === 3 ? "rgba(255,120,60,.5)" : act === 2 ? "rgba(180,120,255,.4)" : "rgba(255,200,120,.45)"); r2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = r2; x.fillRect(tx - 120, 20, 240, 240); }
    const fg = x.createLinearGradient(0, 326, 0, H); fg.addColorStop(0, br); fg.addColorStop(1, b); x.fillStyle = fg; x.fillRect(0, 326, W, 274); x.fillStyle = "rgba(0,0,0,.25)"; for (let k = 0; k < 16; k++) x.fillRect(k * 64, 326, 2, 274); x.fillRect(0, 326, W, 3);
    if (act === 3) { x.fillStyle = "rgba(255,90,40,.25)"; for (let i = 0; i < 30; i++) x.fillRect(rnd(0, W), rnd(340, 600), rnd(10, 40), 3); }
    bgCache[act] = c; return c;
  }
  let mapBg = null;
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); hits = [];
    if (scene === "title" || !R) { ctx.drawImage(battleBg(1), 0, 0); return; }
    if (scene === "battle" && B) drawBattle(); else drawMap();
    if (tipT > 0 && tipText) drawTip();
  }
  function txt(s, x, y, size, col, al, stroke) { ctx.font = "700 " + size + "px Rubik, sans-serif"; ctx.textAlign = al || "center"; ctx.textBaseline = "middle"; if (stroke !== false) { ctx.lineWidth = Math.max(3, size * .2); ctx.strokeStyle = "rgba(15,8,25,.9)"; ctx.lineJoin = "round"; ctx.strokeText(s, x, y); } ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function drawTip() { ctx.font = "600 16px Rubik, sans-serif"; const lines = A.wrap(ctx, tipText, 520); const w = Math.min(560, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30), hh = lines.length * 22 + 14, x = 480 - w / 2, y = scene === "battle" ? 398 - hh : 52; ctx.globalAlpha = Math.min(1, tipT * 2); ctx.fillStyle = "rgba(255,248,236,.95)"; A.RR(ctx, x, y, w, hh, 12); ctx.fill(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#2A1E3A"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; lines.forEach((l, i) => ctx.fillText(l, 480, y + 18 + i * 22)); ctx.globalAlpha = 1; }
  function topBar() {
    ctx.fillStyle = "rgba(15,8,25,.78)"; ctx.fillRect(0, 0, W, 42);
    // can
    ctx.save(); ctx.translate(22, 21); ctx.beginPath(); ctx.moveTo(0, 9); ctx.bezierCurveTo(-14, 0, -8, -12, 0, -4); ctx.bezierCurveTo(8, -12, 14, 0, 0, 9); ctx.fillStyle = "#E8303A"; ctx.fill(); ctx.restore(); txt(R.hp + "/" + R.maxHp, 40, 21, 17, "#FF8A8A", "left");
    A.C(ctx, 140, 21, 9, "#FFD23F", 2); txt(String(R.gold), 155, 21, 17, "#FFE14A", "left");
    // iksirler
    R.potions.forEach((k, i) => { const x = 230 + i * 34; A.C(ctx, x, 21, 14, "rgba(255,255,255,.1)"); if (k) { A.potion(ctx, POTIONS[k].col, x, 23, .7); hits.push({ x: x - 15, y: 4, w: 30, h: 34, fn: () => potionClick(i), tip: POTIONS[k].n + ": " + POTIONS[k].d }); } });
    // tılsımlar
    R.relics.forEach((k, i) => { const x = 350 + i * 30; A.relicIcon(ctx, RELICS[k].g, x, 21, .8); hits.push({ x: x - 14, y: 4, w: 28, h: 34, fn: () => say(RELICS[k].n + ": " + RELICS[k].d), tip: RELICS[k].n + ": " + RELICS[k].d }); });
    txt("Kat " + R.act + " · " + (R.row + 1) + "/" + (ROWS + 1), 800, 21, 15, "#E8DAFF");
    ctx.fillStyle = "#5B3FA8"; A.RR(ctx, 878, 6, 74, 30, 8); ctx.fill(); txt("Deste " + R.deck.length, 915, 21, 13, "#fff", "center", false); hits.push({ x: 878, y: 6, w: 74, h: 30, fn: () => { deckBack = null; showDeck(); } });
  }
  function potionClick(i) { const k = R.potions[i]; if (!k) return; if (scene !== "battle" || !B) { say(POTIONS[k].n + ": " + POTIONS[k].d + " (Savaşta kullanılır.)"); return; } const a = alive(); usePotion(i, a[clamp(tgtIdx, 0, a.length - 1)]); }
  function drawMap() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ACTBG[R.act][0]); g.addColorStop(1, ACTBG[R.act][1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // kule silüeti
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(80, 40, 800, 560); ctx.fillStyle = "rgba(255,255,255,.03)"; for (let r = 0; r < 18; r++) for (let k = 0; k < 12; k++) ctx.fillRect(84 + k * 66 + (r % 2) * 33, 44 + r * 32, 62, 28);
    const nodes = Object.values(R.map), av = new Set(available().map((n) => n.id));
    // yollar
    for (const n of nodes) for (const k of n.to) { const m = R.map[k]; const on = n.id === R.pos && av.has(k); ctx.strokeStyle = on ? "#FFE14A" : "rgba(255,255,255,.25)"; ctx.lineWidth = on ? 4 : 2.5; ctx.setLineDash(on ? [] : [6, 7]); ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke(); } ctx.setLineDash([]);
    const ICON = { B: "swords", L: "skull", E: "?", S: "bag", C: "fire", T: "chest" };
    for (const n of nodes) {
      const isAv = av.has(n.id), past = R.pos && n.r <= R.row && n.id !== R.pos, here = n.id === R.pos;
      if (n.t === "boss") { const r = 46 + (isAv ? Math.sin(clock * 4) * 3 : 0); A.C(ctx, n.x, n.y, r, isAv ? "#8A2A3A" : "#4A2030", 4); ctx.save(); ctx.beginPath(); ctx.arc(n.x, n.y, r - 4, 0, TAU); ctx.clip(); const bk = ENC[R.act].boss[0]; A.monster(ctx, EN[bk].art, n.x, n.y + 40, 70 / A.MON_H[EN[bk].art], clock); ctx.restore(); txt(EN[ENC[R.act].boss[0]].n, n.x + 90, n.y, 18, "#FFB0B0", "left"); continue; }
      const r = isAv ? 24 + Math.sin(clock * 5) * 2 : 21; A.C(ctx, n.x, n.y, r, here ? "#FFD23F" : isAv ? "#FFF8EC" : past ? "#6A5A7A" : "#C8BCD8", 3);
      if (isAv) { ctx.strokeStyle = "rgba(255,225,74," + (.5 + .4 * Math.sin(clock * 5)) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(n.x, n.y, r + 6, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = past ? .5 : 1; mapIcon(n.t, n.x, n.y); ctx.globalAlpha = 1;
    }
    // efsane
    const leg = [["B", "Savaş"], ["L", "Elit"], ["E", "Olay"], ["S", "Dükkân"], ["C", "Kamp"], ["T", "Hazine"]]; leg.forEach(([t, n], i) => { const y = 80 + i * 40; A.C(ctx, 40, y, 15, "#FFF8EC", 2); ctx.save(); ctx.translate(40, y); ctx.scale(.7, .7); mapIcon(t, 0, 0); ctx.restore(); txt(n, 62, y, 13, "#E8DAFF", "left"); });
    topBar();
    if (!R.pos) txt("Başlangıç noktası seç", 480, 586, 16, "#FFE14A");
  }
  function mapIcon(t, x, y) {
    if (t === "B") A.glyph(ctx, "swords", x, y, .55); else if (t === "L") A.glyph(ctx, "skull", x, y + 2, .7); else if (t === "S") A.relicIcon(ctx, "bag", x, y, .95); else if (t === "C") A.glyph(ctx, "fire", x, y, .6); else if (t === "T") { ctx.fillStyle = "#B8862E"; A.RR(ctx, x - 13, y - 8, 26, 18, 3); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#FFD23F"; ctx.fillRect(x - 3, y - 3, 6, 6); }
    else txt("?", x, y + 1, 22, "#9B59D0", "center", false);
  }
  function statusChips(st, x, y, blk) {
    const list = []; if (blk > 0) list.push(["blk", blk]); for (const k of ["str", "weak", "vuln", "poison", "thorns"]) if (st[k] > 0) list.push([k, st[k]]);
    const COL = { blk: "#4D8AE0", str: "#FF8A3D", weak: "#9B9B9B", vuln: "#C85AE8", poison: "#5AC04A", thorns: "#3F8A2E" }, LBL = { blk: "Blok: hasarı emer, tur başında sıfırlanır.", str: "Güç: saldırılar daha çok vurur.", weak: "Zayıf: %25 az hasar verir.", vuln: "Kırılgan: %50 fazla hasar alır.", poison: "Zehir: her tur başında can kaybettirir.", thorns: "Diken: vuranlara hasar verir." };
    const x0 = x - list.length * 17; list.forEach(([k, n], i) => { const cx = x0 + i * 34 + 17; A.C(ctx, cx, y, 13, COL[k], 2); txt(String(n), cx, y + 1, 13, "#fff", "center", false); hits.push({ x: cx - 13, y: y - 13, w: 26, h: 26, fn: () => say(LBL[k]), tip: LBL[k] }); });
  }
  function hpBar(x, y, w, hp, max, blk) { ctx.fillStyle = "rgba(0,0,0,.6)"; A.RR(ctx, x - w / 2, y, w, 14, 7); ctx.fill(); ctx.fillStyle = blk > 0 ? "#4D8AE0" : "#E8303A"; A.RR(ctx, x - w / 2 + 2, y + 2, Math.max(0, (w - 4) * hp / max), 10, 5); ctx.fill(); txt(hp + "/" + max, x, y + 7, 12, "#fff"); if (blk > 0) { A.glyph(ctx, "shield", x - w / 2 - 10, y + 7, .45); txt(String(blk), x - w / 2 - 10, y + 6, 12, "#fff", "center", false); } }
  function drawBattle() {
    const sx = shake > 0 ? rnd(-6, 6) * shake * 3 : 0; ctx.save(); ctx.translate(sx, 0);
    ctx.drawImage(battleBg(R.act), 0, 0);
    // kahraman
    const hx = 210 + (heroAnim.lunge > 0 ? Math.sin(heroAnim.lunge / .25 * Math.PI) * 40 : 0);
    if (B.p.blk > 0) { ctx.strokeStyle = "rgba(120,190,255,.5)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(210, 226, 80, 125, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = heroAnim.hurt > 0 ? .6 + .4 * Math.sin(clock * 60) : 1; A.hero(ctx, R.hero, hx, 334, .95, clock, { swing: heroAnim.swing > 0 ? -Math.sin(heroAnim.swing * Math.PI) * 1.2 : 0 }); ctx.globalAlpha = 1;
    hpBar(210, 348, 140, R.hp, R.maxHp, B.p.blk); statusChips(B.p.st, 210, 382, 0);
    // düşmanlar
    const sel = selIdx >= 0 ? B.hand[selIdx] : null, aimTarget = sel && needsTarget(sel);
    alive().forEach((e, i) => { if (i === tgtIdx && lastType !== "mouse" && B.playerTurn) { ctx.strokeStyle = "rgba(255,225,74,.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, e.y + 4, 70, 14, 0, 0, TAU); ctx.stroke(); } });
    for (const e of B.enemies) {
      if (e.dead && e.fade <= 0) continue; const hh = hOf(e); const sc = hh / A.MON_H[e.art];
      ctx.globalAlpha = e.dead ? e.fade : 1; const ox = e.hurt > 0 ? Math.sin(e.hurt * 50) * 6 : 0, oy = e.act > 0 ? -Math.sin(e.act / .4 * Math.PI) * 14 : 0;
      if (aimTarget && hoverEn === B.enemies.indexOf(e) && !e.dead) { ctx.fillStyle = "rgba(255,90,74,.25)"; ctx.beginPath(); ctx.ellipse(e.x, e.y, 80, 18, 0, 0, TAU); ctx.fill(); }
      A.monster(ctx, e.art, e.x + ox - (e.act > 0 ? Math.sin(e.act / .4 * Math.PI) * 30 : 0), e.y + oy, sc, clock + e.x, { big: e.big });
      if (e.hurt > 0) { ctx.globalAlpha = e.hurt; ctx.fillStyle = "rgba(255,80,60,.3)"; ctx.beginPath(); ctx.ellipse(e.x, e.y - hh / 2, hh * .4, hh * .55, 0, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1; if (e.dead) continue;
      hpBar(e.x, e.y + 14, 120, e.hp, e.max, e.blk); statusChips(e.st, e.x, e.y + 48, 0);
      // niyet
      const m = e.move, iy = e.y - hh - 34 + Math.sin(clock * 3) * 3; A.intentIcon(ctx, m.i, e.x - (m.dmg ? 14 : 0), iy);
      if (m.dmg) { const d = calcDmg(e, B.p, m.dmg); txt(d + (m.hits > 1 ? "×" + m.hits : ""), e.x + 14, iy + 2, 18, "#FFE0D0", "left"); }
      txt(e.n, e.x, e.y + 76 + (Object.values(e.st).some((v) => v > 0) ? 0 : -26), 13, "#E8DAFF");
      const desc = intentDesc(e, m); hits.push({ x: e.x - 30, y: iy - 18, w: 60, h: 36, fn: () => say(e.n + ": " + desc), tip: desc });
    }
    // parçacıklar
    for (const p of parts) { if (p.slash) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = p.life / .25; ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(50, 0); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1; } else { ctx.globalAlpha = Math.min(1, p.life * 2); A.C(ctx, p.x, p.y, p.s, p.c); ctx.globalAlpha = 1; } }
    for (const f of floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1); txt(f.s, f.x, f.y - f.t * 50, 24, f.col); ctx.globalAlpha = 1; }
    ctx.restore();
    // alt arayüz
    // enerji
    ctx.save(); ctx.translate(72, 470); ctx.shadowColor = "#FFD23F"; ctx.shadowBlur = B.en > 0 ? 20 : 0; A.C(ctx, 0, 0, 34, B.en > 0 ? "#FFB020" : "#6A5A4A", 4); ctx.shadowBlur = 0; A.C(ctx, 0, 0, 25, B.en > 0 ? "#FFD23F" : "#8A7A6A"); txt(B.en + "/" + B.maxEn, 0, 1, 22, "#3A2410", "center", false); ctx.restore();
    // desteler
    pile(58, 556, B.draw.length, "Çekme"); pile(902, 556, B.disc.length, "Atılan");
    // tur bitir
    const canEnd = B.playerTurn && !Q.length; ctx.fillStyle = canEnd ? "#FF8A3D" : "#6A5A6A"; A.RR(ctx, 812, 448, 132, 48, 14); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke(); txt(canEnd ? "Turu bitir" : "Düşman turu", 878, 472, 17, "#fff"); hits.push({ x: 812, y: 448, w: 132, h: 48, fn: endTurn });
    // el
    const L = handLayout(); const order = L.map((_, i) => i).filter((i) => i !== selIdx && i !== hoverCard); if (hoverCard >= 0 && hoverCard !== selIdx) order.push(hoverCard); if (selIdx >= 0) order.push(selIdx);
    const bigSel = selIdx >= 0 && lastType !== "mouse";
    for (const i of order) { const l = L[i], ci = B.hand[i]; if (!ci) continue; if (bigSel && i === selIdx) { const bw = 180, bx = 120, by = 122; A.card(ctx, cardVis(ci, { forB: true, ok: playable(ci), glow: true }), bx, by, bw); if (!needsTarget(ci)) { hits.push({ x: bx, y: by, w: bw, h: bw * 1.42, fn: () => tryPlay(selIdx) }); txt("Oynamak için dokun", bx + bw / 2, by - 14, 15, "#FFE14A"); } continue; } const up = i === selIdx || i === hoverCard; ctx.save(); ctx.translate(l.x + l.w / 2, l.y + (up ? -40 : 0)); ctx.rotate(up ? 0 : l.a); ctx.scale(up ? 1.12 : 1, up ? 1.12 : 1); A.card(ctx, cardVis(ci, { forB: true, ok: playable(ci), glow: i === selIdx }), -l.w / 2, 0, l.w); ctx.restore(); }
    if (B.hand.length && B.turn === 1 && R.floor <= 1) L.forEach((l, i) => { if (i < 10) txt(String((i + 1) % 10), l.x + 12, l.y - 8, 11, "rgba(255,255,255,.6)", "center", false); });
    // hedef oku
    if (sel && aimTarget) { const l = L[selIdx]; const tx = hoverEn >= 0 ? B.enemies[hoverEn].x : mouse.x, ty = hoverEn >= 0 ? B.enemies[hoverEn].y - hOf(B.enemies[hoverEn]) / 2 : mouse.y; if (lastType === "mouse" || hoverEn >= 0) { ctx.strokeStyle = "#FFE14A"; ctx.lineWidth = 5; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(l.x + l.w / 2, l.y - 40); ctx.quadraticCurveTo((l.x + tx) / 2, Math.min(l.y, ty) - 80, tx, ty); ctx.stroke(); ctx.setLineDash([]); } else txt("Bir düşmana dokun", 480, 370, 20, "#FFE14A"); }
    topBar();
    // tooltip (fare)
    if (lastType === "mouse") { const h2 = hits.find((q) => q.tip && mouse.x >= q.x && mouse.x <= q.x + q.w && mouse.y >= q.y && mouse.y <= q.y + q.h); if (h2) tooltip(h2.tip, mouse.x, mouse.y); }
  }
  function intentDesc(e, m) { const p = []; if (m.dmg) p.push(calcDmg(e, B.p, m.dmg) + (m.hits > 1 ? "×" + m.hits : "") + " hasar vuracak"); if (m.blk) p.push(m.blk + " blok alacak"); if (m.str) p.push("güçlenecek"); if (m.heal) p.push("iyileşecek"); if (m.weak) p.push("seni zayıflatacak"); if (m.vuln) p.push("seni kırılgan yapacak"); if (m.poison) p.push(m.poison + " zehir verecek"); return p.join(", ") + "."; }
  function pile(x, y, n, label) { for (let k = 2; k >= 0; k--) { ctx.fillStyle = k ? "#3A2A5A" : "#5B3FA8"; A.RR(ctx, x - 22 + k * 3, y - 30 - k * 3, 44, 60, 6); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); } txt(String(n), x, y, 18, "#fff"); txt(label, x, y + 40, 11, "#C8B8E8", "center", false); }
  function tooltip(s, x, y) { ctx.font = "600 13px Rubik, sans-serif"; const lines = A.wrap(ctx, s, 240), w = Math.min(260, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 20), hh = lines.length * 17 + 10; const tx = clamp(x + 14, 4, W - w - 4), ty = clamp(y + 14, 4, H - hh - 4); ctx.fillStyle = "rgba(255,248,236,.97)"; A.RR(ctx, tx, ty, w, hh, 8); ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#2A1E3A"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; lines.forEach((l, i) => ctx.fillText(l, tx + 10, ty + 14 + i * 17)); }

  /* ---------- menü ---------- */
  const muteBtn = $("mute");
  function setMute(m) { muted = m; muteBtn.setAttribute("aria-pressed", m ? "true" : "false"); muteBtn.setAttribute("aria-label", m ? "Sesi aç" : "Sesi kapat"); if (master) master.gain.value = m ? 0 : 1; try { localStorage.setItem(SAVE + ":mute", m ? "1" : "0"); } catch (e) {} }
  setMute(muted); muteBtn.onclick = () => { audio(); setMute(!muted); };
  $("menuBtn").onclick = () => { audio(); if (scene === "battle" && !confirm("Ana menüye dön? Savaş baştan başlar ama maceran kayıtlı kalır.")) return; saveRun(); showTitle(); };
  $("deckBtn").onclick = () => { audio(); if (!R) return; if (!panel.hidden) { deckBack = null; } showDeck(); };
  addEventListener("pagehide", saveRun);

  /* ---------- ölçek ve döngü ---------- */
  const stage = $("stage"), screen = $("screen");
  function fit() { const w = screen.clientWidth, hh = screen.clientHeight; if (!w || !hh) return; let sw = w, sh = w * H / W; if (sh > hh) { sh = hh; sw = hh * W / H; } stage.style.width = Math.floor(sw) + "px"; stage.style.height = Math.floor(sh) + "px"; stage.style.setProperty("--fs", clamp(sw / 56, 10, 17).toFixed(1) + "px"); stage.style.setProperty("--k", (sw / W).toFixed(3)); }
  addEventListener("resize", fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(screen); fit();
  let last = performance.now();
  function frame(t) { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!fast) update(dt); draw(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  showTitle();

  window.__kk = { get R() { return R; }, set R(v) { R = v; }, get B() { return B; }, get scene() { return scene; }, newRun, enterNode, available, playCard, endTurn, flush, update, draw, setFast(v) { fast = v; }, startBattle, vals, cardText, BYID, alive, get Q() { return Q; }, nextAct, showMap, click, panel: () => !panel.hidden, META: () => META, usePotion, genMap };
})();
