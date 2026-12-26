import { KvElement, clamp, define, uid } from '../cekirdek/oge.js';
import { Spring } from '../cekirdek/yay.js';

// Bütün sayfada tek balon var. Bir hedeften ötekine geçince kaybolup yeniden doğmaz, oraya sıçrar.
let balon;
let sahip = null;
let kapanis = 0;
let x, y, s;

function kur(host) {
  if (balon?.isConnected) return;
  balon = document.createElement('div');
  balon.className = 'kv-tip-bubble';
  balon.popover = 'manual';
  balon.setAttribute('aria-hidden', 'true'); // okunan metin aria-describedby ile hedefe bağlı
  document.body.append(balon);
  const ciz = () => {
    if (!s) return;
    const egim = clamp(x.velocity / 70, -16, 16);
    balon.style.transform =
      `translate(${x.value}px, ${y.value}px) translate(-50%, -100%) rotate(${egim}deg) scale(${Math.max(s.value, 0)})`;
  };
  x = new Spring(0, ciz, { host });
  y = new Spring(0, ciz, { host });
  s = new Spring(0, ciz, { host, precision: 0.004, tune: 1.4, onRest: () => {
    if (s?.target === 0 && balon.matches(':popover-open')) balon.hidePopover();
  } });
}

/** <kv-tip text="Kopyala"><button>…</button></kv-tip> */
export class KvTip extends KvElement {
  static observedAttributes = ['text'];
  #bekle;

  mount() {
    this.metin = this.part('text');
    this.metin.hidden = true;
    this.metin.id ||= uid('kv-tip');
    this.changed();
    const hedef = this.firstElementChild;
    if (hedef !== this.metin) hedef.setAttribute('aria-describedby', this.metin.id);

    this.on(this, 'pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      // Yakın zamanda bir ipucu açıksa beklemeden geç: kullanıcı araç çubuğunu tarıyor.
      const hemen = sahip || performance.now() - kapanis < 300;
      this.#bekle = setTimeout(() => this.show(), hemen ? 0 : 320);
    });
    this.on(this, 'pointerleave', () => this.hide());
    this.on(this, 'focusin', e => e.target.matches(':focus-visible') && this.show());
    this.on(this, 'focusout', () => this.hide());
    this.on(this, 'pointerdown', () => this.hide());
    this.on(document, 'keydown', e => e.key === 'Escape' && sahip === this && this.hide());
    this.on(window, 'scroll', () => sahip === this && this.hide(), { capture: true, passive: true });
  }

  unmount() {
    this.hide();
  }

  changed() {
    this.metin.textContent = this.getAttribute('text') ?? '';
    if (sahip === this) balon.textContent = this.metin.textContent;
  }

  show() {
    if (!this.isConnected) return;
    kur(this);
    x.host = y.host = s.host = this;
    const r = this.firstElementChild.getBoundingClientRect();
    balon.textContent = this.metin.textContent;
    const gorunur = balon.matches(':popover-open');
    if (!gorunur) balon.showPopover();
    const yari = balon.offsetWidth / 2 + 8;
    const altta = r.top < balon.offsetHeight + 16;
    const hx = clamp(r.left + r.width / 2, yari, Math.max(innerWidth - yari, yari));
    const hy = altta ? r.bottom + 10 + balon.offsetHeight : r.top - 10;
    if (gorunur) { x.to(hx); y.to(hy); } else { x.set(hx); y.set(hy); }
    s.to(1);
    sahip = this;
  }

  hide() {
    clearTimeout(this.#bekle);
    if (sahip !== this) return;
    sahip = null;
    kapanis = performance.now();
    // Bir an bekle: komşu hedefe geçiliyorsa o devralır.
    setTimeout(() => { if (!sahip) s.to(0); }, 60);
  }
}
define('kv-tip', KvTip);
