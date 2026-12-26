import { KvElement, define } from '../cekirdek/oge.js';

// İki metnin ortak harflerini sırasını bozmadan eşler (en uzun ortak alt dizi).
function esle(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    }
  }
  const eslesen = new Map(); // yeni sıra → eski sıra
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) eslesen.set(j++, i++);
    else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  return eslesen;
}

/**
 * Metin değişince ortak harfler yeni yerine kayar, gidenler büzülür, gelenler şişer.
 * <kv-morph>Kaydet</kv-morph>, sonra el.text = 'Kaydedildi' ya da el.textContent = …
 */
export class KvMorph extends KvElement {
  #harfler = [];
  #gozcu;

  get text() { return this.metin ?? this.textContent; }
  set text(v) {
    if (!this.signal) this.textContent = v;
    else this.#degis(String(v));
  }

  mount() {
    this.metin ??= this.textContent.replace(/\s+/g, ' ').trim();
    this.okunan ??= Object.assign(document.createElement('span'), { className: 'kv-sr' });
    this.sahne ??= document.createElement('span');
    this.sahne.dataset.kvPart = 'stage';
    this.sahne.setAttribute('aria-hidden', 'true');
    this.sahne.replaceChildren();
    this.en = this.spring(0, v => { this.sahne.style.width = `${Math.max(v, 0)}px`; }, {
      onRest: () => { this.sahne.style.width = ''; }, // yazı boyu değişirse uyum sağlasın
    });
    this.#harfler = [...this.metin].map(h => this.#harf(h));
    this.sahne.append(...this.#harfler.map(h => h.oge));
    this.okunan.textContent = this.metin;
    this.replaceChildren(this.okunan, this.sahne);
    // React ve düz JS textContent'i değiştirir; içerik dışarıdan yazılınca biz devralırız.
    this.#gozcu = new MutationObserver(() => {
      if (this.contains(this.sahne)) return;
      const yeni = this.textContent;
      this.replaceChildren(this.okunan, this.sahne);
      this.#gozcu.takeRecords();
      this.#degis(yeni);
    });
    this.#gozcu.observe(this, { childList: true });
  }

  unmount() {
    this.#gozcu?.disconnect();
  }

  #harf(h) {
    const oge = document.createElement('span');
    oge.textContent = h;
    const harf = { h, oge };
    const ciz = () => {
      if (!harf.s) return;
      const s = Math.max(harf.s.value, 0);
      if (harf.gidiyor && s < 0.03) {
        harf.s.stop();
        oge.remove();
        return;
      }
      oge.style.transform = harf.x.value || s !== 1 ? `translateX(${harf.x.value}px) scale(${s})` : '';
      oge.style.opacity = Math.min(s * 1.4, 1);
    };
    harf.x = this.spring(0, ciz);
    harf.s = this.spring(1, ciz, { precision: 0.004 });
    return harf;
  }

  #degis(yeni) {
    if (yeni === this.metin) return;
    this.metin = yeni;
    this.okunan.textContent = yeni;
    const sahne = this.sahne;
    const eski = this.#harfler;
    const once = eski.map(h => h.oge.offsetLeft + h.x.value);
    const eskiEn = sahne.offsetWidth;
    const hs = [...yeni];
    const es = esle(eski.map(h => h.h), hs);
    const kalan = new Set(es.values());

    eski.forEach((h, i) => {
      if (kalan.has(i)) return;
      // Giden harf akıştan çıkar, olduğu yerde büzülür.
      Object.assign(h.oge.style, { position: 'absolute', left: `${once[i]}px`, top: 0 });
      h.x.set(0);
      h.gidiyor = true;
      h.s.tune = 2;
      h.s.to(0);
    });

    this.#harfler = hs.map((k, j) => (es.has(j) ? eski[es.get(j)] : Object.assign(this.#harf(k), { yeni: true })));
    let son = null;
    for (const h of [...this.#harfler].reverse()) {
      sahne.insertBefore(h.oge, son);
      son = h.oge;
    }
    this.en.stop();
    sahne.style.width = '';
    const yeniEn = sahne.offsetWidth;
    this.#harfler.forEach((h, j) => {
      if (h.yeni) {
        h.yeni = false;
        h.s.set(0);
        h.s.to(1);
      } else {
        h.x.set(once[es.get(j)] - h.oge.offsetLeft);
        h.x.to(0);
      }
    });
    this.en.set(eskiEn);
    this.en.to(yeniEn);
  }
}
define('kv-morph', KvMorph);
