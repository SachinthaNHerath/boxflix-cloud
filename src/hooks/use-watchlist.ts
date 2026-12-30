import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { MediaItem } from "@/lib/tmdb";
import { toast } from "sonner";

export interface WatchlistItem {
  id: string;
  media_id: number;
  media_type: "movie" | "tv";
  title: string;
  poster_path: string | null;
  vote_average: number | null;
  release_date: string | null;
  first_air_date: string | null;
  added_at: string;
}

export const useWatchlist = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWatchlist = useCallback(async () => {
    if (!user) {
      setItems([]);
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("watchlist")
        .select("*")
        .eq("user_id", user.id)
        .order("added_at", { ascending: false });

      if (error) throw error;
      setItems((data || []).map(item => ({
        ...item,
        media_type: item.media_type as "movie" | "tv"
      })));
    } catch (error) {
      console.error("Error fetching watchlist:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWatchlist();

    // Subscribe to realtime changes for multi-device sync
    if (!user) return;

    const channel = supabase
      .channel(`watchlist-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "watchlist",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newItem = payload.new as WatchlistItem & { media_type: string };
            setItems((prev) => {
              // Avoid duplicates
              if (prev.some((item) => item.id === newItem.id)) return prev;
              return [
                {
                  ...newItem,
                  media_type: newItem.media_type as "movie" | "tv",
                },
                ...prev,
              ];
            });
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id: string }).id;
            setItems((prev) => prev.filter((item) => item.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchWatchlist, user]);

  const isInWatchlist = useCallback(
    (mediaId: number, mediaType: "movie" | "tv") => {
      return items.some(
        (item) => item.media_id === mediaId && item.media_type === mediaType
      );
    },
    [items]
  );

  const addToWatchlist = useCallback(
    async (item: MediaItem) => {
      if (!user) {
        toast.error("Please sign in to add to watchlist");
        return false;
      }

      const mediaType = item.media_type || (item.title ? "movie" : "tv");
      const title = item.title || item.name || "Unknown";

      try {
        const { error } = await supabase.from("watchlist").insert({
          user_id: user.id,
          media_id: item.id,
          media_type: mediaType,
          title: title,
          poster_path: item.poster_path,
          vote_average: item.vote_average,
          release_date: item.release_date || null,
          first_air_date: item.first_air_date || null,
        });

        if (error) {
          if (error.code === "23505") {
            toast.info("Already in your watchlist");
            return false;
          }
          throw error;
        }

        await fetchWatchlist();
        toast.success("Added to watchlist");
        return true;
      } catch (error) {
        console.error("Error adding to watchlist:", error);
        toast.error("Failed to add to watchlist");
        return false;
      }
    },
    [user, fetchWatchlist]
  );

  const removeFromWatchlist = useCallback(
    async (mediaId: number, mediaType: "movie" | "tv") => {
      if (!user) return false;

      try {
        const { error } = await supabase
          .from("watchlist")
          .delete()
          .eq("user_id", user.id)
          .eq("media_id", mediaId)
          .eq("media_type", mediaType);

        if (error) throw error;

        setItems((prev) =>
          prev.filter(
            (item) =>
              !(item.media_id === mediaId && item.media_type === mediaType)
          )
        );
        toast.success("Removed from watchlist");
        return true;
      } catch (error) {
        console.error("Error removing from watchlist:", error);
        toast.error("Failed to remove from watchlist");
        return false;
      }
    },
    [user]
  );

  const clearWatchlist = useCallback(async () => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("watchlist")
        .delete()
        .eq("user_id", user.id);

      if (error) throw error;

      setItems([]);
      toast.success("Watchlist cleared");
      return true;
    } catch (error) {
      console.error("Error clearing watchlist:", error);
      toast.error("Failed to clear watchlist");
      return false;
    }
  }, [user]);

  const toggleWatchlist = useCallback(
    async (item: MediaItem) => {
      const mediaType = item.media_type || (item.title ? "movie" : "tv");
      
      if (isInWatchlist(item.id, mediaType as "movie" | "tv")) {
        return removeFromWatchlist(item.id, mediaType as "movie" | "tv");
      } else {
        return addToWatchlist(item);
      }
    },
    [isInWatchlist, addToWatchlist, removeFromWatchlist]
  );

  return {
    items,
    isLoading,
    isInWatchlist,
    addToWatchlist,
    removeFromWatchlist,
    clearWatchlist,
    toggleWatchlist,
    refetch: fetchWatchlist,
  };
};
