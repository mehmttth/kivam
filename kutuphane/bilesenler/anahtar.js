import { KvElement, clamp, define } from '../cekirdek/oge.js';
import { surukle } from '../cekirdek/surukle.js';

/**
 * Topu bir yana uzayarak kayan anahtar. Sürüklenebilir.
 * <kv-switch><label><input type="checkbox" role="switch"> Etiket</label></kv-switch>
 * Olay: input'un kendi change olayı
 */
export class KvSwitch extends KvElement {
  get input() {
    return this.querySelector('input[type="checkbox"]');
  }

  mount() {
    const kutu = this.input;
    if (!kutu) return;
    this.serit = this.stretch((a, b) => {
      // Duvara çarpınca taşmak yerine sıkışsın.
      kutu.style.setProperty('--kv-a', clamp(a, 0, 0.8));
      kutu.style.setProperty('--kv-b', clamp(b, 0.2, 1));
    }, { precision: 0.002, tune: 1 });
    this.refresh(true);

    this.on(kutu, 'change', () => this.refresh());
    this.on(kutu.form ?? this, 'reset', () => setTimeout(() => this.refresh()));

    let ilk = 0;
    surukle(kutu, {
      signal: this.signal,
      can: () => !kutu.disabled,
      start: ({ dx, dy }) => {
        if (Math.abs(dy) > Math.abs(dx)) return false;
        ilk = kutu.checked ? 0.5 : 0;
      },
      move: ({ dx }) => {
        const p = clamp(ilk + dx / (kutu.offsetWidth - 8), 0, 0.5);
        this.serit.to(p, p + 0.5);
      },
      end: ({ dx, vx, cancelled }) => {
        const p = ilk + (dx + vx * 0.08) / (kutu.offsetWidth - 8);
        const yeni = cancelled ? kutu.checked : p > 0.25;
        if (yeni !== kutu.checked) {
          // click() kullanıyoruz: input ve change olaylarını tarayıcı kendisi üretir,
          // React'in onChange'i de bunu gerçek tıklama gibi görür.
          kutu.click();
        }
        this.refresh();
      },
    });
  }

  /** Kodla input.checked değiştirdiysen çağır; tarayıcı bu durumda olay göndermez. */
  refresh(aninda = false) {
    const p = this.input.checked ? 0.5 : 0;
    this.serit[aninda ? 'set' : 'to'](p, p + 0.5);
  }
}
define('kv-switch', KvSwitch);
