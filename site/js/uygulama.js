import { pour, setMaterial } from 'kivam';
import { anasayfa } from './anasayfa.js';
import { hepsi, listeHTML, parcaSayfasi } from './sayfa.js';
import { hareketSayfasi } from './hareket.js';
import { kurulumSayfasi } from './kurulum.js';

const kok = document.documentElement;
const yer = document.querySelector('#icerik');

const oku = () => { try { return JSON.parse(localStorage.getItem('kivam')) ?? {}; } catch { return {}; } };
const sakla = ek => { try { localStorage.setItem('kivam', JSON.stringify({ ...oku(), ...ek })); } catch { /* gizli pencere */ } };

// ---- Kıvam seçimi ----
const secim = document.querySelector('#malzeme');
secim.value = kok.dataset.kivam;
secim.addEventListener('change', e => {
  const ad = e.target.value;
  sakla({ kivam: ad });
  setMaterial(ad); // hareket hemen değişsin, renk dökülerek gelsin
  pour(() => { kok.dataset.palet = ad; });
});

// ---- Gece ipi ----
const ip = document.querySelector('#gece-ipi button');
const temaYaz = () => ip.setAttribute('aria-pressed', kok.dataset.tema === 'gece');
temaYaz();
ip.addEventListener('click', () => pour(() => {
  kok.dataset.tema = kok.dataset.tema === 'gece' ? 'gunduz' : 'gece';
}));
// Tema "Dökül" örneğinden de değişebilir; tek yerden izleyip saklıyoruz.
new MutationObserver(() => {
  temaYaz();
  sakla({ tema: kok.dataset.tema });
}).observe(kok, { attributeFilter: ['data-tema'] });

const azalt = v => {
  if (v) kok.dataset.motion = 'reduce'; else delete kok.dataset.motion;
  sakla({ azalt: v });
};

// ---- Sayfalar ----
const menu = document.querySelector('#gezinme');
menu.querySelector('nav').innerHTML = `<ul><li><a href="#/">Ana sayfa</a></li><li><a href="#/hareket">Hareket</a></li><li><a href="#/kurulum">Kurulum</a></li></ul>${listeHTML()}`;
menu.addEventListener('click', e => e.target.closest('a') && menu.close());

let ilk = true;
function ciz() {
  const ad = location.hash.replace(/^#\/?/, '');
  if (ad === 'icerik') { yer.focus(); return; }
  const parca = hepsi.find(k => k.id === ad);
  let baslik = 'Kıvam';
  let bolum = '';
  if (parca) {
    parcaSayfasi(yer, parca);
    [baslik, bolum] = [`${parca.ad}, Kıvam`, 'parca'];
  } else if (ad === 'hareket') {
    hareketSayfasi(yer, { azalt });
    [baslik, bolum] = ['Hareket, Kıvam', ad];
  } else if (ad === 'kurulum') {
    kurulumSayfasi(yer);
    [baslik, bolum] = ['Kurulum, Kıvam', ad];
  } else anasayfa(yer);

  document.title = baslik;
  kok.dataset.sayfa = bolum || 'ana';
  for (const a of document.querySelectorAll('.ust-cubuk nav a')) {
    if (a.dataset.bolum === bolum) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (!ilk) {
    scrollTo({ top: 0, behavior: 'instant' });
    yer.focus({ preventScroll: true }); // ekran okuyucu yeni sayfanın başından okusun
  }
  ilk = false;
}
addEventListener('hashchange', ciz);
ciz();
