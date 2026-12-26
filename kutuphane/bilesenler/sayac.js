import { KvElement, define } from '../cekirdek/oge.js';

/**
 * Basamakları tek tek yuvarlanan sayı.
 * <kv-counter value="1284" currency="TRY" locale="tr-TR">1.284</kv-counter>
 */
export class KvCounter extends KvElement {
  static observedAttributes = ['value', 'locale', 'currency', 'decimals', 'suffix'];
  #basamaklar = new Map(); // anahtar: sağdan sıra. Böylece birler hep birler kalır.

  get value() {
    return this.number('value', parseFloat(this.textContent) || 0);
  }

  set value(v) {
    this.setAttribute('value', v);
  }

  mount() {
    this.sayi ??= this.value;
    if (!this.okunan) {
      this.okunan = document.createElement('span');
      this.okunan.className = 'kv-sr';
      this.gorunen = document.createElement('span');
      this.gorunen.setAttribute('aria-hidden', 'true');
      this.gorunen.dataset.kvPart = 'digits';
    }
    this.#basamaklar.clear();
    this.gorunen.replaceChildren();
    this.replaceChildren(this.okunan, this.gorunen);
    this.#yaz(true);
  }

  changed() {
    this.#yaz(false);
  }

  #yaz(aninda) {
    const eski = this.sayi;
    const yeni = this.value;
    this.sayi = yeni;
    const ondalik = this.number('decimals', 0);
    const currency = this.getAttribute('currency');
    const yazi = new Intl.NumberFormat(this.getAttribute('locale') || document.documentElement.lang || 'tr-TR', {
      minimumFractionDigits: ondalik,
      maximumFractionDigits: ondalik,
      ...(currency && { style: 'currency', currency }),
    }).format(yeni) + (this.getAttribute('suffix') ?? '');
    this.okunan.textContent = yazi;

    const harfler = [...yazi];
    const kalan = new Set(this.#basamaklar.keys());
    let sira = 0;
    let once = null;
    // Sağdan sola: 999 → 1.000 olurken yeni basamak sola eklenir.
    for (let i = harfler.length - 1; i >= 0; i--) {
      const rakam = /\d/.test(harfler[i]);
      const anahtar = rakam ? `r${sira++}` : `s${sira}${harfler[i]}`;
      let b = this.#basamaklar.get(anahtar);
      if (!b) {
        b = rakam ? this.#rakam() : this.#isaret(harfler[i]);
        this.#basamaklar.set(anahtar, b);
        if (!aninda) b.oge.animate?.([{ opacity: 0, width: 0 }, {}], { duration: 220, easing: 'ease-out' });
      }
      kalan.delete(anahtar);
      this.gorunen.insertBefore(b.oge, once);
      once = b.oge;
      if (rakam) this.#cevir(b, Number(harfler[i]), Math.sign(yeni - eski), aninda);
    }
    for (const k of kalan) {
      this.#basamaklar.get(k).oge.remove();
      this.#basamaklar.delete(k);
    }
  }

  #isaret(yazi) {
    const oge = document.createElement('span');
    oge.textContent = yazi;
    return { oge };
  }

  #rakam() {
    const oge = document.createElement('span');
    oge.dataset.kvPart = 'digit';
    oge.innerHTML = '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>';
    const yuzler = [...oge.children];
    const yay = this.spring(0, v => {
      // Her rakam silindirin yüzünde bir yer: en kısa farkı al, uzaktakini gizle.
      yuzler.forEach((yuz, n) => {
        const fark = ((((n - v) % 10) + 15) % 10) - 5;
        yuz.style.transform = `translateY(${(fark * 105).toFixed(1)}%)`;
        yuz.style.visibility = Math.abs(fark) < 1.1 ? 'visible' : 'hidden';
      });
    }, { precision: 0.004, tune: 0.8 });
    return { oge, yay };
  }

  #cevir({ yay }, rakam, yon, aninda) {
    if (aninda) return yay.set(rakam);
    // Sayı artarken yukarı, azalırken aşağı döner; 9'dan 0'a geri sarmaz.
    const taban = Math.round(yay.target);
    let fark = (((rakam - taban) % 10) + 10) % 10;
    if (yon < 0 && fark) fark -= 10;
    yay.to(taban + fark);
  }
}
define('kv-counter', KvCounter);
