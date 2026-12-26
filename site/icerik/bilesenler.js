// Dokümantasyonun içeriği. Her kayıtta html() hem sahnede çalışan hem "Kod"da görünen metindir;
// js alanı da aynı şekilde olduğu gibi çalıştırılır. Yani gösterilen kod ile çalışan kod aynıdır.

const oz = (ad, deger, varsayilan) => (deger === varsayilan || deger === false || deger === '' ? '' : deger === true ? ` ${ad}` : ` ${ad}="${deger}"`);
const EL = '<button type="button" data-kv-handle aria-label="Taşı"></button>';

export const bilesenler = [
  {
    id: 'dugme', ad: 'Düğme', etiket: 'kv-button',
    ozet: 'Bastığın yerden ezilir. Sol kenarına basınca sola, ortasına basınca düz çöker.',
    kontroller: {
      variant: { ad: 'Biçim', tur: 'secim', deger: 'solid', secenekler: { solid: 'Dolu', soft: 'Yumuşak', line: 'Çizgi' } },
      busy: { ad: 'Meşgul', tur: 'anahtar', deger: false },
    },
    html: p => `<kv-button${oz('variant', p.variant, 'solid')}${oz('busy', p.busy)}>
  <button type="button">Sepete ekle</button>
</kv-button>`,
    ozellikler: [
      ['variant', 'solid, soft, line', 'Doluluk. Varsayılan solid.'],
      ['busy', 'boolean', 'İş sürerken tıklamayı durdurur ama odağı düğmede tutar.'],
    ],
    klavye: 'Enter ve boşluk, fareyle aynı ezilmeyi yapar.',
    nasil: 'Boy kısalırken en genişler, yani hacim korunur; göz bunu yumuşak bir cisim diye okur. Dönme noktası bastığın yerin karşısına konduğu için bastığın kenar daha çok çöker. Alttaki koyu kenar şekerin kalınlığıdır ve basınçla incelir.',
  },
  {
    id: 'basili-tut', ad: 'Basılı tut', etiket: 'kv-hold',
    ozet: 'Geri alınamayan işler için onay. Tutunca şurup dolar, erken bırakınca geri akar.',
    kontroller: {
      duration: { ad: 'Süre', tur: 'sayi', deger: 900, min: 400, max: 2000, adim: 100, ek: ' ms' },
    },
    html: p => `<kv-hold${oz('duration', p.duration, 900)} hint="Silmek için basılı tut">
  <button type="button">Projeyi sil</button>
</kv-hold>`,
    js: `import { toast } from 'kivam';

document.querySelector('kv-hold').addEventListener('kv-confirm', () => {
  toast('Proje silindi', { action: { label: 'Geri al', onClick() {} } });
});`,
    react: { ust: "import { toast } from 'kivam';", ek: { 'kv-hold': "onkv-confirm={() => toast('Proje silindi')}" } },
    ozellikler: [
      ['duration', 'sayı (ms)', 'Dolma süresi. Varsayılan 900.'],
      ['hint', 'metin', 'Kısa dokunana gösterilen açıklama. Ekran okuyucuya da okunur.'],
    ],
    olaylar: [['kv-confirm', 'Dolunca bir kez gelir.']],
    klavye: 'Boşluk ya da Enter basılı tutulur. Basılı tutamayan ekran okuyucularda iki kez etkinleştirmek onaylar.',
    nasil: 'Dolma yay değil düz zamandır, çünkü ne kadar kaldığını kestirebilmelisin. Geri akış ise yaydır. Dolgu, yazının ters renkli bir kopyasıdır; dalgalı bir çokgenle kırpıldığı için harfler tam şurubun değdiği yerde renk değiştirir.',
  },
  {
    id: 'anahtar', ad: 'Anahtar', etiket: 'kv-switch',
    ozet: 'Topu karşıya geçerken uzar ve incelir, duvara çarpınca sıkışır. Sürükleyebilirsin.',
    html: () => `<kv-switch>
  <label><input type="checkbox" role="switch" checked> Bildirimler</label>
</kv-switch>`,
    olaylar: [['change', 'İçindeki input\'un kendi olayı.']],
    yontemler: [['refresh()', 'input.checked değerini kodla değiştirdikten sonra çağır.']],
    klavye: 'Boşluk açar ve kapatır.',
    nasil: 'Topun iki kenarı iki ayrı yaya bağlı. Gidilen yöndeki kenar 1,7 kat çevik, arkadaki 0,7 kat; aradaki fark kendiliğinden uzamaya dönüşür. Kutu gerçek bir checkbox olduğu için formla birlikte gönderilir.',
  },
  {
    id: 'bolmeli-secim', ad: 'Bölmeli seçim', etiket: 'kv-segment',
    ozet: 'Seçim lekesi bir bölmeden ötekine akar. Lekeyi tutup kendin de taşıyabilirsin.',
    html: () => `<kv-segment aria-label="Teslimat zamanı">
  <label><input type="radio" name="zaman" value="bugun" checked>Bugün</label>
  <label><input type="radio" name="zaman" value="yarin">Yarın</label>
  <label><input type="radio" name="zaman" value="hafta">Hafta sonu</label>
</kv-segment>`,
    olaylar: [['change', 'Radyo düğmelerinin kendi olayı.']],
    yontemler: [['value', 'Seçili değeri okur ya da değiştirir.'], ['refresh()', 'checked değerini kodla değiştirdikten sonra çağır.']],
    klavye: 'Ok tuşları seçimi gezdirir. Radyo grubunun kendi davranışıdır.',
    nasil: 'Anahtarla aynı iki kenarlı yay kullanılıyor, yalnız ölçüsü bölmenin genişliğinden geliyor. Leke bir ::before öğesi; sayfaya fazladan etiket eklenmiyor.',
  },
  {
    id: 'ip-kaydirici', ad: 'İp kaydırıcı', etiket: 'kv-slider',
    ozet: 'Yana sürükle, değer değişsin. Yukarı ya da aşağı çek, ip gerilsin; bırakınca titrer.',
    kontroller: {
      bubble: { ad: 'Değeri göster', tur: 'anahtar', deger: true },
    },
    html: p => `<kv-slider${oz('bubble', p.bubble)}${p.bubble ? ' suffix="°"' : ''}>
  <input type="range" min="60" max="100" value="82" aria-label="Demleme sıcaklığı">
</kv-slider>`,
    ozellikler: [
      ['bubble', 'boolean', 'Değeri topuzun üstünde gösterir.'],
      ['suffix', 'metin', 'Değerin sonuna eklenir: %, °, ms.'],
    ],
    olaylar: [['input, change', 'İçindeki input\'un kendi olayları.']],
    yontemler: [['refresh()', 'input.value değerini kodla değiştirdikten sonra çağır.']],
    klavye: 'Ok tuşları, Page Up, Page Down, Home ve End. Tarayıcının kendi kaydırıcısıdır.',
    nasil: 'Gerçek input saydam olarak üstte durur, dokunuşları o alır. Altta iki eğri çizilir; ikisi de topuza yatay açıyla vardığı için ip kırılmaz, sarkar. Çekiş mesafesi lastik formülünden geçer: ne kadar çekersen çek sınırı aşmaz.',
  },
  {
    id: 'sayac', ad: 'Sayaç', etiket: 'kv-counter',
    ozet: 'Basamaklar ayrı ayrı yuvarlanır. Artarken yukarı, azalırken aşağı döner.',
    kontroller: {
      value: { ad: 'Değer', tur: 'sayi', deger: 1284, min: 0, max: 20000, adim: 137 },
      currency: { ad: 'Para birimi', tur: 'secim', deger: 'TRY', secenekler: { '': 'Yok', TRY: '₺', EUR: '€' } },
    },
    html: p => `<kv-counter value="${p.value}"${oz('currency', p.currency, '')}></kv-counter>`,
    canli: { oznitelik: 'value', etiket: 'kv-counter' },
    ozellikler: [
      ['value', 'sayı', 'Gösterilen değer. Değişince döner.'],
      ['currency', 'TRY, EUR, USD…', 'Para birimi olarak yazar.'],
      ['decimals', 'sayı', 'Ondalık basamak sayısı. Varsayılan 0.'],
      ['locale', 'tr-TR, en-US…', 'Verilmezse sayfanın dili kullanılır.'],
      ['suffix', 'metin', 'Sonuna eklenir.'],
    ],
    nasil: 'Basamaklar sağdan numaralanır; 999 sayısı 1.000 olurken birler basamağı birler olarak kalır, yeni basamak sola eklenir. Ekran okuyucu dönen rakamları değil, biçimlenmiş sayının düz metnini okur.',
    buyuk: true,
  },
  {
    id: 'pencere', ad: 'Pencere', etiket: 'kv-sheet',
    ozet: 'Onu açan düğmenin kendisi pencereye dönüşür. Üstteki tutamaktan aşağı çekince kapanır.',
    html: () => `<kv-button>
  <button type="button" data-kv-open="adres">Adres ekle</button>
</kv-button>

<kv-sheet id="adres">
  <dialog aria-labelledby="adres-baslik">
    <h2 id="adres-baslik">Yeni adres</h2>
    <form method="dialog">
      <label>Adresin adı <input name="ad" placeholder="Ev, iş, annem…" autocomplete="off"></label>
      <kv-button><button value="kaydet">Adresi kaydet</button></kv-button>
      <kv-button variant="soft"><button type="button" data-kv-close>Vazgeç</button></kv-button>
    </form>
  </dialog>
</kv-sheet>`,
    js: `import { toast } from 'kivam';

document.querySelector('#adres').addEventListener('kv-close', e => {
  if (e.detail.value === 'kaydet') toast('Adres kaydedildi');
});`,
    react: { ust: "import { toast } from 'kivam';", ek: { 'kv-sheet': "onkv-close={e => e.detail.value === 'kaydet' && toast('Adres kaydedildi')}" } },
    ozellikler: [
      ['data-kv-open="id"', 'düğmede', 'O id\'li pencereyi açar. Pencere bu düğmeden doğar.'],
      ['data-kv-close="değer"', 'düğmede', 'Pencereyi kapatır, değeri olayla bildirir.'],
      ['persistent', 'boolean', 'Dışarı tıklayınca kapanmaz.'],
    ],
    olaylar: [['kv-close', 'detail.value: kapatan düğmenin değeri.']],
    yontemler: [['open(düğme)', 'Kodla açar.'], ['close(değer)', 'Kodla kapatır.']],
    klavye: 'Odak pencerenin içinde kalır. Esc kapatır, odak açan düğmeye döner.',
    nasil: 'İçerik küçültülüp büyütülmüyor, çünkü o zaman yazılar ezilirdi. Pencere düğmenin üstüne taşınıp düğme boyunda kırpılıyor, sonra kırpma genişliyor. Zemin de düğmenin renginden kendi rengine geçiyor.',
  },
  {
    id: 'bildirim', ad: 'Bildirim', etiket: 'toast()',
    ozet: 'Üst üste yığılır, üzerine gelince açılır, yana savurunca gider.',
    html: () => `<kv-button>
  <button type="button" id="gonder">Mesajı gönder</button>
</kv-button>`,
    js: `import { toast } from 'kivam';

let n = 0;
document.querySelector('#gonder').addEventListener('click', () => {
  toast(\`\${++n}. mesaj gönderildi\`, {
    action: { label: 'Geri al', onClick: () => toast('Gönderim geri alındı') },
  });
});`,
    reactKod: `import 'kivam/css';
import { toast } from 'kivam';

export function Ornek() {
  return (
    <kv-button>
      <button type="button" onClick={() => toast('Mesaj gönderildi')}>
        Mesajı gönder
      </button>
    </kv-button>
  );
}`,
    ozellikler: [
      ['message', 'metin', 'Gösterilecek cümle.'],
      ['duration', 'sayı (ms)', 'Varsayılan 5000. 0 verirsen kendiliğinden kapanmaz.'],
      ['action', '{ label, onClick }', 'İsteğe bağlı tek düğme.'],
    ],
    yontemler: [['toast(…).close()', 'Bildirimi kodla kapatır.']],
    klavye: 'Düğmelere Tab ile ulaşılır. Odak bildirimdeyken süre işlemez.',
    nasil: 'Bölge popover olarak açıldığı için en üst katmandadır, z-index ayarı istemez. Süre, sen okurken ya da sekme arkadayken durur. Metin ayrıca görünmez bir bölgeye yazılıp ekran okuyucuya duyurulur.',
  },
  {
    id: 'akordeon', ad: 'Akordeon', etiket: 'kv-accordion',
    ozet: 'Açılan bölüm yığından kopar, köşeleri yuvarlanır, komşularını iter.',
    kontroller: { single: { ad: 'Tek seferde biri', tur: 'anahtar', deger: true } },
    html: p => `<kv-accordion${oz('single', p.single)}>
  <details open>
    <summary>Kargo ne zaman gelir?</summary>
    <p>Öğlene kadar verilen siparişler aynı gün yola çıkar, ertesi gün kapında olur.</p>
  </details>
  <details>
    <summary>Lokumlar ne kadar dayanır?</summary>
    <p>Kutusu kapalı ve serin bir yerdeyse iki ay. Buzdolabına koyma, sertleşir.</p>
  </details>
  <details>
    <summary>Hediye paketi var mı?</summary>
    <p>Var. Ödeme adımında kurdele rengini seçip not ekleyebilirsin.</p>
  </details>
</kv-accordion>`,
    ozellikler: [['single', 'boolean', 'Biri açılınca ötekiler kapanır.']],
    yontemler: [['toggle(details, açık)', 'Bir bölümü kodla açar ya da kapatır.']],
    klavye: 'Tab başlıklar arasında gezer, Enter ve boşluk açar.',
    nasil: 'Altta tarayıcının details öğesi var; JavaScript çalışmasa da açılır ve sayfada arama kapalı bölümleri bulur. Boy, aralık ve köşe tek bir açıklık değerinden türer, bu yüzden hiçbiri ötekinden kopmaz.',
    genis: true,
  },
  {
    id: 'menu', ad: 'Menü', etiket: 'kv-menu',
    ozet: 'Vurgu, öğeden öğeye uzayarak akar. Yazmaya başlarsan o harfe atlar.',
    html: () => `<kv-menu>
  <kv-button variant="soft"><button type="button">Dosya işlemleri</button></kv-button>
  <div>
    <button type="button" value="ad">Yeniden adlandır</button>
    <button type="button" value="kopya">Kopyasını oluştur</button>
    <button type="button" value="tasi">Klasöre taşı</button>
    <button type="button" value="arsiv">Arşivle</button>
  </div>
</kv-menu>`,
    js: `import { toast } from 'kivam';

document.querySelector('kv-menu').addEventListener('kv-select', e => {
  toast(\`Seçilen: \${e.detail.item.textContent}\`);
});`,
    react: { ust: "import { toast } from 'kivam';", ek: { 'kv-menu': 'onkv-select={e => toast(`Seçilen: ${e.detail.value}`)}' } },
    olaylar: [['kv-select', 'detail.value ve detail.item.']],
    yontemler: [['open(), close()', 'Kodla açar ve kapatır.']],
    klavye: 'Aşağı ok açar. Oklar, Home, End ve harfler gezdirir. Esc kapatır.',
    nasil: 'Tarayıcının popover özelliği dışarı tıklamayı, Esc tuşunu ve en üst katmanı üstleniyor. Vurgu, her öğenin kendi zemini değil tek bir lekedir; o yüzden geçiş kopuk kopuk görünmez.',
  },
  {
    id: 'ipucu', ad: 'İpucu', etiket: 'kv-tip',
    ozet: 'Sayfada tek balon vardır. Bir düğmeden ötekine geçince sıçrar ve hızına göre yatar.',
    html: () => `<div role="toolbar" aria-label="Biçim">
  <kv-tip text="Kalın"><button type="button" aria-label="Kalın"><b>K</b></button></kv-tip>
  <kv-tip text="Eğik"><button type="button" aria-label="Eğik"><i>E</i></button></kv-tip>
  <kv-tip text="Altı çizili"><button type="button" aria-label="Altı çizili"><u>A</u></button></kv-tip>
  <kv-tip text="Üstü çizili"><button type="button" aria-label="Üstü çizili"><s>Ü</s></button></kv-tip>
</div>`,
    ozellikler: [['text', 'metin', 'Balonda yazan. Kısa tut.']],
    yontemler: [['show(), hide()', 'Kodla gösterir ve gizler.']],
    klavye: 'Klavyeyle odaklanınca da çıkar, Esc gizler.',
    nasil: 'İlk balon üçte bir saniye bekler, sonrakiler beklemez: araç çubuğunu tarayan birini bekletmenin anlamı yok. Eğim, yatay hızdan hesaplanır.',
  },
  {
    id: 'deste', ad: 'Deste', etiket: 'kv-deck',
    ozet: 'Üstteki kartı savur, dönüp destenin altına girsin.',
    html: () => `<kv-deck aria-label="Şeker çeşitleri">
  <article><h3>Güllü lokum</h3><p>Isparta gülü, pudra şekeri.</p></article>
  <article><h3>Tarçınlı akide</h3><p>Sert, ağızda ağır erir.</p></article>
  <article><h3>Fıstıklı ezme</h3><p>Antep fıstığı, az şeker.</p></article>
  <article><h3>Bergamotlu lokum</h3><p>Ekşiye yakın, çayla iyi.</p></article>
</kv-deck>`,
    olaylar: [['kv-change', 'detail.index: üste gelen kartın sırası.']],
    yontemler: [['next(), prev()', 'Kodla ilerletir ve geri alır.'], ['index', 'Üstteki kartın sırası.']],
    klavye: 'Deste odaktayken sağ ve sol ok. Üstteki dışındaki kartlara Tab ile girilmez.',
    nasil: 'Fırlatma mesafeye olduğu kadar hıza da bakar; küçük ama hızlı bir hareket yeter. Kart, sırasını desteden tamamen çıkınca değiştirir, yoksa ötekilerin içinden geçerdi.',
  },
  {
    id: 'sirala', ad: 'Sıralı liste', etiket: 'kv-sort',
    ozet: 'Satırı tutup kaldır, ötekiler yol versin. Klavyeyle de taşınır.',
    html: () => `<kv-sort>
  <ol>
    <li>${EL} Şekeri suda erit</li>
    <li>${EL} Nişastayı ekle</li>
    <li>${EL} Kıvam alana dek karıştır</li>
    <li>${EL} Tepsiye dök, bir gece beklet</li>
  </ol>
</kv-sort>`,
    reactKod: `import 'kivam';
import 'kivam/css';
import { useState } from 'react';

export function Ornek() {
  const [adimlar, setAdimlar] = useState(['Şekeri suda erit', 'Nişastayı ekle', 'Tepsiye dök']);

  function sirala({ detail: { from, to } }) {
    const yeni = [...adimlar];
    yeni.splice(to, 0, ...yeni.splice(from, 1));
    setAdimlar(yeni);
  }

  // manual: listeyi kütüphane değil React yeniden dizer.
  return (
    <kv-sort manual onkv-sort={sirala}>
      <ol>
        {adimlar.map(adim => (
          <li key={adim}>
            <button type="button" data-kv-handle aria-label="Taşı" /> {adim}
          </li>
        ))}
      </ol>
    </kv-sort>
  );
}`,
    ozellikler: [
      ['data-kv-handle', 'li içindeki düğmede', 'Tutamak. Konmazsa satırın tamamı tutulur ama klavyeyle taşınamaz.'],
      ['manual', 'boolean', 'Satırları kütüphane taşımaz. React ve Vue için gerekir.'],
    ],
    olaylar: [['kv-sort', 'detail.from ve detail.to: eski ve yeni sıra.']],
    klavye: 'Tutamakta boşluk kaldırır, oklar taşır, boşluk bırakır, Esc vazgeçer. Her adım ekran okuyucuya söylenir.',
    nasil: 'Bırakınca önce liste gerçekten yeniden dizilir, sonra her satır az önce göründüğü yerden yeni yerine yaylanır. Buna FLIP denir: son düzen baştan doğrudur, hareket yalnız aradaki farkı kapatır.',
  },
  {
    id: 'cek-ipi', ad: 'Çek ipi', etiket: 'kv-cord',
    ozet: 'Tavandan sarkan lamba ipi. Çekip bırakmak düğmeye basmaktır.',
    kontroller: { length: { ad: 'Boy', tur: 'sayi', deger: 90, min: 50, max: 160, adim: 10, ek: ' px' } },
    html: p => `<kv-cord${oz('length', p.length, 90)}>
  <button type="button" aria-pressed="false" aria-label="Lamba"></button>
</kv-cord>`,
    js: `const ip = document.querySelector('kv-cord button');

ip.addEventListener('click', () => {
  const acik = ip.getAttribute('aria-pressed') !== 'true';
  ip.setAttribute('aria-pressed', acik);
});`,
    reactKod: `import 'kivam';
import 'kivam/css';
import { useState } from 'react';

export function Ornek() {
  const [acik, setAcik] = useState(false);
  return (
    <kv-cord>
      <button type="button" aria-pressed={acik} aria-label="Lamba" onClick={() => setAcik(!acik)} />
    </kv-cord>
  );
}`,
    ozellikler: [['length', 'sayı (px)', 'İpin boyu. Varsayılan 90.']],
    olaylar: [['click', 'Düğmenin kendi olayı.']],
    yontemler: [['tug()', 'İpi kendiliğinden çekip bırakır.']],
    klavye: 'Sıradan bir düğme gibi Enter ve boşluk.',
    nasil: 'İp on noktadan oluşur ve Verlet yöntemiyle hesaplanır: hız saklanmaz, noktanın iki konumu arasındaki fark hızdır. Her karede noktaların arası yeniden eşitlenir. Durulunca hesap da durur.',
  },
];
