/**
 * Daily Brief — optional feed relay for Cloudflare Workers (free plan is plenty).
 *
 * Why: many publishers' RSS feeds don't allow direct browser requests (CORS), and the free
 * public relay the app uses otherwise (rss2json.com) is rate-limited. This tiny Worker fetches
 * the public RSS feed for the app, caches it for 10 minutes, and adds the CORS header.
 *
 * It is NOT an open proxy: it only fetches feeds from the hosts listed in ALLOWED_HOSTS.
 * If you add a new feed to index.html (SOURCES), add its host here too.
 *
 * Usage from the app:  https://<your-worker>.workers.dev/?url=<encoded feed URL>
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
];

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

    const target = new URL(request.url).searchParams.get('url');
    if (!target) return new Response('Daily Brief feed relay is running. Use ?url=<feed URL>.', { headers: { ...cors, 'content-type': 'text/plain' } });

    let feed;
    try { feed = new URL(target); } catch { return new Response('Bad url', { status: 400, headers: cors }); }
    if (feed.protocol !== 'https:' || !ALLOWED_HOSTS.includes(feed.hostname)) {
      return new Response('Host not allowed: ' + feed.hostname, { status: 403, headers: cors });
    }

    const cache = caches.default;
    const cacheKey = new Request('https://daily-brief-cache.invalid/' + encodeURIComponent(feed.href));
    let res = await cache.match(cacheKey);
    if (!res) {
      const upstream = await fetch(feed.href, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; DailyBriefReader/1.0; personal RSS reader)',
          'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5',
        },
        redirect: 'follow',
        cf: { cacheTtl: CACHE_SECONDS, cacheEverything: true },
      });
      if (!upstream.ok) return new Response('Upstream error ' + upstream.status, { status: 502, headers: cors });
      const body = await upstream.text();
      res = new Response(body, {
        headers: { 'content-type': upstream.headers.get('content-type') || 'application/xml; charset=utf-8', 'cache-control': `public, max-age=${CACHE_SECONDS}` },
      });
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
    }
    const out = new Response(res.body, res);
    Object.entries(cors).forEach(([k, v]) => out.headers.set(k, v));
    return out;
  },
};
