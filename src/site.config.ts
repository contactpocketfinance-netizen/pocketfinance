/**
 * Everything you'd want to change about the site without touching a page:
 * the name, the copy on the home page, the YouTube channel and the links.
 */
export const site = {
  name: 'Pocket Finance',
  url: 'https://pocketfinance.online',
  host: 'Summer',

  /** Used for search results and link previews. */
  description:
    'Every day, one big money story explained in plain English: what it means for your mortgage, your rent, your savings and your job. Every number comes with its source.',

  hero: {
    title: 'What the news means for your money.',
    // Words in the title to highlight. Leave empty for no highlight.
    highlight: 'your money.',
    intro:
      "Every day, Summer takes one big money story and explains it in plain English: what it does to your mortgage, your rent, your savings and your job. And every number she uses comes with its source, so you can check it yourself.",
  },

  youtube: {
    // TODO: confirm the channel's handle.
    handle: '@PocketFinance',
    // TODO: add the channel ID (starts with "UC"). It's what the "Latest videos" grid reads.
    // Find it in YouTube Studio > Settings > Channel > Advanced settings.
    channelId: '',
  },

  community: {
    // Leave empty to show "Coming soon". Paste a Discord, Skool or similar invite link to turn it on.
    url: '',
    title: 'Join the community',
    text: 'Talk through the money news with other viewers between videos.',
  },

  /** How many videos the home page shows. */
  latestCount: 6,

  disclaimer:
    "Pocket Finance is for education only and isn't financial advice. We never tell anyone to buy or sell anything.",
} as const;

export const youtubeUrl = `https://www.youtube.com/${site.youtube.handle}`;
export const youtubeVideosUrl = `${youtubeUrl}/videos`;

/**
 * The labels a claim on a sources page can carry. The key is what goes in the
 * datasheet file; `name` and `meaning` are what readers see.
 */
export const claimLabels = {
  sourced: { name: 'Sourced', meaning: 'Stated directly by the source linked.' },
  quote: { name: 'Quote', meaning: 'Matched word for word to the original.' },
  calculation: { name: 'Our math', meaning: 'Worked out by us from the data linked.' },
  estimate: {
    name: 'Estimate',
    meaning: `${site.host}'s own estimate, shown next to the figure it's based on.`,
  },
} as const;

export type ClaimLabel = keyof typeof claimLabels;
