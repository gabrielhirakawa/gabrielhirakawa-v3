import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ base: './src/posts', pattern: '*/{pt,en}.md' }),
  schema: ({ image }) => z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    excerpt: z.string().min(1),
    cover: image().optional(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
