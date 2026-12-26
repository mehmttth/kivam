const oz = (ad, deger, varsayilan) => (deger === varsayilan || deger === false ? '' : deger === true ? ` ${ad}` : ` ${ad}="${deger}"`);

export const efektler = [
  {
    id: 'ezilen-yazi', ad: 'Ezilen yazı', etiket: 'kv-squish',
    ozet: 'İmlecin altındaki harf yassılır, yanındakiler sıkışıp uzar. Satırın eni hiç değişmez.',
    kontroller: {
      max: { ad: 'En geniş', tur: 'sayi', deger: 150, min: 100, max: 150, adim: 10 },
      min: { ad: 'En dar', tur: 'sayi', deger: 50, min: 50, max: 90, adim: 10 },
    },
    html: p => `<kv-squish fit min="${p.min}" max="${p.max}">HAMUR</kv-squish>`,
    ozellikler: [
      ['fit', 'boolean', 'Yazıyı bulunduğu alanın enine sığdırır.'],
      ['min, max', 'sayı', 'Fontun wdth ekseninde gidilecek uçlar.'],
      ['intro', 'boolean', 'Açılışta harfler yerden büyür.'],
    ],
    yontemler: [['press(x, güç)', 'Yazıyı 0 ile 1 arasındaki noktadan bastırır.'], ['release()', 'Bırakır.']],
    klavye: 'Süs etkisidir. Ekran okuyucu sözcüğü bütün olarak okur.',
    nasil: 'Bu sitede Anybody fontunun genişlik ekseni kullanılıyor, yani harf esnetilmiyor, daha geniş çizilmiş hâline geçiyor. Ekseni olmayan fontlarda ölçeklemeye döner. Her karede harflerin payı, toplam en sabit kalacak biçimde yeniden dağıtılır.',
    genis: true,
  },
  {
    id: 'donusen-yazi', ad: 'Dönüşen yazı', etiket: 'kv-morph',
    ozet: 'Metin değişince ortak harfler yeni yerine kayar, gidenler büzülür, gelenler şişer.',
    html: () => `<kv-button>
  <button type="button" id="kaydet"><kv-morph>Kaydet</kv-morph></button>
</kv-button>`,
    js: `const dugme = document.querySelector('#kaydet');
const yazi = dugme.querySelector('kv-morph');
const bekle = ms => new Promise(r => setTimeout(r, ms));

dugme.addEventListener('click', async () => {
  dugme.parentElement.busy = true;
  yazi.text = 'Kaydediliyor';
  await bekle(1400); // burada kendi isteğin olur
  dugme.parentElement.busy = false;
  yazi.text = 'Kaydedildi';
  await bekle(1600);
  yazi.text = 'Kaydet';
});`,
    reactKod: `import 'kivam';
import 'kivam/css';
import { useState } from 'react';

export function Ornek() {
  const [kayitli, setKayitli] = useState(false);
  return (
    <kv-button>
      <button type="button" onClick={() => setKayitli(!kayitli)}>
        <kv-morph>{kayitli ? 'Kaydedildi' : 'Kaydet'}</kv-morph>
      </button>
    </kv-button>
  );
}`,
    yontemler: [['text', 'Metni okur ya da değiştirir. textContent yazmak da olur.']],
    klavye: 'Ekran okuyucu her zaman yeni metnin tamamını okur.',
    nasil: 'İki metnin en uzun ortak harf dizisi bulunur. “Kaydet” ile “Kaydedildi” arasında K, a, y, d, e ortaktır; yalnız onlar taşınır. Kutunun eni de aynı yaya bağlıdır.',
  },
  {
    id: 'miknatis', ad: 'Mıknatıs', etiket: 'kv-magnet',
    ozet: 'İmleç yaklaşınca ona doğru uzar, uzaklaşınca kopup yerine döner.',
    kontroller: {
      strength: { ad: 'Güç', tur: 'sayi', deger: 0.4, min: 0.1, max: 0.8, adim: 0.1 },
      reach: { ad: 'Menzil', tur: 'sayi', deger: 70, min: 20, max: 160, adim: 10, ek: ' px' },
    },
    html: p => `<kv-magnet${oz('strength', p.strength, 0.4)}${oz('reach', p.reach, 70)}>
  <kv-button><button type="button">Yaklaş</button></kv-button>
</kv-magnet>`,
    ozellikler: [
      ['strength', 'sayı', 'İmleci ne kadar izlediği. 0 ile 1 arası, varsayılan 0.4.'],
      ['reach', 'sayı (px)', 'Çekimin başladığı uzaklık. Varsayılan 70.'],
    ],
    klavye: 'Yalnız farede çalışır; dokunmatikte ve klavyede içindeki öğe olduğu gibi kalır.',
    nasil: 'Öğe yalnız kaymaz, çekildiği yöne doğru uzar. Bunun için önce o yöne döndürülür, ölçeklenir, sonra geri döndürülür.',
  },
  {
    id: 'esnek-kenar', ad: 'Esnek kenar', etiket: 'kv-edge',
    ozet: 'İki bölümün arasındaki zar. İmleç geçerken takılır, gerilir, kopunca titrer.',
    kontroller: { reach: { ad: 'Kopma', tur: 'sayi', deger: 90, min: 40, max: 160, adim: 10, ek: ' px' } },
    html: p => `<div class="ust">İmleci aşağı geçir</div>
<kv-edge${oz('reach', p.reach, 90)}></kv-edge>
<div class="alt">Sonra geri çık</div>`,
    css: `.ust { background: var(--kv-seed); color: var(--kv-on-seed); }
.alt { background: var(--kv-tint); }
kv-edge {
  --kv-edge-up: var(--kv-seed);
  --kv-edge-down: var(--kv-tint);
}`,
    ozellikler: [
      ['reach', 'sayı (px)', 'Bu kadar gerilince kopar. Varsayılan 90.'],
      ['--kv-edge-up, --kv-edge-down', 'CSS değişkeni', 'Üstteki ve alttaki bölümün rengi.'],
    ],
    klavye: 'Süs etkisidir, ekran okuyucudan gizlidir. Dokunmatikte kaydırma hızıyla titrer.',
    nasil: 'Zar aşağı gerilince üst rengin, yukarı gerilince alt rengin bir parçası çizilir. Böylece bölümlerin kendisine dokunmadan sınır bükülmüş görünür.',
    genis: true, kenar: true,
  },
  {
    id: 'belirme', ad: 'Belirme', etiket: 'kv-reveal',
    ozet: 'Çocuklar ekrana girince sırayla yerine oturur.',
    kontroller: {
      effect: { ad: 'Biçim', tur: 'secim', deger: 'squash', secenekler: { rise: 'Yüksel', squash: 'Kabar', pour: 'Dökül' } },
      stagger: { ad: 'Aralık', tur: 'sayi', deger: 60, min: 0, max: 200, adim: 20, ek: ' ms' },
    },
    html: p => `<kv-reveal${oz('effect', p.effect, 'rise')}${oz('stagger', p.stagger, 60)}>
  <div>Gül</div>
  <div>Nane</div>
  <div>Üzüm</div>
  <div>Bal</div>
</kv-reveal>`,
    ozellikler: [
      ['effect', 'rise, squash, pour', 'Yükselme, tabandan kabarma, yukarıdan dökülme. Varsayılan rise.'],
      ['stagger', 'sayı (ms)', 'Çocuklar arasındaki gecikme. Varsayılan 60.'],
    ],
    yontemler: [['play()', 'Baştan oynatır.']],
    klavye: 'Hareket azaltılmışsa içerik doğrudan görünür.',
    nasil: 'Yay burada CSS linear() eğrisine çevrilip tarayıcıya verilir, kare kare hesap yapılmaz. İçerik ancak JavaScript yüklendikten sonra gizlenir; betik gelmezse sayfa boş kalmaz.',
    tekrar: true,
  },
  {
    id: 'dokul', ad: 'Dökül', etiket: 'pour()',
    ozet: 'Sayfadaki bir değişikliği, yeni hâli yukarıdan şurup gibi akıtarak gösterir.',
    html: () => `<kv-button>
  <button type="button" id="cevir">Geceyi gündüze çevir</button>
</kv-button>`,
    js: `import { pour } from 'kivam';

document.querySelector('#cevir').addEventListener('click', () => {
  const kok = document.documentElement;
  pour(() => {
    kok.dataset.tema = kok.dataset.tema === 'gece' ? 'gunduz' : 'gece';
  });
});`,
    reactKod: `import 'kivam/css';
import { pour } from 'kivam';
import { flushSync } from 'react-dom';
import { useState } from 'react';

export function Ornek() {
  const [gece, setGece] = useState(false);
  // flushSync: tarayıcı yeni hâlin resmini çekmeden önce React çizimi bitirsin.
  const cevir = () => pour(() => flushSync(() => setGece(!gece)));
  return (
    <main data-tema={gece ? 'gece' : 'gunduz'}>
      <button type="button" onClick={cevir}>Geceyi gündüze çevir</button>
    </main>
  );
}`,
    ozellikler: [
      ['update', 'işlev', 'Sayfayı değiştiren kod. Promise dönebilir.'],
      ['from', 'top, bottom', 'Akış yönü. Varsayılan top.'],
    ],
    klavye: 'Hareket azaltılmışsa ya da tarayıcı desteklemiyorsa değişiklik hemen olur.',
    nasil: 'Tarayıcının View Transitions özelliği sayfanın eski ve yeni hâlini üst üste tutar. Yeni hâl, her sütunu biraz farklı anda inen bir çokgenle açılır. Akış süresi malzemenin doğal frekansından hesaplanır, o yüzden bal akideden yavaş akar.',
  },
];
