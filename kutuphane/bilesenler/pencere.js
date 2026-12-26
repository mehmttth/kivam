import { KvElement, clamp, define, lerp, rubber } from '../cekirdek/oge.js';
import { surukle } from '../cekirdek/surukle.js';

// Pencere açıkken sayfa kaymasın; kaybolan kaydırma çubuğunun yerini doldur ki düzen zıplamasın.
let kilit = 0;
let eskiStil;
function kilitle(ac) {
  const kok = document.documentElement;
  if (ac && kilit++ === 0) {
    const cubuk = innerWidth - kok.clientWidth;
    eskiStil = [kok.style.overflow, kok.style.paddingRight];
    kok.style.overflow = 'hidden';
    if (cubuk) kok.style.paddingRight = `${cubuk}px`;
  } else if (!ac && kilit > 0 && --kilit === 0) {
    [kok.style.overflow, kok.style.paddingRight] = eskiStil;
  }
}

/**
 * Onu açan düğmenin kendisi pencereye dönüşür. Tutamacından aşağı çekince kapanır.
 * <button data-kv-open="ayar">Aç</button>
 * <kv-sheet id="ayar"><dialog aria-labelledby="…"> … <button data-kv-close="tamam">…</dialog></kv-sheet>
 * Olay: kv-close, detail.value
 */
export class KvSheet extends KvElement {
  #kaynak = null;
  #son = null;
  #kapaniyor = false;
  #kilitli = false;
  #deger = '';

  get dialog() {
    return this.querySelector(':scope > dialog');
  }

  get isOpen() {
    return Boolean(this.dialog?.open) && !this.#kapaniyor;
  }

  mount() {
    const d = this.dialog;
    if (!d) return;
    const tutamac = this.part('grip', '', d);
    const ciz = () => this.#ciz();
    this.t = this.spring(0, ciz, { precision: 0.002, onRest: ciz });
    this.y = this.spring(0, ciz, { onRest: ciz });

    this.on(d, 'cancel', e => {
      if (e.target !== d) return;
      e.preventDefault();
      this.close();
    });
    this.on(d, 'close', () => this.#bitti());
    this.on(d, 'submit', e => {
      if (e.target.getAttribute('method') !== 'dialog') return;
      e.preventDefault();
      this.close(e.submitter?.value);
    });

    // Yazı seçerken imleç dışarı kayarsa kapanmasın: basış da dışarıda başlamış olmalı.
    const disarida = e => {
      const r = d.getBoundingClientRect();
      return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
    };
    let basis = false;
    this.on(d, 'pointerdown', e => { basis = disarida(e); });
    this.on(d, 'click', e => {
      if (basis && disarida(e) && !this.hasAttribute('persistent')) this.close();
      basis = false;
    });

    surukle(tutamac, {
      signal: this.signal,
      can: () => this.isOpen,
      move: ({ dy }) => this.y.to(dy > 0 ? dy : rubber(dy, 40)),
      end: ({ dy, vy, cancelled }) => {
        if (!cancelled && (dy > d.offsetHeight * 0.35 || vy > 700)) this.close();
        else this.y.to(0, { velocity: vy * 0.3 });
      },
    });
    this.on(window, 'resize', () => this.#olc());
  }

  unmount() {
    this.#kapaniyor = false;
    if (this.dialog?.open) this.dialog.close();
    this.#serbest();
  }

  /** @param {Element} [trigger] pencerenin içinden çıkacağı öğe */
  open(trigger = document.activeElement) {
    const d = this.dialog;
    if (!d || !this.t || this.isOpen) return;
    this.#kapaniyor = false;
    this.#deger = '';
    this.t.tune = 1;
    if (!d.open) {
      const uygun = trigger && trigger !== document.body && !d.contains(trigger);
      this.#kaynak = uygun ? trigger : null;
      this.#renk = uygun ? getComputedStyle(trigger).backgroundColor : '';
      d.showModal();
      kilitle(true);
      this.#kilitli = true;
      this.y.stop().value = 0;
      this.#olc();
      this.t.set(0);
    }
    this.t.to(1);
    this.y.to(0);
  }

  /** Pencere geldiği yere döner. value, kv-close olayında bildirilir. */
  close(value = '') {
    if (!this.isOpen) return;
    this.#deger = value;
    this.#kapaniyor = true;
    this.t.tune = 1.7; // çıkış girişten kısa: karar verildi, bekletme
    this.t.to(0);
  }

  #renk = '';

  #olc() {
    const d = this.dialog;
    if (!d?.open) return;
    const { transform, clipPath } = d.style;
    d.style.transform = d.style.clipPath = 'none';
    this.#son = d.getBoundingClientRect();
    this.#yaricap = parseFloat(getComputedStyle(d).borderTopLeftRadius) || 0;
    Object.assign(d.style, { transform, clipPath });
  }

  #yaricap = 0;

  #ciz() {
    const d = this.dialog;
    const son = this.#son;
    if (!d?.open || !son) return;
    const t = this.t.value;
    if (this.#kapaniyor && t < 0.03) {
      this.t.stop();
      d.close();
      return;
    }
    const duruyor = !this.t.moving && !this.y.moving && t === 1 && this.y.value === 0;
    if (duruyor) {
      for (const p of ['transform', 'clip-path', 'background-color']) d.style.removeProperty(p);
      d.style.setProperty('--kv-t', 1);
      d.style.setProperty('--kv-c', 1);
      return;
    }

    const kalan = 1 - t;
    const acik = clamp(t, 0, 1);
    let k = this.#kaynak?.isConnected ? this.#kaynak.getBoundingClientRect() : null;
    if (k && (!k.width || k.bottom < 0 || k.top > innerHeight)) k = null;
    let dx = 0;
    let dy = (innerHeight - son.top) * kalan;
    let kirp = 'none';
    if (k) {
      dx = (k.left + k.width / 2 - son.left - son.width / 2) * kalan;
      dy = (k.top + k.height / 2 - son.top - son.height / 2) * kalan;
      // Ölçeklemek yerine kırpıyoruz: içerik ezilmeden şekil büyür.
      const ix = Math.max(((son.width - k.width) / 2) * (1 - acik), 0);
      const iy = Math.max(((son.height - k.height) / 2) * (1 - acik), 0);
      kirp = acik < 1 ? `inset(${iy}px ${ix}px round ${lerp(k.height / 2, this.#yaricap, acik)}px)` : 'none';
      d.style.backgroundColor = this.#renk && acik < 1
        ? `color-mix(in oklab, var(--kv-surface) ${acik * 100}%, ${this.#renk})` : '';
    }
    const asma = 1 + Math.max(t - 1, 0) * 0.3;
    d.style.transform = `translate(${dx}px, ${dy + this.y.value}px) scale(${asma})`;
    d.style.clipPath = kirp;
    const cekis = clamp(this.y.value / son.height, 0, 1);
    d.style.setProperty('--kv-t', acik * (1 - cekis * 0.7));
    d.style.setProperty('--kv-c', clamp((t - 0.3) / 0.5, 0, 1));
  }

  #serbest() {
    if (!this.#kilitli) return;
    this.#kilitli = false;
    kilitle(false);
  }

  #bitti() {
    this.#kapaniyor = false;
    this.t.stop();
    this.y.stop();
    this.#serbest();
    this.emit('kv-close', { value: this.#deger });
  }
}
define('kv-sheet', KvSheet);

// Bir kez kurulan dinleyici: sonradan eklenen düğmeler de çalışır.
globalThis.document?.addEventListener('click', e => {
  if (e.defaultPrevented) return;
  const ac = e.target.closest?.('[data-kv-open]');
  if (ac) document.getElementById(ac.dataset.kvOpen)?.open?.(ac);
  const kapat = e.target.closest?.('[data-kv-close]');
  if (kapat) kapat.closest('kv-sheet')?.close(kapat.dataset.kvClose);
});
