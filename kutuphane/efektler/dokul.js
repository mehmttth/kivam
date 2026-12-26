import { clamp } from '../cekirdek/oge.js';
import { malzemeBul } from '../cekirdek/malzeme.js';
import { hareketAz } from '../cekirdek/tercih.js';

const SUTUN = 60;
const KARE = 32;

/**
 * Sayfadaki bir değişikliği (tema, sayfa, dil) yukarıdan şurup gibi dökerek gösterir.
 * View Transitions desteklenmiyorsa ya da hareket azaltılmışsa değişiklik hemen olur.
 * @param {() => void | Promise<void>} update DOM'u değiştiren işlev
 * @param {{from?: 'top'|'bottom'}} [options]
 */
export async function pour(update, { from = 'top' } = {}) {
  if (!document.startViewTransition || hareketAz() || document.hidden) return update();
  const kok = document.documentElement;
  kok.dataset.kvPour = '';
  const gecis = document.startViewTransition(update);
  pour.son = gecis;
  try {
    await gecis.ready;
    const { stiffness, damping, mass } = malzemeBul(kok);
    // Ağır malzeme ağır akar: süre yayın doğal frekansından geliyor.
    const w = Math.sqrt(stiffness / mass);
    const z = damping / (2 * Math.sqrt(stiffness * mass));
    const duration = clamp(420 + 5200 / w + z * 160, 560, 1150);
    kok.animate({ clipPath: kareler(from) }, { duration, easing: 'linear', pseudoElement: '::view-transition-new(root)' });
  } catch {
    // Geçiş atlandıysa (arka arkaya basma) güncelleme yine uygulanmıştır.
  }
  await gecis.finished.catch(() => {});
  if (pour.son === gecis) delete kok.dataset.kvPour;
}

// Her sütun biraz farklı anda akmaya başlar: ön yüz düz bir çizgi değil, damlalar olur.
function kareler(from) {
  const faz = Math.random() * 6;
  const gecikme = Array.from({ length: SUTUN + 1 }, (_, i) => {
    const x = i / SUTUN;
    return (Math.sin(x * 9 + faz) + Math.sin(x * 21 + faz * 2) * 0.55 + Math.sin(x * 4 - faz) * 0.8 + 2.35) / 4.7;
  });
  return Array.from({ length: KARE + 1 }, (_, k) => {
    const t = k / KARE;
    const uc = gecikme.map((g, i) => {
      const u = clamp((t - g * 0.42) / 0.58, 0, 1);
      const y = u * u * (3 - 2 * u) * 100; // yavaş başlar, hızlanır, yavaş biter
      return `${((i / SUTUN) * 100).toFixed(1)}% ${(from === 'top' ? y : 100 - y).toFixed(1)}%`;
    });
    const kenar = from === 'top' ? '0%' : '100%';
    return `polygon(0% ${kenar}, ${uc.join(', ')}, 100% ${kenar})`;
  });
}
