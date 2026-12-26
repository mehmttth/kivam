// Kod gösterimi: renklendirme, HTML → JSX çevirisi ve örnek betiği çalıştırma.

const kacir = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const boya = (tur, s) => `<span class="k-${tur}">${kacir(s)}</span>`;

// Tek geçişte sözcük türlerini ayırır. Küçük örnekler için yeterli, hazır bir araca gerek yok.
const KURAL = {
  html: /(?<yorum><!--[\s\S]*?-->)|(?<etiket><\/?[a-z][\w-]*|\/?>)|(?<dizgi>"[^"]*")|(?<ad>\b[a-z][\w-]*(?==))/g,
  js: /(?<yorum>\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(?<dizgi>'[^'\n]*'|`[^`]*`|"[^"\n]*")|(?<etiket><\/?[a-z][\w-]*|\/?>(?=\s*(?:\n|<|\{|$)))|(?<ad>\b(?:import|from|export|function|const|let|return|await|async|new|class)\b)/g,
  css: /(?<yorum>\/\*[\s\S]*?\*\/)|(?<ad>[\w-]+(?=\s*:)|--[\w-]+)|(?<dizgi>#[\da-f]{3,8}\b|\b\d+(?:px|ms|s)?\b)|(?<etiket>[.#]?[\w-]+(?=\s*\{))/g,
};

export function renklendir(kod, dil) {
  let son = 0;
  let html = '';
  for (const e of kod.matchAll(KURAL[dil] ?? KURAL.js)) {
    const [tur] = Object.entries(e.groups).find(([, v]) => v !== undefined);
    html += kacir(kod.slice(son, e.index)) + boya(tur, e[0]);
    son = e.index + e[0].length;
  }
  return html + kacir(kod.slice(son));
}

/** Kayıttaki HTML'i React 19 bileşenine çevirir. */
export function reactYap(kayit, html) {
  if (kayit.reactKod) return kayit.reactKod;
  let jsx = html
    .replace(/<input([^>]*)>/g, (_, o) => `<input${o
      .replace(/ checked/, ' defaultChecked')
      .replace(/(type="range".*) value=/, '$1 defaultValue=')
      .replace('autocomplete', 'autoComplete')} />`)
    .replace(/ class=/g, ' className=')
    .replace(/<(kv-[\w-]+)([^>]*)><\/\1>/g, '<$1$2 />');
  for (const [etiket, ek] of Object.entries(kayit.react?.ek ?? {})) {
    jsx = jsx.replace(`<${etiket}`, `<${etiket}\n  ${ek}\n `);
  }
  const kalip = document.createElement('template');
  kalip.innerHTML = html;
  if (kalip.content.children.length > 1) jsx = `<>\n${jsx.replace(/^(?=.)/gm, '  ')}\n</>`;
  const ust = ["import 'kivam';", "import 'kivam/css';"];
  if (kayit.react?.ust) ust[0] = kayit.react.ust;
  return `${ust.join('\n')}

export function Ornek() {
  return (
${jsx.replace(/^(?=.)/gm, '    ')}
  );
}`;
}

// Örnek betiği, ekranda yazan hâliyle çalışır. Tek ek: "document" sözcüğü sahneyle sınırlanır ki
// document.querySelector('kv-cord') sitenin kendi ipini değil örnektekini bulsun.
const sahneler = (globalThis.kivamSahneler = new Map());
let no = 0;

export function calistir(js, sahne) {
  const anahtar = ++no;
  sahneler.set(anahtar, {
    documentElement: document.documentElement,
    querySelector: s => sahne.querySelector(s),
    querySelectorAll: s => sahne.querySelectorAll(s),
  });
  const betik = document.createElement('script');
  betik.type = 'module';
  betik.textContent = `const document = kivamSahneler.get(${anahtar});\n${js}`;
  sahne.append(betik);
}

/** Başlıklı kod kutusu. */
export function kodKutusu(kod, dil, baslik) {
  const kutu = document.createElement('figure');
  kutu.className = 'kod';
  kutu.innerHTML = `<figcaption>${baslik}<button type="button"><kv-morph>Kopyala</kv-morph></button></figcaption>
    <pre tabindex="0"><code>${renklendir(kod, dil)}</code></pre>`;
  const dugme = kutu.querySelector('button');
  let zaman;
  dugme.addEventListener('click', async () => {
    const yazi = dugme.firstElementChild;
    try {
      await navigator.clipboard.writeText(kod);
      yazi.text = 'Kopyalandı';
    } catch {
      getSelection().selectAllChildren(kutu.querySelector('code'));
      yazi.text = 'Seçildi, Ctrl+C';
    }
    clearTimeout(zaman);
    zaman = setTimeout(() => { yazi.text = 'Kopyala'; }, 1800);
  });
  return kutu;
}
