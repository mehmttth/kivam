// Kütüphane ile site ayrı kalıyor mu? Kural sözde kalmasın diye test ediyoruz.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { malzemeCSS } from '../araclar/malzeme-css.mjs';

const kok = fileURLToPath(new URL('..', import.meta.url));
const dosyalar = (dizin, uzanti) => readdirSync(join(kok, dizin), { recursive: true })
  .map(String).filter(f => uzanti.test(f) && !f.includes('dist')).map(f => join(kok, dizin, f));
// Örnek kodlar şablon dizgilerinde durur; onların içindeki import satırları sayılmaz.
const aktarimlar = f => [...readFileSync(f, 'utf8').replace(/`(?:\\.|[^`\\])*`/g, '``').matchAll(/^(?:import|export)\s(?:[^'"`;=]*?\sfrom\s)?\s*['"]([^'"]+)['"]/gm)].map(m => m[1]);

test('kütüphane kendi klasörünün dışına uzanmaz, bağımlılığı yoktur', () => {
  const lib = join(kok, 'kutuphane') + sep;
  for (const f of dosyalar('kutuphane', /\.js$/)) {
    for (const yol of aktarimlar(f)) {
      assert.ok(yol.startsWith('.'), `${f} dış paket alıyor: ${yol}`);
      assert.ok(resolve(dirname(f), yol).startsWith(lib), `${f} dışarı uzanıyor: ${yol}`);
    }
  }
});

test('site kütüphaneye yalnız paket adıyla erişir', () => {
  for (const f of dosyalar('site', /\.js$/)) {
    for (const yol of aktarimlar(f)) {
      assert.ok(yol === 'kivam' || (yol.startsWith('.') && !yol.includes('kutuphane')), `${f}: ${yol}`);
    }
  }
});

test('site, kütüphanenin iç parçalarına stil yazmaz', () => {
  for (const f of dosyalar('site', /\.css$/)) assert.ok(!readFileSync(f, 'utf8').includes('data-kv-part'), f);
});

test('malzemeler.css çözücüyle aynı', () => {
  assert.equal(readFileSync(join(kok, 'kutuphane/stiller/malzemeler.css'), 'utf8').replace(/\r/g, ''), malzemeCSS());
});
