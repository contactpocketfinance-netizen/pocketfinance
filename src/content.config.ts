import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * One sources page ("datasheet") per video, written as a YAML file in
 * src/content/datasheets/. See _template.yaml in that folder for the format.
 * Files starting with "_" are ignored.
 */
const datasheets = defineCollection({
  loader: glob({
    pattern: '**/[^_]*.{yaml,yml}',
    base: './src/content/datasheets',
    // The page lives at /sources/<YouTube video ID>, whatever the file is called.
    generateId: ({ data }) => String(data.videoId),
  }),
  schema: z.object({
    videoId: z
      .string()
      .regex(/^[A-Za-z0-9_-]{11}$/, 'Use the 11-character ID from the YouTube link, after "v="'),
    title: z.string(),
    published: z.coerce.date(),
    dataAsOf: z.coerce.date(),
    /** Drafts show while you run the site locally but are left out of the live site. */
    draft: z.boolean().default(false),
    /** One or two sentences for search results and link previews. */
    summary: z.string().optional(),
    /** Notes readers should see before the claims (prices on a given day, definitions). */
    notes: z.string().optional(),
    /** Where the data comes from and how the figures were worked out. */
    method: z.string().optional(),
    claims: z
      .array(
        z.object({
          label: z.enum(['sourced', 'quote', 'calculation', 'estimate']),
          /** The claim as the video makes it. */
          claim: z.string(),
          /** What the source actually says, and how it backs the claim. */
          detail: z.string().optional(),
          sources: z
            .array(z.object({ title: z.string(), url: z.url() }))
            .default([]),
        }),
      )
      .min(1),
  }),
});

export const collections = { datasheets };
