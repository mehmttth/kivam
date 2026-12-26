# Kıvam

Yay fiziğiyle çalışan web bileşenleri ve etkileşim efektleri. Bütün hareketler tek bir yaydan çıkar; dört hazır kıvam (akide, lokum, jöle, bal) kütüphanenin tamamının karakterini birden değiştirir.

Canlı site: https://mehmttth.github.io/kivam/

## İçindekiler

- **14 bileşen:** [Düğme](https://mehmttth.github.io/kivam/site/#/dugme), [Basılı tut](https://mehmttth.github.io/kivam/site/#/basili-tut), [Anahtar](https://mehmttth.github.io/kivam/site/#/anahtar), [Bölmeli seçim](https://mehmttth.github.io/kivam/site/#/bolmeli-secim), [İp kaydırıcı](https://mehmttth.github.io/kivam/site/#/ip-kaydirici), [Sayaç](https://mehmttth.github.io/kivam/site/#/sayac), [Pencere](https://mehmttth.github.io/kivam/site/#/pencere), [Bildirim](https://mehmttth.github.io/kivam/site/#/bildirim), [Akordeon](https://mehmttth.github.io/kivam/site/#/akordeon), [Menü](https://mehmttth.github.io/kivam/site/#/menu), [İpucu](https://mehmttth.github.io/kivam/site/#/ipucu), [Deste](https://mehmttth.github.io/kivam/site/#/deste), [Sıralı liste](https://mehmttth.github.io/kivam/site/#/sirala), [Çek ipi](https://mehmttth.github.io/kivam/site/#/cek-ipi)
- **6 efekt:** [Ezilen yazı](https://mehmttth.github.io/kivam/site/#/ezilen-yazi), [Dönüşen yazı](https://mehmttth.github.io/kivam/site/#/donusen-yazi), [Mıknatıs](https://mehmttth.github.io/kivam/site/#/miknatis), [Esnek kenar](https://mehmttth.github.io/kivam/site/#/esnek-kenar), [Belirme](https://mehmttth.github.io/kivam/site/#/belirme), [Dökül](https://mehmttth.github.io/kivam/site/#/dokul)

## Kullanım

`kutuphane/dist/` içindeki iki dosyayı projene kopyala:

```html
<link rel="stylesheet" href="/kivam/kivam.min.css">
<script type="module" src="/kivam/kivam.min.js"></script>

<kv-button><button type="button">Merhaba</button></kv-button>
```

Bütün sayfanın kıvamını değiştirmek için `<html data-kivam="jole">` yaz. Değerler: `akide`, `lokum`, `jole`, `bal`. React ve paket kurulumu [Kurulum](https://mehmttth.github.io/kivam/site/#/kurulum) sayfasında.

## Dokümantasyonu yerelde çalıştırma

```powershell
npm start
```

Site http://localhost:5210/ adresinde açılır. Kurulum gerekmez, Node.js yeterlidir. Dosyaya çift tıklayarak açmak olmaz, çünkü tarayıcılar modülleri `file://` üzerinden yüklemez.

## Klasörler

- `kutuphane/`: projelerine alacağın tek klasör. Bağımlılığı yoktur, siteden haberi yoktur.
  - `cekirdek/`: yay çözücüsü, malzemeler, ortak taban sınıfı, sürükleme
  - `bilesenler/`, `efektler/`: her etiket kendi dosyasında
  - `stiller/`: CSS. `malzemeler.css` üretilir, elle değiştirilmez
  - `dist/`: tek dosyalık, sıkıştırılmış hâli
- `site/`: dokümantasyon. Kütüphaneyi `import … from 'kivam'` ile, dışarıdan biri gibi kullanır.
- `araclar/`: yerel sunucu ve derleme
- `test/`: yay hesabı ve iki tarafın ayrı kaldığının denetimi

## Değişiklik yaptıktan sonra

```powershell
npm install
```

```powershell
npm run derle
```

```powershell
npm test
```

`npm install` yalnız ilk sefer gerekir, derleme için esbuild kurar.

## Yeni bileşen eklemek

1. `kutuphane/bilesenler/` içine dosyasını yaz: `KvElement` sınıfından türet, dinleyicileri `this.on` ile, hareketi `this.spring` ile kur.
2. `kutuphane/index.js` ve `index.d.ts` dosyalarına ekle. React tipi için `react.d.ts`.
3. Stilini `kutuphane/stiller/bilesenler.css` dosyasına yaz.
4. `site/icerik/bilesenler.js` dosyasına bir kayıt aç. Sayfası, menüsü ve ana sayfadaki gözü bu kayıttan oluşur; `html` alanı hem çalışan hem gösterilen koddur.

## Yazı tipleri

Sitede Anybody, Onest ve Spline Sans Mono kullanılır (SIL Open Font License, metinleri `site/yazi/` içinde). Kütüphane yazı tipi getirmez, projenin yazı tipini kullanır.

## Lisans

Kod MIT lisanslıdır, metni [LICENSE](LICENSE) dosyasında. `site/yazi/` içindeki yazı tipleri kendi lisanslarıyla (SIL OFL) gelir.
