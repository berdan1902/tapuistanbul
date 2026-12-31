// Tapu: İstanbul — sabit veriler
// f: satılık konut m² fiyatı (TL), y: yıllık brüt kira getirisi (%), pot: gelişme potansiyeli, liq: satış hızı, risk: deprem riski
// x,y0: şematik haritadaki yer. semt: [ad, fiyat çarpanı, sahil mi]
const DATA = {
  ilce: [
    { id: 'besiktas', ad: 'Beşiktaş', x: 606, y0: 283, f: 187841, y: 4.75, pot: .15, liq: 1.05, risk: .45, src: 1, semt: [['Bebek', 1.7, 1], ['Etiler', 1.35], ['Levent', 1.15], ['Ortaköy', .95, 1], ['Gayrettepe', .85]] },
    { id: 'sariyer', ad: 'Sarıyer', x: 592, y0: 158, f: 185000, y: 5.42, pot: .35, liq: .8, risk: .3, semt: [['Yeniköy', 1.6, 1], ['İstinye', 1.2, 1], ['Tarabya', 1.1, 1], ['Maslak', 1.05], ['Ayazağa', .7]] },
    { id: 'sisli', ad: 'Şişli', x: 566, y0: 232, f: 112000, y: 7.2, pot: .3, liq: 1.1, risk: .5, semt: [['Nişantaşı', 1.8], ['Bomonti', 1.2], ['Mecidiyeköy', .95], ['Feriköy', .8]] },
    { id: 'beyoglu', ad: 'Beyoğlu', x: 556, y0: 330, f: 100000, y: 7.6, pot: .4, liq: .95, risk: .6, semt: [['Cihangir', 1.5, 1], ['Galata', 1.4], ['Taksim', 1.2], ['Kasımpaşa', .6]] },
    { id: 'kagithane', ad: 'Kağıthane', x: 516, y0: 262, f: 90000, y: 7.6, pot: .55, liq: 1.05, risk: .5, semt: [['Cendere', 1.3], ['Seyrantepe', 1.1], ['Çağlayan', .95], ['Gültepe', .85]] },
    { id: 'fatih', ad: 'Fatih', x: 512, y0: 398, f: 68000, y: 10.12, pot: .3, liq: .9, risk: .85, semt: [['Sultanahmet', 1.5], ['Çapa', 1], ['Balat', .95], ['Aksaray', .9]] },
    { id: 'eyup', ad: 'Eyüpsultan', x: 486, y0: 170, f: 74000, y: 7.3, pot: .55, liq: .9, risk: .5, semt: [['Göktürk', 1.7], ['Kemerburgaz', 1.5], ['Alibeyköy', .95], ['Rami', .85]] },
    { id: 'gop', ad: 'Gaziosmanpaşa', x: 452, y0: 232, f: 53000, y: 8.8, pot: .6, liq: .95, risk: .55, semt: [['Küçükköy', .95], ['Sarıgöl', .95], ['Karayolları', .9]] },
    { id: 'zeytinburnu', ad: 'Zeytinburnu', x: 456, y0: 436, f: 84000, y: 9.29, pot: .5, liq: 1, risk: .9, semt: [['Kazlıçeşme', 1.5, 1], ['Merkezefendi', 1], ['Telsiz', .75]] },
    { id: 'bakirkoy', ad: 'Bakırköy', x: 396, y0: 462, f: 135000, y: 5.6, pot: .25, liq: .95, risk: .9, semt: [['Yeşilköy', 1.35, 1], ['Florya', 1.3, 1], ['Ataköy', 1.1, 1], ['İncirli', .75]] },
    { id: 'gungoren', ad: 'Güngören', x: 460, y0: 366, f: 56000, y: 10.18, pot: .4, liq: .95, risk: .8, semt: [['Merter', 1.15], ['Tozkoparan', .95], ['Haznedar', .9]] },
    { id: 'bahcelievler', ad: 'Bahçelievler', x: 402, y0: 396, f: 62000, y: 9.51, pot: .45, liq: 1, risk: .85, semt: [['Basın Ekspres', 1.3], ['Yenibosna', .95], ['Şirinevler', .9], ['Soğanlı', .85]] },
    { id: 'bagcilar', ad: 'Bağcılar', x: 404, y0: 316, f: 50000, y: 9.4, pot: .5, liq: .95, risk: .7, semt: [['Mahmutbey', 1.25], ['Güneşli', 1.2], ['Kirazlı', .85]] },
    { id: 'basaksehir', ad: 'Başakşehir', x: 338, y0: 246, f: 82000, y: 6.3, pot: .75, liq: 1.05, risk: .35, semt: [['Bahçeşehir', 1.25], ['Kayaşehir', .95], ['İkitelli', .9], ['Güvercintepe', .6]] },
    { id: 'kucukcekmece', ad: 'Küçükçekmece', x: 340, y0: 350, f: 56000, y: 9.64, pot: .55, liq: 1.05, risk: .85, semt: [['Atakent', 1.25], ['Halkalı', 1.2], ['Cennet', 1], ['Sefaköy', .9]] },
    { id: 'avcilar', ad: 'Avcılar', x: 278, y0: 422, f: 47000, y: 9.2, pot: .4, liq: .85, risk: .95, semt: [['Denizköşkler', 1.1, 1], ['Ambarlı', 1.05, 1], ['Firuzköy', .8]] },
    { id: 'esenyurt', ad: 'Esenyurt', x: 254, y0: 322, f: 36386, y: 10.18, pot: .45, liq: .8, risk: .7, src: 1, semt: [['Haramidere', 1.1], ['Ardıçlı', 1.05], ['Güzelyurt', 1], ['Kıraç', .85]] },
    { id: 'beylikduzu', ad: 'Beylikdüzü', x: 214, y0: 402, f: 60000, y: 7.7, pot: .55, liq: 1, risk: .75, semt: [['Adnan Kahveci', 1.1], ['Gürpınar', 1.05, 1], ['Kavaklı', .95], ['Yakuplu', .95]] },
    { id: 'buyukcekmece', ad: 'Büyükçekmece', x: 148, y0: 336, f: 54000, y: 7.2, pot: .5, liq: .75, risk: .75, semt: [['Mimaroba', 1.1, 1], ['Tepecik', .85], ['Kumburgaz', .8, 1]] },
    { id: 'arnavutkoy', ad: 'Arnavutköy', x: 326, y0: 142, f: 52119, y: 7.27, pot: .95, liq: .7, risk: .3, src: 1, semt: [['Taşoluk', 1], ['Hadımköy', .95], ['Bolluca', .95], ['Tayakadın', .8]] },
    { id: 'silivri', ad: 'Silivri', x: 62, y0: 262, f: 51963, y: 6.86, pot: .7, liq: .6, risk: .7, src: 1, semt: [['Selimpaşa', 1.05, 1], ['Gümüşyaka', .9, 1], ['Değirmenköy', .7]] },
    { id: 'beykoz', ad: 'Beykoz', x: 706, y0: 168, f: 140205, y: 3.85, pot: .4, liq: .6, risk: .25, src: 1, semt: [['Kanlıca', 1.5, 1], ['Acarkent', 1.5], ['Çubuklu', 1.1, 1], ['Kavacık', .9], ['Paşabahçe', .7]] },
    { id: 'uskudar', ad: 'Üsküdar', x: 688, y0: 300, f: 110000, y: 5.45, pot: .35, liq: 1, risk: .45, semt: [['Çengelköy', 1.35, 1], ['Altunizade', 1.15], ['Acıbadem', 1.1], ['Ünalan', .75]] },
    { id: 'kadikoy', ad: 'Kadıköy', x: 696, y0: 384, f: 174416, y: 5.28, pot: .3, liq: 1.15, risk: .6, src: 1, semt: [['Caddebostan', 1.4, 1], ['Moda', 1.15, 1], ['Göztepe', 1.05], ['Kozyatağı', .9], ['Fikirtepe', .75]] },
    { id: 'umraniye', ad: 'Ümraniye', x: 752, y0: 258, f: 76000, y: 7.8, pot: .6, liq: 1.05, risk: .4, semt: [['Şerifali', 1.2], ['Çakmak', .95], ['Tatlısu', .95], ['Dudullu', .85]] },
    { id: 'atasehir', ad: 'Ataşehir', x: 762, y0: 344, f: 110000, y: 6.5, pot: .55, liq: 1.1, risk: .45, semt: [['Finans Merkezi', 1.5], ['Batı Ataşehir', 1.35], ['İçerenköy', .9], ['Kayışdağı', .75]] },
    { id: 'maltepe', ad: 'Maltepe', x: 764, y0: 428, f: 92000, y: 6.8, pot: .5, liq: 1, risk: .65, semt: [['Küçükyalı', 1.2, 1], ['İdealtepe', 1.15, 1], ['Altayçeşme', 1], ['Başıbüyük', .7]] },
    { id: 'kartal', ad: 'Kartal', x: 830, y0: 456, f: 78000, y: 7.2, pot: .55, liq: .95, risk: .7, semt: [['Kordonboyu', 1.3, 1], ['Cevizli', 1.05], ['Yakacık', .95], ['Soğanlık', .9]] },
    { id: 'cekmekoy', ad: 'Çekmeköy', x: 812, y0: 208, f: 66000, y: 6.9, pot: .7, liq: .85, risk: .3, semt: [['Ömerli', 1], ['Hamidiye', 1], ['Taşdelen', .95]] },
    { id: 'sancaktepe', ad: 'Sancaktepe', x: 832, y0: 296, f: 51000, y: 8.4, pot: .7, liq: .9, risk: .4, semt: [['Sarıgazi', 1], ['Samandıra', .95], ['Yenidoğan', .9]] },
    { id: 'pendik', ad: 'Pendik', x: 894, y0: 396, f: 63000, y: 7.6, pot: .65, liq: .95, risk: .7, semt: [['Yenişehir', 1.15], ['Kurtköy', 1.1], ['Kaynarca', .9], ['Esenyalı', .8]] },
    { id: 'tuzla', ad: 'Tuzla', x: 940, y0: 478, f: 63000, y: 7, pot: .7, liq: .8, risk: .75, semt: [['İçmeler', 1.1, 1], ['Postane', 1.1, 1], ['Aydınlı', .9], ['Orhanlı', .8]] },
    { id: 'sile', ad: 'Şile', x: 918, y0: 118, f: 57000, y: 5.4, pot: .6, liq: .5, risk: .2, semt: [['Ağva', 1.1, 1], ['Kumbaba', 1.05, 1], ['Balibey', 1]] },
  ],

  tur: {
    otel: { ad: 'Otel', w: 1.2, kredi: 'ticari' },
    daire: { ad: 'Daire', w: 46, kredi: 'konut' },
    rezidans: { ad: 'Rezidans dairesi', w: 9, kredi: 'konut' },
    mustakil: { ad: 'Müstakil ev', w: 9, kredi: 'konut' },
    dukkan: { ad: 'Dükkân', w: 11, kredi: 'ticari' },
    ofis: { ad: 'Ofis', w: 7, kredi: 'ticari' },
    apartman: { ad: 'Komple apartman', w: 7, kredi: 'ticari' },
    ishani: { ad: 'Ticari bina', w: 4, kredi: 'ticari' },
    arsa: { ad: 'Arsa', w: 11, kredi: 'ticari' },
  },

  artilar: {
    bogaz: ['Boğaz manzarası', 1.32], deniz: ['Deniz manzarası', 1.13], metro: ['Metroya yürüme mesafesi', 1.07],
    asansor: ['Asansörlü', 1.03], otopark: ['Kapalı otopark', 1.05], site: ['Güvenlikli site', 1.06], park: ['Park cephesi', 1.04],
    cadde: ['Ana cadde üstü', 1.18], kose: ['Köşe konum', 1.08], bahce: ['Bahçeli', 1.05], tarihi: ['Tescilli tarihî yapı', 1.16], durak: ['Toplu taşımaya yakın', 1.05],
    giris: ['Giriş kat', .92], bodrum: ['Bodrum kat', .8], gurultu: ['Gürültülü cadde', .95], arka: ['Arka cephe', .96], merdiven: ['Asansörsüz üst kat', .93],
  },

  // f: değere etkisi, fix: onarım bedeli (değerin oranı) , ay: süre
  kusur: {
    kacak: { ad: 'Kaçak eklenti', f: .9, fix: .035, ay: 2, ne: 'Ruhsatsız kapatılmış balkon ve teras var. Belediye ceza yazabilir.' },
    iskan: { ad: 'İskânı yok', f: .87, fix: .045, ay: 5, ne: 'Yapı kullanma izni alınmamış. Bankalar konut kredisi vermez.', kredisiz: 1 },
    hisse: { ad: 'Hisseli tapu', f: .8, fix: .035, ay: 14, ne: 'Tapuda başka hissedarlar var. Satmak zor, çözüm dava yoluyla.', kredisiz: 1 },
    tesisat: { ad: 'Tesisat bitik', f: .95, fix: .022, ay: 1, ne: 'Su ve elektrik tesisatı ömrünü doldurmuş. Arıza çıkarmaya aday.' },
    nem: { ad: 'Nem ve yalıtım sorunu', f: .95, fix: .018, ay: 1, ne: 'Duvarlar nem alıyor. Kiracı bulmayı zorlaştırır.' },
    riskli: { ad: 'Riskli yapı', f: .8, fix: 0, ay: 0, ne: 'Beton dayanımı zayıf. Kalıcı çözümü yıkıp yeniden yapmak.' },
    serh: { ad: 'Tapuda şerh var', f: .94, fix: .012, ay: 2, ne: 'Eski bir borçtan kalan şerh kaldırılmadan satış yapılamaz.' },
    dere: { ad: 'Yapılaşma kısıtı', f: .55, fix: 0, ay: 0, ne: 'Parselin bir kısmı dere koruma bandında. İnşaat yapılamaz.' },
    yol: { ad: 'Yola cephesi yok', f: .76, fix: .06, ay: 6, ne: 'Kadastral yolu yok. Geçit hakkı almak gerekir.' },
  },

  satici: {
    normal: { ad: 'Bireysel satıcı', ask: [1.02, 1.17], res: [.91, .96], sabir: 3, w: 42 },
    sabirli: { ad: 'Acelesi yok', ask: [1.1, 1.28], res: [.94, .98], sabir: 3, w: 18 },
    acil: { ad: 'Acil satılık', ask: [.91, 1.0], res: [.87, .93], sabir: 4, w: 13 },
    miras: { ad: 'Mirasçılardan', ask: [.93, 1.05], res: [.85, .93], sabir: 3, w: 11 },
    muteahhit: { ad: 'Müteahhitten', ask: [1.04, 1.15], res: [.93, .97], sabir: 4, w: 10 },
    icra: { ad: 'İcradan', ask: [.78, .92], res: [.97, .99], sabir: 2, w: 6 },
    rakip: { ad: 'Rakipten', ask: [.7, .8], res: [.96, .98], sabir: 3, w: 0 },
  },

  adlar: ['Ayşe', 'Mehmet', 'Zeynep', 'Mustafa', 'Elif', 'Emre', 'Merve', 'Burak', 'Selin', 'Hakan', 'Derya', 'Onur', 'Gizem', 'Serkan', 'Ebru', 'Can', 'Büşra', 'Kerem', 'Nazlı', 'Tolga', 'Sevgi', 'Yusuf', 'Pınar', 'Volkan', 'Esra', 'Murat', 'İrem', 'Cem', 'Fatma', 'Deniz', 'Aylin', 'Barış', 'Hülya', 'Kaan', 'Leyla', 'Okan'],
  soyad: ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt', 'Özdemir', 'Şimşek', 'Polat', 'Korkmaz', 'Erdem', 'Güneş', 'Aksoy', 'Tekin', 'Bulut', 'Taş'],
  meslek: [['Öğretmen', 8], ['Memur', 14], ['Hemşire', 10], ['Yazılımcı', 6], ['Serbest çalışan', -12], ['Garson', -8], ['Mühendis', 8], ['Emekli', 12], ['Kurye', -10], ['Bankacı', 9], ['Üniversite öğrencisi', -4], ['Doktor', 12], ['Esnaf', 0], ['Grafiker', -4], ['Muhasebeci', 8], ['Satış temsilcisi', -2]],
  isyeri: [['Zincir market', 18], ['Eczane', 16], ['Kahve dükkânı', -4], ['Kuaför', 0], ['Banka şubesi', 20], ['Butik', -10], ['Fırın', 6], ['Diş kliniği', 10], ['Telefoncu', -4], ['Lokanta', -6], ['Hukuk bürosu', 10], ['Yazılım şirketi', 6], ['Mimarlık ofisi', 2], ['Lojistik firması', 4], ['Yeni girişim', -14], ['Muhasebe bürosu', 12]],

  // Piyasa dönemleri: t hedef enflasyon, rr reel faiz, hg yıllık reel konut artışı, rg reel kira artışı
  donem: {
    dez: { ad: 'Dezenflasyon', t: 13, k: .035, rr: 6, hg: -1, rg: 2, liq: .9, sure: [14, 30], next: { canli: .6, durgun: .2, sok: .2 } },
    canli: { ad: 'Canlanma', t: 19, k: .05, rr: 1, hg: 8, rg: 2.5, liq: 1.15, sure: [12, 26], next: { balon: .5, dez: .3, durgun: .2 } },
    balon: { ad: 'Balon', t: 30, k: .06, rr: -5, hg: 18, rg: 5, liq: 1.35, sure: [8, 18], next: { durgun: .5, sok: .5 } },
    durgun: { ad: 'Durgunluk', t: 17, k: .05, rr: 10, hg: -10, rg: -2, liq: .62, sure: [8, 20], next: { canli: .6, dez: .4 } },
    sok: { ad: 'Kur şoku', t: 56, k: .13, rr: -3, hg: 1, rg: -5, liq: .7, sure: [5, 10], next: { dez: .8, durgun: .2 } },
  },

  proje: {
    metro: { ad: 'metro hattı', et: [9, 17], kira: .7 },
    donusum: { ad: 'kentsel dönüşüm bölgesi', et: [8, 14], kira: .6 },
    kampus: { ad: 'üniversite kampüsü', et: [5, 9], kira: 1.6 },
    sahil: { ad: 'sahil düzenlemesi', et: [6, 11], kira: .6, sahil: 1 },
    lojistik: { ad: 'lojistik ve iş merkezi', et: [6, 11], kira: 1 },
    hastane: { ad: 'şehir hastanesi', et: [5, 9], kira: 1.3 },
    atik: { ad: 'atık aktarma tesisi', et: [-12, -6], kira: 1 },
  },

  ofis: [
    { ad: 'Evden çalışma', kur: 0, gider: 0, ekip: 1, ilan: 0, mesai: 0, ne: 'Mutfak masası ve bir telefon.' },
    { ad: 'Mahalle ofisi', kur: 450000, gider: 48000, ekip: 4, ilan: 8, mesai: 1, ne: 'Vitrinli dükkân. Kendi satışlarında komisyon ödemezsin.' },
    { ad: 'Plaza ofisi', kur: 3000000, gider: 230000, ekip: 9, ilan: 16, mesai: 2, ne: 'Kurumsal müşteriler ve daha fazla ilan.' },
    { ad: 'Holding merkezi', kur: 18000000, gider: 900000, ekip: 22, ilan: 26, mesai: 3, ne: 'Bankalar faizde 2 puan indirim yapar, ticari kredi oranın yükselir.' },
  ],
  ekip: {
    danisman: { ad: 'Emlak danışmanı', maas: 72000, ne: 'Kişi başı ayda 2 ek görüşme, ikna şansı artar.', cok: 3 },
    portfoy: { ad: 'Portföy yöneticisi', maas: 85000, ne: 'Boş birimlere kiracı bulur, geciken kirayı takip eder. Her biri yönetim kapasitesine 22 ekler.', cok: 8 },
    avukat: { ad: 'Avukat', maas: 98000, ne: 'Tahliye ve tapu davaları neredeyse yarı sürede biter.' },
    usta: { ad: 'Teknik ekip', maas: 92000, ne: 'Tadilat ve onarım %15 ucuzlar, binalar daha yavaş eskir. Her ekip kapasiteye 8 ekler.', cok: 4 },
    musavir: { ad: 'Mali müşavir', maas: 46000, ne: 'Gelir ve değer artış vergisini %12 azaltır.' },
    analist: { ad: 'Piyasa analisti', maas: 88000, ne: 'Değer tahminleri keskinleşir, projelerin gerçekleşme ihtimalini görürsün.' },
  },

  unvan: [[0, 'Çırak'], [10e6, 'Emlakçı'], [30e6, 'Yatırımcı'], [80e6, 'Portföy sahibi'], [220e6, 'Geliştirici'], [700e6, 'Holding'], [2.5e9, 'İstanbul\'un emlak devi']],

  zorluk: {
    kolay: { ad: 'Aile desteği', nakit: 12e6, maas: 95000, not: 1450, ne: '12 mn TL sermaye, düzenli maaş, iyi kredi notu.' },
    normal: { ad: 'Birikim', nakit: 5e6, maas: 90000, not: 1300, ne: '5 mn TL birikim ve maaşlı bir iş.' },
    zor: { ad: 'Sıfıra yakın', nakit: 2.2e6, maas: 62000, not: 1050, ne: '2,2 mn TL, düşük maaş, zayıf kredi notu.' },
  },
};
if (typeof module !== 'undefined') module.exports = DATA;
