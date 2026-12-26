import { kodKutusu } from './kod.js';

const ISTENEN = [
  ['kivam', 'Bütün etiketler ve işlevler'],
  ['kivam/css', 'Bütün stiller'],
  ['kivam/bilesenler/anahtar.js', 'Yalnız anahtar'],
];

export function kurulumSayfasi(yer) {
  yer.innerHTML = `
<article class="duz">
  <h1>Kurulum</h1>
  <p class="ozet">Kıvam sıradan HTML etiketleridir. Düz HTML, Razor, React ya da Vue fark etmez, bağımlılığı da yoktur.</p>

  <section>
    <h2>Düz HTML ve ASP.NET Razor</h2>
    <p><code>kutuphane/dist</code> içindeki iki dosyayı projene kopyala, <code>&lt;head&gt;</code> içine ekle. Razor'da yeri <code>wwwroot/kivam</code> olur. JavaScript dosyası sıkıştırılmış hâliyle 16 KB.</p>
    <div id="k-html"></div>
  </section>

  <section>
    <h2>React ve paket kullanan projeler</h2>
    <p>Kütüphane npm'de yayımlanmadı, klasörden kurulur. React 19 ve sonrası gerekir, çünkü önceki sürümler özel etiketlere olay bağlayamaz.</p>
    <div id="k-npm"></div>
    <p>TypeScript kullanıyorsan etiketlerin tipleri için herhangi bir dosyaya <code>import type {} from 'kivam/react'</code> yaz.</p>
    <p>Next.js gibi sunucuda çizen araçlarda kütüphaneyi yalnız istemcide yükle; etiketler kendi süs öğelerini eklediği için sunucudan gelen HTML ile eşleşmez.</p>
  </section>

  <section>
    <h2>Kendi renklerin</h2>
    <p>Dört değişken yeter. Açık tonlar, kenarlar ve koyu kenar tohum renginden türetilir.</p>
    <div class="deneme">
      <div class="sahne renk-sahne" data-kv-theme>
        <kv-button><button type="button">Devam et</button></kv-button>
        <kv-button variant="soft"><button type="button">Geri dön</button></kv-button>
        <kv-switch><label><input type="checkbox" role="switch" checked> Beni hatırla</label></kv-switch>
        <kv-segment aria-label="Örnek"><label><input type="radio" name="orn" checked>Gün</label><label><input type="radio" name="orn">Hafta</label><label><input type="radio" name="orn">Ay</label></kv-segment>
      </div>
      <form class="ayarlar" aria-label="Renkler">
        <label class="renk">Tohum <input type="color" name="--kv-seed" value="#0b6e4f"></label>
        <label class="renk">Yüzey <input type="color" name="--kv-surface" value="#ffffff"></label>
        <label class="renk">Yazı <input type="color" name="--kv-ink" value="#10241d"></label>
        <div class="ayar"><span>Köşe <output>18 px</output></span><kv-slider><input type="range" name="--kv-radius" min="0" max="28" value="18" aria-label="Köşe"></kv-slider></div>
      </form>
    </div>
    <div id="k-renk"></div>
  </section>

  <section>
    <h2>Tek tek almak</h2>
    <p>Bir iki parça yetecekse yalnız onları içe aktar.</p>
    <div class="tablo-sar"><table><tbody>${ISTENEN.map(([a, b]) => `<tr><th scope="row"><code>${a}</code></th><td>${b}</td></tr>`).join('')}</tbody></table></div>
  </section>

  <section>
    <h2>Başka dilde</h2>
    <p>Kütüphanenin kendi yazdığı birkaç metin (kapat, taşınıyor, onayla) Türkçedir.</p>
    <div id="k-dil"></div>
  </section>

  <section>
    <h2>Tarayıcılar</h2>
    <p>Chrome ve Edge 123, Safari 17.4, Firefox 128 ve sonrası hedeflendi. Şimdiye dek yalnız Chromium tabanlı tarayıcıda denendi.</p>
  </section>
</article>`;

  const koy = (id, ...k) => yer.querySelector(id).replaceChildren(...k);
  koy('#k-html', kodKutusu(`<link rel="stylesheet" href="/kivam/kivam.min.css">
<script type="module" src="/kivam/kivam.min.js"></script>

<kv-button><button type="button">Merhaba</button></kv-button>`, 'html', 'HTML'));
  koy('#k-npm', kodKutusu('npm install ../kivam/kutuphane', 'js', 'Terminal'),
    kodKutusu(`import 'kivam';
import 'kivam/css';`, 'js', 'main.jsx'));
  koy('#k-dil', kodKutusu(`import { setText } from 'kivam';

setText({ close: 'Close', notifications: 'Notifications', holdAgain: 'Press again to confirm' });`, 'js', 'JavaScript'));

  const sahne = yer.querySelector('.renk-sahne');
  const form = sahne.nextElementSibling;
  const uygula = () => {
    const v = Object.fromEntries([...form.elements].filter(i => i.name).map(i => [i.name, i.type === 'range' ? `${i.value}px` : i.value]));
    // Tohumun üstündeki yazı okunur kalsın: açık tohumda koyu, koyu tohumda beyaz.
    const [r, g, b] = [1, 3, 5].map(n => (parseInt(v['--kv-seed'].slice(n, n + 2), 16) / 255) ** 2.2);
    v['--kv-on-seed'] = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#111111' : '#ffffff';
    for (const [a, d] of Object.entries(v)) sahne.style.setProperty(a, d);
    form.querySelector('output').textContent = v['--kv-radius'].replace('px', ' px');
    koy('#k-renk', kodKutusu(`:root {\n${Object.entries(v).map(([a, d]) => `  ${a}: ${d};`).join('\n')}\n}`, 'css', 'CSS'));
  };
  form.addEventListener('input', uygula);
  uygula();
}
