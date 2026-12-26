# Kıvam

Yay fiziğiyle çalışan web bileşenleri ve etkileşim efektleri. Bütün hareketler tek bir yaydan çıkar; dört hazır kıvam (akide, lokum, jöle, bal) kütüphanenin tamamının karakterini birden değiştirir.

Canlı site: https://mehmttth.github.io/kivam/

## Çalıştırma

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
