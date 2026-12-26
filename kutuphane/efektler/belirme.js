import { KvElement, define } from '../cekirdek/oge.js';
import { curve, malzemeBul } from '../cekirdek/malzeme.js';
import { hareketAz } from '../cekirdek/tercih.js';

const BICIM = {
  rise: { transform: 'translateY(44px) scaleY(1.12)', opacity: 0, transformOrigin: '50% 0' },
  squash: { transform: 'scale(1.18, 0)', opacity: 1, transformOrigin: '50% 100%' },
  pour: { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-14px)', transformOrigin: '50% 0' },
};
const SON = { transform: 'none', opacity: 1, clipPath: 'inset(0 0 0% 0)' };

/**
 * Çocukları ekrana girince sırayla yerine oturur.
 * <kv-reveal effect="rise|squash|pour" stagger="60">…</kv-reveal>
 */
export class KvReveal extends KvElement {
  #oynayan = [];

  mount() {
    if (this.gorundu || hareketAz()) return;
    // İçeriği ancak burada gizliyoruz: JS yüklenmezse sayfa boş kalmaz.
    this.setAttribute('data-waiting', '');
    const gozcu = new IntersectionObserver(([g]) => {
      if (!g.isIntersecting) return;
      gozcu.disconnect();
      this.gorundu = true;
      this.play();
    }, { threshold: 0.15 });
    gozcu.observe(this);
    this.signal.addEventListener('abort', () => gozcu.disconnect());
  }

  play() {
    this.removeAttribute('data-waiting');
    for (const a of this.#oynayan) a.cancel();
    if (hareketAz()) return;
    const ad = this.getAttribute('effect');
    const bas = BICIM[ad] ?? BICIM.rise;
    const son = Object.fromEntries(Object.keys(bas).map(k => [k, k === 'transformOrigin' ? bas[k] : SON[k]]));
    const { easing, duration } = curve(malzemeBul(this));
    const ara = this.number('stagger', 60);
    // Tek seferlik hareket olduğu için kare kare hesap yerine WAAPI: işlemciyi değil ekran kartını yorar.
    this.#oynayan = [...this.children].map((c, i) =>
      c.animate([bas, son], { duration, easing, delay: i * ara, fill: 'backwards' }));
  }
}
define('kv-reveal', KvReveal);
