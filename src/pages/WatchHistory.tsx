import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { History, Trash2, Loader2, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { getImageUrl } from "@/lib/tmdb";
import { toast } from "sonner";
import SEO from "@/components/SEO";
import EmptyState from "@/components/EmptyState";

interface HistoryItem {
  id: string;
  media_id: number;
  media_type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  watched_seconds: number;
  duration_seconds: number;
  last_season_watched: string | null;
  last_episode_watched: string | null;
  last_updated: string;
}

const WatchHistory = () => {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    if (!user) {
      setItems([]);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("watch_progress")
        .select("*")
        .eq("user_id", user.id)
        .order("last_updated", { ascending: false });

      if (error) throw error;

      // Filter items with >= 95% progress (completed)
      const completed = (data || [])
        .map((item) => ({
          ...item,
          media_type: item.media_type as "movie" | "tv",
        }))
        .filter((item) => {
          if (item.duration_seconds <= 0) return false;
          const percentage = (item.watched_seconds / item.duration_seconds) * 100;
          return percentage >= 95;
        });

      setItems(completed);
    } catch (error) {
      console.error("Error fetching watch history:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const removeFromHistory = async (mediaId: number, mediaType: "movie" | "tv") => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("watch_progress")
        .delete()
        .eq("user_id", user.id)
        .eq("media_id", mediaId)
        .eq("media_type", mediaType);

      if (error) throw error;

      setItems((prev) =>
        prev.filter(
          (item) => !(item.media_id === mediaId && item.media_type === mediaType)
        )
      );
      toast.success("Removed from history");
    } catch (error) {
      console.error("Error removing from history:", error);
      toast.error("Failed to remove from history");
    }
  };

  const clearHistory = async () => {
    if (!user) return;

    try {
      // Only delete completed items (>= 95% progress)
      const completedIds = items.map((item) => item.id);
      
      if (completedIds.length === 0) return;

      const { error } = await supabase
        .from("watch_progress")
        .delete()
        .in("id", completedIds);

      if (error) throw error;

      setItems([]);
      toast.success("Watch history cleared");
    } catch (error) {
      console.error("Error clearing history:", error);
      toast.error("Failed to clear history");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isLoadingState = authLoading || isLoading;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Watch History | Boxflix"
        description="Pick up where you left off. View and manage your Boxflix watch history."
        path="/history"
        noindex
      />
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold">Watch History</h1>
            {items.length > 0 && (
              <Button variant="destructive" onClick={clearHistory}>
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>

          {!user && !authLoading ? (
            <EmptyState
              icon={<History className="w-10 h-10 text-highlight" />}
              title="Sign in to see your history"
              description="Track every movie and episode you've finished, and pick up exactly where you left off across devices."
              primaryCta={{ label: "Sign In", to: "/auth" }}
              secondaryCta={{ label: "Browse Content", to: "/" }}
            />
          ) : isLoadingState ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<History className="w-10 h-10 text-highlight" />}
              title="No completed watches yet"
              description="Finish a movie or episode and it will show up here. Your 'Continue Watching' row tracks anything still in progress."
              primaryCta={{ label: "Start Watching", to: "/" }}
              secondaryCta={{ label: "Top Rated Movies", to: "/movies" }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="relative group animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <Link to={`/${item.media_type}/${item.media_id}`}>
                    <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-secondary">
                      {item.poster_path ? (
                        <img
                          src={getImageUrl(item.poster_path, "w500")}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <History className="w-12 h-12 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      {/* Completed badge */}
                      <div className="absolute top-2 left-2 bg-primary/90 text-primary-foreground px-2 py-1 rounded-full text-xs flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Completed
                      </div>
                    </div>
                    <div className="mt-2">
                      <h3 className="font-medium text-sm line-clamp-1">{item.title}</h3>
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground capitalize">
                          {item.media_type}
                          {item.media_type === "tv" &&
                            item.last_season_watched &&
                            item.last_episode_watched &&
                            ` • S${item.last_season_watched}E${item.last_episode_watched}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(item.last_updated)}
                        </p>
                      </div>
                    </div>
                  </Link>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeFromHistory(item.media_id, item.media_type);
                    }}
                    className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-destructive flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4 text-destructive-foreground" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default WatchHistory;
