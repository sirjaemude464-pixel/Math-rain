import { readFile } from 'node:fs/promises';
import http from 'node:http';
import { extname, join, normalize } from 'node:path';

const base = '/Math-rain/';
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
};

http
  .createServer(async (req, res) => {
    const path = new URL(req.url ?? '/', 'http://x').pathname;
    if (!path.startsWith(base)) {
      res.writeHead(404).end();
      return;
    }
    const file = normalize('/' + path.slice(base.length));
    const name = file === '/' ? 'index.html' : file;
    try {
      const body = await readFile(join('dist', name));
      res.writeHead(200, { 'Content-Type': types[extname(name)] ?? '' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': types['.html'] });
      res.end(await readFile('dist/404.html'));
    }
  })
  .listen(4173);
