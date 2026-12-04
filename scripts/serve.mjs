import http from 'node:http';
import {networkInterfaces} from 'node:os';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const types = { '.wav': 'audio/wav', '.mpeg': 'audio/mpeg', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8' };
export function serve(port = 5173, host = '127.0.0.1') {
  const server = http.createServer(async (req, res) => {
    try {
      const requestPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = path.resolve(root, '.' + (requestPath === '/' ? '/index.html' : requestPath));
      if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    } catch { res.writeHead(404); res.end('Arquivo não encontrado'); }
  });
  return new Promise((resolve,reject) => {server.once('error',reject);server.listen(port,host,()=>resolve(server));});
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const host=process.env.HOST||'0.0.0.0';
  const server = await serve(5173,host);
  console.log(`Prévia local: http://127.0.0.1:${server.address().port}`);
  if(host==='0.0.0.0')for(const entries of Object.values(networkInterfaces()))for(const entry of entries??[])if(entry.family==='IPv4'&&!entry.internal)console.log(`Mesma rede Wi-Fi: http://${entry.address}:${server.address().port}/#biblioteca`);
}
