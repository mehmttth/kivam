import { KvElement, define } from '../cekirdek/oge.js';

/**
 * Açılan bölüm yığından kopar, komşularını iter.
 * <kv-accordion single><details><summary>…</summary><div>…</div></details> …</kv-accordion>
 */
export class KvAccordion extends KvElement {
  #durum = new WeakMap();

  get items() {
    return [...this.children].filter(c => c.tagName === 'DETAILS');
  }

  mount() {
    this.#durum = new WeakMap();
    for (const d of this.items) this.#yay(d);
    this.on(this, 'click', e => {
      const baslik = e.target.closest('summary');
      const d = baslik?.parentElement;
      if (d?.parentElement !== this || e.defaultPrevented) return;
      // Tarayıcı details'i bir anda açar; onun yerine boyu biz yürütüyoruz.
      e.preventDefault();
      this.toggle(d);
    });
    // Sayfada bul (Ctrl+F) kapalı bölümü kendisi açabilir; ona uy.
    this.on(this, 'toggle', e => {
      const d = e.target;
      if (d.parentElement !== this) return;
      const o = this.#yay(d);
      if (d.open && o.target === 0 && !o.moving) o.set(1);
    }, { capture: true });
  }

  #yay(d) {
    let o = this.#durum.get(d);
    if (o) return o;
    let boylar = null;
    o = this.spring(d.open ? 1 : 0, v => {
      const acik = Math.max(v, 0);
      d.style.setProperty('--kv-o', acik);
      if (boylar) d.style.height = `${boylar[0] + (boylar[1] - boylar[0]) * acik}px`;
    }, {
      precision: 0.002,
      onRest: () => {
        if (o?.target === 0) d.open = false;
        d.style.height = ''; // açıkken boy içeriğe bırakılır, içerik değişirse uyum sağlar
        boylar = null;
      },
    });
    o.olc = () => {
      d.style.height = '';
      const ek = d.offsetHeight - d.clientHeight; // kenarlıklar
      boylar = [d.querySelector('summary').offsetHeight + ek, d.offsetHeight];
    };
    d.style.setProperty('--kv-o', o.value);
    this.#durum.set(d, o);
    return o;
  }

  toggle(d, ac) {
    const o = this.#yay(d);
    const hedef = ac ?? o.target === 0;
    if (Number(hedef) === o.target) return;
    d.open = true; // kapanırken de içerik görünür kalmalı ki ölçülsün ve kaysın
    o.olc();
    o.onChange(o.value);
    d.toggleAttribute('data-closing', !hedef);
    o.to(hedef ? 1 : 0);
    if (hedef && this.hasAttribute('single')) {
      for (const oteki of this.items) if (oteki !== d && oteki.open) this.toggle(oteki, false);
    }
  }
}
define('kv-accordion', KvAccordion);
