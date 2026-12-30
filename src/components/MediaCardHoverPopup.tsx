import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Play, Plus, ThumbsUp, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { MediaItem, getBackdropUrl, getImageUrl, getVideos } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

interface MediaCardHoverPopupProps {
  item: MediaItem;
  mediaType: "movie" | "tv";
  anchorRect: DOMRect | null;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

const MediaCardHoverPopup = ({
  item,
  mediaType,
  anchorRect,
  onMouseEnter,
  onMouseLeave,
}: MediaCardHoverPopupProps) => {
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [loadingTrailer, setLoadingTrailer] = useState(true);

  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").split("-")[0];
  const rating = item.vote_average?.toFixed(1) || "N/A";
  const linkPath = mediaType === "movie" ? `/movie/${item.id}` : `/tv/${item.id}`;
  const watchPath = mediaType === "movie" ? `/watch/movie/${item.id}` : `/watch/tv/${item.id}/1/1`;

  useEffect(() => {
    let cancelled = false;
    const fetchTrailer = async () => {
      try {
        setLoadingTrailer(true);
        const videos = await getVideos(mediaType, item.id);
        if (cancelled) return;
        const trailer = videos.find(
          (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
        );
        setTrailerKey(trailer?.key || null);
      } catch {
        if (!cancelled) setTrailerKey(null);
      } finally {
        if (!cancelled) setLoadingTrailer(false);
      }
    };
    fetchTrailer();
    return () => { cancelled = true; };
  }, [item.id, mediaType]);

  if (!anchorRect) return null;

  // Position the popup centered above the card
  const popupWidth = 350;
  const popupLeft = anchorRect.left + anchorRect.width / 2 - popupWidth / 2;
  const popupTop = anchorRect.top - 20;

  // Clamp to viewport
  const clampedLeft = Math.max(8, Math.min(popupLeft, window.innerWidth - popupWidth - 8));

  return (
    <div
      className="fixed z-[9999] animate-scale-in"
      style={{
        left: clampedLeft,
        top: popupTop,
        width: popupWidth,
        transformOrigin: "center top",
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="rounded-xl overflow-hidden shadow-2xl bg-card border border-border/50">
        {/* Trailer / Backdrop area */}
        <div className="relative aspect-video bg-secondary overflow-hidden">
          {trailerKey && !loadingTrailer ? (
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&modestbranding=1&showinfo=0&rel=0&loop=1&playlist=${trailerKey}&iv_load_policy=3&fs=0&disablekb=1&playsinline=1&cc_load_policy=0`}
              className="w-full h-full pointer-events-none"
              allow="autoplay; encrypted-media"
              allowFullScreen
              title={`${title} trailer`}
            />
          ) : (
            <img
              src={
                item.backdrop_path
                  ? getBackdropUrl(item.backdrop_path, "w780")
                  : getImageUrl(item.poster_path)
              }
              alt={title}
              className="w-full h-full object-cover"
            />
          )}

          {/* Gradient overlay at bottom */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card to-transparent" />

          {/* Mute toggle */}
          {trailerKey && !loadingTrailer && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsMuted(!isMuted);
              }}
              className="absolute bottom-3 right-3 w-8 h-8 rounded-full border border-muted-foreground/50 flex items-center justify-center bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-foreground" />
              ) : (
                <Volume2 className="w-4 h-4 text-foreground" />
              )}
            </button>
          )}
        </div>

        {/* Info section */}
        <div className="p-4 space-y-3">
          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Link
              to={watchPath}
              className="w-9 h-9 rounded-full bg-foreground flex items-center justify-center hover:bg-foreground/90 transition-colors"
            >
              <Play className="w-4 h-4 text-background fill-current ml-0.5" />
            </Link>
            <button className="w-9 h-9 rounded-full border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors">
              <Plus className="w-4 h-4 text-foreground" />
            </button>
            <button className="w-9 h-9 rounded-full border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors">
              <ThumbsUp className="w-4 h-4 text-foreground" />
            </button>
            <div className="ml-auto">
              <Link
                to={linkPath}
                className="w-9 h-9 rounded-full border-2 border-muted-foreground/50 flex items-center justify-center hover:border-foreground transition-colors"
              >
                <ChevronDown className="w-4 h-4 text-foreground" />
              </Link>
            </div>
          </div>

          {/* Meta info */}
          <div className="flex items-center gap-2 text-xs">
            {item.vote_average > 0 && (
              <span className="text-green-400 font-semibold">
                {Math.round(item.vote_average * 10)}% Match
              </span>
            )}
            {year && (
              <span className="text-muted-foreground">{year}</span>
            )}
            <span className="px-1.5 py-0.5 border border-muted-foreground/40 rounded text-muted-foreground text-[10px]">
              HD
            </span>
            <div className="flex items-center gap-1 ml-auto">
              <svg className="w-3 h-3 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <span className="text-foreground font-medium">{rating}</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="font-display font-semibold text-sm text-foreground truncate">
            {title}
          </h3>

          {/* Type badge */}
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-highlight/90 text-background text-[10px] font-medium uppercase">
              {mediaType === "tv" ? "TV Series" : "Movie"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaCardHoverPopup;
