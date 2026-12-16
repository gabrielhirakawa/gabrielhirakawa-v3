import { blogEnabled } from '../src/lib/features.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const read = file => readFileSync(join('dist', file), 'utf8');
const sitemap = read('sitemap-0.xml');
const site = new URL(process.env.SITE_URL || 'https://gabrielhirakawa.com.br');
const urls = new Set();
const files = readdirSync('dist', {recursive:true}).filter(file => file.endsWith('index.html'));
for (const file of files) {
  const html = read(file);
  const path = '/' + file.replace(/\/?index\.html$/, '');
  const url = new URL(path, site).href;
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), file);
  assert.ok(sitemap.includes('<loc>' + url + '</loc>'), url);
  assert.match(html, /<h1[ >]/);
  assert.match(html, /<meta name="description" content="[^"]+"/);
  const image = html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.ok(existsSync(join('dist',new URL(image).pathname)), image);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1]);
  if (path.includes('/blog/')) {
    assert.equal(schema['@type'], 'BlogPosting');
    assert.ok(html.includes('<article'));
    assert.ok(read(path.startsWith('/en/') ? 'en/rss.xml' : 'rss.xml').includes(url));
  }
  if (!['/', '/en'].includes(path)) assert.ok(!html.includes('<astro-island '), file);
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const local = join('dist', new URL(href, site).pathname.slice(1));
    assert.ok(existsSync(local), href);
  }
  urls.add(path);
}
for (const path of ['/', '/en', '/sobre', '/about']) assert.ok(urls.has(path));
for (const prefix of ['', '/en']) {
  assert.equal(urls.has(prefix + '/blog'), blogEnabled);
  assert.equal(existsSync('dist' + prefix + '/rss.xml'), blogEnabled);
}
if (!blogEnabled) {
  assert.doesNotMatch(sitemap, /\/blog(\/|<)/);
  for (const file of [...files, '404.html']) {
    assert.doesNotMatch(read(file), /href="\/(en\/)?(blog|rss\.xml)(\/|")/);
  }
}
assert.match(read('404.html'), /noindex/);
assert.ok(read('robots.txt').includes(site.href + 'sitemap-index.xml'));
console.log('HTML, SEO, RSS e links locais verificados em ' + urls.size + ' páginas.');
