/**
 * When a video came out, in plain words: "Today", "Yesterday", the day of the
 * week for the rest of the past week ("Wednesday"), then the date ("Dec 4",
 * with the year if it isn't this year).
 *
 * The days are counted in `timeZone`, or in the visitor's own time zone when
 * it's left out (in the browser).
 */
export function whenLabel(published: Date, now: Date, timeZone?: string): string {
  const days = Math.round((dayNumber(now, timeZone) - dayNumber(published, timeZone)) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone }).format(published);
  const year = (d: Date) => new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone }).format(d);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: year(published) === year(now) ? undefined : 'numeric',
    timeZone,
  }).format(published);
}

/** Midnight UTC on the calendar day `d` falls on in `timeZone`, so two days can be counted apart. */
function dayNumber(d: Date, timeZone?: string): number {
  const parts = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone })
    .formatToParts(d)
    .reduce<Record<string, number>>((all, p) => ({ ...all, [p.type]: Number(p.value) }), {});
  return Date.UTC(parts.year!, parts.month! - 1, parts.day!);
}
