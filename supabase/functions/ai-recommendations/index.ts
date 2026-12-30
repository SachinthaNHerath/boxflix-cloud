import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface HistoryItem {
  title: string;
  media_type: "movie" | "tv";
  year?: string;
}

interface Suggestion {
  title: string;
  media_type: "movie" | "tv";
  year?: string;
}

const TMDB_BASE = "https://api.themoviedb.org/3";

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const TMDB_API_KEY = Deno.env.get("TMDB_API_KEY");
    if (!LOVABLE_API_KEY || !TMDB_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing API keys" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { history }: { history: HistoryItem[] } = await req.json();

    if (!history || history.length === 0) {
      return new Response(JSON.stringify({ results: [] }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const historyText = history
      .slice(0, 15)
      .map((h) => `- ${h.title} (${h.media_type}${h.year ? `, ${h.year}` : ""})`)
      .join("\n");

    const prompt = `Based on this user's recent watch history, recommend 12 movies or TV shows they would love. Avoid recommending titles already in their history. Mix popular and lesser-known gems.

Watch history:
${historyText}

Return ONLY a JSON object with this exact shape, no markdown, no commentary:
{ "suggestions": [ { "title": "Exact Title", "media_type": "movie" | "tv", "year": "YYYY" } ] }`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": LOVABLE_API_KEY,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a film and TV recommendation engine. Respond with strict JSON only." },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const text = await aiRes.text();
      console.error("AI gateway error:", aiRes.status, text);
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again soon." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "AI request failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiRes.json();
    const content = aiData.choices?.[0]?.message?.content || "{}";
    let suggestions: Suggestion[] = [];
    try {
      const parsed = JSON.parse(content);
      suggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
    } catch (e) {
      console.error("Failed to parse AI output:", content);
    }

    const historyKeys = new Set(
      history.map((h) => `${h.media_type}:${h.title.toLowerCase()}`)
    );

    // Map suggestions to TMDB items via search
    const results = await Promise.all(
      suggestions.slice(0, 14).map(async (s) => {
        try {
          const url = new URL(`${TMDB_BASE}/search/${s.media_type}`);
          url.searchParams.set("api_key", TMDB_API_KEY);
          url.searchParams.set("language", "en-US");
          url.searchParams.set("query", s.title);
          if (s.year) {
            url.searchParams.set(
              s.media_type === "movie" ? "primary_release_year" : "first_air_date_year",
              s.year
            );
          }
          const r = await fetch(url.toString());
          if (!r.ok) return null;
          const d = await r.json();
          const top = d.results?.[0];
          if (!top) return null;
          return { ...top, media_type: s.media_type };
        } catch {
          return null;
        }
      })
    );

    const items = results
      .filter((r): r is Record<string, unknown> & { id: number; title?: string; name?: string; media_type: string } =>
        r != null && typeof r.id === "number" && !!r.poster_path
      )
      .filter((r) => {
        const t = (r.title || r.name || "").toString().toLowerCase();
        return !historyKeys.has(`${r.media_type}:${t}`);
      })
      // Deduplicate by id+type
      .filter((r, i, arr) => arr.findIndex((x) => x.id === r.id && x.media_type === r.media_type) === i)
      .slice(0, 12);

    return new Response(JSON.stringify({ results: items }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error in ai-recommendations:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
};

serve(handler);