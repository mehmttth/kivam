import { KvElement, clamp, define } from '../cekirdek/oge.js';
import { surukle } from '../cekirdek/surukle.js';

/**
 * Bölmeli seçim. Seçim lekesi bir bölmeden ötekine akar; parmakla da taşınır.
 * <kv-segment aria-label="Görünüm">
 *   <label><input type="radio" name="g" value="liste" checked>Liste</label> …
 * </kv-segment>
 * Olay: radyoların kendi change olayı
 */
export class KvSegment extends KvElement {
  get inputs() {
    return [...this.querySelectorAll('input[type="radio"]')];
  }

  get value() {
    return this.inputs.find(i => i.checked)?.value ?? null;
  }

  set value(v) {
    const hedef = this.inputs.find(i => i.value === String(v));
    if (hedef) hedef.checked = true;
    this.refresh();
  }

  mount() {
    if (!this.hasAttribute('role')) this.setAttribute('role', 'radiogroup');
    this.serit = this.stretch((a, b) => {
      this.style.setProperty('--kv-a', `${a}px`);
      this.style.setProperty('--kv-w', `${Math.max(b - a, 8)}px`);
    });
    this.refresh(true);
    this.resize(() => this.refresh(true));
    // Yazı tipi geç gelince kap aynı kalıp yalnız bölmeler değişebilir; onları da izle.
    for (const i of this.inputs) this.resize(() => this.refresh(true), i.closest('label'));
    this.on(this, 'change', () => this.refresh());

    surukle(this, {
      signal: this.signal,
      can: () => Boolean(this.value),
      start: ({ dx, dy }) => Math.abs(dx) > Math.abs(dy),
      move: ({ event }) => {
        const [a, b] = this.#kutu(this.#secili());
        const en = b - a;
        const r = this.getBoundingClientRect();
        const x = clamp(event.clientX - r.left - en / 2, 3, r.width - en - 3);
        this.serit.to(x, x + en);
      },
      end: ({ event, cancelled }) => {
        if (!cancelled) this.#enYakin(event.clientX)?.click();
        this.refresh();
      },
    });
  }

  #secili() {
    return this.inputs.find(i => i.checked)?.closest('label');
  }

  #kutu(etiket) {
    return etiket ? [etiket.offsetLeft, etiket.offsetLeft + etiket.offsetWidth] : [0, 0];
  }

  #enYakin(x) {
    let en = Infinity;
    let bulunan;
    for (const i of this.inputs) {
      if (i.disabled) continue;
      const r = i.closest('label').getBoundingClientRect();
      const uzak = Math.abs(r.left + r.width / 2 - x);
      if (uzak < en) [en, bulunan] = [uzak, i];
    }
    return bulunan;
  }

  /** Kodla checked değiştirdiysen çağır. */
  refresh(aninda = false) {
    const secili = this.#secili();
    this.toggleAttribute('data-empty', !secili);
    if (!secili?.offsetWidth) return;
    const kutu = this.#kutu(secili);
    // Boyut aynıyken gelen ResizeObserver çağrısı sürmekte olan hareketi kesmesin.
    if (aninda && this.serit.a.moving && this.serit.a.target === kutu[0] && this.serit.b.target === kutu[1]) return;
    this.serit[aninda ? 'set' : 'to'](...kutu);
  }
}
define('kv-segment', KvSegment);
