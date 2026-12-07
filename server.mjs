import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

import { json, reply, serveCatalog } from './catalog.mjs';
import { siteConfig } from './site-config.mjs';

const publicRoot = resolve(fileURLToPath(new URL('./public', import.meta.url)));
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;

  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start >= size || start > end) return null;
  return { start, end };
}

async function serveFile(request, response, path, status = 200) {
  const file = resolve(publicRoot, `.${path}`);
  const info = file.startsWith(publicRoot + sep) ? statSync(file, { throwIfNoEntry: false }) : undefined;
  if (!info?.isFile()) return json(request, response, { message: 'Not found' }, 404);

  const isAudio = path.startsWith('/objects/uploads/');
  const headers = {
    'Content-Type': isAudio ? 'audio/mpeg' : (mimeTypes[extname(file)] ?? 'application/octet-stream'),
    'Content-Length': info.size,
    'Cache-Control': path === '/index.html' ? 'no-cache' : 'public, max-age=3600',
    'Accept-Ranges': 'bytes',
  };
  let range;
  if (request.headers.range) {
    range = byteRange(request.headers.range, info.size);
    if (!range) {
      response.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
      return response.end();
    }
    status = 206;
    headers['Content-Length'] = range.end - range.start + 1;
    headers['Content-Range'] = `bytes ${range.start}-${range.end}/${info.size}`;
  }
  response.writeHead(status, headers);
  if (request.method === 'HEAD') return response.end();
  await pipeline(createReadStream(file, range), response);
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    const url = new URL(request.url, 'http://localhost');
    let path;
    try {
      path = decodeURIComponent(url.pathname);
    } catch (error) {
      if (error instanceof URIError) return json(request, response, { message: 'Invalid URL' }, 400);
      throw error;
    }
    if (path.includes('\\') || path.includes('\0') || path.split('/').includes('..')) {
      return json(request, response, { message: 'Invalid path' }, 400);
    }
    if (path.startsWith('/api/')) return serveCatalog(request, response, path, url.searchParams);
    if (!['GET', 'HEAD'].includes(request.method)) {
      return json(request, response, { message: 'Method not allowed' }, 405);
    }
    if (path === '/site-config.js') {
      return reply(request, response, 200, siteConfig(), mimeTypes['.js']);
    }
    if (path === '/personvern' || path === '/personvern/') {
      return await serveFile(request, response, '/personvern.html');
    }
    if (path === '/favicon.png' || path === '/index.html' || /^\/(?:assets|fonts|objects\/uploads)\//.test(path)) {
      return await serveFile(request, response, path);
    }
    const appRoute = /^\/(?:|artiklar\/?|om-oss\/?|(?:artikel|kategori)\/[^/]+\/?)$/.test(path);
    return await serveFile(request, response, '/index.html', appRoute ? 200 : 404);
  } catch (error) {
    if (error.code === 'ERR_STREAM_PREMATURE_CLOSE') return;
    console.error(error);
    if (response.headersSent) return response.destroy();
    return json(request, response, { message: 'Internal server error' }, 500);
  }
});

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 4317);
server.listen(port, host, () => {
  console.log(`Dhikr.no: http://${host}:${server.address().port}`);
});
