// CSS'teki yay eğrileri elle yazılmaz, JS'teki çözücüden üretilir.
// Böylece bir düğme (CSS) ile bir kart (JS) aynı malzemede aynı hareketi yapar.
import { materials, materialCSS } from '../kutuphane/cekirdek/malzeme.js';

export const malzemeCSS = () =>
  `/* Bu dosya üretilir: npm run derle. Sayıların kaynağı cekirdek/malzeme.js */\n${
    Object.keys(materials).map(materialCSS).join('\n')}\n`;
