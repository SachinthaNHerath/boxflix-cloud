import { useEffect, useRef, useState } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import { MediaItem } from "@/lib/tmdb";
import MediaCard from "./MediaCard";

interface VirtualMediaGridProps {
  items: MediaItem[];
  mediaType?: "movie" | "tv";
}

// Tailwind grid breakpoints we mirror: 2 / 3 / 4 / 5 / 6 cols.
function columnsForWidth(w: number) {
  if (w >= 1280) return 6; // xl
  if (w >= 1024) return 5; // lg
  if (w >= 768) return 4; // md
  if (w >= 640) return 3; // sm
  return 2;
}

const GAP = 16; // matches gap-4

const VirtualMediaGrid = ({ items, mediaType }: VirtualMediaGridProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState<number>(() =>
    typeof window === "undefined" ? 4 : columnsForWidth(window.innerWidth),
  );
  const [containerWidth, setContainerWidth] = useState<number>(0);

  useEffect(() => {
    const measure = () => {
      setColumns(columnsForWidth(window.innerWidth));
      if (containerRef.current) {
        setContainerWidth(containerRef.current.getBoundingClientRect().width);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const rowCount = Math.ceil(items.length / columns);

  // Estimated row height: poster aspect 2/3 + ~70px footer text/padding.
  const columnWidth = containerWidth > 0
    ? (containerWidth - GAP * (columns - 1)) / columns
    : 200;
  const rowHeight = Math.round((columnWidth * 3) / 2) + 70 + GAP;

  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => rowHeight,
    overscan: 4,
    scrollMargin: containerRef.current?.offsetTop ?? 0,
  });

  const virtualRows = virtualizer.getVirtualItems();

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: "relative",
        }}
      >
        {virtualRows.map((virtualRow) => {
          const startIndex = virtualRow.index * columns;
          const rowItems = items.slice(startIndex, startIndex + columns);
          return (
            <div
              key={virtualRow.key}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)`,
                display: "grid",
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                gap: `${GAP}px`,
                paddingBottom: `${GAP}px`,
              }}
            >
              {rowItems.map((item) => (
                <MediaCard key={item.id} item={item} mediaType={mediaType} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VirtualMediaGrid;