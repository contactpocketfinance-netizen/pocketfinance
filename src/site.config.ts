/**
 * Everything you'd want to change about the site without touching a page:
 * the name, the copy on the home page, the YouTube channel and the links.
 */
/** The slogan: the home page headline and the browser tab title. */
const slogan = 'All things finance, in your pocket.';

/** What Pocket Finance is. Shown under the headline, in search results and in link previews. */
const description =
  "Here at Pocket Finance we dive deep into what's going on in the financial and political world, and break it down for you.";

export const site = {
  name: 'Pocket Finance',
  url: 'https://pocketfinance.online',
  host: 'Summer',

  tagline: slogan,
  description,

  hero: {
    /**
     * Small label above the title, like the pill on the YouTube banner. On phones it sits
     * above "Fresh Out of the Pocket" instead. Leave empty for none.
     */
    eyebrow: 'New Uploads Daily',
    title: slogan,
    // Words in the title to highlight. Leave empty for no highlight.
    highlight: 'in your pocket.',
    // The first word here (it must be in the title) takes turns with the others,
    // in this order. Leave the list empty to keep the title still.
    rotate: ['finance', 'stocks', 'markets', 'investing', 'crypto', 'politics', 'business'],
    intro: `${description} Every number we use comes with its source, so you can check it yourself.`,
  },

  youtube: {
    handle: '@PocketFinanceOfficial',
    // Where the home page gets its videos (YouTube Studio > Settings > Channel > Advanced settings).
    channelId: 'UCcd3SnAwP2FgmAnmKzfRRcg',
  },

  community: {
    // Leave empty and the site doesn't mention a community. Paste a Discord, Skool or similar invite link to turn it on.
    url: '',
    title: 'Join the community',
    text: 'Talk through the money news with other viewers between videos.',
  },

  /** How many videos the home page shows, newest first, each in its own pocket. */
  latestCount: 6,
  /**
   * Each pocket says when its video came out ("Today", "Yesterday", "Wednesday"),
   * counted in the visitor's own time zone. This is the time zone the page uses
   * until their browser takes over.
   */
  timeZone: 'America/New_York',
  /** The newest video gets a "New" stamp on its pocket for this many days. */
  newForDays: 7,

  disclaimer: "Pocket Finance explains the money news. It isn't financial advice.",
} as const;

export const youtubeUrl = `https://www.youtube.com/${site.youtube.handle}`;
/** Opens the channel with YouTube's "Subscribe?" prompt. */
export const youtubeSubscribeUrl = `${youtubeUrl}?sub_confirmation=1`;
export const youtubeVideosUrl = `${youtubeUrl}/videos`;

/**
 * The stamps a claim on a receipts page can carry. The key is what goes in the
 * datasheet file; `name` is the word on the stamp and `meaning` is what tapping
 * the stamp, and the fine print at the end of the page, say it means.
 */
export const claimLabels = {
  sourced: { name: 'On record', meaning: 'Straight from the source linked on its receipt.' },
  quote: { name: 'In their words', meaning: 'Exactly what someone said or wrote, copied from the source.' },
  reported: { name: 'News report', meaning: 'What someone said, as a news outlet reported it, or summed up in our own words.' },
  expected: { name: 'Forecast', meaning: 'What’s expected to happen, as of the day we checked. It can change.' },
  calculation: { name: 'Our math', meaning: 'We did the math ourselves from sourced figures. The working is shown.' },
  example: { name: 'For example', meaning: 'A made-up example to show how something works, not a real figure.' },
  view: { name: `${site.host}’s take`, meaning: `${site.host}’s reading of the evidence, not a measured fact.` },
} as const;

export type ClaimLabel = keyof typeof claimLabels;
