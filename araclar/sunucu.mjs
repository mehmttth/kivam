// Dokümantasyon sitesini yerelde açar. Yalnız bu bilgisayardan erişilir.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const KOK = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.argv[2] || process.env.PORT || 5210);
const TUR = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.txt': 'text/plain',
};

createServer(async (istek, yanit) => {
  try {
    const url = new URL(istek.url, 'http://x');
    let yol = join(KOK, decodeURIComponent(url.pathname));
    if (!(yol + sep).startsWith(KOK)) throw new Error('klasör dışı');
    if ((await stat(yol)).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        yanit.writeHead(302, { location: `${url.pathname}/` }).end();
        return;
      }
      yol = join(yol, 'index.html');
    }
    const icerik = await readFile(yol);
    const tur = TUR[extname(yol)] ?? 'application/octet-stream';
    yanit.writeHead(200, {
      'content-type': /text|json|svg/.test(tur) ? `${tur}; charset=utf-8` : tur,
      'cache-control': 'no-cache',
    }).end(icerik);
  } catch {
    yanit.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Bulunamadı');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Kıvam: http://localhost:${PORT}/`));
