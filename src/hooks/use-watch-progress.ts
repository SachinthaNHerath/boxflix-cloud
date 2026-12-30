import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface WatchProgressItem {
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

export const useWatchProgress = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<WatchProgressItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProgress = useCallback(async () => {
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
      
      // Filter items with 5-95% progress and cast media_type
      const filtered = (data || [])
        .map(item => ({
          ...item,
          media_type: item.media_type as "movie" | "tv"
        }))
        .filter(item => {
          if (item.duration_seconds <= 0) return false;
          const percentage = (item.watched_seconds / item.duration_seconds) * 100;
          return percentage > 5 && percentage < 95;
        })
        .slice(0, 10);
      
      setItems(filtered);
    } catch (error) {
      console.error("Error fetching watch progress:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProgress();

    // Subscribe to realtime changes for multi-device sync
    if (!user) return;

    const channel = supabase
      .channel(`watch-progress-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "watch_progress",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
            const newItem = payload.new as WatchProgressItem & { media_type: string };
            setItems((prev) => {
              // Filter to maintain 5-95% progress range
              if (newItem.duration_seconds <= 0) return prev;
              const percentage = (newItem.watched_seconds / newItem.duration_seconds) * 100;
              if (percentage <= 5 || percentage >= 95) {
                // Remove if outside range
                return prev.filter((item) => item.id !== newItem.id);
              }
              
              const exists = prev.findIndex((item) => item.id === newItem.id);
              const mappedItem = {
                ...newItem,
                media_type: newItem.media_type as "movie" | "tv",
              };
              
              if (exists >= 0) {
                const updated = [...prev];
                updated[exists] = mappedItem;
                return updated.sort((a, b) => 
                  new Date(b.last_updated).getTime() - new Date(a.last_updated).getTime()
                ).slice(0, 10);
              }
              return [mappedItem, ...prev].slice(0, 10);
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
  }, [fetchProgress, user]);

  const updateProgress = useCallback(
    async (data: {
      mediaId: number;
      mediaType: "movie" | "tv";
      title: string;
      posterPath: string | null;
      backdropPath: string | null;
      watchedSeconds: number;
      durationSeconds: number;
      seasonNumber?: string;
      episodeNumber?: string;
    }) => {
      if (!user) return false;

      try {
        const { error } = await supabase.from("watch_progress").upsert(
          {
            user_id: user.id,
            media_id: data.mediaId,
            media_type: data.mediaType,
            title: data.title,
            poster_path: data.posterPath,
            backdrop_path: data.backdropPath,
            watched_seconds: data.watchedSeconds,
            duration_seconds: data.durationSeconds,
            last_season_watched: data.seasonNumber || null,
            last_episode_watched: data.episodeNumber || null,
            last_updated: new Date().toISOString(),
          },
          {
            onConflict: "user_id,media_id,media_type",
          }
        );

        if (error) throw error;
        return true;
      } catch (error) {
        console.error("Error updating watch progress:", error);
        return false;
      }
    },
    [user]
  );

  const clearProgress = useCallback(async () => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("watch_progress")
        .delete()
        .eq("user_id", user.id);

      if (error) throw error;

      setItems([]);
      return true;
    } catch (error) {
      console.error("Error clearing watch progress:", error);
      return false;
    }
  }, [user]);

  const removeProgress = useCallback(
    async (mediaId: number, mediaType: "movie" | "tv") => {
      if (!user) return false;

      try {
        const { error } = await supabase
          .from("watch_progress")
          .delete()
          .eq("user_id", user.id)
          .eq("media_id", mediaId)
          .eq("media_type", mediaType);

        if (error) throw error;

        setItems(prev =>
          prev.filter(
            item => !(item.media_id === mediaId && item.media_type === mediaType)
          )
        );
        return true;
      } catch (error) {
        console.error("Error removing watch progress:", error);
        return false;
      }
    },
    [user]
  );

  const getProgressPercent = useCallback((item: WatchProgressItem) => {
    if (item.duration_seconds <= 0) return 0;
    return Math.round((item.watched_seconds / item.duration_seconds) * 100);
  }, []);

  return {
    items,
    isLoading,
    updateProgress,
    clearProgress,
    removeProgress,
    getProgressPercent,
    refetch: fetchProgress,
  };
};
