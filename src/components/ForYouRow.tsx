import { useEffect, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MediaItem } from "@/lib/tmdb";
import MediaRow from "./MediaRow";

interface HistoryRow {
  title: string;
  media_type: string;
  last_updated: string;
}

const CACHE_KEY = "for_you_cache_v1";
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

const ForYouRow = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const load = async () => {
      try {
        // Pull recent watch history
        const { data: history, error: histErr } = await supabase
          .from("watch_progress")
          .select("title,media_type,last_updated")
          .eq("user_id", user.id)
          .order("last_updated", { ascending: false })
          .limit(15);

        if (histErr) throw histErr;
        if (!history || history.length < 2) return; // need some history first

        // Cache key based on a hash of the top 5 titles
        const sig = history.slice(0, 5).map((h) => `${h.media_type}:${h.title}`).join("|");
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (parsed.sig === sig && Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.items)) {
              if (!cancelled) setItems(parsed.items);
              return;
            }
          } catch {}
        }

        setLoading(true);
        const payload: HistoryRow[] = history as HistoryRow[];
        const { data, error: fnErr } = await supabase.functions.invoke("ai-recommendations", {
          body: { history: payload.map((h) => ({ title: h.title, media_type: h.media_type })) },
        });

        if (fnErr) throw fnErr;
        const results: MediaItem[] = (data?.results || []) as MediaItem[];
        if (!cancelled) {
          setItems(results);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ sig, ts: Date.now(), items: results }));
          } catch {}
        }
      } catch (e) {
        console.error("ForYouRow error:", e);
        if (!cancelled) setError("Couldn't load personalized picks right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null;
  if (!loading && !items.length && !error) return null;

  return (
    <section className="py-6 relative">
      <div className="flex items-center gap-2 mb-2 px-4 md:px-0">
        <Sparkles className="w-5 h-5 text-highlight" />
        <h2 className="text-xl md:text-2xl font-display font-bold">For You</h2>
        <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">
          AI picks based on your watch history
        </span>
      </div>
      {loading && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground px-4 md:px-0 py-8">
          <Loader2 className="w-4 h-4 animate-spin" />
          Curating your recommendations…
        </div>
      )}
      {error && !items.length && (
        <p className="text-sm text-muted-foreground px-4 md:px-0 py-4">{error}</p>
      )}
      {items.length > 0 && <MediaRow title="" items={items} />}
    </section>
  );
};

export default ForYouRow;