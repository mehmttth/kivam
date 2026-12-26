import { KvElement, clamp, define, uid } from '../cekirdek/oge.js';
import { calistir, durdur } from '../cekirdek/yay.js';
import { metin } from '../cekirdek/metin.js';

/**
 * Geri alınamayan işler için: basılı tutunca şurup dolar, dolunca onaylanır.
 * <kv-hold duration="900" hint="Silmek için basılı tut"><button>…</button></kv-hold>
 * Olay: kv-confirm
 */
export class KvHold extends KvElement {
  #tutuyor = false;
  #baslangic = 0;
  #tus = false;
  #hazir = 0;
  #zaman = 0;
  #ipucuZamani;

  get button() {
    return this.querySelector(':scope > button');
  }

  mount() {
    const d = this.button;
    if (!d) return;
    this.dolgu = this.part('fill', '', d);
    this.ipucu = this.part('hint');
    this.ipucu.removeAttribute('aria-hidden');
    this.ipucu.setAttribute('role', 'status');
    const hint = this.getAttribute('hint');
    if (hint) {
      const id = this.aciklama?.id ?? uid('kv-hold');
      this.aciklama = this.part('desc');
      Object.assign(this.aciklama, { id, hidden: true, textContent: hint });
      d.setAttribute('aria-describedby', id);
    }

    this.p = this.spring(0, p => this.#ciz(p), { precision: 0.002 });
    this.tepki = this.spring(0, p => {
      d.style.transform = p ? `scale(${1 + 0.05 * p}, ${1 - 0.16 * p})` : '';
    }, { precision: 0.002 });

    this.on(d, 'pointerdown', e => {
      if (e.button === 0) this.#basla();
    });
    this.on(window, 'pointerup', () => this.#birak());
    this.on(window, 'pointercancel', () => this.#birak());
    this.on(d, 'pointerleave', () => this.#birak());
    this.on(d, 'contextmenu', e => e.preventDefault()); // telefonda uzun basış menüsü
    this.on(d, 'keydown', e => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      this.#tus = true;
      if (!e.repeat) this.#basla();
    });
    this.on(d, 'keyup', () => this.#birak());
    this.on(d, 'blur', () => this.#birak());

    this.on(d, 'click', e => {
      e.preventDefault();
      e.stopPropagation();
      // Ekran okuyucular basılı tutamaz, yalnız "tıkla" gönderir (detail 0, tuş yok).
      // Onlar için iki adımlı onay: ilk tıklama hazırlar, ikincisi onaylar.
      const sanal = e.detail === 0 && !this.#tus;
      this.#tus = false;
      if (!sanal) return;
      if (e.timeStamp - this.#hazir < 5000) this.#onayla();
      else {
        this.#hazir = e.timeStamp;
        this.#soyle(metin.holdAgain, 5000);
      }
    }, { capture: true });
  }

  unmount() {
    durdur(this);
    clearTimeout(this.#ipucuZamani);
    this.#tutuyor = false;
  }

  tick() {
    // Dolum yay değil düz zamandır: kullanıcı ne kadar kaldığını kestirebilmeli.
    const sure = this.number('duration', 900);
    const p = clamp((performance.now() - this.#baslangic) / sure, 0, 1);
    this.p.value = p;
    this.p.velocity = 0;
    this.#ciz(p);
    this.tepki.set(p * 0.6);
    if (p >= 1) this.#onayla();
  }

  #basla() {
    if (this.#tutuyor || this.button.matches(':disabled, [aria-disabled="true"]')) return;
    this.#tutuyor = true;
    this.#zaman = performance.now();
    this.dolgu.textContent = '';
    this.dolgu.textContent = this.button.innerText; // ters renkli kopya, taşan yazıyı boyar
    this.p.stop();
    this.tepki.stop();
    // Yarıda bırakıp yeniden basınca kaldığı yerden dolsun.
    this.#baslangic = this.#zaman - clamp(this.p.value, 0, 1) * this.number('duration', 900);
    calistir(this);
  }

  #birak() {
    if (!this.#tutuyor) return;
    this.#tutuyor = false;
    durdur(this);
    this.p.to(0);
    this.tepki.to(0);
    const hint = this.getAttribute('hint');
    if (hint && performance.now() - this.#zaman < 350) this.#soyle(hint, 1800);
  }

  #onayla() {
    this.#tutuyor = false;
    this.#hazir = 0;
    durdur(this);
    this.#ciz(1);
    this.p.value = 1;
    this.ipucu.textContent = '';
    this.tepki.to(0, { velocity: 14 });
    this.emit('kv-confirm');
    setTimeout(() => this.isConnected && !this.#tutuyor && this.p.to(0), 420);
  }

  #soyle(yazi, sure) {
    clearTimeout(this.#ipucuZamani);
    this.ipucu.textContent = yazi;
    this.#ipucuZamani = setTimeout(() => { this.ipucu.textContent = ''; }, sure);
  }

  // Dolgunun ön yüzü dalgalı bir çokgen. Uçlarda dalga söner ki tam boş ve tam dolu düz olsun.
  #ciz(p) {
    if (p <= 0.001) {
      this.dolgu.style.clipPath = 'inset(0 100% 0 0)';
      return;
    }
    const t = performance.now() / 130;
    const boy = 5 * Math.sin(Math.PI * clamp(p, 0, 1));
    const n = 10;
    let yol = '0% 0%';
    for (let i = 0; i <= n; i++) {
      const y = i / n;
      const dalga = Math.sin(y * 6 + t) * boy + (y - 0.5) * boy * 1.6;
      yol += `, calc(${(p * 100).toFixed(2)}% + ${dalga.toFixed(2)}px) ${y * 100}%`;
    }
    this.dolgu.style.clipPath = `polygon(${yol}, 0% 100%)`;
  }
}
define('kv-hold', KvHold);
