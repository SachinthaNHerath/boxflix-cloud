import { useRef, memo, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MediaItem } from "@/lib/tmdb";
import MediaCard from "./MediaCard";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface MediaRowProps {
  title: string;
  items: MediaItem[];
  mediaType?: "movie" | "tv";
  className?: string;
  isLoading?: boolean;
  variant?: "portrait" | "landscape";
}

const MediaRow = memo(({ title, items, mediaType, className, isLoading, variant = "landscape" }: MediaRowProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.offsetWidth * 0.8;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const cardWidth = variant === "landscape" 
    ? "w-52 sm:w-60 md:w-72 lg:w-80" 
    : "w-36 md:w-44";

  const skeletonAspect = variant === "landscape" ? "aspect-video" : "aspect-[2/3]";

  // Memoize skeleton array
  const skeletons = useMemo(() => [...Array(6)], []);

  if (isLoading) {
    return (
      <section className={cn("py-6", className)}>
        <h2 className="text-xl md:text-2xl font-display font-bold mb-4 px-4 md:px-0">{title}</h2>
        <div className="flex gap-3 md:gap-4 overflow-hidden px-4 md:px-0">
          {skeletons.map((_, i) => (
            <div key={i} className={cn("flex-shrink-0", cardWidth)}>
              <div className={cn(skeletonAspect, "rounded-lg shimmer")} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!items?.length) return null;

  return (
    <section className={cn("py-6 relative group/row", className)}>
      <h2 className="text-xl md:text-2xl font-display font-bold mb-4 px-4 md:px-0">{title}</h2>

      <Button
        variant="ghost"
        size="icon"
        className="absolute left-0 top-1/2 translate-y-4 z-10 hidden md:flex opacity-0 group-hover/row:opacity-100 transition-opacity bg-background/80 hover:bg-background"
        onClick={() => scroll("left")}
        aria-label={`Scroll ${title} left`}
      >
        <ChevronLeft className="w-6 h-6" />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        className="absolute right-0 top-1/2 translate-y-4 z-10 hidden md:flex opacity-0 group-hover/row:opacity-100 transition-opacity bg-background/80 hover:bg-background"
        onClick={() => scroll("right")}
        aria-label={`Scroll ${title} right`}
      >
        <ChevronRight className="w-6 h-6" />
      </Button>

      <div
        ref={scrollRef}
        className="flex gap-3 md:gap-4 overflow-x-auto hide-scrollbar scroll-smooth px-4 md:px-0 snap-x snap-mandatory md:snap-none touch-pan-x overscroll-x-contain"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={cn("flex-shrink-0 snap-start", cardWidth)}
          >
            <MediaCard item={item} mediaType={mediaType} variant={variant} />
          </div>
        ))}
      </div>
    </section>
  );
});

MediaRow.displayName = "MediaRow";

export default MediaRow;
