/**
 * Daily Brief — optional feed relay for Cloudflare Workers (free plan is plenty).
 *
 * Why: many publishers' RSS feeds don't allow direct browser requests (CORS), and the free
 * public relay the app uses otherwise (rss2json.com) is rate-limited. This tiny Worker fetches
 * the public RSS feed for the app, caches it for 10 minutes, and adds the CORS header.
 *
 * It also fetches article pages for the app's ad-free reader (?page=1), so you don't depend on
 * the free Jina Reader service and its limits. Only the page HTML is passed back; the app keeps
 * just the story text.
 *
 * It is NOT an open proxy: feeds only from ALLOWED_HOSTS, article pages only from sites in
 * ALLOWED_SITES (and their subdomains). If you add a source to index.html, add it here too.
 *
 * Usage from the app:  https://<your-worker>.workers.dev/?url=<encoded feed URL>
 *                      https://<your-worker>.workers.dev/?page=1&url=<encoded article URL>
 * Deploy: see README.md → "Optional: deploy the Cloudflare Worker".
 */

const ALLOWED_HOSTS = [
  'feeds.bbci.co.uk', 'feeds.npr.org', 'www.theguardian.com', 'www.aljazeera.com',
  'rss.nytimes.com', 'feeds.abcnews.com', 'abcnews.go.com', 'www.cbsnews.com', 'www.pbs.org',
  'www.wired.com', 'www.theregister.com', 'feeds.arstechnica.com', 'www.theverge.com', 'techcrunch.com',
  '9to5mac.com', 'www.engadget.com', 'electrek.co',
  'search.cnbc.com', 'feeds.content.dowjones.io',
  'www.espn.com', 'www.cbssports.com',
  'www.nasa.gov', 'www.quantamagazine.org', 'www.sciencedaily.com', 'www.space.com',
  'www.seattletimes.com', 'www.king5.com', 'www.kiro7.com', 'mynorthwest.com', 'www.geekwire.com', 'washingtonstatestandard.com',
  // Money: news feeds, plus market data (quotes, movers, search) and the earnings / economic calendars
  'feeds.bloomberg.com', 'www.nasdaq.com', 'www.federalreserve.gov',
  'query1.finance.yahoo.com', 'api.nasdaq.com',
];
const SHORT_CACHE = { 'query1.finance.yahoo.com': 60, 'api.nasdaq.com': 3600 }; // seconds

// News sites whose article pages the reader may fetch (any subdomain, e.g. www.bbc.com).
const ALLOWED_SITES = [
  'bbc.com', 'bbc.co.uk', 'npr.org', 'theguardian.com', 'aljazeera.com', 'nytimes.com', 'abcnews.go.com', 'cbsnews.com',
  'pbs.org', 'wired.com', 'theregister.com', 'arstechnica.com', 'theverge.com', 'techcrunch.com', '9to5mac.com',
  'engadget.com', 'electrek.co', 'cnbc.com', 'marketwatch.com', 'espn.com', 'cbssports.com', 'nasa.gov',
  'quantamagazine.org', 'sciencedaily.com', 'space.com', 'seattletimes.com', 'king5.com', 'kiro7.com',
  'mynorthwest.com', 'geekwire.com', 'washingtonstatestandard.com', 'apnews.com', 'reuters.com',
];
const siteAllowed = host => ALLOWED_SITES.some(s => host === s || host.endsWith('.' + s));

// Optional: lock the Worker to your site. Example: 'https://yourname.github.io'. Leave '*' to allow any origin.
const ALLOWED_ORIGIN = '*';

const CACHE_SECONDS = 600;

export default {
  async fetch(request, env, ctx) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: cors });

    const params = new URL(request.url).searchParams;
    const target = params.get('url');
    const isPage = params.get('page') === '1';
    const ttl = (host => SHORT_CACHE[host] || (isPage ? 3600 : CACHE_SECONDS));
    if (!target) return new Response('Daily Brief feed relay is running. Use ?url=<feed URL>.', { headers: { ...cors, 'content-type': 'text/plain' } });

    let feed;
    try { feed = new URL(target); } catch { return new Response('Bad url', { status: 400, headers: cors }); }
    if (feed.protocol !== 'https:' || !(isPage ? siteAllowed(feed.hostname) : ALLOWED_HOSTS.includes(feed.hostname))) {
      return new Response('Host not allowed: ' + feed.hostname, { status: 403, headers: cors });
    }

    const cache = caches.default;
    const cacheKey = new Request('https://daily-brief-cache.invalid/' + (isPage ? 'p/' : '') + encodeURIComponent(feed.href));
    let res = await cache.match(cacheKey);
    if (!res) {
      const upstream = await fetch(feed.href, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; DailyBriefReader/1.0; personal RSS reader)',
          'Accept': feed.hostname === 'api.nasdaq.com' || feed.hostname.endsWith('finance.yahoo.com') ? 'application/json, text/plain, */*' : isPage ? 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5' : 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5',
        },
        redirect: 'follow',
        cf: { cacheTtl: ttl(feed.hostname), cacheEverything: true },
      });
      if (!upstream.ok) return new Response('Upstream error ' + upstream.status, { status: 502, headers: cors });
      const body = await upstream.text();
      res = new Response(body, {
        headers: { 'content-type': upstream.headers.get('content-type') || (isPage ? 'text/html; charset=utf-8' : 'application/xml; charset=utf-8'), 'cache-control': `public, max-age=${ttl(feed.hostname)}` },
      });
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
    }
    const out = new Response(res.body, res);
    Object.entries(cors).forEach(([k, v]) => out.headers.set(k, v));
    return out;
  },
};
