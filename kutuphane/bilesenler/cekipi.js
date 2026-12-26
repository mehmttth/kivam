import { KvElement, clamp, define } from '../cekirdek/oge.js';
import { surukle } from '../cekirdek/surukle.js';
import { calistir, durdur } from '../cekirdek/yay.js';
import { malzemeBul } from '../cekirdek/malzeme.js';
import { hareketAz } from '../cekirdek/tercih.js';

const PARCA = 9;
const DT = 1 / 120;
const EN_HIZLI = 7; // adım başına piksel

/**
 * Tavandan sarkan ip. Çekip bırakmak düğmeye basmaktır; klavye ve tıklama da çalışır.
 * <kv-cord length="90"><button aria-pressed="false" aria-label="Gece">…</button></kv-cord>
 * Olay: düğmenin kendi click olayı
 */
export class KvCord extends KvElement {
  static observedAttributes = ['length'];
  #tut = null;
  #artan = 0;
  #sakin = 0;

  get button() {
    return this.querySelector(':scope > button');
  }

  mount() {
    const d = this.button;
    if (!d) return;
    this.svg = this.part('rope', '<svg><path/></svg>');
    this.yol = this.svg.querySelector('path');
    this.changed();
    const git = ({ dx, dy }) => {
      const x = dx;
      const y = this.boy + dy;
      // İp esner ama sınırsız uzamaz.
      const r = Math.hypot(x, y) || 1;
      const enCok = this.boy + 64 * (1 - Math.exp(-Math.max(r - this.boy, 0) / 64));
      const k = Math.min(r, enCok) / r;
      this.#tut = { x: x * k, y: y * k };
      calistir(this);
    };
    surukle(d, {
      signal: this.signal,
      can: () => !d.disabled,
      move: git,
      end: ({ cancelled }) => {
        const cekis = this.#tut ? Math.hypot(this.#tut.x, this.#tut.y) - this.boy : 0;
        this.#tut = null;
        if (!cancelled && cekis > 18) d.click();
      },
    });
    this.on(d, 'click', e => {
      if (e.isTrusted) this.tug(); // tıklayınca da ip çekilmiş gibi oynar
    });
  }

  unmount() {
    durdur(this);
  }

  changed() {
    this.boy = this.uzun = this.number('length', 90);
    this.style.setProperty('--kv-length', `${this.boy}px`);
    this.dugumler = Array.from({ length: PARCA + 1 }, (_, i) => {
      const y = (this.boy * i) / PARCA;
      return { x: 0, y, ex: 0, ey: y };
    });
    this.#ciz();
  }

  /** İpi kendiliğinden çekip bırakır. */
  tug() {
    if (hareketAz()) return;
    const uc = this.dugumler.at(-1);
    uc.ey -= 5;
    uc.ex -= 1.6;
    calistir(this);
  }

  // Verlet: hız saklanmaz, iki konum arasındaki fark hızdır. Uzunluk kısıtı elle düzeltilir;
  // ip için yaydan daha kararlı.
  tick(dt) {
    this.#artan = Math.min(this.#artan + dt, 0.05);
    const { stiffness, damping, mass } = malzemeBul(this);
    const z = damping / (2 * Math.sqrt(stiffness * mass));
    const kalan = clamp(1 - z * 0.022, 0.95, 0.996);
    const n = this.dugumler;
    const uc = n.at(-1);
    let oynama = 0;
    while (this.#artan >= DT) {
      this.#artan -= DT;
      for (const p of n.slice(1)) {
        let vx = (p.x - p.ex) * kalan;
        let vy = (p.y - p.ey) * kalan;
        const v = Math.hypot(vx, vy);
        if (v > EN_HIZLI) { vx *= EN_HIZLI / v; vy *= EN_HIZLI / v; }
        [p.ex, p.ey] = [p.x, p.y];
        p.x += vx;
        p.y += vy + 2600 * DT * DT;
        oynama = Math.max(oynama, Math.abs(vx) + Math.abs(vy));
      }
      const tutulan = this.#tut;
      // Bırakınca gerilen ip bir anda değil, birkaç adımda toplanır; yoksa topuz tavana fırlar.
      const cekik = tutulan ? Math.hypot(tutulan.x, tutulan.y) : 0;
      this.uzun = Math.max(this.boy, cekik, this.boy + (this.uzun - this.boy) * 0.88);
      const aralik = this.uzun / PARCA;
      for (let tur = 0; tur < 14; tur++) {
        if (tutulan) Object.assign(uc, tutulan);
        for (let i = 0; i < PARCA; i++) {
          const a = n[i];
          const b = n[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const u = Math.hypot(dx, dy) || 0.001;
          const f = (u - aralik) / u;
          // Uçtaki topuz ağır: düzeltmenin çoğunu üstündeki düğüm alır.
          const pay = i === 0 ? 1 : i === PARCA - 1 ? 0.25 : 0.5;
          if (i > 0) { a.x += dx * f * (1 - pay); a.y += dy * f * (1 - pay); }
          b.x -= dx * f * pay;
          b.y -= dy * f * pay;
        }
      }
    }
    this.#ciz();
    this.#sakin = oynama < 0.03 && Math.abs(uc.x) < 0.4 && !this.#tut ? this.#sakin + 1 : 0;
    if (this.#sakin > 20 || (hareketAz() && !this.#tut)) {
      this.#sakin = 0;
      durdur(this);
      this.changed(); // tam dik duruşa getir
    }
  }

  #ciz() {
    const n = this.dugumler;
    let d = `M0 0`;
    for (let i = 1; i < n.length - 1; i++) {
      d += `Q${n[i].x.toFixed(1)} ${n[i].y.toFixed(1)} ${((n[i].x + n[i + 1].x) / 2).toFixed(1)} ${((n[i].y + n[i + 1].y) / 2).toFixed(1)}`;
    }
    const uc = n.at(-1);
    const on = n.at(-3);
    this.yol?.setAttribute('d', `${d}L${uc.x.toFixed(1)} ${uc.y.toFixed(1)}`);
    const aci = (Math.atan2(uc.x - on.x, uc.y - on.y) * -180) / Math.PI;
    this.button.style.transform = `translate(calc(-50% + ${uc.x}px), ${uc.y}px) rotate(${aci}deg)`;
  }
}
define('kv-cord', KvCord);
