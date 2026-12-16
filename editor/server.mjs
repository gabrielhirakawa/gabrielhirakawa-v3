import { blogEnabled } from '../src/lib/features.mjs';
import { createHash, randomUUID } from 'node:crypto';
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';
import { build } from 'esbuild';

const dir = fileURLToPath(new URL('.', import.meta.url));
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const types = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
};
const hash = (value) => createHash('sha256').update(value).digest('hex');

function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}

function safe(path) {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  check(!stat?.isSymbolicLink(), 'Links simbólicos não são permitidos.');
  return stat;
}

function imagePath(folder, name) {
  check(
    /^[\w.-]+\.(png|jpe?g|webp|gif|avif)$/i.test(name),
    'Nome de imagem inválido.'
  );
  const path = join(folder, name);
  check(safe(path)?.isFile(), 'Imagem não encontrada.', 404);
  return path;
}

function readPost(folder, lang) {
  const file = join(folder, lang + '.md');
  if (!safe(file)) return null;
  const raw = readFileSync(file, 'utf8');
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n(?:\r?\n)?/.exec(raw);
  check(match, 'Cabeçalho Markdown inválido.');
  const doc = parseDocument(match[1]);
  check(!doc.errors.length, 'Cabeçalho YAML inválido.');
  return { doc, version: hash(raw), body: raw.slice(match[0].length) };
}

function list(root) {
  const posts = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || !slugPattern.test(entry.name)) continue;
    for (const lang of ['pt', 'en']) {
      const item = readPost(join(root, entry.name), lang);
      if (!item) continue;
      const { title, date, draft = false } = item.doc.toJS();
      posts.push({ slug: entry.name, lang, title, date, draft });
    }
  }
  return posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

function save(folder, lang, data) {
  const current = readPost(folder, lang);
  check(
    data.version === (current?.version ?? null),
    'O arquivo mudou em outra janela. Copie suas alterações e recarregue antes de continuar.',
    409
  );
  const { title, date, excerpt, tags, cover, draft, body } = data;
  check(
    typeof title === 'string' &&
      title.trim() &&
      typeof excerpt === 'string' &&
      excerpt.trim(),
    'Preencha o título e o resumo.'
  );
  check(
    typeof body === 'string' &&
      typeof draft === 'boolean' &&
      Array.isArray(tags) &&
      tags.every((tag) => typeof tag === 'string'),
    'Dados do artigo inválidos.'
  );
  check(
    /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date)),
    'Informe a data.'
  );
  if (cover) imagePath(folder, cover.replace(/^\.\//, ''));
  const doc = current?.doc ?? parseDocument('{}');
  if (!current) doc.contents.flow = false;
  const fields = { title, excerpt, draft };
  if (!String(doc.get('date')).startsWith(date)) fields.date = date;
  if (tags.length || doc.has('tags')) fields.tags = tags;
  if (cover) fields.cover = cover;
  else doc.delete('cover');
  for (const [key, value] of Object.entries(fields)) {
    if (JSON.stringify(doc.get(key)) !== JSON.stringify(value))
      doc.set(key, value);
  }
  const raw = '---\n' + doc.toString({ lineWidth: 0 }) + '---\n\n' + body;
  if (!existsSync(folder)) mkdirSync(folder);
  const file = join(folder, lang + '.md');
  const temp = join(folder, '.' + randomUUID() + '.tmp');
  writeFileSync(temp, raw, { flag: 'wx' });
  renameSync(temp, file);
  return { version: hash(raw) };
}

async function payload(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    check(size <= limit, 'Arquivo muito grande.', 413);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export function editorMiddleware(root) {
  return async function editor(req, res, next) {
    if (!req.url.startsWith('/editor')) return next();
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname !== '/editor' && !url.pathname.startsWith('/editor/'))
      return next();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    function send(type, body) {
      res.setHeader('Content-Type', type);
      res.end(body);
    }
    const json = (value) => send('application/json', JSON.stringify(value));
    try {
      const host = req.headers.host;
      check(
        /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) &&
          ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(
            req.socket.remoteAddress
          ),
        'Acesso apenas local.',
        403
      );
      const route = url.pathname;
      const get = req.method === 'GET';
      if (!get) {
        check(
          req.method === 'POST' &&
            req.headers.origin === 'http://' + host &&
            req.headers['x-local-editor'] === '1',
          'Origem inválida.',
          403
        );
      }
      if (get && (route === '/editor' || route === '/editor/')) {
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https:; frame-ancestors 'none'; base-uri 'none'"
        );
        return send(
          'text/html; charset=utf-8',
          readFileSync(join(dir, 'index.html'), 'utf8').replace(
            'id="real"', blogEnabled ? 'id="real"' : 'id="real" hidden'
          )
        );
      }
      if (get && route === '/editor/style.css')
        return send('text/css', readFileSync(join(dir, 'style.css')));
      if (get && route === '/editor/font.woff2')
        return send(
          'font/woff2',
          readFileSync(
            join(
              dir,
              '../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2'
            )
          )
        );
      if (get && route === '/editor/app.js') {
        const result = await build({
          entryPoints: [join(dir, 'app.ts')],
          bundle: true,
          write: false,
          format: 'esm',
        });
        return send('text/javascript', result.outputFiles[0].contents);
      }
      check(safe(root)?.isDirectory(), 'Pasta de posts ausente.');
      if (get && route === '/editor/list') return json(list(root));
      const slug = url.searchParams.get('slug');
      const lang = url.searchParams.get('lang');
      check(
        slug && slugPattern.test(slug) && ['pt', 'en'].includes(lang),
        'Endereço de artigo inválido.'
      );
      const folder = join(root, slug);
      if (!get && route === '/editor/image') {
        const bytes = await payload(req, 12 * 1024 * 1024);
        const sharp = (await import('sharp')).default;
        const info = await sharp(bytes)
          .metadata()
          .catch(() => null);
        check(
          info && ['png', 'jpeg', 'webp', 'gif', 'heif'].includes(info.format),
          'Use PNG, JPEG, WebP, GIF ou AVIF.'
        );
        check(safe(folder)?.isDirectory(), 'Salve o artigo primeiro.');
        const name =
          'imagem-' +
          hash(bytes).slice(0, 16) +
          '.' +
          (info.format === 'heif' ? 'avif' : info.format);
        const file = join(folder, name);
        if (!safe(file)) writeFileSync(file, bytes, { flag: 'wx' });
        return json({ path: './' + name });
      }
      if (get && route === '/editor/image') {
        safe(folder);
        const name = url.searchParams.get('name');
        return send(
          types[name.split('.').pop().toLowerCase()],
          readFileSync(imagePath(folder, name))
        );
      }
      check(route === '/editor/post', 'Página não encontrada.', 404);
      if (get) {
        safe(folder);
        const item = readPost(folder, lang);
        check(item, 'Artigo não encontrado.', 404);
        return json({
          ...item.doc.toJS(),
          body: item.body,
          version: item.version,
        });
      }
      const data = JSON.parse((await payload(req, 2 * 1024 * 1024)).toString());
      const dirInfo = safe(folder);
      if (data.version === null && !data.translation)
        check(!dirInfo, 'Já existe um artigo com esse endereço.', 409);
      if (data.translation)
        check(dirInfo?.isDirectory(), 'Artigo original não encontrado.');
      return json(save(folder, lang, data));
    } catch (error) {
      res.statusCode = error.status || 500;
      json({
        error: error.status
          ? error.message
          : 'Não foi possível acessar o artigo. Confira os arquivos.',
      });
    }
  };
}
