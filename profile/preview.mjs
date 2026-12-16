// Prévia local: mostra o README em claro e escuro na largura do GitHub.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url), port = Number(process.env.PORT ?? 4173);
const side = (md, th) => `<section class="${th}"><div>${md.replace(/<source[^>]*>/g, '').replace(/-light\.svg/g, `-${th}.svg`)}</div></section>`;
createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://x').pathname;
    if (path === '/') {
      const md = await readFile(new URL('README.md', root), 'utf8');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.end(`<!doctype html><meta charset="utf-8"><title>Prévia do perfil</title><style>body{margin:0;display:flex;flex-wrap:wrap}section{flex:1 0 894px;padding:24px 0;font:16px/1.5 sans-serif}section>div{width:846px;margin:auto}p{margin:0 0 16px}img{max-width:100%;vertical-align:middle}.light{background:#fff}.dark{background:#0d1117}</style>${side(md, 'dark')}${side(md, 'light')}`);
    }
    if (!/^\/profile\/cards\/[\w-]+\.svg$/.test(path)) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', 'image/svg+xml');
    res.end(await readFile(new URL(`.${path}`, root)));
  } catch { res.statusCode = 404; res.end(); }
}).listen(port, '127.0.0.1', () => console.log(`Prévia em http://localhost:${port}`));
