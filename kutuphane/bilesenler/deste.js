import { KvElement, clamp, define } from '../cekirdek/oge.js';
import { surukle } from '../cekirdek/surukle.js';
import { duyur, metin } from '../cekirdek/metin.js';

const EGIM = [0, -2.6, 2.2, -1.2];

/**
 * Üstteki kart fırlatılır, destenin altına girer.
 * <kv-deck aria-label="…"><article>…</article> …</kv-deck>
 * Olay: kv-change, detail { index, item }
 */
export class KvDeck extends KvElement {
  #kartlar = [];
  #yay = new Map();
  #ucan = null;

  mount() {
    this.#kartlar = [...this.children].filter(c => !c.dataset.kvPart);
    this.#yay.clear();
    if (!this.hasAttribute('tabindex')) this.tabIndex = 0;
    this.setAttribute('role', 'group');
    for (const kart of this.#kartlar) {
      const ciz = () => {
        const k = this.#yay.get(kart);
        if (!k) return;
        kart.style.transform =
          `translate(${k.x.value}px, ${k.y.value}px) rotate(${k.r.value + k.x.value * 0.045}deg) scale(${k.s.value})`;
        this.#izle(kart, k);
      };
      this.#yay.set(kart, {
        x: this.spring(0, ciz),
        y: this.spring(0, ciz),
        r: this.spring(0, ciz, { precision: 0.02 }),
        s: this.spring(1, ciz, { precision: 0.001 }),
      });
    }
    this.sira ??= this.#kartlar.map((_, i) => i);
    if (this.sira.length !== this.#kartlar.length) this.sira = this.#kartlar.map((_, i) => i);
    this.#diz(true);

    surukle(this, {
      signal: this.signal,
      can: e => !this.#ucan && this.#kartlar.length > 1 && this.#ust().contains(e.target),
      start: ({ dx, dy }) => Math.abs(dx) > Math.abs(dy),
      move: ({ dx, dy }) => {
        const k = this.#yay.get(this.#ust());
        k.x.set(dx);
        k.y.set(dy * 0.4);
      },
      end: ({ dx, vx, cancelled }) => {
        const k = this.#yay.get(this.#ust());
        const yon = Math.sign(dx + vx * 0.12) || 1;
        if (!cancelled && (Math.abs(dx) > this.offsetWidth * 0.32 || Math.abs(vx) > 450)) this.#at(yon, vx);
        else { k.x.to(0, { velocity: vx }); k.y.to(0); }
      },
    });
    this.on(this, 'keydown', e => {
      if (e.target !== this) return;
      if (e.key === 'ArrowRight') this.next();
      else if (e.key === 'ArrowLeft') this.prev();
      else return;
      e.preventDefault();
    });
  }

  get index() {
    return this.sira?.[0] ?? 0;
  }

  next() {
    if (!this.#ucan && this.#kartlar.length > 1) this.#at(1, 900, true);
  }

  prev() {
    if (this.#ucan || this.#kartlar.length < 2) return;
    // Tersine oynat: alttaki kart yandan çıkar, üste konur.
    const kart = this.#kartlar[this.sira.at(-1)];
    kart.style.opacity = 1;
    this.#ucan = { kart, geri: true, duyur: true };
    const k = this.#yay.get(kart);
    k.x.to(-this.offsetWidth * 1.1, { velocity: -900 });
    if (!k.x.moving) this.#kon();
  }

  #ust() {
    return this.#kartlar[this.sira[0]];
  }

  #at(yon, hiz, sesli = false) {
    const kart = this.#ust();
    this.#ucan = { kart, duyur: sesli };
    const k = this.#yay.get(kart);
    k.x.to(yon * this.offsetWidth * 1.1, { velocity: hiz });
    if (this.#ucan) this.#izle(kart, k);
    if (this.#ucan && !k.x.moving) this.#kon();
  }

  // Kart desteden tamamen çıkınca sıra değişir; öncesinde değişse alta girerken içinden geçerdi.
  #izle(kart, k) {
    if (this.#ucan?.kart === kart && Math.abs(k.x.value) > this.offsetWidth * 0.82) this.#kon();
  }

  #kon() {
    const { kart, geri, duyur: sesli } = this.#ucan;
    this.#ucan = null;
    if (kart.contains(document.activeElement)) this.focus({ preventScroll: true });
    if (geri) this.sira.unshift(this.sira.pop());
    else this.sira.push(this.sira.shift());
    this.#diz();
    const index = this.sira[0];
    if (sesli) duyur(metin.deckCard(index + 1, this.#kartlar.length));
    this.emit('kv-change', { index, item: this.#kartlar[index] });
  }

  #diz(aninda = false) {
    this.sira.forEach((n, i) => {
      const kart = this.#kartlar[n];
      const k = this.#yay.get(kart);
      const derin = clamp(i, 0, 3);
      const yaz = aninda ? 'set' : 'to';
      kart.style.zIndex = this.#kartlar.length - i;
      kart.style.opacity = i > 3 ? 0 : 1;
      kart.inert = i > 0;
      k.x[yaz](0);
      k.y[yaz](derin * 11);
      k.s[yaz](1 - derin * 0.055);
      k.r[yaz](EGIM[derin]);
    });
  }
}
define('kv-deck', KvDeck);
