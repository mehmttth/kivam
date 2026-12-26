import { KvElement, clamp, define } from '../cekirdek/oge.js';
import { surukle } from '../cekirdek/surukle.js';
import { calistir, durdur } from '../cekirdek/yay.js';
import { duyur, metin } from '../cekirdek/metin.js';

/**
 * Sürükleyerek ya da klavyeyle sıralanan liste.
 * <kv-sort><ul><li><button data-kv-handle aria-label="Taşı"></button> …</li></ul></kv-sort>
 * Olay: kv-sort, detail { from, to, item }
 * manual: listeyi kütüphane değil sen (React, Vue) yeniden dizersin.
 */
export class KvSort extends KvElement {
  #yay = new WeakMap();
  #is = null; // süren taşıma
  #fare = null;

  get list() {
    return this.querySelector('ul, ol');
  }

  mount() {
    const liste = this.list;
    if (!liste) return;
    this.#yay = new WeakMap();
    const tutamak = e => e.target.closest('[data-kv-handle]');

    surukle(liste, {
      signal: this.signal,
      can: e => !this.#is && (liste.querySelector('[data-kv-handle]')
        ? tutamak(e) : !e.target.closest('button, a, input, select, textarea')),
      start: ({ event }) => {
        const li = [...liste.children].find(c => c.contains(event.target));
        if (!li) return false;
        this.#al(li);
        this.#is.kaydirma = scrollY;
        calistir(this);
      },
      move: ({ dy, event }) => {
        this.#fare = { dy, y: event.clientY };
        this.#tasi();
      },
      end: ({ cancelled }) => {
        durdur(this);
        this.#birak(cancelled);
      },
    });

    this.on(liste, 'keydown', e => {
      const t = tutamak(e);
      if (!t) return;
      const li = [...liste.children].find(c => c.contains(t));
      if (!this.#is) {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        this.#al(li);
        this.#is.klavye = t;
        duyur(metin.sortLifted(this.#is.from + 1, this.#is.ogeler.length));
      } else if (this.#is.klavye) {
        const { to, ogeler } = this.#is;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          this.#hedef(clamp(to + (e.key === 'ArrowDown' ? 1 : -1), 0, ogeler.length - 1));
          this.#yayla(li).y.to(this.#konum(this.#is.to));
          duyur(metin.sortMoved(this.#is.to + 1, ogeler.length));
        } else if (e.key === ' ' || e.key === 'Enter') {
          duyur(metin.sortDropped(to + 1));
          this.#birak(false);
        } else if (e.key === 'Escape') {
          duyur(metin.sortCancelled);
          this.#birak(true);
        } else return;
        e.preventDefault();
      }
    });
    this.on(liste, 'focusout', () => this.#is?.klavye && this.#birak(true));
  }

  unmount() {
    durdur(this);
    this.#is = null;
  }

  // Sürüklerken ekranın kenarına gelince sayfayı kaydır.
  tick(dt) {
    if (!this.#is || !this.#fare) return;
    const { y } = this.#fare;
    const hiz = y < 70 ? y - 70 : y > innerHeight - 70 ? y - innerHeight + 70 : 0;
    if (!hiz) return;
    window.scrollBy(0, hiz * 10 * dt);
    this.#tasi();
  }

  #yayla(li) {
    let k = this.#yay.get(li);
    if (!k) {
      const ciz = () => {
        if (!k) return;
        const t = k.kalkis.value;
        const bos = !k.y.value && !t;
        li.style.transform = bos ? '' : `translateY(${k.y.value}px) scale(${1 + t * 0.03}) rotate(${t * -1.2}deg)`;
      };
      k = { y: this.spring(0, ciz), kalkis: this.spring(0, ciz, { precision: 0.004 }) };
      this.#yay.set(li, k);
    }
    return k;
  }

  #al(li) {
    const ogeler = [...this.list.children];
    const from = ogeler.indexOf(li);
    // offsetTop, transform'dan etkilenmez: öğeler hareket ederken de gerçek yerlerini verir.
    const ust = ogeler.map(o => o.offsetTop);
    const boy = ogeler.map(o => o.offsetHeight);
    const ara = ogeler.length > 1 ? ust[1] - ust[0] - boy[0] : 0;
    this.#is = { li, ogeler, from, to: from, ust, boy, ara };
    li.setAttribute('data-lifted', '');
    this.#yayla(li).kalkis.to(1);
  }

  #tasi() {
    const { li, from, ust, boy, kaydirma } = this.#is;
    const dy = this.#fare.dy + scrollY - kaydirma;
    this.#yayla(li).y.set(dy);
    const orta = ust[from] + dy + boy[from] / 2;
    let to = from;
    while (to < ust.length - 1 && orta > ust[to + 1] + boy[to + 1] / 2) to++;
    while (to > 0 && orta < ust[to - 1] + boy[to - 1] / 2) to--;
    this.#hedef(to);
  }

  /** Taşınan öğenin, to. sıraya konunca kendi yerine göre uzaklığı. */
  #konum(to) {
    const { from, ust, boy } = this.#is;
    return to > from ? ust[to] + boy[to] - boy[from] - ust[from] : ust[to] - ust[from];
  }

  #hedef(to) {
    if (to === this.#is.to) return;
    const { from, ogeler, boy, ara } = this.#is;
    this.#is.to = to;
    const pay = boy[from] + ara;
    ogeler.forEach((o, i) => {
      if (i === from) return;
      const kay = i > from && i <= to ? -pay : i < from && i >= to ? pay : 0;
      this.#yayla(o).y.to(kay);
    });
  }

  #birak(vazgec) {
    const { li, ogeler, from, to, klavye } = this.#is;
    this.#is = null;
    this.#fare = null;
    li.removeAttribute('data-lifted');
    this.#yayla(li).kalkis.to(0);
    const once = new Map(ogeler.map(o => [o, o.offsetTop + this.#yayla(o).y.value]));

    // Önce yeni düzen kurulur, sonra her öğe göründüğü yerden yeni yerine yaylanır (FLIP).
    const yerles = () => {
      for (const o of ogeler) {
        if (!o.isConnected) continue;
        const { y } = this.#yayla(o);
        y.set(once.get(o) - o.offsetTop);
        y.to(0);
      }
      klavye?.focus();
    };
    if (vazgec || from === to) return yerles();
    const el = this.hasAttribute('manual');
    if (!el) ogeler[to][to > from ? 'after' : 'before'](li);
    this.emit('kv-sort', { from, to, item: li });
    if (el) requestAnimationFrame(yerles); // çatı DOM'u güncellesin
    else yerles();
  }
}
define('kv-sort', KvSort);
