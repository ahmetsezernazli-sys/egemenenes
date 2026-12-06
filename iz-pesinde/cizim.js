/* İz Peşinde · çizimler (window.Cz) */
(() => {
  "use strict";
  const TAU = Math.PI * 2, FONT = "Fredoka, 'Trebuchet MS', sans-serif";
  const circ = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
  const ell = (c, x, y, a, b, f, rot = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fill(); };
  const poly = (c, p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
  const line = (c, p, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.stroke(); };
  const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const arc = (c, x, y, r, a, b, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
  const shade = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return "rgb(" + f(n >> 16) + "," + f(n >> 8 & 255) + "," + f(n & 255) + ")"; };
  const glow = (c, x, y, r, col, a = 1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.save(); c.globalAlpha *= a; c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };

  // ---------- hazineler (yarıçap 1 birim) ----------
  const LOOT = {
    firin: ["Fırın", "Altın Simit"], pasta: ["Pastane", "Dev Pasta"], saat: ["Saat Kulesi", "Kule Saati"], muze: ["Müze", "Ünlü Tablo"], oyuncak: ["Oyuncakçı", "Dev Ayıcık"], kitap: ["Kütüphane", "Masal Kitabı"], cicek: ["Çiçekçi", "Nadir Lale"], muzik: ["Müzik Evi", "Eski Gramofon"], kumbara: ["Banka", "Koca Kumbara"], dondurma: ["Dondurmacı", "Dört Toplu Külah"], harita: ["Kaptan Evi", "Deniz Haritası"], balik: ["Balıkhane", "Altın Balık Heykeli"], fener: ["Deniz Feneri", "Fenerin Lambası"], gemi: ["Tersane", "Maket Gemi"], teleskop: ["Gözlemevi", "Büyük Teleskop"], kure: ["Hediyelikçi", "Kar Küresi"], kupa: ["Spor Salonu", "Şampiyonluk Kupası"], film: ["Sinema", "Film Makarası"], tac: ["Kuyumcu", "Parlak Taç"],
  };
  function icon(c, k, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); const L = (p, col, w) => line(c, p, col, w);
    switch (k) {
      case "firin": arc(c, 0, 0, .6, 0, TAU, "#B86A1E", .42); arc(c, 0, -.03, .6, 0, TAU, "#E9A13B", .28); for (let i = 0; i < 9; i++) circ(c, Math.cos(i * .7) * .6, Math.sin(i * .7) * .6, .06, "#FFF0C8"); break;
      case "pasta": rr(c, -.8, .1, 1.6, .65, .1, "#F7C9D6"); rr(c, -.55, -.4, 1.1, .55, .1, "#FFF3DC"); c.fillStyle = "#E85A86"; c.fillRect(-.8, .1, 1.6, .16); for (let i = -2; i < 3; i++) circ(c, i * .32, .28, .12, "#E85A86"); c.fillStyle = "#E85A86"; c.fillRect(-.55, -.4, 1.1, .12); L([0, -.42, 0, -.72], "#5AA9E6", .12); circ(c, 0, -.84, .11, "#FFC93C"); break;
      case "saat": circ(c, 0, 0, .85, "#C98A2B"); circ(c, 0, 0, .68, "#FFF8E4"); L([0, 0, 0, -.45], "#3A3350", .12); L([0, 0, .3, .16], "#3A3350", .12); for (let i = 0; i < 4; i++) circ(c, Math.cos(i * TAU / 4) * .56, Math.sin(i * TAU / 4) * .56, .06, "#3A3350"); break;
      case "muze": rr(c, -.85, -.68, 1.7, 1.36, .08, "#C98A2B"); c.fillStyle = "#8FD0F0"; c.fillRect(-.68, -.5, 1.36, 1); circ(c, .35, -.2, .17, "#FFD95A"); poly(c, [-.68, .5, -.2, -.1, .2, .5], "#4E9A5B"); poly(c, [-.1, .5, .3, .08, .68, .5], "#3C7F52"); break;
      case "oyuncak": for (const q of [-1, 1]) { circ(c, q * .48, -.55, .25, "#A86B38"); circ(c, q * .48, -.55, .13, "#E8B98A"); } circ(c, 0, -.1, .68, "#BF7E45"); ell(c, 0, .14, .32, .25, "#F0CFA5"); circ(c, 0, .04, .1, "#3A2418"); for (const q of [-1, 1]) circ(c, q * .26, -.22, .09, "#3A2418"); poly(c, [-.35, .6, 0, .72, .35, .6, .35, .9, 0, .78, -.35, .9], "#E5484D"); break;
      case "kitap": poly(c, [0, -.45, .85, -.62, .85, .5, 0, .68], "#3F6FC4"); poly(c, [0, -.45, -.85, -.62, -.85, .5, 0, .68], "#335BA6"); poly(c, [0, -.4, .72, -.55, .72, .38, 0, .54], "#FFF8E8"); poly(c, [0, -.4, -.72, -.55, -.72, .38, 0, .54], "#F2E6CC"); for (let i = 0; i < 3; i++) { L([.14, -.2 + i * .2, .58, -.3 + i * .2], "#B7A98A", .06); L([-.14, -.2 + i * .2, -.58, -.3 + i * .2], "#B7A98A", .06); } break;
      case "cicek": L([0, .9, 0, .05], "#3F9A4A", .14); poly(c, [0, .7, .5, .15, .1, .85], "#4DB35A"); c.fillStyle = "#E5484D"; c.beginPath(); c.moveTo(-.48, -.7); c.quadraticCurveTo(-.6, .2, 0, .22); c.quadraticCurveTo(.6, .2, .48, -.7); c.lineTo(.2, -.35); c.lineTo(0, -.85); c.lineTo(-.2, -.35); c.closePath(); c.fill(); poly(c, [-.16, -.36, 0, -.78, .16, -.36, 0, .15], "#FF8A7A"); break;
      case "muzik": rr(c, -.7, .35, 1.4, .45, .08, "#8A5128"); ell(c, -.1, .34, .5, .13, "#2E2A3C"); L([.2, .3, .3, -.1], "#C98A2B", .12); c.fillStyle = "#F0B53A"; c.beginPath(); c.moveTo(.3, 0); c.quadraticCurveTo(.2, -.5, -.6, -.85); c.quadraticCurveTo(.2, -1.1, .85, -.5); c.quadraticCurveTo(.7, -.1, .3, 0); c.fill(); ell(c, .1, -.72, .75, .26, "#C9861F", .35); break;
      case "kumbara": ell(c, 0, .05, .8, .58, "#F49BB0"); for (const q of [-.45, .35]) rr(c, q, .45, .22, .38, .06, "#DB7C94"); poly(c, [.2, -.45, .5, -.8, .55, -.35], "#DB7C94"); ell(c, .75, .08, .17, .22, "#DB7C94"); circ(c, .42, -.12, .08, "#3A2430"); rr(c, -.3, -.56, .45, .1, .04, "#8A3A52"); circ(c, -.08, -.78, .2, "#FFCB3A"); break;
      case "dondurma": poly(c, [-.36, .02, .36, .02, 0, .98], "#D89A4E"); circ(c, -.28, -.12, .33, "#F79BB5"); circ(c, .28, -.12, .33, "#FFF1CE"); circ(c, 0, -.42, .33, "#9BDDB4"); circ(c, 0, -.74, .24, "#8A5A3A"); circ(c, .08, -.96, .1, "#E5484D"); break;
      case "harita": rr(c, -.8, -.55, 1.6, 1.1, .06, "#EBD3A0"); rr(c, -.95, -.65, .26, 1.3, .12, "#C9A466"); rr(c, .69, -.65, .26, 1.3, .12, "#C9A466"); c.setLineDash([.14, .14]); L([-.45, .28, -.1, -.1, .2, .12, .42, -.2], "#8A5128", .08); c.setLineDash([]); L([.3, -.35, .55, -.1], "#E5484D", .12); L([.55, -.35, .3, -.1], "#E5484D", .12); break;
      case "balik": poly(c, [-.4, 0, -.95, -.45, -.95, .45], "#E09A1E"); ell(c, .1, 0, .7, .44, "#FFC93C"); poly(c, [-.1, -.35, .3, -.75, .4, -.3], "#E09A1E"); arc(c, .28, 0, .35, 2.2, 4.1, "#E09A1E", .07); circ(c, .5, -.1, .09, "#3A2418"); break;
      case "fener": rr(c, -.38, -.4, .76, .95, .08, "#FFE98A"); rr(c, -.5, .5, 1, .24, .06, "#4A4460"); rr(c, -.5, -.58, 1, .2, .06, "#4A4460"); arc(c, 0, -.6, .32, Math.PI, TAU, "#4A4460", .12); L([-.38, -.4, -.38, .5], "#4A4460", .09); L([.38, -.4, .38, .5], "#4A4460", .09); ell(c, 0, .12, .15, .26, "#FF9A2E"); break;
      case "gemi": poly(c, [-.85, .3, .85, .3, .55, .78, -.55, .78], "#9A5B2E"); L([0, .3, 0, -.9], "#5E3A1E", .1); poly(c, [.07, -.82, .07, .16, .72, .16], "#FFF6E0"); poly(c, [-.07, -.6, -.07, .16, -.55, .16], "#F0DFC0"); poly(c, [0, -.92, .3, -.82, 0, -.72], "#E5484D"); break;
      case "teleskop": c.save(); c.rotate(-.5); rr(c, -.7, -.22, .7, .4, .06, "#6A7CC0"); rr(c, 0, -.3, .75, .56, .06, "#8FA2E8"); rr(c, .68, -.35, .16, .66, .05, "#FFCB3A"); c.restore(); L([0, .1, -.4, .9], "#5E4A3A", .12); L([0, .1, .4, .9], "#5E4A3A", .12); L([0, .1, 0, .9], "#5E4A3A", .1); break;
      case "kure": circ(c, 0, -.15, .72, "#BFE6F8"); poly(c, [-.3, .25, 0, -.5, .3, .25], "#3E9A5E"); ell(c, 0, .36, .6, .18, "#fff"); for (const q of [[-.4, -.3], [.4, -.15], [.15, -.62], [-.2, -.55]]) circ(c, q[0], q[1], .06, "#fff"); rr(c, -.62, .45, 1.24, .4, .1, "#A8452E"); arc(c, 0, -.15, .55, 3.6, 4.4, "rgba(255,255,255,.8)", .09); break;
      case "kupa": arc(c, -.5, -.4, .26, 0, TAU, "#D9991F", .12); arc(c, .5, -.4, .26, 0, TAU, "#D9991F", .12); c.fillStyle = "#FFC93C"; c.beginPath(); c.moveTo(-.52, -.8); c.lineTo(.52, -.8); c.quadraticCurveTo(.5, .2, 0, .25); c.quadraticCurveTo(-.5, .2, -.52, -.8); c.fill(); rr(c, -.1, .2, .2, .35, .02, "#D9991F"); rr(c, -.42, .52, .84, .28, .06, "#7A4A28"); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(-.32, -.7, .12, .5); break;
      case "film": circ(c, 0, 0, .95, "#2E3450"); circ(c, 0, 0, .8, "#8A94B4"); for (let i = 0; i < 5; i++) circ(c, Math.cos(i * TAU / 5 - 1.57) * .46, Math.sin(i * TAU / 5 - 1.57) * .46, .2, "#D6DCEE"); circ(c, 0, 0, .13, "#D6DCEE"); break;
      case "tac": poly(c, [-.8, .5, -.85, -.45, -.4, .02, 0, -.72, .4, .02, .85, -.45, .8, .5], "#FFC93C"); rr(c, -.8, .42, 1.6, .25, .05, "#D9991F"); circ(c, 0, -.74, .13, "#E5484D"); circ(c, -.84, -.48, .11, "#5AA9E6"); circ(c, .84, -.48, .11, "#5AA9E6"); circ(c, 0, .16, .14, "#E5484D"); break;
    }
    c.restore();
  }

  // ---------- hayvanlar ----------
  const AN = {
    kopek: { f: "#D09757", l: "#F6E3C4", e: "flop", ec: "#8F5C30", coat: "#B58348", cd: "#8C6132", hat: "ded", hc: "#A57843" },
    baykus: { f: "#94724F", l: "#EBD8B4", e: "tuft", coat: "#4A74B4", cd: "#35578C", hat: "ded", hc: "#4A6CA0", bird: 1, bk: "#F2A33A" },
    tavsan: { f: "#EDE9E4", l: "#FFFFFF", e: "long", ec: "#F4B8C0", coat: "#DB564F", cd: "#AE3D3A", hat: "band", hc: "#FFCB3A" },
    kunduz: { f: "#99663C", l: "#DDB98C", e: "round", ec: "#6E4526", coat: "#F08C2E", cd: "#C76A18", hat: "baret", hc: "#FFD23C", teeth: 1 },
    kedi: { f: "#8B94A6", l: "#E9EDF3", e: "tri", ec: "#E8A8B4", coat: "#7D58B8", cd: "#5E3F92", hat: "bere", hc: "#4E3580", strip: 1 },
    fare: { f: "#BDB5B8", l: "#EFE9EA", e: "big", ec: "#F0B4BE", coat: "#3F9E6B", cd: "#2C7A50", hat: "cap", hc: "#2F8458" },
    rakun: { f: "#969DA8", l: "#E9ECF0", e: "round", ec: "#5C626E", mask: "#474C58", thief: 1, tail: "ring" },
    tilki: { f: "#EC7C32", l: "#FFF2E2", e: "tri", ec: "#5A2E1C", cheek: 1, mask: "#2E2A38", thief: 1, tail: "bush" },
    gelincik: { f: "#F2ECDF", l: "#FFFFFF", e: "round", ec: "#E7B9A8", mask: "#2E2A38", thief: 1, tail: "tip" },
    porsuk: { f: "#E9EBEE", l: "#FFFFFF", e: "round", ec: "#3A3E48", badger: 1, mask: "#2E323C", thief: 1, tail: "short" },
    saksagan: { f: "#2C3350", l: "#F4F6FB", e: "none", mask: "#5B6BB8", thief: 1, bird: 1, bk: "#3F4356", tail: "feather" },
    vizon: { f: "#5C3E30", l: "#E3C9AE", e: "round", ec: "#3E281E", mask: "#23182A", thief: 1, tail: "bush", queen: 1 },
  };
  // ayak ortası (0,0), boy yaklaşık 100 birim
  function animal(c, id, x, y, s, o = {}) {
    const a = AN[id], t = o.t || 0, bob = Math.sin(t * 3 + (o.ph || 0)) * 1.2, w = o.walk ? Math.sin(t * 16) : 0; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); if (o.sil) { c.globalAlpha *= 1; }
    const f = a.f, d = shade(f, -.2);
    if (!o.noShadow) ell(c, 0, 0, 27, 7, "rgba(0,0,20,.35)");
    // kuyruk
    c.save(); c.translate(-14, -20); c.rotate(Math.sin(t * 2.4) * .08);
    if (a.tail === "ring") { for (let i = 0; i < 5; i++) circ(c, -5 - i * 5.5, -2 - i * i * 1.5, 8.5 - i * .6, i % 2 ? "#4C525E" : f); }
    else if (a.tail === "bush") { c.fillStyle = f; c.beginPath(); c.moveTo(4, 8); c.quadraticCurveTo(-30, 12, -32, -24); c.quadraticCurveTo(-14, -22, 4, -6); c.fill(); poly(c, [-32, -24, -31, -9, -19, -18], a.queen ? "#8A6450" : a.l); }
    else if (a.tail === "tip") { line(c, [0, 4, -16, 2, -24, -12], f, 8); line(c, [-23, -10, -27, -18], "#3A2E2A", 8); }
    else if (a.tail === "short") ell(c, -7, 4, 9, 6, "#9AA0AA");
    else if (a.tail === "feather") { poly(c, [4, 4, -36, 14, -34, 4, 2, -8], "#232A48"); poly(c, [2, 2, -30, 9, -29, 5, 2, -3], "#3F6FB0"); }
    else if (id === "kunduz") { ell(c, -12, 8, 15, 8, "#5E3C22", .3); line(c, [-20, 5, -6, 13], "#7E5532", 1.5); line(c, [-6, 4, -18, 13], "#7E5532", 1.5); }
    else if (id === "kedi") line(c, [2, 6, -14, 4, -18, -14, -12, -22], f, 6); else if (id === "fare") line(c, [2, 8, -16, 8, -24, -2, -30, 0], "#D9A0A8", 3); else if (id === "kopek") line(c, [2, 4, -12, -6, -14, -16], f, 7); else if (id === "tavsan") circ(c, -4, 6, 8, "#fff");
    c.restore();
    // ayaklar
    for (const q of [-1, 1]) ell(c, q * 9, -4 - Math.max(0, q * w) * 5, 8, 5, a.bird ? a.bk : d);
    // gövde
    if (a.thief) { c.save(); c.beginPath(); c.moveTo(-18, -6); c.quadraticCurveTo(-20, -44, 0, -46); c.quadraticCurveTo(20, -44, 18, -6); c.quadraticCurveTo(0, 0, -18, -6); c.clip(); c.fillStyle = "#F2F2F5"; c.fillRect(-22, -48, 44, 50); c.fillStyle = a.queen ? "#8A3FA0" : "#2E3348"; if (a.queen) c.fillRect(-22, -48, 44, 50); else for (let i = 0; i < 5; i++) c.fillRect(-22, -44 + i * 9.4, 44, 4.8); c.fillStyle = "rgba(0,0,30,.16)"; c.fillRect(8, -48, 14, 50); c.restore(); if (a.queen) { for (let i = -3; i < 4; i++) circ(c, i * 4.2, -37 + (9 - i * i) * .55, 2.4, "#FFF6E8"); poly(c, [-17, -42, -27, -4, -14, -8], "#5E2672"); poly(c, [17, -42, 27, -4, 14, -8], "#5E2672"); } }
    else { c.fillStyle = a.coat; c.beginPath(); c.moveTo(-20, -5); c.quadraticCurveTo(-20, -44, 0, -46); c.quadraticCurveTo(20, -44, 20, -5); c.quadraticCurveTo(0, 1, -20, -5); c.fill(); poly(c, [-10, -44, 0, -24, 10, -44], a.l); poly(c, [-12, -45, -2, -26, -9, -22, -16, -38], a.cd); poly(c, [12, -45, 2, -26, 9, -22, 16, -38], a.cd); c.fillStyle = a.cd; c.fillRect(-19.4, -20, 38.8, 4.5); rr(c, -4, -21.5, 8, 7.5, 1.5, "#FFD670"); line(c, [0, -14, 0, -3], a.cd, 1.6); if (id === "kunduz") { c.fillStyle = "#FFF3A0"; c.fillRect(-19.6, -13, 39.2, 3.4); } }
    // kollar
    const up = o.up ? 1 : 0, ac = a.thief ? (a.queen ? "#7A3490" : "#3C425A") : a.cd;
    line(c, [-16, -34, -23, up ? -48 : -20 + w * 3], ac, 8); circ(c, -23, up ? -51 : -18 + w * 3, 5, a.bird ? f : f); line(c, [16, -34, 23, up ? -48 : -20 - w * 3], ac, 8); circ(c, 23, up ? -51 : -18 - w * 3, 5, f);
    if (o.sack) { c.save(); c.translate(-24, -32); ell(c, -4, 2, 15, 18, "#B89468"); ell(c, 0, 4, 10, 14, "#CBA87C"); line(c, [-2, -14, 6, -10], "#7E5E38", 4); c.restore(); }
    if (o.mag) { c.save(); c.translate(26, -24 - w * 3 - up * 28); line(c, [0, 0, 6, -10], "#7A4A28", 4); circ(c, 11, -18, 10, "#E8B93A"); circ(c, 11, -18, 7.4, "#CDEBFA"); arc(c, 11, -18, 5, 3.5, 4.6, "#fff", 1.6); c.restore(); }
    // baş
    c.translate(0, -66 + bob); if (o.tilt) c.rotate(o.tilt);
    const ear = q => {
      if (a.e === "flop") { c.save(); c.translate(q * 22, -12); c.rotate(q * -.25); ell(c, q * 3, 10, 8, 18, a.ec); c.restore(); }
      else if (a.e === "tri") { poly(c, [q * 8, -20, q * 25, -38, q * 27, -8], f); poly(c, [q * 13, -20, q * 23, -31, q * 24, -13], a.ec); }
      else if (a.e === "long") { c.save(); c.translate(q * 10, -22); c.rotate(q * .18 + Math.sin(t * 2 + q) * .04); ell(c, 0, -18, 7.5, 23, f); ell(c, 0, -17, 4, 17, a.ec); c.restore(); }
      else if (a.e === "round") { circ(c, q * 19, -19, 9.5, f); circ(c, q * 19, -18, 5.6, a.ec); }
      else if (a.e === "big") { circ(c, q * 25, -18, 16, f); circ(c, q * 25, -17, 11, a.ec); }
      else if (a.e === "tuft") poly(c, [q * 8, -22, q * 26, -36, q * 25, -10], shade(f, -.15));
    };
    if (a.e !== "flop") { ear(-1); ear(1); }
    c.fillStyle = f; c.beginPath(); c.ellipse(0, 0, 28, 26, 0, 0, TAU); c.fill(); c.save(); c.clip(); ell(c, 14, 10, 30, 32, "rgba(0,0,30,.07)");
    if (a.strip) for (const q of [-1, 0, 1]) line(c, [q * 8, -28, q * 6, -17], d, 4);
    if (a.badger) { for (const q of [-1, 1]) { c.fillStyle = "#33373F"; c.beginPath(); c.ellipse(q * 12, -4, 6.5, 25, q * .12, 0, TAU); c.fill(); } }
    if (a.cheek) { ell(c, -20, 14, 15, 15, a.l); ell(c, 20, 14, 15, 15, a.l); }
    if (id === "rakun") { ell(c, 0, -14, 30, 7, "#B9BFC8"); }
    if (id === "baykus") { circ(c, -11, 0, 14, a.l); circ(c, 11, 0, 14, a.l); } if (id === "saksagan") ell(c, 0, 22, 22, 13, a.l);
    if (a.mask) { c.fillStyle = a.mask; c.beginPath(); c.moveTo(-30, -9); c.quadraticCurveTo(0, -13, 30, -9); c.lineTo(30, 4); c.quadraticCurveTo(14, 9, 0, 1); c.quadraticCurveTo(-14, 9, -30, 4); c.fill(); }
    c.restore();
    if (a.e === "flop") { ear(-1); ear(1); }
    // yüz
    const bl = (t * .37 + (o.ph || 0)) % 1 > .965 || o.shut, ey = id === "baykus" ? 11 : 10.5;
    for (const q of [-1, 1]) { if (a.mask || a.badger) ell(c, q * ey, -2.5, 5.6, 6, "#fff"); if (bl) line(c, [q * ey - 4, -2, q * ey, 0, q * ey + 4, -2], a.mask ? "#fff" : "#2A2230", 2.2); else if (o.sad) { circ(c, q * ey, -1, 4.2, "#2A2230"); circ(c, q * ey + 1.4, -2.8, 1.6, "#fff"); line(c, [q * ey - q * 5, -11, q * ey + q * 5, -8], "#2A2230", 2); } else { circ(c, q * ey + (o.look || 0) * 1.6, -2, a.mask ? 3.6 : id === "baykus" ? 6 : 4.3, "#2A2230"); circ(c, q * ey + 1.4 + (o.look || 0) * 1.6, -4, 1.6, "#fff"); } }
    if (a.bird) { poly(c, id === "saksagan" ? [-6, 5, 6, 5, 2, 20] : [-5, 5, 5, 5, 0, 15], a.bk); }
    else { ell(c, 0, 11, 12, 8.5, a.l); ell(c, 0, 6.5, 4.4, 3.2, id === "fare" || id === "tavsan" || id === "kedi" ? "#E58A98" : "#2A2230"); if (a.teeth) rr(c, -4, 14, 8, 7, 1.5, "#fff"); if (o.sad) arc(c, 0, 19, 4.5, 3.6, 5.8, "#2A2230", 1.8); else { arc(c, -3.2, 11.5, 3.2, .2, 2.6, "#2A2230", 1.7); arc(c, 3.2, 11.5, 3.2, .5, 2.9, "#2A2230", 1.7); } if (a.teeth) line(c, [0, 14.5, 0, 20], "#CFC6BC", 1); if (id === "kedi" || id === "fare" || id === "tavsan") for (const q of [-1, 1]) { line(c, [q * 13, 10, q * 24, 8], "rgba(60,50,70,.45)", 1); line(c, [q * 13, 13, q * 24, 14], "rgba(60,50,70,.45)", 1); } }
    for (const q of [-1, 1]) ell(c, q * 19, 9, 4.5, 3, "rgba(240,110,120,.3)");
    // şapka
    const h = a.hc; if (a.hat === "ded") { c.fillStyle = h; c.beginPath(); c.moveTo(-23, -14); c.quadraticCurveTo(-22, -40, 0, -41); c.quadraticCurveTo(22, -40, 23, -14); c.quadraticCurveTo(0, -22, -23, -14); c.fill(); ell(c, 0, -15, 31, 5.5, shade(h, -.25)); ell(c, 0, -17, 25, 4.5, h); line(c, [0, -40, 0, -20], shade(h, -.25), 1.6); line(c, [-12, -37, -10, -19], shade(h, -.2), 1.3); line(c, [12, -37, 10, -19], shade(h, -.2), 1.3); circ(c, 0, -41, 3, shade(h, -.25)); }
    else if (a.hat === "band") { c.fillStyle = h; c.beginPath(); c.moveTo(-27, -13); c.quadraticCurveTo(0, -25, 27, -13); c.lineTo(25, -7); c.quadraticCurveTo(0, -18, -25, -7); c.fill(); circ(c, 0, -16, 4, "#E5484D"); }
    else if (a.hat === "baret") { c.fillStyle = h; c.beginPath(); c.moveTo(-24, -15); c.quadraticCurveTo(-22, -42, 0, -42); c.quadraticCurveTo(22, -42, 24, -15); c.fill(); rr(c, -29, -18, 58, 6, 3, shade(h, -.15)); rr(c, -4, -44, 8, 26, 3, shade(h, .3)); }
    else if (a.hat === "bere") { ell(c, -5, -25, 24, 11, h, -.15); line(c, [-5, -35, -3, -40], h, 3); ell(c, 0, -19, 20, 4, shade(h, -.2)); }
    else if (a.hat === "cap") { c.fillStyle = h; c.beginPath(); c.moveTo(-21, -14); c.quadraticCurveTo(-20, -35, 0, -35); c.quadraticCurveTo(20, -35, 21, -14); c.fill(); ell(c, 12, -14, 20, 4.5, shade(h, -.25)); }
    if (a.queen) { poly(c, [-14, -22, -17, -40, -7, -31, 0, -45, 7, -31, 17, -40, 14, -22], "#FFCB3A"); circ(c, 0, -27, 3, "#E5484D"); circ(c, 10.5, -2.5, .1, "#fff"); arc(c, 10.5, -2.5, 8, 0, TAU, "#FFCB3A", 1.8); line(c, [17, 2, 20, 16], "#FFCB3A", 1.2); }
    c.restore();
  }
  const face = (c, id, x, y, r, bg, o = {}) => { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = bg; c.fill(); c.clip(); animal(c, id, x, y + r * 2.02, r / 34, { noShadow: 1, ...o }); c.restore(); };

  // ---------- harita temaları ----------
  const TH = [
    { g0: "#2F5E56", g1: "#234A50", bl: "#3A7060", road: "#8C86A0", edge: "#4E4A68", mid: "#A7A1B8", wall: ["#E7C49A", "#D99A86", "#C9B4D4", "#A9C4B8", "#E3D1B0"], roof: ["#A84E4A", "#8A4A6A", "#4E6A94", "#B86A3E"], tree: "#2F7A58", tr: "#FFC24A", lamp: "rgba(255,196,96,.42)" },
    { g0: "#345A6E", g1: "#2A4860", bl: "#42708A", road: "#A89A8C", edge: "#5E5460", mid: "#C0B2A0", wall: ["#F0D8B0", "#E58E7A", "#8FC0D8", "#F2C46A", "#B8D8B0"], roof: ["#3F6A9A", "#B04E48", "#58698A"], tree: "#35806E", tr: "#6AD0F0", lamp: "rgba(255,206,120,.42)" },
    { g0: "#A9BEDC", g1: "#8AA2C8", bl: "#C3D4EA", road: "#7E86A8", edge: "#5A6288", mid: "#9AA2C0", wall: ["#A8744E", "#8F5E42", "#B98A5E", "#9C6A58"], roof: ["#7A3E3E", "#4E5680", "#6A4A3A"], tree: "#3A6E70", tr: "#FF8A5A", lamp: "rgba(255,186,90,.5)", snow: 1 },
    { g0: "#2C2F55", g1: "#24264A", bl: "#383C68", road: "#5D6088", edge: "#191B38", mid: "#8A8FC0", wall: ["#5A6AA8", "#7A5AA0", "#4E7E9E", "#8A5A86", "#6A74B0"], roof: ["#3A4478", "#503A70"], tree: "#2E7A78", tr: "#FF6AB0", lamp: "rgba(150,180,255,.4)", city: 1 },
  ];
  // yol eğrisi: hafif kıvrım
  const curve = (m, a, b) => { const A = m.N[a], B = m.N[b], s = ((a * 31 + b * 17) % 7 - 3) * 2.6, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy); return [A.x, A.y, (A.x + B.x) / 2 - dy / L * s, (A.y + B.y) / 2 + dx / L * s, B.x, B.y]; };
  const onC = (q, t) => { const u = 1 - t; return [u * u * q[0] + 2 * u * t * q[2] + t * t * q[4], u * u * q[1] + 2 * u * t * q[3] + t * t * q[5]]; };
  const edgeC = (m, a, b) => { const f = m.E.find(e => e[0] === a && e[1] === b || e[1] === a && e[0] === b); if (!f) return null; const q = curve(m, f[0], f[1]); return f[0] === a ? q : [q[4], q[5], q[2], q[3], q[0], q[1]]; };
  const tramC = (m, a, b) => { const A = m.N[a], B = m.N[b], mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, dx = mx - 372, dy = my - 318, L = Math.hypot(dx, dy) || 1; return [A.x, A.y, mx + dx / L * 34, my + dy / L * 30, B.x, B.y]; };
  const along = (m, a, b) => edgeC(m, a, b) || (m.tram[a].includes(b) ? tramC(m, a, b) : [m.N[a].x, m.N[a].y, (m.N[a].x + m.N[b].x) / 2, (m.N[a].y + m.N[b].y) / 2, m.N[b].x, m.N[b].y]);
  const stroke = (c, q, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]); c.stroke(); };

  const WATER = { kasaba: y => [0, 0], liman: 1 };
  const streamX = y => 330 + Math.sin(y * .011) * 70 + y * .12; // Çınarlı deresi (x, y'ye göre)
  const inWater = (mi, x, y) => mi === 0 ? Math.abs(x - streamX(y)) < 17 : mi === 1 ? y > 506 + Math.sin(x * .02) * 8 : mi === 2 ? Math.hypot((x - 464) / 62, (y - 268) / 50) < 1 : false;

  function house(c, x, y, w, h, wall, roof, R, T) {
    ell(c, x + 3, y, w * .62, 5, "rgba(0,0,30,.3)"); const hh = h * .58;
    if (T.city) { rr(c, x - w / 2, y - h, w, h, 2, wall); c.fillStyle = "rgba(0,0,30,.22)"; c.fillRect(x + w * .22, y - h, w * .28, h); c.fillStyle = roof; c.fillRect(x - w / 2 - 1.5, y - h - 3, w + 3, 5); const cols = Math.max(2, w / 9 | 0), rows = h / 10 | 0; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { c.fillStyle = R() < .55 ? (R() < .3 ? "#9FE8FF" : "#FFE08A") : "#2A2C52"; c.fillRect(x - w / 2 + 3.5 + i * (w - 5) / cols, y - h + 5 + j * 9.6, 4.6, 5.6); } if (R() < .4) { line(c, [x, y - h - 3, x, y - h - 13], "#8A90C0", 1.4); circ(c, x, y - h - 14, 1.8, "#FF5A6A"); } return; }
    c.fillStyle = wall; c.fillRect(x - w / 2, y - hh, w, hh); c.fillStyle = "rgba(20,10,50,.18)"; c.fillRect(x + w * .18, y - hh, w * .32, hh);
    poly(c, [x + w * .2, y - h * .98, x + w * .2, y - h * 1.2, x + w * .36, y - h * 1.2, x + w * .36, y - h * .7], shade(roof, -.3));
    poly(c, [x - w / 2 - 4, y - hh + 2, x - w * .28, y - h, x + w * .28, y - h, x + w / 2 + 4, y - hh + 2], roof); poly(c, [x + w * .08, y - h, x + w * .28, y - h, x + w / 2 + 4, y - hh + 2, x + w * .16, y - hh + 2], "rgba(0,0,40,.16)");
    if (T.snow) { poly(c, [x - w / 2 - 5, y - hh - 1, x - w * .28, y - h - 3, x + w * .28, y - h - 3, x + w / 2 + 5, y - hh - 1, x + w * .34, y - hh - 5, x + w * .1, y - hh - 1, x - w * .14, y - hh - 6, x - w * .34, y - hh - 1], "#F4F8FF"); }
    else for (let i = 1; i < 3; i++) line(c, [x - w * .28 - i * w * .07, y - h + i * h * .13, x + w * .28 + i * w * .07, y - h + i * h * .13], "rgba(255,255,255,.12)", 1);
    rr(c, x - 3.5, y - hh * .62, 7, hh * .62, 2, shade(roof, -.35)); for (const q of [-1, 1]) { const on = R() < .75; rr(c, x + q * w * .31 - 4, y - hh * .78, 8, 8, 1.5, on ? "#FFE08A" : "#3A4468"); line(c, [x + q * w * .31, y - hh * .78, x + q * w * .31, y - hh * .78 + 8], "rgba(60,40,60,.5)", 1); }
  }
  function tree(c, x, y, s, T, R) {
    ell(c, x + 2, y, 9 * s, 3.4 * s, "rgba(0,0,30,.28)"); c.fillStyle = "#5A4038"; c.fillRect(x - 1.6 * s, y - 8 * s, 3.2 * s, 8 * s);
    if (T.snow) for (let i = 0; i < 3; i++) { const q = (12 - i * 3) * s, yy = y - 5 * s - i * 8 * s; poly(c, [x - q, yy, x, yy - 13 * s, x + q, yy], T.tree); poly(c, [x - q * .55, yy - 6 * s, x, yy - 13 * s, x + q * .55, yy - 6 * s, x, yy - 4 * s], "#F2F7FF"); }
    else { circ(c, x - 5 * s, y - 13 * s, 7.5 * s, shade(T.tree, -.15)); circ(c, x + 5 * s, y - 13 * s, 7.5 * s, shade(T.tree, -.2)); circ(c, x, y - 18 * s, 9 * s, T.tree); circ(c, x - 3 * s, y - 21 * s, 4 * s, shade(T.tree, .16)); }
  }
  function landmark(c, k, x, y, T) { // 46×54 kutu, taban (x,y)
    ell(c, x + 3, y, 28, 6, "rgba(0,0,30,.34)"); const col = { firin: "#E8B070", pasta: "#F2A8BE", saat: "#B8A890", muze: "#E9E2D2", oyuncak: "#F2C83C", kitap: "#7E9AD0", cicek: "#9AD08A", muzik: "#C08AD0", kumbara: "#C9D2DE", dondurma: "#F9D4DE", harita: "#D0A070", balik: "#8AC8DC", fener: "#F4F0E8", gemi: "#B98A60", teleskop: "#A0A8D8", kure: "#E58A7A", kupa: "#F0A050", film: "#8A4A6A", tac: "#7AC0B8" }[k], rf = shade(col, -.42), sn = T.snow ? "#F4F8FF" : null;
    const door = (w = 10, h = 15) => { rr(c, x - w / 2, y - h, w, h, [5, 5, 0, 0], "#5A3A3A"); circ(c, x + w * .25, y - h * .45, 1, "#FFD670"); }, win = (a, b, w = 8, h = 10) => rr(c, x + a - w / 2, y - b, w, h, 2, "#FFE79A");
    if (k === "saat") { poly(c, [x - 14, y, x - 11, y - 44, x + 11, y - 44, x + 14, y], col); poly(c, [x + 4, y, x + 4, y - 44, x + 11, y - 44, x + 14, y], "rgba(0,0,40,.18)"); poly(c, [x - 15, y - 43, x, y - 66, x + 15, y - 43], "#8A4A4A"); if (sn) poly(c, [x - 9, y - 53, x, y - 66, x + 9, y - 53, x, y - 49], sn); circ(c, x, y - 33, 8.5, "#FFF6DC"); line(c, [x, y - 33, x, y - 38.5], "#3A3350", 1.6); line(c, [x, y - 33, x + 4, y - 31], "#3A3350", 1.6); door(9, 14); }
    else if (k === "fener") { poly(c, [x - 13, y, x - 8, y - 46, x + 8, y - 46, x + 13, y], col); poly(c, [x - 11.4, y - 14, x - 10, y - 26, x + 10, y - 26, x + 11.4, y - 14], "#DB564F"); rr(c, x - 8, y - 58, 16, 12, 2, "#FFE98A"); poly(c, [x - 11, y - 57, x, y - 68, x + 11, y - 57], "#DB564F"); rr(c, x - 12, y - 47, 24, 3, 1, "#4A4460"); door(8, 11); }
    else if (k === "muze" || k === "kumbara") { rr(c, x - 25, y - 4, 50, 5, 1, shade(col, -.15)); c.fillStyle = shade(col, -.25); c.fillRect(x - 21, y - 34, 42, 30); for (let i = 0; i < 4; i++) rr(c, x - 20 + i * 11.6, y - 34, 5.4, 30, 1, col); poly(c, [x - 26, y - 34, x, y - 52, x + 26, y - 34], col); poly(c, [x - 17, y - 36.5, x, y - 47.5, x + 17, y - 36.5], rf); if (sn) line(c, [x - 25, y - 35, x, y - 53, x + 25, y - 35], sn, 4); }
    else if (k === "teleskop") { rr(c, x - 20, y - 26, 40, 26, 2, col); c.fillStyle = "#D6DCF2"; c.beginPath(); c.arc(x, y - 26, 21, Math.PI, TAU); c.fill(); poly(c, [x - 2, y - 47, x + 7, y - 46, x + 12, y - 27, x + 3, y - 27], "#2A2E50"); line(c, [x + 5, y - 38, x + 15, y - 56], "#8FA2E8", 6); door(); win(-13, 20); win(13, 20); }
    else if (k === "gemi") { rr(c, x - 24, y - 30, 48, 30, 2, col); c.fillStyle = rf; c.beginPath(); c.arc(x, y - 29, 25, Math.PI, TAU); c.fill(); c.fillStyle = "#2E3A50"; c.beginPath(); c.arc(x, y - 8, 15, Math.PI, TAU); c.rect(x - 15, y - 8, 30, 8); c.fill(); poly(c, [x - 11, y - 8, x + 11, y - 8, x + 7, y - 1, x - 7, y - 1], "#DB7A3E"); line(c, [x, y - 8, x, y - 20], "#E8D8B8", 1.6); }
    else { // dükkân
      rr(c, x - 23, y - 33, 46, 33, 2, col); c.fillStyle = "rgba(0,0,40,.14)"; c.fillRect(x + 9, y - 33, 14, 33); if (T.city) { rr(c, x - 24, y - 50, 48, 19, 2, rf); for (let i = 0; i < 5; i++) circ(c, x - 19 + i * 9.5, y - 33, 1.7, i % 2 ? "#FFE98A" : "#FF8ACB"); } else poly(c, [x - 28, y - 32, x - 16, y - 51, x + 16, y - 51, x + 28, y - 32], rf); if (sn) poly(c, [x - 28, y - 35, x - 16, y - 54, x + 16, y - 54, x + 28, y - 35, x + 12, y - 40, x, y - 35, x - 13, y - 40], sn);
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#FFF6E8" : shade(col, -.3); c.beginPath(); c.moveTo(x - 24 + i * 8, y - 25); c.lineTo(x - 16 + i * 8, y - 25); c.lineTo(x - 16 + i * 8, y - 18); c.arc(x - 20 + i * 8, y - 18, 4, 0, Math.PI); c.closePath(); c.fill(); } rr(c, x - 20, y - 13, 18, 10, 1.5, "#FFE79A"); rr(c, x + 5, y - 13, 10, 13, [3, 3, 0, 0], "#5A3A3A");
    }
  }

  // ---------- harita ön çizimi ----------
  const cache = {};
  function mapArt(mi) {
    if (cache[mi]) return cache[mi]; const m = Iz.MAPS[mi], T = TH[mi], R = Iz.rnd(m.seed * 101 + 7), S = 2, cv = document.createElement("canvas"); cv.width = 744 * S; cv.height = 600 * S; const c = cv.getContext("2d"); c.scale(S, S);
    const gr = c.createLinearGradient(0, 0, 200, 600); gr.addColorStop(0, T.g0); gr.addColorStop(1, T.g1); c.fillStyle = gr; c.fillRect(0, 0, 744, 600);
    for (let i = 0; i < 90; i++) { c.globalAlpha = .16; ell(c, R() * 744, R() * 600, 20 + R() * 46, 12 + R() * 24, R() < .5 ? T.bl : T.g1); } c.globalAlpha = 1;
    if (!T.city) for (let i = 0; i < 420; i++) { const x = R() * 744, y = R() * 600; if (T.snow) circ(c, x, y, .9, "rgba(255,255,255,.8)"); else line(c, [x, y, x - 1.6, y - 4], "rgba(150,220,170,.22)", 1); }
    else for (let i = 0; i < 46; i++) { const x = R() * 744, y = R() * 600; rr(c, x, y, 30 + R() * 50, 24 + R() * 30, 5, "rgba(80,86,150,.18)"); }
    c.lineCap = "round"; c.lineJoin = "round";
    if (mi === 0) { const st = w => { c.lineWidth = w; c.beginPath(); for (let y = -10; y <= 610; y += 10) y < 0 ? c.moveTo(streamX(y), y) : c.lineTo(streamX(y), y); c.stroke(); }; c.strokeStyle = "#1E3E48"; st(36); c.strokeStyle = "#3C86A8"; st(28); c.strokeStyle = "#5AA8C6"; st(14); for (let i = 0; i < 30; i++) { const y = R() * 600, x = streamX(y) + (R() - .5) * 16; line(c, [x - 4, y, x + 4, y], "rgba(220,245,255,.5)", 1.3); } }
    if (mi === 1) { const sea = (o, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 600); for (let x = 0; x <= 744; x += 8) c.lineTo(x, 500 + o + Math.sin(x * .02) * 8); c.lineTo(744, 600); c.fill(); }; sea(-8, "#D8C296"); sea(0, "#BFE6EE"); sea(5, "#2E7396"); sea(34, "#235E82"); for (let i = 0; i < 46; i++) { const x = R() * 744, y = 520 + R() * 76; arc(c, x, y, 6, .3, 2.8, "rgba(200,240,255,.28)", 1.4); } }
    if (mi === 2) { ell(c, 470, 296, 74, 24, "rgba(60,80,130,.35)"); poly(c, [392, 300, 440, 218, 462, 240, 490, 196, 548, 300], "#6E7FA8"); poly(c, [490, 196, 548, 300, 500, 300, 478, 250], "#54648E"); poly(c, [490, 196, 512, 236, 498, 230, 488, 244, 476, 224], "#fff"); poly(c, [440, 218, 452, 232, 442, 246, 430, 236], "#fff"); for (let i = 0; i < 4; i++) tree(c, 408 + i * 38, 304 + (i % 2) * 5, .8, T, R); }
    // ulaşım hattı
    for (const [a, b] of m.tl) { const q = tramC(m, a, b); if (mi === 0) { stroke(c, q, "rgba(255,194,74,.28)", 11); c.setLineDash([2, 7]); stroke(c, q, "rgba(60,40,40,.75)", 9); c.setLineDash([]); stroke(c, q, "#FFD27A", 1.6); } else if (mi === 1) { stroke(c, q, "rgba(60,150,190,.5)", 13); c.setLineDash([1, 10]); stroke(c, q, "#C8F2FF", 4); c.setLineDash([]); } else if (mi === 2) { stroke(c, q, "rgba(90,50,50,.2)", 8); } else { stroke(c, q, "rgba(255,106,176,.25)", 14); stroke(c, q, "#FF6AB0", 5); c.setLineDash([1, 12]); stroke(c, q, "#fff", 3); c.setLineDash([]); } }
    // yollar
    const Q = m.E.map(e => curve(m, e[0], e[1])), pts = []; for (const q of Q) for (let t = 0; t <= 1; t += .1) pts.push(onC(q, t));
    for (const q of Q) stroke(c, q, T.edge, 22); for (const n of m.N) circ(c, n.x, n.y, 20, T.edge);
    for (const q of Q) { let wet = false; for (let t = .2; t < .85; t += .06) { const p = onC(q, t); if (inWater(mi, p[0], p[1]) && mi < 2) wet = true; } stroke(c, q, T.road, 17); if (wet) { const L = Math.hypot(q[4] - q[0], q[5] - q[1]); for (let t = .08; t < .95; t += 6 / L) { const p = onC(q, t); if (!inWater(mi, p[0], p[1])) continue; const z = onC(q, t + .02), an = Math.atan2(z[1] - p[1], z[0] - p[0]); c.save(); c.translate(p[0], p[1]); c.rotate(an); rr(c, -2.6, -10.5, 5, 21, 1, "#A8754A"); c.fillStyle = "#6E4628"; c.fillRect(-3, -11.5, 6.4, 2.6); c.fillRect(-3, 9, 6.4, 2.6); c.restore(); } } }
    c.setLineDash([5, 8]); for (const q of Q) stroke(c, q, T.mid, 1.6); c.setLineDash([]);
    for (const n of m.N) { circ(c, n.x, n.y, 16.5, T.road); circ(c, n.x, n.y, 13, T.mid); circ(c, n.x, n.y, 11, T.road); }
    // yapılar
    const B = [], free = (x, y, w, h, pad) => { if (x - w / 2 < 6 || x + w / 2 > 734 || y - h < 36 || y > 594) return false; for (const p of pts) if (p[0] > x - w / 2 - pad && p[0] < x + w / 2 + pad && p[1] > y - h - pad + 3 && p[1] < y + pad) return false; for (const n of m.N) if (n.x > x - w / 2 - 20 && n.x < x + w / 2 + 20 && n.y > y - h - 12 && n.y < y + 20) return false; for (const b of B) if (Math.abs(b.x - x) < (b.w + w) / 2 + 3 && y - h < b.y + 2 && y > b.y - b.h - 2) return false; for (let i = -1; i < 2; i++) for (const yy of [y, y - h * .4]) if (inWater(mi, x + i * w / 2, yy)) return false; return true; };
    const LM = {}; m.T.forEach((v, i) => { const n = m.N[v]; let best = null, bs = 1e9; for (let pad = 9; pad >= -12 && !best; pad -= 3) for (let k = 0; k < 900; k++) { const x = n.x + (R() - .5) * 130, y = n.y + (R() - .5) * 150 + 18; if (!free(x, y, 48, 58, pad)) continue; const d = Math.hypot(x - n.x, y - 20 - n.y); if (d < bs) { bs = d; best = { x, y }; } } if (!best) best = { x: n.x, y: Math.max(64, n.y - 14) }; B.push({ ...best, w: 50, h: 60, k: m.lm[i], v }); LM[v] = best; });
    for (let k = 0; k < 2600; k++) { const w = T.city ? 26 + R() * 14 : 30 + R() * 12, h = T.city ? 34 + R() * 34 : 36 + R() * 10, x = R() * 744, y = 50 + R() * 545; if (free(x, y, w, h, 10)) B.push({ x, y, w, h, ho: 1, wc: T.wall[R() * T.wall.length | 0], rc: T.roof[R() * T.roof.length | 0] }); }
    for (let k = 0; k < 2600; k++) { const x = R() * 744, y = 50 + R() * 545, s = .7 + R() * .5; if (free(x, y, 18 * s, 24 * s, 10)) B.push({ x, y, w: 15 * s, h: 22 * s, tree: s }); }
    for (const v of m.T) { const a = m.N[v], b = LM[v]; line(c, [a.x, a.y, b.x, b.y + 2], T.edge, 9); line(c, [a.x, a.y, b.x, b.y + 2], T.mid, 5); circ(c, a.x, a.y, 16.5, T.road); arc(c, a.x, a.y, 14, 0, TAU, "#FFD25A", 3); }
    B.sort((a, b) => a.y - b.y); for (const b of B) b.ho ? house(c, b.x, b.y, b.w, b.h, b.wc, b.rc, R, T) : b.tree ? tree(c, b.x, b.y, b.tree, T, R) : landmark(c, b.k, b.x, b.y, T);
    if (mi === 2) for (const [a, b] of m.tl) { const q = tramC(m, a, b); stroke(c, q, "#4A3A50", 2.2); for (const t of [.25, .5, .75]) { const p = onC(q, t); line(c, [p[0], p[1], p[0], p[1] + 14], "#6A5A70", 2.4); rr(c, p[0] - 5, p[1] - 2, 10, 3, 1, "#FF8A5A"); } }
    if (mi === 1) { for (const [x, y, s] of [[96, 566, 1], [640, 570, 1.15]]) { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [-32, 0, 32, 0, 22, 13, -24, 13], "#E9EEF2"); c.fillStyle = "#DB564F"; c.fillRect(-27, 5, 52, 3); rr(c, -16, -13, 30, 13, 2, "#fff"); for (let i = 0; i < 3; i++) rr(c, -12 + i * 9, -9, 6, 5, 1, "#FFE08A"); rr(c, 0, -23, 8, 10, 1, "#F2A33A"); c.restore(); } }
    // gece ışığı
    c.fillStyle = T.snow ? "rgba(40,48,120,.3)" : "rgba(24,24,76,.2)"; c.globalCompositeOperation = "multiply"; c.fillRect(0, 0, 744, 600); c.globalCompositeOperation = "source-over";
    for (const n of m.N) glow(c, n.x, n.y - 4, 52, T.lamp, .8); for (const b of B) if (b.k) glow(c, b.x, b.y - 18, 46, "rgba(255,190,90,.34)"); else if (b.ho) glow(c, b.x, b.y - 10, 26, "rgba(255,180,80,.2)");
    const vg = c.createRadialGradient(372, 310, 260, 372, 310, 500); vg.addColorStop(0, "rgba(6,6,36,0)"); vg.addColorStop(1, "rgba(6,6,36,.42)"); c.fillStyle = vg; c.fillRect(0, 0, 744, 600);
    // durak ve tünel işaretleri
    for (const v of m.M) { const n = m.N[v]; circ(c, n.x, n.y, 16, "#1E2040"); circ(c, n.x, n.y, 14, T.tr); c.save(); c.translate(n.x, n.y); const k = "#2A2444"; if (mi === 0) { rr(c, -7, -7, 14, 12, 2.5, k); rr(c, -5, -5, 10, 5, 1, "#FFF4D0"); circ(c, -3.5, 6, 1.8, k); circ(c, 3.5, 6, 1.8, k); line(c, [-3, -9, 3, -9], k, 1.6); } else if (mi === 1) { poly(c, [-9, 1, 9, 1, 6, 7, -6, 7], k); rr(c, -5, -5, 9, 6, 1, k); line(c, [2, -5, 2, -9], k, 2.6); } else if (mi === 2) { line(c, [-9, -7, 9, -9], k, 1.8); line(c, [0, -8, 0, -3], k, 1.8); rr(c, -6.5, -3, 13, 10, 3, k); rr(c, -4.5, -1, 9, 4, 1, "#FFE9DC"); } else { c.fillStyle = k; c.font = "700 17px " + FONT; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("M", 0, 1); } c.restore(); }
    m.tp.forEach((pr, k) => { for (const v of pr) { const n = m.N[v], col = k ? "#5AE0C8" : "#C08AFF"; ell(c, n.x, n.y, 15, 13, col); ell(c, n.x, n.y, 12, 10, "#120E26"); for (let i = -1; i < 2; i++) line(c, [n.x + i * 5, n.y - 7, n.x + i * 5, n.y + 7], col, 1.6); } });
    return cache[mi] = { cv, LM };
  }
  function paw(c, x, y, s, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); ell(c, 0, 2, 4.6, 4, col); for (const q of [[-4.6, -2.6], [-1.7, -5.4], [1.7, -5.4], [4.6, -2.6]]) ell(c, q[0], q[1], 1.6, 2.1, col); c.restore(); }
  function star(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }
  window.Cz = { circ, ell, poly, line, rr, arc, shade, glow, icon, LOOT, animal, face, AN, TH, mapArt, along, onC, paw, star, FONT, TAU };
})();
