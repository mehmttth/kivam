import test from 'node:test';
import assert from 'node:assert/strict';
import { adim } from '../kutuphane/cekirdek/yay.js';
import { curve, materials } from '../kutuphane/cekirdek/malzeme.js';

const kos = (m, sure, dt) => {
  let [x, v] = [-1, 0];
  for (let i = 0; i < Math.round(sure / dt); i++) [x, v] = adim(x, v, m, dt);
  return x;
};

test('kare hızı sonucu değiştirmez', () => {
  for (const [ad, m] of Object.entries(materials)) {
    assert.ok(Math.abs(kos(m, 0.4, 1 / 240) - kos(m, 0.4, 1 / 20)) < 1e-9, ad);
  }
});

test('her malzeme hedefe varır', () => {
  for (const [ad, m] of Object.entries(materials)) assert.ok(Math.abs(kos(m, 4, 1 / 60)) < 1e-3, ad);
});

test('malzemeler sözünü tutar: bal aşmaz, jöle lokumdan, lokum akideden çok aşar', () => {
  const asma = m => {
    let [x, v, en] = [-1, 0, 0];
    for (let i = 0; i < 2000; i++) { [x, v] = adim(x, v, m, 1 / 500); en = Math.max(en, x); }
    return en;
  };
  const { akide, lokum, jole, bal } = materials;
  assert.ok(asma(bal) < 1e-6);
  assert.ok(asma(jole) > asma(lokum) && asma(lokum) > asma(akide));
});

test('sınırdaki sönüm komşularıyla uyumlu', () => {
  const k = 100; // kritik sönüm = 20
  const [a, b, c] = [19.9, 20, 20.1].map(damping => kos({ stiffness: k, damping, mass: 1 }, 0.2, 1 / 60));
  assert.ok(Math.abs(a - b) < 0.01 && Math.abs(b - c) < 0.01);
});

test('CSS eğrisi 0 ile başlar, 1 ile biter', () => {
  for (const m of Object.values(materials)) {
    const { easing, duration } = curve(m);
    const n = easing.slice(7, -1).split(', ').map(Number);
    assert.equal(n[0], 0);
    assert.equal(n.at(-1), 1);
    assert.ok(n.every(Number.isFinite) && duration > 50 && duration < 3000);
  }
});
