import rss from '@astrojs/rss';
import { published, articlePath, type Language } from './posts';

export async function feed(site: URL, lang: Language) {
  const posts = (await published()).filter(post => post.id.endsWith('/' + lang));
  return rss({
    site, trailingSlash: false, title: 'Gabriel Hirakawa — Blog',
    description: lang === 'pt' ? 'Programação, tecnologia e carreira' : 'Programming, technology and careers',
    customData: '<language>' + lang + '</language>',
    items: posts.map(post => ({
      title: post.data.title, pubDate: post.data.date, description: post.data.excerpt,
      link: articlePath(post), categories: post.data.tags
    }))
  });
}
