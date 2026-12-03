import { getCollection, type CollectionEntry } from 'astro:content';

export type Datasheet = CollectionEntry<'datasheets'>;

/** Every sources page that should be on the site, newest video first. Drafts only show locally. */
export async function getDatasheets(): Promise<Datasheet[]> {
  const all = await getCollection('datasheets', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.published.getTime() - a.data.published.getTime());
}

/** The video IDs that have a sources page, for the "See sources" buttons. */
export async function getDatasheetIds(): Promise<Set<string>> {
  return new Set((await getDatasheets()).map((d) => d.data.videoId));
}
