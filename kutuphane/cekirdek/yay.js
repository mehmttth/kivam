// Yay çözücüsü. Kütüphanedeki her hareket buradan geçer.
import { malzemeBul } from './malzeme.js';
import { hareketAz } from './tercih.js';

/**
 * Sönümlü yayı dt saniye ilerletir. x: hedefe uzaklık, v: hız.
 * Kare kare toplamak yerine denklemin kesin çözümünü kullanıyoruz: böylece kare
 * hızı düşse de (30 Hz, arka plandan dönüş) yay patlamaz, hep aynı eğriyi çizer.
 */
export function adim(x, v, { stiffness, damping, mass = 1 }, dt) {
  const w = Math.sqrt(stiffness / mass);
  const z = damping / (2 * Math.sqrt(stiffness * mass)); // sönüm oranı
  if (z < 0.9999) { // hedefi aşıp geri döner
    const wd = w * Math.sqrt(1 - z * z);
    const e = Math.exp(-z * w * dt);
    const c = Math.cos(wd * dt);
    const s = Math.sin(wd * dt);
    const b = (v + z * w * x) / wd;
    const nx = e * (x * c + b * s);
    return [nx, -z * w * nx + e * wd * (b * c - x * s)];
  }
  if (z < 1.0001) { // tam sınırda
    const e = Math.exp(-w * dt);
    const b = v + w * x;
    return [e * (x + b * dt), e * (v - w * b * dt)];
  }
  const q = w * Math.sqrt(z * z - 1); // aşmadan, ağır ağır varır
  const r1 = -z * w + q;
  const r2 = -z * w - q;
  const a = (v - r2 * x) / (r1 - r2);
  const b = x - a;
  const e1 = a * Math.exp(r1 * dt);
  const e2 = b * Math.exp(r2 * dt);
  return [e1 + e2, e1 * r1 + e2 * r2];
}

// Bütün hareketler tek requestAnimationFrame döngüsünü paylaşır.
// Hareket eden bir şey kalmayınca döngü durur, sayfa boşta işlemci harcamaz.
const canli = new Set();
let kare = 0;
let son = 0;

function don(simdi) {
  const dt = Math.min(Math.max((simdi - son) / 1000, 0), 0.05);
  son = simdi;
  for (const oge of [...canli]) if (canli.has(oge)) oge.tick(dt);
  kare = canli.size ? requestAnimationFrame(don) : 0;
}

/** tick(dt) yöntemi olan bir nesneyi döngüye ekler. */
export function calistir(oge) {
  canli.add(oge);
  if (kare) return;
  son = performance.now();
  kare = requestAnimationFrame(don);
}

export function durdur(oge) {
  canli.delete(oge);
}

export class Spring {
  /**
   * @param {number} value başlangıç değeri
   * @param {(value:number, spring:Spring)=>void} onChange her karede çağrılır
   * @param {{host?:Element, tune?:number, precision?:number, onRest?:()=>void}} options
   *   host: malzeme bu öğenin en yakın data-kivam atasından okunur
   *   tune: malzemeye göre daha çevik (>1) ya da daha ağır (<1)
   *   precision: bu kadar yaklaşınca durur (piksel için .05, 0–1 arası için .001)
   */
  constructor(value = 0, onChange = () => {}, { host, tune = 1, precision = 0.05, onRest } = {}) {
    Object.assign(this, { value, target: value, velocity: 0, onChange, host, tune, precision, onRest });
  }

  get moving() {
    return canli.has(this);
  }

  /** Yeni hedefe gider. Yoldaysa hızını koruyarak yön değiştirir. */
  to(target, { velocity } = {}) {
    if (hareketAz()) return this.set(target);
    this.target = target;
    if (velocity !== undefined) this.velocity = velocity;
    const m = malzemeBul(this.host);
    // Sönüm karekökle ölçeklenir ki tune yalnız hızı değiştirsin, karakteri değil.
    this.m = { ...m, stiffness: m.stiffness * this.tune, damping: m.damping * Math.sqrt(this.tune) };
    calistir(this);
    return this;
  }

  /** Beklemeden o değere geçer. */
  set(value) {
    durdur(this);
    this.value = this.target = value;
    this.velocity = 0;
    this.onChange(value, this);
    this.onRest?.();
    return this;
  }

  stop() {
    durdur(this);
    this.velocity = 0;
    return this;
  }

  tick(dt) {
    const [x, v] = adim(this.value - this.target, this.velocity, this.m, dt);
    if (Math.abs(x) < this.precision && Math.abs(v) < this.precision * 12) {
      this.set(this.target);
      return;
    }
    this.value = this.target + x;
    this.velocity = v;
    this.onChange(this.value, this);
  }
}

/**
 * İki kenarlı şerit. Gidilen yöndeki kenar önden koşar, arkadaki geriden gelir;
 * aradaki fark uzama olarak görünür. Anahtar, bölmeli seçim ve menü bunu kullanır.
 */
export class Stretch {
  constructor(onChange, options) {
    const ciz = () => onChange(this.a.value, this.b.value);
    this.a = new Spring(0, ciz, options);
    this.b = new Spring(0, ciz, options);
  }

  to(a, b) {
    const yon = a + b - this.a.target - this.b.target;
    if (yon) {
      this.a.tune = yon < 0 ? 1.7 : 0.7;
      this.b.tune = yon > 0 ? 1.7 : 0.7;
    }
    this.a.to(a);
    this.b.to(b);
  }

  set(a, b) {
    this.a.set(a);
    this.b.set(b);
  }

  stop() {
    this.a.stop();
    this.b.stop();
  }
}
