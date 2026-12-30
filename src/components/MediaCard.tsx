import { useState, useRef, useCallback, useEffect, memo } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";
import { MediaItem, getImageUrl, getBackdropUrl, getPosterSrcSet, getBackdropSrcSet } from "@/lib/tmdb";
import { prefetchRoute } from "@/lib/routePrefetch";
import { cn } from "@/lib/utils";
import MediaCardHoverPopup from "./MediaCardHoverPopup";
import OptimizedImage from "./OptimizedImage";

interface MediaCardProps {
  item: MediaItem;
  mediaType?: "movie" | "tv";
  className?: string;
  showRating?: boolean;
  variant?: "portrait" | "landscape";
}

const MediaCard = memo(({ item, mediaType, className, showRating = true, variant = "portrait" }: MediaCardProps) => {
  const type = mediaType || item.media_type || "movie";
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").split("-")[0];
  const rating = item.vote_average?.toFixed(1) || "N/A";
  const linkPath = type === "movie" ? `/movie/${item.id}` : `/tv/${item.id}`;

  const [showPopup, setShowPopup] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const cardRef = useRef<HTMLAnchorElement>(null);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoveringPopup = useRef(false);

  const updateRect = useCallback(() => {
    if (cardRef.current) {
      setAnchorRect(cardRef.current.getBoundingClientRect());
    }
  }, []);

  const handleMouseEnter = useCallback(() => {
    prefetchRoute(type === "movie" ? "movieDetails" : "tvDetails");
    hoverTimeout.current = setTimeout(() => {
      if (cardRef.current) {
        setAnchorRect(cardRef.current.getBoundingClientRect());
        setShowPopup(true);
      }
    }, 600);
  }, [type]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setTimeout(() => {
      if (!isHoveringPopup.current) {
        setShowPopup(false);
      }
    }, 100);
  }, []);

  useEffect(() => {
    if (!showPopup) return;
    const onScroll = () => updateRect();
    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
  }, [showPopup, updateRect]);

  const handlePopupMouseEnter = useCallback(() => {
    isHoveringPopup.current = true;
  }, []);

  const handlePopupMouseLeave = useCallback(() => {
    isHoveringPopup.current = false;
    setShowPopup(false);
  }, []);

  // Use smaller image sizes for cards
  const posterSize = variant === "landscape" ? "w780" : "w342";
  const imgSrc = variant === "landscape" && item.backdrop_path
    ? getBackdropUrl(item.backdrop_path, "w780")
    : getImageUrl(item.poster_path, posterSize);
  const imgSrcSet = variant === "landscape" && item.backdrop_path
    ? getBackdropSrcSet(item.backdrop_path)
    : getPosterSrcSet(item.poster_path);
  const imgSizes = variant === "landscape"
    ? "(min-width: 1024px) 320px, (min-width: 768px) 288px, (min-width: 640px) 240px, 208px"
    : "(min-width: 1280px) 176px, (min-width: 1024px) 192px, (min-width: 640px) 176px, 144px";

  if (variant === "landscape") {
    return (
      <>
        <Link
          ref={cardRef}
          to={linkPath}
          className={cn(
            "group relative block rounded-lg overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:shadow-card-hover",
            className
          )}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="relative aspect-video overflow-hidden bg-secondary">
            <OptimizedImage
              src={imgSrc}
              srcSet={imgSrcSet}
              sizes={imgSizes}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-highlight/90 text-background text-xs font-medium uppercase">
              {type === "tv" ? "TV" : "Movie"}
            </div>

            {showRating && item.vote_average > 0 && (
              <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-md glass text-xs font-medium">
                <svg className="w-3 h-3 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <span>{rating}</span>
              </div>
            )}

            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-foreground/20 backdrop-blur-sm flex items-center justify-center border border-foreground/30 transform scale-75 group-hover:scale-100 transition-transform duration-300">
                <Play className="w-5 h-5 text-foreground fill-current ml-0.5" />
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-3">
              <h3 className="font-display font-semibold text-sm sm:text-base text-foreground truncate drop-shadow-lg">
                {title}
              </h3>
              {year && (
                <p className="text-xs text-muted-foreground mt-0.5">{year}</p>
              )}
            </div>
          </div>
        </Link>

        {showPopup &&
          createPortal(
            <MediaCardHoverPopup
              item={item}
              mediaType={type}
              anchorRect={anchorRect}
              onMouseEnter={handlePopupMouseEnter}
              onMouseLeave={handlePopupMouseLeave}
            />,
            document.body
          )}
      </>
    );
  }

  // Default portrait variant
  return (
    <>
      <Link
        ref={cardRef}
        to={linkPath}
        className={cn(
          "group relative block rounded-xl overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-card-hover",
          className
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="relative aspect-[2/3] overflow-hidden bg-secondary">
          <OptimizedImage
            src={imgSrc}
            srcSet={imgSrcSet}
            sizes={imgSizes}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center shadow-glow transform scale-75 group-hover:scale-100 transition-transform duration-300">
              <Play className="w-6 h-6 text-primary-foreground fill-current ml-1" />
            </div>
          </div>

          {showRating && item.vote_average > 0 && (
            <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-md glass text-xs font-medium">
              <svg className="w-3 h-3 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              <span>{rating}</span>
            </div>
          )}

          <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-highlight/90 text-background text-xs font-medium uppercase">
            {type === "tv" ? "TV" : "Movie"}
          </div>
        </div>

        <div className="p-3 bg-card">
          <h3 className="font-medium text-sm truncate group-hover:text-highlight transition-colors">
            {title}
          </h3>
          {year && (
            <p className="text-xs text-muted-foreground mt-1">{year}</p>
          )}
        </div>
      </Link>

      {showPopup &&
        createPortal(
          <MediaCardHoverPopup
            item={item}
            mediaType={type}
            anchorRect={anchorRect}
            onMouseEnter={handlePopupMouseEnter}
            onMouseLeave={handlePopupMouseLeave}
          />,
          document.body
        )}
    </>
  );
});

MediaCard.displayName = "MediaCard";

export default MediaCard;
