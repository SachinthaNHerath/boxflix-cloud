import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Star, MessageSquare, Trash2, Loader2, Pencil } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Props {
  mediaId: number;
  mediaType: "movie" | "tv";
}

type ReviewRow = {
  id: string;
  user_id: string;
  rating: number;
  content: string | null;
  created_at: string;
  updated_at: string;
};

type ProfileRow = {
  user_id: string;
  username: string | null;
  avatar_url: string | null;
};

const StarRow = ({
  value,
  onChange,
  size = "md",
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: "sm" | "md";
}) => {
  const [hover, setHover] = useState<number | null>(null);
  const interactive = !!onChange;
  const display = hover ?? value;
  const cls = size === "sm" ? "w-4 h-4" : "w-5 h-5";
  return (
    <div
      className="flex items-center gap-0.5"
      onMouseLeave={() => setHover(null)}
      role={interactive ? "radiogroup" : undefined}
      aria-label="Rating"
    >
      {Array.from({ length: 10 }).map((_, i) => {
        const n = i + 1;
        const filled = n <= display;
        return (
          <button
            key={n}
            type="button"
            disabled={!interactive}
            onMouseEnter={() => interactive && setHover(n)}
            onClick={() => onChange?.(n)}
            className={cn(
              "transition-transform",
              interactive && "hover:scale-110 cursor-pointer",
              !interactive && "cursor-default"
            )}
            aria-label={`${n} of 10`}
          >
            <Star
              className={cn(
                cls,
                filled ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground/40"
              )}
            />
          </button>
        );
      })}
    </div>
  );
};

const Reviews = ({ mediaId, mediaType }: Props) => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const queryKey = ["reviews", mediaType, mediaId] as const;

  const { data: reviews = [], isLoading } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("id,user_id,rating,content,created_at,updated_at")
        .eq("media_id", mediaId)
        .eq("media_type", mediaType)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as ReviewRow[];
    },
  });

  // Fetch reviewer profiles in a second query so we don't depend on Supabase
  // relationship resolution syntax.
  const userIds = useMemo(() => Array.from(new Set(reviews.map((r) => r.user_id))), [reviews]);
  const { data: profiles = [] } = useQuery({
    queryKey: ["reviews-profiles", userIds.sort().join(",")],
    enabled: userIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("user_id,username,avatar_url")
        .in("user_id", userIds);
      if (error) throw error;
      return (data || []) as ProfileRow[];
    },
  });

  const profileMap = useMemo(() => {
    const m = new Map<string, ProfileRow>();
    profiles.forEach((p) => m.set(p.user_id, p));
    return m;
  }, [profiles]);

  const myReview = useMemo(
    () => reviews.find((r) => r.user_id === user?.id),
    [reviews, user?.id]
  );

  const avg = useMemo(() => {
    if (!reviews.length) return null;
    return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  }, [reviews]);

  // --- Form state -----------------------------------------------------------
  const [editing, setEditing] = useState(false);
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");

  useEffect(() => {
    if (myReview && editing) {
      setRating(myReview.rating);
      setContent(myReview.content || "");
    }
  }, [myReview, editing]);

  const upsertMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in required");
      if (rating < 1) throw new Error("Pick a rating from 1 to 10");
      const { error } = await supabase
        .from("reviews")
        .upsert(
          {
            user_id: user.id,
            media_id: mediaId,
            media_type: mediaType,
            rating,
            content: content.trim() || null,
          },
          { onConflict: "user_id,media_id,media_type" }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: myReview ? "Review updated" : "Review posted" });
      setEditing(false);
      setRating(0);
      setContent("");
    },
    onError: (err: Error) =>
      toast({ title: "Could not save review", description: err.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!myReview) return;
      const { error } = await supabase.from("reviews").delete().eq("id", myReview.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast({ title: "Review deleted" });
    },
  });

  return (
    <section className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-highlight" />
          <h2 className="text-2xl font-display font-bold">Community Reviews</h2>
          {reviews.length > 0 && (
            <span className="text-sm text-muted-foreground">
              ({reviews.length})
            </span>
          )}
        </div>
        {avg !== null && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-border/50">
            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="font-medium tabular-nums">{avg.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">/ 10</span>
          </div>
        )}
      </div>

      {/* Write / edit form */}
      {!user ? (
        <div className="rounded-xl border border-border/60 bg-card/50 p-5 text-center">
          <p className="text-sm text-muted-foreground mb-3">
            Sign in to leave your own review.
          </p>
          <Link to="/auth">
            <Button size="sm">Sign In</Button>
          </Link>
        </div>
      ) : editing || !myReview ? (
        <div className="rounded-xl border border-border/60 bg-card/50 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-sm font-medium">
              {myReview ? "Edit your review" : "Write a review"}
            </span>
            <StarRow value={rating || (myReview?.rating ?? 0)} onChange={setRating} />
          </div>
          <Textarea
            placeholder="Share your thoughts (optional)…"
            value={content}
            onChange={(e) => setContent(e.target.value.slice(0, 2000))}
            rows={4}
            className="resize-none"
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground tabular-nums">
              {content.length}/2000
            </span>
            <div className="flex gap-2">
              {myReview && (
                <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => upsertMutation.mutate()}
                disabled={upsertMutation.isPending || rating < 1}
                className="shadow-glow"
              >
                {upsertMutation.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {myReview ? "Save changes" : "Post review"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Reviews list */}
      <div className="mt-6 space-y-4">
        {isLoading && (
          <>
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-24 rounded-xl shimmer" />
            ))}
          </>
        )}
        {!isLoading && reviews.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">
            No reviews yet. Be the first to share what you thought!
          </p>
        )}
        {reviews.map((r) => {
          const profile = profileMap.get(r.user_id);
          const name = profile?.username || "Viewer";
          const isMine = user?.id === r.user_id;
          return (
            <article
              key={r.id}
              className={cn(
                "rounded-xl border bg-card/50 p-5",
                isMine ? "border-highlight/40" : "border-border/60"
              )}
            >
              <header className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="w-9 h-9">
                    <AvatarImage src={profile?.avatar_url || undefined} alt={name} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{name}</span>
                      {isMine && (
                        <span className="text-[10px] uppercase tracking-wider font-semibold bg-highlight/20 text-highlight px-1.5 py-0.5 rounded">
                          You
                        </span>
                      )}
                    </div>
                    <time className="text-xs text-muted-foreground">
                      {new Date(r.created_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                      {r.updated_at !== r.created_at && " (edited)"}
                    </time>
                  </div>
                </div>
                <StarRow value={r.rating} size="sm" />
              </header>
              {r.content && (
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {r.content}
                </p>
              )}
              {isMine && (
                <div className="flex justify-end gap-2 mt-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setRating(r.rating);
                      setContent(r.content || "");
                      setEditing(true);
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => deleteMutation.mutate()}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Delete
                  </Button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default Reviews;