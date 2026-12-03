import { site } from '../site.config';

export interface Video {
  id: string;
  title: string;
  published: Date;
  views?: number;
  url: string;
  /** Set on the placeholder videos shown in local development. */
  sample?: boolean;
}

export interface VideoFeed {
  videos: Video[];
  /** live = read from YouTube, sample = placeholders (local only), none = nothing to show. */
  status: 'live' | 'sample' | 'none';
  error?: string;
}

const FEED_BASE = 'https://www.youtube.com/feeds/videos.xml';
/** How long Cloudflare keeps a copy of the YouTube feed before asking again. */
const FEED_CACHE_SECONDS = 15 * 60;

/**
 * The channel's newest long-form videos, read from YouTube's public RSS feed
 * (no API key needed). The "UULF" playlist holds a channel's uploads without
 * Shorts; if YouTube doesn't serve it, fall back to the full channel feed and
 * drop the Shorts ourselves.
 */
export async function getLatestVideos(limit: number = site.latestCount): Promise<VideoFeed> {
  const channelId = site.youtube.channelId.trim();
  if (!channelId) {
    return import.meta.env.DEV
      ? { videos: sampleVideos(limit), status: 'sample' }
      : { videos: [], status: 'none', error: 'No YouTube channel ID set in src/site.config.ts' };
  }

  const longFormFeed = `${FEED_BASE}?playlist_id=UULF${channelId.replace(/^UC/, '')}`;
  const channelFeed = `${FEED_BASE}?channel_id=${channelId}`;

  try {
    let xml = await fetchFeed(longFormFeed);
    if (xml === null) xml = await fetchFeed(channelFeed);
    if (xml === null) throw new Error('YouTube did not return the feed');
    const videos = parseFeed(xml)
      .filter((v) => !v.url.includes('/shorts/'))
      .sort((a, b) => b.published.getTime() - a.published.getTime())
      .slice(0, limit);
    return { videos, status: 'live' };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error('Could not load the YouTube feed:', error);
    if (import.meta.env.DEV) return { videos: sampleVideos(limit), status: 'sample', error };
    return { videos: [], status: 'none', error };
  }
}

async function fetchFeed(url: string): Promise<string | null> {
  // `cf` is Cloudflare's own fetch option: it caches the feed at the edge,
  // so YouTube is asked about once every FEED_CACHE_SECONDS per location.
  const init = {
    headers: { accept: 'application/atom+xml, application/xml;q=0.9, */*;q=0.8' },
    // Keep good responses for FEED_CACHE_SECONDS and a "not found" for 5 minutes
    // (the Shorts-free feed is missing until a channel has a public video);
    // never keep other errors.
    cf: {
      cacheEverything: true,
      cacheTtlByStatus: { '200-299': FEED_CACHE_SECONDS, '404': 300, '400-403': -1, '405-599': -1 },
    },
  } as RequestInit;
  const res = await fetch(url, init);
  if (!res.ok) return null;
  const text = await res.text();
  return text.includes('<feed') ? text : null;
}

/** Reads the entries out of a YouTube Atom feed. */
export function parseFeed(xml: string): Video[] {
  const videos: Video[] = [];
  for (const entry of xml.split('<entry>').slice(1)) {
    const id = pick(entry, /<yt:videoId>([^<]+)<\/yt:videoId>/);
    const title = pick(entry, /<title>([^<]*)<\/title>/);
    const published = pick(entry, /<published>([^<]+)<\/published>/);
    if (!id || !title || !published) continue;
    const views = pick(entry, /<media:statistics[^>]*views="(\d+)"/);
    const url = pick(entry, /<link[^>]*rel="alternate"[^>]*href="([^"]+)"/) ?? `https://www.youtube.com/watch?v=${id}`;
    videos.push({
      id,
      title: decodeEntities(title),
      published: new Date(published),
      views: views ? Number(views) : undefined,
      url: decodeEntities(url),
    });
  }
  return videos;
}

function pick(text: string, re: RegExp): string | undefined {
  return re.exec(text)?.[1]?.trim();
}

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

export function thumbnailUrl(id: string, size: 'maxresdefault' | 'hqdefault' = 'maxresdefault'): string {
  return `https://i.ytimg.com/vi/${id}/${size}.jpg`;
}

export function watchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

/** Placeholder videos for local development, before the channel ID is set. */
function sampleVideos(limit: number): Video[] {
  const titles = [
    'Example: how a receipts page looks',
    'Every Central Bank Just Turned Against You',
    'Sample video title that runs a little longer, onto two lines',
    'Sample video title',
    'Another sample video',
    'One more sample video',
  ];
  const ids = ['EXAMPLE0001', 'SAMPLE00002', 'SAMPLE00003', 'SAMPLE00004', 'SAMPLE00005', 'SAMPLE00006'];
  const day = 24 * 60 * 60 * 1000;
  const start = Date.UTC(2026, 11, 2);
  return titles.slice(0, limit).map((title, i) => ({
    id: ids[i]!,
    title,
    published: new Date(start - i * day),
    views: Math.round(48_000 / (i + 1)),
    url: watchUrl(ids[i]!),
    sample: true,
  }));
}
