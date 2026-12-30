import { useQuery } from "@tanstack/react-query";
import { getMovieGenres, getTVGenres, Genre } from "@/lib/tmdb";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "./ui/scroll-area";

interface GenreFilterProps {
  mediaType: "movie" | "tv";
  selectedGenre: number | null;
  onGenreChange: (genreId: number | null) => void;
  showAdultFilter?: boolean;
  isAdultEnabled?: boolean;
  onAdultToggle?: (enabled: boolean) => void;
}

const GenreFilter = ({ 
  mediaType, 
  selectedGenre, 
  onGenreChange,
  showAdultFilter = true,
  isAdultEnabled = false,
  onAdultToggle
}: GenreFilterProps) => {
  const { data: genres, isLoading } = useQuery({
    queryKey: ["genres", mediaType],
    queryFn: () => (mediaType === "movie" ? getMovieGenres() : getTVGenres()),
  });

  if (isLoading) {
    return (
      <div className="flex gap-2 mb-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-8 w-20 rounded-full shimmer" />
        ))}
      </div>
    );
  }

  return (
    <ScrollArea className="w-full whitespace-nowrap mb-6">
      <div className="flex gap-2 pb-2">
        <Button
          variant={selectedGenre === null ? "default" : "outline"}
          size="sm"
          onClick={() => onGenreChange(null)}
          className={cn(
            "rounded-full text-xs",
            selectedGenre === null && "shadow-glow"
          )}
        >
          All Genres
        </Button>
        {genres?.map((genre: Genre) => (
          <Button
            key={genre.id}
            variant={selectedGenre === genre.id ? "default" : "outline"}
            size="sm"
            onClick={() => onGenreChange(genre.id)}
            className={cn(
              "rounded-full text-xs",
              selectedGenre === genre.id && "shadow-glow"
            )}
          >
            {genre.name}
          </Button>
        ))}
        {showAdultFilter && onAdultToggle && (
          <Button
            variant={isAdultEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => onAdultToggle(!isAdultEnabled)}
            className={cn(
              "rounded-full text-xs border-destructive/50",
              isAdultEnabled && "bg-destructive hover:bg-destructive/90 shadow-glow"
            )}
          >
            18+
          </Button>
        )}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
};

export default GenreFilter;
