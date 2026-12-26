// Malzemeler: bütün kütüphanenin hareket karakterini belirleyen üç sayı.
import { adim } from './yay.js';

export const materials = {
  akide: { stiffness: 900, damping: 50, mass: 1 }, // sert şeker: çabuk ve net
  lokum: { stiffness: 320, damping: 23, mass: 1 }, // yumuşak: hafifçe aşar
  jole: { stiffness: 260, damping: 8.5, mass: 1 }, // titrek: uzun sallanır
  bal: { stiffness: 140, damping: 28, mass: 1 }, // ağır: hiç aşmaz, akar
};

export const DEFAULT_MATERIAL = 'lokum';

/** Öğenin içinde bulunduğu malzeme: en yakın data-kivam atası, yoksa <html>, yoksa lokum. */
export function malzemeBul(oge) {
  const yakin = oge?.isConnected ? oge.closest('[data-kivam]') : null;
  const ad = (yakin ?? globalThis.document?.documentElement)?.dataset.kivam;
  return materials[ad] ?? materials[DEFAULT_MATERIAL];
}

/** Sayfanın ya da verilen bölümün malzemesini değiştirir. */
export function setMaterial(name, root = document.documentElement) {
  if (!materials[name]) throw new Error(`Kıvam: "${name}" adlı malzeme yok. Var olanlar: ${Object.keys(materials).join(', ')}`);
  root.dataset.kivam = name;
}

/**
 * Yayı CSS'in anladığı bir eğriye çevirir. linear() onlarca noktayı kabul ettiği
 * için, cubic-bezier'in çizemediği geri sekmeler de CSS geçişlerinde çalışır.
 */
export function curve(material) {
  const dt = 1 / 240;
  const yol = [];
  let x = -1;
  let v = 0;
  let sonHareket = 0;
  for (let i = 0; i < 240 * 4; i++) {
    yol.push(1 + x);
    if (Math.abs(x) > 0.004) sonHareket = i;
    [x, v] = adim(x, v, material, dt);
  }
  const adet = Math.min(56, Math.max(24, Math.round(sonHareket / 5)));
  const noktalar = Array.from({ length: adet + 1 }, (_, i) =>
    i === adet ? 1 : +yol[Math.round((sonHareket * i) / adet)].toFixed(3));
  return { easing: `linear(${noktalar.join(', ')})`, duration: Math.round(sonHareket * dt * 1000) };
}

/** Malzemenin CSS kuralı. stiller/malzemeler.css de bununla üretilir. */
export function materialCSS(name) {
  const { easing, duration } = curve(materials[name]);
  // :where özgüllüğü sıfırlar; yoksa :root, <html data-kivam> seçimini ezerdi.
  const kok = name === DEFAULT_MATERIAL ? ':where(:root), ' : '';
  return `${kok}[data-kivam="${name}"] {\n  --kv-time: ${duration}ms;\n  --kv-spring: ${easing};\n}`;
}

/** Kendi malzemeni ekler ya da var olanı değiştirir. */
export function defineMaterial(name, { stiffness, damping, mass = 1 }) {
  if (!/^[a-z][\w-]*$/i.test(name)) throw new Error('Kıvam: malzeme adı harfle başlamalı, boşluk içermemeli.');
  if (!(stiffness > 0 && damping > 0 && mass > 0)) throw new Error('Kıvam: stiffness, damping ve mass sıfırdan büyük olmalı.');
  materials[name] = { stiffness, damping, mass };
  let stil = document.querySelector(`style[data-kv-material="${name}"]`);
  if (!stil) {
    stil = document.createElement('style');
    stil.dataset.kvMaterial = name;
    document.head.append(stil);
  }
  stil.textContent = materialCSS(name);
}
