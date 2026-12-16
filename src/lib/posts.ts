import { blogEnabled } from './features.mjs';
import { getCollection, type CollectionEntry } from 'astro:content';

export type Language = 'pt' | 'en';
export type Post = CollectionEntry<'posts'>;

export async function listPosts(includeDrafts = false) {
  const posts = await getCollection('posts', entry => (includeDrafts && import.meta.env.DEV) || !entry.data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function articlePath(post: Post) {
  const [slug, lang] = post.id.split('/');
  return (lang === 'en' ? '/en/blog/' : '/blog/') + slug;
}

export function articlesFor(posts: Post[], lang: Language) {
  const ids = new Set(posts.map(post => post.id));
  return posts.filter(post => post.id.endsWith('/' + lang) ||
    !ids.has(post.id.split('/')[0] + '/' + lang));
}

export function dateLabel(date: Date, lang: Language) {
  return date.toLocaleDateString(lang === 'en' ? 'en' : 'pt-BR', {
    dateStyle: 'long', timeZone: 'UTC'
  });
}

export async function articlePaths(lang: Language) {
  if (!blogEnabled) return [];
  const posts = await listPosts(true);
  const ids = new Set(posts.map(post => post.id));
  return posts.filter(post => post.id.endsWith('/' + lang)).map(post => {
    const slug = post.id.split('/')[0];
    const translated = ids.has(slug + '/pt') && ids.has(slug + '/en');
    return { params: {slug}, props: {post, translated} };
  });
}
