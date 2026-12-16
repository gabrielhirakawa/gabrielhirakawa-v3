import frontMatter from 'front-matter';
import MarkdownIt from 'markdown-it/dist/markdown-it';

const files = require.context('!!raw-loader!./', true, /^\.\/[a-z0-9-]+\/(pt|en)\.md$/);
const images = require.context('./', true, /\.(png|jpe?g|webp|gif|avif)$/i);
const markdown = new MarkdownIt({ html: false });
const articles = new Map();

function imageUrl(slug, path) {
  if (/^https?:\/\//.test(path)) return path;
  return images('./' + slug + '/' + path.replace(/^\.\//, ''));
}

const renderImage = markdown.renderer.rules.image;
markdown.renderer.rules.image = (tokens, index, options, env, self) => {
  const token = tokens[index];
  token.attrSet('src', imageUrl(env.slug, token.attrGet('src')));
  return renderImage(tokens, index, options, env, self);
};

files.keys().forEach(path => {
  const [, slug, file] = path.split('/');
  const locale = file === 'en.md' ? 'en' : 'pt-BR';
  const { attributes, body } = frontMatter(files(path).default);
  const { title, date, excerpt, cover } = attributes;
  if (!title || !excerpt || !date || isNaN(Date.parse(date))) {
    throw new Error(path + ': confira title, excerpt e date.');
  }
  if (!articles.has(slug)) articles.set(slug, {});
  articles.get(slug)[locale] = {
    slug, locale, title, excerpt, date: new Date(date).toISOString().slice(0, 10),
    cover: cover && imageUrl(slug, cover),
    html: markdown.render(body, { slug })
  };
});

export function postsFor(locale) {
  return Array.from(articles.values(), versions => versions[locale] || versions['pt-BR'] || versions.en)
    .sort((a, b) => b.date.localeCompare(a.date));
}
