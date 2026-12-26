import { bilesenler } from '../icerik/bilesenler.js';
import { efektler } from '../icerik/efektler.js';
import { calistir, kodKutusu, reactYap } from './kod.js';

export const hepsi = [...bilesenler, ...efektler];

/** Yan menü ve telefon menüsü aynı listeyi kullanır. */
export const listeHTML = () => [['Bileşenler', bilesenler], ['Efektler', efektler]].map(([ad, l]) =>
  `<h2>${ad}</h2><ul>${l.map(k => `<li><a href="#/${k.id}">${k.ad}</a></li>`).join('')}</ul>`).join('');

const kontrolHTML = (ad, k) => {
  if (k.tur === 'secim') {
    return `<div class="ayar"><span id="a-${ad}">${k.ad}</span><kv-segment aria-labelledby="a-${ad}">${
      Object.entries(k.secenekler).map(([v, yazi]) =>
        `<label><input type="radio" name="${ad}" value="${v}"${v === k.deger ? ' checked' : ''}>${yazi}</label>`).join('')}</kv-segment></div>`;
  }
  if (k.tur === 'anahtar') {
    return `<div class="ayar"><kv-switch><label><input type="checkbox" role="switch" name="${ad}"${k.deger ? ' checked' : ''}> ${k.ad}</label></kv-switch></div>`;
  }
  return `<div class="ayar"><span>${k.ad} <output>${yaz(k.deger, k)}</output></span>
    <kv-slider><input type="range" name="${ad}" min="${k.min}" max="${k.max}" step="${k.adim}" value="${k.deger}" aria-label="${k.ad}"></kv-slider></div>`;
};
const yaz = (v, k) => Number(v).toLocaleString('tr') + (k.ek ?? '');

const kacir = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const tablo = (baslik, satirlar, sutun) => satirlar?.length ? `<section><h2>${baslik}</h2>
  <div class="tablo-sar"><table><thead class="kv-sr"><tr>${sutun.map(s => `<th scope="col">${s}</th>`).join('')}</tr></thead>
  <tbody>${satirlar.map(([a, ...d]) => `<tr><th scope="row"><code>${kacir(a)}</code></th>${d.map(x => `<td>${kacir(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>` : '';

export function parcaSayfasi(yer, k) {
  const i = hepsi.indexOf(k);
  const [once, sonra] = [hepsi[i - 1], hepsi[i + 1]];
  const degerler = Object.fromEntries(Object.entries(k.kontroller ?? {}).map(([a, v]) => [a, v.deger]));

  yer.innerHTML = `
<div class="duzen">
  <nav class="yan" aria-label="Bileşenler ve efektler">${listeHTML()}</nav>
  <article class="parca">
    <h1>${k.ad}</h1>
    <p class="ozet">${k.ozet}</p>
    <div class="deneme${k.kontroller || k.tekrar ? '' : ' tek'}">
      <div class="sahne ornek ornek-${k.id}${k.genis ? ' genis' : ''}${k.buyuk ? ' buyuk' : ''}${k.kenar ? ' kenardan' : ''}"></div>
      ${k.kontroller || k.tekrar ? `<form class="ayarlar" aria-label="Ayarlar">
        ${Object.entries(k.kontroller ?? {}).map(([a, v]) => kontrolHTML(a, v)).join('')}
        ${k.tekrar ? '<kv-button variant="soft"><button type="button" class="tekrar">Yeniden oynat</button></kv-button>' : ''}
      </form>` : ''}
    </div>
    <section class="kodlar" aria-labelledby="kod-baslik">
      <div class="kod-ust"><h2 id="kod-baslik">Kullanım</h2>
        <kv-segment aria-label="Dil">
          <label><input type="radio" name="dil" value="html"${dil === 'html' ? ' checked' : ''}>HTML</label>
          <label><input type="radio" name="dil" value="react"${dil === 'react' ? ' checked' : ''}>React</label>
        </kv-segment></div>
      <div class="kod-yer"></div>
    </section>
    <div class="aciklama">
      <section><h2>Nasıl çalışıyor</h2><p>${k.nasil}</p></section>
      ${k.klavye ? `<section><h2>Klavye ve erişim</h2><p>${k.klavye}</p></section>` : ''}
    </div>
    ${tablo(k.etiket.endsWith('()') ? 'Seçenekler' : 'Öznitelikler', k.ozellikler, ['Ad', 'Tür', 'Açıklama'])}
    ${tablo('Olaylar', k.olaylar, ['Ad', 'Açıklama'])}
    ${tablo('Yöntemler', k.yontemler, ['Ad', 'Açıklama'])}
    <nav class="komsu" aria-label="Önceki ve sonraki">
      ${once ? `<a href="#/${once.id}" rel="prev">Önceki: ${once.ad}</a>` : '<span></span>'}
      ${sonra ? `<a href="#/${sonra.id}" rel="next">Sonraki: ${sonra.ad}</a>` : ''}
    </nav>
  </article>
</div>`;

  yer.querySelector(`.yan a[href="#/${k.id}"]`)?.setAttribute('aria-current', 'page');
  const sahne = yer.querySelector('.sahne');
  const kodYer = yer.querySelector('.kod-yer');
  sahne.innerHTML = k.html(degerler);
  if (k.js) calistir(k.js, sahne);

  const kodlariYaz = () => {
    const html = k.html(degerler);
    const kutular = dil === 'react'
      ? [kodKutusu(reactYap(k, html), 'js', 'Ornek.jsx')]
      : [kodKutusu(html, 'html', 'HTML'), ...(k.js ? [kodKutusu(k.js, 'js', 'JavaScript')] : [])];
    if (k.css) kutular.push(kodKutusu(k.css, 'css', 'CSS'));
    kodYer.replaceChildren(...kutular);
  };
  kodlariYaz();

  yer.querySelector('.kod-ust').addEventListener('change', e => {
    dil = e.target.value;
    kodlariYaz();
  });

  const form = yer.querySelector('.ayarlar');
  form?.addEventListener('submit', e => e.preventDefault());
  form?.addEventListener('input', e => {
    const { name, type, checked, value } = e.target;
    const kontrol = k.kontroller[name];
    if (!kontrol) return;
    degerler[name] = type === 'checkbox' ? checked : type === 'range' ? Number(value) : value;
    if (type === 'range') e.target.closest('.ayar').querySelector('output').textContent = yaz(value, kontrol);
    esitle(sahne, k, degerler);
    kodlariYaz();
  });
  yer.querySelector('.tekrar')?.addEventListener('click', () => sahne.querySelector(k.etiket).play());
}

let dil = 'html';

// Ayar değişince örneği baştan kurmak yerine yalnız öznitelikleri değiştiriyoruz:
// bileşenler canlı güncellenebiliyor, bunu da görmüş oluyorsun.
function esitle(sahne, k, degerler) {
  const kalip = document.createElement('template');
  kalip.innerHTML = k.html(degerler);
  const yeni = kalip.content.querySelector(k.etiket);
  const eski = sahne.querySelector(k.etiket);
  for (const ad of [...Object.keys(k.kontroller), 'suffix']) {
    const v = yeni.getAttribute(ad);
    if (v === null) eski.removeAttribute(ad);
    else if (eski.getAttribute(ad) !== v) eski.setAttribute(ad, v);
  }
  if (k.tekrar) eski.play();
}
