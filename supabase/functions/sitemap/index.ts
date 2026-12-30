import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const SITE_URL = "https://boxflix.cloud";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=21600",
};

const xmlEscape = (s: string) =>
  s.replace(/[<>&'"]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]!)
  );

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);

interface TMDBListItem {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
}

async function fetchTMDB(endpoint: string, page: number, apiKey: string) {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "en-US");
  url.searchParams.set("page", page.toString());
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB ${endpoint} ${res.status}`);
  return (await res.json()) as { results: TMDBListItem[] };
}

function buildUrlset(urls: { loc: string; lastmod?: string; priority?: string }[]) {
  const body = urls
    .map(
      (u) =>
        `  <url><loc>${xmlEscape(u.loc)}</loc>${
          u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""
        }<changefreq>weekly</changefreq>${
          u.priority ? `<priority>${u.priority}</priority>` : ""
        }</url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`;
}

function buildIndex(maps: string[]) {
  const body = maps
    .map((loc) => `  <sitemap><loc>${xmlEscape(loc)}</loc></sitemap>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>`;
}

const FUNCTION_BASE =
  "https://iotxtayseuixernhnuhh.supabase.co/functions/v1/sitemap";

// Pages of /movie/popular and /tv/popular to expose. TMDB returns 20 items/page.
// 10 pages × 20 = 200 of each — solid SEO coverage without bloating the index.
const PAGES_PER_TYPE = 10;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const type = url.searchParams.get("type"); // "movies" | "tv" | null (index)
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const action = url.searchParams.get("action"); // "refresh" → warm all chunks, bypass cache
    const apiKey = Deno.env.get("TMDB_API_KEY");

    if (!apiKey) {
      return new Response("TMDB_API_KEY not configured", {
        status: 500,
        headers: corsHeaders,
      });
    }

    // Manual refresh: re-fetch every chunk fresh from TMDB, bypassing CDN cache,
    // so the next crawler hit gets up-to-date content.
    if (action === "refresh") {
      const noCache = {
        ...corsHeaders,
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      };
      const started = Date.now();
      const results: { chunk: string; ok: boolean; count: number; error?: string }[] = [];
      for (const t of ["movies", "tv"] as const) {
        for (let p = 1; p <= PAGES_PER_TYPE; p++) {
          try {
            const endpoint = t === "movies" ? "/movie/popular" : "/tv/popular";
            const data = await fetchTMDB(endpoint, p, apiKey);
            results.push({
              chunk: `${t}?page=${p}`,
              ok: true,
              count: (data.results || []).length,
            });
          } catch (e) {
            results.push({
              chunk: `${t}?page=${p}`,
              ok: false,
              count: 0,
              error: e instanceof Error ? e.message : "unknown",
            });
          }
        }
      }
      const totalUrls = results.reduce((acc, r) => acc + r.count, 0);
      const failed = results.filter((r) => !r.ok).length;
      return new Response(
        JSON.stringify({
          ok: failed === 0,
          refreshedAt: new Date().toISOString(),
          durationMs: Date.now() - started,
          totalChunks: results.length,
          failedChunks: failed,
          totalUrls,
          sitemapIndex: `${SITE_URL}/sitemap.xml`,
          results,
        }),
        { status: failed === 0 ? 200 : 207, headers: noCache },
      );
    }

    // Sitemap index — links to per-type chunks
    if (!type) {
      const maps: string[] = [`${SITE_URL}/sitemap-static.xml`];
      for (let p = 1; p <= PAGES_PER_TYPE; p++) {
        maps.push(`${FUNCTION_BASE}?type=movies&page=${p}`);
        maps.push(`${FUNCTION_BASE}?type=tv&page=${p}`);
      }
      return new Response(buildIndex(maps), { headers: corsHeaders });
    }

    if (type !== "movies" && type !== "tv") {
      return new Response("invalid type", { status: 400, headers: corsHeaders });
    }
    if (!Number.isFinite(page) || page < 1 || page > PAGES_PER_TYPE) {
      return new Response("invalid page", { status: 400, headers: corsHeaders });
    }

    const endpoint = type === "movies" ? "/movie/popular" : "/tv/popular";
    const data = await fetchTMDB(endpoint, page, apiKey);
    const segment = type === "movies" ? "movie" : "tv";

    const urls = (data.results || [])
      .filter((m) => m.id)
      .map((m) => {
        const title = m.title || m.name || "";
        const dateStr = m.release_date || m.first_air_date || "";
        const slug = slugify(title);
        // Use a permalink-style URL when possible; bare id still resolves on app.
        const loc = slug
          ? `${SITE_URL}/${segment}/${m.id}-${slug}`
          : `${SITE_URL}/${segment}/${m.id}`;
        return {
          loc: `${SITE_URL}/${segment}/${m.id}`,
          lastmod: dateStr || undefined,
          priority: "0.7",
        };
      });

    return new Response(buildUrlset(urls), { headers: corsHeaders });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "unknown";
    return new Response(`<!-- sitemap error: ${msg} -->`, {
      status: 500,
      headers: corsHeaders,
    });
  }
});