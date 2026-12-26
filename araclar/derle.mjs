// Üç iş: malzeme CSS'i, tek dosyalık dağıtım (dist), boyut raporu.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { malzemeCSS } from './malzeme-css.mjs';

const k = p => fileURLToPath(new URL(`../kutuphane/${p}`, import.meta.url));
await writeFile(k('stiller/malzemeler.css'), malzemeCSS());
await mkdir(k('dist'), { recursive: true });

const ortak = { bundle: true, minify: true, legalComments: 'none', target: ['chrome123', 'firefox128', 'safari17.4'] };
await build({ ...ortak, entryPoints: [k('index.js')], outfile: k('dist/kivam.min.js'), format: 'esm' });
await build({ ...ortak, entryPoints: [k('kivam.css')], outfile: k('dist/kivam.min.css') });

for (const f of ['kivam.min.js', 'kivam.min.css']) {
  const icerik = await readFile(k(`dist/${f}`));
  console.log(`${f}: ${(icerik.length / 1024).toFixed(1)} KB, gzip ${(gzipSync(icerik).length / 1024).toFixed(1)} KB`);
}
