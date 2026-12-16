import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { editorMiddleware } from './server.mjs';

test('editor local salva artigos e imagens e recusa sobrescrita de edições externas', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'gh-editor-test-'));
  const server = createServer(editorMiddleware(root));
  t.after(() => {
    server.close();
    rmSync(root, { recursive: true, force: true });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const url = origin + '/editor/post?slug=exemplo&lang=pt';
  const send = (target, body, source = origin) =>
    fetch(target, {
      method: 'POST',
      headers: { origin: source, 'x-local-editor': '1' },
      body,
    });
  const post = {
    title: 'Teste',
    date: '2026-01-01',
    draft: true,
    body: '## Teste',
    version: null,
    excerpt: 'Descrição',
    tags: ['exemplo'],
  };
  const save = () => send(url, JSON.stringify(post));
  assert.equal(
    (await send(url, JSON.stringify(post), 'https://example.org')).status,
    403
  );
  assert.equal(
    (await send(url.replace('exemplo', '..'), JSON.stringify(post))).status,
    400
  );
  assert.equal((await save()).status, 200);
  assert.equal((await save()).status, 409);
  const image = url.replace('/post?', '/image?');
  const bytes = readFileSync(
    new URL('../public/favicon-32.png', import.meta.url)
  );
  const { path } = await (await send(image, bytes)).json();
  assert.match(path, /^\.\/imagem-[a-f0-9]+\.png$/);
  assert.deepEqual(
    Buffer.from(
      await (await fetch(image + '&name=' + path.slice(2))).arrayBuffer()
    ),
    bytes
  );
  const file = join(root, 'exemplo/pt.md');
  writeFileSync(
    file,
    readFileSync(file, 'utf8').replace(
      'date: 2026-01-01',
      'date: "2026-01-01T12:00:00Z"\nupdatedAt: "2026-12-01"'
    )
  );
  post.version = (await (await fetch(url)).json()).version;
  post.cover = path;
  post.body += '\n\n![Descrição](' + path + ')';
  post.draft = false;
  const saved = await save();
  assert.equal(saved.status, 200);
  post.version = (await saved.json()).version;
  const content = readFileSync(file, 'utf8');
  assert.match(content, /draft: false/);
  assert.match(content, /2026-01-01T12:00:00Z/);
  assert.match(content, /updatedAt: "2026-12-01"/);
  assert.ok(content.includes(post.body));
  post.draft = true;
  post.version = (await (await save()).json()).version;
  assert.match(readFileSync(file, 'utf8'), /draft: true/);
  writeFileSync(file, content);
  assert.equal((await save()).status, 409);
  assert.equal(readFileSync(file, 'utf8'), content);
});
