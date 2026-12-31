// Tapu: İstanbul — hanedan verisi. Bütün aileler, kişiler, şirketler ve siyasi yapılar kurgudur.
(() => {
  const D = typeof DATA !== 'undefined' ? DATA : require('./data.js'); if (D.hd) return;
  D.hd = {
    kadin: ['Ayşe', 'Zeynep', 'Elif', 'Merve', 'Selin', 'Derya', 'Gizem', 'Ebru', 'Büşra', 'Nazlı', 'Sevgi', 'Pınar', 'Esra', 'İrem', 'Fatma', 'Aylin', 'Hülya', 'Leyla', 'Defne', 'Nehir', 'Asya', 'Ceren', 'Melis', 'Nilüfer', 'Sibel', 'Handan', 'Feride', 'Belgin', 'Meryem', 'Azra', 'Nermin', 'Lale'],
    erkek: ['Mehmet', 'Mustafa', 'Emre', 'Burak', 'Hakan', 'Onur', 'Serkan', 'Can', 'Kerem', 'Tolga', 'Yusuf', 'Volkan', 'Murat', 'Cem', 'Barış', 'Kaan', 'Okan', 'Ali', 'Ömer', 'Selim', 'Tarık', 'Levent', 'Orhan', 'Halil', 'Aras', 'Mert', 'Yiğit', 'Eren', 'Nuri', 'Rıza', 'Haluk', 'Vedat'],
    soy: ['Yalın', 'Kaya', 'Demirci', 'Çelik', 'Şahin', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Kılıç', 'Çetin', 'Karaca', 'Kurt', 'Özdemir', 'Şimşek', 'Polat', 'Korkmaz', 'Erdem', 'Güneş', 'Aksoy', 'Tekin', 'Bulut', 'Taşkın', 'Uçar', 'Sezgin', 'Toprak', 'Sönmez', 'Akın'],

    koken: {
      esnaf: ['Esnaf çocuğu', 'Pazarlığı babandan öğrendin.', 'İş bilgin yüksek başlar.'],
      memur: ['Memur çocuğu', 'Evde borç ayıp sayılırdı.', 'Bankalar sana güvenir.'],
      koy: ['Köyden gelen', 'Yorulmak nedir bilmezsin.', 'Sağlığın güçlü, yükü iyi taşırsın.'],
      dusmus: ['Düşmüş zengin', 'Soyadını hâlâ hatırlayanlar var.', 'Çevren geniş ama eski bir düşmanın var.'],
    },

    // r: yıllık reel sermaye getirisi, oyn: oynaklık, beta: ekonomiye bağlılık, fx: dolara bağlılık, siy: devlete bağlılık, min: en küçük giriş (2027 TL), dv: ciro / sermaye
    sek: {
      gida: { ad: 'Gıda', r: .195, oyn: .5, beta: .35, fx: .1, siy: .2, min: 14e6, dv: 1.9, renk: '#5b8c3a', ne: 'İnsan her zaman yemek yer. Krizde bile ayakta kalır.', on: ['Bereket', 'Yayla', 'Harman', 'Pınar başı', 'Köşk'], son: 'Gıda' },
      lojistik: { ad: 'Lojistik', r: .205, oyn: .75, beta: .8, fx: .2, siy: .3, min: 20e6, dv: 1.6, renk: '#d2762a', ne: 'Kamyon, depo, kargo. Ticaret canlıyken uçar.', on: ['Rota', 'Kervan', 'Menzil', 'Transit'], son: 'Lojistik' },
      teknoloji: { ad: 'Teknoloji', r: .301, oyn: 1.9, beta: .7, fx: .5, siy: .25, min: 12e6, dv: 1.1, renk: '#6a5acd', ne: 'Ya çok büyür ya söner. İyi yönetici şart.', on: ['Bulut', 'Piksel', 'Algo', 'Kodera', 'Veri'], son: 'Teknoloji' },
      perakende: { ad: 'Perakende', r: .192, oyn: .7, beta: 1, fx: -.3, siy: .2, min: 28e6, dv: 2.6, renk: '#c23b3b', ne: 'Mağaza zincirleri. Halkın alım gücüne bağlı.', on: ['Çarşı', 'Vitrin', 'Meydan', 'Moda Evi'], son: 'Mağazaları' },
      insaat: { ad: 'İnşaat', r: .256, oyn: 1.35, beta: 1.5, fx: -.3, siy: .8, min: 35e6, dv: 1.3, renk: '#b99a63', ne: 'İyi zamanda çok kazandırır, durgunlukta batırır.', on: ['Temel', 'Kubbe', 'Sütun', 'Taş Ocağı'], son: 'Yapı' },
      turizm: { ad: 'Turizm', r: .230, oyn: 1.2, beta: .5, fx: .8, siy: .2, min: 42e6, dv: .9, renk: '#2ba6b8', ne: 'Otel zinciri ve acente. Dolar yükselince kazanır.', on: ['Mavi Koy', 'Yelken', 'Güneş', 'Liman'], son: 'Turizm' },
      medya: { ad: 'Medya', r: .134, oyn: 1, beta: .9, fx: -.1, siy: 1, min: 50e6, dv: .8, renk: '#b5246f', ne: 'Az kazandırır ama sesin duyulur. Nüfuz getirir, düşman da.', on: ['Kanal', 'Gündem', 'Ekran', 'Manşet'], son: 'Medya' },
      sanayi: { ad: 'Sanayi', r: .211, oyn: .85, beta: .9, fx: .4, siy: .3, min: 65e6, dv: 1.4, renk: '#48646a', ne: 'Fabrika kurar, ihracat yaparsın. Ağır ama sağlam.', on: ['Demirbaş', 'Çark', 'Örs', 'Mihver'], son: 'Sanayi' },
      saglik: { ad: 'Sağlık', r: .186, oyn: .4, beta: .15, fx: 0, siy: .5, min: 75e6, dv: .9, renk: '#1f8a5b', ne: 'Hastaneler. Sakin, güvenli, pahalı giriş.', on: ['Şifa', 'Deva', 'Umut', 'Hekim'], son: 'Sağlık' },
      enerji: { ad: 'Enerji', r: .195, oyn: .95, beta: .35, fx: -.4, siy: 1, min: 150e6, dv: .7, renk: '#e0a21c', ne: 'Santraller. Devlet kararlarına çok bağlı.', on: ['Rüzgâr', 'Işık', 'Volt', 'Doruk'], son: 'Enerji' },
      finans: { ad: 'Finans', r: .250, oyn: 1.25, beta: 1.4, fx: -.2, siy: .7, min: 240e6, dv: .5, renk: '#0b3f4b', ne: 'Sigorta ve yatırım. Kriz en önce burayı vurur.', on: ['Teminat', 'Kasa', 'Birikim', 'Denge'], son: 'Finans' },
    },

    // mal: 2027 TL yatırım, sure: ay, izin: gereken nüfuz, get: yıllık net gelir / yatırım, kisi: işe alınan
    dev: {
      carsi: { ad: 'Çarşı', mal: 70e6, sure: 13, izin: 2, get: .152, sek: 'perakende', oyn: 1, kisi: 140, ne: 'On beş dükkân ve bir otopark. Dev işlere ilk adım.' },
      rezidans: { ad: 'Butik rezidans', mal: 170e6, sure: 16, izin: 4, get: 0, sat: 1.36, sek: 'insaat', oyn: 1.3, kisi: 300, ne: 'Yap ve daire daire sat. Zamanlama her şeydir.' },
      fabrika: { ad: 'Fabrika', mal: 380e6, sure: 18, izin: 10, get: .15, sek: 'sanayi', oyn: .8, kisi: 1200, ne: 'İhracat için üretim tesisi. Sanayi şirketin varsa daha verimli.' },
      veri: { ad: 'Veri merkezi', mal: 700e6, sure: 18, izin: 12, get: .165, sek: 'teknoloji', oyn: 1.4, kisi: 200, ne: 'Yapay zekâ çağının deposu. Talep dalgalı, elektrik pahalı.' },
      avm: { ad: 'AVM', mal: 850e6, sure: 24, izin: 18, get: .142, sek: 'perakende', oyn: 1, kisi: 2500, ne: 'Mağaza kirası toplarsın. Aynı şehirde rakip AVM varsa zorlanır.' },
      tatil: { ad: 'Tatil köyü', mal: 1000e6, sure: 26, izin: 18, get: .155, sek: 'turizm', oyn: 1.3, kisi: 900, sahil: 1, ne: 'Yalnız sahil şehirlerinde. Döviz kazandırır, sezona bağlı.' },
      ruzgar: { ad: 'Rüzgâr santrali', mal: 1200e6, sure: 20, izin: 30, get: .135, sek: 'enerji', oyn: .5, kisi: 150, ne: 'Kurulduktan sonra sessizce para basar. İzni zor.' },
      hastane: { ad: 'Özel hastane', mal: 1300e6, sure: 28, izin: 24, get: .13, sek: 'saglik', oyn: .4, kisi: 1800, ne: 'Düzenli gelir ve saygınlık.' },
      gokdelen: { ad: 'Gökdelen', mal: 1700e6, sure: 34, izin: 35, get: .138, sek: 'insaat', oyn: 1.1, kisi: 3500, ne: 'Şehrin siluetinde senin adın yazar. Ofis kirasına bağlı.' },
      stadyum: { ad: 'Stadyum ve kulüp', mal: 2400e6, sure: 30, izin: 40, get: .055, sek: 'medya', oyn: 1.2, kisi: 800, un: 1, ne: 'Para kazandırmaz. Ama bütün şehir adını ezberler.' },
      karma: { ad: 'Yeni yaşam merkezi', mal: 3600e6, sure: 44, izin: 45, get: .152, sek: 'insaat', oyn: 1.1, kisi: 6000, ne: 'Konut, ofis, AVM, otel bir arada. Kendi mahalleni kurarsın.' },
      liman: { ad: 'Liman', mal: 5200e6, sure: 50, izin: 60, get: .16, sek: 'lojistik', oyn: .7, kisi: 2200, sahil: 1, ne: 'Ülkenin kapısını tutarsın. Devletle iyi geçinmen gerekir.' },
    },

    // sv: 2027 TL servet, hiz: büyüme, sal: saldırganlık, kin: unutmama, soz: sözünde durma, nuf: nüfuz
    aile: [
      { ad: 'Akıncızade', un: 'Akıncızade Holding', mer: 'ist', sv: 210e9, borc: .22, hiz: .75, sal: .28, kin: .45, soz: .85, nuf: 82, renk: '#1f4e8c', sek: { sanayi: 5, finans: 4, enerji: 3, perakende: 2 }, reis: ['Haluk', 'E', 71], var: ['Nermin', 'K', 44], ne: 'Üç kuşaktır zirvede. Acele etmez, küçük oyuncuyu önce görmezden gelir.' },
      { ad: 'Sarpdağlı', un: 'Sarpdağlı Grubu', mer: 'ank', sv: 86e9, borc: .55, hiz: 1.25, sal: .85, kin: .8, soz: .3, nuf: 90, renk: '#8c2f1f', sek: { insaat: 6, enerji: 4, medya: 2 }, reis: ['Vedat', 'E', 58], var: ['Kaan', 'E', 31], ne: 'Devlet ihaleleriyle büyüdü. Yoluna çıkanı ezer, borcu da boyundan büyüktür.' },
      { ad: 'Günhanoğlu', un: 'Günhanoğlu Şirketler Topluluğu', mer: 'ist', sv: 48e9, borc: .4, hiz: 1.05, sal: .6, kin: .95, soz: .5, nuf: 66, renk: '#8a2f86', sek: { perakende: 5, medya: 5, turizm: 2 }, reis: ['Belgin', 'K', 63], var: ['Selim', 'E', 36], ne: 'Gazeteleri ve mağazaları var. Kendisine yapılanı asla unutmaz.' },
      { ad: 'Bozokhan', un: 'Bozokhan Holding', mer: 'gaz', sv: 27e9, borc: .18, hiz: 1, sal: .3, kin: .35, soz: .97, nuf: 48, renk: '#4d7a2b', sek: { gida: 5, sanayi: 4, lojistik: 3 }, reis: ['Halil', 'E', 66], var: ['Meryem', 'K', 34], ne: 'Antep\'ten çıkma sanayici. Sözü senettir, ihaneti affetmez.' },
      { ad: 'Arvenli', un: 'Arvenli Ventures', mer: 'ist', sv: 13e9, borc: .3, hiz: 1.7, sal: .55, kin: .4, soz: .6, nuf: 34, renk: '#2b7f8f', sek: { teknoloji: 6, finans: 3, medya: 1 }, reis: ['Defne', 'K', 38], var: ['Aras', 'E', 24], ne: 'Yeni nesil zengin. Hızlı büyür, hızlı karar verir, geleneklere güler.' },
      { ad: 'Tunaboylu', un: 'Tunaboylu Turizm ve Yatırım', mer: 'ant', sv: 5.5e9, borc: .62, hiz: .7, sal: .4, kin: .5, soz: .7, nuf: 40, renk: '#c08a1c', sek: { turizm: 6, saglik: 2, insaat: 2 }, reis: ['Orhan', 'E', 69], var: ['Ceren', 'K', 29], ne: 'Eski ihtişamını arayan otelci aile. Borcu çok, dostluğu değerli.' },
    ],
    zen: ['Cavit Orman', 'Suna Tarhan', 'Bekir Uluç', 'Neslihan Var', 'Tahsin Göker', 'Yekta Mercan', 'Oya Sipahi', 'Rauf Keskin', 'Jale Dinç', 'Fikret Alaca', 'Perihan Us', 'Şevket Baran', 'Gönül Akman', 'Turgay Esen', 'Mualla Şenol', 'Ziya Kutay'],
    zenSv: [7.5e9, 4.6e9, 3.1e9, 2.2e9, 1.6e9, 1.2e9, 880e6, 640e6, 460e6, 330e6, 240e6, 175e6, 125e6, 90e6, 62e6, 42e6],

    luks: {
      araba: { ad: 'Klasik araba koleksiyonu', f: 14e6, g: 60e3, ne: 'Stresini alır.', stres: 3 },
      yali: { ad: 'Boğaz\'da yalı', f: 420e6, g: 650e3, ne: 'Aile mutlu olur, davetler nüfuz getirir.', stres: 4, mutlu: 8, nuf: 6 },
      yat: { ad: 'Yat', f: 160e6, g: 900e3, ne: 'İş anlaşmaları denizde yapılır. Basının dilinden kurtulamazsın.', stres: 6, nuf: 3, goz: 1 },
      ucak: { ad: 'Özel uçak', f: 700e6, g: 3.2e6, ne: 'Zaman kazandırır, daha çok şirketi yönetebilirsin.', stres: 3, guc: 1, goz: 1 },
      sanat: { ad: 'Sanat müzesi', f: 260e6, g: 700e3, ne: 'Adın saygıyla anılır.', itibar: 10, nuf: 4 },
      vakif: { ad: 'Aile vakfı ve okullar', f: 340e6, g: 1.4e6, ne: 'En kalıcı miras. Zor günde halk arkanda durur.', itibar: 16, nuf: 7, vakif: 1 },
      saray: { ad: 'Yurt dışında malikâne', f: 950e6, g: 1.8e6, ne: 'Ülkede işler karışırsa gidecek bir yerin olur.', stres: 5, goz: 1, kacis: 1 },
    },
    // yurt dışı varlıklar: usd fiyat, g: yıllık dolar getirisi
    yd: {
      berlin: { ad: 'Berlin\'de apartman bloğu', usd: 9e6, g: .034, art: .02, oyn: .035 },
      dubai: { ad: 'Dubai\'de ofis katları', usd: 22e6, g: .058, art: .012, oyn: .09 },
      londra: { ad: 'Londra\'da otel', usd: 70e6, g: .045, art: .018, oyn: .06 },
      fon: { ad: 'Amerikan teknoloji fonu', usd: 40e6, g: 0, art: .085, oyn: .2 },
      newyork: { ad: 'New York\'ta gökdelen', usd: 380e6, g: .042, art: .022, oyn: .07 },
    },
    kurul: {
      genel: ['Genel müdür', 'Bütün şirketleri koordine eder. En çok yönetim gücünü o verir.'],
      finans: ['Finans müdürü', 'Krediyi ucuzlatır, borç krizini önceden görür.'],
      hukuk: ['Hukuk müşaviri', 'Davaları zayıflatır, tuzakları fark eder.'],
      iletisim: ['İletişim müdürü', 'İtibarını korur, basınla ilgilenir.'],
      istihbarat: ['Strateji müdürü', 'Rakiplerin planlarını önceden duyar.'],
    },
    huy: { cesur: ['Cesur', 'Risk alır.'], tutumlu: ['Tutumlu', 'Parayı korur.'], hayalperest: ['Hayalperest', 'Büyük düşünür, ayrıntıyı kaçırır.'], sorumsuz: ['Gece kuşu', 'Eğlenceyi işe tercih eder.'], adil: ['Adil', 'Herkes ona güvenir.'], kurnaz: ['Kurnaz', 'Kapalı kapıları açar, sınırları zorlar.'], caliskan: ['Çalışkan', 'İlk gelir, son çıkar.'], alingan: ['Alıngan', 'Kırgınlığını saklar, unutmaz.'] },
  };
  D.unvan = [[0, 'Çırak'], [10e6, 'Emlakçı'], [30e6, 'Yatırımcı'], [80e6, 'Patron'], [220e6, 'Sanayici'], [700e6, 'Holding sahibi'], [2.5e9, 'İş dünyasının devi'], [10e9, 'Büyük patron'], [52e9, 'Dolar milyarderi'], [160e9, 'İmparator']];
  D.subeHak = [1, 2, 3, 5, 7, 9, 9, 9, 9, 9];
})();
if (typeof module !== 'undefined') module.exports = typeof DATA !== 'undefined' ? DATA : require('./data.js');
