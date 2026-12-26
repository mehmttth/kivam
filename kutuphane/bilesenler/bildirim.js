import { Spring } from '../cekirdek/yay.js';
import { surukle } from '../cekirdek/surukle.js';
import { duyur, metin } from '../cekirdek/metin.js';

const EN_COK = 4;
let bolge;
let yigin = []; // 0 en yeni
let acik = false;

function kur() {
  if (bolge?.isConnected) return;
  bolge = document.createElement('section');
  bolge.className = 'kv-toasts';
  bolge.popover = 'manual'; // en üst katman: z-index yarışına girmez
  bolge.setAttribute('aria-label', metin.notifications);
  const ac = v => () => { acik = v; diz(); };
  bolge.addEventListener('pointerenter', ac(true));
  bolge.addEventListener('pointerleave', ac(false));
  bolge.addEventListener('focusin', ac(true));
  bolge.addEventListener('focusout', e => { if (!bolge.contains(e.relatedTarget)) ac(false)(); });
  document.body.append(bolge);
}

// Kapalıyken üst üste, üzerine gelince yan yana.
function diz() {
  let y = 0;
  yigin.forEach((b, i) => {
    b.y.to(acik ? -y : -Math.min(i, 3) * 11);
    b.s.to(acik ? 1 : 1 - Math.min(i, 3) * 0.055);
    b.oge.style.zIndex = 100 - i;
    b.oge.toggleAttribute('data-behind', !acik && i > 0);
    y += b.oge.offsetHeight + 8;
  });
  bolge.style.height = acik ? `${y}px` : '';
}

/**
 * Kısa bildirim gösterir.
 * @param {string} message
 * @param {{duration?:number, action?:{label:string, onClick:()=>void}}} [options]
 *   duration 0 ise kendiliğinden kapanmaz
 * @returns {{close:()=>void}}
 */
export function toast(message, { duration = 5000, action } = {}) {
  kur();
  const oge = document.createElement('div');
  oge.className = 'kv-toast';
  const yazi = document.createElement('p');
  yazi.textContent = message;
  oge.append(yazi);
  if (action) {
    const d = document.createElement('button');
    d.type = 'button';
    d.textContent = action.label;
    d.addEventListener('click', () => { action.onClick?.(); kapat(); });
    oge.append(d);
  }
  const x = document.createElement('button');
  x.type = 'button';
  x.className = 'kv-toast-close';
  x.setAttribute('aria-label', metin.close);
  oge.append(x);

  const ciz = () => {
    if (!b.y) return;
    oge.style.transform = `translate(${b.x.value}px, ${b.y.value}px) scale(${b.s.value})`;
    oge.style.opacity = Math.max(0, 1 - Math.abs(b.x.value) / 260);
  };
  const b = { oge, kapat: (...a) => kapat(...a) };
  const x0 = new Spring(0, ciz, { host: bolge });
  const s0 = new Spring(1, ciz, { host: bolge, precision: 0.002 });
  b.y = new Spring(0, ciz, { host: bolge });
  b.x = x0;
  b.s = s0;

  bolge.prepend(oge);
  // Yeniden göstermek bölgeyi, sonradan açılmış pencerelerin de üstüne taşır.
  if (bolge.matches(':popover-open')) bolge.hidePopover();
  bolge.showPopover();
  b.y.set(oge.offsetHeight + 60);
  yigin.unshift(b);
  diz();
  duyur(action ? `${message}. ${action.label}` : message);

  let kapandi = false;
  function kapat(yon = 0, hiz = 0) {
    if (kapandi) return;
    kapandi = true;
    denetim.abort();
    clearInterval(sayac);
    const odakta = oge.contains(document.activeElement);
    yigin = yigin.filter(o => o !== b);
    diz();
    if (odakta) yigin[0]?.oge.querySelector('.kv-toast-close').focus();
    const bitir = () => {
      for (const yay of [b.x, b.y, b.s]) yay.stop();
      oge.remove();
      if (!yigin.length && bolge.matches(':popover-open')) { acik = false; bolge.hidePopover(); }
    };
    oge.inert = true;
    if (yon) b.x.to(yon * 420, { velocity: hiz });
    else {
      b.s.to(0.9);
      oge.style.transition = 'opacity .16s';
      requestAnimationFrame(() => { oge.style.opacity = 0; });
    }
    setTimeout(bitir, yon ? 320 : 170);
  }
  const denetim = new AbortController();
  x.addEventListener('click', () => kapat());
  surukle(oge, {
    signal: denetim.signal,
    move: ({ dx }) => b.x.set(dx),
    end: ({ dx, vx, cancelled }) => {
      if (!cancelled && (Math.abs(dx) > 90 || Math.abs(vx) > 500)) kapat(Math.sign(dx + vx * 0.1) || 1, vx);
      else b.x.to(0, { velocity: vx });
    },
  });

  // Süre, bildirim okunurken (üzerindeyken) ya da sekme arkadayken işlemez.
  let kalan = duration;
  const sayac = duration ? setInterval(() => {
    if (acik || document.hidden) return;
    kalan -= 200;
    if (kalan <= 0) kapat();
  }, 200) : 0;

  while (yigin.length > EN_COK) yigin.at(-1).kapat();
  return { close: () => kapat() };
}
