// Tapu: İstanbul — hanedan motoru: hayat, aile, holding, dev projeler, rakip aileler, siyaset, hukuk
// Büyüklükler (K, mal, sv) 2027 parasıyla, borç ve kasa güncel TL ile tutulur.
const HanedanKur = C => {
  const { D, ILCE, rnd, rr, ri, pick, ch, gauss, clamp, weighted, haber, bildir, kasa, id, tl, cpi, W, f1, aylik } = C, V = D.hd, S = () => C.S(), H = () => S().H, M = () => S().mk;
  let ST = null; // hikâye modülü

  // ---------- kişiler ----------
  const yas = k => (S().ay - k.dog) / 12, kb = i => i === 'ben' ? H().ben : H().k.find(k => k.id === i) || null;
  const adYap = c => pick(c === 'K' ? V.kadin : V.erkek);
  function kisiYap(rol, o = {}) {
    const cins = o.cins || (ch(.42) ? 'K' : 'E'), y = o.yas || ri(32, 58);
    const k = { id: id(), ad: (o.ad || adYap(cins)) + ' ' + (o.soy || pick(V.soy)), cins, dog: S().ay - Math.round(y * 12) - ri(0, 11), rol, yet: Math.round(clamp(o.yet || 58 + gauss() * 15, 20, 97)), dur: Math.round(clamp(62 + gauss() * 22, 5, 98)), hirs: Math.round(clamp(52 + gauss() * 20, 5, 98)), kin: Math.round(clamp(48 + gauss() * 22, 5, 98)), guven: 50, haf: [], tohum: ri(1, 99999) };
    return Object.assign(k, o.ek || {});
  }
  const kisiEkle = k => { H().k.push(k); return k; };
  const hatir = (k, ne, d = 0) => { if (!k) return; k.haf = k.haf || []; k.haf.unshift({ ay: S().ay, ne, d }); if (k.haf.length > 6) k.haf.length = 6; k.guven = clamp((k.guven == null ? 50 : k.guven) + d, 0, 100); };
  const ani = (t, ik = 'is') => { const L = H().ani; L.push([S().ay, t, ik]); if (L.length > 90) L.splice(12, 1); };
  const sonuc = (t, tip = 'uyari') => { H().sonuc = { t, tip }; bildir(tip, t); };
  const aileUye = () => H().k.filter(k => ['es', 'cocuk', 'kardes', 'anne', 'baba'].includes(k.rol)), cocuklar = () => H().k.filter(k => k.rol === 'cocuk'), es = () => H().k.find(k => k.rol === 'es') || null;
  const evat = c => { const z = clamp(56 + gauss() * 20, 12, 98), o = { zeka: z, sor: clamp(58 + gauss() * 22, 5, 98), tec: 0, egt: 0, huy: '' }; o.huy = o.sor < 32 ? 'sorumsuz' : weighted({ cesur: 2, tutumlu: 2, hayalperest: 1.4, adil: 1.6, kurnaz: 1.4, caliskan: o.sor / 40, alingan: 1.2 }); void c; return o; };
  function cocukYap(ana, yasAy = 0) { const cins = ch(.5) ? 'K' : 'E', k = kisiYap('cocuk', { cins, soy: H().soy, yas: 1, ek: { ...evat(), ana, guven: 78, sy: H().ben.sy || H().ben.tohum } }); k.dog = S().ay - yasAy; const var0 = H().k.filter(q => q.rol === 'cocuk').map(q => q.ad); let g = 0; while (var0.includes(k.ad) && g++ < 9) k.ad = adYap(cins) + ' ' + H().soy; return kisiEkle(k); }
  // yetenek: çalışanda yet, ailede zekâ + tecrübe
  const yetenek = k => !k ? 0 : k.id === 'ben' ? clamp(38 + k.ust * .62, 20, 99) : k.zeka != null ? clamp(k.zeka * .5 + k.tec * .42 + k.egt * 5 - (k.sor < 35 ? 14 : 0) + (k.sor > 75 ? 5 : 0), 5, 99) : k.yet;
  const maas = (k, x = 1) => k.zeka != null ? 160000 * x : (60000 + Math.pow(k.yet / 60, 3.4) * 170000) * x * (k.zam || 1); // aylık, 2027 parası

  // ---------- kurulum ve eski kayıtlar ----------
  const soyBul = ad => { const p = String(ad || '').trim().split(/\s+/); return p.length > 1 ? p[p.length - 1] : null; };
  function gecir(s) {
    if (s.H && s.H.v >= 1) { s.H.gun = s.H.gun || {}; return s; }
    const eski = s.ay > 0; const soy = soyBul(s.ad) || pick(V.soy);
    const h = s.H = { v: 1, soy, nesil: 1, k: [], ani: [], hol: null, sir: [], dev: [], ail: [], zen: [], tal: {}, siy: { nuf: 3, ikt: 5, muh: 5, sec: s.ay + ri(20, 44), dosya: 0, ceza: 0, son: -9 }, dava: null, don: 0, luks: [], yd: [], masa: [], aday: [], zin: [], gun: {}, bak: {}, sonuc: null, bekle: null, kpay: [], son: { olay: s.ay }, ist: { ihanet: 0, dev: 0, sir: 0, batan: 0 }, rk: null, nesiller: [] };
    h.ben = { id: 'ben', ad: String(s.ad).trim().split(/\s+/)[0] || 'Yatırımcı', cins: 'E', dog: s.ay - Math.min(s.ay, 480) - 300, saglik: 92, stres: 12, ust: Math.min(60, 8 + s.ay * .16), koken: 'esnaf', tohum: ri(1, 99999), guven: 50 };
    for (const k in V.sek) h.tal[k] = { v: 1, sv: 0 };
    h.ail = V.aile.map((a, i) => { const r = kisiYap('reis', { ad: a.reis[0], soy: a.ad, cins: a.reis[1], yas: a.reis[2], yet: 80, ek: { ail: i, kin: a.kin * 100, dur: a.soz * 100 } }), v = kisiYap('varis', { ad: a.var[0], soy: a.ad, cins: a.var[1], yas: a.var[2], yet: 62 + rnd() * 22, ek: { ail: i } }); h.k.push(r, v); return { id: i, sv: a.sv * Math.pow(1.012, s.ay / 12) * rr(.9, 1.1), borc: a.borc, ilis: 0, nuf: a.nuf, reis: r.id, var: v.id, plan: null, itt: 0, haf: [], g: [], batik: 0, sir: 0 }; });
    h.zen = V.zen.map((ad, i) => ({ ad, sv: V.zenSv[i] * rr(.85, 1.15) }));
    if (eski) { h.yeniSurum = 1; if (h.ben.dog < s.ay - 32 * 12) { const e = kisiYap('es', { cins: 'K', soy, yas: Math.max(24, yas(h.ben) - 3), ek: { mutlu: 66, meslek: 'Mimar', guven: 70 } }); h.k.push(e); const n = Math.min(3, Math.floor((yas(h.ben) - 29) / 5)); for (let i = 0; i < n; i++) { const c = cocukYap(e.id, Math.max(6, Math.round((yas(h.ben) - 30 - i * 3.5) * 12))); c.tec = Math.max(0, (yas(c) - 22) * 2.4); c.okul = 1; c.uni = yas(c) >= 18 ? 1 : 0; c.isbas = yas(c) >= 22 ? 1 : 0; c.egt = c.uni ? 2 : 0; } } }
    anaBaba(); masaTazele(1); adayTazele(1);
    return s;
  }
  function anaBaba() { const h = H(), b = h.ben; if (yas(b) < 45) { h.k.push(kisiYap('baba', { cins: 'E', soy: h.soy, yas: yas(b) + ri(25, 31), ek: { guven: 70, saglik: 78 } }), kisiYap('anne', { cins: 'K', soy: h.soy, yas: yas(b) + ri(22, 27), ek: { guven: 80, saglik: 84 } })); } }
  // yeni oyunda isim, cinsiyet ve köken
  function kimlik(ad, cins, koken) {
    const s = S(), h = H(), p = String(ad || '').trim().split(/\s+/).filter(Boolean); if (p.length > 1) h.soy = p[p.length - 1]; const on = p.length > 1 ? p.slice(0, -1).join(' ') : p[0] || (cins === 'K' ? 'Zeynep' : 'Kerem'); h.ben.ad = on; h.ben.cins = cins === 'K' ? 'K' : 'E'; h.ben.koken = V.koken[koken] ? koken : 'esnaf'; s.ad = on + ' ' + h.soy;
    for (const k of h.k) if (['anne', 'baba'].includes(k.rol)) k.ad = k.ad.split(' ')[0] + ' ' + h.soy;
    if (koken === 'esnaf') h.ben.ust += 14; if (koken === 'memur') s.not += 180; if (koken === 'koy') h.ben.saglik = 100;
    if (koken === 'dusmus') { h.siy.nuf += 9; s.itibar += 8; const a = h.ail[2]; a.ilis = -28; a.haf.unshift({ ay: 0, ne: 'babanla yarım kalmış bir hesabı var' }); }
    ani(`${on} ${h.soy}, 25 yaşında ${tl(s.nakit)} ile yola çıktı.`, 'bas');
  }

  // ---------- dönemler ----------
  const reelSv = () => C.servet() / cpi();
  // 0 esnaf, 1 patron, 2 holding
  const donem = () => H().hol ? 2 : reelSv() >= 25e6 || H().sir.length || C.seviye() >= 2 ? 1 : 0;
  const DONEM = ['Esnaf dönemi', 'Patron dönemi', 'Holding dönemi'];

  // ---------- sektörler ----------
  function sektorAdim() {
    const m = M(), D0 = { dez: -.02, canli: .1, balon: .16, durgun: -.2, sok: -.14 }[m.donem], fx = Math.log(m.usd / 51.7 / m.cpi);
    for (const k in V.sek) {
      const T = V.sek[k], t = H().tal[k]; if (t.sv > 0) t.sv--; if (t.pat) { t.h = (t.h || 0) * .97; if (--t.pat <= 0) t.h = 0; }
      const hd = 1 + D0 * T.beta + clamp(fx, -.4, .4) * T.fx * .6 + (m.guven - 48) * .0012 * T.beta + (t.h || 0);
      t.v = clamp(t.v + (hd - t.v) * .11 + gauss() * .012 * T.oyn, .45, 1.75);
    }
    if (ch(.022)) { const k = pick(Object.keys(V.sek)), iyi = ch(.5), t = H().tal[k]; t.h = (iyi ? 1 : -1) * rr(.12, .3) * Math.min(1.5, V.sek[k].oyn + .3); t.pat = ri(10, 26); haber('piyasa', iyi ? `${V.sek[k].ad} sektöründe talep patladı. Şirketler siparişlere yetişemiyor.` : `${V.sek[k].ad} sektörü zorda. Kâr eden şirket azaldı.`, null, { n: pick(iyi ? ['Yeni bir ihracat kapısı açıldı.', 'Büyük bir oyuncu piyasadan çekildi.', 'Tüketici alışkanlığı değişti.'] : ['Ucuz ithal ürünler piyasaya girdi.', 'Yeni düzenleme maliyetleri artırdı.', 'Sektörde çok fazla yatırım yapıldı.']), e: H().sir.some(c => c.sek === k) ? `Bu sektörde ${H().sir.filter(c => c.sek === k).length} şirketin var.` : '' }); }
  }

  // ---------- şirketler ----------
  const sb = i => H().sir.find(c => c.id === i) || null, SEK = c => V.sek[c.sek];
  const enerji = () => { const b = H().ben, y = yas(b); return clamp((b.saglik / 100) * (1 - b.stres / 170) * (y < 60 ? 1 : y < 75 ? .9 : .75), .25, 1); };
  const kurulK = k => H().hol && H().hol.kurul[k] ? kb(H().hol.kurul[k]) : null, kurulY = k => { const q = kurulK(k); return q ? yetenek(q) * (q.koz ? .5 : 1) : 0; };
  // karmaşıklık ve yönetim gücü: gücü aşan iş verim kaybettirir
  function yonetim() {
    const h = H(), n = h.sir.length + .5 * new Set(h.sir.map(c => c.sek)).size + h.dev.filter(d => d.as < 2).length * 1.3 + h.dev.filter(d => d.as >= 2).length * .5;
    const g = 1.6 + h.ben.ust / 45 * enerji() + (h.hol ? 1.6 : 0) + kurulY('genel') / 13 + ['finans', 'hukuk', 'iletisim', 'istihbarat'].reduce((t, k) => t + (kurulY(k) ? .6 : 0), 0) + (h.luks.includes('ucak') ? 1 : 0) + h.sir.filter(c => c.ceo && c.ceo !== 'ben').length * .72;
    return { n, g, ceza: h.hapis ? .22 : clamp((n - g) * .05, 0, .42) };
  }
  function ceoY(c) { const k = c.ceo ? kb(c.ceo) : null; if (k) return yetenek(k); const n = H().sir.filter(x => !x.ceo).length; return clamp(yetenek(H().ben) * enerji() - (n - 1) * 9, 8, 95); }
  function verim(c, norm) { const y = ceoY(c), v = (.35 + y / 100 * .95) * (.8 + .4 * c.kal / 100) * (.86 + .28 * c.moral / 100) * (1 - (norm ? 0 : yonetim().ceza)) * (c.savas > 0 && !norm ? .78 : 1) * (c.kay ? .7 : 1); return c.gen > 0 ? v * (.25 + .75 * (1 - c.gen / 18)) : v; }
  // küçük şirket daha hızlı kazanır, büyüdükçe hantallaşır
  const olcek = c => clamp(Math.pow(c.K / 1.1e8, -.07), .6, 1.18), roic = c => SEK(c).r * H().tal[c.sek].v * verim(c) * olcek(c) * .78 - .02;
  function sirDeger(c, brut) { const m = M(), T = SEK(c), cap = .088 + T.oyn * .018 + Math.max(0, m.pol - m.enf) / 100 * .22 + (m.guven < 30 ? .008 : 0), n = T.r * (.6 + .4 * H().tal[c.sek].v) * verim(c, 1) * olcek(c) * .78 - .02, b = c.K * cpi() * clamp(n / cap, .3, 3); return brut ? b : b - c.borc + c.nk; }
  const pay = c => 1 - (c.halka || 0) / 100 - (c.ortP || 0) / 100;
  const ciro = c => c.K * cpi() * SEK(c).dv * H().tal[c.sek].v * (.6 + .4 * c.kal / 100) / 12;
  const sirFaiz = () => Math.max(6, M().pol + 5.5 + (1500 - S().not) / 300 - kurulY('finans') / 26 + (H().siy.dosya > 45 ? 3 : 0));
  const reelFaiz = () => clamp(sirFaiz() - M().enf, 3, 26); // şirket borcu enflasyona endekslidir: anapara enflasyonla büyür, nakit olarak reel faiz ödenir
  const borcTavan = c => Math.max(0, sirDeger(c, 1) * (kurulK('finans') ? .62 : .55) * (M().donem === 'durgun' || M().donem === 'sok' ? .7 : 1) * (S().not < 900 ? .4 : 1));
  const krediRed = () => H().don > 0 ? 'Malların dondurulduğu için bankalar kapıyı kapattı.' : S().not < 650 ? 'Kredi notun çok düşük, bankalar görüşmek bile istemiyor.' : H().siy.dosya > 78 ? 'Hakkındaki soruşturma yüzünden bankalar bekliyor.' : '';
  const sirAd = sek => { const T = V.sek[sek], var0 = H().sir.concat(H().masa || []).map(c => c.ad); for (let i = 0; i < 12; i++) { const a = pick(T.on) + ' ' + T.son; if (!var0.includes(a)) return a; } return `${pick(V.soy)} ${T.son}`; };
  const sirYap = (sek, K, o = {}) => ({ id: id(), ad: o.ad || sirAd(sek), sek, K, borc: 0, nk: K * .03 * cpi(), kal: 55, moral: 62, st: 'denge', ceo: null, kz: [], kur: S().ay, savas: 0, kr: 0, halka: 0, ...o });
  const sirHak = () => H().hol ? 99 : reelSv() >= 20e6 || H().sir.length ? 2 : 0;
  function sirEngel() { const h = H(); if (h.don > 0) return 'Malların dondurulmuş. Önce davayı kapatmalısın.'; if (h.sir.length >= sirHak()) return sirHak() ? 'Holding kurmadan en fazla iki şirket yönetebilirsin.' : `Şirket kurmak için 2027 parasıyla 20 mn TL servet gerekiyor.`; return ''; }
  function sirKur(sek, K, ad) { const T = V.sek[sek], b = K * 1.08 * cpi(); if (sirEngel() || K < T.min || S().nakit < b) return false; kasa('Şirket yatırımı', -b); const c = sirYap(sek, K, { gen: 18, kal: 46, moral: 74, mal: K * 1.08 }); if (ad) c.ad = ad; H().sir.push(c); H().ist.sir++; ani(`${c.ad} kuruldu.`, 'sir'); haber('piyasa', `${S().ad}, ${T.ad.toLocaleLowerCase('tr')} işine girdi: ${c.ad} kuruldu.`); return c; }
  // satılık şirketler: gizli sorun olabilir
  const GIZ = { borc: ['Gizli borç', 'Defterde görünmeyen kefaletler var.', .2], dava: ['Eski dava', 'Kaybedilmek üzere olan bir tazminat davası var.', .11], sahte: ['Şişirilmiş ciro', 'Satışların bir bölümü kâğıt üstünde.', .3], makine: ['Bitik makineler', 'Bütün hatların yenilenmesi gerekiyor.', .15], vergi: ['Vergi cezası', 'Eski yıllardan incelenen beyannameler var.', .12] };
  function masaTazele(ilk) {
    const h = H(), w = Math.max(32e6, reelSv()); h.masa = (h.masa || []).filter(c => !ch(ilk ? 1 : .22) && S().ay - c.gel < 9); let g = 0;
    while (h.masa.length < 7 && g++ < 20) { const sek = pick(Object.keys(V.sek)), T = V.sek[sek], K = Math.max(T.min * rr(.9, 1.5), w * Math.exp(rr(-3.2, -.25))); const c = sirYap(sek, K, { kal: clamp(56 + gauss() * 16, 18, 95), moral: clamp(58 + gauss() * 15, 15, 92), gel: S().ay }); c.borc = K * cpi() * rr(0, .4); c.giz = ch(.36) ? pick(Object.keys(GIZ)) : ''; c.oldY = ri(38, 78); const v = degerDisi(c); c.f = v * rr(.82, 1.3) * (M().donem === 'durgun' || M().donem === 'sok' ? .82 : M().donem === 'balon' ? 1.2 : 1); if (c.f > 0) h.masa.push(c); }
  }
  // satıcının yönetimiyle ölçülen değer
  function degerDisi(c) { const T = SEK(c), y = c.oldY || 58, vr = (.35 + y / 100 * .95) * (.8 + .4 * c.kal / 100) * (.86 + .28 * c.moral / 100), cap = .088 + T.oyn * .018 + Math.max(0, M().pol - M().enf) / 100 * .22; return Math.max(c.K * cpi() * .12, c.K * cpi() * clamp((T.r * (.6 + .4 * H().tal[c.sek].v) * vr * olcek(c) * .78 - .02) / cap, .3, 3) - c.borc); }
  const incele = i => { const c = H().masa.find(x => x.id === i), u = Math.max(250000 * cpi(), c.f * .004); if (!c || c.inc || S().nakit < u) return false; kasa('Şirket incelemesi', -u); c.inc = 1; c.gb = ch(.55 + kurulY('hukuk') / 220 + kurulY('finans') / 260) ? c.giz : c.giz ? '?' : ''; return true; };
  function sirAl(i, kr) { // kr: bedelin şirkete yüklenen kredi payı
    const h = H(), c = h.masa.find(x => x.id === i); if (!c || sirEngel()) return { hata: sirEngel() || 'İlan kalktı.' }; if (kr > 0 && krediRed()) return { hata: krediRed() }; const kd = Math.min(c.f * clamp(kr, 0, .5), Math.max(0, borcTavan({ ...c, ceo: null }) - c.borc)), n = c.f - kd; if (S().nakit < n * 1.01) return { hata: 'Nakit yetmiyor.' };
    if (!c.tek && c.f / cpi() > 40e6 && ch(.24)) { const a = pick(h.ail.filter(a => !a.batik)); if (a) { c.tek = 1; c.rak = a.id; c.f *= rr(1.05, 1.16); return { rakip: 1, a, f: c.f }; } }
    kasa('Şirket yatırımı', -n * 1.01); h.masa = h.masa.filter(x => x !== c); c.borc += kd; c.mal = c.f / cpi(); c.kur = S().ay; c.moral -= 8; if (c.giz && !c.gb) c.pat = S().ay + ri(3, 14); else if (c.giz && c.gb && c.gb !== '?') c.pat = S().ay + ri(2, 8); ['f', 'gel', 'inc', 'gb', 'tek', 'oldY', 'rak'].forEach(k => delete c[k]); h.sir.push(c); h.ist.sir++; ani(`${c.ad} satın alındı.`, 'sir'); haber('piyasa', `${S().ad}, ${c.ad} şirketini satın aldı.`, null, { n: 'Şirketin eski sahipleri nakde sıkışmıştı.' }); return { ok: 1, c };
  }
  function sirSat(i, o = 1, kime) { const h = H(), c = sb(i); if (!c || c.kay || h.don > 0) return false; const f = Math.max(0, sirDeger(c)) * (1 - (c.ortP || 0) / 100 - (c.halka || 0) / 100) * o; h.sir = h.sir.filter(x => x !== c); gorevBosalt('sir', i); const vr = Math.max(0, f - (c.mal || c.K) * cpi()) * .22; kasa('Şirket satışı', f - vr); ani(`${c.ad} ${kime ? kime + ' tarafından alındı' : 'satıldı'}.`, 'sat'); return { f, vr }; }
  const sirKoy = (i, t) => { const c = sb(i); t = Math.min(t, S().nakit); if (!c || t <= 0) return false; kasa('Şirket yatırımı', -t); const o = c.borc > 0 && c.kr ? Math.min(c.borc, t * .5) : 0; c.borc -= o; c.K += (t - o) * .92 / cpi(); c.mal = (c.mal || c.K) + t / cpi(); c.kal = clamp(c.kal + (t / cpi()) / c.K * 60, 5, 100); return true; };
  function sirBorc(i, t) { const c = sb(i); if (!c) return false; if (t > 0) { if (krediRed()) return false; t = Math.min(t, Math.max(0, borcTavan(c) - c.borc)); if (t < 1e5) return false; c.borc += t; c.K += t * .95 / cpi(); c.kal = clamp(c.kal + t / cpi() / c.K * 45, 5, 100); } else { t = Math.min(-t, c.borc, S().nakit); if (t <= 0) return false; kasa('Şirket yatırımı', -t); c.borc -= t; } return true; }
  const strateji = (i, k) => { const c = sb(i); if (c) c.st = k; };
  const STR = { buyu: ['Büyü', 'Kârın hepsi yatırıma gider. Sana para gelmez.'], denge: ['Dengeli', 'Kârın yarısı sana, yarısı büyümeye.'], nakit: ['Nakit sağ', 'Kârın çoğu sana gelir ama şirket yaşlanır.'] };
  function halkaArz(i, o) { const c = sb(i); if (!c || !H().hol || c.halka || c.gen > 0 || c.K < 120e6 || M().guven < 38 || H().don) return false; const f = Math.max(0, sirDeger(c)) * o / 100 * (.86 + M().guven / 420); c.halka = o; const giren = f * .95; c.nk += giren * .3; kasa('Halka arz', giren * .7); c.hisse = 100; ani(`${c.ad} halka açıldı.`, 'sir'); haber('piyasa', `${c.ad} borsada. Hisselerin %${o} kadarı halka satıldı.`, null, { n: 'Yatırımcı ilgisi yüksekti.', e: 'Artık her yıl kâr beklenecek. Rakipler hisse toplayabilir.' }); return f; }
  function birles(a, b) { const x = sb(a), y = sb(b); if (!x || !y || x.sek !== y.sek || x === y || x.halka || y.halka) return false; const K = x.K + y.K; x.kal = (x.kal * x.K + y.kal * y.K) / K; x.moral = clamp((x.moral * x.K + y.moral * y.K) / K - 12, 5, 95); x.K = K * 1.02; x.borc += y.borc; x.nk += y.nk; x.mal = (x.mal || 0) + (y.mal || 0); x.bir = 12; gorevBosalt('sir', b); H().sir = H().sir.filter(c => c !== y); haber('piyasa', `${x.ad} ve ${y.ad} tek çatı altında birleşti.`, null, { e: 'İlk yıl uyum sorunu yaşanır, sonra masraflar düşer.' }); return true; }

  const sirMaas = c => clamp(Math.pow(c.K / 1.2e8, c.K < 1.2e8 ? .9 : .45), .05, 3.6), kurMaas = () => clamp(Math.pow(reelSv() / 2.6e9, .72), .08, 2.6);
  function sirketAdim() {
    const h = H(); h.tem = 0;
    for (const c of [...h.sir]) {
      if (c.gen > 0) c.gen--; if (c.savas > 0) c.savas--; if (c.bir > 0 && --c.bir === 0) c.K *= 1.06;
      const T = SEK(c), k = kb(c.ceo), y = ceoY(c), rk = c.K * roic(c) / 12 * (1 + gauss() * .22 * T.oyn), mg = k && k.id !== 'ben' ? maas(k, sirMaas(c)) : 0, kar = rk * cpi() - mg * cpi(), fz = c.borc * aylik(reelFaiz()), net = kar - fz; c.borc *= 1 + W_enf(); c.mg = mg; c.net = net; c.kz.push(+(net / cpi()).toFixed(0)); if (c.kz.length > 24) c.kz.shift(); c.nk += net;
      // kasa politikası
      const taban = c.K * cpi() * .02, fazla = Math.max(0, c.nk - taban), tp = { buyu: 0, denge: .5, nakit: .92 }[c.st], dag = c.kay ? 0 : Math.min(fazla, Math.max(0, net) * 1.6 + fazla * .1) * tp, yt = Math.min(fazla - dag, fazla * (c.st === 'buyu' ? .9 : c.st === 'denge' ? .55 : .05));
      if (dag > 0) { c.nk -= dag; const b = dag * pay(c) * .9; kasa('Temettü', b); h.tem += b; }
      if (yt > 0) { c.nk -= yt; const g = yt / cpi() / c.K; c.K += yt * .93 / cpi(); c.kal += Math.min(1.2, g * 45); if (g > .018) c.moral -= .25; }
      c.K *= 1 - .0009; c.kal = clamp(c.kal + (y - 52) * .011 - (c.st === 'nakit' ? .5 : .2), 5, 100); c.moral = clamp(c.moral + (58 + (y - 55) * .22 - c.moral) * .03 + gauss() * .5 - (net < 0 ? .5 : 0) - yonetim().ceza * 1.2, 4, 98);
      if (k && k.id !== 'ben') { if (k.zeka != null) k.tec = Math.min(98, k.tec + .2 + k.sor * .0022); else if (ch(.01)) k.yet = Math.min(97, k.yet + 1); } else H().ben.ust = Math.min(100, H().ben.ust + .05);
      // borç duvarı
      if (c.nk < 0) { const t = borcTavan(c) - c.borc, x = -c.nk + taban * .3; if (t > x && !krediRed()) { c.borc += x; c.nk += x; c.kr = Math.max(0, c.kr - .2); } else { c.kr = (c.kr || 0) + 1; c.moral -= 2; if (c.kr === 2) bildir('kotu', `${c.ad} ödeme zorluğunda. Bankalar yeni kredi vermiyor.`); if (c.kr >= 3 && !c.bek) { c.bek = 1; ST && ST.at('sirBat', { c: c.id }); } } } else c.kr = Math.max(0, (c.kr || 0) - .5);
      if (c.halka) c.hisse = Math.max(1, (c.hisse || 100) * (1 + W_enf() + (net > 0 ? .004 : -.012) + gauss() * .05));
      if (c.pat && S().ay >= c.pat) { const g = GIZ[c.giz]; delete c.pat; if (g) { const z = c.K * cpi() * g[2] * rr(.7, 1.2); if (c.giz === 'makine') c.kal = Math.max(8, c.kal - 22); if (c.giz === 'sahte') c.K *= .78; else c.nk -= z; bildir('kotu', `${c.ad}: satın alırken gözden kaçan sorun çıktı. ${g[0]}: ${g[1]}`); haber('piyasa', `${c.ad} için kötü sürpriz: ${g[1]}`, null, { n: 'Satıcı bunu görüşmelerde söylememişti.', e: `Şirkete maliyeti yaklaşık ${tl(z)}.` }); } c.giz = ''; }
    }
    if (h.hol) for (const k in h.hol.kurul) { const q = kb(h.hol.kurul[k]); if (!q) { h.hol.kurul[k] = null; continue; } if (q.id !== 'ben') { const m = maas(q, kurMaas()) * cpi(); kasa('Holding gideri', -m); if (q.zeka != null) q.tec = Math.min(98, q.tec + .22); } }
    if (h.hol) kasa('Holding gideri', -(350000 + h.sir.length * 60000) * clamp(reelSv() / 9e8, .06, 2.5) * cpi());
  }
  const W_enf = () => M().ayEnf || .01;
  function sirBatir(i, kurtarma) { // iflas: holding varsa kişisel servete dokunmaz
    const h = H(), c = sb(i); if (!c) return; h.sir = h.sir.filter(x => x !== c); gorevBosalt('sir', i); h.ist.batan++; const acik = Math.max(0, c.borc - sirDeger(c, 1) * .55); S().itibar = clamp(S().itibar - 14, 0, 100); S().not = Math.max(300, S().not - (h.hol ? 170 : 90)); h.ben.stres = clamp(h.ben.stres + 16, 0, 100);
    if (!h.hol && acik > 0) { S().kredi.push({ id: id(), ana: acik, kalan: acik, oran: sirFaiz(), vade: 60, ilk: 60, ad: `Kefalet borcu (${c.ad})` }); bildir('kotu', `${c.ad} battı. Kefil olduğun ${tl(acik)} artık senin borcun.`); } else bildir('kotu', `${c.ad} iflas etti.`);
    ani(`${c.ad} iflas etti.`, 'bat'); haber('piyasa', `${c.ad} iflasını açıkladı. ${Math.round(c.K / 180000).toLocaleString('tr')} kişi işsiz kaldı.`, null, { n: 'Borç kârdan hızlı büyüdü.', e: h.hol ? 'Holding yapısı kişisel mallarını korudu ama bankaların güveni sarsıldı.' : 'Holding olmadığı için borcun kalanı sana geçti.' }); void kurtarma; for (const k of cocuklar()) if (yas(k) > 16) hatir(k, 'şirketin batışını yaşadı', -3); tetik('batis', { c: c.ad });
  }

  // ---------- görevler ----------
  function gorevBosalt(t, i) { for (const k of H().k) if (k.gor && k.gor.t === t && k.gor.i === i) k.gor = null; if (t === 'kurul' && H().hol) H().hol.kurul[i] = null; }
  function gorevAl(k) { if (!k.gor) return; const { t, i } = k.gor; if (t === 'sir') { const c = sb(i); if (c && c.ceo === k.id) c.ceo = null; } if (t === 'kurul' && H().hol && H().hol.kurul[i] === k.id) H().hol.kurul[i] = null; if (t === 'dev') { const d = db(i); if (d) d.yon = null; } if (t === 'mud') delete H().mud[i]; k.gor = null; }
  function ata(kid, t, i) { // aday havuzundan veya aileden
    const h = H(); let k = kb(kid) || h.aday.find(a => a.id === kid); if (!k) return false; if (t === 'kurul' && !h.hol) return false;
    if (h.aday.includes(k)) { h.aday = h.aday.filter(a => a !== k); h.k.push(k); k.rol = 'yonetici'; k.bas = S().ay; hatir(k, 'işe aldın', 8); } gorevAl(k);
    const once = t === 'sir' ? sb(i) && sb(i).ceo : t === 'kurul' ? h.hol.kurul[i] : t === 'mud' ? h.mud && h.mud[i] : t === 'dev' ? db(i) && db(i).yon : null; if (once && once !== 'ben' && once !== k.id) { const o = kb(once); if (o) { o.gor = null; hatir(o, 'görevden aldın', o.zeka != null ? -16 : -28); if (o.zeka == null) ayrildi(o); } }
    if (t === 'sir') sb(i).ceo = k.id; if (t === 'kurul') h.hol.kurul[i] = k.id; if (t === 'mud') { h.mud = h.mud || {}; h.mud[i] = k.id; } if (t === 'dev') db(i).yon = k.id; k.gor = { t, i };
    if (k.zeka != null) { hatir(k, t === 'kurul' ? 'yönetim kuruluna aldın' : 'şirketin başına getirdin', 12); for (const o of cocuklar()) if (o !== k && yas(o) >= 22 && !o.gor && o.hirs > 45) hatir(o, `${k.ad.split(' ')[0]} göreve getirilirken seni atladı`, -9); } return true;
  }
  const ayrildi = k => { k.rol = 'eski'; k.gor = null; if (k.guven < 32 && k.kin > 50) zincir(ri(28, 110), 'kinDonus', { k: k.id }); };
  const kov = kid => { const k = kb(kid); if (!k) return false; gorevAl(k); if (k.zeka != null) { hatir(k, 'görevden aldın', -18); return true; } hatir(k, 'işten çıkardın', -30); kasa('Holding gideri', -maas(k) * 4 * cpi()); ayrildi(k); return true; };
  function adayTazele(ilk) { const h = H(); h.aday = ilk ? [] : h.aday.filter(() => !ch(.4)); while (h.aday.length < 6) { const y = clamp(54 + gauss() * 15 + Math.min(16, Math.log10(Math.max(1, reelSv() / 60e6)) * 9) + S().itibar * .08, 24, 97), k = kisiYap('aday', { yas: ri(29, 60), yet: y }); k.gorD = Math.round(clamp(k.dur + gauss() * (kurulY('istihbarat') ? 7 : 17), 3, 99)); h.aday.push(k); } }

  // ---------- holding ----------
  const HOL = { bedel: 3e6, sv: 70e6 };
  function holEngel() { const h = H(); if (h.hol) return 'Holdingin var.'; if (reelSv() < HOL.sv) return `2027 parasıyla ${C.f0(HOL.sv)} TL servet gerekiyor.`; if (h.sir.length < 1) return 'Önce en az bir şirketin olmalı.'; if (S().nakit < HOL.bedel * cpi()) return 'Kuruluş masrafı için nakit yetmiyor.'; return ''; }
  function holKur(ad) { if (holEngel()) return false; kasa('Holding gideri', -HOL.bedel * cpi()); H().hol = { ad: ad || `${H().soy} Holding`, kur: S().ay, kurul: { genel: null, finans: null, hukuk: null, iletisim: null, istihbarat: null } }; ani(`${H().hol.ad} kuruldu.`, 'hol'); haber('olay', `${H().hol.ad} kuruldu. İş dünyasında yeni bir isim konuşuluyor.`, null, { n: `${S().ad} şirketlerini tek çatı altında topladı.`, e: 'Artık dilediğin kadar şirketin olabilir ve borçları kişisel malına dokunmaz. Büyük aileler seni fark etti.' }); S().itibar = Math.min(100, S().itibar + 6); return true; }

  // ---------- dev projeler ----------
  const db = i => H().dev.find(d => d.id === i) || null, DV = d => V.dev[d.k];
  const sahilSehir = c => D.sehirIlce[c].some(i => i.semt.some(s => s[2]));
  const izinAy = k => { const h = H(), fark = V.dev[k].izin - nufuz(); return Math.round(clamp(4 + V.dev[k].mal / 1e9 * 1.4 + Math.max(0, fark) * .45, 3, 26)); };
  const nufuz = () => clamp(H().siy.nuf, 0, 100);
  function devEngel(k, c, oz, ort) { const T = V.dev[k], h = H(); if (h.don > 0) return 'Malların dondurulmuş.'; if (!h.hol && T.mal > 400e6) return 'Bu büyüklükte iş için holding gerekiyor.'; if (reelSv() < T.mal * .16) return `Bu proje için 2027 parasıyla en az ${C.f0(T.mal * .16)} TL servet aranıyor.`; if (T.sahil && !sahilSehir(c)) return 'Bu proje yalnız sahil şehirlerinde yapılır.'; if (nufuz() < T.izin * .45) return `Belediye ve bakanlıkta seni tanıyan yok. En az ${Math.ceil(T.izin * .45)} nüfuz gerekiyor.`; if (oz < 1 && krediRed()) return krediRed(); if (S().nakit < T.mal * cpi() * oz * (ort ? .5 : 1) * .12) return 'Başlangıç için nakit yetmiyor.'; if (h.dev.filter(d => d.as < 2).length >= (h.hol ? 2 + (kurulK('genel') ? 1 : 0) : 1)) return 'Aynı anda yürütebileceğin proje sayısı doldu.'; return ''; }
  function devBas(k, c, oz, ad, ort) { if (devEngel(k, c, oz, ort)) return false; const T = V.dev[k], d = { id: id(), k, c, ad: ad || `${H().soy} ${T.ad}`, oz, pay: ort != null && ort !== '' ? .5 : 1, ort: ort != null && ort !== '' ? +ort : null, borc: 0, harc: 0, as: 0, kal: izinAy(k), top: 0, sure: T.sure, dol: 0, kalite: 55, dur: 0, yon: null, bas: S().ay, asim: 1, t: ri(1, 9999) }; d.top = d.kal; const u = T.mal * .02 * cpi() * d.pay; kasa('Dev proje', -u); d.harc = T.mal * .02; H().dev.push(d); if (d.ort != null) { const a = H().ail[d.ort]; a.ilis = clamp(a.ilis + 12, -100, 100); a.haf.unshift({ ay: S().ay, ne: `${d.ad} için ortak oldunuz` }); } haber('proje', `${S().ad}, ${D.sehir[c].ad} için dev bir plan açıkladı: ${d.ad}.`, null, { n: `Yatırım bedeli 2027 parasıyla ${C.f0(T.mal)} TL.`, e: 'Önce izinler alınacak, sonra inşaat başlayacak.' }); ani(`${d.ad} projesi başladı.`, 'dev'); return d; }
  const devFaiz = () => Math.max(2.5, reelFaiz() * .72);
  // bitmiş tesisin yıllık net geliri (2027 parası, borç hariç)
  function devGelir(d) { const T = DV(d); if (T.sat || d.as < 2) return 0; const tal = H().tal[T.sek].v, sin = H().sir.some(c => c.sek === T.sek) ? 1.08 : 1, yo = d.yon ? .88 + yetenek(kb(d.yon)) * .0024 : .9, fx = T.sek === 'turizm' ? 1 + clamp(Math.log(M().usd / 51.7 / cpi()), -.3, .4) * .5 : 1; return T.mal * T.get * d.dol / .85 * (.5 + .5 * tal) * sin * yo * fx * (.82 + d.kalite * .0033) - T.mal * .012; }
  function devDeger(d) { const T = DV(d); if (d.as < 2) return (d.harc * .88) * cpi() * d.pay - d.borc * d.pay; if (T.sat) return (d.stok || 0) * cpi() * .8 * d.pay - d.borc * d.pay; const cap = .097 + T.oyn * .008 + Math.max(0, M().pol - M().enf) / 100 * .18; return (Math.max(T.mal * .28, devGelir(d) / cap) * cpi() - d.borc) * d.pay; }
  const devSat = i => { const h = H(), d = db(i); if (!d || d.as < 2 || h.don) return false; const f = devDeger(d) * .94; if (f <= 0) return false; kasa('Dev proje satışı', f * .92); h.dev = h.dev.filter(x => x !== d); gorevBosalt('dev', i); ani(`${d.ad} satıldı.`, 'sat'); return f; };
  function devAdim() {
    const h = H();
    for (const d of [...h.dev]) {
      const T = DV(d), y = d.yon ? yetenek(kb(d.yon)) : 40;
      if (d.as === 0) { if (h.don) continue; d.kal -= 1 + Math.max(0, nufuz() - T.izin) * .012; if (d.kal <= 0) { if (ch(clamp((T.izin - nufuz()) * .012 + (h.siy.ikt < -30 ? .25 : 0), 0, .6))) { d.red = (d.red || 0) + 1; d.kal = d.top = ri(5, 10); bildir('kotu', `${d.ad}: izin başvurusu reddedildi, dosya yeniden hazırlanıyor.`); haber('proje', `${d.ad} için izin çıkmadı.`, null, { n: h.siy.ikt < -30 ? 'Yönetimle aran kötü.' : 'Bürokraside yeterince sözün geçmiyor.', e: 'Süreç birkaç ay daha uzayacak.' }); if (d.red >= 3) ST && ST.at('devIzin', { d: d.id }); } else { d.as = 1; d.kal = d.top = Math.round(T.sure * (1.12 - y * .0022)); bildir('iyi', `${d.ad}: izinler tamam, temel atıldı.`); } } continue; }
      if (d.as === 1) {
        const ay = T.mal * .98 / d.top * d.asim * (M().insaat / cpi()) * cpi(), bn = ay * d.pay, kr = d.borcRed ? 0 : bn * (1 - d.oz), nk = bn - kr;
        d.borc *= 1 + W_enf(); const fz = d.borc * d.pay * aylik(devFaiz()); C.boz(nk + fz); if (S().nakit < nk + fz && S().nakit - nk - fz < -C.kmhLimit() * .5 || h.don > 0) { d.dur++; d.kalite = Math.max(15, d.kalite - .8); if (d.dur === 1 || d.dur % 3 === 0) bildir('kotu', `${d.ad}: para yetmediği için şantiye durdu (${d.dur}. ay).`); if (d.dur >= 4 && !d.bek) { d.bek = 1; ST && ST.at('devDur', { d: d.id }); } if (d.dur >= 10) { devKaybet(d, 'Yarım kalan şantiyeye banka el koydu.'); } continue; }
        d.dur = Math.max(0, d.dur - .5); d.bek = d.dur ? d.bek : 0; kasa('Dev proje', -nk - fz); d.borc += kr / d.pay; d.harc += ay / cpi(); d.kalite = clamp(d.kalite + (y - 50) * .025 + gauss() * .5, 10, 98); d.kal--;
        if (ch(.035 * (1.3 - y / 160))) { const a = rr(.05, .14); d.asim *= 1 + a; d.kal += ri(1, 3); bildir('uyari', `${d.ad}: ${pick(['zemin beklenenden zor çıktı', 'demir fiyatı fırladı', 'taşeron değişti', 'proje değişikliği istendi'])}. Maliyet %${Math.round(a * 100)} arttı.`); }
        if (d.kal <= 0) devAc(d); continue;
      }
      // hizmette
      d.borc *= 1 + W_enf(); const fz = d.borc * aylik(devFaiz());
      if (T.sat) { const al = Math.min(d.stok, T.mal * T.sat / 16 * clamp(.25 + M().liq * .55 + (M().guven - 45) * .006 + (H().tal.insaat.v - 1), .12, 1.7)); d.stok -= al; const g = al * cpi() * (.75 + d.kalite * .0045) * (.86 + .14 * H().tal.insaat.v); const od = Math.min(d.borc, g * .75); d.borc -= od; kasa('Dev proje geliri', (g - od - fz) * d.pay); if (d.stok < T.mal * .02) { kasa('Dev proje geliri', -d.borc * d.pay); h.dev = h.dev.filter(x => x !== d); bildir('iyi', `${d.ad}: bütün daireler satıldı.`); ani(`${d.ad} tamamen satıldı.`, 'dev'); } continue; }
      const rakip = h.ail.filter(a => !a.batik && V.aile[a.id].sek[T.sek]).length, hd = clamp(.9 - rakip * .025 - (H().dev.filter(x => x.k === d.k && x.c === d.c).length - 1) * .16 + (d.kalite - 55) * .003 + (H().tal[T.sek].v - 1) * .45 + (S().itibar - 50) * .001, .2, .98); d.dol += (hd - d.dol) * .09; if (d.as === 2 && S().ay - d.ac > 14) d.as = 3;
      const net = devGelir(d) / 12 * cpi() - fz; d.net = net; kasa('Dev proje geliri', net * d.pay * .82); d.borc = Math.max(0, d.borc * (1 - .006)); if (d.borc) kasa('Dev proje geliri', -d.borc * .006 * d.pay); d.kalite = Math.max(20, d.kalite - .05); if (d.pay < 1 && net < 0) h.ail[d.ort].ilis -= .4;
      if (T.un) { S().itibar = Math.min(100, S().itibar + .12); h.siy.nuf = Math.min(100, h.siy.nuf + .05); }
    }
  }
  function devAc(d) { const T = DV(d); d.as = 2; d.ac = S().ay; d.kal = 0; H().ist.dev++; if (T.sat) { d.stok = T.mal * T.sat; } else d.dol = .32; S().itibar = Math.min(100, S().itibar + 7); H().siy.nuf = Math.min(100, H().siy.nuf + 4); H().ben.stres = Math.max(0, H().ben.stres - 6); ani(`${d.ad} açıldı.`, 'dev'); haber('proje', `${d.ad} açıldı! ${D.sehir[d.c].ad} bunu konuşuyor.`, null, { n: `${Math.round((S().ay - d.bas) / 12 * 10) / 10} yıl süren çalışma bitti.`.replace('.', ','), e: `${T.kisi.toLocaleString('tr')} kişiye iş sağlıyor. İtibarın ve nüfuzun arttı.` }); ST && ST.at('devAcilis', { d: d.id }); const q = D.sehirIlce[d.c]; pick(q) && (S().ilce[pick(q).id].oy = .5); }
  function devKaybet(d, t) { const h = H(); h.dev = h.dev.filter(x => x !== d); gorevBosalt('dev', d.id); S().not = Math.max(300, S().not - 220); S().itibar = clamp(S().itibar - 16, 0, 100); h.ben.stres = clamp(h.ben.stres + 18, 0, 100); ani(`${d.ad} yarım kaldı ve kaybedildi.`, 'bat'); bildir('kotu', `${d.ad} elinden gitti. ${t}`); haber('proje', `${d.ad} yarım kaldı.`, null, { n: t, e: `Harcadığın yaklaşık ${tl(d.harc * d.oz * d.pay * cpi())} geri gelmeyecek.` }); if (d.ort != null) aileHat(d.ort, `${d.ad} projesini yarım bıraktın`, -30); tetik('batis', { c: d.ad }); }

  // ---------- rakip aileler ----------
  const AV = a => V.aile[a.id], ab = i => H().ail[i];
  const aileHat = (i, ne, dg) => { const a = ab(i); if (!a) return; a.haf.unshift({ ay: S().ay, ne }); if (a.haf.length > 6) a.haf.length = 6; const v = AV(a); a.ilis = clamp(a.ilis + dg * (dg < 0 ? .7 + v.kin * .6 : 1), -100, 100); const r = kb(a.reis); if (r) hatir(r, ne, dg * .5); };
  const reis = a => kb(a.reis);
  function aileAdim() {
    const h = H(), m = M(), kr = { dez: 0, canli: .0022, balon: .0045, durgun: -.0065, sok: -.0075 }[m.donem];
    for (const a of h.ail) {
      const v = AV(a); if (a.batik) { if (S().ay >= a.batik) { a.batik = 0; a.sv = v.sv * .06; a.borc = .3; haber('rakip', `${v.ad} ailesi küllerinden doğdu, yeni ortaklarla geri döndü.`); } continue; }
      let g = 0, t = 0; for (const k in v.sek) { g += v.sek[k] * (h.tal[k].v - 1); t += v.sek[k]; } const r = reis(a), y = r ? yetenek(r) : 60;
      const gr = .0004 + v.hiz * .0009 - Math.max(0, Math.log10(a.sv / 6e10)) * .0011 + (y - 65) * .00004 + g / t * .012 + kr * (.5 + a.borc) + gauss() * .006 - Math.max(0, a.borc - .5) * .004; a.sv *= 1 + gr; a.borc = clamp(a.borc + (kr < 0 ? .004 : -.0012) - (gr > .004 ? .002 : 0) + (v.hiz > 1.2 ? .0006 : 0), .05, .95);
      if (S().ay % 3 === 0) { a.g.push(Math.round(a.sv / 1e6)); if (a.g.length > 24) a.g.shift(); }
      a.ilis *= .9965; if (a.itt > 0) a.itt--;
      if (a.borc > .86 && ch(.03)) { a.batik = S().ay + ri(40, 80); a.plan = null; const o = a.sv; a.sv *= .12; haber('rakip', `${v.un} konkordato ilan etti! Türkiye'nin en büyük ailelerinden biri çöküyor.`, null, { n: 'Kısa vadeli borçlarla büyümüşlerdi, faiz yükselince çeviremediler.', e: 'Şirketleri ve arazileri ucuza satışa çıkacak.' }); ST && ST.at('aileBatti', { a: a.id, o }); for (let i = 0; i < 3; i++) masaDus(a); continue; }
      // reisin yaşlanması ve devir
      if (r && yas(r) > 74 && ch(.0035 * Math.exp((yas(r) - 74) / 6))) { const y0 = kb(a.var), eski = r.ad; r.rol = 'gecmis'; a.reis = a.var; if (y0) y0.rol = 'reis'; const n = kisiYap('varis', { soy: v.ad, yas: Math.max(18, yas(y0 || r) - ri(24, 32)), yet: 58 + rnd() * 26, ek: { ail: a.id } }); h.k.push(n); a.var = n.id; const deg = a.ilis; a.ilis = clamp(a.ilis * .45 + gauss() * 12, -80, 80); haber('rakip', `${eski} hayatını kaybetti. ${v.un} artık ${y0 ? y0.ad : 'yeni kuşak'} yönetiminde.`, null, { n: 'Aile meclisi toplandı ve kararı oy birliğiyle aldı.', e: Math.abs(deg) > 20 ? 'Eski dostluklar da eski kinler de biraz soğudu. Yeni bir sayfa açabilirsin.' : '' }); ST && ch(.6) && ST.at('reisOldu', { a: a.id, k: y0 ? y0.id : null }); }
      planAdim(a);
    }
    for (const z of h.zen) z.sv *= 1 + .0014 + kr * .7 + gauss() * .011;
    // aileler arası olaylar
    if (ch(.012)) { const L = h.ail.filter(a => !a.batik); if (L.length > 1) { const a = pick(L), b = pick(L.filter(x => x !== a)); if (ch(.5)) { b.sv *= .955; a.sv += b.sv * .02; haber('rakip', `${AV(a).ad} ailesi, ${AV(b).ad} grubunun büyük bir şirketini elinden aldı.`, null, { n: 'Aylardır hisse topluyorlardı.' }); } else { a.sv *= 1.012; b.sv *= 1.012; haber('rakip', `${AV(a).ad} ve ${AV(b).ad} aileleri dev bir ortaklık kurdu.`, null, { n: 'Düğün sofrasında başlayan sohbet anlaşmayla bitti.' }); } } }
  }
  function masaDus(a) { const ks = Object.keys(AV(a).sek), sek = pick(ks), K = clamp(a.sv * rr(.02, .12), V.sek[sek].min, Math.max(V.sek[sek].min * 1.5, reelSv() * 1.2)), c = sirYap(sek, K, { kal: rr(45, 75), moral: rr(25, 50), gel: S().ay, oldY: 55, giz: ch(.4) ? 'borc' : '' }); c.f = degerDisi(c) * rr(.55, .75); c.ne = `${AV(a).ad} ailesinden`; H().masa.unshift(c); }
  // rakip planı: hazırlık sessiz ilerler, istihbarat ve dostlar önceden haber verebilir
  const PLAN = { fiyat: 'fiyat savaşı', kapma: 'yönetici kapma', hisse: 'gizlice hisse toplama', karala: 'karalama kampanyası', izin: 'projeni engelleme', cocuk: 'ailene yaklaşma' };
  const guc = () => clamp(Math.log10(Math.max(1, reelSv() / 60e6)) / 2.6, 0, 1.25); // 0 küçük, 1 dev
  function planAdim(a) {
    const h = H(), v = AV(a); if (a.plan) { if (S().ay >= a.plan.ay) { const p = a.plan; a.plan = null; a.sonP = S().ay; if (a.ilis > 45) return; ST && ST.at('plan_' + p.t, { a: a.id, ...p.x }); } else if (!a.plan.duy && ch(.05 + kurulY('istihbarat') / 420 + (h.k.some(k => k.rol === 'dost' && k.guven > 75) ? .04 : 0))) { a.plan.duy = 1; bildir('uyari', `Duyum: ${v.ad} ailesi sana karşı bir şey hazırlıyor (${PLAN[a.plan.t]}).`); haber('rakip', `Kulis: ${v.ad} cephesinde hareketlilik var. Konu sensin.`, null, { n: 'Strateji ekibin ve eski dostların aynı şeyi söylüyor.', e: `Beklenen hamle: ${PLAN[a.plan.t]}.` }); } return; }
    if (reelSv() < 110e6 || a.itt > 0 || S().ay - (a.sonP || -99) < 14) return; const ort = h.sir.some(c => v.sek[c.sek]) ? 1 : .35, p = .0035 + v.sal * .016 * ort * (.35 + guc()) * (1 - a.ilis / 60); if (!ch(clamp(p, 0, .05))) return;
    const L = {}; const c = h.sir.filter(c => v.sek[c.sek] && !c.kay && c.K > 50e6); if (c.length) L.fiyat = 3; const cc = h.sir.filter(c => c.K > 50e6 && c.ceo && c.ceo !== 'ben' && kb(c.ceo) && kb(c.ceo).zeka == null); if (cc.length) L.kapma = 2.4; const hh = h.sir.filter(c => c.halka >= 25); if (hh.length) L.hisse = 3 + guc() * 3; if (v.sek.medya || a.nuf > 60) L.karala = 1.6; if (h.dev.some(d => d.as < 2) && a.nuf > 45) L.izin = 2; if (cocuklar().some(k => yas(k) > 21 && k.guven < 45)) L.cocuk = 1.5; if (!Object.keys(L).length) return;
    const t = weighted(L), x = {}; if (t === 'fiyat') x.c = pick(c).id; if (t === 'kapma') x.c = pick(cc).id; if (t === 'hisse') x.c = pick(hh).id; if (t === 'izin') x.d = pick(h.dev.filter(d => d.as < 2)).id; if (t === 'cocuk') x.k = pick(cocuklar().filter(k => yas(k) > 21 && k.guven < 45)).id; a.plan = { t, x, ay: S().ay + ri(3, 9) };
  }
  // zenginler listesi
  function liste() { const h = H(), L = h.ail.filter(a => !a.batik).map(a => ({ ad: AV(a).ad + ' ailesi', sv: a.sv, a: a.id })).concat(h.zen.map(z => ({ ad: z.ad, sv: z.sv }))); L.push({ ad: h.hol ? h.hol.ad : S().ad, sv: reelSv(), ben: 1 }); return L.sort((a, b) => b.sv - a.sv); }
  const sira = () => liste().findIndex(x => x.ben) + 1;

  // oyuncunun ailelere karşı hamleleri
  const HAM = { davet: ['Yemeğe davet et', 'Aranız ısınır.', 12], ittifak: ['İttifak öner', 'Birbirinize saldırmazsınız, haber paylaşırsınız.', 40], baris: ['Barış iste', 'Tazminat ödersin, öfke yatışır.', 10], kap: ['Yöneticilerini ayart', 'En iyi isimlerinden biri aday listene girer. Kızarlar.', 10], fiyat: ['Fiyat savaşı başlat', 'Aylarca zarar edersin. Kazanırsan bir şirketlerini satmak zorunda kalırlar.', 20], hisse: ['Gizlice hisse topla', 'Bir yıla yakın sürer. Başarırsan bir şirketlerini ele geçirirsin.', 24] };
  const hamHedef = a => H().sir.filter(c => AV(a).sek[c.sek] && !c.kay && c.K > 50e6 && !c.savas).sort((x, y) => y.K - x.K)[0] || null;
  const hamBedel = (k, i) => { const a = ab(i), c = cpi(); return k === 'davet' ? 4e5 * c * (1 + guc() * 5) : k === 'baris' ? Math.max(2e6 * c, C.servet() * .015) : k === 'kap' ? 3e6 * c * (1 + guc() * 5) : k === 'hisse' ? clamp(a.sv * .015, 60e6, 40e9) * c : 0; };
  function hamEngel(k, i) { const h = H(), a = ab(i), v = AV(a); if (a.batik) return 'Bu aile iflas masasında.'; if (donem() < 1) return 'Seni henüz tanımıyorlar. Önce Patron dönemine geç.'; const b = (a.hm || {})[k]; if (b != null && S().ay - b < HAM[k][2]) return `${HAM[k][2] - S().ay + b} ay sonra yeniden deneyebilirsin.`; if (k === 'davet' && reelSv() < a.sv * .0012) return 'Davetine cevap bile vermediler. Biraz daha büyümelisin.'; if (k === 'ittifak') { if (a.itt > 0) return `İttifakınız ${a.itt} ay daha sürüyor.`; if (a.ilis < 30) return 'Önce aranız iyi olmalı.'; } if (k === 'baris' && a.ilis > -20) return 'Aranızda düşmanlık yok.'; if (k === 'kap' && !h.sir.length) return 'Önce bir şirketin olmalı.'; if (k === 'fiyat' && !hamHedef(a)) return `Aynı işte en az 50 mn TL sermayeli bir şirketin olmalı (${Object.keys(v.sek).map(s => V.sek[s].ad).join(', ')}).`; if (k === 'hisse') { if (!h.hol) return 'Bunun için holding gerekiyor.'; if (reelSv() < clamp(a.sv * .04, 200e6, 90e9)) return 'Bu lokma sana henüz çok büyük.'; if (h.zin.some(z => z.k === 'hamleHisse')) return 'Zaten gizli bir alım yürütüyorsun.'; } if (h.don > 0 && k !== 'davet' && k !== 'baris') return 'Malların dondurulmuş.'; if (S().nakit + S().mevduat < hamBedel(k, i)) return 'Nakit yetmiyor.'; return ''; }
  function ham(k, i) {
    if (hamEngel(k, i)) return false; const a = ab(i), v = AV(a), b = hamBedel(k, i); if (b) { C.boz(b); kasa(k === 'hisse' ? 'Gizli hisse alımı' : 'Aileler arası ilişkiler', -b); } a.hm = a.hm || {}; a.hm[k] = S().ay;
    if (k === 'davet') { const iyi = ch(clamp(.72 + a.ilis / 200, .25, .95)); aileHat(i, iyi ? 'güzel bir akşam yemeği yediniz' : 'gergin bir akşam yemeği yediniz', iyi ? ri(7, 13) : -4); sonuc(iyi ? `${v.ad} ailesiyle uzun bir akşam yemeği yediniz. İş konuşulmadı ama buzlar eridi.` : `Yemekte eski bir konu açıldı. ${reis(a) ? reis(a).ad : v.ad} erken kalktı.`, iyi ? 'iyi' : 'uyari'); }
    if (k === 'ittifak') { if (ch(clamp(.3 + a.ilis / 130 + v.soz * .2, .1, .92))) { a.itt = 36; aileHat(i, 'ittifak kurdunuz', 12); ani(`${v.ad} ailesiyle ittifak kurdu.`, 'hol'); sonuc(`${v.ad} ailesiyle üç yıllık ittifak kuruldu. Birbirinizin işine saldırmayacaksınız.`, 'iyi'); if (ch((1 - v.soz) * .7)) zincir(ri(9, 30), 'ittifakIhanet', { a: i }); } else sonuc(`${v.ad} ailesi kibarca zaman istedi. "Bir gün, neden olmasın" dediler.`); }
    if (k === 'baris') { a.plan = null; aileHat(i, 'barış için ilk adımı attın', 28 * (1.2 - v.kin * .5)); if (a.ilis < 0 && ch(.6)) a.ilis += 12; sonuc(`${v.ad} ailesi teklifini kabul etti. Kinleri bitmedi ama kılıçlar kınına girdi.`, 'iyi'); }
    if (k === 'kap') { aileHat(i, 'yöneticilerini ayarttın', -18); const q = kisiYap('aday', { yas: ri(36, 56), yet: ri(76, 94) }); q.gorD = q.dur; q.zam = 1.35; q.nerden = v.ad; H().aday.unshift(q); sonuc(`${q.ad}, ${v.ad} grubundan ayrılmaya hazır. Yönetici adayların arasında seni bekliyor. Alışılandan yüksek maaş istiyor.`, 'iyi'); }
    if (k === 'fiyat') { const c = hamHedef(a), g = c.nk + c.K * cpi() * .3 - c.borc; c.savas = 10; aileHat(i, 'onlara fiyat savaşı açtın', -30); haber('rakip', `${c.ad}, ${v.ad} grubuna karşı fiyat savaşı başlattı.`, null, { e: 'Şirketin birkaç ay daha az kazanacak.' }); zincir(ri(6, 9), ch(clamp(.28 + g / (c.K * cpi()) * .45 + (a.borc > .5 ? .22 : 0) + (yetenekC(c) - 60) * .004 - clamp(Math.log10(a.sv / Math.max(1, reelSv())) * .12, -.1, .3), .08, .85)) ? 'hamleZafer' : 'savasYenik', { c: c.id, a: i }); }
    if (k === 'hisse') { zincir(ri(7, 13), 'hamleHisse', { a: i, t: b / cpi() }); a.sonP = S().ay; sonuc(`Farklı isimlerle hisse toplanmaya başlandı. Kimsenin haberi yok. Umarım.`); }
    return true;
  }
  const yetenekC = c => ceoY(c);

  // ---------- siyaset ----------
  const IS = { lobi: ['Meslek derneğinde çalış', 'Yavaş ama temiz. Zamanla sözün dinlenir.', 400e3], bagis: ['Okula ve hastaneye bağış yap', 'İtibar ve biraz nüfuz kazandırır.', 2.5e6], davet: ['Yönetimden isimleri yemeğe çağır', 'Yönetimle aran düzelir, karşı taraf not eder.', 900e3], muhd: ['Muhalefetten isimlerle görüş', 'Seçimi kazanırlarsa seni hatırlarlar.', 900e3], kirli: ['El altından destek ver', 'Hemen büyük nüfuz. Ama iz bırakır, bir gün önüne konabilir.', 9e6] };
  const isBedel = k => IS[k][2] * cpi() * (1 + guc() * 4) * (k === 'lobi' ? .5 : 1);
  function siyasetIs(k) { const h = H(), b = isBedel(k), y = h.siy; if (S().nakit < b || S().ay - y.son < 2) return false; kasa('Siyaset ve bağış', -b); y.son = S().ay; const e = 1 + S().itibar / 200; if (k === 'lobi') y.nuf += 2.6 * e; if (k === 'bagis') { y.nuf += 1.4; S().itibar = Math.min(100, S().itibar + 4); } if (k === 'davet') { y.nuf += 3.4; y.ikt += 11; y.muh -= 6; } if (k === 'muhd') { y.nuf += .8; y.muh += 12; y.ikt -= 7; } if (k === 'kirli') { y.nuf += 11; y.ikt += 14; y.dosya += rr(9, 17); y.muh -= 4; } y.nuf = clamp(y.nuf, 0, 100); y.ikt = clamp(y.ikt, -100, 100); y.muh = clamp(y.muh, -100, 100); return true; }
  const dosya = x => { H().siy.dosya = clamp(H().siy.dosya + x, 0, 100); };
  function siyasetAdim() {
    const h = H(), y = h.siy, tb = clamp(S().itibar * .12 + Math.log10(Math.max(1, reelSv() / 1e7)) * 8 + h.sir.filter(c => c.sek === 'medya').reduce((t, c) => t + Math.min(9, 3 + Math.log10(c.K / 5e7) * 3), 0) + h.luks.reduce((t, l) => t + (V.luks[l].nuf || 0), 0), 0, 62); y.nuf += (tb - y.nuf) * (y.nuf > tb ? .012 : .02); y.ikt *= .994; y.muh *= .994; y.dosya = Math.max(0, y.dosya - .14 - kurulY('hukuk') * .0016);
    if (y.sec - S().ay === 4 && donem() > 0) ST && ST.at('secimOnce', {});
    if (S().ay >= y.sec) { y.sec = S().ay + 60; const deg = ch(.42 + (M().guven < 40 ? .16 : 0) + (M().enf > 30 ? .08 : 0)); if (deg) { const i = y.ikt; y.ikt = y.muh; y.muh = i; y.nuf *= y.ikt < -10 ? .55 : .85; for (const a of h.ail) a.nuf = clamp(a.nuf + gauss() * 14 - 4, 10, 96); W.etki({ guven: ri(-3, 9) }); } else y.ikt = clamp(y.ikt + 3, -100, 100); haber('olay', deg ? 'Seçim bitti, yönetim değişti. Bürokraside kadrolar yenileniyor.' : 'Seçim bitti, yönetim değişmedi.', null, { n: deg ? 'Seçmen ekonomiye tepki gösterdi.' : 'Seçmen istikrar istedi.', e: deg ? y.ikt > 10 ? 'Yeni yönetimle aran iyi, kapılar açık.' : y.ikt < -10 ? 'Yeni yönetim seni eski dönemin ismi olarak görüyor.' : 'Yeni isimlerle tanışman gerekecek.' : '' }); if (deg && donem() > 0) bildir('haber', y.ikt < -10 ? 'Yönetim değişti ve yeni ekip sana mesafeli.' : 'Yönetim değişti.'); if (deg) tetik('yonetim', {}); }
    // hukuk
    if (h.don > 0 && --h.don === 0) { bildir('iyi', 'Mallarının üzerindeki tedbir kalktı.'); haber('olay', 'Mahkeme tedbir kararını kaldırdı.'); }
    for (const c of h.sir) if (c.kay > 0 && --c.kay === 0) { bildir('iyi', `${c.ad} şirketindeki kayyum yönetimi sona erdi.`); c.moral = Math.max(5, c.moral - 10); }
    if (h.hapis > 0 && --h.hapis === 0) { h.ben.stres = 55; ani('Cezaevinden çıktı.', 'huk'); bildir('iyi', 'Özgürsün. İşlerin başına döndün.'); ST && ST.at('tahliye', {}); }
    if (!h.dava) { const p = (Math.max(0, y.dosya - 22) * .0011 + (y.ikt < -40 ? .004 * guc() : 0) + (y.dosya > 8 ? h.ail.filter(a => a.ilis < -45 && a.nuf > 55).length * .0025 : 0)) * (S().ay - (y.dSon || -99) < 24 ? .2 : 1); if (ch(p)) davaAc(y.dosya < 12 ? 'iftira' : pick(['rüşvet', 'ihaleye fesat', 'vergi kaçırma'])); }
    else if (--h.dava.kal <= 0) davaIler();
  }
  function davaAc(suc) { const h = H(); h.dava = { suc, as: 0, kal: ri(2, 5), guc: clamp(h.siy.dosya + gauss() * 8 + (suc === 'iftira' ? -6 : 8), 4, 100), bas: S().ay, sav: 0 }; h.siy.dSon = S().ay; ST && ST.at('davaBas', {}); }
  function davaIler() { const h = H(), d = h.dava; d.as++; if (d.as === 1) { d.kal = ri(4, 8); if (d.guc > 48) { h.don = d.kal + 2; haber('olay', `${S().ad} hakkında dava açıldı, mallarına geçici tedbir kondu.`, null, { n: `Suçlama: ${d.suc}.`, e: 'Tedbir sürerken şirket alıp satamaz, yeni kredi kullanamazsın.' }); for (const c of h.sir) { c.moral -= 8; if (c.halka) c.hisse *= .72; } tetik('dava', {}); } ST && ST.at('davaOrta', {}); } else ST && ST.at('davaKarar', {}); }
  // karar: 0 beraat, 1 para cezası, 2 kayyum, 3 hapis
  function karar() { const h = H(), d = h.dava, g = d.guc - d.sav - kurulY('hukuk') * .16 - nufuz() * .1 + (h.siy.ikt < -30 ? 14 : 0) + gauss() * 9; h.dava = null; h.don = 0; h.siy.dSon = S().ay; if (g < 26) { h.siy.dosya *= .35; S().itibar = Math.min(100, S().itibar + 3); ani(`${d.suc} davasından beraat etti.`, 'huk'); return { s: 0 }; } const c = Math.max(5e6 * cpi(), C.servet() * clamp((g - 14) * .0024, .025, .17)); kasa('Mahkeme cezası', -c); h.siy.dosya *= .5; S().itibar = clamp(S().itibar - 18, 0, 100); S().not = Math.max(300, S().not - 160); if (g < 50) { ani(`${d.suc} suçundan ağır para cezası aldı.`, 'huk'); return { s: 1, c }; } const L = h.sir.filter(x => !x.kay).sort((a, b) => b.K - a.K).slice(0, g > 74 ? 2 : 1); L.forEach(x => { x.kay = ri(14, 30); x.moral -= 18; }); if (g < 72) { ani('Şirketlerine kayyum atandı.', 'huk'); return { s: 2, c, L: L.map(x => x.ad) }; } h.hapis = ri(9, 26); h.ben.saglik -= 5; ani(`${Math.round(h.hapis)} ay hapis cezası aldı.`, 'huk'); const e = es(); if (e) { e.mutlu = clamp(e.mutlu - 18, 0, 100); } return { s: 3, c, L: L.map(x => x.ad), ay: h.hapis }; }

  // ---------- hayat ----------
  const HAY = { tatil: ['Aileyle tatile çık', 'Stresin düşer, aile mutlu olur.', 450e3, 6], spor: ['Sağlığına bak', 'Kontrol, spor ve düzenli uyku.', 160e3, 5], aile: ['Hafta sonlarını eve ayır', 'Eşin ve çocukların seni özlemiş.', 60e3, 3], egitim: ['Yönetici eğitimi al', 'İş bilgin artar, daha iyi yönetirsin.', 700e3, 7], dost: ['Eski dostlarla buluş', 'Kötü günde kapını çalacak insanlar biriktir.', 90e3, 4] };
  const hayBedel = k => HAY[k][2] * cpi() * (1 + guc() * 5), hayBek = k => Math.max(0, (H().bak[k] || -99) + HAY[k][3] - S().ay);
  function hayat(k) { const h = H(), b = h.ben, c = hayBedel(k); if (h.hapis || hayBek(k) || S().nakit < c) return false; kasa('Yaşam ve aile', -c); h.bak[k] = S().ay; const e = es(); if (k === 'tatil') { b.stres -= 20; if (e) e.mutlu = clamp(e.mutlu + 11, 0, 100); cocuklar().forEach(q => hatir(q, 'birlikte tatile çıktınız', 5)); } if (k === 'spor') { b.saglik = Math.min(100, b.saglik + 5); b.stres -= 8; } if (k === 'aile') { b.stres -= 7; if (e) e.mutlu = clamp(e.mutlu + 8, 0, 100); cocuklar().forEach(q => hatir(q, 'ona vakit ayırdın', 4)); } if (k === 'egitim') { b.ust = Math.min(100, b.ust + 5 * (1 - b.ust / 130)); b.stres += 4; } if (k === 'dost') { b.stres -= 6; const d = h.k.filter(q => q.rol === 'dost'); d.forEach(q => hatir(q, 'aradın, buluştunuz', 6)); if (d.length < 4 && ch(.6)) { const q = kisiEkle(kisiYap('dost', { yas: clamp(yas(b) + ri(-8, 10), 22, 80), ek: { guven: 58 } })); bildir('iyi', `Yeni bir dost edindin: ${q.ad}.`); } } b.stres = clamp(b.stres, 0, 100); return true; }
  function hayatAdim() {
    const h = H(), b = h.ben, y = yas(b), Y = yonetim(), e = es(); if (h.hapis) { b.stres = clamp(b.stres + 1.2, 0, 100); b.saglik -= .12; if (e) e.mutlu = clamp(e.mutlu - .5, 0, 100); }
    const yk = Math.min(1, W.yuk() / Math.max(1, W.kapasite())), hd = clamp(14 + yk * 16 + Y.ceza * 90 + (S().nakit < 0 ? 22 : 0) + h.sir.filter(c => c.kr >= 1).length * 9 + (h.dava ? 18 : 0) + (e && e.mutlu < 35 ? 10 : 0) - h.luks.reduce((t, l) => t + (V.luks[l].stres || 0), 0) - (e && e.mutlu > 70 ? 5 : 0) - (b.koken === 'koy' ? 6 : 0), 2, 96); b.stres = clamp(b.stres + (hd - b.stres) * .07 + gauss() * .8, 0, 100);
    b.saglik = clamp(b.saglik - Math.max(0, y - 38) * .0032 - Math.max(0, b.stres - 45) * .0045 - (b.hasta ? .35 : 0) + (b.stres < 25 && y < 60 ? .05 : 0), 3, 100); b.ust = Math.min(100, b.ust + .035 + (h.sir.length ? .03 : 0));
    if (e) { e.mutlu = clamp(e.mutlu - .22 - guc() * .25 + (h.luks.reduce((t, l) => t + (V.luks[l].mutlu || 0), 0) * .012) + gauss() * .5, 0, 100); }
    // iş hayatı: kıdem maaşı artırır, 62 yaşında emeklilik
    if (S().isVar && S().ay % 12 === 6 && y < 52) S().maas *= 1.03; if (S().isVar && y >= 62) { S().isVar = false; h.emk = 1; bildir('uyari', 'İşinden emekli oldun. Artık emekli maaşı alıyorsun.'); } if (h.emk) kasa('Maaş', 38000 * cpi());
    // giderler: ev, okul, zengin hayatı
    const g = yasamEk(); if (g > 0) kasa('Yaşam ve aile', -g); else if (g < 0) kasa('Maaş', -g); for (const l of h.luks) { const L = V.luks[l]; if (L.itibar) S().itibar = Math.min(100, S().itibar + .06); }
    // ölüm: yetmişten sonra küçük ihtimal, doksanda kesin
    if (y >= 90 || y > 70 && ch(.00022 * Math.exp((y - 70) / 6.2) * (1 + Math.max(0, 55 - b.saglik) / 26)) || b.saglik < 6 && ch(.12)) { olum(y >= 90 ? 'yaşlılık' : b.saglik < 25 ? 'uzun süren hastalık' : 'kalp krizi'); return; }
    // anne baba
    for (const k of h.k.filter(k => ['anne', 'baba'].includes(k.rol))) { k.saglik = (k.saglik == null ? 80 : k.saglik) - Math.max(0, yas(k) - 58) * .006; if (yas(k) > 66 && ch(.0012 * Math.exp((yas(k) - 66) / 9) * (k.saglik < 45 ? 1.8 : 1))) { const ad = k.ad; k.rol = 'gecmis'; b.stres = clamp(b.stres + 14, 0, 100); ani(`${ad} vefat etti.`, 'aile'); ST && ST.at('kayip', { ad, r: k.cins === 'K' ? 'annen' : 'baban' }); } }
    for (const k of cocuklar()) cocukAdim(k);
    for (const p of h.kpay) { const t = p.t * cpi(); kasa('Kardeş payı', -t); p.kal--; } h.kpay = h.kpay.filter(p => p.kal > 0);
  }
  const yasamEk = () => { const h = H(); const z = clamp(reelSv() / 45e6, .28, 1.6); return ((es() ? z < .9 && yas(es()) < 62 ? -24000 : 18000 * z : 0) + cocuklar().reduce((t, k) => { const y = yas(k); return t + (y < 6 ? 12000 * z : y < 22 ? k.ozel ? 65000 * z : 20000 * z : k.gor || k.esAd || k.dis ? 0 : 15000 * z); }, 0) + h.luks.reduce((t, l) => t + V.luks[l].g, 0) + Math.max(0, reelSv() - 60e6) * .00006) * cpi(); };
  function cocukAdim(k) {
    const y = yas(k); if (y >= 7 && !k.okul) { k.okul = 1; ST && ST.at('okul', { k: k.id }); } if (y >= 18 && !k.uni) { k.uni = 1; ST && ST.at('universite', { k: k.id }); } if (y >= 22 && !k.isbas) { k.isbas = 1; ST && ST.at('ilkIs', { k: k.id }); }
    if (y > 25 && !k.esAd && !k.evli && ch(.009)) { k.evli = 1; ST && ST.at('cocukEvlilik', { k: k.id }); } if (k.esAd && (k.tor || 0) < 3 && y < 44 && ch(.018)) { k.tor = (k.tor || 0) + 1; const t = kisiYap('torun', { cins: ch(.5) ? 'K' : 'E', soy: H().soy, yas: 1, ek: { ...evat(), ana: k.id, guven: 70, sy: k.sy } }); t.dog = S().ay; H().k.push(t); bildir('iyi', `Torunun oldu: ${t.ad}.`); ani(`Torunu ${t.ad.split(' ')[0]} doğdu.`, 'aile'); H().ben.stres = clamp(H().ben.stres - 5, 0, 100); }
    if (y > 22 && k.gor == null && k.hirs > 55) k.guven = clamp(k.guven - .12, 0, 100); if (k.dis && y > 22) k.tec = Math.min(70, k.tec + .22);
  }
  function evlen(k, soz) { const h = H(), b = h.ben; k.rol = 'es'; k.mutlu = soz ? 66 : 80; k.guven = 75; k.soz = soz ? 1 : 0; k.evAy = S().ay; if (!h.k.includes(k)) h.k.push(k); b.stres = clamp(b.stres - 8, 0, 100); ani(`${k.ad.split(' ')[0]} ile evlendi.`, 'aile'); }
  function bosan() { const h = H(), e = es(); if (!e) return 0; const pay = e.soz ? .03 : .16, t = Math.max(0, C.servet()) * pay; e.rol = 'eskiEs'; hatir(e, 'boşandınız', -20); kasa('Boşanma', -t); h.ben.stres = clamp(h.ben.stres + 20, 0, 100); cocuklar().forEach(k => hatir(k, 'anne babası ayrıldı', -10)); ani('Boşandı.', 'aile'); return t; }
  const luksAl = k => { const L = V.luks[k], h = H(); if (h.luks.includes(k) || S().nakit < L.f * cpi() || h.don) return false; kasa('Lüks', -L.f * cpi()); h.luks.push(k); if (L.itibar) S().itibar = Math.min(100, S().itibar + L.itibar); if (L.mutlu && es()) es().mutlu = clamp(es().mutlu + L.mutlu, 0, 100); ani(`${L.ad} aldı.`, 'luks'); return true; };
  const luksSat = k => { const L = V.luks[k], h = H(); if (!h.luks.includes(k) || L.vakif) return false; kasa('Lüks', L.f * cpi() * .72); h.luks = h.luks.filter(x => x !== k); return true; };
  const ydF = k => V.yd[k].usd * M().usd, ydAl = k => { const h = H(), f = ydF(k) * 1.02; if (S().nakit < f || h.yd.some(y => y.k === k) || h.don || donem() < 1) return false; kasa('Yurt dışı yatırım', -f); h.yd.push({ k, usd: V.yd[k].usd, mal: V.yd[k].usd }); ani(`${V.yd[k].ad} satın aldı.`, 'dev'); return true; }, ydSat = k => { const h = H(), y = h.yd.find(y => y.k === k); if (!y || h.don > 0 && !h.luks.includes('saray')) return false; kasa('Yurt dışı yatırım', y.usd * M().usd * .97); h.yd = h.yd.filter(x => x !== y); return true; };
  const ydAdim = () => { for (const y of H().yd) { const T = V.yd[y.k]; y.usd *= 1 + T.art / 12 + gauss() * T.oyn / 3.5; if (T.g) kasa('Yurt dışı gelir', y.usd * T.g / 12 * M().usd * .85); } };

  // ---------- veraset ----------
  function varisler() { const h = H(), L = cocuklar().filter(k => yas(k) >= 18).concat(h.k.filter(k => k.rol === 'kardes' && yas(k) < 70)); return L.sort((a, b) => (b.veliaht || 0) - (a.veliaht || 0) || yetenek(b) - yetenek(a)); }
  function yegen() { const h = H(), k = kisiYap('cocuk', { soy: h.soy, yas: ri(26, 34), ek: { ...evat(), guven: 45, yegen: 1 } }); k.egt = 2; k.tec = rr(10, 35); k.okul = k.uni = k.isbas = 1; h.k.push(k); return k; }
  function ozet(b, neden) { const h = H(); return { ad: `${b.ad} ${h.soy}`.replace(new RegExp(` ${h.soy} ${h.soy}$`), ' ' + h.soy), cins: b.cins, tohum: b.tohum, dog: b.dog, ol: S().ay, yas: Math.floor(yas(b)), neden, sv: Math.round(reelSv()), sira: sira(), sir: h.sir.length, mulk: S().mulk.filter(p => !p.kiralik).length, dev: h.ist.dev, ani: h.ani.slice(-40) }; }
  function olum(neden) { const h = H(); if (h.bekle) return; if (!varisler().length) yegen(); S().olay = []; h.sonuc = null; h.bekle = { t: 'olum', o: ozet(h.ben, neden) }; }
  const emekliOlur = () => yas(H().ben) >= 60 && varisler().some(k => yas(k) >= 22) && !H().bekle && !H().hapis;
  function emekli() { if (!emekliOlur()) return false; S().olay = []; H().bekle = { t: 'emekli', o: ozet(H().ben, 'emekli') }; return true; }
  const veraset = () => { const n = Math.max(0, reelSv() - 40e6); return n * (n > 2e9 ? .085 : n > 4e8 ? .06 : .035) * cpi(); };
  const VAS = { esit: ['Herkese eşit pay', 'Diğer varisler paylarını on yıla yayılan ödemeyle alır. Barış korunur, kasan zorlanır.'], tek: ['Her şey tek varise', 'Para bölünmez. Dışarıda kalanlar bunu ömür boyu unutmaz.'], vakif: ['Bir kısmı vakfa', 'Servetin yirmide biri vakfa gider. İtibar artar, kavga azalır.'] };
  function devral(kid, vas) { // varis yeni ana karakter olur
    const h = H(), s = S(), k = kb(kid), sag = h.bekle && h.bekle.t === 'emekli', eskiB = h.ben; if (!k || !h.bekle) return false; const o = h.bekle.o, kr0 = k.rol; h.nesiller.push(o); gorevAl(k);
    const vr = sag ? veraset() * .7 : veraset(); if (vr > 0) { kasa('Veraset vergisi', -Math.min(vr, Math.max(0, s.nakit))); const kl = vr - Math.min(vr, Math.max(0, s.nakit)); if (kl > 0) s.kredi.push({ id: id(), ana: kl, kalan: kl, oran: Math.max(8, M().pol * .7), vade: 60, ilk: 60, ad: 'Veraset vergisi taksiti' }); }
    const dig = varisler().filter(x => x !== k), sv = Math.max(0, reelSv());
    if (vas === 'esit' && dig.length) { const t = sv * .34 / (dig.length + 1) / 120; dig.forEach(d => { h.kpay.push({ k: d.id, t, kal: 120 }); hatir(d, 'mirastan payını aldı', 6); }); } if (vas === 'tek') dig.forEach(d => { hatir(d, 'mirastan dışlandı', -40); if (d.kin > 35) zincir(ri(6, 40), 'kardesDava', { k: d.id }); }); if (vas === 'vakif') { kasa('Siyaset ve bağış', -Math.max(0, C.servet()) * .05); s.itibar = Math.min(100, s.itibar + 14); dig.forEach(d => hatir(d, 'miras vakfa ayrıldı', -8)); }
    // akrabalıklar yeni karaktere göre değişir
    for (const x of h.k) { if (x === k) continue; if (x.rol === 'es') x.rol = sag ? 'anne' : 'anne'; else if (['anne', 'baba'].includes(x.rol)) x.rol = 'gecmis'; else if (x.rol === 'kardes') x.rol = 'amca'; else if (x.rol === 'cocuk') x.rol = kr0 === 'kardes' ? 'yegen' : 'kardes'; } for (const x of h.k) if (x.rol === 'torun') x.rol = x.ana === k.id ? 'cocuk' : 'yegen'; for (const x of h.k) if (x.rol === 'anne') x.rol = x.cins === 'K' ? 'anne' : 'baba';
    if (sag) h.k.push({ ...eskiB, id: id(), ad: `${eskiB.ad} ${h.soy}`.replace(` ${h.soy} ${h.soy}`, ' ' + h.soy), rol: eskiB.cins === 'K' ? 'anne' : 'baba', yet: 90, dur: 80, hirs: 20, kin: 20, haf: [], guven: clamp(k.guven, 0, 100) });
    if (k.esAd) h.k.push(kisiYap('es', { ad: k.esAd.split(' ')[0], soy: h.soy, cins: k.cins === 'K' ? 'E' : 'K', yas: Math.max(20, yas(k) - 1), ek: { mutlu: 70, guven: 70, meslek: k.esAil != null ? 'İş insanı' : 'Öğretmen', ail: k.esAil } }));
    h.k = h.k.filter(x => x !== k); for (const c of h.sir) if (c.ceo === k.id) c.ceo = null; for (const x of h.k) if (x.ana === k.id) x.ana = 'ben';
    h.ben = { id: 'ben', ad: k.ad.split(' ')[0], cins: k.cins, dog: k.dog, saglik: clamp(96 - Math.max(0, yas(k) - 35) * .7, 45, 98), stres: 30, ust: clamp(yetenek(k) * .8, 10, 90), koken: 'varis', tohum: k.tohum, sy: k.sy, guven: 50, huy: k.huy }; h.nesil++; s.ad = `${h.ben.ad} ${h.soy}`; s.isVar = reelSv() < 20e6 && yas(k) < 60; if (s.isVar) s.maas = 90000 * cpi(); h.emk = 0; h.hapis = 0; h.bekle = null; h.bak = {}; for (const q in h.say || {}) h.say[q] >>= 1;
    s.itibar = clamp(s.itibar * .8 + yetenek(k) * .12, 0, 100); h.siy.nuf *= .72; s.not = Math.max(700, s.not - 60); for (const c of h.sir) c.moral = clamp(c.moral - 9 + (yetenek(k) - 50) * .12, 5, 98); for (const a of h.ail) { a.ilis *= .7; if (a.ilis < 15 && AV(a).sal > .5) a.sonP = -99; } temizle();
    ani(`${s.ad}, ailenin ${h.nesil}. kuşağı olarak dümene geçti.`, 'bas'); haber('olay', `${o.ad} ${sag ? 'görevi bıraktı' : 'hayatını kaybetti'}. Aile imparatorluğu artık ${s.ad} yönetiminde.`, null, { n: sag ? 'Yıllar süren hazırlık tamamlandı.' : `${o.yas} yaşındaydı.`, e: 'Rakipler yeni patronu sınamak isteyecek.' }); if (vr > 0) bildir('uyari', `Veraset vergisi: ${tl(vr)}.`); return true;
  }
  // iflastan sonra: aile, yaş ve insanlar kalır, mal kalmaz
  function yenidenBasla() { const s = S(), h = H(); s.bitti = 0; s.kriz = 0; s.mulk = []; s.kredi = []; s.biz = []; s.mevduat = 0; s.nakit = 1.4e6 * cpi(); s.not = 520; s.itibar = clamp(s.itibar * .4, 5, 40); s.ofis = 0; s.ekip = {}; s.isVar = yas(h.ben) < 62; h.emk = s.isVar ? 0 : 1; s.maas = 80000 * cpi(); s.sehir = { ist: s.sehir.ist || 0 }; s.ilan = s.ilan.filter(L => ILCE[L.p.d].c === 'ist'); s.yer = s.yer.filter(y => ILCE[y.d].c === 'ist'); s.vergi = { konut: 0, ticari: 0, stopaj: 0, dak: 0, borc: 0 }; h.sir = []; h.dev = []; h.hol = null; h.luks = h.luks.filter(l => V.luks[l].vakif); h.yd = []; h.kpay = []; h.don = 0; h.dava = null; h.k.forEach(k => { if (k.gor) k.gor = null; if (k.rol === 'yonetici') k.rol = 'eski'; }); h.ben.stres = 78; h.ben.ust = Math.min(100, h.ben.ust + 6); const e = es(); if (e) e.mutlu = clamp(e.mutlu - 22, 0, 100); s.yat = { usd: 0, alt: 0, gyo: 0, mal: { usd: 0, alt: 0, gyo: 0 } }; s.olay = []; s.dusus = (s.dusus || 0) + 1; ani('Her şeyini kaybetti. Sıfırdan yeniden başladı.', 'bat'); C.ilanDoldur(); return true; }
  // zor günde satış sırası: iflas ilan edilmeden önce
  // en az kayıpla nakde dönme: önce açığı tek başına kapatan en küçük varlık
  const enUygun = (L, dg, ac) => { const v = L.map(x => [x, dg(x)]).filter(x => x[1] > 0).sort((a, b) => a[1] - b[1]); return (v.find(x => x[1] >= ac) || v[v.length - 1] || [])[0]; };
  function acilSat() { const s = S(), h = H(); let n = 0, w = 0; for (const l of [...h.luks]) { if (s.nakit >= 0) break; if (luksSat(l)) n++; } for (const y of [...h.yd]) { if (s.nakit >= 0) break; if (ydSat(y.k)) n++; } while (!h.don && s.nakit < 0 && w++ < 9) { const c = enUygun(h.sir.filter(c => !c.kay), c => sirDeger(c) * .7 * pay(c), -s.nakit); if (!c) break; const f = sirSat(c.id, .75); if (f) { n++; bildir('kotu', `${c.ad} acele satıldı: ${tl(f.f)}.`); } } if (!h.don) for (const d of [...h.dev]) { if (s.nakit >= 0) break; if (devSat(d.id)) { n++; bildir('kotu', `${d.ad} acele satıldı.`); } } return n; }

  // ---------- zincir: bir olay başka olayları doğurur ----------
  const zincir = (ay, k, x = {}) => { H().zin.push({ ay: S().ay + Math.max(1, Math.round(ay)), k, x }); if (H().zin.length > 40) H().zin.shift(); };
  function tetik(t, x) { const h = H(); if (t === 'batis') { cocuklar().filter(k => yas(k) > 24 && k.guven < 50).slice(0, 1).forEach(k => zincir(ri(2, 5), 'mirasKavga', { k: k.id, n: `${x.c} kaybedilince` })); for (const a of h.ail) if (a.ilis < -10 && !a.plan) a.sonP = -99; } if (t === 'siyasiKriz') { for (const c of h.sir) if (c.halka) c.hisse *= .8; const k = cocuklar().filter(k => yas(k) > 24).sort((a, b) => a.guven - b.guven)[0]; if (k && k.guven < 62) zincir(ri(2, 4), 'mirasKavga', { k: k.id, n: 'Holdingin değeri düşünce' }); } if (t === 'aileKavga') { for (const a of h.ail) if (a.ilis < 10 && !a.plan && AV(a).sal > .4 && ch(.5)) { a.sonP = -99; a.ilis -= 4; } h.sir.forEach(c => { c.moral -= 4; }); } if (t === 'dava') { const e = es(); if (e) e.mutlu = clamp(e.mutlu - 8, 0, 100); for (const a of h.ail) if (a.ilis > 20 && AV(a).soz < .6) { a.ilis -= 14; } } if (t === 'yonetim') for (const d of h.dev) if (d.as === 0) d.kal += h.siy.ikt < -10 ? ri(3, 7) : 1; }
  function temizle() { const h = H(), tut = new Set(['es', 'cocuk', 'anne', 'baba', 'kardes', 'torun', 'yegen', 'reis', 'varis', 'yonetici', 'dost', 'amca']); const zk = new Set(h.zin.map(z => z.x.k).filter(Boolean)); h.k = h.k.filter(k => tut.has(k.rol) && !(k.rol === 'reis' && !h.ail.some(a => a.reis === k.id)) || zk.has(k.id) || k.rol === 'eski' && S().ay - (k.haf[0] ? k.haf[0].ay : 0) < 60 || k.rol === 'gecmis' && S().ay - k.dog < 0); const am = h.k.filter(k => k.rol === 'amca' || k.rol === 'yegen'); if (am.length > 10) h.k = h.k.filter(k => !am.slice(0, am.length - 10).includes(k)); }

  // ---------- ay ve hafta ----------
  const servet = () => { const h = H(); if (!h) return 0; return h.sir.reduce((t, c) => t + Math.max(h.hol ? 0 : -1e18, sirDeger(c)) * pay(c), 0) + h.dev.reduce((t, d) => t + devDeger(d), 0) + h.luks.reduce((t, l) => t + (V.luks[l].vakif ? 0 : V.luks[l].f * cpi() * .72), 0) + h.yd.reduce((t, y) => t + y.usd * M().usd, 0) - h.kpay.reduce((t, p) => t + p.t * p.kal * cpi(), 0); };
  const devMaas = d => clamp(Math.pow(DV(d).mal / 1.5e9, .6), .06, 1.6);
  // herkes yaşlanır: yöneticiler emekli olur, dostlar ve akrabalar göçer
  function yaslanma() {
    const h = H(); for (const d of h.dev) { const k = kb(d.yon); if (k) { kasa('Dev proje geliri', -maas(k, devMaas(d)) * d.pay * cpi()); if (k.zeka != null) k.tec = Math.min(98, k.tec + .2); } }
    for (const k of h.k) { if (k.zam > 1) k.zam = Math.max(1, Math.min(2.4, k.zam) * .994); const y = yas(k); if (y < 64) continue;
      if (k.rol === 'yonetici' && ch(.004 * (y - 62))) { const g = k.gor, n = g ? g.t === 'sir' && sb(g.i) ? sb(g.i).ad : g.t === 'kurul' ? V.kurul[g.i][0].toLocaleLowerCase('tr') + 'lüğü' : g.t === 'mud' ? D.sehir[g.i].ad + ' müdürlüğü' : db(g.i) ? db(g.i).ad : '' : ''; gorevAl(k); k.rol = k.guven > 70 ? 'dost' : 'gecmis'; bildir('uyari', `${k.ad} ${Math.floor(y)} yaşında emekli oldu.${n ? ` ${n[0].toLocaleUpperCase('tr') + n.slice(1)} için yeni birini bulmalısın.` : ''}`); }
      else if (['dost', 'eski', 'amca', 'kardes', 'komsu', 'ortak', 'eskiEs', 'es'].includes(k.rol) && y > 70 && (y > 97 || ch(.0005 * Math.exp((y - 70) / 7.5)))) { const r = k.rol; k.rol = 'gecmis'; if (k.gor) gorevAl(k); if (r === 'dost' || r === 'kardes' || r === 'es') { ani(`${k.ad} vefat etti.`, 'aile'); h.ben.stres = clamp(h.ben.stres + (r === 'es' ? 26 : 9), 0, 100); if (r === 'es') { h.ben.saglik -= 6; ST && ST.at('kayip', { ad: k.ad, r: k.cins === 'K' ? 'karın' : 'kocan' }); } else bildir('uyari', `${r === 'dost' ? 'Eski dostun' : 'Kardeşin'} ${k.ad} hayatını kaybetti.`); } } }
  }
  const kapasiteEk = () => H() ? Object.values(H().mud || {}).reduce((t, i) => t + (kb(i) ? 14 + yetenek(kb(i)) * .3 : 0), 0) : 0;
  function mudurAdim() { const h = H(); if (!h.mud) return; for (const c in h.mud) { const k = kb(h.mud[c]); if (!k) { delete h.mud[c]; continue; } kasa('Ofis ve ekip', -maas(k, .55) * cpi()); if (k.zeka != null) k.tec = Math.min(98, k.tec + .18); for (const p of S().mulk) { if (ILCE[p.d].c !== c || p.is || p.isl || p.tur === 'arsa') continue; p.birim.forEach((u, i) => { if (!u.kr) { const b = C.enIyiAday(p, u); if (b >= 0) C.kiraciAl(p.id, i, b); } }); if (!p.kiralik && p.dur < 52 && S().nakit > C.tadOnizle(p, 'boya').maliyet * 6) C.tadilat(p.id, 'boya'); p.kusur.forEach(q => { if (q.b && !q.coz && D.kusur[q.id].fix && S().nakit > C.kusurMaliyet(p, q.id) * 8) C.kusurCoz(p.id, q.id); }); } } }
  function adim() {
    const h = H(); if (h.bekle) return; h.gun = {}; sektorAdim(); sirketAdim(); devAdim(); mudurAdim(); yaslanma(); ydAdim(); aileAdim(); siyasetAdim(); hayatAdim(); if (h.bekle) return; masaTazele(); if (S().ay % 3 === 0) { adayTazele(); temizle(); }
    const r = sira(); if (h.rk == null || r < h.rk) { if (h.rk != null && [10, 5, 3, 1].includes(r)) { ani(r === 1 ? 'Türkiye\'nin en zengini oldu.' : `Türkiye'nin en zengin ${r}. ismi oldu.`, 'luks'); if (r === 1) h.zirve = h.zirve || S().ay; ST && ST.at(r === 1 ? 'zirve' : 'liste', { r }); } h.rk = r; }
    if (ST) ST.adim(); if (h.k.length > 90) temizle();
  }
  const hafta = () => { const h = H(); if (!h.bekle && ST && donem() > 0) ST.hafta(); };
  function tempoHafta() { const t = S().tempo; return t === 'hafta' || t === 'oto' && !!H().hol; }
  const ozetAI = () => { const h = H(); return { yas: Math.floor(yas(h.ben)), donem: DONEM[donem()], holding: h.hol ? h.hol.ad : undefined, saglik: Math.round(h.ben.saglik), stres: Math.round(h.ben.stres), es: es() ? es().ad : undefined, cocuklar: cocuklar().map(k => `${k.ad} (${Math.floor(yas(k))})`), sirketler: h.sir.slice(0, 10).map(c => ({ ad: c.ad, sektor: SEK(c).ad, degerMilyon: Math.round(sirDeger(c) / 1e6) })), projeler: h.dev.map(d => d.ad), nufuz: Math.round(h.siy.nuf), hukukiRisk: Math.round(h.siy.dosya), zenginlerSirasi: sira() }; };

  const API = { V, H, yas, kb, kisiYap, kisiEkle, hatir, ani, sonuc, aileUye, cocuklar, es, cocukYap, yetenek, maas, evat, gecir, kimlik, reelSv, donem, DONEM, SEK, sb, enerji, kurulK, kurulY, yonetim, ceoY, verim, roic, sirDeger, pay, ciro, sirFaiz, borcTavan, krediRed, sirHak, sirEngel, sirKur, GIZ, incele, sirAl, sirSat, sirKoy, sirBorc, strateji, STR, halkaArz, birles, sirBatir, gorevAl, gorevBosalt, ata, kov, adayTazele, masaTazele, HOL, holEngel, holKur, db, DV, izinAy, nufuz, devEngel, devBas, devGelir, devDeger, devSat, devKaybet, devFaiz, sahilSehir, devMaas, AV, ab, reis, aileHat, PLAN, HAM, hamBedel, hamEngel, ham, hamHedef, masaDus, sirMaas, kurMaas, reelFaiz, olcek, guc, liste, sira, IS, isBedel, siyasetIs, dosya, davaAc, karar, HAY, hayBedel, hayBek, hayat, yasamEk, evlen, bosan, luksAl, luksSat, ydF, ydAl, ydSat, varisler, yegen, olum, emekliOlur, emekli, veraset, VAS, devral, yenidenBasla, acilSat, zincir, tetik, servet, kapasiteEk, adim, hafta, tempoHafta, ozetAI, clamp };
  ST = (typeof HikayeKur !== 'undefined' ? HikayeKur : require('./hikaye.js'))(C, API); API.OLAY = ST.OLAY; API.ST = ST;
  return API;
};
if (typeof module !== 'undefined') module.exports = HanedanKur;
