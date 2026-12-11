# Pocket Finance website

The site for the Pocket Finance YouTube channel, at **pocketfinance.online**.

- **Home page:** what the channel is, and its latest videos, newest first, each tucked into its own pocket like the one in the logo, with its title, when it came out and a Watch button on the front (read from YouTube automatically). A video with a receipts page has a receipt tucked in behind it that links there.
- **Receipts** (`/receipts`): one page per video listing every claim it makes, in order, each on its own numbered receipt with a stamp saying what kind of claim it is and the sources behind it. Old `/sources` links redirect there.

Built with [Astro](https://astro.build) and hosted on **Cloudflare Workers** (free plan). Every push to the `main` branch on GitHub goes live automatically within a couple of minutes.

---

## Common changes

| To change | Edit |
| --- | --- |
| Site name, slogan (and the words that take turns in it), description, home page text, YouTube channel, community link, disclaimer | `src/site.config.ts` |
| Colors, fonts, corner rounding, shadows | the tokens at the top of `src/styles/global.css` |
| Logo, favicons, link-preview image | replace the file in `brand/` (same name), then run `npm run brand` |
| The pockets the videos sit in (how much of each video shows, how far it lifts, the pocket's shape, the room for the words on the front, the receipt tucked in behind) | the numbers under "The pocket" and "The receipt tucked in behind the video" in `src/components/PocketVideo.astro` |
| How many videos the home page shows | `latestCount` in `src/site.config.ts` |
| How long the newest video keeps its "New" stamp | `newForDays` in `src/site.config.ts` |
| How the headline's words change (speed, motion) | `src/components/HeroTitle.astro` |
| The stamps on claims ("On record", "In their words", "Forecast", "Our math"...) and what they mean | `claimLabels` in `src/site.config.ts` |
| How the stamps look (ink colour, outline, speckled print) | the "Stamps" section in `src/styles/global.css`, and `src/components/Stamp.astro` for the "?" that explains a stamp when it's tapped |
| How a receipts page looks | `src/pages/receipts/[id].astro`, and `src/components/ClaimCard.astro` for each claim (including its "She said" and "The receipt" headings) |
| The receipt look (white paper, zigzag edge, lifted shadow) | the "Receipts" section in `src/styles/global.css`; `--tooth` and `--tooth-depth` set how wide and how deep the zigzag's teeth are |
| The stitching on cards and buttons | the "Stitching" section and the `--stitch` tokens in `src/styles/global.css` |

### Brand

The original brand files and the colors and font live in `brand/`. The site uses web-ready copies made from them by `npm run brand` (`scripts/brand-assets.mjs`):

- `public/brand/logo.png`: the header logo, made from the icon in `brand/Combo.png` and the wordmark in `brand/Wordmark.png`, with the white background removed.
- `public/favicon.ico`, `public/brand/icon-192.png`, `public/apple-touch-icon.png`: browser and phone icons, from `brand/Icon.png`.
- `public/brand/og.jpg`: the picture shown when a link to the site is shared, cropped from `brand/Youtube Banner.png`.

Fredoka is served from the site itself (the `@fontsource-variable/fredoka` package), so no request goes to Google.

### Still to do

- [ ] Set `community.url` in `src/site.config.ts` once there is a community. While it's empty, the site doesn't mention one.

## Adding a receipts page for a video

1. Copy `src/content/datasheets/_template.yaml` to a new file in the same folder. The file name is the page's address: `every-central-bank-just-turned-against-you.yaml` is at `pocketfinance.online/receipts/every-central-bank-just-turned-against-you`.
2. Fill it in chapter by chapter, with the claims in the order the video makes them. The claims are numbered automatically (No. 1, No. 2...), and the page counts the claims and sources itself. Each claim gets a `label`, which sets the stamp it gets on the page:
   - `sourced` ("On record"): the fact comes from the source linked under it.
   - `quote` ("In their words"): someone's exact words, checked against the source.
   - `reported` ("News report"): what someone said, as a news outlet reported it or in our own words.
   - `expected` ("Forecast"): a forecast or market expectation at the time. It can change.
   - `calculation` ("Our math"): a number we worked out from sourced figures, with the working shown.
   - `example` ("For example"): a simplified illustration, not a real figure.
   - `view` ("Summer's take"): Summer's reading of the evidence, not a measured fact.

   In a claim's `detail`, put the key number in `**bold**` and it's highlighted on the receipt. A source is either a web page (`url:`) or another claim on the same page (`claim:` and its number). For a story that's still moving, `stamp:` puts a word or two in a big stamp at the top (for example "Still moving"), next to the `notice`.
3. Push to `main`. The page goes live and is listed on `/receipts`. `draft: true` keeps a page off the live site while it's being written.
4. Once the video is on YouTube, add its `videoId` (the 11 characters after `v=` in the link) and its `published` date. The page then shows the video and a "Watch the video on YouTube" button, and a receipt sticks up out of the video's pocket on the home page, linking to the page.

Each page is printed as a numbered receipt: No. 001 is the oldest video, and new pages get the next number when they're published. Every claim has its own link, `#no-` and its number (`.../receipts/every-central-bank-just-turned-against-you#no-24`), and older `#claim-24` links still land on it. On wide screens the chapters sit in a list on the left that follows the reader down the page; on phones they're listed above the first claim. How the claims were checked, what the stamps mean and how to report a mistake are in "The fine print" at the end.

Text fields take simple Markdown: `**bold**`, `*italic*`, `[link text](https://...)`, and a blank line for a new paragraph. If something is wrong, the build stops with a message naming the file and the field, and the live site stays as it was.

## How the videos on the home page work

The home page reads the channel's public YouTube feed (no API key needed): the newest long-form uploads, without Shorts. Each one goes in its own pocket, newest first: three across on a laptop, two on a tablet and one on a phone. `latestCount` in `src/site.config.ts` sets how many there are. Each pocket says when its video came out in plain words: "Today", "Yesterday", the day of the week for the rest of the past week, then the date, counted in the visitor's own time zone. The newest video gets a "New" stamp for its first week (`newForDays`). Cloudflare keeps a copy of the feed for about 15 minutes, so a new upload appears on the site within about a quarter of an hour, with no rebuild. Until the channel has a public video, the page says the first video is on its way; if YouTube's feed is down, it shows a "Watch on YouTube" button instead of the videos.

## Running it on your computer

Needs Node.js 22.23.4 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:4321. Draft receipts pages are visible locally. If `youtube.channelId` is emptied, the home page shows sample videos instead of the real ones.

`npm run preview` builds the real site and runs it in Cloudflare's local runtime, exactly as it runs live.

---

## Going live (one-time setup)

### 1. Move the domain's DNS to Cloudflare

The domain stays registered at Namecheap; only its DNS moves to Cloudflare.

1. In the Cloudflare dashboard, choose **Add a domain**, enter `pocketfinance.online` and pick the **Free** plan.
2. Cloudflare imports the existing DNS records. Delete any `A`, `AAAA` or `CNAME` records for `pocketfinance.online` and `www` (those are Namecheap's parking page, and they would block the site later). Keep any `MX` and `TXT` records if you use email on the domain.
3. Copy the two nameservers Cloudflare shows (like `xxx.ns.cloudflare.com`).
4. In Namecheap, go to **Domain List → Manage** next to `pocketfinance.online`. Under **Nameservers**, choose **Custom DNS**, paste both nameservers and save. If DNSSEC is on at Namecheap, turn it off first.
5. Wait for Cloudflare's email saying the domain is active. It's usually under an hour, and can take up to a day.

### 2. Connect the GitHub repo

1. In Cloudflare, go to **Workers & Pages → Create → Import a repository**, connect GitHub and pick this repository.
2. Keep the project name `pocketfinance` (it must match `name` in `wrangler.jsonc`).
3. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. Leave the root directory as `/`.
4. Deploy. The site is now live on a `*.workers.dev` address, and every push to `main` redeploys it.

### 3. Point the domain at the site

1. Open the Worker, then **Settings → Domains & Routes → Add → Custom domain**, and add `pocketfinance.online`. Repeat for `www.pocketfinance.online`.
2. Optional but recommended: under the domain's **Rules → Redirect Rules**, use the "Redirect from WWW to root" template so everyone lands on `pocketfinance.online`.
