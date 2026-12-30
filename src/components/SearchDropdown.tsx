import { useEffect, useRef, memo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search, Film, Tv, Loader2 } from "lucide-react";
import { searchMulti, getImageUrl, MediaItem } from "@/lib/tmdb";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/use-debounce";

interface SearchDropdownProps {
  query: string;
  isOpen: boolean;
  onClose: () => void;
  onSelect: () => void;
}

const SearchDropdown = memo(({ query, isOpen, onClose, onSelect }: SearchDropdownProps) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  const { data, isLoading } = useQuery({
    queryKey: ["search-live", debouncedQuery],
    queryFn: () => searchMulti(debouncedQuery, 1),
    enabled: debouncedQuery.length >= 2 && isOpen,
    staleTime: 60000,
  });

  const results = data?.results
    .filter((item): item is MediaItem & { media_type: "movie" | "tv" } => 
      item.media_type === "movie" || item.media_type === "tv"
    )
    .slice(0, 6) || [];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  if (!isOpen || query.length < 2) return null;

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full left-0 right-0 mt-2 bg-background/80 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200"
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : results.length > 0 ? (
        <div className="max-h-[400px] overflow-y-auto">
          {results.map((item) => (
            <Link
              key={`${item.media_type}-${item.id}`}
              to={`/${item.media_type}/${item.id}`}
              onClick={() => {
                onSelect();
                onClose();
              }}
              className="flex items-center gap-3 p-3 hover:bg-foreground/10 hover:backdrop-blur-sm transition-all duration-200"
            >
              <div className="w-12 h-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
                <img
                  src={getImageUrl(item.poster_path, "w92")}
                  alt={item.title || item.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  {item.media_type === "movie" ? (
                    <Film className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  ) : (
                    <Tv className="w-3.5 h-3.5 text-highlight flex-shrink-0" />
                  )}
                  <span className="font-medium text-sm truncate">
                    {item.title || item.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    {item.media_type === "movie" ? "Movie" : "TV Show"}
                  </span>
                  {(item.release_date || item.first_air_date) && (
                    <>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.release_date || item.first_air_date || "").getFullYear()}
                      </span>
                    </>
                  )}
                  {item.vote_average > 0 && (
                    <>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-xs text-highlight">
                        ★ {item.vote_average.toFixed(1)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </Link>
          ))}

          {data && data.total_results > 6 && (
            <Link
              to={`/search?q=${encodeURIComponent(query)}`}
              onClick={() => {
                onSelect();
                onClose();
              }}
              className="flex items-center justify-center gap-2 p-3 text-sm text-primary hover:bg-foreground/10 hover:backdrop-blur-sm border-t border-border/50 transition-all duration-200"
            >
              <Search className="w-4 h-4" />
              View all {data.total_results} results
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Search className="w-8 h-8 mb-2 opacity-50" />
          <p className="text-sm">No results found for "{query}"</p>
        </div>
      )}
    </div>
  );
});

SearchDropdown.displayName = "SearchDropdown";

export default SearchDropdown;
