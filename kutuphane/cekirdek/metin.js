// Kütüphanenin kendi yazdığı az sayıdaki metin. setText ile başka dile çevrilir.
export const metin = {
  close: 'Kapat',
  notifications: 'Bildirimler',
  holdAgain: 'Onaylamak için yeniden bas',
  sortLifted: (n, t) => `Taşınıyor. ${n}. sıra, toplam ${t}. Oklarla taşı, boşlukla bırak, Esc ile vazgeç.`,
  sortMoved: (n, t) => `${n}. sıra, toplam ${t}`,
  sortDropped: n => `${n}. sıraya bırakıldı`,
  sortCancelled: 'Taşımadan vazgeçildi',
  deckCard: (n, t) => `Kart ${n}, toplam ${t}`,
};

export function setText(yeni) {
  Object.assign(metin, yeni);
}

/** Ekran okuyucuya kısa duyuru. */
let bolge;
export function duyur(yazi) {
  if (!bolge?.isConnected) {
    bolge = document.createElement('div');
    bolge.className = 'kv-sr';
    bolge.setAttribute('aria-live', 'polite');
    document.body.append(bolge);
  }
  bolge.textContent = '';
  // Aynı metin üst üste gelirse de okunsun diye bir an boş bırakıyoruz.
  setTimeout(() => { bolge.textContent = yazi; }, 40);
}
