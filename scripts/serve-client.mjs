// Portable static server for browser tests; requires only the existing Node runtime.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';

const root = resolve('.');
const resourcesRoot = resolve(root, 'src/main/resources/META-INF/resources');
const resourcePrefix = '/src/main/resources/META-INF/resources/';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const isPrefixedResource = pathname.startsWith(resourcePrefix);
    const isPublicResource = pathname === '/' || /^\/(?:assets|app|images|skills)(?:\/|$)/.test(pathname) || pathname === '/llms.txt' || pathname === '/favicon.ico';
    const base = isPrefixedResource || isPublicResource ? resourcesRoot : root;
    const resourcePath = isPrefixedResource
      ? pathname.slice(resourcePrefix.length)
      : pathname.replace(/^\/+/, '');
    const file = resolve(base, resourcePath || 'index.html');
    if (file !== base && !file.startsWith(base + sep)) { response.writeHead(403).end(); return; }
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(body);
  } catch { response.writeHead(404).end(); }
});
server.listen(4173, '127.0.0.1');
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
