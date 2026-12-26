import { KvElement, clamp, define, rubber } from '../cekirdek/oge.js';

const TOPUZ = 28;

/**
 * Gergin ip gibi davranan kaydırıcı: yana sürükleyince değer değişir,
 * yukarı aşağı çekince ip gerilir ve bırakınca titrer.
 * <kv-slider bubble suffix=" %"><input type="range" aria-label="…"></kv-slider>
 */
export class KvSlider extends KvElement {
  static observedAttributes = ['suffix', 'bubble'];
  #en = 0;

  get input() {
    return this.querySelector('input[type="range"]');
  }

  mount() {
    const g = this.input;
    if (!g) return;
    this.ip = this.part('cord', '<svg><path/><path/></svg>');
    this.topuz = this.part('knob', '<span></span>');
    [this.sag, this.sol] = this.ip.querySelectorAll('path');
    this.balon = this.topuz.firstElementChild;

    const ciz = () => this.#ciz();
    this.x = this.spring(0, ciz, { tune: 3 });
    this.y = this.spring(0, ciz, { tune: 1.6 });
    this.resize(() => {
      this.#en = this.clientWidth;
      this.refresh(true);
    });
    this.#en = this.clientWidth;
    this.refresh(true);

    this.on(g, 'input', () => this.refresh());
    let tutuyor = null;
    this.on(g, 'pointerdown', e => {
      if (!g.disabled) tutuyor = e.pointerId;
      this.toggleAttribute('data-grab', !g.disabled);
    });
    this.on(window, 'pointermove', e => {
      if (e.pointerId !== tutuyor) return;
      const r = this.getBoundingClientRect();
      this.y.to(rubber(e.clientY - r.top - r.height / 2, 46));
    });
    const birak = e => {
      if (e.pointerId !== tutuyor) return;
      tutuyor = null;
      this.removeAttribute('data-grab');
      this.y.to(0);
    };
    this.on(window, 'pointerup', birak);
    this.on(window, 'pointercancel', birak);
  }

  changed() {
    this.refresh();
  }

  /** Kodla input.value değiştirdiysen çağır. */
  refresh(aninda = false) {
    const g = this.input;
    const min = Number(g.min || 0);
    const max = Number(g.max || 100);
    const oran = max > min ? clamp((g.valueAsNumber - min) / (max - min), 0, 1) : 0;
    this.balon.textContent = Number(g.value).toLocaleString(document.documentElement.lang || 'tr') + (this.getAttribute('suffix') ?? '');
    this.x[aninda ? 'set' : 'to'](TOPUZ / 2 + oran * Math.max(this.#en - TOPUZ, 0));
  }

  #ciz() {
    const x = clamp(this.x.value, TOPUZ / 2, Math.max(this.#en - TOPUZ / 2, TOPUZ / 2));
    const y = this.y.value;
    // Topuza iki yandan yatay varan iki eğri: ip kırılmaz, sarkar.
    const o = 24;
    const u = this.#en - 2;
    this.sol.setAttribute('d', `M2 ${o}C${x * 0.55} ${o} ${x * 0.5} ${o + y} ${x} ${o + y}`);
    this.sag.setAttribute('d', `M${x} ${o + y}C${x + (u - x) * 0.5} ${o + y} ${x + (u - x) * 0.45} ${o} ${u} ${o}`);
    // Hız arttıkça topuz gidiş yönünde uzar.
    const s = clamp(Math.abs(this.x.velocity) / 4000, 0, 0.28);
    this.topuz.style.transform = `translate(${x}px, ${y}px) scale(${1 + s}, ${1 - s})`;
    this.balon.style.transform = `translateX(-50%) rotate(${clamp(this.x.velocity / -90, -18, 18)}deg)`;
  }
}
define('kv-slider', KvSlider);
