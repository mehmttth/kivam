// Hareketi azaltma tercihi: işletim sistemi ayarı ya da <html data-motion="reduce">.
const sorgu = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export const hareketAz = () =>
  Boolean(sorgu?.matches) || globalThis.document?.documentElement.dataset.motion === 'reduce';
