# Daily Brief

A calm, fast, ad-free personal news reader for iPhone, built as a Progressive Web App.
Open it, see what matters, and move on.

- **Read the whole article inside the app, with none of the publisher's ads.** Tap a story and the full text and photos open in a clean reading view. You never have to visit the ad-filled publisher page.
- **No ads, no sponsored stories, no tracking, no autoplay, no pop-ups.** Betting-promo and shopping-deal posts that some feeds mix in are filtered out.
- **Quality over quantity.** Home shows about 30 stories, not hundreds of headlines.
- **A five-minute Morning Briefing** with the 10 stories that matter most.

Everything runs in your browser. There is no server, no account, and no paid subscription.

---

## What's inside

| Screen | What it does |
|---|---|
| **Home** | Masthead with date, greeting and weather · Morning Briefing button · Today's Top Stories (one large feature + 7 more) · Trending Now · News Radar · Your Daily Mix · Developing Stories · More Headlines |
| **Money** (section chip after Tech) | A markets dashboard above the money news: S&P 500, Dow, Nasdaq and Russell 2000 with intraday charts · market open/closed with countdown · stock futures when the market is closed · VIX, 10-year yield, oil, gold, bitcoin, dollar · **your watchlist** of stocks, ETFs and mutual funds (add by ticker or name) · top gainers, losers and most active · **What's coming**: this week's U.S. economic reports (jobs, inflation, Fed) and big-company earnings · tap any symbol for a 1D–5Y chart, key numbers and related headlines · optional AI "Explain today's market". Money news comes from CNBC (Markets, Investing, Earnings, Personal Finance), Bloomberg, MarketWatch, Nasdaq and the Federal Reserve, with topics Markets, Earnings, Fed & Rates, Economy, ETFs & Funds, Crypto and Personal Finance |
| **World / Tech / Sports** (bottom tabs) and **U.S., Business, Science, Local** (section chips) | One consistent feed per section, with sub-topic filters (e.g. Tech → AI, Apple, Microsoft, Google, Cybersecurity, Chips, Quantum, Space, EVs; Sports → NFL, NBA, MLB, NHL, College Football, College Basketball, Golf) and Top / Latest sorting |
| **Saved** | *Saved* (bookmarks) and *Reading List* (read-later, tick off when finished). Both are stored on the device and work offline |
| **Search** | Headlines, summaries, publishers and sections — including saved stories. Recent searches and trending topics |
| **Briefing** | The 10 most important stories across sections, with an estimated reading time and an optional AI-written briefing |
| **Story (reading mode)** | The **full article, ad-free**: headline, byline, photos and the complete story text, followed by Save / Read Later / Share, **Multiple Perspectives** (how other publishers report the same event) and optional AI insights |
| **Settings** | Theme (System / Light / Dark), text size, preferred sections, preferred and disabled publishers, hidden topics and publishers, stories on Home, stories per section, automatic refresh, weather location, API keys and connection status, clear cache, reset preferences |

### Smart features (no AI needed)

- **Story grouping / de-duplication** — stories from different publishers about the same event are grouped (tf-idf similarity of headline + summary). The best report leads; the others appear under *Multiple Perspectives* and as "N sources".
- **Trending Now** — names and phrases used by at least three different publishers in the last 30 hours.
- **News Radar** — events first reported within the last four hours that several newsrooms have already picked up.
- **Developing Stories** — events covered by three or more publishers in the last 18 hours.
- **Reading time** — estimated for each summary and for the whole briefing.
- **Honest times** — every time shown comes from the publisher's feed. If a feed gives no time, none is shown. Cached headlines are labelled with when they were fetched, and a banner warns when they may be out of date.

### Controls

Tap **?** in the top bar for the full list.

| Touch | Keyboard |
|---|---|
| Pull down — refresh | `1`–`5` — Home · World · Tech · Sports · Saved |
| Tap — open a story | `/` — search · `R` — refresh · `B` — briefing · `,` — settings |
| Long-press a story — options (save, read later, share, hide) | `+` / `−` — text size |
| Swipe down — close a story | In a story: `S` save · `L` read later · `O` open original · `Esc` close |
| Tap the current tab — scroll to top | `?` — help |

---

## Files

```
News/
├── index.html            ← the whole app (HTML, CSS, JavaScript in one file)
├── manifest.webmanifest  ← makes it installable (name, icons, colours)
├── sw.js                 ← service worker: offline app shell + small image cache
├── icons/                ← app icons + iPhone launch screens (light & dark)
├── worker/worker.js      ← OPTIONAL Cloudflare Worker feed relay
└── README.md
```

Inside `index.html` the script is split into clearly marked sections:
1 Config & sources · 2 Utilities · 3 Storage · 4 Feed fetching & parsing · 5 Story engine · 6 AI · 7 Weather · 8 UI views · 9 App shell.

**Adding a news source:** add one line to the `SOURCES` list in `index.html`:

```js
{ id:'my-feed', pub:'Publisher Name', cat:'tech', url:'https://example.com/rss.xml' },
```

Add `cors:true` if the feed allows direct browser requests (test it — see below), `sub:'AI'` to tag every story with a sub-topic, or `off:true` to ship it switched off. If you use the Worker, also add the feed's host name to `ALLOWED_HOSTS` in `worker/worker.js`.

---

## Run it locally

The app is static files. A service worker needs `http://localhost` or `https://`, so use any static server from the `News` folder, for example:

```powershell
npx --yes http-server -p 8080 -c-1
```

Then open <http://localhost:8080>. (Double-clicking `index.html` also works, but without offline support.)

---

## Where the news comes from

Daily Brief reads publishers' **public RSS feeds** and a few public APIs to find the stories. When you open one, the ad-free reader (below) fetches that one article for you.

| Section | Sources (default) |
|---|---|
| World | The New York Times, BBC News, NPR, The Guardian, Al Jazeera |
| U.S. | The New York Times (U.S. + Politics), ABC News, NPR (National + Politics), BBC News, CBS News, PBS News |
| Technology | The New York Times, Wired, Ars Technica, The Verge, TechCrunch, BBC News, 9to5Mac, Engadget, Electrek, Hacker News |
| Money | CNBC (Markets, Investing, Earnings, Personal Finance), Bloomberg Markets, MarketWatch Market Pulse, Nasdaq, Federal Reserve (policy announcements only) |
| Business | CNBC, MarketWatch, The New York Times, BBC News, NPR |
| Sports | ESPN (top + NFL, NBA, MLB, NHL, college football, college basketball, golf), CBS Sports |
| Science & Health | The New York Times (Science + Health), NASA, Quanta Magazine, NPR (Science + Health), BBC News, ScienceDaily, Space.com |
| Local | The Seattle Times, KING 5, KIRO 7, MyNorthwest, GeekWire, Washington State Standard |

Off by default (switch on in Settings → Publishers): The Register, The Guardian US and Business, CNBC Finance, BBC Sport.

Weather comes from [Open-Meteo](https://open-meteo.com) (free, no key). The default location is Seattle; Settings can switch it to Bellevue, Redmond, your current location, or off.

### Market data (Money)

Quotes, charts, movers and symbol search come from Yahoo Finance; the earnings and economic calendars come from Nasdaq. Neither lets a web page read them directly, so they go through your Worker if you have one, otherwise Jina Reader. Quotes refresh every minute while the market is open and you're on the Money page, and may be delayed up to 15 minutes. Mutual funds are priced once a day after the close. Market-holiday dates (NYSE) are built in for 2026–2027 and need adding for later years. Everything on the Money page is for information only, not investment advice.

### Why some feeds need a relay

Browsers block a web page from reading another site's data unless that site allows it (CORS). About half the feeds above allow it (NYT, ESPN, CBS Sports, MarketWatch, NASA, Wired, Quanta, Hacker News) and load directly. The rest — BBC, NPR, The Verge, Ars Technica, The Seattle Times and others — have to be fetched by a relay. **Reuters and AP no longer publish public RSS feeds**, so they aren't included.

Daily Brief has three ways to do that, tried in this order:

1. **Your own Cloudflare Worker** (optional, free, recommended) — fast, private, no limits worth worrying about. See below.
2. **rss2json.com** (on by default), with **Jina Reader** as a second free relay when rss2json says a feed is queued — a free public relay. It limits how many *new* feeds it converts per period, so on the first run some feeds show **"Queued"** in Settings and arrive over the next few minutes (the app retries quietly). A **free rss2json account key** (Settings → News sources) lifts that limit.
3. Feeds that allow direct access never need a relay.

The relay only sees which public feed is requested — never your saved stories, settings or keys.

### The ad-free reader

When you tap a story, Daily Brief fetches the publisher's page through a reader service, then keeps only the story: paragraphs, subheadings, quotes, lists and story photos. Nothing from the page runs in the app. Scripts, ads, trackers, pop-ups, cookie banners, autoplay video and "recommended" boxes are all dropped, and the article is rebuilt as plain text in the app's own typography.

- **Reader service:** your Cloudflare Worker if you set one up, otherwise [Jina Reader](https://jina.ai/reader/) (free, no account). Without a key, Jina allows about 20 articles a minute and sometimes pauses a busy site for a few minutes. A **free Jina key** (Settings → Your keys) removes both limits.
- **Offline:** articles you open are kept on the device (the last 80, plus everything Saved or on your Reading List). Saving a story downloads it, and the Morning Briefing has **Download all 10 for offline**, which is handy before a flight or the ferry.
- **Paywalls:** The New York Times, Bloomberg and MarketWatch keep full stories for subscribers. Daily Brief doesn't get around paywalls (Safari's Reader View doesn't either: it only reformats pages you can already read). Instead it looks through everything it has loaded for the same news from a free publisher. When there's a close match, tapping the subscriber-only story opens the free publisher's full report right away, with a note saying so. Weaker matches appear as *"Related coverage from free publishers"* buttons. By default, subscriber-only stories with no free version are hidden; turn that off in **Settings → Your keys → Hide subscriber-only stories**. With a free Guardian key (Settings → Your keys, step-by-step instructions included), the app also searches The Guardian for the same story and opens it in full.
- **AI** answers use the full article text once it is loaded, which gives better answers than the headline and summary alone.
- The small *Original page ↗* link at the end of each story is still there if you ever want it.

---

## Optional: deploy the Cloudflare Worker (about 10 minutes, free)

1. Create a free account at <https://dash.cloudflare.com/sign-up>.
2. In the dashboard choose **Workers & Pages → Create → Create Worker**. Name it e.g. `daily-brief` and click **Deploy**.
3. Click **Edit code**, delete the sample, paste the contents of `worker/worker.js`, and click **Deploy**.
4. Copy the Worker's address, e.g. `https://daily-brief.yourname.workers.dev`. Opening it in a browser should say *"Daily Brief feed relay is running."*
5. In Daily Brief open **Settings → Your keys → Other keys you can skip → Worker URL**, paste the address and tap **Save**. The app tests it for you.

The Worker also fetches article pages for the ad-free reader, so with it you don't depend on Jina at all. Paste the new `worker.js` again if you deployed an older copy.

Optional hardening: in `worker.js` set `ALLOWED_ORIGIN` to your site (e.g. `'https://yourname.github.io'`). The Worker only fetches feeds from its `ALLOWED_HOSTS` list and articles from the news sites in `ALLOWED_SITES`, so it can't be used as an open proxy. The free Workers plan allows 100,000 requests a day; Daily Brief uses roughly 30 per refresh, and the Worker caches each feed for 10 minutes.

---

## Optional API keys

All keys are typed into **Settings → Your keys**, where each one has a card saying what it does, how to get it, and a green check once it is saved. You can show, copy, test or remove a saved key there. They are stored only on that device, kept apart from the other settings, with a second copy in the browser's database, so app updates and **Reset preferences** don't touch them (*Backup copy* under the cards shows the status). Deleting the app or clearing the site's data does erase them. **Never put a key in `index.html` or anywhere in the GitHub repository** — the repo is public.

| Key | What it adds | How to get it | Limits |
|---|---|---|---|
| **The Guardian** | Whole Guardian articles straight from the official API (no reader service needed), Guardian World, U.S., Technology, Business, Science and Sport feeds, and a search for a free Guardian version of subscriber-only (NYT, Bloomberg, MarketWatch) stories | Register at <https://open-platform.theguardian.com/access/> → *Developer key* (free, emailed) | 1 request/second, 500/day — Daily Brief uses 6 per refresh |
| **GNews** *(most people can skip it)* | Extra headlines from other publishers. The free plan delivers them **12 hours late** | Sign up at <https://gnews.io/register> and copy the API key | 100 requests/day on the free plan |
| **rss2json** *(only useful with a paid plan)* | More requests on the relay the app already uses without a key. The free plan covers 20 feeds updated once every 24 hours, which is worse than using no key | <https://rss2json.com/plans> | See their plans page |
| **Jina Reader** | Removes the ad-free reader's free-tier limits and pauses | Sign up at <https://jina.ai> and copy the API key (free tokens, no card) | Generous; one article uses a few thousand tokens |
| **Anthropic (AI)** | AI features below | See *AI features* | Pay-as-you-go |

**Not included: NewsAPI.org** — its free plan only works from `localhost`, not from a published site.

---

## AI features (optional)

Daily Brief works fully without AI. With a Claude (Anthropic) API key you also get, in each story:

- **Summarize** — 3–5 bullet points
- **Why it matters** — 2–4 sentences
- **Ask about this story** — a short Q&A based on the headline, the summaries from every publisher covering it, and (optionally) the original article

…and on the Briefing screen, **Write my AI briefing** — a concise written briefing of the top 10 stories.

Setup:

1. Create a key at <https://console.anthropic.com> → **API Keys** (add a small amount of credit under Billing).
2. In Daily Brief: **Settings → Your keys → Claude**, paste and tap **Save**. The app tests it for you.
3. Pick a model: **Claude Sonnet 5.5** (default), **Claude Opus 5.5** (best quality, costs about twice as much) or **Claude Haiku 5.5** (fastest, cheapest).
4. Optional: **Let AI fetch the publisher’s page too** lets the model fetch the article page once per request (better answers, more tokens; not available with Haiku).

Cost (estimate): a summary of a typical article is a fraction of a cent with Haiku, about 1–2 cents with Sonnet and about 3 cents with Opus. Answers are cached on the device, so re-opening a story doesn't cost anything.

Security: the key lives only in the browser on your phone and is sent only to `api.anthropic.com`. Anyone who can use your unlocked phone could use it, so set a monthly spending limit in the Anthropic console. If you'd rather keep the key off the phone entirely, add an `/ai` route to the Cloudflare Worker that holds the key as a Worker secret and forwards requests — the app's `callClaude()` function is the only place that would need to change.

The AI is told to use only the supplied material, to say when something isn't covered, and to label background context. It can still make mistakes, and the app says so under every answer.

---

## Deploy to GitHub Pages

1. Create a new public repository on GitHub, e.g. `News`.
2. Upload everything in this folder (`index.html`, `manifest.webmanifest`, `sw.js`, `icons/`, `worker/`, `README.md`).
3. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**.
4. After a minute the app is live at `https://<your-username>.github.io/News/`.

All paths are relative, so it works from any sub-folder. When you publish an update, bump `VERSION` at the top of `sw.js` so installed copies pick it up; the app then shows *"A new version of Daily Brief is ready — Reload"*.

---

## Install on iPhone

1. Open the GitHub Pages address in **Safari**.
2. Tap the **Share** button → **Add to Home Screen** → **Add**.
3. Launch **Daily Brief** from the Home Screen. It opens full-screen with no Safari bars, has its own icon and launch screen (light or dark to match your phone), respects the notch / Dynamic Island and home indicator, and works in portrait and landscape.

Offline: the app itself, the last headlines it loaded, your saved stories, your reading list and recently seen images are available without a connection. A banner shows when you're looking at saved headlines and when they were fetched.

Each install has its own storage: saved stories in Safari and in the Home Screen app are separate.

---

## Limitations

- Publishers decide what goes in their feeds. Some summaries are a single line, some feeds have no images (ESPN), and a few local outlets carry national wire stories (Daily Brief keeps only clearly local ones from those).
- Without the Worker or an rss2json key, the first load can take a few minutes to fill in every publisher.
- Feed URLs occasionally change or disappear. Settings → Publishers shows each feed's status and error.
- Grouping and trending use word statistics, not AI, so they are fast and private but occasionally group two different stories or miss a match.
- iOS can clear a web app's storage if it hasn't been opened for several weeks.
- The reader works for most publishers. Paywalled stories can't be shown, and a page with an unusual layout may come out incomplete; then you'll see a note and the link to the original.
- Articles, headlines and images belong to their publishers. Daily Brief is a personal reader: it credits the publisher on every story and always links to the original.
