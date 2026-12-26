import { Spring, curve, defineMaterial, materials, setMaterial } from 'kivam';
import { kodKutusu } from './kod.js';

const ADLAR = {
  akide: ['Akide', 'Sert şeker. Çabuk ve net, neredeyse hiç aşmaz. Sık kullanılan iş araçları için.'],
  lokum: ['Lokum', 'Hafifçe aşıp geri oturur. Varsayılan kıvam budur.'],
  jole: ['Jöle', 'Uzun uzun titrer. Oyunlu, kısa ömürlü sayfalarda iyi durur.'],
  bal: ['Bal', 'Ağır akar, hedefi hiç aşmaz. Sakin, az hareketli sayfalar için.'],
};

// Yayı zamana karşı çizer. 1 çizgisi hedeftir, üstüne çıkan yer aşmadır.
function egri(m, sure = 1300) {
  const { easing, duration } = curve(m);
  const n = easing.slice(7, -1).split(', ').map(Number);
  const nokta = n.map((y, i) => `${((i / (n.length - 1)) * duration * 300 / sure).toFixed(1)} ${(100 - y * 70).toFixed(1)}`);
  return `M${nokta.join('L')}L300 30`;
}
const grafik = m => `<svg class="egri" viewBox="-4 -14 308 122" aria-hidden="true"><path class="hedef" d="M0 30H300"/><path class="cizgi" d="${egri(m)}"/></svg>`;

export function hareketSayfasi(yer, { azalt }) {
  const kok = document.documentElement;
  const benim = { stiffness: 420, damping: 16, mass: 1, ...materials.benim };
  yer.innerHTML = `
<article class="duz">
  <h1>Hareket</h1>
  <p class="ozet">Kütüphanedeki her hareket aynı yaydan çıkar. Yayın üç sayısı var; o üç sayıya kıvam diyoruz.</p>

  <section>
    <h2>Dört hazır kıvam</h2>
    <p>Hepsini aynı anda bırak, farkı yan yana gör. Çentikler başlangıcı ve hedefi gösterir.</p>
    <div class="yaris">
      ${Object.entries(ADLAR).map(([id, [ad, acik]]) => `<div class="kulvar" data-kivam="${id}">
        <div class="kulvar-yazi"><h3>${ad}</h3><p>${acik}</p></div>
        ${grafik(materials[id])}
        <div class="pist"><span></span></div>
      </div>`).join('')}
    </div>
    <kv-button><button type="button" id="birak">Topları bırak</button></kv-button>
  </section>

  <section>
    <h2>Kendi kıvamın</h2>
    <p>Sertlik hızı, sönüm titremeyi, kütle ağırlığı belirler. Beğenince bütün siteye uygula ve dolaş.</p>
    <div class="deneme">
      <div class="sahne kivam-sahne">${grafik(benim)}<div class="pist"><span></span></div></div>
      <form class="ayarlar" aria-label="Kıvam ayarları">
        ${[['stiffness', 'Sertlik', 40, 1000, 10], ['damping', 'Sönüm', 2, 60, 1], ['mass', 'Kütle', 0.4, 4, 0.1]].map(([a, ad, min, max, adim]) =>
          `<div class="ayar"><span>${ad} <output>${benim[a].toLocaleString('tr')}</output></span><kv-slider><input type="range" name="${a}" min="${min}" max="${max}" step="${adim}" value="${benim[a]}" aria-label="${ad}"></kv-slider></div>`).join('')}
        <kv-button><button type="button" id="uygula">Siteye uygula</button></kv-button>
      </form>
    </div>
    <div id="benim-kod"></div>
  </section>

  <section>
    <h2>Yalnız bir bölümde</h2>
    <p>Kıvam en yakın <code>data-kivam</code> özniteliğinden okunur. Sayfa akide iken ödeme düğmesi bal olabilir.</p>
    <div id="bolum-kod"></div>
  </section>

  <section>
    <h2>Kendi CSS'inde ve JavaScript'inde</h2>
    <p>Aynı yay CSS'te iki değişken olarak hazır. Sürükleme gibi yarıda yön değiştiren işlerde <code>Spring</code> kullan; hedef değişince hızını korur.</p>
    <div id="css-kod"></div>
  </section>

  <section>
    <h2>Hareketi azaltma</h2>
    <p>İşletim sistemindeki tercihe kendiliğinden uyulur. Kendi sayfana da ayar koymak istersen <code>&lt;html data-motion="reduce"&gt;</code> yeter. Buradan dene:</p>
    <kv-switch><label><input type="checkbox" role="switch" id="azalt"${kok.dataset.motion === 'reduce' ? ' checked' : ''}> Hareketi azalt</label></kv-switch>
  </section>
</article>`;

  const topYap = (pist, malzeme) => {
    const top = pist.firstElementChild;
    const yay = new Spring(0, v => { top.style.left = `calc(18% + 44% * ${v} - 17px)`; }, { host: pist, precision: 0.001 });
    return () => {
      if (malzeme) defineMaterial('benim', malzeme);
      yay.to(yay.target ? 0 : 1);
    };
  };
  const toplar = [...yer.querySelectorAll('.kulvar .pist')].map(p => topYap(p));
  yer.querySelector('#birak').addEventListener('click', () => toplar.forEach(b => b()));

  const sahne = yer.querySelector('.kivam-sahne');
  defineMaterial('benim', benim);
  sahne.dataset.kivam = 'benim';
  const oynat = topYap(sahne.querySelector('.pist'), benim);
  const kodYaz = () => yer.querySelector('#benim-kod').replaceChildren(kodKutusu(
    `import { defineMaterial, setMaterial } from 'kivam';

defineMaterial('benim', { stiffness: ${benim.stiffness}, damping: ${benim.damping}, mass: ${benim.mass} });
setMaterial('benim');`, 'js', 'JavaScript'));
  kodYaz();
  let zaman;
  yer.querySelector('.ayarlar').addEventListener('input', e => {
    benim[e.target.name] = Number(e.target.value);
    e.target.closest('.ayar').querySelector('output').textContent = benim[e.target.name].toLocaleString('tr');
    sahne.querySelector('.cizgi').setAttribute('d', egri(benim));
    kodYaz();
    clearTimeout(zaman);
    zaman = setTimeout(oynat, 160);
  });
  yer.querySelector('#uygula').addEventListener('click', () => {
    defineMaterial('benim', benim);
    setMaterial('benim');
    // Hazır kıvamlardan biri artık seçili değil.
    const secim = document.querySelector('#malzeme');
    for (const i of secim.inputs) i.checked = false;
    secim.refresh();
  });

  yer.querySelector('#bolum-kod').append(kodKutusu(
    `<html data-kivam="akide">
  …
  <section data-kivam="bal">
    <kv-button><button type="submit">Ödemeyi tamamla</button></kv-button>
  </section>
</html>`, 'html', 'HTML'));
  yer.querySelector('#css-kod').append(
    kodKutusu(`.kart { transition: transform var(--kv-time) var(--kv-spring); }
.kart:hover { transform: translateY(-8px); }`, 'css', 'CSS'),
    kodKutusu(`import { Spring } from 'kivam';

const kart = document.querySelector('.kart');
const x = new Spring(0, v => { kart.style.translate = \`\${v}px\`; }, { host: kart });

x.to(200);                    // hedefe git
x.to(0, { velocity: 1200 });  // hız vererek geri dön`, 'js', 'JavaScript'));
  yer.querySelector('#azalt').addEventListener('change', e => azalt(e.target.checked));
}
