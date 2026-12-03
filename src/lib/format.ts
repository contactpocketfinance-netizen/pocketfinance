import { marked } from 'marked';

/** 8421 -> "8.4K", 123456 -> "123K", 1234567 -> "1.2M" */
export function formatViews(n: number): string {
  const digits = n >= 10_000 && n < 1_000_000 ? 0 : 1;
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: digits }).format(n);
}

/** "Dec 2, 2026" (UTC, so the date doesn't move with the visitor's time zone) */
export function formatShortDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** "December 2, 2026" */
export function formatLongDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Renders the simple Markdown used in datasheet files. The files are written
 * by the team and live in the repository, so their HTML is trusted.
 * External links open in a new tab.
 */
export function renderMarkdown(text: string | undefined, { inline = false } = {}): string {
  if (!text) return '';
  const html = inline ? (marked.parseInline(text.trim()) as string) : (marked.parse(text.trim()) as string);
  return html.replace(/<a href="(https?:\/\/[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
}
