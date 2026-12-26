import { KvElement, clamp, define } from '../cekirdek/oge.js';

/**
 * İmleç yaklaşınca ona doğru uzayan, uzaklaşınca kopup yerine dönen sarmalayıcı.
 * <kv-magnet strength="0.4" reach="70"><button>…</button></kv-magnet>
 */
export class KvMagnet extends KvElement {
  #cekili = false;

  mount() {
    const oge = this.firstElementChild;
    if (!oge) return;
    const ciz = () => {
      const x = this.x.value;
      const y = this.y.value;
      const u = Math.hypot(x, y);
      if (u < 0.05) { oge.style.transform = ''; return; }
      // Çekildiği yönde uzar, dik yönde incelir: döndür, ölçekle, geri döndür.
      const aci = Math.atan2(y, x);
      const s = clamp(u / 160, 0, 0.22);
      oge.style.transform = `translate(${x}px, ${y}px) rotate(${aci}rad) scale(${1 + s}, ${1 - s * 0.7}) rotate(${-aci}rad)`;
    };
    this.x = this.spring(0, ciz);
    this.y = this.spring(0, ciz);

    // Dokunmatikte imleç yok; çekim yalnız farede anlamlı.
    this.on(document, 'pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = this.getBoundingClientRect(); // kendisi kımıldamaz, içindeki kımıldar
      const dx = e.clientX - r.left - r.width / 2;
      const dy = e.clientY - r.top - r.height / 2;
      const uzak = Math.hypot(Math.max(Math.abs(dx) - r.width / 2, 0), Math.max(Math.abs(dy) - r.height / 2, 0));
      if (uzak < this.number('reach', 70)) {
        const g = this.number('strength', 0.4);
        this.#cekili = true;
        this.x.to(dx * g);
        this.y.to(dy * g);
      } else if (this.#cekili) this.#birak();
    }, { passive: true });
    this.on(document.documentElement, 'pointerleave', () => this.#cekili && this.#birak());
  }

  #birak() {
    this.#cekili = false;
    this.x.to(0);
    this.y.to(0);
  }
}
define('kv-magnet', KvMagnet);
