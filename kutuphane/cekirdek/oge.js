// Bütün kv- etiketlerinin ortak tabanı.
import { Spring, Stretch } from './yay.js';

// Sunucuda (SSR) HTMLElement yoktur; dosya yine de hatasız yüklenebilsin.
const Taban = globalThis.HTMLElement ?? class {};

/**
 * Gölge DOM kullanmıyoruz: içerik sayfanın kendi HTML'i olarak kalır, senin CSS'in
 * ona erişir, formlar ve arama motorları onu görür. Karşılığında bir kuralımız var:
 * React gibi araçlar bozulmasın diye başkasının çocuklarını taşımaz, yalnız kendi
 * süs öğelerimizi sona ekleriz.
 */
export class KvElement extends Taban {
  #kontrol;
  #yaylar = [];

  connectedCallback() {
    if (this.#kontrol) return;
    this.#kontrol = new AbortController();
    this.mount();
    this.dataset.ready = '';
  }

  disconnectedCallback() {
    // Taşıma sırasında da çağrılır. Dinleyiciler gider, yeniden bağlanınca mount kurar.
    this.#kontrol?.abort();
    this.#kontrol = undefined;
    for (const yay of this.#yaylar) yay.stop();
    this.#yaylar = [];
    this.unmount();
    delete this.dataset.ready;
  }

  attributeChangedCallback(name, once, yeni) {
    if (this.#kontrol && once !== yeni) this.changed(name, yeni);
  }

  mount() {}
  unmount() {}
  changed() {}

  get signal() {
    return this.#kontrol?.signal;
  }

  /** Öğe sayfadan çıkınca kendiliğinden kalkan dinleyici. */
  on(target, type, fn, options) {
    target.addEventListener(type, fn, { signal: this.signal, ...options });
  }

  spring(value, onChange, options) {
    const yay = new Spring(value, onChange, { host: this, ...options });
    this.#yaylar.push(yay);
    return yay;
  }

  stretch(onChange, options) {
    const serit = new Stretch(onChange, { host: this, ...options });
    this.#yaylar.push(serit);
    return serit;
  }

  resize(fn, target = this) {
    const gozcu = new ResizeObserver(() => fn());
    gozcu.observe(target);
    this.signal.addEventListener('abort', () => gozcu.disconnect());
  }

  /** Süs öğesi: bir kez oluşturulur, yeniden bağlanınca aynısı kullanılır. */
  part(name, html = '', parent = this, tag = 'span') {
    let parca = parent.querySelector(`:scope > [data-kv-part="${name}"]`);
    if (!parca) {
      parca = document.createElement(tag);
      parca.dataset.kvPart = name;
      parca.setAttribute('aria-hidden', 'true');
      parca.innerHTML = html;
      parent.append(parca);
    }
    return parca;
  }

  number(name, fallback) {
    const deger = parseFloat(this.getAttribute(name));
    return Number.isFinite(deger) ? deger : fallback;
  }

  emit(type, detail, options) {
    return this.dispatchEvent(new CustomEvent(type, { bubbles: true, detail, ...options }));
  }
}

export function define(tag, sinif) {
  if (globalThis.customElements && !customElements.get(tag)) customElements.define(tag, sinif);
}

let sayac = 0;
export const uid = (on = 'kv') => `${on}-${++sayac}`;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
/** Lastik: ne kadar çekersen çek sınırı aşmaz, ama her zaman biraz daha gelir. */
export const rubber = (x, limit) => (x * limit) / (Math.abs(x) + limit);
