// Fare, parmak ve kalem için ortak sürükleme.

/**
 * @param {Element} oge
 * @param {{signal:AbortSignal, threshold?:number, can?:(e:PointerEvent)=>boolean,
 *   start?:Function, move:Function, end:Function}} ayar
 */
export function surukle(oge, { signal, threshold = 4, can = () => true, start, move, end }) {
  let aktif = null;

  oge.addEventListener('pointerdown', e => {
    if (aktif || e.button !== 0 || !can(e)) return;
    aktif = { id: e.pointerId, x: e.clientX, y: e.clientY, basladi: false, iz: [] };
  }, { signal });

  // Hareketi window'dan dinliyoruz: hızlı bir fare, daha ilk adımda küçük bir tutamağın dışına çıkar.
  window.addEventListener('pointermove', e => {
    if (e.pointerId !== aktif?.id) return;
    const dx = e.clientX - aktif.x;
    const dy = e.clientY - aktif.y;
    if (!aktif.basladi) {
      if (Math.hypot(dx, dy) < threshold) return;
      // Yakalamayı eşikten sonra yapıyoruz; yoksa düz tıklamalar da bize takılırdı.
      if (start?.({ dx, dy, event: e }) === false) { aktif = null; return; }
      aktif.basladi = true;
      oge.setPointerCapture(e.pointerId);
    }
    aktif.iz.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    while (aktif.iz.length > 2 && e.timeStamp - aktif.iz[0].t > 90) aktif.iz.shift();
    move({ dx, dy, event: e });
  }, { signal });

  const bitir = iptal => e => {
    if (e.pointerId !== aktif?.id) return;
    const a = aktif;
    aktif = null;
    if (!a.basladi) return;
    if (!iptal) {
      // Sürüklemenin sonundaki gerçek tıklama sayılmasın; end() içinde bizim yaptığımız click() geçsin.
      const yut = c => { if (c.isTrusted) { c.preventDefault(); c.stopPropagation(); } };
      oge.addEventListener('click', yut, { capture: true });
      setTimeout(() => oge.removeEventListener('click', yut, true), 0);
    }
    const ilk = a.iz[0];
    const son = a.iz.at(-1);
    const sure = Math.max((son.t - ilk.t) / 1000, 0.008);
    const durdu = e.timeStamp - son.t > 80; // bırakmadan önce bekletti
    end({
      dx: e.clientX - a.x,
      dy: e.clientY - a.y,
      vx: durdu ? 0 : (son.x - ilk.x) / sure,
      vy: durdu ? 0 : (son.y - ilk.y) / sure,
      cancelled: iptal,
      event: e,
    });
  };
  window.addEventListener('pointerup', bitir(false), { signal });
  window.addEventListener('pointercancel', bitir(true), { signal });
  // Resim ve bağlantıların tarayıcıya ait sürüklemesi bizimkini bölmesin.
  oge.addEventListener('dragstart', e => e.preventDefault(), { signal });
}
