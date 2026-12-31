// Serves the repository so viewer/ can load src/, test/ and node_modules/.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.bin': 'application/octet-stream',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.css': 'text/css; charset=utf-8',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.svg': 'image/svg+xml'
};

export function serve(port = 0) {
  return new Promise((ok, no) => {
    const s = http.createServer((q, r) => {
      const url = decodeURIComponent((q.url || '/').split('?')[0]);
      const rel = url === '/' ? '/viewer/index.html' : url;
      let f = path.normalize(path.join(root, rel.replace(/^([/\\])+/, '')));
      if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
        r.writeHead(404);
        return r.end('not found');
      }
      r.writeHead(200, {
        'content-type': TYPES[path.extname(f)] || 'application/octet-stream',
        'cache-control': 'no-cache',
        'content-length': fs.statSync(f).size
      });
      fs.createReadStream(f).pipe(r);
    });
    s.on('error', no);
    s.listen(port, '127.0.0.1', () => ok({ port: s.address().port, close: () => s.close() }));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { port } = await serve(+(process.env.PORT || 8124)).catch(() => serve(0));
  const url = `http://localhost:${port}/viewer/`;
  console.log('The viewer is running at', url, '\nClose this window to stop it.');
}
