import { getCollection, type CollectionEntry } from 'astro:content';

export type Datasheet = CollectionEntry<'datasheets'>;
export type Claim = NonNullable<Datasheet['data']['claims']>[number];
export type NumberedClaim = Claim & { number: number };

/** A chapter of a receipts page, with its claims numbered across the whole page. */
export interface Chapter {
  title?: string;
  note?: string;
  claims: NumberedClaim[];
}

/** The day a receipts page's video came out, or until then the day its figures were checked. */
const dateOf = (d: Datasheet) => (d.data.published ?? d.data.dataAsOf).getTime();

/** Every receipts page that should be on the site, newest first. Drafts only show locally. */
export async function getDatasheets(): Promise<Datasheet[]> {
  const all = await getCollection('datasheets', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => dateOf(b) - dateOf(a));
}

/**
 * The number printed at the top of each receipts page: 1 for the oldest video,
 * 2 for the next, and so on. Drafts get theirs when they're published.
 */
export function receiptNumbers(sheets: Datasheet[]): Map<string, number> {
  const published = sheets
    .filter((s) => !s.data.draft)
    .sort((a, b) => dateOf(a) - dateOf(b) || a.id.localeCompare(b.id));
  return new Map(published.map((s, i) => [s.id, i + 1]));
}

/** Each video's receipts page, by YouTube video ID, for the receipt tucked into its pocket on the home page. */
export async function getSourcesPages(): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  for (const d of await getDatasheets()) {
    if (d.data.videoId) pages.set(d.data.videoId, `/receipts/${d.id}`);
  }
  return pages;
}

/**
 * The page's chapters, with the claims numbered 1, 2, 3... in order. A page
 * written without chapters is one chapter without a title.
 */
export function chaptersOf(sheet: Datasheet): Chapter[] {
  const { chapters, claims = [] } = sheet.data;
  let n = 0;
  const numbered = (chapters ?? [{ title: undefined, note: undefined, claims }]).map((c) => ({
    title: c.title,
    note: c.note,
    claims: c.claims.map((claim) => ({ ...claim, number: ++n })),
  }));

  // A link to another claim has to point at one that exists.
  for (const claim of numbered.flatMap((c) => c.claims)) {
    for (const s of claim.sources) {
      if ('claim' in s && s.claim > n) {
        throw new Error(`${sheet.filePath}: claim ${claim.number} links to claim ${s.claim}, but there are ${n} claims.`);
      }
    }
  }
  return numbered;
}

/** How many different web pages the claims link to. */
export function countSources(chapters: Chapter[]): number {
  const urls = new Set<string>();
  for (const claim of chapters.flatMap((c) => c.claims)) {
    for (const s of claim.sources) if ('url' in s) urls.add(s.url);
  }
  return urls.size;
}
