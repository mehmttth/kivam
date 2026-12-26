import { bilesenler } from '../icerik/bilesenler.js';
import { efektler } from '../icerik/efektler.js';
import { calistir } from './kod.js';

// Kutudaki küçük örnekler. Yazılmayanlar kendi sayfalarındaki örneği kullanır.
const KUCUK = {
  sayac: {
    html: `<div class="sayac-ornek">
  <kv-counter value="1284" currency="TRY"></kv-counter>
  <div>
    <kv-button variant="soft"><button type="button" value="-85" aria-label="Azalt">−</button></kv-button>
    <kv-button variant="soft"><button type="button" value="85" aria-label="Artır">+</button></kv-button>
  </div>
</div>`,
    js: `const sayac = document.querySelector('kv-counter');
for (const d of document.querySelectorAll('button')) {
  d.addEventListener('click', () => { sayac.value = Math.max(0, sayac.value + Number(d.value)); });
}`,
  },
  akordeon: {
    html: `<kv-accordion single>
  <details><summary>Kargo ne zaman gelir?</summary><p>Öğlene kadar verilen sipariş ertesi gün kapında.</p></details>
  <details><summary>Ne kadar dayanır?</summary><p>Kapalı kutuda, serin yerde iki ay.</p></details>
  <details><summary>Hediye paketi var mı?</summary><p>Var, kurdele rengini sen seçersin.</p></details>
</kv-accordion>`,
  },
  sirala: {
    html: `<kv-sort>
  <ol>
    <li><button type="button" data-kv-handle aria-label="Taşı"></button> Şekeri erit</li>
    <li><button type="button" data-kv-handle aria-label="Taşı"></button> Nişastayı ekle</li>
    <li><button type="button" data-kv-handle aria-label="Taşı"></button> Tepsiye dök</li>
  </ol>
</kv-sort>`,
  },
};
// Geniş gözler iki sütun kaplar. cift: 4 ve 2 sütunluyken, tek: 3 sütunluyken; böylece kutuda boş göz kalmaz.
const GENIS = { 'ip-kaydirici': 'genis', 'ezilen-yazi': 'genis', 'esnek-kenar': 'genis', akordeon: 'genis-cift', belirme: 'genis-tek' };

const goz = k => `<li class="goz ${GENIS[k.id] ?? ''}" data-id="${k.id}">
  <div class="goz-sahne ornek ornek-${k.id}"></div>
  <a href="#/${k.id}">${k.ad}</a>
</li>`;

export function anasayfa(yer) {
  yer.innerHTML = `
<section class="kapak">
  <h1><kv-squish fit intro>KIVAM</kv-squish></h1>
  <div class="kapak-alt">
    <p>Basınca ezilen, çekince uzayan arayüz parçaları. Aşağıdan bir kıvam seç, bütün sayfanın hareketi değişsin.</p>
    <kv-button><a href="#/kurulum">Projene ekle</a></kv-button>
  </div>
</section>
<kv-edge class="kapak-kenar"></kv-edge>
<section class="kutu-bolum" aria-labelledby="b-baslik">
  <h2 id="b-baslik">Bileşenler</h2>
  <p>Hepsi burada çalışıyor. Dokun, çek, savur.</p>
  <ul class="kutu">${bilesenler.map(goz).join('')}</ul>
  <h2>Efektler</h2>
  <p>Var olan içeriğe hareket katarlar.</p>
  <ul class="kutu">${efektler.map(goz).join('')}</ul>
</section>`;

  for (const k of [...bilesenler, ...efektler]) {
    const sahne = yer.querySelector(`[data-id="${k.id}"] .ornek`);
    const kucuk = KUCUK[k.id] ?? {
      html: k.html(Object.fromEntries(Object.entries(k.kontroller ?? {}).map(([a, v]) => [a, v.deger]))),
      js: k.js,
    };
    sahne.innerHTML = kucuk.html;
    if (kucuk.js) calistir(kucuk.js, sahne);
  }
}
