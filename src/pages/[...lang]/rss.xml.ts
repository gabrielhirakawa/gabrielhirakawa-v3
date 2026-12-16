import type { APIRoute } from 'astro';
import { blogEnabled } from '../../lib/features.mjs';
import { feed } from '../../lib/feed';

export function getStaticPaths() {
  return blogEnabled ? [{ params: { lang: undefined } }, { params: { lang: 'en' } }] : [];
}

export const GET: APIRoute = ({ site, params }) => feed(site!, params.lang === 'en' ? 'en' : 'pt');
