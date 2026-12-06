# Egemen ve Enes'in Oyunları

Site adresi: **https://egemenenes.com** (GitHub Pages: github.com/ahmetsezernazli-sys/egemenenes, alan adı ve DNS Netlify'da)

Tarayıcıda çalışan oyunlar. Hepsi düz HTML, CSS ve JavaScript. Derleme, sunucu ya da kurulum gerekmez.

## Klasör yapısı

```
Oyunlar/
├── index.html          ← ana sayfa (oyun listesi)
├── BENİ OKU.md
├── ders/               ← Enes'in Çalışma Köşesi (7. sınıf 1. dönem; oyun değil, sayaca girmez)
│   ├── index.html      ← konu özeti · alıştırma · deneme sınavı · yanlışlarım (#/ yolları)
│   ├── style.css
│   ├── app.js          ← uygulama; ilerleme localStorage "ders-calisma"
│   └── data/           ← matematik, fen, turkce, sosyal, ingilizce, din .js
│                         (soru: ["soru", ["doğru", "yanlış"…], 0, "açıklama"]; doğru cevap hep 0. sırada yazılır, uygulama karıştırır)
├── tavsan-kani/        ← her oyun kendi klasöründe (Tavşan Kanı)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── balon-bahcesi/      ← Balon Bahçesi, Egemen için (5 yaş)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── yildiz-devriyesi/   ← Yıldız Devriyesi, Enes için (12 yaş)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── ciftini-bul/        ← Çiftini Bul, ikisi birlikte (2 kişilik hafıza oyunu)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── hava-hokeyi/        ← Hava Hokeyi, ikisi birlikte ya da bilgisayara karşı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── kutu-ustasi/        ← Kutu Ustası, Enes için zekâ oyunu (30 bölüm)
│   ├── index.html
│   ├── style.css
│   ├── levels.js       ← bölüm haritaları ve doğrulanmış çözümleri
│   └── game.js
├── hayvan-treni/       ← Hayvan Treni, Egemen için sayma oyunu (5 yaş)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── bilgi-kupasi/       ← Bilgi Kupası, tüm aile için bilgi yarışması
│   ├── index.html
│   ├── style.css
│   ├── questions.js    ← sorular (yeni soru eklemek için bu dosyayı düzenleyin)
│   └── game.js
├── renkli-ksilofon/    ← Renkli Ksilofon: serbest çal, şarkı öğren, hafıza
│   ├── index.html
│   ├── style.css
│   └── game.js
├── boyama-defteri/     ← Boyama Defteri, Egemen için dokunarak boyama
│   ├── index.html
│   ├── style.css
│   ├── pictures.js     ← boyama resimleri (SVG)
│   └── game.js
├── cati-kosusu/        ← Çatı Koşusu, Enes için sonsuz koşu oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── dort-tas/           ← Dört Taş, iki kişi ya da bilgisayara karşı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── cabuk-bas/          ← Çabuk Bas!, 2-4 kişilik aile hız oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── harf-bahcesi/       ← Harf Bahçesi, Egemen için alfabe öğrenme
│   ├── index.html
│   ├── style.css
│   └── game.js
├── blok-yagmuru/       ← Blok Yağmuru, Enes için düşen bloklar
│   ├── index.html
│   ├── style.css
│   └── game.js
├── ciz-bakalim/        ← Çiz Bakalım!, aile çizim ve pandomim tahmin oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── balik-tutma/        ← Balık Tutma, iki kişilik yarış ya da takım oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── yapboz/             ← Yapboz, Egemen için resimli yapboz
│   ├── index.html
│   ├── style.css
│   └── game.js
├── mars-ussu/          ← Mars Üssü, Enes için kule savunması (30 dalga)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── yilan-merdiven/     ← Yılan Merdiven, 2-4 kişilik aile kutu oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── renk-kazani/        ← Renk Kazanı, Egemen için renk karıştırma
│   ├── index.html
│   ├── style.css
│   └── game.js
├── golf-adasi/         ← Golf Adası, Enes için 9 delikli mini golf (1-4 oyuncu)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← delikler dosyanın başındaki HOLES listesinde
├── gokdelen/           ← Gökdelen, ikisi birlikte kule yapma (takım ya da yarış)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── kizma-birader/      ← Kızma Birader, 2-4 kişilik aile kutu oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── oto-yikama/         ← Oto Yıkama, Egemen için dokunarak araç yıkama
│   ├── index.html
│   ├── style.css
│   └── game.js
├── tilki-macerasi/     ← Tilki Macerası, Enes için 8 bölümlük platform oyunu
│   ├── index.html
│   ├── style.css
│   ├── levels.js       ← bölüm haritaları (harf açıklamaları dosyanın başında)
│   └── game.js
├── ag-kahramani/       ← Ağ Kahramanı, Egemen için süper kahraman oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── dort-islem/         ← Dört İşlem, Enes için hız turu ve hedef sayı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── penalti/            ← Penaltı Atışları, ikisi birlikte ya da bilgisayara karşı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── kart-karnavali/     ← Kart Karnavalı, 2-4 kişilik aile kart oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── tombala/            ← Tombala, 2-6 kişilik aile tombalası
│   ├── index.html
│   ├── style.css
│   └── game.js
├── mancinik/           ← Mancınık Düellosu, ikisi birlikte ya da bilgisayara karşı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── ne-degisti/         ← Ne Değişti?, 1-6 kişilik dikkat oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── kurabiye/           ← Kurabiye Dükkânı, Egemen için mutfak oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── mayin-tarlasi/      ← Mayın Tarlası, Enes için, tahmin gerektirmeyen tahtalar
│   ├── index.html
│   ├── style.css
│   └── game.js
├── el-ele/             ← El Ele Labirent, ikisi birlikte tek topu süren işbirliği oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── domino/             ← Domino, 2-4 kişilik klasik domino
│   ├── index.html
│   ├── style.css
│   └── game.js
├── roket/              ← Roket Atölyesi, Egemen için roket yapıp gezegene uçma
│   ├── index.html
│   ├── style.css
│   └── game.js
├── pist/               ← Pist Rekoru, Enes için tur rekoru ve hayalet araba
│   ├── index.html
│   ├── style.css
│   └── game.js
├── amiral-batti/       ← Amiral Battı, ikisi birlikte ya da bilgisayara karşı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── hayvan-korosu/      ← Hayvan Korosu, tüm aile için sırayla şarkı hafıza oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── sekil-kutusu/       ← Şekil Kutusu, Egemen için şekilleri deliğe yerleştirme
│   ├── index.html
│   ├── style.css
│   └── game.js
├── tugla-kirici/       ← Tuğla Kırıcı, Enes için 8 bölümlük arcade, skor rekoru
│   ├── index.html
│   ├── style.css
│   └── game.js
├── isik-duvari/        ← Işık Duvarı, ikisi birlikte ışık motosikleti düellosu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── bowling/            ← Bowling, tüm aile için 10 çerçevelik sıralı oyun
│   ├── index.html
│   ├── style.css
│   └── game.js
├── sebze-bahcesi/      ← Sebze Bahçesi, Egemen için ek-sula-büyüt-topla
│   ├── index.html
│   ├── style.css
│   └── game.js
├── sudoku/             ← Sudoku, Enes için 4 seviye, süre rekoru
│   ├── index.html
│   ├── style.css
│   └── game.js
├── ucurtma-yarisi/     ← Uçurtma Yarışı, ikisi birlikte gün batımı yarışı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── pisti/              ← Pişti, tüm aile için klasik kart oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── kardan-adam/        ← Kardan Adam, Egemen için yuvarla-koy-süsle
│   ├── index.html
│   ├── style.css
│   └── game.js
├── su-yolu/            ← Su Yolu, Enes için boru çevirme bulmacası
│   ├── index.html
│   ├── style.css
│   └── game.js
├── mangala/            ← Mangala, ikisi birlikte ya da bilgisayara karşı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── bes-zar/            ← Beş Zar, tüm aile için 13 elli zar oyunu
│   ├── index.html
│   ├── style.css
│   └── game.js
├── hayvan-doktoru/     ← Hayvan Doktoru, Egemen için alet seçip iyileştirme
│   ├── index.html
│   ├── style.css
│   └── game.js
├── birlestir/          ← 2048, Enes için kaydır-birleştir, skor rekoru
│   ├── index.html
│   ├── style.css
│   └── game.js
├── dama/               ← Dama, ikisi birlikte ya da bilgisayara karşı
│   ├── index.html
│   ├── style.css
│   └── game.js
├── bal-avi/            ← Bal Avı, tüm aile için şans oyunu (çek ya da dur)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kovanın içeriği dosyanın başındaki BAG listesinde
├── itfaiye/            ← İtfaiye, Egemen için yangın söndürme ve hayvan kurtarma
│   ├── index.html
│   ├── style.css
│   └── game.js         ← binalar dosyanın başındaki BUILDINGS listesinde
├── resim-bulmaca/      ← Resim Bulmaca, Enes için nonogram (5×5, 10×10, 15×15, rastgele)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← resimler dosyanın başındaki PICS listesinde; yeni resim
│                         tahminsiz çözülebilmeli (solveGrid ile kontrol edin)
├── kare-kapmaca/       ← Kare Kapmaca, ikisi birlikte ya da bilgisayara karşı (noktalar ve kutular)
│   ├── index.html
│   ├── style.css
│   └── game.js
├── hizli-goz/          ← Hızlı Göz, tüm aile için ortak resim bulma yarışı (1-4 oyuncu)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← resimler ve sesli adları dosyanın başındaki SYMBOLS listesinde (57 tane)
├── akvaryum/           ← Akvaryum, Egemen için renkli yemle balık besleme, yumurta ve yavrular
│   ├── index.html
│   ├── style.css
│   └── game.js         ← balıklar tarayıcıda saklanır (en çok 10 balık)
├── satranc/            ← Satranç, Enes için bilgisayara karşı (3 seviye) ya da iki kişi
│   ├── index.html
│   ├── style.css
│   └── game.js         ← üstte satranç motoru (hamle üretici perft ile doğrulandı), altta arayüz
├── sumo/               ← Sumo Topları, ikisi birlikte ya da bilgisayara karşı ring itişmesi
│   ├── index.html
│   ├── style.css
│   └── game.js         ← fizik ayarları ve top boyları dosyanın başında
├── dart/               ← Dart, tüm aile için puan avı ya da 301 (1-6 oyuncu)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← halka genişlikleri RING, nişan hızları SPEED, titreme WOBBLE
├── saklambac/          ← Saklambaç, Egemen için saklanan hayvanları bulma (oda ve bahçe)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← saklanma yerleri dosyanın başındaki SCENES listesinde
├── robo-labirent/      ← Robo Labirent, Enes için labirent kovalamacası (skor rekoru)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← labirentler HALVES listesinde (sol yarı yazılır, sağ yarı aynalanır)
├── bilardo/            ← Bilardo, ikisi birlikte ya da bilgisayara karşı (çek-bırak, nişan çizgisi)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← masa ölçüleri, sürtünme ve vuruş gücü dosyanın başında
├── hasat/              ← Hasat Zamanı, tüm aile birlikte karga gelmeden meyve toplar (1-6 oyuncu)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← karga yolu uzunlukları STEPS (simülasyonla dengelendi)
├── ne-giysem/          ← Ne Giysem?, Egemen için hava durumuna göre giyinme
│   ├── index.html
│   ├── style.css
│   └── game.js         ← havalar WEATHERS, kıyafetler ve açıklamaları ITEMS listesinde
├── mucevher-madeni/    ← Mücevher Madeni, Enes için üçlü eşleştirme (20 bölüm, yıldız rekoru)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler LEVELS listesinde (harita: "." kare, "#" delik, "1"/"2" buz;
│                         hedef: score / collect / ice); hamle sayıları otomatik oyuncuyla dengelendi
├── kafa-topu/          ← Kafa Topu, ikisi birlikte yandan futbol (bilgisayara karşı da; süper güç)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← saha ölçüleri dosyanın başında (GOAL_H kale yüksekliği), şut gücü physics() içinde,
│                         bilgisayar seviyeleri aiInput()/setAi() içinde
├── kim-bu/             ← Kim Bu?, tüm aile tahmin oyunu (1-6 oyuncu, bilgisayar rakip, sesli)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← sorular QUESTIONS, isimler NAMES; yüzler her turda makeFaces() ile rastgele üretilir
│                         (24 farklı kişi, her soru en az 3 kişiyi ayırır), yüz çizimi drawFace()
├── boncuk-dizisi/      ← Boncuk Dizisi, Egemen için örüntü (desen) oyunu + serbest kolye modu
│   ├── index.html
│   ├── style.css
│   └── game.js         ← seviyeler GENS listesinde (10 seviye, her biri 3 kolye; sonra karışık),
│                         renk adları COLORS, şekiller SHAPES, hayvanlar ANIMALS
├── korsan-pinball/     ← Korsan Pinball, Enes için pinball (3 top, çarpan, çoklu top, rekor)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← masa duvarları wall(...) çağrılarıyla tanımlı; tamponlar BUMPERS, hedefler TARGETS,
│                         sandık CHEST, paletler FL; yerçekimi GRAV, top kurtarma süresi launch() içinde
├── kivilcim-damla/     ← Kıvılcım ve Damla, ikisi birlikte işbirliği platform oyunu (5 bölüm, kolay mod)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler LEVELS listesinde, 30×17 karo haritalar: # duvar, L lav, W su, G balçık,
│                         r/b elmas, R/B kapı, 1/2 başlangıç, X Y Z K M geçit; plates/levers hangi harfin
│                         hangi geçidi açtığını söyler. Her satır tam 30 karakter olmalı.
├── tavla/              ← Tavla, tüm aile (bilgisayara karşı Kolay/Usta ya da iki kişi; mars; 1/3/5 sayılık maç)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kural motoru: target() tek adım, sequences() bütün yasal diziler (iki zarı kullanma ve
│                         büyük zar kuralı), bilgisayar evaluate()/aiChoose(); Kolay seviye rastgelelik payı aiChoose içinde
├── nokta-nokta/        ← Nokta Nokta, Egemen için noktaları birleştirme (10'a ve 20'ye kadar, çıkartma albümü)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← resimler PICS listesinde: 0–100 koordinatlı dış çizgi noktaları, renk ve deco() süsleri;
│                         20 modunda subdivide() ara nokta ekler (noktalar arası en az 9 birim)
├── ritim-ustasi/       ← Ritim Ustası, Enes için 4 şeritli ritim oyunu (5 telifsiz eser, 3 zorluk, rekor)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← şarkılar SONGS listesinde "nota:vuruş" dizisi olarak (R = sus, accel = hızlanma);
│                         zorluk DIFFS (grid/gap seyreltir, lead düşüş süresi); zamanlama WIN içinde
├── su-balonu/          ← Su Balonu Savaşı, ikisi birlikte arena (bomberman benzeri; bilgisayar rakip, kalkan)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← arena 13×11 (newRound: sandık oranı 0.72, güçlendirici 0.32), FUSE balon süresi,
│                         bilgisayar aiDir(): tehlike haritası dangerMap() + bfs() ile kaçış/hedef seçimi
├── okey/               ← Okey, tüm aile (1-4 oyuncu, boş koltuğa bilgisayar; ıstakada sürükleyerek dizme)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← cover(): seri/per arama (okey jokeri, 12-13-1 serisi), isWin() + isPairsWin() (çifte),
│                         bilgisayar evaluate()/bestDiscard(); gösterge deal() içinde seçilir
├── kim-nerede/         ← Kim Nerede?, Egemen için sınıflandırma (hayvanlar evine, eşyalar yerine; 2→5 yer)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← MODES: yerler (ad, -de/-e hâlleri, arka plan) ve öğeler [emoji, ad, yer];
│                         seviyeler LEVELS (kaç yer açık), tur başına PER_ROUND öğe
├── klavye-ninjasi/     ← Klavye Ninjası, Enes için on parmak klavye (ninja modu + 6 ders, Türkçe Q)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kelimeler WORDS, cümleler SENTENCES, dersler LESSONS, klavye ROWS ve parmak eşlemesi FINGER;
│                         ninja zorluğu pickWord() ve ninjaUpdate() içinde (seviye başına hız ve kelime uzunluğu)
├── boya-kapmaca/       ← Boya Kapmaca, ikisi birlikte bölge boyama (60 sn raund, bilgisayar rakip, büyük fırça)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← alan 24×14, engeller BLOCKS, raund süresi ROUND; güçlendiriciler update() içinde,
│                         bilgisayar aiDir() (BFS ile en değerli boyanmamış kareye gider)
├── turkiye-turu/       ← Türkiye Turu, tüm aile emlak oyunu (2-6 oyuncu, kira, otel, şans kartları, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← tahta S (20 kare, fiyatlar), şans kartları CARDS, START_MONEY ve PASS;
│                         kira rentOf(), bilgisayar kararları aiWantsBuy() ve offerHotel() içinde, Türkçe ekler ek()
├── ordek-yolu/         ← Ördek Yolu, Egemen için trafik ve karşıdan karşıya geçme (6 bölüm, ışıklı ve ışıksız yollar)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler LEVELS (şeritler alttan üste [yön, hız], "m" = refüj, araç aralığı gap), araçlar SPEC;
│                         ışık döngüsü lightTick(), güvenli mi laneSafe() / canGo(), çarpma hitCheck()
├── zindan-kasifi/      ← Zindan Kaşifi, Enes için sıra tabanlı zindan macerası (8 kat, rastgele harita, Kolay/Normal)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← canavarlar MONSTERS (kat aralığı, can, saldırı, savunma, deneyim), eşyalar ITEMS (ağırlık);
│                         harita genFloor(), görüş computeFov(), canavar hamlesi monstersAct(), seviye eşiği needXp()
├── tank-duellosu/      ← Tank Düellosu, ikisi birlikte tank savaşı (seken mermiler, güçlendirici, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← haritalar MAPS (sol yarı blokları, simetriği buildGrid() ekler), güçlendiriciler POWERS; hız SPEED, mermi BSPEED/BOUNCES;
│                         bilgisayar think() (BFS yol, mermiden kaçma, shotHits() sekme denemesi); yardım: 5 can + mermi kıvrılması update() içinde
├── harf-avi/           ← Harf Avı, tüm aile kelime oyunu (2-6 oyuncu, 8 kategori, bilgisayar rakip, harf yardımı)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kelimeler CATS içinde (k = kolay, z = zor), alfabe ABC; puan guess() içinde (harf başına 10, son harf +30);
│                         bilgisayar cpuPick() (kalıba uyan kelimelerdeki en sık harf), yardım startTurn() (2 doğru + 2 yanlış harf parlar)
├── minik-market/       ← Minik Market, Egemen için market oyunu (sayarak ürün toplama, bozuk para sayma, 6 bölüm)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← ürünler GOODS (resim, ad, fiyat), müşteriler ANIMALS, bölümler LEVELS (raf, çeşit, en çok adet, ödeme ve toplam);
│                         sipariş makeOrder(), seçim pick(), para sayma startPay() / answerPay() / countAloud()
├── ay-inisi/           ← Ay'a İniş, Enes için uzay aracı iniş oyunu (10 bölüm, yerçekimi, rüzgâr, yakıt, dengeleyici yardım)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler LEVELS (yerçekimi g, yakıt, rüzgâr, pist genişlikleri, arazi pürüzü), güvenli iniş SAFE_VY/SAFE_VX/SAFE_ANG;
│                         arazi genTerrain() (orta nokta kaydırma + düz pistler), fizik update(), iniş/kaza kararı land()
├── reversi/            ← Reversi, ikisi birlikte taş çevirme oyunu (bilgisayar rakip Kolay/Zor, en iyi hamle yardımı)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kurallar flipsFor() / moves() / apply(), kare ağırlıkları WEIGHT;
│                         bilgisayar: Kolay easyMove(), Zor bestMove() (alfa-beta minimax, derinlik 4); yardım render() içinde derinlik 2
├── dans-et-dur/        ← Dans Et, Dur!, tüm aile hareketli parti oyunu (müzik durunca don, eleme modu)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← hareket kartları MOVES, hız SPEEDS (dans süresi aralığı, donma süresi), şarkılar SONGS (tempo, kök, akor dizisi, gam);
│                         müzik schedule() (davul, bas, akor, rastgele ezgi makeMelody()), akış dance() / freeze() / judge() / cont()
├── ari-viz/            ← Arı Vız, Egemen için yol çizme oyunu (çiçek topla, kovana dön, ağlardan kaçın; 10 bölüm)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler LEVELS (çiçek, ağ sayısı, ipucu), yerleşim placeLevel() (ipucu yolu ağlara değmez), uçuş hızı SPEED;
│                         çizim pointer olayları, uçuş ve çiçek/ağ kontrolü update(), sonuç arrive()
├── solitaire/          ← Solitaire, Enes için Klondike sabır oyunu (1 ya da 3 kart çekme, geri al, ipucu, rekor)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kurallar canTab() / canFound() / legal(), hamle doMove() ve drawStock(); dokununca hedef autoTarget(), ipucu findHint();
│                         yerleşim layout() / offsets() (uzun sütunlar sıkıştırılır), sürükle-bırak pointer olayları, otomatik bitirme autoFinish()
├── halat-cekme/        ← Halat Çekme, ikisi birlikte soru çözme / hızlı basma yarışı (oyuncu başına seviye, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← sorular makeQ(seviye) (0 sayma, 1 toplama, 2 çarpım, 3 karışık), çekme adımı STEP_Q / STEP_TAP, yanlışta donma FREEZE;
│                         akış newRound() / answer() / tap() / endRound(), bilgisayar update() içinde, dikey ekranda üst taraf 180° döner (style.css)
├── pandomim/           ← Pandomim, tüm aile takımlı anlatma oyunu (resimli 100 kart, sadece hareket ya da konuşarak)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kartlar CARDS [resim, kelime, kategori], pas hakkı MAX_PASS;
│                         akış handOver() / startTurn() / hit() / endTurn() / nextTeam() / finish()
├── robot-kodla/        ← Robot Kodla, Egemen için ilk kodlama oyunu (okları diz, robotu yıldıza götür; 10 bölüm)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler LEVELS (ızgara, en kısa yol aralığı, ağaç sayısı), bulmaca makePuzzle() + bfs(), ipucu nextDir();
│                         program add() / del() / run() (adım STEP_MS), çarpınca başa dönüş, bölüm başına PER_LEVEL bulmaca
├── limonata/           ← Limonata Tezgahı, Enes için 14 günlük işletme oyunu (hava, malzeme, tarif, fiyat, ün)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← malzemeler ITEMS (paket, fiyat kuruş), hava WEATHER; müşteri sayısı ve ödeme isteği planDay() / maxPrice(), tat taste() ve idealIce();
│                         satış serve() / step(), gün sonu ve ün endDay(), malzeme yoksa skipDay() (oyun kilitlenmez)
├── kizak-yarisi/       ← Kızak Yarışı, ikisi birlikte penguen kızak yarışı (zıpla, balık topla; yardım, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← pist makeTrack() (iki şeritte aynı engeller), hız BASE/BOOST/SLOW, zıplama JUMP/GRAV, bitiş FINISH;
│                         yardım ve bilgisayar update() içinde (lucky: kayayı görme olasılığı), çizim draw()
├── yuksek-alcak/       ← Yüksek mi Alçak mı?, tüm aile kart tahmin oyunu (riske gir ya da kasaya al, 2-6 oyuncu)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kurallar guess() / bank(), hedef GOAL, kalan desteye göre ihtimal odds();
│                         bilgisayar cpuAct() (risk ve kasa büyüklüğüne göre kasaya alır), yardım render() içinde ihtimal çubuğu
├── golge-bul/          ← Gölge Bul, Egemen için gölge eşleştirme oyunu (8 bölüm, benzer gölgeler, dokun ya da sürükle)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← resimler GROUPS (benzer gölgeler aynı grupta), bölümler LEVELS (resim sayısı, aynı gruptan mı);
│                         eşleştirme tryMatch(), dokunma ve sürükleme pointer olayları, ipucu armIdle()
├── yilan/              ← Yılan, Enes için klasik yılan oyunu (duvarlı/duvarsız, üç hız, altın elma, rekor)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← alan GW×GH, hızlar SPEEDS (yedikçe artar), yönler DIRS;
│                         adım step() (kuyruk kayarken yerine girilebilir), yön kuyruğu turn(), kaydırma ve yön düğmeleri
├── labirent-yarisi/    ← Labirent Yarışı, ikisi birlikte labirent yarışı (ortadaki hazine, adil labirent, ipucu izi, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← labirent carve() (DFS + ek geçitler), adalet: iki başlangıcın hazineye uzaklık farkı en çok 2 (newRound), boyutlar SIZES;
│                         hareket tryMove() (basılı tutunca STEP aralığı), bilgisayar ve ipucu bfs() / nextStep()
├── sayi-avi/           ← Sayı Avı, tüm aile sayı tahmin oyunu (daha büyük / küçük, 1-20/50/100, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← akış newRound() / startTurn() / guess(), bilgisayar cpuPick() (çoğunlukla aralığın ortası);
│                         yardım: aralığın ortası önerilir ve sesli söylenir, sayı tuşları press()
├── sirala/             ← Sırala Bakalım, Egemen için büyük-küçük ve rakam sıralama oyunu (8 bölüm)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← resimler PICS, bölümler LEVELS (adet, yön: 1 küçükten büyüğe, -1 tersi, 0 karışık; num = rakamlar);
│                         tur newRound(), seçim pick(), ipucu armIdle() (8 sn sonra doğru resim parlar)
├── sifre-kir/          ← Şifre Kır, Enes için renkli şifre kırma bulmacası (4 renk, 10 deneme, üç zorluk)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← renkler COLORS, zorluklar LV (renk sayısı, tekrar olur mu), ipucu hesabı score() (yeşil doğru yer, beyaz yanlış yer);
│                         tahmin put() / del() / go(), sonuç finish(), rekor zorluk başına
├── tas-kagit-makas/    ← Taş Kağıt Makas, ikisi birlikte gizli seçim düellosu (5 puan, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← eller H, kural beats() ve açıklamalar WHY, hedef GOAL;
│                         akış round() / choose() / reveal(), klavye mavi 1 2 3, kırmızı 8 9 0
├── yirmi-bir/          ← 21 Demeyen Kazanır, tüm aile sayma ve strateji oyunu (1-3 sayı, 21 diyen kaybeder)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kural step() (21 diyen ceza alır), iyi hamle bestStep() (4'ün katlarını söyle), bilgisayar cpuStep();
│                         akış newHand() / startTurn() / finish() (en az ceza kazanır), sayıları sesli okur
├── duygu-kutusu/       ← Duygu Kutusu, Egemen için duyguları tanıma oyunu (yüzler ve küçük olaylar, 7 bölüm)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← duygular FEEL, olaylar EVENTS [resim, anlatım, duygu, açıklama], bölümler LEVELS (face / event, yüz sayısı);
│                         soru next(), seçim pick() (doğruda açıklama sesli okunur), bölüm başına PER_LEVEL soru
├── kelime-avi/         ← Kelime Avı, Enes için Türkçe kelime bulmaca (8 tema, üç zorluk, süre rekoru)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← temalar THEMES, zorluklar LV (tablo boyu, kelime sayısı, yönler), bulmaca build();
│                         seçim sürükleme ya da iki dokunuş, kontrol check() (tersten de kabul), çizgi drawHl()
├── bayrak-kapmaca/     ← Bayrak Kapmaca, ikisi birlikte bayrak kapma oyunu (kendi sahanda yakala, hız yardımı, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← saha AW×AH, orta çizgi MID, üsler BASES, ağaçlar TREES, hız SPEED;
│                         yakalama ve bayrak update() içinde, sayı scoreFlag(), bilgisayar think() (kap, kaç, gerekirse kovala)
├── gozum-goruyor/      ← Gözüm Bir Şey Görüyor, tüm aile bulma oyunu (adıyla, renk ve türle, bilmeceyle ipuçları)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← nesneler OBJ [resim, ad, renk, tür, etiketler], türler CAT, bilmeceler RIDDLE; sahnede tek doğru cevap makeRound();
│                         akış nextTurn() / pick() / timeUp(), süre TIME (hızlı bulana çok puan), yardım: 6 sn sonra doğru resim parlar
├── saat-kac/           ← Saat Kaç?, Egemen için saat okuma ve kurma oyunu (tam saat ve buçuk, 5 bölüm)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler LEVELS (read okuma, set kurma, mix; half = buçuk), günlük cümleler DAY, sayılar NUM;
│                         kadran buildClock() / setHands(), sürükleme: dış kısım yelkovan, iç kısım akrep, cevap answer()
├── bal-fabrikasi/      ← Bal Fabrikası, Enes için tıklamalı üretim (idle) oyunu (8 üretici, güçlendirme, altın arı, kayıt)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← üreticiler BLD [resim, ad, açıklama, ilk fiyat, saniyelik], fiyat artışı GROW, güçlendirmeler UPS [resim, ad, fiyat, şart, etki], başarılar ACH;
│                         üretim perSec() / perClick(), satın alma buy() / buyUp(), altın arı spawnGold(), kapalıyken birikim OFFLINE_MAX / OFFLINE_RATE
├── bes-tas/            ← Beş Taş, ikisi birlikte beşli dizme oyunu (13×13, tehlike uyarısı, bilgisayar rakip)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kazanma lineAt(), hamle değeri scoreFor() (açık dörtlü/üçlü), adaylar candidates();
│                         bilgisayar bestMove() (Kolay daha rastgele), yardım dangers() + en iyi hamle
├── tahmin-ustasi/      ← Tahmin Ustası, tüm aile gizli tahmin yarışması (bilgi soruları ve yıldız sayma)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← sorular QS [resim, soru, cevap, zorluk], her üçüncü soru yıldız sayma (nextQ);
│                         gizli giriş askNext() / press() / submit(), puan reveal() (en yakın +3, tam +2), yardım helpRange()
├── vucudum/            ← Vücudumu Tanıyorum, Egemen için vücut bölümleri oyunu (yüz, vücut, işlev soruları)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler PART (ad ve “göster” hâli), işlev soruları USE, bölümler LEVELS; resim FIG (data-p ile tıklanır SVG);
│                         soru next(), seçim pick(), ipucu armIdle() (8 sn sonra doğru bölüm parlar)
├── lazer-aynalari/     ← Lazer Aynaları, Enes için ışık yönlendirme bulmacası (20 bölüm, kristal, tuzak ayna, yıldız)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölüm üretimi generate() (tohumlu, her bölüm hep aynı; yoldaki dönüşlere ayna), zorluk spec(), yansıma REFLECT;
│                         ışın izi trace(), dokunuş tap(), yıldız win() (gereken dokunuş par üstüne fark)
├── uzay-takimi/        ← Uzay Takımı, ikisi birlikte ortak uzay oyunu (pilot ve nişancı, dalgalar, takım rekoru)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← hız SPEED, taret TURN, ateş FIRE, kalkan SHIELDS, zorluk LV;
│                         update() (pilot, nişancı, nişan yardımı, göktaşları), parçalanma ve dalga killRock(), rekor gameOver()
├── hikaye-zarlari/     ← Hikaye Zarları (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← resimli zarlarla sırayla hikâye anlatma, isteğe bağlı süre
│                         zar sayısı 6/9/12, kalanları yeniden at, sırayı geç
├── tahterevalli/       ← Tahterevalli (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← denge oyunu: hangisi ağır, bloklarla dengele, hayvan kaç blok
│                         5 bölüm × 5 tur, mor büyük blok 2 ağırlığında, hook window.__tt
├── balon-atici/        ← Balon Atıcı (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← balon atma: nişan, duvar sekmesi, 3'lü patlatma, askıda kalan düşer
│                         ıska sınırında yeni sıra, bomba her 1500 puan, Kolay/Normal/Zor, hook window.__ba
├── dokuz-tas/          ← Dokuz Taş (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← değirmen oyunu: yerleştirme, değirmende taş alma (değirmendekiler korunur), kaydırma, 3 taşta uçma
│                         minimax yapay zekâ Kolay/Orta/Zor, 50 sessiz hamlede berabere, hook window.__dt
├── isim-sehir/         ← İsim Şehir Hayvan (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← harf çarkı, süre ve STOP, tek 10 / aynı 5 / yalnız cevap 20 puanlama tablosu
│                         8 kategori ve örnek cevap sözlüğü EX, ✨ küçüklere ipucu ve aynı cevaba 10, hook window.__ish
├── otobus/             ← Otobüs Şoförü (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← pedalla sür, durakta dur, yolcuları bindir ve say, renkli evde indir, kırmızı ışıkta bekle
│                         5 bölüm, kaçan durakta otomatik geri dönüş, dar ekranda dünya genişliği W uyarlanır, hook window.__ob
├── otopark/            ← Otopark Kaçışı (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kaydırmalı araba bulmacası: 40 bölüm RAW (36 karakter tahta : en az hamle, BFS ile doğrulandı)
│                         sürükle ya da ok tuşları, BFS ipucu solve(), geri al, yıldız en az hamleye göre, hook window.__op
├── yumurta/            ← Yumurta Kapmaca (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← ikiye bölünmüş ekranda sepetle yumurta yakalama, iki tarafa aynı nesneler düşer
│                         altın 5, taş -2 ve sersemleme, civciv büyük sepet; yarış/takım, ✨ büyük sepet, bilgisayar Kolay/Zor, hook window.__ym
├── tahta-kule/         ← Tahta Kule (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← blok çekme oyunu: 18 kat × 3 blok, sıkılık tight, çekme hızına göre sallanma wob, kalıcı eğilme lean, 100'de devrilir
│                         üst kat kuralı maxLayer(), tek kenar bloğu kalan kat devrilir, dokununca sıkılık, ✨ güvenli bloklar ve 0.6 sallanma, Z yakınlaştırma, hook window.__tk
├── muzik-kutusu/       ← Müzik Kutusu (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 8×8 ritim tablosu: 5 nota (do-mi-sol-la-do) + zil, alkış, davul; Web Audio sentez
│                         6 taklit bölümü (kesikli kareler, 👂 dinle) + serbest mod (şarkı saklanır), hook window.__mk
├── gizli-ajan/         ← Gizli Ajan (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← sıra tabanlı gizlilik: core.js (GA.parse/step/seen/solve), 23 bölüm RAW harita|robotlar|en az adım
│                         devriye p ve dönen r robotlar, görüş 4 kare, çalı gizler, 👁 sonraki görüş, BFS ipucu, geri al, hook window.__ga
├── duvar-ustasi/       ← Duvar Ustası (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← yol ve duvar stratejisi: 7×7 (6 duvar) ya da 9×9 (10 duvar), atlama ve yan sekme, duvar yolu kapatamaz (BFS path)
│                         yapay zekâ Kolay (yolu izler) / Zor (2 kat arama, rakip yolunu kesen aday duvarlar), ✨ yolu göster, hook window.__du
├── sicak-patates/      ← Sıcak Patates (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← parti oyunu: gizli rastgele fitil (Kısa/Normal/Uzun), soru söyle ve ver, patlayan 🥔 alır
│                         ✨ kolay resimli sorular + ilk 4 sn koruma, harf soruları, en az patates kazanır, hook window.__sp
├── bilye-yolu/         ← Bilye Yolu (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← rampa bulmacası: kutular boş/sağa/sola, sabit gri rampalar, kapsül-çarpışmalı bilye fiziği physStep()
│                         10 bölüm tarayıcıda simülasyonla üretildi (boş hâlde kaçar, çözüm a ile sepete düşer), 2 kaçıştan sonra yanlış kutu parlar, hook window.__by
├── solo-test/          ← Solo Test (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← tek taş: 33 delikli haç tahta, 24 bölüm tek taştan geriye oynanarak üretildi (RAW 33 bit), 25. klasik tam tahta
│                         DFS çözücü (sayısal anahtar + 8 simetri) ipucu verir, geri al, yıldız kalan taşa göre, hook window.__so
├── langirt/            ← Langırt (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← masa futbolu: 8 çubuk (1-2-3-4 adam), takımın çubukları birlikte kayar (u -1..1), dokun/tuş = şut, hızlı top kendi takımının içinden geçer
│                         3/5/7 gol, ✨ büyük oyuncular, bilgisayar Kolay/Zor (aiThink), hook window.__lg
├── pazar-yeri/         ← Pazar Yeri (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← ticaret masa oyunu: 16 karelik pazar, 12 tezgah 6 renk çifti, kira, çift = 2 kat, Başla +3, şans kartları, çeşme +1
│                         2-4 oyuncu 🤖 bilgisayar ve ✨ yardım (sesli öneri, iyi seçim parlar), 6/10/15 tur, zenginlik = altın + tezgah değeri, hook window.__pz
├── ayna-resim/         ← Ayna Resim (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← simetri boyama: 8 resim, LEVELS satırları sol yarı, sağ yarı hedefi ters satır
│                         renk paleti, aynı renkle dokun = sil, yanlış kare sallanır ve sesli düzeltir, 9 sn takılınca kare parlar, hook window.__ar
├── meyve-kesici/       ← Meyve Kesici (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kaydırarak kesme: fırlatılan emoji meyveler, bıçak izi, kesilen meyve iki yarıya ayrılır (clip), meyve suyu
│                         seri bonusu, 💣 bomba, ❄️ yavaş zaman, ⭐ ×2, Klasik (3 can) ve 60 saniye modu, rekorlar, hook window.__mk2
├── spor-senligi/       ← Spor Şenliği (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← atletizm: 60 m koşu (hızlı basma), uzun atlama (sarı bölgede bas, çizgi 40 m), cirit (sarı bölgede basılı tut, ok yeşilde bırak, çizgi 30 m)
│                         yarış galibi 2 puan, ✨ güçlü adım + otomatik atlama/atış, bilgisayar Kolay/Zor, hook window.__ss
├── anlat-bakalim/      ← Anlat Bakalım (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← takım kelime anlatma: 117 yetişkin kartı (kelime + 4 yasak), 64 resimli küçük kartı (✨ anlatıcıya)
│                         2 takım, anlatıcı sırayla döner, 45/60/90 sn, 3 pas, ✓ +1 / ✗ yasak -1, her takım 2-4 tur, hook window.__ab
├── dondurmaci/         ← Dondurmacı (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← dondurma dükkanı: SVG külah/kase, 5 tat topu alttan üste, 3 süsleme; sipariş balonu + sesli sipariş
│                         6 bölüm × 4 müşteri, yanlışta neyin farklı olduğunu söyler, Geri düğmesi, 11 sn takılınca sıradaki düğme parlar, hook window.__dd
├── yorunge/            ← Yörünge (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← yerçekimi bulmacası: sapan fırlatma, gezegen çekimi (m = r²·1.6), itici (eksi kütle), kara delik; ekrandan çıkan kaybolur
│                         20 bölüm tarayıcıda açı × güç taramasıyla üretildi (düz atış olmaz, sağlam çözüm ve 3 yıldız tek atışta), ipucu h, hook window.__yr
├── muzik-dueti/        ← Müzik Düeti (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← ortak ritim oyunu: melodi (A/S) ve bas (K/L) partileri, vuruşla o nota çalar (Web Audio), AudioContext zamanlaması
│                         4 halk/klasik ezgi, 82/108 bpm, ✨ tek düğme + daha az nota + geniş pencere, bası bilgisayar çalabilir, hook window.__md
├── buz-tasi/           ← Buz Taşı (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← curling: sapan atış, dönüş (kavis), süpürme (sürtünme azalır), taş-taş çarpışma, domuz çizgisi, hedef puanlama
│                         2 takım, 2-6 oyuncu, 🤖 bilgisayar (merkeze çek ya da rakibi vur), ✨ tam yol çizgisi, 2/3/5 el, hook window.__bt
├── dinozor-kazisi/     ← Dinozor Kazısı (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 3 aşama: kazı (canvas kum, fırça destination-out, kazılan ızgara ile kemik bulma), müzede birleştirme (SVG sürükle-bırak, 46 px yapışma), canlanma (deri, göz kırpma, nefes, kuyruk, kükreme)
│                         6 dinozor DINOS parça yolları (SVG d), müze koleksiyonu, dik ekranda 560×700 kazı ve uzun viewBox, hook window.__dz
├── kayip-fener/        ← Enes için piksel sanatlı, hikâyeli macera: köyün feneri söndü, üç ışık kristalini geri getir.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Orman, karanlık mağara ve eski kule; 18 oda, anahtarlar, sandıklar, demirci dükkânı.
│                         Üç boss (Dev Mantar, Taş Dev, Gölge Büyücüsü), kayıt, müzik, dokunmatik tuşlar.
├── gokkusagi-adasi/    ← İki kişilik piksel platform-bulmaca: Pıtır ve Tombul gökkuşağının 3 parçasını arıyor.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 3 dünya, 12 bölüm (levels.js); kutu, düğme-kapı, yay, kayan raf, asansör, çatlak taş, fırlatma.
│                         Hikâye ekranları, yıldızlar, kayıt, tek kişi modu (karakter değiştir), iki dokunmatik tuş takımı.
├── ada-macerasi/       ← Tüm aile için resimli masa oyunu: 2-4 oyuncu (bilgisayar da olabilir), zar, altın, yıldız.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 36 karelik ada (kısa yol, köprü), sürpriz kartlar, hediye eşyaları, kasırga, Liman dükkânı, iki yıldız.
│                         4 mini oyun (Balon Patlat, Hedef Vur, Meyve Say, Balonu Şişir), kayıttan devam, final kürsüsü.
├── minik-ciftlik/      ← Egemen için sesli anlatımlı çiftlik: ek, sula, topla; hayvanları besle; pazarda sipariş ver.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 5 ürün, 3 hayvan, 5 süs, 6 tarla (yıldızla açılır), müşteri siparişleri, dükkân, gece-gündüz.
│                         Eğitim adımları (el işareti + ses), kayıt; kapalıyken de büyür (en fazla 1 saat).
├── kale-muhafizlari/   ← Enes için kule savunma: 4 kule (3 seviye), 6 düşman türü, meteor gücü, 6 harita.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Haritalar: Yeşil Vadi, Nehir Geçidi, Çöl Vahası, Karlı Dağlar (iki yol), Bataklık, Ejderha Kalesi (uçan yol).
│                         Kule yerleri yola göre otomatik; dalgalar genWaves ile; yıldızlar kalan cana göre; kayıt.
├── mutfak-kardesler/   ← İki kişilik ortak yemek oyunu: salata, hamburger, çorba, pizza; sipariş yetiştir.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 6 mutfak (16×9 karo dizgileri), bölünmüş mutfaklarda malzeme tezgâhın üstünden uzatılır.
│                         Klavye (WASD+E/Q, oklar+Enter/Shift), iki dokunmatik kumanda kolu, tek kişi modu, yıldızlar.
├── parti-senligi/      ← Tüm aile için tek tuşlu parti turnuvası: 2-4 oyuncu aynı anda (A, L, Boşluk, ↑ ya da köşe düğmeleri).
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 8 mini oyun: Koşu, Balon Şişir, Engel Atla, Balık Tut, Tam 5 Saniye, Cevizden Kaç, Kule Yap, Sumo.
│                         Oyuncu başına Kolay ayarı, bilgisayar oyuncuları, puan tablosu ve kürsü töreni.
├── denizalti-macerasi/ ← Egemen için sesli okyanus keşfi: denizaltıyla 3600×1800 dünyayı gez, 20 canlının fotoğrafını çek.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Resif, açık deniz, karanlık derinlik (fener gerekir); istiridyelerden inci, garajda fener/turbo/boya.
│                         Keşif albümü, sesli bilgiler, mini harita, kayıt.
├── minik-sehir/        ← Enes için izometrik şehir kurma: yol, ev, dükkân, fabrika, park, santral, su, okul, hastane, itfaiye, stadyum.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Aylık simülasyon: nüfus, iş/işsizlik, mutluluk, kirlilik, vergi/bakım; evler 3 seviyeye büyür; yangın olayı.
│                         15 görev, 5 nüfus aşaması (yeni binalar açılır), arabalar, gece-gündüz, kayıt.
├── kartopu-savasi/     ← İki kişilik ortak kartopu savaşı: kardan adam dalgaları, donan arkadaşı çözme.
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 8 bölüm (buz gölü, orman, köy, fırtına, zirve) + 2 boss (Dev Kardan Adam, Buz Kralı), bonuslar.
│                         WASD+F / oklar+Enter, iki dokunmatik kumanda, kolay ayarı, bilgisayar takım arkadaşı, yıldızlar.
├── oyuncak-rallisi/    ← Oyuncak araba yarışı (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 4 pist (Catmull-Rom), 1-4 kişi + bilgisayar arabaları,
│                         bonuslar, kolay direksiyon yardımı, kupa ve kürsü
├── ejderha-yuvasi/     ← Sesli yavru ejderha bakma oyunu (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 8 ejderha türü, 4 bakım mini oyunu (yemek/banyo/balon/uyku),
│                         kalplerle 4 büyüme evresi, Ejderha Adası, şapkalar, kayıt
├── kart-kulesi/        ← Kart-zindan oyunu, deste kurma (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← data.js: 42 kart, 17 düşman, 18 tılsım, 6 olay; art.js: çizimler;
│                         game.js: 3 katlı dallanan harita, savaş, dükkân, kamp, kayıt
├── korsan-denizi/      ← Ortak korsan macerası, iki gemi (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 3600×2400 deniz, 13 ada, 9 görev (kurtarma, kale, yılan, Kraken),
│                         liman/tersane, otomatik nişan, CPU arkadaş, dokunmatik çubuklar, kayıt
├── yanardag-adasi/     ← Ortak kurtarma masa oyunu (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 11×7 ada, 4 rol (itfaiyeci/kepçeci/pilot/kaşif), 8 hayvan, yanardağ kartları,
│                         3 zorluk, ipucu düğmesi, yıldızlı sonuç
├── minik-insaat/       ← Sesli inşaat oyunu (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 6 araç görevi (kepçe, kamyon, beton, vinç, silindir, boya),
│                         4 yapı (ev, köprü, park, kule), Şehrim haritası, kayıt
├── golge-ormani/       ← Hayatta kalma aksiyonu, otomatik silahlar (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 10 dk koşu, 7 silah × 5 seviye, 8 güçlendirme, 6 düşman + 3 boss,
│                         3 kahraman, kalıcı yükseltmeler, ızgara çarpışma, yüzen joystick
├── bahce-bekcileri/    ← Ortak bahçe savunması, gerçek zamanlı (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 3 harita × 8 dalga, 4 yardımcı (fıskiye/korkuluk/kedi/kovan) + alet çantası,
│                         sandık taşıma, kürekle vurma, tohum toplama, CPU arkadaş, kayıt
├── masal-diyari/       ← Karo döşeme, hikâye + yarış (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Tüm aile için karo döşeme: karoları çevirip uyan kenarlara yerleştirin; görevler, köyler, kaleler.
│                         Hikâye (birlikte, 4 diyar × 3 bölüm, yıldızlar) ve yarış modu (2-4 kişi, bilgisayar rakip).
├── findik-yolculugu/   ← Zıplama macerası, sesli (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Kirpi Fındık: 4 dünya × 3 bölüm (parçalardan kurulu), elma/yıldız/arkadaş, yay, yaprakla süzülme,
│                         hareketli platform, kutu, böcek; düşünce bulut geri getirir; harita, Fındık'ın Evi, şapkalar, kayıt
├── kalkan-robotlari/   ← Sıra tabanlı taktik (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 8×8 izometrik ada; 3 robot (yumruk/top/kanca), böcekler saldırıyı önceden gösterir, itme/çekme/düşürme,
│                         4 ada × 3 görev + Kraliçe boss, bonus hedef, yıldızlarla atölye geliştirmeleri, greedy bot ile denge (__kr.sim)
├── kahraman-ikilisi/   ← Ortak zindan macerası (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 3 kahraman (şövalye/büyücü/okçu), oda tabanlı rastgele katlar (anahtar, hazine, dükkân, merdiven),
│                         3 zindan × 3 kat + boss, eşyalar, kaldırma, CPU arkadaş, kolay mod (oto saldırı), kayıt/devam
├── batak/              ← İhaleli batak, tekli/eşli (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 4 koltuk (insan/Kolay/Usta), ihale + koz seçimi, renge uyma/kesme/üstüne çıkma kuralları, puan tablosu,
│                         çok kişide sıra perdesi, ipucu (Usta YZ), 4/8/12 el; __bt.sim ile kural ihlali testi
├── neseli-ev/          ← Oyuncak ev / hayal oyunu, sesli (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 6 oda, 7 karakter sürükle-bırak (oturma/yatma/banyo/salıncak yerleri), yiyecek ve şapka verme, dokunulan eşyalar,
│                         gece/gündüz ve oda lambaları, 14 gizli sürpriz + albüm, TTS; kayıt: bulunan sürprizler
├── kopru-ustasi/       ← Köprü inşa / fizik bulmacası (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← XPBD fizik (kiriş gerilimi, kırılma), yol/tahta/çelik/halat, araç-yol teması, 12 bölüm (ayak, kule, eğim),
│                         bütçeye göre yıldız, tasarım kaydı; __ku.warren + run ile referans köprüler (bütçeler ≈ ref×1.3)
├── pati-arenasi/       ← Platform dövüşü (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 4 karakter (özel + yay zıplaması), yüzde/fırlatma, 3 arena (hareketli platform), eşyalar (elma/yıldız/yastık/balon),
│                         düello/takım (2v2 CPU)/turnuva (taç), CPU 3 seviye, kolay: güvenlik balonu + az fırlatma; __pa.sim
├── sihirli-konak/      ← Ailece kaçış / tıkla-keşfet (Tüm aile)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 3 oda (kütüphane/sera/gözlemevi), 9 bulmaca yakın planı + eşya kullanımı, adım adım 2 seviyeli ipucu,
│                         ipucu sayısına göre yıldız, oda durumu kaydı, TTS; __sk ile uçtan uca otomatik çözüm testi
├── minik-pilot/        ← Uçuş ve teslimat, sesli (Egemen)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Parmakla irtifa, paraşütlü paket bırakma (iniş tahmini gölgesi, kolay modda hedefe çekme), 4 bölge × 3 uçuş,
│                         balonlar, kuşlar, hangar (renk/model yıldızla açılır), harita, kayıt; __mp.auto ile otomatik pilot testi
├── fabrika-ustasi/     ← Fabrika otomasyon bulmacası (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 12×8 ızgara, kaynak/teslim, bant (sürükleyerek), boya (renk karışımı), pres, ayırıcı, filtre; tik tabanlı simülasyon,
│                         15 bölüm, makine sayısına göre yıldız (PAR = BFS referans hatları), tasarım kaydı; __fu.route + sim ile doğrulandı
├── kano-macerasi/      ← Ortak kano, tek tuşlu kürek (İkisi birlikte)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← Sol/sağ kürek tork + ileri itki, akıntı alanı, omurga sürtünmesi, kaya/kütük/girdap/buz, ördek kurtarma, altın,
│                         3 nehir × 3 bölüm, CPU kürekçi, kolay (geniş nehir + düzeltme), sıkışma dalgası; __km.auto ile 36/36 bitirme testi
├── zar-kralligi/       ← Zar Krallığı (Tüm aile): altıgen adada zar savaşı
│   ├── index.html
│   ├── style.css
│   └── game.js         ← hex harita üretimi, zar olasılık tablosu,
│                         kolay/usta robot, kayıt, krallık defteri
├── minik-kuafor/       ← Minik Kuaför (Egemen): saç teli fiziğiyle kuaför
│   ├── index.html
│   ├── style.css
│   └── game.js         ← verlet saç telleri, kes/tara/su/fön/iksir/boya/bigudi/jöle,
│                         süsler, 8 müşteri istekleri, fotoğraf albümü
├── kaykay-ustasi/      ← Kaykay Ustası (Enes): fizikli kaykay ve numaralar
│   ├── index.html
│   ├── style.css
│   └── game.js         ← zemin/ray fiziği, ollie/kickflip/heelflip/grab/takla kombo,
│                         12 pist (bot ile hedef+harf ayarı), garaj
├── kurtarma-helikopteri/← Kurtarma Helikopteri (İkisi): pilot + vinççi ortak görev
│   ├── index.html
│   ├── style.css
│   └── game.js         ← helikopter + verlet ip/sepet, kurtarma, su alıp yangın söndürme,
│                         rüzgâr, tekne, 12 görev (bot ile süre hedefi), çoklu dokunuş
├── kaplumbaga-yarisi/  ← Kaplumbağa Yarışı (Tüm aile): bahisli yarış
│   ├── index.html
│   ├── style.css
│   └── game.js         ← yığın taşıma, etap biletleri, yaprak/çamur, büyük tahmin,
│                         kesin etap olasılığı + Monte Carlo, kolay/usta robot, kayıt
├── temiz-sehir/        ← Temiz Şehir (Egemen): geri dönüşüm kamyonu
│   ├── index.html
│   ├── style.css
│   └── game.js         ← sürüş + kutu boşaltma, çöp toplama, bantta 4 renkli ayırma,
│                         sesli ipucu, şehre süs yerleştirme, 8 tur
├── makas-ustasi/       ← Makas Ustası (Enes): demiryolu makas refleks bulmacası
│   ├── index.html
│   ├── style.css
│   └── game.js         ← ağaç ray ağı üretimi, bezier raylar, otomatik makas, 3 can,
│                         18 bölüm + sonsuz mod, bot ile çözülebilirlik/tepki süresi testi
├── hayalet-avcilari/   ← Hayalet Avcıları (İkisi): fener + süpürge ortak av
│   ├── index.html
│   ├── style.css
│   └── game.js         ← karanlık katmanı + fener konisi, dondur/çek, utangaç/hızlı/dev hayalet,
│                         12 bölüm, tek kişide bilgisayar süpürgeci (köşe dolaşan yol bulma)
├── piknik-sepeti/      ← Piknik Sepeti (Tüm aile): kart seçme (draft)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← eş zamanlı gizli seçim + el geçirme, 7 yiyecek puan kuralı,
│                         sıra değişiminde gizleme ekranı, canlı ipuçları, kolay/usta robot, kayıt
├── minik-lunapark/     ← Minik Lunapark (Egemen): lunapark kurma
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 7 alet (5 binilen + balon/pamuk şeker mini oyunu), hayvan ziyaretçi sırası,
│                         bilet ekonomisi, gece ışıkları + havai fişek, sürükleyerek kaydırma, kayıt
├── derin-olta/         ← Derin Olta (Enes): geliştirmeli balık avı
│   ├── index.html
│   ├── style.css
│   └── game.js         ← iniş/çıkış olta, 5 derinlik 20 tür + 2 tehlike, fener karanlık katmanı,
│                         dükkân 5 geliştirme, günlük, Altın Leviathan (bot ile ~40-60 dalış ayarı)
├── ray-ekibi/          ← Ray Ekibi (İkisi birlikte): trenin önüne ortak ray döşeme
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kaynak topla, depo/atölye vagonu, ray döşe, köprü, kristal,
│                         garaj geliştirmeleri, Rahat mod, yardımcı robot; test kancası __re
├── kilim-atolyesi/     ← Kilim Atölyesi (Tüm aile): parça seç, kendi kilimini doku
│   ├── index.html
│   ├── style.css
│   └── game.js         ← 5 desen, nazar boncukları, altın ip, 9 usta görevi (GOALS),
│                         Küçük yardımı, Kolay/Usta robot, Kilim Duvarı; test kancası __kl
├── kostebek-komur/     ← Köstebek Kömür (Egemen): toprağı kaz, kardeşleri bul
│   ├── index.html
│   ├── style.css
│   └── game.js         ← bölümler (LV), diyarlar (Z), kazılan toprak, akan su, yuva eşyaları
│                         (FURN), şapkalar, hazineler; test kancası __kb
├── teknik-direktor/    ← Teknik Direktör: futbol menajerliği (Enes)
│   ├── index.html
│   ├── style.css
│   └── game.js         ← kulüp, kadro, transfer, lig, kupa, sezon; kayıt "teknik-direktor", test: __td
│                         mac.js: canlı maç motoru ve saha çizimi (K ayarları)
├── zirve-ikilisi/      ← Zirve İkilisi (İkisi birlikte): iple bağlı iki dağcı
│   ├── index.html
│   ├── style.css
│   └── game.js         ← ekranlar, kontroller, harita, kayıt; test kancası __zi
│                         fizik.js: bölüm parçaları (S, LV) ve ip fiziği; cizim.js: çizimler
└── iz-pesinde/         ← İz Peşinde (Tüm aile): gizli kaçan hırsızı bulma
    ├── index.html
    ├── style.css
    └── game.js         ← ekranlar, sıra akışı, kayıt; test kancası __iz
                          kural.js: haritalar, kurallar, yapay zekâ (Worker olarak da çalışır); cizim.js: çizimler
```

## Bilgisayarda oynamak

`index.html` dosyasına çift tıklayın. Tarayıcıda açılır. Yazı tipleri için internet gerekir, internet yoksa oyun yine çalışır ama yedek yazı tipleriyle görünür.

## Web sitesine koymak

`Oyunlar` klasörünün tamamını olduğu gibi yükleyin. Tüm bağlantılar göreli (`tavsan-kani/index.html`, `../index.html`) olduğu için site kökünde de, bir alt klasörde de (ör. `siteniz.com/oyunlar/`) değişiklik yapmadan çalışır.

Ücretsiz ve kolay seçenekler:
- **Netlify Drop** (app.netlify.com/drop): klasörü sürükleyip bırakın, bir adres verir.
- **GitHub Pages**: klasörü bir depoya yükleyin, Settings → Pages'ten açın.
- **Azure Static Web Apps**: şirket Microsoft altyapısını kullanıyorsa uygun seçenek.

## Yeni oyun eklemek

1. `Oyunlar` içinde yeni bir klasör açın (ör. `yeni-oyun/`), içine en az bir `index.html` koyun.
2. Oyunun başına ana sayfaya dönüş bağlantısı ekleyin: `<a href="../index.html">← Tüm oyunlar</a>`
3. Ana `index.html` dört gruba ayrılmıştır (Egemen, Enes, İkisi birlikte, Tüm aile). Yeni kartı ilgili grubun `<!-- …:yeni oyun buraya, en üste -->` işaretinin hemen altına koyun; "Yeni" etiketini son eklenen oyuna taşıyın ve grup sayılarını güncelleyin.

## Tavşan Kanı ayarları

`tavsan-kani/game.js` dosyasının başında:
- `CUSTOMERS`: müşteri adları, sözleri, siparişleri ve sabır süreleri (saniye)
- `TYPES`: açık / tavşan kanı / koyu için hedef dem oranı ve tarif
- `TOL`: dem ölçerdeki hedef aralığın genişliği (büyütmek oyunu kolaylaştırır)
