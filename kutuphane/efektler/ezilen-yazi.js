import { KvElement, clamp, define, lerp } from '../cekirdek/oge.js';

const ORNEK = [0, 0.25, 0.5, 0.75, 1];

/**
 * Parmağın altında yassılan yazı. Ezilen harf genişler, ötekiler daralıp uzar;
 * satırın toplam eni hiç değişmez.
 * wdth ekseni olan değişken fontlarda harfin gerçek çizimi değişir, ötekilerde ölçeklenir.
 * <kv-squish min="50" max="150" fit intro>Kıvam</kv-squish>
 */
export class KvSquish extends KvElement {
  static observedAttributes = ['min', 'max', 'fit'];
  #harfler = [];
  #en = 0;
  #basili = false;

  mount() {
    this.metin ??= this.textContent.trim();
    const okunan = document.createElement('span');
    okunan.className = 'kv-sr';
    okunan.textContent = this.metin;
    this.sahne = document.createElement('span');
    this.sahne.setAttribute('aria-hidden', 'true');
    this.sahne.dataset.kvPart = 'stage';
    this.replaceChildren(okunan, this.sahne);

    const giris = this.hasAttribute('intro');
    this.#harfler = [...this.metin].map((h, i) => {
      const dis = document.createElement('span');
      const ic = document.createElement('span');
      ic.textContent = h === ' ' ? '\u00a0' : h;
      dis.append(ic);
      this.sahne.append(dis);
      const harf = { dis, ic };
      const ciz = () => this.#ciz();
      harf.basinc = this.spring(0, ciz, { precision: 0.002 });
      harf.boy = this.spring(giris ? 0 : 1, ciz, { precision: 0.002 });
      if (giris) setTimeout(() => harf.boy.to(1), 120 + i * 70);
      return harf;
    });

    this.#olc();
    // Font geç gelirse ölçüler değişir.
    document.fonts?.ready.then(() => this.isConnected && this.#olc());
    this.on(document.fonts ?? this, 'loadingdone', () => this.#olc());
    this.resize(() => Math.abs(this.clientWidth - this.#kap) > 0.5 && this.#olc());

    this.on(this, 'pointermove', e => this.#bastir(e.clientX));
    this.on(this, 'pointerdown', e => { this.#basili = true; this.#bastir(e.clientX); });
    const birak = () => { this.#basili = false; };
    this.on(window, 'pointerup', e => {
      birak();
      if (e.pointerType !== 'mouse') this.release();
    });
    this.on(window, 'pointercancel', () => { birak(); this.release(); });
    this.on(this, 'pointerleave', () => this.release());
  }

  #kap = 0;

  changed() {
    this.#olc();
  }

  /** Yazıyı x noktasından bastırır (0–1, soldan sağa). */
  press(x, force = 1) {
    const r = this.sahne.getBoundingClientRect();
    this.#bastir(r.left + r.width * x, force);
  }

  release() {
    for (const h of this.#harfler) h.basinc.target && h.basinc.to(0);
  }

  #bastir(x, guc = this.#basili ? 1.25 : 0.85) {
    const genis = Math.max(this.#en * 0.15, 24);
    for (const h of this.#harfler) {
      const r = h.dis.getBoundingClientRect();
      const uzak = (x - r.left - r.width / 2) / genis;
      h.basinc.to(guc * Math.exp(-uzak * uzak));
    }
  }

  // Her harfin beş ayrı genişlikte kapladığı yeri bir kez ölçüp saklıyoruz;
  // böylece hareket sırasında tarayıcıya yerleşim hesaplatmak gerekmiyor.
  #olc() {
    if (!this.#harfler.length || !this.clientWidth) return;
    this.#kap = this.clientWidth;
    const min = this.number('min', 50);
    const max = this.number('max', 150);
    const punto = parseFloat(getComputedStyle(this.sahne).fontSize);
    for (const h of this.#harfler) {
      h.dis.style.width = '';
      h.ic.style.transform = '';
      h.olcu = [];
    }
    for (const f of ORNEK) {
      for (const h of this.#harfler) h.ic.style.fontVariationSettings = `"wdth" ${lerp(min, max, f)}`;
      for (const h of this.#harfler) h.olcu.push(h.ic.offsetWidth / punto);
    }
    // Harfler taban çizgisine basmalı; çizginin yeri fonttan fonta değişir, o yüzden ölçülür.
    const iz = document.createElement('i');
    iz.style.cssText = 'display:inline-block;width:0;height:0';
    const ilk = this.#harfler[0].dis;
    ilk.append(iz);
    const taban = iz.getBoundingClientRect().bottom - ilk.getBoundingClientRect().top;
    iz.remove();
    for (const h of this.#harfler) h.ic.style.transformOrigin = `0 ${(taban / punto).toFixed(4)}em`;

    const toplam = k => this.#harfler.reduce((t, h) => t + h.olcu[k], 0);
    this.eksenli = toplam(4) > toplam(0) * 1.1;
    if (!this.eksenli) for (const h of this.#harfler) h.olcu = ORNEK.map(f => h.olcu[2] * lerp(0.55, 1.45, f));
    this.aralik = [min, max];

    this.dogal = toplam(2);
    if (this.hasAttribute('fit')) {
      this.sahne.style.fontSize = `${this.clientWidth / this.dogal}px`;
      this.#en = this.clientWidth;
    } else {
      this.#en = this.dogal * punto;
    }
    this.#ciz();
  }

  #genislik(h, f) {
    const i = Math.min(Math.floor(f * 4), 3);
    return lerp(h.olcu[i], h.olcu[i + 1], f * 4 - i);
  }

  #ciz() {
    const hs = this.#harfler;
    if (!hs[0]?.olcu?.length || !hs.at(-1).boy) return;
    // Basılan harfler genişler; toplam en sabit kalsın diye hepsinden aynı pay düşülür.
    // O payı ikiye bölerek arıyoruz.
    const f = pay => hs.map(h => clamp(0.5 + h.basinc.value * 0.62 - pay, 0, 1));
    let a = -1;
    let b = 1.5;
    for (let i = 0; i < 18; i++) {
      const pay = (a + b) / 2;
      const t = f(pay).reduce((s, x, n) => s + this.#genislik(hs[n], x), 0);
      if (t > this.dogal) a = pay; else b = pay;
    }
    const punto = this.#en / this.dogal;
    f((a + b) / 2).forEach((x, n) => {
      const h = hs[n];
      const en = this.#genislik(h, x);
      const dogal = h.olcu[2];
      const boy = clamp((dogal / en) ** 0.8 - h.basinc.value * 0.12, 0.3, 1.6) * Math.max(h.boy.value, 0);
      h.dis.style.width = `${en * punto}px`;
      if (this.eksenli) {
        h.ic.style.fontVariationSettings = `"wdth" ${lerp(...this.aralik, x).toFixed(1)}`;
        h.ic.style.transform = `scaleY(${boy.toFixed(4)})`;
      } else {
        h.ic.style.transform = `scale(${(en / dogal).toFixed(4)}, ${boy.toFixed(4)})`;
      }
    });
  }
}
define('kv-squish', KvSquish);
