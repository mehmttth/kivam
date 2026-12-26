import { KvElement, clamp, define, rubber } from '../cekirdek/oge.js';

/**
 * İki bölümün arasına gerilen zar. İmleç geçerken takılır, gerilir, kopup titrer.
 * Üst ve alt bölümün rengi: --kv-edge-up, --kv-edge-down
 * <kv-edge reach="90"></kv-edge>
 */
export class KvEdge extends KvElement {
  mount() {
    this.setAttribute('aria-hidden', 'true');
    this.svg = this.part('svg', '<svg><path/></svg>');
    this.yol = this.svg.querySelector('path');
    this.px = 0;
    this.y = this.spring(0, y => this.#ciz(y));
    this.#ciz(0);

    let onceki = null;
    let takili = false;
    const birak = () => {
      if (takili) this.y.to(0);
      takili = false;
    };
    this.on(document, 'pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = this.getBoundingClientRect();
      const y = e.clientY - r.top;
      const x = e.clientX - r.left;
      const icinde = x >= 0 && x <= r.width;
      const reach = this.number('reach', 90);
      if (!takili && icinde && onceki !== null && Math.sign(onceki) !== Math.sign(y)) takili = true;
      onceki = icinde ? y : null;
      if (!takili) return;
      if (!icinde || Math.abs(y) > reach) return birak();
      this.px = x;
      this.y.to(rubber(y, reach * 1.4));
    }, { passive: true });
    this.on(document.documentElement, 'pointerleave', birak);

    // Dokunmatikte imleç yok; onun yerine kaydırma hızı zarı titretir.
    let son = scrollY;
    this.on(window, 'scroll', () => {
      const fark = scrollY - son;
      son = scrollY;
      if (!matchMedia('(hover: none)').matches || Math.abs(fark) < 2) return;
      this.px = this.clientWidth / 2;
      this.y.to(0, { velocity: clamp(fark * 22, -700, 700) });
    }, { passive: true });
  }

  #ciz(y) {
    const w = this.clientWidth;
    const x = clamp(this.px, 0, w);
    const g = Math.min(w * 0.3, 260); // çekilen noktanın iki yana yayılımı
    this.yol.setAttribute('d', Math.abs(y) < 0.05 ? '' :
      `M${x - g} 0C${x - g * 0.45} 0 ${x - g * 0.4} ${y} ${x} ${y}S${x + g * 0.45} 0 ${x + g} 0Z`);
    this.yol.style.fill = y > 0 ? 'var(--kv-edge-up)' : 'var(--kv-edge-down)';
  }
}
define('kv-edge', KvEdge);
