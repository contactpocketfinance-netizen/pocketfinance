import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { claimLabels, type ClaimLabel } from './site.config';

const labels = Object.keys(claimLabels) as [ClaimLabel, ...ClaimLabel[]];

/** Where a claim comes from: a web page, or another claim on the same page. */
const source = z.union([
  z.object({ title: z.string(), url: z.url() }),
  z.object({ title: z.string(), claim: z.number().int().positive() }),
]);

const claim = z.object({
  label: z.enum(labels),
  /** The claim as the video makes it. */
  claim: z.string(),
  /** The receipt: what the source actually says, with the key number in **bold** so it's highlighted. */
  detail: z.string().optional(),
  sources: z.array(source).default([]),
  /** A word in front of the sources, for example "See" when they're other claims on the page. */
  sourcesTitle: z.string().optional(),
  /** Shown instead of a source list when there's nothing to link. */
  sourceNote: z.string().optional(),
});

const chapter = z.object({
  title: z.string(),
  /** A line under the chapter's title, e.g. why it has no claims. */
  note: z.string().optional(),
  claims: z.array(claim).default([]),
});

/**
 * One receipts page ("datasheet") per video, written as a YAML file in
 * src/content/datasheets/. See _template.yaml in that folder for the format.
 * Files starting with "_" are ignored. A page lives at /receipts/<file name>.
 */
const datasheets = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{yaml,yml}', base: './src/content/datasheets' }),
  schema: z
    .object({
      title: z.string(),
      /** Leave out until the video is on YouTube. */
      videoId: z
        .string()
        .regex(/^[A-Za-z0-9_-]{11}$/, 'Use the 11-character ID from the YouTube link, after "v="')
        .optional(),
      /** The day the video came out. Leave out until then. */
      published: z.coerce.date().optional(),
      dataAsOf: z.coerce.date(),
      /** Drafts show while you run the site locally but are left out of the live site. */
      draft: z.boolean().default(false),
      /** One or two sentences for search results and link previews. */
      summary: z.string().optional(),
      /** A word or two stamped on the receipt at the top, e.g. "Still moving". */
      stamp: z.string().optional(),
      /** A note on the receipt at the top, e.g. why the figures could still change. */
      notice: z.string().optional(),
      /** Where the data comes from and how the figures were worked out. */
      method: z.string().optional(),
      /** Anything else readers should know (prices on a given day, definitions), shown under the method. */
      notes: z.string().optional(),
      /** The claims, chapter by chapter, in the order the video makes them... */
      chapters: z.array(chapter).optional(),
      /** ...or, for a video without chapters, one list of claims. */
      claims: z.array(claim).optional(),
    })
    .refine((d) => !(d.chapters && d.claims), {
      message: 'Use either "chapters" or "claims", not both',
    })
    .refine((d) => (d.chapters ?? [{ claims: d.claims ?? [] }]).some((c) => c.claims.length > 0), {
      message: 'Add at least one claim',
    }),
});

export const collections = { datasheets };
