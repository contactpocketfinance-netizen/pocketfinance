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
     * above "Catch Us On YouTube" instead. Leave empty for none.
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

  disclaimer: "Pocket Finance explains the money news. It isn't financial advice.",
} as const;

export const youtubeUrl = `https://www.youtube.com/${site.youtube.handle}`;
/** Opens the channel with YouTube's "Subscribe?" prompt. */
export const youtubeSubscribeUrl = `${youtubeUrl}?sub_confirmation=1`;
export const youtubeVideosUrl = `${youtubeUrl}/videos`;

/**
 * The labels a claim on a receipts page can carry. The key is what goes in the
 * datasheet file; `name` and `meaning` are what readers see.
 */
export const claimLabels = {
  sourced: { name: 'Sourced', meaning: 'The fact comes from the source linked under it.' },
  quote: { name: 'Quote', meaning: 'Someone’s exact words, checked against the source.' },
  reported: { name: 'Reported', meaning: 'What someone said, as a news outlet reported it or in our own words.' },
  expected: { name: 'Expected', meaning: 'A forecast or market expectation at the time we published. It can change.' },
  calculation: { name: 'Our calculation', meaning: 'A number we worked out from sourced figures. The working is shown.' },
  example: { name: 'Example', meaning: 'A simplified illustration of how something works, not a real figure.' },
  view: { name: 'Our view', meaning: `${site.host}’s reading of the evidence, not a measured fact.` },
} as const;

export type ClaimLabel = keyof typeof claimLabels;
