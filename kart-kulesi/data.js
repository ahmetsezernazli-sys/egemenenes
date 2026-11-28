/* Kart Kulesi — veriler: kartlar, düşmanlar, tılsımlar, iksirler, olaylar */
window.KK = (function () {
  "use strict";
  // t: a=saldırı s=beceri p=güç · r: 0 başlangıç 1 sık 2 nadir 3 efsane · h: k=şövalye m=büyücü
  // x: değerler · u: yükseltilmiş değerler (x ile birleşir) · g: çizim simgesi
  const CARDS = [
    // ---- Şövalye ----
    { id: "vurus", n: "Vuruş", h: "k", r: 0, t: "a", cost: 1, tgt: 1, g: "sword", x: { dmg: 6 }, u: { dmg: 9 } },
    { id: "savunma", n: "Savunma", h: "k", r: 0, t: "s", cost: 1, g: "shield", x: { blk: 5 }, u: { blk: 8 } },
    { id: "kalkandarbe", n: "Kalkan Darbesi", h: "k", r: 0, t: "a", cost: 1, tgt: 1, g: "bash", x: { sp: "blockdmg" }, u: { cost: 0 }, txt: "Bloğun kadar hasar ver." },
    { id: "agir", n: "Ağır Darbe", h: "k", r: 1, t: "a", cost: 2, tgt: 1, g: "hammer", x: { dmg: 14 }, u: { dmg: 19 } },
    { id: "ikili", n: "İkili Vuruş", h: "k", r: 1, t: "a", cost: 1, tgt: 1, g: "swords", x: { dmg: 5, hits: 2 }, u: { dmg: 7 } },
    { id: "supurme", n: "Süpürme", h: "k", r: 1, t: "a", cost: 1, g: "sweep", x: { dmg: 8, all: 1 }, u: { dmg: 11 } },
    { id: "siper", n: "Siper", h: "k", r: 1, t: "s", cost: 1, g: "shield", x: { blk: 7, draw: 1 }, u: { blk: 10 } },
    { id: "hucum", n: "Hücum", h: "k", r: 1, t: "a", cost: 0, tgt: 1, g: "boot", x: { dmg: 3, vuln: 1 }, u: { dmg: 5, vuln: 2 } },
    { id: "kukreme", n: "Kükreme", h: "k", r: 1, t: "s", cost: 1, g: "roar", x: { weak: 2, all: 1 }, u: { weak: 3 } },
    { id: "firtina", n: "Kılıç Fırtınası", h: "k", r: 1, t: "a", cost: 2, g: "swords", x: { dmg: 4, hits: 4, rnd: 1 }, u: { dmg: 5 } },
    { id: "demirduvar", n: "Demir Duvar", h: "k", r: 1, t: "s", cost: 2, g: "wall", x: { blk: 13 }, u: { blk: 18 } },
    { id: "ofke", n: "Öfke", h: "k", r: 2, t: "p", cost: 1, g: "fist", x: { str: 2 }, u: { str: 3 } },
    { id: "zirhusta", n: "Zırh Ustası", h: "k", r: 2, t: "p", cost: 1, g: "armor", x: { pw: "blk_end", pv: 4 }, u: { pv: 6 }, txt: "Her tur sonunda {pv} blok kazan." },
    { id: "dikenli", n: "Dikenli Zırh", h: "k", r: 2, t: "p", cost: 1, g: "thorn", x: { thorns: 3 }, u: { thorns: 5 } },
    { id: "nara", n: "Savaş Narası", h: "k", r: 2, t: "s", cost: 0, g: "horn", x: { draw: 2, ex: 1 }, u: { draw: 3 } },
    { id: "sarsici", n: "Sarsıcı Darbe", h: "k", r: 2, t: "a", cost: 2, tgt: 1, g: "hammer", x: { dmg: 10, vuln: 2, weak: 2 }, u: { dmg: 14 } },
    { id: "ruzgar", n: "İkinci Rüzgâr", h: "k", r: 2, t: "s", cost: 1, g: "wind", x: { en: 2, ex: 1 }, u: { cost: 0 } },
    { id: "kalkanyuru", n: "Kalkanla Yürü", h: "k", r: 2, t: "s", cost: 1, g: "shield", x: { blk: 6, vuln: 1, all: 1 }, u: { blk: 9 } },
    { id: "kahraman", n: "Kahraman Darbesi", h: "k", r: 3, t: "a", cost: 3, tgt: 1, g: "bigsword", x: { dmg: 30 }, u: { dmg: 40 } },
    { id: "sinirsiz", n: "Sınırsız Güç", h: "k", r: 3, t: "p", cost: 2, g: "crown", x: { pw: "str_turn", pv: 1 }, u: { cost: 1 }, txt: "Her tur başında +{pv} güç." },
    { id: "kale", n: "Kale", h: "k", r: 3, t: "s", cost: 2, g: "castle", x: { sp: "dblblock" }, u: { cost: 1 }, txt: "Bloğunu ikiye katla." },
    { id: "kanbedeli", n: "Kan Bedeli", h: "k", r: 3, t: "s", cost: 0, g: "drop", x: { hpLoss: 3, en: 2, draw: 2 }, u: { draw: 3 } },
    // ---- Büyücü ----
    { id: "kivilcim", n: "Kıvılcım", h: "m", r: 0, t: "a", cost: 1, tgt: 1, g: "spark", x: { dmg: 7 }, u: { dmg: 10 } },
    { id: "kalkanbuyu", n: "Kalkan Büyüsü", h: "m", r: 0, t: "s", cost: 1, g: "bubble", x: { blk: 6 }, u: { blk: 9 } },
    { id: "zehirsisi", n: "Zehir Sisi", h: "m", r: 0, t: "s", cost: 1, g: "cloud", x: { poison: 4, all: 1 }, u: { poison: 6 } },
    { id: "atestopu", n: "Ateş Topu", h: "m", r: 1, t: "a", cost: 2, tgt: 1, g: "fire", x: { dmg: 16 }, u: { dmg: 21 } },
    { id: "hancer", n: "Zehirli Hançer", h: "m", r: 1, t: "a", cost: 1, tgt: 1, g: "dagger", x: { dmg: 5, poison: 4 }, u: { dmg: 7, poison: 5 } },
    { id: "buzkalkan", n: "Buz Kalkanı", h: "m", r: 1, t: "s", cost: 1, g: "ice", x: { blk: 8 }, u: { blk: 11 } },
    { id: "bilgelik", n: "Bilgelik", h: "m", r: 1, t: "s", cost: 1, g: "book", x: { draw: 2 }, u: { draw: 3 } },
    { id: "yildirim", n: "Yıldırım", h: "m", r: 1, t: "a", cost: 1, tgt: 1, g: "bolt", x: { dmg: 11 }, u: { dmg: 15 } },
    { id: "zehirbulut", n: "Zehir Bulutu", h: "m", r: 1, t: "s", cost: 2, g: "cloud", x: { poison: 6, all: 1 }, u: { poison: 8 } },
    { id: "ayna", n: "Ayna", h: "m", r: 1, t: "s", cost: 1, g: "mirror", x: { blk: 4, draw: 1 }, u: { blk: 7 } },
    { id: "hizli", n: "Hızlı Büyü", h: "m", r: 1, t: "a", cost: 0, tgt: 1, g: "spark", x: { dmg: 4, draw: 1 }, u: { dmg: 6 } },
    { id: "zehrikatla", n: "Zehri Katla", h: "m", r: 2, t: "s", cost: 1, tgt: 1, g: "flask", x: { sp: "dblpoison", ex: 1 }, u: { cost: 0 }, txt: "Hedefin zehrini ikiye katla." },
    { id: "manakaynak", n: "Mana Kaynağı", h: "m", r: 2, t: "p", cost: 3, g: "orb", x: { pw: "en_turn", pv: 1, cost: 2 }, u: { cost: 1 }, txt: "Her tur +{pv} enerji." },
    { id: "buyuzirh", n: "Büyü Zırhı", h: "m", r: 2, t: "p", cost: 1, g: "bubble", x: { pw: "blk_start", pv: 3 }, u: { pv: 5 }, txt: "Her tur başında {pv} blok kazan." },
    { id: "meteor", n: "Meteor", h: "m", r: 2, t: "a", cost: 3, g: "meteor", x: { dmg: 22, all: 1 }, u: { dmg: 30 } },
    { id: "zehirusta", n: "Zehir Ustası", h: "m", r: 2, t: "p", cost: 1, g: "skull", x: { pw: "poison_all", pv: 2 }, u: { pv: 3 }, txt: "Her tur başında tüm düşmanlara {pv} zehir." },
    { id: "kartdans", n: "Kart Dansı", h: "m", r: 2, t: "s", cost: 0, g: "cards", x: { draw: 3, en: 1, ex: 1 }, u: { draw: 4 } },
    { id: "karadelik", n: "Kara Delik", h: "m", r: 3, t: "a", cost: 2, g: "hole", x: { dmg: 8, vuln: 2, all: 1 }, u: { dmg: 12 } },
    { id: "olumcul", n: "Ölümcül Zehir", h: "m", r: 3, t: "s", cost: 2, tgt: 1, g: "skull", x: { poison: 12 }, u: { poison: 17 } },
    { id: "hasat", n: "Ruh Hasadı", h: "m", r: 3, t: "a", cost: 1, tgt: 1, g: "scythe", x: { sp: "harvest", mul: 2 }, u: { mul: 3 }, txt: "Hedefin zehrinin {mul} katı hasar ver." },
    { id: "zamanbukum", n: "Zaman Bükümü", h: "m", r: 3, t: "s", cost: 1, g: "clock", x: { draw: 3, en: 2, ex: 1 }, u: { cost: 0 } }
  ];
  const BYID = {}; CARDS.forEach((c) => BYID[c.id] = c);
  const STARTER = { k: ["vurus", "vurus", "vurus", "vurus", "vurus", "savunma", "savunma", "savunma", "savunma", "kalkandarbe"], m: ["kivilcim", "kivilcim", "kivilcim", "kivilcim", "kivilcim", "kalkanbuyu", "kalkanbuyu", "kalkanbuyu", "kalkanbuyu", "zehirsisi"] };
  const HEROES = {
    k: { n: "Şövalye", hp: 80, relic: "madalya", desc: "Güçlü vuruşlar, kalın zırh ve güç birikimi." },
    m: { n: "Büyücü", hp: 75, relic: "kristal", desc: "Zehir, büyü ve çok kart çekme." }
  };

  // düşman hamleleri: i: atk/def/buf/dbf/mix · dmg, hits, blk, str, weak, vuln, poison(oyuncuya), heal, summon
  const EN = {
    balcik: { n: "Balçık", hp: [14, 18], art: "slime", s: .8, moves: [{ i: "atk", dmg: 6 }, { i: "mix", dmg: 3, weak: 1 }], ai: [0, 1, 0, 0, 1] },
    dbalcik: { n: "Dev Balçık", hp: [34, 40], art: "slime", s: 1.2, moves: [{ i: "atk", dmg: 10 }, { i: "dbf", weak: 2 }, { i: "atk", dmg: 7, hits: 2 }], ai: [1, 0, 2, 0, 2] },
    yarasa: { n: "Yarasa", hp: [10, 13], art: "bat", s: .8, moves: [{ i: "atk", dmg: 3, hits: 2 }, { i: "atk", dmg: 6 }], ai: [0, 1] },
    goblin: { n: "Goblin", hp: [22, 26], art: "goblin", s: 1, moves: [{ i: "atk", dmg: 8 }, { i: "buf", blk: 6, str: 1 }, { i: "atk", dmg: 11 }], ai: [0, 1, 2] },
    mantar: { n: "Mantar", hp: [24, 28], art: "shroom", s: 1, moves: [{ i: "dbf", vuln: 2 }, { i: "atk", dmg: 7 }, { i: "atk", dmg: 7 }], ai: [0, 1, 2] },
    orksef: { n: "Ork Şefi", hp: [76, 82], art: "orc", s: 1.3, elite: 1, moves: [{ i: "buf", str: 3, blk: 10 }, { i: "atk", dmg: 14 }, { i: "atk", dmg: 6, hits: 2 }], ai: [0, 1, 2, 1, 2] },
    golem: { n: "Dev Golem", hp: [130, 130], art: "golem", s: 1.55, boss: 1, moves: [{ i: "def", blk: 16 }, { i: "atk", dmg: 20 }, { i: "atk", dmg: 6, hits: 3 }, { i: "mix", dmg: 8, weak: 2 }, { i: "buf", str: 2 }], ai: [0, 1, 3, 2, 4, 1, 2, 3] },
    iskelet: { n: "İskelet", hp: [32, 36], art: "skeleton", s: 1, moves: [{ i: "atk", dmg: 10 }, { i: "mix", dmg: 6, blk: 8 }], ai: [0, 1, 0, 1, 1] },
    orumcek: { n: "Örümcek", hp: [26, 30], art: "spider", s: .9, moves: [{ i: "mix", dmg: 5, poison: 3 }, { i: "atk", dmg: 4, hits: 2 }], ai: [0, 1] },
    haydut: { n: "Haydut", hp: [36, 40], art: "bandit", s: 1, moves: [{ i: "atk", dmg: 12 }, { i: "mix", dmg: 7, vuln: 2 }, { i: "def", blk: 12 }], ai: [1, 0, 2, 0] },
    hayalet: { n: "Hayalet", hp: [30, 34], art: "ghost", s: 1, moves: [{ i: "atk", dmg: 7, hits: 2 }, { i: "mix", blk: 10, weak: 1 }], ai: [0, 1] },
    gargoyl: { n: "Gargoyl", hp: [112, 120], art: "gargoyle", s: 1.3, elite: 1, moves: [{ i: "def", blk: 18 }, { i: "atk", dmg: 18 }, { i: "atk", dmg: 5, hits: 4 }, { i: "buf", str: 3 }], ai: [0, 1, 2, 3, 1, 2] },
    karasov: { n: "Kara Şövalye", hp: [215, 215], art: "darkknight", s: 1.5, boss: 1, moves: [{ i: "buf", str: 3, blk: 14 }, { i: "atk", dmg: 16 }, { i: "atk", dmg: 6, hits: 3 }, { i: "mix", dmg: 11, vuln: 2, weak: 2 }, { i: "def", blk: 25 }], ai: [0, 1, 2, 3, 4, 1, 2, 3] },
    lav: { n: "Lav Ruhu", hp: [50, 56], art: "lava", s: 1.1, moves: [{ i: "atk", dmg: 14 }, { i: "buf", str: 2 }, { i: "atk", dmg: 8, hits: 2 }], ai: [1, 0, 2] },
    yilan: { n: "Kristal Yılan", hp: [46, 50], art: "snake", s: 1.1, moves: [{ i: "atk", dmg: 6, hits: 3 }, { i: "mix", dmg: 6, poison: 3 }], ai: [1, 0, 0] },
    karabuyu: { n: "Kara Büyücü", hp: [44, 48], art: "warlock", s: 1, moves: [{ i: "dbf", weak: 2, vuln: 2 }, { i: "atk", dmg: 17 }, { i: "def", blk: 14, heal: 8 }], ai: [0, 1, 2, 1] },
    minotor: { n: "Minotor", hp: [160, 170], art: "minotaur", s: 1.4, elite: 1, moves: [{ i: "buf", str: 4 }, { i: "atk", dmg: 26 }, { i: "atk", dmg: 8, hits: 3 }, { i: "def", blk: 20 }], ai: [0, 1, 2, 3, 1, 2] },
    ejderkral: { n: "Ejderha Kral", hp: [290, 290], art: "dragon", s: 1.6, boss: 1, moves: [{ i: "buf", str: 3, blk: 20 }, { i: "atk", dmg: 26 }, { i: "atk", dmg: 5, hits: 5 }, { i: "mix", dmg: 12, poison: 5, weak: 2 }, { i: "def", blk: 30, heal: 15 }], ai: [0, 2, 1, 3, 4, 2, 1, 3] }
  };
  const ENC = {
    1: { easy: [["balcik", "balcik"], ["yarasa", "yarasa"], ["goblin"], ["mantar"]], hard: [["dbalcik"], ["goblin", "yarasa"], ["mantar", "balcik"], ["yarasa", "yarasa", "yarasa"], ["balcik", "balcik", "balcik"]], elite: [["orksef"]], boss: ["golem"] },
    2: { easy: [["iskelet"], ["orumcek", "orumcek"], ["hayalet"]], hard: [["haydut", "orumcek"], ["iskelet", "hayalet"], ["haydut", "haydut"], ["orumcek", "orumcek", "orumcek"]], elite: [["gargoyl"]], boss: ["karasov"] },
    3: { easy: [["lav"], ["yilan"]], hard: [["karabuyu", "yilan"], ["lav", "karabuyu"], ["yilan", "yilan"], ["lav", "lav"]], elite: [["minotor"]], boss: ["ejderkral"] }
  };

  // tılsımlar
  const RELICS = {
    madalya: { n: "Cesaret Madalyası", d: "Her savaştan sonra 6 can kazan.", g: "medal", start: 1 },
    kristal: { n: "Mana Kristali", d: "İlk turda +1 enerji. Her tur başında tüm düşmanlara 1 zehir.", g: "crystal", start: 1 },
    elma: { n: "Altın Elma", d: "Maksimum can +10.", g: "apple" },
    bilezik: { n: "Çelik Bilezik", d: "Savaşa 10 blokla başla.", g: "bracelet" },
    tuy: { n: "Ateş Tüyü", d: "Savaşa +1 güçle başla.", g: "feather" },
    gozluk: { n: "Bilge Gözlük", d: "İlk turda 2 kart fazla çek.", g: "glasses" },
    zehirdis: { n: "Zehirli Diş", d: "Verdiğin her zehir +1 artar.", g: "fang" },
    kolye: { n: "Diken Kolye", d: "Savaşa 3 dikenle başla.", g: "necklace" },
    ugur: { n: "Uğur Böceği", d: "Savaşlardan %30 fazla altın.", g: "bug" },
    kumsaati: { n: "Kum Saati", d: "Her 3. turda +1 enerji.", g: "hourglass" },
    rune: { n: "Kalkan Rünü", d: "Tur sonunda 10'a kadar bloğun kalır.", g: "rune" },
    kese: { n: "Para Kesesi", d: "Dükkânda her şey %25 ucuz.", g: "bag" },
    top: { n: "Kristal Küre", d: "Kart ödüllerinde 4 seçenek.", g: "ball" },
    yay: { n: "Avcı Yayı", d: "Her savaşta ilk saldırın 2 kat vurur.", g: "bow" },
    sifa: { n: "Şifa Otu", d: "Kamp ateşinde 15 can fazla iyileş.", g: "herb" },
    enerji: { n: "Enerji Taşı", d: "Her tur +1 enerji.", g: "gem", boss: 1 },
    kitap: { n: "Kadim Kitap", d: "Her tur 1 kart fazla çek.", g: "book", boss: 1 },
    ejderkalp: { n: "Ejder Kalbi", d: "Maksimum can +25, canın dolar.", g: "heart", boss: 1 }
  };
  const POTIONS = {
    can: { n: "Can İksiri", d: "20 can kazan.", col: "#E8463F" },
    guc: { n: "Güç İksiri", d: "+2 güç.", col: "#FF8A3D" },
    ates: { n: "Ateş İksiri", d: "Bir düşmana 20 hasar.", col: "#FFB020", tgt: 1 },
    blok: { n: "Blok İksiri", d: "12 blok kazan.", col: "#4DA3FF" },
    enerji: { n: "Enerji İksiri", d: "+2 enerji.", col: "#FFD23F" },
    zehir: { n: "Zehir İksiri", d: "Bir düşmana 9 zehir.", col: "#5AD07A", tgt: 1 }
  };
  const EVENTS = [
    { id: "cesme", n: "Gizemli Çeşme", d: "Kulenin duvarından parıldayan bir su akıyor. Sıcacık ve ışıl ışıl.", ch: [{ n: "İç (canın tamamen dolar)", fx: "healfull" }, { n: "Şişeye doldur (rastgele iksir)", fx: "potion" }] },
    { id: "kedi", n: "Tüccar Kedi", d: "Şapkalı bir kedi sırt çantasını açıyor: “Miyav! 45 altına sürpriz tılsım?”", ch: [{ n: "45 altın ver (rastgele tılsım)", fx: "buyrelic", cost: 45 }, { n: "Teşekkürler, geç", fx: "none" }] },
    { id: "kutuphane", n: "Eski Kütüphane", d: "Tozlu raflarda parlayan üç kitap var. Birini okuyabilirsin ya da biraz dinlenebilirsin.", ch: [{ n: "Bir kitap oku (3 karttan birini seç)", fx: "cardpick" }, { n: "Dinlen (15 can)", fx: "heal15" }] },
    { id: "sandik", n: "Lanetli Sandık", d: "Altınla dolu bir sandık… ama kilidinden mor dumanlar çıkıyor.", ch: [{ n: "Aç (+90 altın, 9 can kaybet)", fx: "cursedgold" }, { n: "Dokunma", fx: "none" }] },
    { id: "demirci", n: "Cüce Demirci", d: "“Kartlarını bana ver, onları güçlendireyim!” diyor cüce, örsünü tıklatarak.", ch: [{ n: "Rastgele 2 kartı yükselt", fx: "upgrade2" }, { n: "Bir kartı desteden çıkar", fx: "remove" }] },
    { id: "heykel", n: "Konuşan Heykel", d: "Taş heykel gözlerini açıyor: “Cesaretini göster, ödülünü al.”", ch: [{ n: "Savaş (zor bir dövüş, sonra tılsım)", fx: "fightrelic" }, { n: "Saygıyla eğil ve geç (+5 maks can)", fx: "maxhp5" }] }
  ];
  return { CARDS, BYID, STARTER, HEROES, EN, ENC, RELICS, POTIONS, EVENTS };
})();
