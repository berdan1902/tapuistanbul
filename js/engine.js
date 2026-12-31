// Tapu: İstanbul — oyun motoru (arayüzden bağımsız). Bir tur = bir ay.
const Oyun = (() => {
  const D = typeof DATA !== 'undefined' ? DATA : (require('./sehir.js'), require('./hveri.js'));
  let S = null;
  const ILCE = Object.fromEntries(D.ilce.map(i => [i.id, i]));
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  let I = null; // oteller ve işletmeler modülü
  let H = null; // hayat, aile, holding ve rakipler modülü
  let W = null; // yaşayan dünya modülü, dosyanın sonunda kurulur
  // ---------- yardımcılar ----------
  const rnd = () => { let t = (S.seed = (S.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rr = (a, b) => a + rnd() * (b - a);
  const ri = (a, b) => Math.floor(rr(a, b + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const ch = p => rnd() < p;
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const poisson = l => { let k = 0, p = 1, L = Math.exp(-l); do { k++; p *= rnd(); } while (p > L && k < 12); return k - 1; };
  const weighted = o => { let t = 0; for (const k in o) t += o[k]; let r = rnd() * t; for (const k in o) if ((r -= o[k]) <= 0) return k; return Object.keys(o)[0]; };
  const id = () => ++S.sayac;
  const yuvar = v => { const a = Math.abs(v), s = a >= 5e7 ? 5e5 : a >= 1e7 ? 1e5 : a >= 1e6 ? 25000 : a >= 1e5 ? 1000 : 100; return Math.round(v / s) * s; };
  const kisi = () => pick(D.adlar) + ' ' + pick(D.soyad);
  const tarih = m => AY[m % 12] + ' ' + (2027 + Math.floor(m / 12));
  const cpi = () => S.mk.cpi;
  const reel = v => v / S.mk.cpi;
  const ekip = k => !!S.ekip[k];
  const kasa = (kalem, tutar) => { if (!tutar) return; S.nakit += tutar; S.defter[kalem] = (S.defter[kalem] || 0) + tutar; };
  const portEtki = (d, y) => { const M = S.mulk.filter(p => !p.kiralik && (!d || p.d === d)); if (!M.length || !d) return ''; const v = M.reduce((t, p) => t + deger(p), 0), ad = `${ILCE[d].ad} ilçesindeki ${M.length} mülkün`; return y ? `${ad} etkileniyor. Toplam değerine aylara yayılarak yaklaşık ${tl(Math.abs(v * y))} ${y > 0 ? 'eklenebilir' : 'eksi yazabilir'}.` : `${ad} yakından ilgili.`; };
  const haber = (tip, m, ilce, ek = {}) => { const h = { m: S.ay, tip, t: m, ilce }; if (ek.n) h.n = ek.n; const e = ek.e || (S.mulk && ilce ? portEtki(ilce, ek.y) : ''); if (e) h.e = e; S.haber.unshift(h); if (S.haber.length > 90) S.haber.length = 90; };
  const bildir = (tip, t, pid, biz) => S.kutu.push(biz ? { tip, t, biz } : { tip, t, pid });
  const ekle = (p, c) => { p.ek = (p.ek || 0) + c; p.ekR = (p.ekR || 0) + c / cpi(); };          // mülke yapılan yatırım, nominal ve reel
  const efekt = (tip, p, snap) => { (S.efekt = S.efekt || []).push(snap ? [tip, p.id, { id: p.id, tur: p.tur, d: p.d, s: p.s, m2: p.m2, yas: p.yas, dur: Math.round(p.dur), arti: [...p.arti], katlar: p.katlar, katNo: p.katNo, tohum: p.tohum, luks: p.luks, yildiz: p.yildiz, tarihi: p.tarihi, imar: p.imar, kusur: [], birim: p.birim.map(u => ({ k: u.k })) }] : [tip, p.id]); if (S.efekt.length > 24) S.efekt.shift(); };
  const kiraEkle = (p, g) => { p.kiraTop = (p.kiraTop || 0) + g; p.netR = (p.netR || 0) + g / cpi(); }; // toplanan kira

  // ---------- değerleme ----------
  const semtOf = p => ILCE[p.d].semt[p.s];
  const m2f = (d, s) => ILCE[d].f * ILCE[d].semt[s][1] * S.ilce[d].p;
  const m2k = (d, s) => ILCE[d].f * ILCE[d].y / 1200 * Math.pow(ILCE[d].semt[s][1], .85) * S.ilce[d].r;
  const insaatM2 = d => 34000 * Math.pow(ILCE[d].f / 70000, .22) * S.mk.insaat * (ekip('usta') ? .93 : 1);
  const arsaBirim = (d, s) => { const f = m2f(d, s) * 1.15; return Math.max(.24 * f, .8 * (f - 1.2 * insaatM2(d))); };
  const yasF = a => Math.max(.78, 1.2 - .0125 * a);
  const durF = c => .8 + .28 * c / 100;
  const TURF = { daire: 1, rezidans: 1.3, mustakil: 1.22, dukkan: 1.45, ofis: 1.02, konut: 1 };
  const TURK = { daire: 1, rezidans: 1.24, mustakil: .85, dukkan: 1.32, ofis: 1.0, konut: 1 };
  const artiF = p => p.arti.reduce((f, a) => f * D.artilar[a][1], 1);
  const kusurF = (p, bilinen) => p.kusur.reduce((f, k) => f * (!bilinen || k.b ? D.kusur[k.id].f : 1), 1);
  const tt = t => S.tt && S.tt[t] ? S.tt[t].v : 1; // türe olan genel talep
  const birimTip = (p, u) => u.k === 'konut' ? (p.tur === 'rezidans' || p.tur === 'mustakil' ? p.tur : 'daire') : u.k;
  const birimDeger = (p, u) => {
    const t = birimTip(p, u);
    return u.m2 * m2f(p.d, p.s) * TURF[t] * Math.pow(100 / u.m2, .08) * yasF(p.yas) * durF(p.dur) * (p.luks ? 1.1 : 1) * tt(t);
  };
  const birimKira = (p, u) => {
    const t = birimTip(p, u);
    return u.m2 * m2k(p.d, p.s) * TURK[t] * Math.pow(100 / u.m2, .16) * (1.08 - .005 * Math.min(p.yas, 40)) * (.74 + .35 * p.dur / 100) * (p.luks ? 1.12 : 1) * (1 + (tt(t) - 1) * .8) * Math.pow(artiF(p), .7) * (p.kusur.some(k => k.id === 'nem') ? .94 : 1);
  };
  const arsaDeger = p => {
    const b = arsaBirim(p.d, p.s);
    return (p.imar ? p.m2 * p.emsal * b : p.m2 * b * .1) * artiF(p) * tt('arsa');
  };
  // mod: 'temiz' kusursuz varsayım, 'bilinen' bilinen kusurlarla, 'gercek' hepsiyle
  function deger(p, mod = 'bilinen') {
    if (p.kiralik) return 0;
    let v;
    if (p.tur === 'arsa') v = arsaDeger(p);
    else if (p.tur === 'otel') v = I.otelDeger(p);
    else {
      v = p.birim.reduce((t, u) => t + birimDeger(p, u), 0) * artiF(p);
      if (p.birim.length > 1) v *= p.kat ? .95 : .86;
      const dolu = p.birim.filter(u => u.kr);
      if (dolu.length) { let o = 0, w = 0; for (const u of dolu) { o += u.kr.kira; w += birimKira(p, u); } const oran = o / w; if (oran < .85) v *= 1 - .12 * (.85 - oran) / .5 * dolu.length / p.birim.length; }
      if (p.birim.length > 1) v = Math.max(v, arsaPayi(p) * .9);
    }
    if (mod !== 'temiz') v *= kusurF(p, mod === 'bilinen');
    if (p.is) {
      if (p.is.tip === 'topraktan') v *= .82 + .16 * (1 - p.is.kalan / p.is.top);
      if (p.is.tip === 'kat') v *= 1 + .25 * (1 - p.is.kalan / p.is.top);
      if (p.is.tip === 'yildiz' || p.is.tip === 'buyut') v += (p.is.harcanan || 0) * .9;
      if (p.is.tip === 'oz') v += p.is.harcanan * 1.08;
      if (p.is.tip === 'donusum') v *= .92 + .1 * (1 - p.is.kalan / p.is.top);
    }
    return v;
  }
  const arsaPayi = p => p.arsaM2 ? p.arsaM2 * p.emsal * arsaBirim(p.d, p.s) : 0;
  const piyasaKira = p => p.birim.reduce((t, u) => t + birimKira(p, u), 0);
  const mevcutKira = p => p.isl ? p.isl.ort : p.otel ? p.otel.mod === 'kira' ? p.otel.kiraG : p.is ? 0 : I.ortKar(p.otel) : p.birim.reduce((t, u) => t + (u.kr ? u.kr.kira : 0), 0);
  const AIDAT = { daire: 30, rezidans: 105, mustakil: 20, dukkan: 14, ofis: 45, apartman: 12, ishani: 26, arsa: 0 };
  // sahibin aylık gideri: dolu birimde bakım payı, boş birimde aidat dahil
  function aylikGider(p) {
    if (p.is && p.is.tip !== 'tadilat') return 0;
    let t = 0;
    for (const u of p.birim) t += u.m2 * (u.kr ? 13 : 13 + AIDAT[p.tur]) * cpi();
    return t;
  }
  const emlakVergi = p => (S.rayic || 1) * emlakVergi0(p), emlakVergi0 = p => p.kiralik || (p.is && p.is.tip === 'topraktan') ? 0 : deger(p) * .32 * (p.tur === 'arsa' ? (p.imar ? .006 : .002) : ['dukkan', 'ofis', 'ishani', 'otel'].includes(p.tur) ? .004 : .002);
  function netYillikKira(p, piyasa) {
    let k = 0, g = 0; if (p.tur === 'otel') return piyasa ? I.otelYillik(p) : I.otelNet(p); if (p.isl && !piyasa) return (p.isl.ort - aylikGider(p)) * 12 - emlakVergi(p) - (p.kiralik ? p.kiralik.kira * 12 : 0);
    for (const u of p.birim) { k += u.kr && !piyasa ? u.kr.kira : birimKira(p, u); g += u.m2 * 13 * cpi(); }
    return (k - g) * 12 - emlakVergi(p) - (p.kiralik ? p.kiralik.kira * 12 : 0);
  }
  // son 12 aydaki beklenmedik onarımlar düşülmüş net getiri
  const bakim12 = p => (p.bak || []).filter(b => S.ay - b[0] < 12).reduce((t, b) => t + b[1], 0);
  const getiriOran = p => { const v = deger(p); return v > 0 ? (netYillikKira(p) - bakim12(p)) / v : 0; };
  // mülkün alıştan beri kazancı: nominal TL ve enflasyondan arındırılmış oran
  function kazanc(p) { if (p.kiralik || p.alis == null) return null; const mal = p.alis + (p.alisMasraf || 0) + (p.ek || 0), v = deger(p), ok = p.otel ? p.otel.kasa : 0, nom = v + ok - mal + (p.kiraTop || 0), mR = (p.alis + (p.alisMasraf || 0)) / p.alisCpi + (p.ekR || 0), rl = (v + ok) / cpi() + (p.netR || 0); return { mal, nom, nomO: nom / mal, reelTL: (rl - mR) * cpi(), reelO: rl / mR - 1, malR: mR * cpi() }; }
  const amortisman = (p, fiyat, piyasa) => { const n = netYillikKira(p, piyasa); return n > 0 ? fiyat / n : Infinity; };

  // ---------- üretim ----------
  const oda = m => m <= 45 ? '1+0' : m <= 66 ? '1+1' : m <= 105 ? '2+1' : m <= 148 ? '3+1' : m <= 190 ? '4+1' : '5+1';
  function kiraciYap(p, u, oran) {
    const ticari = u.k !== 'konut', pz = birimKira(p, u), j = pick(ticari ? D.isyeri : D.meslek);
    const kira = yuvar(pz * oran), gelir = rr(1.7, 5);
    const puan = clamp(44 + (gelir - 2) * 9 + j[1] + (D.sehir[ILCE[p.d].c].krs || 0) + gauss() * 11, 8, 97);
    return { ad: ticari ? j[0] : kisi(), is: ticari ? 'İşyeri' : j[0], kira, puan, gor: clamp(Math.round(puan + gauss() * (ekip('portfoy') ? 4 : 9)), 5, 99), ay: 0, borc: 0, gec: 0, gelir: Math.round(gelir * 10) / 10 };
  }
  function mulk(tur, d, s) {
    const Q = ILCE[d], sm = Q.semt[s], sahil = sm[2], p = { id: id(), tur, d, s, m2: 0, yas: 0, dur: 60, en: 'D', arti: [], kusur: [], birim: [], kat: 0, tohum: ri(0, 9999), luks: 0 };
    const pahali = Q.f * sm[1] > 150000;
    if (tur === 'arsa') {
      const dis = ['silivri', 'arnavutkoy', 'sile', 'cekmekoy', 'buyukcekmece', 'beykoz', 'tuzla', 'basaksehir', 'sancaktepe', 'eyup'].includes(d) || Q.dis, ray = D.sehir[Q.c].metro ? 'metro' : 'durak';
      p.imar = !(dis && ch(.55)); p.m2 = p.imar ? ri(16, dis ? 90 : 48) * 10 : ri(8, 60) * 100;
      p.emsal = p.imar ? pick(dis ? [.4, .6, .8, 1, 1.2] : [1.2, 1.5, 1.75, 2.07]) : 0; p.yas = 0; p.dur = 100; p.en = '-';
      if (ch(.25)) p.arti.push('kose'); if (sahil && ch(.3)) p.arti.push('deniz'); if (ch(.2)) p.arti.push(ray);
      if (ch(.12)) p.kusur.push({ id: 'dere' }); if (ch(.14)) p.kusur.push({ id: 'yol' }); if (ch(.2)) p.kusur.push({ id: 'hisse' });
      return p;
    }
    p.yas = tur === 'rezidans' ? ri(0, 12) : ch(.16) ? 0 : ri(1, ch(.5) ? 45 : 22);
    p.dur = clamp(Math.round(98 - p.yas * rr(.7, 1.9) + gauss() * 6), 22, 100);
    p.en = p.yas <= 3 ? pick(['A', 'B', 'B']) : p.yas <= 15 ? pick(['B', 'C', 'C']) : pick(['C', 'D', 'E']);
    const tek = (k, m) => { p.m2 = m; p.birim = [{ k, m2: m }]; };
    if (tur === 'daire') { tek('konut', pick([48, 55, 60, 75, 80, 85, 90, 95, 100, 110, 120, 135, 150, 170]) + ri(-3, 4)); p.katlar = ri(4, 11); p.katNo = ri(0, p.katlar - 1); }
    if (tur === 'rezidans') { tek('konut', pick([45, 55, 62, 78, 92, 110, 140, 180]) + ri(-3, 4)); p.katlar = ri(16, 38); p.katNo = ri(2, p.katlar); }
    if (tur === 'mustakil') { tek('konut', pahali ? ri(18, 42) * 10 : ri(11, 26) * 10); p.katlar = ri(2, 3); p.arsaM2 = Math.round(p.m2 * rr(.9, 2)); p.emsal = 1; }
    if (tur === 'dukkan') { tek('dukkan', pick([28, 35, 45, 60, 80, 110, 160]) + ri(-3, 5)); p.katlar = ri(3, 7); }
    if (tur === 'ofis') { tek('ofis', pick([55, 70, 90, 120, 160, 220]) + ri(-4, 6)); p.katlar = ri(5, 20); p.katNo = ri(1, p.katlar); }
    if (tur === 'apartman' || tur === 'ishani') {
      const kt = tur === 'apartman' ? ri(3, 6) : ri(3, 7), her = tur === 'apartman' ? pick([1, 2, 2]) : pick([1, 2]), m = tur === 'apartman' ? ri(65, 115) : ri(70, 170);
      if (ch(tur === 'ishani' ? .9 : .4)) p.birim.push({ k: 'dukkan', m2: ri(50, 130) });
      for (let i = 0; i < kt * her; i++) p.birim.push({ k: tur === 'apartman' ? 'konut' : 'ofis', m2: m + ri(-4, 4) });
      p.katlar = kt + 1; p.m2 = p.birim.reduce((t, u) => t + u.m2, 0); p.arsaM2 = Math.round(m * her * 1.35); p.emsal = Math.round((p.m2 / p.arsaM2) * 1.12 * 100) / 100;
      p.kat = ch(.35) ? 1 : 0;
    }
    if (tur === 'otel') I.otelYap(p);
    // artılar
    const A = p.arti, konut = tur !== 'otel' && tur !== 'dukkan' && tur !== 'ofis' && tur !== 'ishani';
    if (sahil) { const bg = ['besiktas', 'sariyer', 'beykoz', 'uskudar', 'beyoglu'].includes(d); if (ch(bg ? .3 : .28)) A.push(bg ? 'bogaz' : 'deniz'); }
    if (ch(.24)) A.push(D.sehir[Q.c].metro ? 'metro' : 'durak');
    if (tur === 'otel' && (['fatih', 'beyoglu'].includes(d) || sm[3] === 't') && p.yas > 24 && ch(.4)) { A.push('tarihi'); p.tarihi = 1; }
    if (tur === 'dukkan') { if (ch(.35)) A.push('cadde'); if (ch(.25)) A.push('kose'); if (ch(.15)) A.push('arka'); }
    else {
      if (konut && tur !== 'mustakil' && tur !== 'rezidans') { if (p.yas < 25 && ch(.75)) A.push('asansor'); else if (p.katNo > 3) A.push('merdiven'); if (p.katNo === 0) A.push(ch(.3) ? 'bodrum' : 'giris'); }
      if (tur === 'mustakil' && ch(.6)) A.push('bahce'); if (p.yas < 15 && ch(.4)) A.push('otopark'); if (tur === 'daire' && p.yas < 18 && ch(.3)) A.push('site'); if (ch(.13)) A.push('park'); if (ch(.12)) A.push('gurultu');
    }
    // gizli kusurlar
    const K = (k, o) => ch(o) && p.kusur.push({ id: k });
    K('kacak', p.yas > 8 ? .1 : .03); K('iskan', tur === 'rezidans' ? .05 : .11); K('hisse', .05); K('tesisat', p.yas > 18 ? .28 : .02); K('nem', p.yas > 10 ? .16 : .03); K('riskli', p.yas > 26 ? .32 * (.6 + Q.risk) : 0); K('serh', .05);
    return p;
  }
  function semtSec(d) { return ri(0, ILCE[d].semt.length - 1); }
  function ilanYap(butce, zd, zt) {
    let L, n = 0;
    do {
      n++;
      const w = {}; for (const k in D.tur) w[k] = D.tur[k].w;
      const tur = zt || weighted(w), d = zd || pick(W.acikIlce()).id, p = mulk(tur, d, semtSec(d));
      const w2 = {}; for (const k in D.satici) w2[k] = D.satici[k].w; if (p.yas > 1) w2.muteahhit = 0; else if (tur !== 'arsa') w2.muteahhit = 60;
      const kira = !zt && tur !== 'arsa' && tur !== 'otel' && tur !== 'mustakil' && ch(.2);
      if (kira) {
        const toplu = p.birim.length > 1, alt = toplu || ch(.45), pz = piyasaKira(p);
        L = { id: p.id, p, tip: 'kira', alt, kira: yuvar(pz * (alt ? rr(toplu ? .56 : .7, .84) : rr(.92, 1.12))), sure: pick([36, 48, 60]), dep: 3, ay: 0 };
        break;
      }
      // içinde kiracı olabilir
      if (tur !== 'arsa' && p.yas > 0) for (const u of p.birim) if (ch(p.birim.length > 1 ? .72 : .38)) { u.kr = kiraciYap(p, u, ch(.4) ? rr(.42, .75) : rr(.8, 1.02)); u.kr.ay = ri(1, 50); }
      const sk = weighted(w2), st = D.satici[sk];
      if (sk === 'icra') { if (ch(.35)) p.kusur.some(k => k.id === 'serh') || p.kusur.push({ id: 'serh' }); }
      const gizler = p.kusur.length && ch(.55);
      let baz = deger(p, gizler ? 'temiz' : 'gercek');
      if (sk === 'muteahhit' && p.yas <= 1 && ['daire', 'rezidans'].includes(tur) && ch(.6)) { const t = ri(8, 26); p.is = { tip: 'topraktan', kalan: t, top: t, risk: rr(.3, 1) }; p.yas = 0; p.dur = 100; p.birim.forEach(u => delete u.kr); p.kusur = []; baz = deger(p, 'temiz'); }
      const yr = ILCE[d].c === 'ist' ? 1 : .94; /* şubeli şehirlerde büyük yatırımcı az, satıcı pazarlığa daha açık */ const f = baz * rr(...st.ask) * (gizler ? rr(.88, .98) : 1) * (yr + .01 * (yr < 1));
      L = { id: p.id, p, tip: 'satis', fiyat: yuvar(f), taban: f * rr(...st.res) * (yr < 1 ? .98 : 1), sk, sabir: st.sabir, eks: 0, ay: 0, e: gauss() * .055 };
    } while (butce && n < 7 && L.fiyat > butce);
    if (L.p) L.yeni = 1;
    return L;
  }
  // şehir başına ilan sayısı: şubeler açıldıkça İstanbul listesi biraz kısalır
  const ilanHedef = c => c === 'ist' ? 230 - Math.min(50, (W.acikSehir().length - 1) * 10) + D.ofis[S.ofis].ilan * 2 : Math.min(46, D.sehirIlce[c].length * 7 + 6);
  function ilanTazele(ilk) {
    S.ilan = S.ilan.filter(L => { L.yeni = 0; L.ay++; return !ch(L.ay > 5 ? .5 : .24); });
    for (const L of S.ilan) {
      const g = S.ilce[L.p.d].son;
      if (L.tip === 'kira') { L.kira = yuvar(L.kira * (1 + g * .8)); continue; }
      L.taban *= 1 + g * .9; L.sabir = Math.max(L.sabir, L.sabir > 0 ? 2 : 0);
      if (ch(.3)) { L.fiyat = yuvar(L.fiyat * rr(.93, .985)); L.indirim = 1; } else L.fiyat = yuvar(L.fiyat * (1 + g * .9));
      if (L.fiyat < L.taban) L.taban = L.fiyat * .99;
    }
    ilanDoldur();
    if (ilk) S.ilan.forEach(L => { L.yeni = 0; L.ay = ri(0, 4); });
  }
  // hedef sayıya tamamlar; her ilçede en az 3 satılık daire bulundurur
  function ilanDoldur() {
    const guc = Math.max((S.nakit + S.mevduat) * 1.7, 2.6e6 * cpi()), say = {}, dr = {}, ot = {};
    for (const L of S.ilan) { const c = ILCE[L.p.d].c; say[c] = (say[c] || 0) + 1; if (L.tip === 'satis' && L.p.tur === 'daire') dr[L.p.d] = (dr[L.p.d] || 0) + 1; if (L.p.tur === 'otel') ot[c] = (ot[c] || 0) + 1; }
    for (const c of W.acikSehir()) {
      const Q = D.sehirIlce[c], ek = L => { S.ilan.push(L); say[c] = (say[c] || 0) + 1; if (L.tip === 'satis' && L.p.tur === 'daire') dr[L.p.d] = (dr[L.p.d] || 0) + 1; if (L.p.tur === 'otel') ot[c] = (ot[c] || 0) + 1; }, h = ilanHedef(c);
      while ((say[c] || 0) < h) ek(ilanYap(ch(.45) ? guc : 0, pick(Q).id));
      for (const q of Q) while ((dr[q.id] || 0) < 3) ek(ilanYap(0, q.id, 'daire'));
      const n = { ist: 7, ant: 5, izm: 3, tra: 3 }[c] || 2; while ((ot[c] || 0) < n) { const w = {}; Q.forEach(i => w[i.id] = I.PROF[i.id][4] + 6); ek(ilanYap(0, weighted(w), 'otel')); }
    }
  }
  // ilan için görünen değer tahmini [alt, üst]
  function tahmin(L) {
    const p = L.p;
    if (L.eks) { const v = deger(p, 'gercek'); return [v * .98, v * 1.02]; }
    const v = deger(p, 'temiz') * (1 + L.e * (ekip('analist') ? .5 : 1)), b = ekip('analist') ? .045 : .09; return [v * (1 - b), v * (1 + b)];
  }

  // ---------- yeni oyun ----------
  function yeni(ad, zor, tohum) {
    const z = D.zorluk[zor];
    S = {
      v: 1, seed: tohum || (Date.now() % 2147483647), sayac: 0, ad, zor, ay: 0, nakit: z.nakit, mevduat: 0, not: z.not, itibar: 30, isVar: true, maas: z.maas, ofis: 0, ekip: {}, mesai: 2,
      mk: { enf: 30, pol: 36, h12: [], cpi: 1, insaat: 1, donem: 'dez', kalan: 0, liq: .9, reelK: 0 }, ilce: {}, ilan: [], mulk: [], kredi: [], musteri: [], proje: [], haber: [], kutu: [], olay: [], defter: {}, gecmisDefter: [], tarihce: [],
      vergi: { konut: 0, ticari: 0, stopaj: 0, dak: 0, borc: 0 }, dilim: 1, ayar: { zam: 1, sigorta: 0 }, kriz: 0, bitti: 0, rekor: 0, basari: {}, satis: [], brk6: [0, 0, 0, 0, 0, 0], kiyas: { mev: z.nakit, enf: z.nakit }, bas: z.nakit, karne: null, ist: { alis: 0, satis: 0, komisyon: 0, kira: 0 },
    };
    S.mk.h12 = Array.from({ length: 12 }, (_, i) => 32.4 - i * .22); S.mk.kalan = ri(14, 26);
    for (const I of D.ilce) S.ilce[I.id] = { p: 1, r: 1, tr: (I.pot - .45) * 3 + gauss() * 1.4, mo: 0, son: .02, h: [] };
    W.gecir(S); I.gecir(S); for (const k in S.tt) S.tt[k].v = 1; I.yerYenile(); S.v = 3; S.tempo = 'oto'; H.gecir(S);
    // Aralık 2026 itibarıyla yapımı süren hatlar
    S.proje.push({ id: id(), tip: 'metro', ad: 'Kaynarca–Pendik metrosu', d: 'pendik', et: .12, asama: 2, kalan: 4, top: 26, sans: .95, alinan: .6, m: 0 }, { id: id(), tip: 'metro', ad: 'Mahmutbey–Esenyurt metrosu', d: 'esenyurt', d2: 'bagcilar', et: .16, asama: 2, kalan: ri(11, 20), top: 34, sans: .85, alinan: .4, m: 0 }, { id: id(), tip: 'metro', ad: 'Ümraniye–Ataşehir–Göztepe metrosu', d: 'atasehir', d2: 'umraniye', et: .1, asama: 3, kalan: 0, sans: 1, alinan: 1, m: 0 });
    projeBaslat(); projeBaslat(); if (S.proje[1]) { S.proje[1].asama = 1; S.proje[1].kalan = ri(4, 9); }
    ilanTazele(1); musteriTazele();
    haber('piyasa', 'Yeni yıl %30 enflasyon, %36 politika faizi ve 51,7 TL dolar kuruyla başladı.');
    kayitTut(); S.mesai = mesaiMax();
    return S;
  }

  // ---------- piyasa ----------
  function projeBaslat() {
    const tip = pick(['metro', 'metro', 'metro', 'donusum', 'donusum', 'kampus', 'sahil', 'lojistik', 'hastane', 'atik']), P = D.proje[tip];
    const ad = W.acikIlce().filter(i => !S.proje.some(x => x.d === i.id && x.asama < 3) && (!P.sahil || i.semt.some(s => s[2])));
    if (!ad.length) return; const w = {}; ad.forEach(i => w[i.id] = .3 + i.pot); const d = weighted(w);
    const sc = ILCE[d].c, yakin = ad.filter(i => i.id !== d && i.c === sc && Math.hypot(i.x - ILCE[d].x, i.y0 - ILCE[d].y0) < (sc === 'ist' ? 130 : 330)), d2 = tip === 'metro' && yakin.length ? pick(yakin).id : undefined, hatAd = D.sehir[sc].metro ? 'metrosu' : D.sehir[sc].tram ? 'tramvayı' : 'yeni yolu';
    S.proje.unshift({ id: id(), tip, d, d2, ad: tip === 'metro' && d2 ? `${ILCE[d2].ad}–${ILCE[d].ad} ${hatAd}` : tip === 'metro' && !D.sehir[sc].metro ? `${ILCE[d].ad} ${hatAd}` : undefined, et: rr(...P.et) / 100, asama: 0, kalan: ri(3, 8), sans: rr(.35, .85), alinan: 0, m: S.ay });
    if (S.proje.length > 24) S.proje.length = 24;
    haber('proje', `Söylenti: ${S.proje[0].ad || `${ILCE[d].ad} için ${P.ad}`} konuşuluyor. Resmî açıklama yok.`, d, { n: 'Belediye kulislerinden sızan taslak planlar.', y: S.proje[0].et * .15 });
  }
  function projeAdim() {
    const etki = (x, pay) => { const q = S.ilce[x.d]; q.pp = (q.pp || 0) + x.et * pay; q.pk = (q.pk || 0) + x.et * pay * D.proje[x.tip].kira; if (x.d2) { const z = S.ilce[x.d2]; z.pp = (z.pp || 0) + x.et * pay * .55; z.pk = (z.pk || 0) + x.et * pay * .4; } x.alinan += pay; };
    for (const x of S.proje) {
      if (x.asama === 3 && x.acAy != null && x.et > 0 && S.ay - x.acAy <= 18) { // açılan hat talebi yavaş yavaş taşır
        const q = S.ilce[x.d], n = S.ay - x.acAy, g = x.tip === 'metro' ? .75 : .35; q.yy = Math.min(26, (q.yy || 0) + g); q.pp = (q.pp || 0) + x.et * .012; q.pk = (q.pk || 0) + x.et * .015; if (x.d2) { const z = S.ilce[x.d2]; z.yy = Math.min(26, (z.yy || 0) + g * .6); z.pk = (z.pk || 0) + x.et * .008; }
        if (n === 7 || n === 16) { const dp = q.p / cpi() / x.p0 - 1, dk = q.r / cpi() / x.r0 - 1; haber('proje', `${x.ad || `${ILCE[x.d].ad} ${D.proje[x.tip].ad}`} açılalı ${n} ay oldu. ${ILCE[x.d].ad} ilçesinde fiyatlar enflasyona göre %${f1(Math.abs(dp * 100))} ${dp >= 0 ? 'yukarıda' : 'aşağıda'}, kiralar %${f1(Math.abs(dk * 100))} ${dk >= 0 ? 'yukarıda' : 'aşağıda'}.`, x.d, { n: 'Yaya trafiği her ay biraz daha arttı, dükkân ve kiralık daire talebi buna uydu.', y: x.et * .012 * Math.max(1, 18 - n) }); }
      }
      if (x.asama > 2) continue;
      const P = { ...D.proje[x.tip] }, a = ILCE[x.d].ad; if (x.ad) P.ad = x.ad;
      if (x.asama === 0) etki(x, .05); if (x.asama === 2) etki(x, .35 / x.top);
      if (--x.kalan > 0) continue;
      if (x.asama === 0) {
        if (ch(x.sans)) { x.asama = 1; x.kalan = ri(4, 10); etki(x, .14); haber('proje', `${a}: ${P.ad} onaylandı, ihale takvimi açıklandı.`, x.d, { n: 'Projenin bütçesi yatırım programına alındı.', y: x.et * .6 }); }
        else { x.asama = 4; etki(x, -x.alinan * .9); haber('proje', `${a}: ${P.ad} söylentisi yalanlandı. Beklentiyle artan fiyatlar geri geliyor.`, x.d, { n: 'Belediye böyle bir plan olmadığını açıkladı.', y: -x.et * .15 }); }
      } else if (x.asama === 1) {
        if (ch(.55 + x.sans * .45)) { x.asama = 2; x.kalan = x.top = ri(12, 28); etki(x, .1); haber('proje', `${a}: ${P.ad} için inşaat başladı.`, x.d, { n: 'İhaleyi alan yüklenici şantiyeyi kurdu. Çevrede toz ve trafik artacak ama alıcılar şimdiden konumlanıyor.', y: x.et * .45 }); }
        else { x.asama = 4; etki(x, -x.alinan * .85); haber('proje', `${a}: ${P.ad} ihalesi iptal edildi.`, x.d, { n: 'Finansman maliyeti beklenenin üstüne çıktı.', y: -x.et * .25 }); }
      } else { x.asama = 3; x.acAy = S.ay; x.p0 = S.ilce[x.d].p / cpi(); x.r0 = S.ilce[x.d].r / cpi(); etki(x, .22); haber('proje', `${a}: ${P.ad} hizmete açıldı.`, x.d, { n: x.tip === 'metro' ? 'Yolculuk süresi kısaldı. Talep bir günde değil, yaklaşık bir buçuk yılda yerleşir.' : 'Tamamlanan proje çevresine sürekli ziyaretçi ve çalışan çekiyor.', y: x.et * .22 }); }
    }
    if (ch(.13 + Math.min(.12, (W.acikSehir().length - 1) * .025))) projeBaslat();
  }

  // ---------- finans ----------
  const aylik = y => Math.pow(1 + y / 100, 1 / 12) - 1;
  const notFark = () => (1500 - S.not) / 100 * .6 - (S.ofis === 3 ? 2 : 0);
  const faiz = tip => Math.max(5, S.mk.pol + ({ konut: 4, ticari: 11, nakit: 15, kmh: 24 }[tip]) + notFark() - (W.odak('banka') && tip !== 'kmh' ? 2 : 0) - (tip === 'konut' && S.kampanya ? S.kampanya.ind : 0));
  const mevFaiz = () => Math.max(3, S.mk.pol + 3);
  const taksit = (P, y, n) => { const i = aylik(y); return P * i / (1 - Math.pow(1 + i, -n)); };
  const kalanTaksit = k => taksit(k.kalan, k.oran, k.vade);
  const evSay = () => S.mulk.filter(p => !p.kiralik && ['daire', 'rezidans', 'mustakil'].includes(p.tur)).length;
  function kdo(p, fiyat) {
    if (D.tur[p.tur].kredi === 'ticari') return S.ofis === 3 ? .6 : p.tur === 'arsa' ? .4 : .5;
    const f = fiyat / cpi(), e = 'AB'.includes(p.en) ? 0 : p.en === 'C' ? 1 : 2;
    const o = f <= 5e6 ? .9 : f <= 7e6 ? .8 : f <= 10e6 ? .7 : f <= 20e6 ? .5 : .4;
    return Math.max(.1, o - e * .1) * (evSay() >= 2 ? .25 : 1);
  }
  const gelir = () => (S.isVar ? S.maas : 0) + S.mulk.reduce((t, p) => t + mevcutKira(p) - (p.kiralik ? p.kiralik.kira : 0), 0) + S.brk6.reduce((a, b) => a + b, 0) / 6 * .7 + S.biz.reduce((t, b) => t + Math.max(0, I.ortKar(b)) * .7, 0);
  const taksitTop = () => S.kredi.reduce((t, k) => t + kalanTaksit(k), 0);
  function krediMax(p, fiyat, vade) {
    if (p.kusur.some(k => D.kusur[k.id].kredisiz) && D.tur[p.tur].kredi === 'konut') return { max: 0, neden: 'Bu tapu sorunu nedeniyle banka kredi vermiyor.' };
    if (S.not < 700) return { max: 0, neden: 'Kredi notun yetersiz.' };
    const tip = D.tur[p.tur].kredi, o = faiz(tip), v = Math.min(fiyat, deger(p, 'gercek')) * kdo(p, fiyat);
    const oda2 = .65 * (gelir() + (p.is ? 0 : (p.tur === 'otel' ? Math.max(0, I.otelYillik(p)) / 12 : piyasaKira(p)) * .6)) - taksitTop();
    const g = Math.max(0, oda2 / taksit(1, o, vade)), max = Math.floor(Math.min(v, g) / 10000) * 10000;
    return { max: Math.max(0, max), oran: o, tip, neden: g < v ? 'Sınırı gelirin belirliyor.' : evSay() >= 2 && tip === 'konut' ? 'İki veya daha fazla konutun olduğu için limit dörtte bire indi.' : 'Sınırı ekspertiz değeri belirliyor.' };
  }
  const masrafAlis = f => { const h = f * .02, k = f * .024, s = 14000 * cpi(); return { harc: h, kom: k, sabit: s, top: h + k + s }; };
  const krediEkle = (tutar, oran, vade, pid, ad) => S.kredi.push({ id: id(), ana: tutar, kalan: tutar, oran, vade, ilk: vade, pid, ad });
  const kmhLimit = () => Math.max(100000 * cpi(), gelir() * 3.5) * clamp(S.not / 1300, .3, 1.4);

  function nakitKredi(pid, vade) {
    const p = S.mulk.find(x => x.id === pid); if (!p || p.kiralik || S.kredi.some(k => k.pid === pid) || S.not < 800) return 0;
    const o = faiz('nakit'), g = Math.max(0, (.65 * gelir() - taksitTop()) / taksit(1, o, vade));
    return Math.floor(Math.min(deger(p) * .4, g) / 10000) * 10000;
  }
  function nakitKrediAl(pid, tutar, vade) { const m = nakitKredi(pid, vade); tutar = Math.min(tutar, m); if (tutar <= 0) return false; krediEkle(tutar, faiz('nakit'), vade, pid, 'Teminatlı nakit kredi'); kasa('Kredi girişi', tutar); return true; }
  function krediKapat(kid) { const k = S.kredi.find(x => x.id === kid), t = k.kalan * 1.02; if (S.nakit < t) return false; kasa('Kredi kapama', -t); S.kredi = S.kredi.filter(x => x !== k); S.not = Math.min(1900, S.not + 15); return true; }
  function yapilandir(kid) { const k = S.kredi.find(x => x.id === kid), p = S.mulk.find(x => x.id === k.pid), y = yeniOran(k), c = k.kalan * .02; if (S.nakit < c || y >= k.oran) return false; kasa('Kredi masrafı', -c); k.oran = y; return true; }
  const yeniOran = k => { const p = S.mulk.find(x => x.id === k.pid); return faiz(k.ad.startsWith('Teminatlı') ? 'nakit' : p ? D.tur[p.tur].kredi : 'ticari'); };
  function mevduat(tutar) { if (tutar > 0) tutar = Math.min(tutar, Math.max(0, S.nakit)); else tutar = -Math.min(-tutar, S.mevduat); S.nakit -= tutar; S.mevduat += tutar; return tutar; }

  // artan oranlı vergi
  function gelirVergi(m) {
    const b = [[190000, .15], [400000, .2], [1e6, .27], [5.3e6, .35], [Infinity, .4]]; let t = 0, al = 0;
    for (const [u, o] of b) { const U = u * S.dilim; if (m > al) t += (Math.min(m, U) - al) * o; al = U; } return t;
  }
  const musavir = () => ekip('musavir') ? .88 : 1;
  function dakVergi(p, satis) {
    if (p.alis == null || S.ay - p.alisAy >= 60) return 0;
    const maliyet = (p.alis + (p.ek || 0)) * (cpi() / p.alisCpi > 1.1 ? cpi() / p.alisCpi * .97 : 1);
    return gelirVergi(Math.max(0, satis * .98 - maliyet - 150000 * S.dilim)) * musavir();
  }

  // ---------- alım ----------
  const ilanBul = i => S.ilan.find(L => L.id === i);
  const ekspertizUcret = L => yuvar(20000 * cpi() + (L.fiyat || 0) * .0004);
  function ekspertiz(i) { const L = ilanBul(i), u = ekspertizUcret(L); if (S.nakit < u || L.eks) return false; kasa('Ekspertiz', -u); L.eks = 1; L.p.kusur.forEach(k => k.b = 1); return true; }
  function teklif(i, t) {
    const L = ilanBul(i); if (!L || L.sabir <= 0) return { s: 'kapali' };
    L.son = t; if (t < L.fiyat) { const a = W.araya(L, t); if (a) return a; }
    const tb = L.taban * (1 - (S.itibar - 30) / 2500) * W.odakF('pazarlik', .975), ilk = L.fiyat;
    if (t >= L.fiyat) { L.anlasma = L.fiyat; return { s: 'ok', f: L.anlasma }; }
    if (t >= tb) {
      if (t < tb * 1.03 && L.sabir > 1 && ch(.35)) { L.sabir--; L.fiyat = yuvar((t + L.fiyat) / 2 * .995); if (L.fiyat <= t) L.fiyat = ilk; return { s: 'karsi', f: L.fiyat }; }
      L.anlasma = t; L.fiyat = t; return { s: 'ok', f: t };
    }
    if (t < tb * .82) { L.sabir -= 2; if (L.sabir <= 0) return cekil(L); return { s: 'kizdi', f: L.fiyat }; }
    L.sabir--; if (L.sabir <= 0) return cekil(L);
    L.fiyat = Math.max(yuvar(L.fiyat - (L.fiyat - tb) * rr(.3, .6)), Math.ceil(tb)); return { s: 'karsi', f: L.fiyat };
  }
  const cekil = L => { L.sabir = 0; return { s: 'bitti' }; };
  function satinAl(i, kredi, vade) {
    const L = ilanBul(i); if (!L) return { hata: 'Bu ilan yayından kalktı.' }; const p = L.p, f = L.anlasma || L.fiyat, m = masrafAlis(f);
    if (kredi > 0) { const u = ekspertizUcret(L); if (!L.eks) { m.top += u; } const k = krediMax(p, f, vade); kredi = Math.min(kredi, k.max); if (S.nakit < f + m.top - kredi) return { hata: 'Nakit yetmiyor.' }; L.eks = 1; p.kusur.forEach(x => x.b = 1); if (kredi > 0) { krediEkle(kredi, k.oran, vade, p.id, k.tip === 'konut' ? 'Konut kredisi' : 'Ticari kredi'); kasa('Kredi girişi', kredi); } }
    if (S.nakit < f + m.top) return { hata: 'Nakit yetmiyor.' };
    kasa('Mülk alımı', -f); kasa('Alım masrafı', -m.top);
    Object.assign(p, { alis: f, alisMasraf: m.top, alisAy: S.ay, alisCpi: cpi(), ek: 0, kiraTop: 0, ekR: 0, netR: 0 });
    if (p.tur === 'otel') { const c = I.otelBaslat(p); I.koy(p.otel, c); }
    p.birim.forEach(u => { if (!u.kr) u.ist = yuvar(birimKira(p, u)); });
    S.mulk.push(p); S.ilan = S.ilan.filter(x => x !== L); S.ist.alis++; S.itibar = Math.min(100, S.itibar + 1);
    const gizli = p.kusur.filter(k => !k.b); if (gizli.length) p.surpriz = S.ay + ri(1, 3);
    return { ok: 1, p };
  }
  function anaKiracı(i) {
    const L = ilanBul(i), p = L.p, dep = L.kira * L.dep; if (!L.alt || S.nakit < dep + L.kira) return false;
    kasa('Kira sözleşmesi', -(dep + L.kira * .5)); p.kiralik = { kira: L.kira, dep, bit: S.ay + L.sure, bas: S.ay }; p.alisAy = S.ay; p.kiraTop = 0; p.kusur.forEach(k => k.b = 1);
    p.birim.forEach(u => { delete u.kr; u.ist = yuvar(birimKira(p, u)); }); S.mulk.push(p); S.ilan = S.ilan.filter(x => x !== L); return true;
  }
  function sozlesmeBitir(pid) { const p = bul(pid), c = p.kiralik.kira * 2; if (S.nakit < c) return false; kasa('Kira sözleşmesi', p.kiralik.dep - c); S.mulk = S.mulk.filter(x => x !== p); return true; }

  // ---------- portföy işlemleri ----------
  const bul = i => S.mulk.find(p => p.id === i);
  const TAD = { boya: { ad: 'Boya ve bakım', m2: 2600, ay: 1, kat: 18, tavan: 78 }, tam: { ad: 'Kapsamlı yenileme', m2: 11500, ay: 2, tavan: 94 }, luks: { ad: 'Lüks yenileme', m2: 24000, ay: 3, tavan: 100, luks: 1 } };
  const tadMaliyet = (p, t) => p.m2 * TAD[t].m2 * S.mk.insaat * Math.pow(ILCE[p.d].f / 70000, .18) * (ekip('usta') ? .85 : 1) * W.odakF('santiye', .9);
  function tadOnizle(p, t) { const T = TAD[t], q = { ...p, dur: T.kat ? Math.max(p.dur, Math.min(T.tavan, p.dur + T.kat)) : Math.max(p.dur, T.tavan), luks: T.luks ? 1 : p.luks, is: null }; return { maliyet: tadMaliyet(p, t), artis: p.kiralik ? 0 : deger(q) - deger({ ...p, is: null }), kira: piyasaKira(q) - piyasaKira(p), dur: q.dur }; }
  function tadilat(pid, t) { const p = bul(pid), c = tadMaliyet(p, t); if (p.is || p.isl || S.nakit < c) return false; if (t !== 'boya' && p.birim.some(u => u.kr)) return false; kasa('Tadilat', -c); ekle(p, c); p.is = { tip: 'tadilat', t, kalan: TAD[t].ay, top: TAD[t].ay }; return true; }
  const kusurMaliyet = (p, k) => deger(p, 'temiz') * D.kusur[k].fix * (ekip('avukat') && ['hisse', 'serh', 'iskan', 'yol'].includes(k) ? .8 : 1);
  function kusurCoz(pid, k) { const p = bul(pid), q = p.kusur.find(x => x.id === k), c = kusurMaliyet(p, k); if (!q || q.coz || S.nakit < c) return false; kasa('Tapu ve onarım', -c); ekle(p, c); q.coz = Math.ceil(D.kusur[k].ay * (ekip('avukat') && D.kusur[k].ay > 2 ? .6 : 1)); return true; }
  function kiraciAl(pid, ui, ai) { const p = bul(pid), u = p.birim[ui], a = u.aday && u.aday[ai]; if (!a) return false; u.kr = { ...a, ay: 0, borc: 0, gec: 0 }; delete u.aday; u.bos = 0; efekt('tasin', p); return true; }
  function enIyiAday(p, u) { if (!u.aday || !u.aday.length) return -1; let b = -1, s = -1e9; u.aday.forEach((a, i) => { const v = a.gor + (a.kira / birimKira(p, u) - 1) * 180; if (v > s) { s = v; b = i; } }); return u.aday[b].gor >= 38 || (u.bos || 0) > 2 ? b : -1; }
  function otoKiraci() { let n = 0; for (const p of S.mulk) p.birim.forEach((u, i) => { if (!u.kr) { const b = enIyiAday(p, u); if (b >= 0 && kiraciAl(p.id, i, b)) n++; } }); return n; }
  const davaSure = () => Math.round(ri(7, 13) * (ekip('avukat') ? .55 : 1));
  function dava(pid, ui) { const u = bul(pid).birim[ui], c = 35000 * cpi(); if (!u.kr || u.kr.dava || S.nakit < c) return false; kasa('Hukuk', -c); u.kr.dava = davaSure(); return true; }
  function tahliyeTeklif(pid, ui) { const p = bul(pid), u = p.birim[ui], c = tahliyeBedel(p, u); if (S.nakit < c) return { hata: 1 }; if (u.kr.red === S.ay) return { red: 1 }; if (ch(.72)) { kasa('Tahliye bedeli', -c); bosalt(p, u); return { ok: 1 }; } u.kr.red = S.ay; return { red: 1 }; }
  const tahliyeBedel = (p, u) => birimKira(p, u) * 4;
  function tespit(pid, ui) { const u = bul(pid).birim[ui], c = 45000 * cpi(); if (!u.kr || u.kr.ay < 60 || u.kr.tespit || S.nakit < c) return false; kasa('Hukuk', -c); u.kr.tespit = Math.round(davaSure() * .9); return true; }
  // rehberdeki ilk ev için adaylar beklemeden gelir
  function adayGetir(pid) { const p = bul(pid); p.birim.forEach(u => { if (u.kr || u.aday && u.aday.length) return; const z = birimKira(p, u); u.aday = [.94, .99, 1.02].map(f => { const a = kiraciYap(p, u, 1); a.kira = yuvar(z * f); return a; }).filter((a, i, L) => i < 2 || a.gor > 45); if (Math.max(...u.aday.map(a => a.gor)) < 70) u.aday[0].gor = u.aday[0].puan = 78; }); }
  function bosalt(p, u) { delete u.kr; u.bos = 0; u.ist = yuvar(birimKira(p, u)); delete u.aday; }

  // satış
  const satisMasraf = (p, f) => f * .02 + (S.ofis > 0 ? 0 : f * .024);
  function satilir(p) { if (p.kiralik) return 'Bu mülkün sahibi değilsin.'; if (p.is && p.is.tip !== 'topraktan') return 'İş bitmeden satılamaz.'; if (p.kusur.some(k => k.id === 'serh')) return 'Önce tapudaki şerhi kaldırmalısın.'; return ''; }
  function satisaCikar(pid, f) { const p = bul(pid); if (satilir(p)) return false; p.satis = { fiyat: f, ay: 0, tek: [] }; return true; }
  function satisNet(p, f) { const b = S.kredi.filter(k => k.pid === p.id).reduce((t, k) => t + k.kalan * 1.02, 0), m = satisMasraf(p, f), v = dakVergi(p, f); return { borc: b, masraf: m, vergi: v, net: f - b - m }; }
  const otelAyril = p => { if (p.otel && p.otel.kasa) { kasa('İşletme kârı', p.otel.kasa); p.otel.kasa = 0; } };
  function sat(pid, f) {
    const p = bul(pid), n = satisNet(p, f); if (n.net + S.nakit < 0) return false; otelAyril(p);
    p.kusur.forEach(k => k.b = 1);
    kasa('Mülk satışı', f); kasa('Satış masrafı', -n.masraf); if (n.borc) kasa('Kredi kapama', -n.borc); S.vergi.dak += n.vergi;
    S.kredi = S.kredi.filter(k => k.pid !== pid); S.mulk = S.mulk.filter(x => x !== p); S.ist.satis++; S.itibar = Math.min(100, S.itibar + 1);
    const mal = p.alis + (p.alisMasraf || 0) + (p.ek || 0); S.satis.unshift({ m: S.ay, ad: baslik(p), al: mal, sat: f, kar: f - mal - n.masraf - n.vergi + (p.kiraTop || 0), reel: ((f - n.masraf - n.vergi) / cpi() + (p.netR || 0)) / ((p.alis + (p.alisMasraf || 0)) / p.alisCpi + (p.ekR || 0)) - 1, sure: S.ay - p.alisAy }); if (S.satis.length > 40) S.satis.length = 40;
    return n;
  }
  const hizliFiyat = p => yuvar(deger(p, 'gercek') * .84);
  function satisTeklif(pid, ti, karsi) {
    const p = bul(pid), t = p.satis.tek[ti];
    if (karsi == null) return sat(pid, t.f) ? { ok: 1 } : { hata: 1 };
    if (karsi <= t.mx) { t.f = karsi; t.kabul = 1; return { ok2: 1 }; }
    if (t.tur || karsi > t.mx * 1.08) { p.satis.tek.splice(ti, 1); return { gitti: 1 }; }
    t.tur = 1; t.f = yuvar(Math.max(t.f, Math.min(t.mx, (t.f + t.mx) / 2 * 1.01))); return { yeni: t.f };
  }

  // bina: daireyi ayır, inşaat
  function katMulkiyeti(pid) { const p = bul(pid), c = deger(p) * .018; if (p.kat || S.nakit < c || p.is) return false; kasa('Tapu ve onarım', -c); ekle(p, c); p.kat = 1; return true; }
  function ayir(pid, ui) {
    const p = bul(pid); if (!p.kat || p.birim.length < 2 || S.kredi.some(k => k.pid === pid) || p.is) return false;
    const u = p.birim[ui], pay = birimDeger(p, u) / p.birim.reduce((t, x) => t + birimDeger(p, x), 0);
    p.birim.splice(ui, 1);
    const q = { ...JSON.parse(JSON.stringify(p)), id: id(), tur: u.k === 'konut' ? 'daire' : u.k, m2: u.m2, birim: [u], kat: 0, katNo: ui, alis: p.alis * pay, alisMasraf: (p.alisMasraf || 0) * pay, ek: (p.ek || 0) * pay, ekR: (p.ekR || 0) * pay, netR: 0, kiraTop: 0, satis: null, arsaM2: 0 };
    p.alis *= 1 - pay; p.alisMasraf *= 1 - pay; p.ek = (p.ek || 0) * (1 - pay); p.ekR = (p.ekR || 0) * (1 - pay); p.m2 -= u.m2; p.arsaM2 = Math.round(p.arsaM2 * (1 - pay));
    if (p.birim.length === 1) { const t = p.birim[0]; p.tur = t.k === 'konut' ? 'daire' : t.k; p.kat = 0; p.arsaM2 = 0; p.katNo = 1; }
    S.mulk.push(q); return q;
  }
  // arsa veya eski binada geliştirme
  function gelistir(p) {
    const imarli = p.tur === 'arsa' ? p.imar : p.arsaM2 > 0; if (!imarli || p.kiralik) return null; if (p.tarihi) return { hata: 'Tescilli tarihî yapı yıkılamaz.' };
    const am = p.tur === 'arsa' ? p.m2 : p.arsaM2, em = p.tur === 'arsa' ? p.emsal : p.emsal * 1.15, alan = am * em; if (alan < 90) return { hata: 'Yapılaşma hakkı çok küçük.' };
    const n = Math.max(1, Math.round(alan / 92)), her = Math.round(alan / n), villa = n <= 2 && em <= .6;
    const birim = Array.from({ length: n }, () => ({ k: 'konut', m2: her })); if (n >= 6 && ILCE[p.d].f > 45000) birim[0].k = 'dukkan';
    const bitmis = { ...p, tur: villa ? 'mustakil' : 'apartman', birim, yas: 0, dur: 100, luks: 0, kusur: [], arti: p.arti.filter(a => ['bogaz', 'deniz', 'metro', 'durak', 'kose', 'park'].includes(a)).concat(n > 4 ? ['asansor'] : []), kat: 1, is: null };
    const son = deger(bitmis), mal = alan * 1.18 * insaatM2(p.d) * 1.04 * W.odakF('santiye', .9), arsaV = am * em * arsaBirim(p.d, p.s);
    const pay = clamp(arsaV / son * .98, .3, .6), sure = clamp(Math.round(11 + n * .55), 12, 26);
    const engel = p.kusur.find(k => k.b && ['dere', 'hisse', 'yol', 'serh'].includes(k.id));
    return { n, her, alan, son, mal, pay, sure, payN: Math.max(1, Math.round(n * pay)), villa, engel: engel ? D.kusur[engel.id].ad : '', tahliye: p.birim.filter(u => u.kr).reduce((t, u) => t + birimKira(p, u) * 4, 0), birim, arti: bitmis.arti };
  }
  function insaBasla(pid, tip) {
    const p = bul(pid), g = gelistir(p); if (!g || g.hata || g.engel || p.is || p.otel || p.birim.some(u => u.kr && u.kr.biz)) return false; const bas = g.tahliye + (tip === 'oz' ? g.mal * .1 : 0); if (S.nakit < bas) return false;
    const giz = p.kusur.find(k => !k.b); if (giz) { p.kusur.forEach(k => k.b = 1); if (gelistir(p).engel) return { engel: D.kusur[giz.id].ad }; }
    if (g.tahliye) kasa('Tahliye bedeli', -g.tahliye); p.birim.forEach(u => delete u.kr); delete p.isl;
    if (tip === 'oz') { kasa('İnşaat', -g.mal * .1); ekle(p, g.mal * .1); }
    const sure = tip === 'oz' ? g.sure : g.sure + ri(4, 8);
    p.is = { tip, kalan: sure, top: sure, mal: g.mal * .9, bazI: S.mk.insaat, harcanan: tip === 'oz' ? g.mal * .1 : 0, n: tip === 'oz' ? g.n : g.payN, birim: g.birim, arti: g.arti, villa: g.villa }; p.satis = null; return { ok: 1 };
  }
  function insaBitti(p) {
    const w = p.is; if (w.otel) return I.otelInsaBitti(p); p.birim = w.birim.slice(0).reverse().slice(0, w.n).map(u => ({ ...u })); if (w.tip === 'oz') p.birim = w.birim.map(u => ({ ...u }));
    const top = w.birim.reduce((t, u) => t + u.m2, 0), m = p.birim.reduce((t, u) => t + u.m2, 0), am = p.tur === 'arsa' ? p.m2 : p.arsaM2;
    p.arsaM2 = Math.round(am * m / top); if (p.tur === 'arsa') p.emsal = p.emsal || 1; else p.emsal *= 1.15;
    p.tur = p.birim.length === 1 ? (w.villa ? 'mustakil' : 'daire') : 'apartman'; if (p.tur === 'daire') p.arsaM2 = 0; p.m2 = m; p.yas = 0; p.dur = 100; p.en = 'A'; p.kat = p.birim.length > 1 ? 1 : 0; p.kusur = []; p.arti = w.arti; p.katlar = clamp(Math.ceil(p.birim.length / 2) + 1, 2, 12); p.is = null; delete p.imar;
    p.birim.forEach(u => u.ist = yuvar(birimKira(p, u))); bildir('iyi', `${baslik(p)}: inşaat bitti, ${p.birim.length} birim teslim alındı.`, p.id); S.basari.insaat = S.basari.insaat || S.ay; S.ilce[p.d].oy = (S.ilce[p.d].oy || 0) + Math.min(.6, p.birim.length * .05);
  }

  // ---------- emlakçılık ----------
  const mesaiMax = () => (S.isVar ? 2 : 5) + D.ofis[S.ofis].mesai + (S.ekip.danisman || 0) * 2 + (W.odak('musteri') ? 2 : 0);
  function musteriTazele() {
    S.musteri = S.musteri.filter(c => --c.kalan > 0 && S.ilan.some(L => uygun(c, L)));
    const hedef = 3 + Math.floor(S.itibar / 25) + S.ofis; let g = 0;
    while (S.musteri.length < hedef && g++ < 30) {
      const L = pick(S.ilan), p = L.p; if (['apartman', 'ishani', 'otel'].includes(p.tur) || p.is) continue; if (L.tip === 'satis' && L.fiyat > (6 + S.itibar * .35 + S.ofis * 25) * 1e6 * cpi()) continue;
      const ds = [p.d]; while (ds.length < 3) { const k = pick(D.sehirIlce[ILCE[p.d].c]).id; if (!ds.includes(k)) ds.push(k); } ds.sort(() => rnd() - .5);
      const f = L.tip === 'kira' ? L.kira : L.fiyat; S.musteri.push({ id: id(), ad: kisi(), tip: L.tip, tur: p.tur, ds, m2: Math.round(p.m2 * rr(.75, .95) / 5) * 5, but: yuvar(f * rr(.95, 1.18)), kalan: ri(2, 4), gor: [], titiz: rr(0, .15) });
    }
  }
  const uygun = (c, L) => L.tip === c.tip && L.p.tur === c.tur && c.ds.includes(L.p.d) && L.p.m2 >= c.m2 * .85 && (L.tip === 'kira' ? L.kira : L.fiyat) <= c.but * 1.12 && !L.p.is;
  function sans(c, L) {
    const p = L.p, f = L.tip === 'kira' ? L.kira : L.fiyat, d = L.tip === 'kira' ? piyasaKira(p) : deger(p, 'gercek'); let s = .34 - c.titiz;
    s += f <= c.but ? .12 : -.14; s += p.m2 >= c.m2 ? .06 : -.06; s += clamp((d / f - 1) * 1.6, -.25, .22); s += (p.dur - 60) / 260; s += (S.itibar - 30) / 350; if (ekip('danisman')) s += .07; if (L.tip === 'kira') s += .1; s += (S.mk.liq - .9) * .2;
    return clamp(s, .05, .88);
  }
  function goster(cid, lid) {
    if (S.mesai <= 0) return { hata: 'Bu ay görüşme hakkın kalmadı.' }; const c = S.musteri.find(x => x.id === cid), L = ilanBul(lid); S.mesai--; c.gor.push(lid); const p = L.p, f = L.tip === 'kira' ? L.kira : L.fiyat;
    if (ch(sans(c, L))) { const k = (L.tip === 'kira' ? f * .7 : f * .02 * .55) * .85 * W.odakF('musteri', 1.2); kasa('Komisyon', k); S.brkAy = (S.brkAy || 0) + k; S.ist.komisyon += k; S.itibar = Math.min(100, S.itibar + 1.5); S.musteri = S.musteri.filter(x => x !== c); S.ilan = S.ilan.filter(x => x !== L); return { ok: 1, k }; }
    const d = L.tip === 'kira' ? piyasaKira(p) : deger(p, 'gercek'); const n = f > d * 1.06 ? 'Fiyatı yüksek buldu.' : p.dur < 55 ? 'Evin durumunu beğenmedi.' : f > c.but ? 'Bütçesini aşıyor.' : p.kusur.length ? 'Tapu ve bina kayıtları içine sinmedi.' : 'Biraz daha bakmak istiyor.'; c.titiz = Math.max(-.12, c.titiz - .04); return { red: n };
  }

  // ---------- ofis ----------
  function ofisYukselt() { const o = D.ofis[S.ofis + 1]; if (!o || S.nakit < o.kur * cpi()) return false; kasa('Ofis', -o.kur * cpi()); S.ofis++; S.mesai += 1; return true; }
  const ekipSay = () => Object.values(S.ekip).reduce((a, b) => a + b, 0);
  function iseAl(k, yon = 1) { if (yon < 0) { if (!S.ekip[k]) return false; if (--S.ekip[k] <= 0) delete S.ekip[k]; return true; } if (ekipSay() >= D.ofis[S.ofis].ekip || (S.ekip[k] || 0) >= (D.ekip[k].cok || 1)) return false; S.ekip[k] = (S.ekip[k] || 0) + 1; S.mesai = Math.min(mesaiMax(), S.mesai + (k === 'danisman' ? 2 : 0)); return true; }
  function istenAyril() { S.isVar = false; S.mesai += 3; }
  const ekipGider = () => (Object.keys(S.ekip).reduce((t, k) => t + D.ekip[k].maas * S.ekip[k], 0) + D.ofis[S.ofis].gider) * cpi() * W.odakF('tasarruf', .65);
  const yasamGider = () => 52000 * cpi();

  // ---------- olaylar ----------
  const OLAY = {
    kazan: { kos: p => p.yas > 12 && p.birim.length && !p.is, t: p => `${baslik(p)}: kombi ve tesisat arızası. Kiracılar şikâyetçi.`, sec: p => { const c = p.m2 * 420 * cpi(); return [['Tam değiştir', c, () => { p.dur = Math.min(100, p.dur + 5); p.kusur = p.kusur.filter(k => k.id !== 'tesisat'); }, 'Durum iyileşir, sorun kapanır.'], ['Geçici onarım', c * .3, () => { p.dur -= 3; }, 'Ucuz ama tekrar edebilir.'], ['Ertele', 0, () => { p.dur -= 9; p.birim.forEach(u => { if (u.kr) u.kr.puan -= 12; }); }, 'Kiracı memnuniyeti ve bina zarar görür.']]; } },
    cati: { kos: p => ['apartman', 'mustakil', 'ishani'].includes(p.tur) && p.yas > 8 && !p.is, t: p => `${baslik(p)}: çatı su alıyor.`, sec: p => { const c = p.m2 / p.katlar * 3400 * cpi(); return [['Çatıyı yenile', c, () => { p.dur = Math.min(100, p.dur + 6); }, 'Uzun süre dert etmezsin.'], ['Yama yaptır', c * .25, () => { p.dur -= 5; }, 'Bir sonraki kış yine akabilir.']]; } },
    indirim: { kos: p => p.birim.some(u => u.kr && u.kr.kira > birimKira(p, u) * .85), t: (p, x) => `${p.birim[x.u] && p.birim[x.u].kr ? p.birim[x.u].kr.ad : 'Kiracı'} kira indirimi istiyor: "%15 inmezse çıkmayı düşünüyorum."`, bag: p => ({ u: p.birim.findIndex(u => u.kr && u.kr.kira > birimKira(p, u) * .85) }), sec: (p, x) => { const u = p.birim[x.u]; if (!u || !u.kr) return [['Tamam', 0, () => { }, '']]; return [['%15 indirim yap', 0, () => { u.kr.kira = yuvar(u.kr.kira * .85); u.kr.puan += 8; }, 'Kiracı kalır, ödemesi düzelir.'], ['%7 öner', 0, () => { if (ch(.65)) u.kr.kira = yuvar(u.kr.kira * .93); else { bosalt(p, u); bildir('kotu', `${baslik(p)}: kiracı öneriyi kabul etmeyip çıktı.`, p.id); } }, 'Çoğu zaman anlaşılır.'], ['Reddet', 0, () => { if (ch(.45)) { bosalt(p, u); bildir('kotu', `${baslik(p)}: kiracı evi boşalttı.`, p.id); } }, 'Çıkma ihtimali var.']]; } },
    donusum: { kos: p => p.tur === 'daire' && p.yas >= 26 && !p.is && !p.kiralik, t: p => `${baslik(p)}: komşular kentsel dönüşüm için anlaştı. İmzan bekleniyor. Yaklaşık 22 ay kira alamayacaksın.`, sec: p => { const c = p.m2 * insaatM2(p.d) * .34, q = { ...p, yas: 0, dur: 100, kusur: [], is: null, arti: p.arti.filter(a => a !== 'merdiven') }; const ar = deger(q) - deger(p, 'gercek'); return [['İmzala ve payını öde', c, () => { p.birim.forEach(u => delete u.kr); p.satis = null; ekle(p, c); const s = ri(19, 27); p.is = { tip: 'donusum', kalan: s, top: s }; }, `Bitince değeri bugünkü fiyatla yaklaşık ${f0(ar)} artar.`], ['İmzalama', 0, () => { p.dur -= 2; S.itibar -= 1; }, 'Bina eskimeye devam eder.']]; } },
    komsu: { kos: p => p.tur === 'arsa' && !p.is && !satilir(p), t: p => `${baslik(p)}: komşu parselin sahibi arsana talip.`, sec: p => { const f = yuvar(deger(p, 'gercek') * rr(1.04, 1.2)); return [[`${tl(f)} teklife sat`, 0, () => sat(p.id, f), 'Değerinin biraz üstünde bir teklif.'], ['Teşekkür et, bekle', 0, () => { }, 'Arsa sende kalır.']]; } },
    ceza: { kos: p => p.kusur.some(k => k.id === 'kacak') && !p.kiralik, t: p => `${baslik(p)}: belediye kaçak eklentiyi tespit etti.`, sec: p => { const c = kusurMaliyet(p, 'kacak'); return [['Yık ve ruhsata uydur', c, () => { p.kusur = p.kusur.filter(k => k.id !== 'kacak'); }, 'Sorun kalıcı olarak çözülür.'], ['Cezayı öde, kalsın', c * .55, () => { p.kusur.forEach(k => { if (k.id === 'kacak') k.b = 1; }); }, 'Eklenti kalır, tekrar ceza gelebilir.']]; } },
    toplu: { genel: 1, kos: () => S.ofis >= 1 && S.nakit > 4e6 * cpi(), t: () => 'Nakde sıkışan bir müteahhit, bitmek üzere olan projesinden daire öneriyor. Fiyat iyi ama teslim garantisi yok.', bag: () => { const d = pick(W.acikIlce()).id, p = mulk('daire', d, semtSec(d)); p.yas = 0; p.dur = 100; p.en = 'A'; p.kusur = []; p.arti = ['asansor', 'otopark']; p.is = { tip: 'topraktan', kalan: ri(4, 9), top: 12, risk: 2.6 }; return { p }; }, sec: (_, x) => { const v = deger({ ...x.p, is: null }), f = yuvar(v * .72); return [[`${baslik(x.p)} (${x.p.m2} m²) için ${tl(f)} öde`, f, () => { Object.assign(x.p, { alis: f, alisMasraf: 0, alisAy: S.ay, alisCpi: cpi(), ek: 0, kiraTop: 0, ekR: 0, netR: 0 }); S.mulk.push(x.p); }, `Bitmiş hâlinin değeri yaklaşık ${tl(v)}.`], ['Uzak dur', 0, () => { }, 'Ucuzluğun bir nedeni var.']]; } },
    basin: { genel: 1, kos: () => S.itibar > 40, t: () => 'Yerel bir haber sitesi seninle röportaj istiyor. Reklam bütçesi de öneriyorlar.', sec: () => [['Röportaj ve reklam ver', 60000 * cpi(), () => { S.itibar = Math.min(100, S.itibar + 7); }, 'İtibarın artar, müşteri sayın çoğalır.'], ['Sadece röportaj', 0, () => { S.itibar = Math.min(100, S.itibar + 2); }, 'Küçük bir katkı.']] },
    denetim: { genel: 1, kos: () => S.vergi.konut + S.vergi.ticari > 600000 * cpi(), t: () => 'Vergi dairesi kira beyanlarını inceliyor.', sec: () => ekip('musavir') ? [['Mali müşavirine bırak', 0, () => { }, 'Defterler düzgün, sorun çıkmaz.']] : [['Danışmanlık al', 55000 * cpi(), () => { }, 'İnceleme sorunsuz kapanır.'], ['Kendin hallet', 0, () => { if (ch(.45)) { const c = (S.vergi.konut + S.vergi.ticari) * .06; kasa('Vergi', -c); bildir('kotu', `Eksik beyan nedeniyle ${tl(c)} ceza ödendi.`); } }, 'Yaklaşık yarı yarıya ceza riski var.']] },
    ihtiyac: { kos: p => p.birim.some(u => u.kr && u.kr.kira < birimKira(p, u) * .65 && !u.kr.dava) && !p.kiralik, bag: p => ({ u: p.birim.findIndex(u => u.kr && u.kr.kira < birimKira(p, u) * .65) }), t: (p, x) => `${baslik(p)}: eski kiracı ${p.birim[x.u] && p.birim[x.u].kr ? p.birim[x.u].kr.ad : ''} piyasanın çok altında ödüyor ama taşınmaya açık.`, sec: (p, x) => { const u = p.birim[x.u]; if (!u || !u.kr) return [['Tamam', 0, () => { }, '']]; const c = birimKira(p, u) * 2.5; return [['Taşınma desteği ver', c, () => bosalt(p, u), 'Ev boşalır, güncel kiradan verebilirsin.'], ['Kirayı ortada buluştur', 0, () => { u.kr.kira = yuvar((u.kr.kira + birimKira(p, u)) / 2 * .95); }, 'Gelir hemen artar, kiracı kalır.'], ['Dokunma', 0, () => { }, '']]; } },
  };
  // ---------- para gösterimi (yalnız görünüm, hesaplar tam tutarla yapılır) ----------
  const nokta = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const kes = (v, n) => v.toFixed(n).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace('.', ',');
  const f0 = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a < 999999.5) return s + nokta(a); for (const [b, ad] of [[1e6, 'mn'], [1e9, 'mlr'], [1e12, 'trl']]) { const q = a / b, n = q >= 100 ? 1 : 2; if (+q.toFixed(n) < 1000 || ad === 'trl') return `${s}${q >= 1e4 ? nokta(q) : kes(q, n)} ${ad}`; } };
  const tamTL = v => { const a = Math.round(Math.abs(v) * 100) / 100, k = a < 1e5 && Math.abs(a - Math.round(a)) > .004 ? ',' + (Math.round(a * 100) % 100).toString().padStart(2, '0') : ''; return (v < 0 ? '−' : '') + nokta(k ? Math.floor(a) : a) + k + ' TL'; };
  // motorun yazdığı metinlerde tutar, o ayın fiyat düzeyiyle birlikte saklanır: ⟦tutar|tüfe⟧
  const tl = v => `⟦${Math.round(v * 100) / 100}|${+cpi().toFixed(4)}⟧`;
  const duz = t => String(t).replace(/⟦(-?[\d.e+]+)\|([\d.]+)⟧/g, (_, v) => f0(+v) + ' TL');
  const f1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  function olayUret() {
    const n = S.mulk.length; if (S.olay.length) return; if (S.rehber && !S.rehber.son && S.ay < 4) return; /* rehber sürerken ilk aylar sakin geçer */ const g = W.yonetmen(), pr = clamp((.16 + n * .04) * (.7 + g * .9), .15, .62), zor = g === 0; if (!ch(zor ? .5 : pr)) return;
    const ks = Object.keys(OLAY).filter(k => S.sonOlay !== k && !OLAY[k].plan && !OLAY[k].hf); if (zor && OLAY.can.kos() && S.sonOlay !== 'can') { S.olay.push({ k: 'can', x: {} }); S.sonOlay = 'can'; return; } for (let g = 0; g < 7; g++) { const k = pick(ks), o = OLAY[k]; if (o.genel) { if (o.kos() && ch(.45)) { S.olay.push({ k, x: o.bag ? o.bag() : {} }); break; } } else { const u = S.mulk.filter(p => o.kos(p)); if (u.length) { const p = pick(u); S.olay.push({ k, pid: p.id, x: o.bag ? o.bag(p) : {} }); break; } } }
    if (S.olay.length) S.sonOlay = S.olay[0].k;
  }
  function olayGor() { try { return olayGor0(); } catch (z) { if (typeof process !== 'undefined' && process.env.TAPU_TEST) throw z; S.olay.shift(); return S.olay.length ? olayGor() : null; } }
  function olayGor0() { const e = S.olay[0]; if (!e) return null; if (!OLAY[e.k] || OLAY[e.k].gec && !OLAY[e.k].gec(e.x)) { S.olay.shift(); return olayGor0(); } const o = OLAY[e.k], p = e.pid ? bul(e.pid) : null; if (e.pid && !p) { S.olay.shift(); return olayGor(); } const sd = S.seed; const sec = o.sec(p, e.x); S.seed = sd; return { metin: o.t(p, e.x), p: p || (o.bas ? null : e.x.p), bas: o.bas, kim: o.bas ? H.ST.kim(e) : [], k: e.k, sec: sec.map(s => ({ ad: s[0], bedel: s[1] * koru(e.k), ne: s[3] })) }; }
  const koru = k => ['kazan', 'cati', 'ceza', 'denetim'].includes(k) ? W.odakF('kalkan', .5) : 1;
  function olaySec(i) { const e = S.olay[0], o = OLAY[e.k], p = e.pid ? bul(e.pid) : null, hep = o.sec(p, e.x).map(q => [q[0], q[1] * koru(e.k), q[2]]), s = hep[i]; if (s[1] > S.nakit && S.mevduat > 0) { const t = Math.min(S.mevduat, s[1] - S.nakit); S.mevduat -= t; S.nakit += t; } if (s[1] > 0 && S.nakit < s[1] && s[1] > Math.min(...hep.map(q => q[1]))) return false; S.olay.shift(); if (s[1]) { kasa('Beklenmedik gider', -s[1]); if (p && ['kazan', 'cati', 'ceza', 'otelYorum'].includes(e.k) && !p.kiralik) { const once = getiriOran(p); (p.bak = p.bak || []).push([S.ay, s[1]]); const sonra = getiriOran(p); haber('mulk', `${baslik(p)}: ${{ kazan: 'tesisat arızası', cati: 'çatı onarımı', ceza: 'kaçak eklenti', otelYorum: 'oda yenilemesi' }[e.k]} için ${tl(s[1])} harcandı.`, null, { n: p.yas > 12 ? `Bina ${Math.floor(p.yas)} yaşında, eskiyen yapıda arıza ihtimali artıyor.` : 'Bakım zamanında yapılmazsa arıza büyüyor.', e: `Bu mülkün yıllık net getirisi %${f1(once * 100)} seviyesinden %${f1(sonra * 100)} seviyesine indi. Etkisi 12 ay sürer.` }); } } s[2](); return true; }

  // ---------- ay sonu ----------
  function mulkAdim(p) {
    p.yas += 1 / 12;
    // gizli kusur sürprizi
    if (p.surpriz && S.ay >= p.surpriz) { const g = p.kusur.filter(k => !k.b); g.forEach(k => k.b = 1); delete p.surpriz; if (g.length) bildir('kotu', `${baslik(p)}: ekspertiz yaptırmadığın için geç fark ettin: ${g.map(k => D.kusur[k.id].ad.toLocaleLowerCase('tr')).join(', ')}.`, p.id); }
    for (const k of [...p.kusur]) if (k.coz && --k.coz <= 0) { p.kusur = p.kusur.filter(x => x !== k); bildir('iyi', `${baslik(p)}: "${D.kusur[k.id].ad}" sorunu çözüldü.`, p.id); }
    if (p.tur === 'arsa' && !p.imar && !p.is) {
      const pr = S.proje.some(x => x.d === p.d && x.asama > 0 && x.asama < 4 && x.et > 0) ? 2.2 : 1;
      if (ch((.0022 + ILCE[p.d].pot * .0052) * pr)) { p.imar = 1; const once = p.m2; p.m2 = Math.round(p.m2 * .6); p.emsal = pick([.4, .6, .8, 1]); bildir('iyi', `${baslik(p)}: imar planı onaylandı! ${once} m² tarla, kesintiden sonra ${p.m2} m² imarlı arsa oldu.`, p.id); haber('proje', `${ILCE[p.d].ad} ${semtOf(p)[0]} çevresinde yeni imar planı onaylandı.`, p.d); S.basari.imar = S.basari.imar || S.ay; }
    }
    // işler
    if (p.is) {
      const w = p.is;
      if (w.tip === 'topraktan') { if (ch(.012 * w.risk) && !w.gec) { const g = ri(3, 8); w.kalan += g; w.gec = 1; bildir('kotu', `${baslik(p)}: müteahhit teslimi ${g} ay erteledi.`, p.id); } if (ch(.0022 * w.risk)) { const c = deger({ ...p, is: null }) * .22; kasa('İnşaat', -c); ekle(p, c); w.kalan += 6; w.risk = 0; bildir('kotu', `${baslik(p)}: müteahhit iflas etti. Alıcılar inşaatı kendileri bitiriyor, payına ${tl(c)} düştü.`, p.id); } }
      if (w.tip === 'oz') { const c = w.mal / w.top * S.mk.insaat / w.bazI; if (S.nakit - c < -kmhLimit() * .5) { w.dur = 1; bildir('kotu', `${baslik(p)}: ödeme yapılamadı, şantiye durdu.`, p.id); return; } w.dur = 0; kasa('İnşaat', -c); w.harcanan += c; ekle(p, c); if (ch(.03)) { w.kalan++; bildir('uyari', `${baslik(p)}: şantiyede bir ay gecikme var.`, p.id); } }
      if (w.tip === 'kat' && ch(.02)) { const g = ri(2, 6); w.kalan += g; bildir('kotu', `${baslik(p)}: müteahhit ${g} ay gecikme bildirdi.`, p.id); }
      if (--w.kalan <= 0) {
        if (w.tip === 'tadilat') { const T = TAD[w.t]; efekt('tadilat', p, 1); p.dur = T.kat ? Math.max(p.dur, Math.min(T.tavan, p.dur + T.kat)) : Math.max(p.dur, T.tavan); if (T.luks) p.luks = 1; if (w.t !== 'boya') S.ilce[p.d].oy = (S.ilce[p.d].oy || 0) + .04 * p.birim.length; if (w.t !== 'boya') p.kusur = p.kusur.filter(k => !['tesisat', 'nem'].includes(k.id)); p.is = null; p.birim.forEach(u => { if (!u.kr) u.ist = yuvar(birimKira(p, u)); }); bildir('iyi', `${baslik(p)}: ${T.ad.toLocaleLowerCase('tr')} tamamlandı.`, p.id); }
        else if (w.tip === 'yildiz' || w.tip === 'buyut') { efekt('tadilat', p, 1); I.otelIsBitti(p); }
        else if (w.tip === 'topraktan') { p.is = null; p.yas = 0; p.birim.forEach(u => u.ist = yuvar(birimKira(p, u))); bildir('iyi', `${baslik(p)}: anahtar teslim edildi.`, p.id); }
        else if (w.tip === 'donusum') { efekt('tadilat', p, 1); p.is = null; p.yas = 0; p.dur = 100; p.en = 'A'; p.kusur = []; p.arti = p.arti.filter(a => a !== 'merdiven'); if (!p.arti.includes('asansor')) p.arti.push('asansor'); p.birim.forEach(u => u.ist = yuvar(birimKira(p, u))); bildir('iyi', `${baslik(p)}: kentsel dönüşüm bitti, sıfır daireni teslim aldın.`, p.id); }
        else { efekt('tadilat', p, 1); insaBitti(p); }
      }
    }
    // kira
    const buyuk = p.is && p.is.tip !== 'tadilat', kapali = p.is && p.is.t !== 'boya', asim = W.asim();
    if (p.isl) { W.islAdim(p); if (p.tur !== 'arsa') kasa('Aidat ve bakım', -aylikGider(p)); }
    else if (p.tur === 'otel') I.otelAdim(p);
    else if (!buyuk && p.tur !== 'arsa') {
      let as = 0, borclu = 0;
      p.birim.forEach((u, i) => {
        const T = u.kr, pz = birimKira(p, u), konut = u.k === 'konut';
        if (T && T.biz) { const b = I.bizBul(T.biz); if (!b) { bosalt(p, u); return; } if (b.acilis > 0) return; T.ay++; const st = T.kira * .2; kasa('Kira geliri', T.kira - st); S.vergi.stopaj += st; S.vergi.ticari += T.kira; kiraEkle(p, T.kira - st); S.ist.kira += T.kira - st; p.dur -= .2 / p.birim.length; if (T.ay % 12 === 0) T.kira = yuvar(Math.min(T.kira * (1 + W.tavanOran()), Math.max(T.kira, pz * 1.05))); return; }
        if (T) {
          T.ay++; const g = clamp(T.puan / 100, .05, 1);
          if (ch(.87 + .128 * g - (T.dava ? .35 : 0) - (S.mk.donem === 'durgun' && !konut ? .03 : 0) - clamp((S.mk.issiz - 8.3) * .007, -.01, .04) - Math.min(.07, asim * .05) + (W.odak('kiraci') ? .02 : 0))) {
            let t = T.kira; if (T.borc && ch(.55)) { const o = Math.min(T.borc, T.kira); t += o; T.borc -= o; if (!T.borc) T.gec = 0; }
            const st = konut ? 0 : t * .2; kasa('Kira geliri', t - st); S.vergi.stopaj += st; S.vergi[konut ? 'konut' : 'ticari'] += t; kiraEkle(p, t - st); S.ist.kira += t - st;
          } else { T.borc += T.kira; T.gec++; borclu++; if (ekip('portfoy') && T.gec >= 2 && !T.dava) dava(p.id, i); }
          p.dur -= (.2 + (1 - g) * .4) / p.birim.length * (ekip('usta') ? .65 : 1) * (1 + Math.min(1, asim));
          if (T.dava && --T.dava <= 0) { const k = T.borc * .5; if (k) kasa('Kira geliri', k); bildir('uyari', `${baslik(p)}: ${T.ad} tahliye edildi${k ? `, alacağın yarısı (${tl(k)}) tahsil edildi` : ''}.`, p.id); bosalt(p, u); return; }
          if (T.tespit && --T.tespit <= 0) { const y = yuvar(Math.max(T.kira, pz * .92)); bildir('iyi', `${baslik(p)}: mahkeme kirayı ${tl(T.kira)}'den ${tl(y)}'ye çıkardı.`, p.id); T.kira = y; T.ay = 1; delete T.tespit; }
          if (T.ay % 12 === 0 && !T.dava) {
            const tav = W.tavanOran(), y = T.kira * (1 + tav * S.ayar.zam), or = y / pz;
            if (ch(or > 1.12 ? .5 : or > 1 ? .22 : or > .85 ? .08 : .03)) { bildir('uyari', `${baslik(p)}: ${T.ad} sözleşmesini yenilemedi, birim boşaldı.`, p.id); bosalt(p, u); return; }
            T.kira = yuvar(y); if (T.kira < y * .97) T.kira = Math.round(y);
          } else if (ch(p.dur < 40 ? .02 : .004)) { bildir('uyari', `${baslik(p)}: ${T.ad} taşındı.`, p.id); bosalt(p, u); return; }
        }
        if (!u.kr) {
          if (T) return; u.bos = (u.bos || 0) + 1; delete u.aday; if (kapali || p.satis && p.satis.bos) return;
          const ist = u.ist || pz, l = 2.3 * (.6 + .4 * ILCE[p.d].liq) * (konut ? 1 : .62) * Math.exp(-6.5 * (ist / pz - 1)) * (.5 + p.dur / 140) * (S.mk.donem === 'durgun' ? .75 : 1) * W.odakF('kiraci', 1.5) * (1 - Math.min(.4, asim * .3)); const n = Math.min(5, poisson(Math.min(l, 6)));
          if (n) { u.aday = Array.from({ length: n }, () => { const a = kiraciYap(p, u, 1); a.kira = yuvar(ist * rr(.93, 1.02)); return a; }); as += n; }
        }
      });
      if (borclu) bildir('kotu', `${baslik(p)}: ${borclu > 1 ? borclu + ' kiracı' : 'kiracı'} bu ay kirayı ödemedi.`, p.id);
      if (as && !ekip('portfoy')) bildir('is', `${baslik(p)}: ${as} kiracı adayı var.`, p.id);
      kasa('Aidat ve bakım', -aylikGider(p));
    }
    p.dur = clamp(p.dur - (p.tur === 'arsa' ? 0 : .06), 10, 100);
    // ana kiracılık
    if (p.kiralik) {
      const K = p.kiralik; kasa('Ödenen kira', -K.kira); if ((S.ay - K.bas) % 12 === 0 && S.ay > K.bas) K.kira = yuvar(K.kira * (1 + S.mk.h12.reduce((a, b) => a + b, 0) / 1200));
      if (S.ay >= K.bit) { kasa('Kira sözleşmesi', K.dep); S.mulk = S.mulk.filter(x => x !== p); bildir('uyari', `${baslik(p)}: ana kira sözleşmesi doldu, depozito iade edildi.`); return; }
    } else if (S.ayar.sigorta && p.tur !== 'arsa') kasa('Sigorta', -deger(p) * .00011);
    // satış teklifleri
    if (p.satis) {
      const v = deger(p, 'gercek'), L = p.satis; L.ay++; L.tek = [];
      const l = 1.7 * W.odakF('vitrin', 1.5) * S.mk.liq * ILCE[p.d].liq * ({ arsa: .55, otel: .4, ishani: .4, apartman: .5, dukkan: .75, ofis: .65, mustakil: .7 }[p.tur] || 1) * Math.exp(-8 * (L.fiyat / v - 1)) * (p.kusur.some(k => k.id === 'hisse') ? .35 : 1);
      const n = Math.min(4, poisson(Math.min(l, 5))); for (let i = 0; i < n; i++) { const mx = v * rr(.92, 1.06), f = yuvar(Math.min(L.fiyat, mx * rr(.93, 1))); L.tek.push({ ad: kisi(), f, mx: Math.max(mx, f) }); }
      L.tek.sort((a, b) => b.f - a.f); if (n) bildir('is', `${baslik(p)}: ${n} alım teklifi geldi, en yükseği ${tl(L.tek[0].f)}.`, p.id);
    }
  }
  function krediAdim() {
    for (const k of [...S.kredi]) {
      const t = kalanTaksit(k), i = k.kalan * aylik(k.oran);
      if (S.nakit - t < -kmhLimit()) { k.gec = (k.gec || 0) + 1; k.kalan += i * 1.3; S.not = Math.max(300, S.not - 65); bildir('kotu', `${k.ad}: taksit ödenemedi (${k.gec}. ay). Üçüncüde banka mülke el koyar.`, k.pid); if (k.gec >= 3) icra(k); continue; }
      kasa('Kredi taksiti', -t); k.kalan -= t - i; k.vade--; k.gec = 0; S.not = Math.min(1900, S.not + 2.5);
      if (k.vade <= 0 || k.kalan < 50) { S.kredi = S.kredi.filter(x => x !== k); S.not = Math.min(1900, S.not + 25); bildir('iyi', `${k.ad} tamamen ödendi.`); }
    }
  }
  function icra(k) { const p = bul(k.pid); S.kredi = S.kredi.filter(x => x !== k); if (!p) { S.not = Math.max(300, S.not - 260); S.itibar = Math.max(0, S.itibar - 14); if (S.H) S.H.siy.dosya = Math.min(100, S.H.siy.dosya + 6); bildir('kotu', `${k.ad} ödenmediği için hakkında haciz kararı çıktı. Bankalar uzun süre kapıyı açmaz.`); return; } otelAyril(p); const f = deger(p, 'gercek') * .76, kal = f - k.kalan; if (kal > 0) kasa('İcra satışı', kal); else kasa('İcra satışı', kal); S.mulk = S.mulk.filter(x => x !== p); S.kredi = S.kredi.filter(x => x.pid !== p.id); S.not = Math.max(300, S.not - 200); S.itibar = Math.max(0, S.itibar - 10); bildir('kotu', `${baslik(p)} icradan ${tl(f)}'ye satıldı. Borç kapandıktan sonra ${kal > 0 ? 'eline geçen' : 'kalan borç'}: ${tl(Math.abs(kal))}.`); }

  function vergiAdim() {
    const a = S.ay % 12;
    if (a === 0 && S.ay > 0) {
      S.dilim *= 1 + S.mk.h12.reduce((x, y) => x + y, 0) / 1200; const V = S.vergi, m = Math.max(0, V.konut - 58000 * S.dilim) * .85 + V.ticari * .85;
      V.borc = Math.max(0, gelirVergi(m) * musavir() - V.stopaj) + V.dak; V.kalem = { kira: V.borc - V.dak, dak: V.dak }; V.konut = V.ticari = V.stopaj = V.dak = 0; V.borc0 = V.borc;
    }
    if ((a === 2 || a === 6) && S.vergi.borc > 0) { const t = a === 2 ? S.vergi.borc0 / 2 : S.vergi.borc; kasa('Vergi', -t); S.vergi.borc -= t; if (S.vergi.borc < 1) S.vergi.borc = 0; bildir('uyari', `Gelir vergisi taksiti ödendi: ${tl(t)}.`); }
    if (a === 4 || a === 10) { const t = S.mulk.reduce((x, p) => x + emlakVergi(p), 0) / 2; if (t) { kasa('Emlak vergisi', -t); bildir('uyari', `Emlak vergisi ödendi: ${tl(t)}.`); } }
  }
  function deprem() {
    if (S.ay < 10) return; const fay = ch(.0035) ? 'mar' : W.acikSehir().some(c => D.sehir[c].fay === 'ege') && ch(.0022) ? 'ege' : W.acikSehir().some(c => D.sehir[c].fay === 'dog') && ch(.0022) ? 'dog' : ''; if (!fay) return; const ic = d => D.sehir[ILCE[d].c].fay === fay; const m = f1(rr(5.3, 6.1)); haber('piyasa', `${{ mar: "Marmara'da", ege: 'İzmir çevresinde', dog: 'Çukurova ve Gaziantep çevresinde' }[fay]} ${m} büyüklüğünde deprem. Eski binalarda hasar incelemesi yapılıyor.`); let top = 0, od = 0;
    for (const p of S.mulk) { if (p.kiralik || p.tur === 'arsa' || p.is || !ic(p.d)) continue; const r = ILCE[p.d].risk * clamp((p.yas - 8) / 30, 0, 1) * (p.kusur.some(k => k.id === 'riskli') ? 2 : 1); if (ch(r * .7)) { const c = deger(p) * rr(.03, .1); top += c; if (S.ayar.sigorta) od += c * .85; p.dur -= S.ayar.sigorta ? 4 : 10; } }
    for (const I of D.ilce) { if (!ic(I.id)) continue; S.ilce[I.id].p *= 1 - I.risk * .035; if (I.risk < .4) S.ilce[I.id].p *= 1.012; }
    if (top) { kasa('Beklenmedik gider', -top); if (od) kasa('Sigorta', od); bildir('kotu', `Deprem hasarı: ${tl(top)} onarım${od ? `, sigorta ${tl(od)} karşıladı` : '. Sigortan yoktu'}.`); }
  }
  const servet = () => S.nakit + S.mevduat + W.servetEk() + I.servet() + (H ? H.servet() : 0) + S.mulk.reduce((t, p) => t + (p.kiralik ? p.kiralik.dep : deger(p)), 0) - S.kredi.reduce((t, k) => t + k.kalan, 0) - S.vergi.borc - S.vergi.dak;
  const seviye = () => { const r = reel(Math.max(S.rekor, servet() / cpi()) * cpi()); let i = 0; D.unvan.forEach((u, k) => { if (r >= u[0]) i = k; }); return i; };
  function kayitTut() { const s = servet(); S.rekor = Math.max(S.rekor, s / cpi()); S.tarihce.push([S.ay, Math.round(s), +cpi().toFixed(3), Math.round(S.nakit + S.mevduat), +S.mk.enf.toFixed(1), S.mk.pol, S.mulk.length, Math.round(S.kiyas.mev), +S.mk.usd.toFixed(2), +S.mk.issiz.toFixed(1), Math.round(S.mk.guven), +W.ortReel().toFixed(3), Math.round(W.alimGucu())]); if (S.tarihce.length > 480) S.tarihce = S.tarihce.filter((t, i) => i > 260 || i % 2 === 0); }

  const HEDEF = {
    ilk: ['İlk tapu', 'Bir mülk satın al.', () => S.ist.alis > 0], kira3: ['Kapı zilleri', 'Üç birimden aynı anda kira al.', () => S.mulk.reduce((t, p) => t + p.birim.filter(u => u.kr).length, 0) >= 3],
    komisyon: ['Komisyoncu', 'Toplam 500 bin TL komisyon kazan.', () => S.ist.komisyon >= 5e5], borcsuz: ['Borçsuz', 'Bir krediyi kapatıp mülkü elinde tut.', () => S.ay > 12 && S.mulk.length > 1 && !S.kredi.length && S.not > 1350],
    ozgur: ['Maaşa veda', 'Net kira gelirin yaşam giderini geçsin.', () => S.mulk.reduce((t, p) => t + mevcutKira(p) - aylikGider(p), 0) > yasamGider()], apartman: ['Apartman sahibi', 'Komple bir apartman veya ticari bina al.', () => S.mulk.some(p => !p.kiralik && p.birim.length > 2)],
    dort: ['İki yaka', 'Dört farklı ilçede mülk sahibi ol.', () => new Set(S.mulk.filter(p => !p.kiralik).map(p => p.d)).size >= 4], insaat: ['Temel atma', 'Bir inşaatı tamamla.', () => S.basari.insaat != null], imar: ['Sabreden kazanır', 'Bir tarlan imara açılsın.', () => S.basari.imar != null],
    kafe: ['Kepenk açıldı', 'Kendi kafe, restoran, market veya eczaneni aç.', () => S.biz.some(b => b.acik)], esnaf: ['Üç kasa', 'Aynı anda üç işletmen kârda olsun.', () => S.biz.filter(b => b.h.length > 5 && I.ortKar(b) > 0).length >= 3], otel: ['Resepsiyon', 'İlk otelini al veya inşa et.', () => S.mulk.some(p => p.otel && !p.is)], zincir: ['Otel zinciri', 'Üç oteli aynı anda işlet.', () => I.zincir() >= 3],
    ihale: ['Çekiç sesi', 'Bir açık artırma kazan.', () => S.ist.ihale > 0], isletme: ['Farklı model', 'Bir mülkte kira yerine özel kullanım kur.', () => S.mulk.some(p => p.isl)], rakip: ['Sollama', 'En az üç rakibin servetini geç.', () => S.ay > 2 && S.rak.filter(r => r.batik || W.rakServet(r) < servet()).length >= 3], dolar: ['Milyon dolar', 'Servetin 1 milyon doları geçsin.', () => servet() / S.mk.usd >= 1e6],
    bogaz: ['Boğaz\'a karşı', 'Boğaz manzaralı bir mülk al.', () => S.mulk.some(p => !p.kiralik && p.arti.includes('bogaz'))], yirmi: ['Yirmi anahtar', 'Yirmi kiralanabilir birime sahip ol.', () => S.mulk.reduce((t, p) => t + (p.tur === 'arsa' ? 0 : p.birim.length), 0) >= 20],
    sube: ['Yola çıkış', 'İstanbul dışında ilk şubeni aç.', () => W.subeSay() > 0], anadolu: ['Üç şehir', 'Üç farklı şehirde mülk sahibi ol.', () => new Set(S.mulk.filter(p => !p.kiralik).map(p => ILCE[p.d].c)).size >= 3],
    yuva: ['Yuva', 'Evlen ve bir çocuk büyüt.', () => H.cocuklar().length > 0], sirket: ['Fabrika düdüğü', 'İlk şirketini kur ya da satın al.', () => S.H.sir.length > 0], holding: ['Tek çatı', 'Kendi holdingini kur.', () => !!S.H.hol], dev: ['Silueti değiştir', 'Dev bir projeyi tamamla.', () => S.H.ist.dev > 0], kusak: ['İkinci kuşak', 'İmparatorluğu varisine devret.', () => S.H.nesil > 1], on: ['İlk on', 'Türkiye\'nin en zengin on ismi arasına gir.', () => S.H.rk && S.H.rk <= 10], bir: ['Zirve', 'Türkiye\'nin en zengini ol.', () => S.H.rk === 1],
    kat3: ['Üç kat', 'Başlangıç sermayeni reel olarak üçe katla.', () => S.rekor >= S.bas * 3], mev: ['Mevduatı geç', 'Beş yıl sonunda mevduattan fazla kazanmış ol.', () => S.ay >= 60 && servet() > S.kiyas.mev], yuz: ['Yüz milyonluk', '2027 parasıyla 100 mn TL servete ulaş.', () => S.rekor >= 1e8], mr: ['Milyarder', '2027 parasıyla 1 mlr TL servete ulaş.', () => S.rekor >= 1e9],
  };
  function hedefBak() { for (const k in HEDEF) if (!S.hedef || S.hedef[k] == null) if (HEDEF[k][2]()) { (S.hedef = S.hedef || {})[k] = S.ay; S.itibar = Math.min(100, S.itibar + 3); bildir('iyi', `Hedef tamamlandı: ${HEDEF[k][0]}. İtibarın arttı.`); } }

  // paradan sıfır atma: yalnız gösterim birimi değişir, bütün hesaplar aynı tutarla sürer
  function reformAdim() {
    if (!S.rmGor && cpi() >= 2) { S.rmGor = 1; bildir('uyari', 'Fiyatlar 2027 başının iki katına çıktı. Gerçekte ne kadar kazandığını görmek için "2027 parası" düğmesine bas.'); }
    if (S.reform && S.ay >= S.reform) { S.birim *= 10; S.reform = 0; S.reformGor = S.ay; haber('piyasa', 'Paradan bir sıfır atıldı. Eski 10 TL artık 1 TL. Fiyat, maaş, kira ve borçların hepsi aynı oranda küçüldü.', null, { n: 'Yıllar süren enflasyon rakamları okunmaz hâle getirmişti.', e: 'Zenginliğin değişmedi, yalnızca rakamlar kısaldı.' }); bildir('haber', 'Paradan bir sıfır atıldı. Gerçek servetin değişmedi.'); }
    else if (!S.reform && cpi() / S.birim >= 9.4) { S.reform = S.ay + 3; haber('piyasa', 'Paradan bir sıfır atılacak. Değişiklik üç ay sonra başlıyor.', null, { n: 'Fiyatlar 2027 başına göre dokuz kattan fazla arttı.', e: 'Paran, borcun ve mülklerin aynı oranda gösterilecek. Bir şey yapman gerekmez.' }); bildir('haber', 'Üç ay sonra paradan bir sıfır atılacak.'); }
  }

  // ---------- haftalık tempo: ayın ilk üç haftasında küçük gelişmeler, hesap ay sonunda ----------
  function haftaKapat() { for (const L of S.ilan) if (L.firsat) { if (L.fiyat < L.f0 && !L.anlasma) L.fiyat = L.f0; delete L.firsat; delete L.f0; } }
  function haftaBitir() {
    if (S.bitti || S.olay.length || S.odakSec || S.H.bekle) return false;
    if (!H.tempoHafta() || S.hafta >= 3) return ayBitir();
    S.hafta++; S.kutu = []; S.efekt = []; haftaKapat();
    // birkaç ilan satılır, yerine yenisi gelir
    S.ilan = S.ilan.filter(L => (S.izle || []).includes(L.id) || L.ay < 1 || !ch(.07)); const eski = new Set(S.ilan.map(L => L.id)); ilanDoldur();
    const yeniler = S.ilan.filter(L => !eski.has(L.id)).length;
    // haftanın fırsatı: satıcı yalnız bu hafta için fiyat kırar
    const guc = (S.nakit + S.mevduat) * 1.5, ad = S.ilan.filter(L => L.tip === 'satis' && !L.indirim && L.sk !== 'rakip' && L.p.tur !== 'arsa' && L.fiyat < Math.max(guc, 2.8e6 * cpi()) && L.sabir > 0);
    if (ad.length) { const L = pick(ad); L.firsat = 1; L.f0 = L.fiyat; L.fiyat = yuvar(L.fiyat * rr(.92, .955)); L.taban = Math.min(L.taban * .98, L.fiyat); S.kutu.push({ tip: 'iyi', t: `Haftanın fırsatı: ${baslik(L.p)}, ${ILCE[L.p.d].ad}. Fiyat bu hafta ${tl(L.f0)} yerine ${tl(L.fiyat)}.`, ilan: L.id }); }
    // boş birimlere hafta içinde de aday gelebilir
    for (const p of S.mulk) if (!p.is && !p.isl && p.tur !== 'arsa' && p.tur !== 'otel') p.birim.forEach(u => { if (!u.kr && !(u.aday && u.aday.length) && !(p.satis && p.satis.bos) && ch(.2 * ILCE[p.d].liq)) { const a = kiraciYap(p, u, 1); a.kira = yuvar((u.ist || birimKira(p, u)) * rr(.94, 1.02)); u.aday = [a]; if (!ekip('portfoy')) bildir('is', `${baslik(p)}: hafta içinde bir kiracı adayı geldi.`, p.id); } });
    if (ekip('portfoy')) { const n = otoKiraci(); if (n) bildir('iyi', `Portföy yöneticin ${n} birimi kiraladı.`); }
    if (S.hafta === 2) S.mesai = Math.min(mesaiMax(), S.mesai + 1);
    if (yeniler) S.kutu.push({ tip: 'uyari', t: `${yeniler} yeni ilan geldi.` });
    H.hafta(); haftaOlay(); return true;
  }
  // haftalık küçük kararlar: hepsi ucuz, etkisi küçük
  const HAFTA = {
    h_musluk: { hf: 1, kos: p => p.birim.some(u => u.kr && !u.kr.biz) && !p.is && !p.kiralik, bag: p => ({ u: p.birim.findIndex(u => u.kr && !u.kr.biz), k: ri(0, 2) }), t: (p, x) => `${baslik(p)}: ${p.birim[x.u] && p.birim[x.u].kr ? p.birim[x.u].kr.ad : 'Kiracın'} aradı. "${['Musluk damlatıyor', 'Kapı kilidi zor açılıyor', 'Banyoda sigorta atıyor'][x.k]}, bakar mısınız?"`, sec: (p, x) => { const u = p.birim[x.u]; return [['Hemen usta gönder', 4200 * cpi(), () => { if (u && u.kr) u.kr.puan = Math.min(97, u.kr.puan + 7); }, 'Kiracı memnun olur, kirasını daha düzenli öder.'], ['Kendisi halletsin', 0, () => { if (u && u.kr) u.kr.puan = Math.max(5, u.kr.puan - 5); p.dur = Math.max(10, p.dur - 1); }, 'Para harcamazsın ama kiracının keyfi kaçar.']]; } },
    h_foto: { hf: 1, kos: p => p.birim.some(u => !u.kr && !(u.aday && u.aday.length)) && !p.is && !p.isl && p.tur !== 'arsa' && p.tur !== 'otel', t: p => `${baslik(p)} hâlâ boş. Bir fotoğrafçı ilanını yenilemeyi öneriyor.`, sec: p => [['Fotoğrafları çektir', 6500 * cpi(), () => { const u = p.birim.find(u => !u.kr); if (u) { const a = kiraciYap(p, u, 1); a.kira = yuvar((u.ist || birimKira(p, u)) * rr(.96, 1.03)); u.aday = [a]; bildir('is', `${baslik(p)}: yeni ilanı gören bir aday geldi.`, p.id); } }, 'Bu hafta kesin bir aday gelir.'], ['Gerek yok', 0, () => { }, 'Adayları beklersin.']] },
    h_cay: { hf: 1, genel: 1, kos: () => 1, bag: () => ({ d: pick(W.acikIlce()).id }), t: (_, x) => `${ILCE[x.d].ad} tarafında eski bir emlakçı seni kahvaltıya çağırıyor. "Buraların durumunu anlatırım" diyor.`, sec: (_, x) => [['Git ve dinle', 1800 * cpi(), () => { const q = S.ilce[x.d], iyi = q.tr > .35, pr = S.proje.find(y => y.d === x.d && y.asama < 2); bildir('uyari', `${ILCE[x.d].ad} için duyduğun: ${pr ? `"${D.proje[pr.tip].ad} konusunda ${pr.sans > .6 ? 'işin sonu iyi görünüyor' : 'çok umutlanma'}."` : iyi ? '"Alıcı çok, mal az. Fiyatlar buradan aşağı inmez."' : q.tr < -.35 ? '"Satıcı çok, alıcı yok. Acele etme, fiyat düşer."' : '"Ne artar ne düşer, kirasına bakıp al."'}`); S.itibar = Math.min(100, S.itibar + .5); }, 'O ilçe hakkında güvenilir bir bilgi alırsın.'], ['Vaktim yok', 0, () => { }, '']] },
    h_siparis: { hf: 1, genel: 1, kos: () => S.biz.some(b => b.acik && ['bufe', 'kafe', 'restoran'].includes(b.t)), bag: () => ({ b: pick(S.biz.filter(b => b.acik && ['bufe', 'kafe', 'restoran'].includes(b.t))).id }), t: (_, x) => { const b = I.bizBul(x.b); return `${b ? b.ad : 'İşletmen'} için hafta sonu toplu sipariş var. Malzemeyi önceden alman gerekiyor.`; }, sec: (_, x) => { const b = I.bizBul(x.b); if (!b) return [['Tamam', 0, () => { }, '']]; const c = Math.max(6000, Math.min(60000, (b.son ? b.son.ciro : 2e5) / cpi() * .05)) * cpi(); return [['Siparişi al', c, () => { if (ch(.78)) { const g = c * rr(1.35, 1.7); kasa('İşletme kârı', g); bildir('iyi', `Toplu sipariş teslim edildi: ${tl(g - c)} kazandın.`); } else { kasa('İşletme kârı', c * .35); bildir('kotu', `Müşteri siparişi iptal etti. Malzemenin bir kısmı çöpe gitti, zararın ${tl(c * .65)}.`); } }, 'Çoğu zaman kazandırır, bazen iptal olur.'], ['Riske girme', 0, () => { }, '']]; } },
    h_komsu: { hf: 1, kos: p => p.birim.length > 1 && !p.is && !p.kiralik && p.tur !== 'otel', t: p => `${baslik(p)}: sakinler merdivenlerin temizlenmesini ve ampullerin yenilenmesini istiyor.`, sec: p => [['Yaptır', 3000 * p.birim.length * cpi(), () => { p.dur = Math.min(100, p.dur + 1.5); p.birim.forEach(u => { if (u.kr) u.kr.puan = Math.min(97, u.kr.puan + 3); }); }, 'Bina bakımlı kalır, kiracılar memnun olur.'], ['Sonraya bırak', 0, () => { p.birim.forEach(u => { if (u.kr) u.kr.puan = Math.max(5, u.kr.puan - 2); }); }, 'Küçük bir hoşnutsuzluk olur.']] },
  };
  function haftaOlay() {
    if (S.olay.length || S.rehber && !S.rehber.son || !ch(.3)) return; const ks = Object.keys(HAFTA).filter(k => k !== S.sonHafta);
    for (let g = 0; g < 6; g++) { const k = pick(ks), o = HAFTA[k]; if (o.genel) { if (!o.kos()) continue; S.olay.push({ k, x: o.bag ? o.bag() : {} }); } else { const u = S.mulk.filter(p => o.kos(p)); if (!u.length) continue; const p = pick(u); S.olay.push({ k, pid: p.id, x: o.bag ? o.bag(p) : {} }); } S.sonHafta = k; return; }
  }

  function ayBitir() {
    if (S.bitti || S.olay.length || S.odakSec || S.H.bekle) return false;
    const sv0 = seviye(); S.kutu = []; S.efekt = [];
    haftaKapat(); S.hafta = 0; S.ay++; W.ekonomiAdim(); reformAdim(); projeAdim(); W.dunyaAdim();
    if (S.isVar) { if (S.ay % 6 === 0) S.maas *= 1 + (Math.pow(1 + S.mk.h12.slice(0, 6).reduce((a, b) => a + b, 0) / 600, .5) - 1); kasa('Maaş', S.maas); }
    kasa('Yaşam gideri', -yasamGider()); const eg = ekipGider(); if (eg) kasa('Ofis ve ekip', -eg); const sg = W.subeGider(); if (sg) kasa('Şube gideri', -sg);
    if (S.mevduat > 0) { const f = S.mevduat * aylik(mevFaiz()) * .825; S.mevduat += f; S.defter['Mevduat faizi'] = (S.defter['Mevduat faizi'] || 0) + f; }
    S.kiyas.mev *= 1 + aylik(mevFaiz()) * .825; S.kiyas.enf = S.bas * cpi();
    for (const p of [...S.mulk]) mulkAdim(p); I.adim();
    if (ekip('portfoy')) { const n = otoKiraci(); if (n) bildir('iyi', `Portföy yöneticin ${n} birimi kiraladı.`); }
    W.ortakAdim(); S.mulk.forEach(p => { if (!p.kiralik) { (p.vh = p.vh || []).push(Math.round(deger(p))); if (p.vh.length > 13) p.vh.shift(); } if (p.bak) p.bak = p.bak.filter(b => S.ay - b[0] < 13); }); if (W.asim() > .15) bildir('uyari', `Yönetim kapasiten aşıldı (${Math.round(W.yuk())} / ${W.kapasite()}). Kiracılar ve binalar ihmal ediliyor, Ofis sekmesinden ekip al.`);
    vergiAdim(); krediAdim(); deprem(); H.adim();
    if (S.nakit < 0 && S.mevduat > 0) { const x = boz(0); bildir('uyari', `Nakdin eksiye düştü, mevduattan ${tl(x)} çekildi.`); }
    if (S.nakit < 0) { const c = -S.nakit * aylik(faiz('kmh')); kasa('Ek hesap faizi', -c); const l = kmhLimit(); if (S.nakit < -l) { S.kriz++; S.not = Math.max(300, S.not - 40); bildir('kotu', `Ek hesap limitini aştın (${S.kriz}. ay). Üçüncü ayda iflas ilan edilir. Bir şey sat veya mevduatı boz.`); if (S.kriz >= 3) iflas(); } else { S.kriz = Math.max(0, S.kriz - 1); bildir('uyari', `Nakdin eksiye düştü. Ek hesap faizi yıllık %${f1(faiz('kmh'))}.`); } } else S.kriz = 0;
    S.brk6.unshift(S.brkAy || 0); S.brk6.length = 6; S.brkAy = 0; S.itibar = clamp(S.itibar - .15 - Math.max(0, S.itibar - 60) * .006, 0, 100);
    W.rakipAdim(); ilanTazele(); musteriTazele(); W.ihaleAdim(); S.mesai = mesaiMax(); W.odakAdim(); W.planAdim(); olayUret(); kayitTut(); hedefBak();
    if (seviye() > sv0) bildir('iyi', `Yeni unvanın: ${D.unvan[seviye()][1]}.`);
    S.gecmisDefter.push([S.ay, S.defter]); if (S.gecmisDefter.length > 24) S.gecmisDefter.shift(); S.defter = {};
    if (S.ay % 12 === 0) karneYap();
    return true;
  }
  // nakit eksik kalınca vadesiz mevduattan tamamla
  const boz = t => { const x = Math.min(S.mevduat, Math.max(0, t - S.nakit)); if (x > 0) { S.mevduat -= x; S.nakit += x; } return x; };
  function iflas() { W.yatBoz(); I.topla(); H.acilSat(); if (S.nakit >= 0) { S.kriz = 0; return; } for (const b of [...S.biz].sort((a, b) => I.ortKar(a) - I.ortKar(b))) { if (S.nakit >= 0) break; I.kapat(b.id, 1); } if (S.nakit >= 0) { S.kriz = 0; return; } if (S.mevduat > -S.nakit) { bildir('uyari', 'Banka mevduatını bozup borcu kapattı.'); S.mevduat += S.nakit; S.nakit = 0; S.kriz = 0; return; } S.nakit += S.mevduat; S.mevduat = 0; const u = S.mulk.filter(p => !p.kiralik).sort((a, b) => deger(a) - deger(b)); for (const p of u) { if (S.nakit >= 0) break; otelAyril(p); const f = deger(p, 'gercek') * .74, b = S.kredi.filter(k => k.pid === p.id).reduce((t, k) => t + k.kalan, 0); kasa('İcra satışı', f - b); S.kredi = S.kredi.filter(k => k.pid !== p.id); S.mulk = S.mulk.filter(x => x !== p); bildir('kotu', `${baslik(p)} alacaklılar tarafından ${tl(f)}'ye satıldı.`); } if (S.nakit >= 0) { S.kriz = 0; S.not = Math.max(300, S.not - 250); return; } S.bitti = 1; }
  function karneYap() {
    const T = S.tarihce, son = T[T.length - 1], ilk = T[Math.max(0, T.length - 13)], g = {}; for (const [m, d] of S.gecmisDefter) if (m > S.ay - 12) for (const k in d) g[k] = (g[k] || 0) + d[k];
    S.karne = { yil: 2027 + S.ay / 12 - 1, bas: ilk[1], son: son[1], enf: son[2] / ilk[2] - 1, mev: son[7] / ilk[7] - 1, art: son[1] / ilk[1] - 1, defter: g, n: S.mulk.length, rapor: ilk[1] > 0 };
  }
  function baslik(p) { const s = semtOf(p)[0], n = p.birim.length; if (p.tur === 'otel') return p.otel ? `${p.otel.ad}, ${s}` : `${s} ${p.yildiz} yıldızlı otel`; return p.tur === 'arsa' ? `${s} ${p.imar ? 'arsa' : 'tarla'}` : p.tur === 'daire' ? `${s} ${oda(p.m2)} daire` : p.tur === 'rezidans' ? `${s} ${oda(p.m2)} rezidans` : p.tur === 'mustakil' ? `${s} ${p.m2 > 240 ? 'villa' : 'müstakil ev'}` : p.tur === 'dukkan' ? `${s} dükkân` : p.tur === 'ofis' ? `${s} ofis` : p.tur === 'apartman' ? `${s} apartman (${n} birim)` : `${s} ticari bina (${n} birim)`; }

  W = (typeof DunyaKur !== 'undefined' ? DunyaKur : require('./dunya.js'))({ S: () => S, D, ILCE, rnd, rr, ri, pick, ch, gauss, clamp, weighted, yuvar, haber, bildir, kasa, tarih, ekip, id, kisi, f0: v => f0(v), f1: v => f1(v), aylik, servet: () => servet(), ilanDoldur: () => ilanDoldur(), deger, piyasaKira, mevcutKira, birimKira, baslik, bul: i => bul(i), sat: (a, b) => sat(a, b), satilir: p => satilir(p), bosalt: (a, b) => bosalt(a, b), ilanYap: (...a) => ilanYap(...a), seviye: () => seviye(), tl: v => tl(v), ekle, kiraEkle, ekYuk: () => I.yuk(), ekKap: () => H ? H.kapasiteEk() : 0, hAI: () => H ? H.ozetAI() : {}, I: () => I });
  I = (typeof IsletmeKur !== 'undefined' ? IsletmeKur : require('./isletme.js'))({ S: () => S, D, ILCE, rnd, rr, ri, pick, ch, gauss, clamp, weighted, yuvar, haber, bildir, kasa, id, kisi, tl: v => tl(v), cpi, W, seviye: () => seviye(), m2k, m2f, yasF, durF, bul: i => bul(i), birimKira, bosalt: (a, b) => bosalt(a, b), ekip, faiz, aylik, emlakVergi, ekle, baslik, arsaBirim });
  H = (typeof HanedanKur !== 'undefined' ? HanedanKur : require('./hanedan.js'))({ S: () => S, D, ILCE, rnd, rr, ri, pick, ch, gauss, clamp, weighted, yuvar, haber, bildir, kasa, id, tl: v => tl(v), cpi, W, I, f0: v => f0(v), f1: v => f1(v), aylik, tarih, servet: () => servet(), seviye: () => seviye(), kmhLimit: () => kmhLimit(), enIyiAday, kiraciAl, tadOnizle, tadilat, kusurMaliyet, kusurCoz, ilanDoldur: () => ilanDoldur(), baslik, bul: i => bul(i), bosalt: (a, b) => bosalt(a, b), boz: t => boz(t), ekle });
  Object.assign(OLAY, W.OLAY, I.OLAY, HAFTA, H.OLAY);
  const eskiMetin = t => typeof t === 'string' ? t.replace(/ M ₺/g, ' mn TL').replace(/ Mr ₺/g, ' mlr TL').replace(/ ₺/g, ' TL') : t;

  return {
    D, ILCE, AY, get S() { return S; }, yukle: x => { S = x; if (S) { W.gecir(S); I.gecir(S); H.gecir(S); if (S.v < 3) { S.haber.forEach(h => h.t = eskiMetin(h.t)); S.kutu.forEach(h => h.t = eskiMetin(h.t)); if (S.ihale) { S.ihale.akis = (S.ihale.akis || []).map(eskiMetin); S.ihale.sonuc = eskiMetin(S.ihale.sonuc); } if (S.manset) S.manset.m = eskiMetin(S.manset.m); S.v = 3; } if (S.yer.filter(y => y.m2 < 34).length < 4) I.yerYenile(); ilanDoldur(); } return S; }, get I() { return I; }, tl, duz, tamTL, nokta, kazanc, getiriOran, bakim12, get W() { return W; }, get H() { return H; }, ekipSay, aylik, yeni, tarih, reel, cpi, f0, f1, baslik, semtOf, oda, yuvar,
    m2f, m2k, deger, piyasaKira, mevcutKira, birimKira, netYillikKira, amortisman, aylikGider, emlakVergi, tahmin, insaatM2, arsaBirim, arsaPayi,
    faiz, mevFaiz, taksit, kalanTaksit, krediMax, kdo, masrafAlis, gelir, taksitTop, kmhLimit, nakitKredi, nakitKrediAl, krediKapat, yapilandir, yeniOran, mevduat, dakVergi,
    ilanDoldur, ekspertiz, ekspertizUcret, teklif, satinAl, anaKirala: anaKiracı, sozlesmeBitir, bul, ilanBul,
    TAD, tadOnizle, tadilat, kusurMaliyet, kusurCoz, adayGetir, kiraciAl, enIyiAday, otoKiraci, dava, tahliyeTeklif, tahliyeBedel, tespit,
    satilir, satisaCikar, satisNet, satisTeklif, sat, hizliFiyat, katMulkiyeti, ayir, gelistir, insaBasla,
    mesaiMax, uygun, sans, goster, ofisYukselt, iseAl, istenAyril, ekipGider, yasamGider, olayGor, olaySec, ayBitir, haftaBitir, servet, seviye, HEDEF, evSay,
  };
})();
if (typeof module !== 'undefined') module.exports = Oyun;
