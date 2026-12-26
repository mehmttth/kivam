import { KvElement, clamp, define } from '../cekirdek/oge.js';

/**
 * Bastığın yerden ezilen düğme.
 * <kv-button variant="solid|soft|line" busy><button>…</button></kv-button>
 */
export class KvButton extends KvElement {
  static observedAttributes = ['busy'];
  #x = 0;

  get button() {
    return this.querySelector(':scope > :is(button, a)');
  }

  get busy() { return this.hasAttribute('busy'); }
  set busy(v) { this.toggleAttribute('busy', Boolean(v)); }

  mount() {
    // Basınç 0–1. Hacim korunsun diye boy kısalırken en genişler.
    this.basinc = this.spring(0, p => {
      const d = this.button;
      if (!d) return;
      d.style.transform = p === 0 ? '' :
        `scale(${1 + 0.035 * p}, ${1 - 0.13 * p}) rotate(${this.#x * 1.6 * p}deg)`;
      d.style.setProperty('--kv-press', clamp(p, 0, 1));
    }, { precision: 0.002, tune: 1.4 });

    const bas = x => {
      if (this.busy || this.button?.matches(':disabled')) return;
      this.#x = x;
      // Bastığın kenar çöksün diye dönme noktası karşı kenarda.
      this.button.style.transformOrigin = `${50 - x * 40}% 100%`;
      this.basinc.to(1);
    };
    const birak = () => this.basinc.target && this.basinc.to(0);

    this.on(this, 'pointerdown', e => {
      const r = this.button?.getBoundingClientRect();
      if (r) bas(clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1));
    });
    this.on(window, 'pointerup', birak);
    this.on(window, 'pointercancel', birak);
    this.on(this, 'keydown', e => {
      if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) bas(0);
    });
    this.on(this, 'keyup', birak);
    this.on(this, 'focusout', birak);

    // disabled yerine aria-disabled: iş sürerken odak düğmede kalır, form iki kez gitmez.
    this.on(this, 'click', e => {
      if (!this.busy) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, { capture: true });
    this.changed('busy');
  }

  changed() {
    const d = this.button;
    if (!d) return;
    if (this.busy) {
      d.setAttribute('aria-busy', 'true');
      d.setAttribute('aria-disabled', 'true');
    } else if (d.hasAttribute('aria-busy')) {
      d.removeAttribute('aria-busy');
      d.removeAttribute('aria-disabled');
    }
  }
}
define('kv-button', KvButton);
