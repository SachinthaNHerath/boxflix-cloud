import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MediaCard from "@/components/MediaCard";
import LanguageFilter from "@/components/LanguageFilter";
import { getAnime, animeGenres } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import SEO from "@/components/SEO";
import PullToRefresh from "@/components/PullToRefresh";
import { useQueryClient } from "@tanstack/react-query";

type FilterType = "popular" | "top_rated" | "airing";

const Anime = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterType>("popular");
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ja");
  const [includeAdult, setIncludeAdult] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["anime", filter, selectedGenre, selectedLanguage, includeAdult, page],
    queryFn: () => getAnime(page, filter, selectedGenre || undefined, selectedLanguage, includeAdult),
  });

  const filters: { value: FilterType; label: string }[] = [
    { value: "popular", label: "Popular" },
    { value: "top_rated", label: "Top Rated" },
    { value: "airing", label: "Currently Airing" },
  ];

  const handleGenreChange = (genreId: number | null) => {
    setSelectedGenre(genreId);
    setPage(1);
  };

  const handleLanguageChange = (language: string) => {
    setSelectedLanguage(language);
    setPage(1);
  };

  const handleAdultToggle = (enabled: boolean) => {
    setIncludeAdult(enabled);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Anime — Popular & Top-Rated Anime Series | Boxflix"
        description="Discover popular, top-rated, and currently airing anime. Filter by genre and language to find your next favorite series on Boxflix."
        path="/anime"
      />
      <Navbar />

      <PullToRefresh onRefresh={() => queryClient.refetchQueries({ queryKey: ["anime"] })}>
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-8">Anime</h1>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <Button
                  key={f.value}
                  variant={filter === f.value ? "default" : "secondary"}
                  onClick={() => {
                    setFilter(f.value);
                    setPage(1);
                  }}
                  className={cn(
                    "transition-all",
                    filter === f.value && "shadow-glow"
                  )}
                >
                  {f.label}
                </Button>
              ))}
            </div>
            <LanguageFilter
              selectedLanguage={selectedLanguage}
              onLanguageChange={handleLanguageChange}
            />
          </div>

          {/* Genre Filter for Anime */}
          <ScrollArea className="w-full whitespace-nowrap mb-6">
            <div className="flex gap-2 pb-2">
              <Button
                variant={selectedGenre === null ? "default" : "outline"}
                size="sm"
                onClick={() => handleGenreChange(null)}
                className={cn(
                  "rounded-full text-xs",
                  selectedGenre === null && "shadow-glow"
                )}
              >
                All Genres
              </Button>
              {animeGenres.map((genre) => (
                <Button
                  key={genre.id}
                  variant={selectedGenre === genre.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleGenreChange(genre.id)}
                  className={cn(
                    "rounded-full text-xs",
                    selectedGenre === genre.id && "shadow-glow"
                  )}
                >
                  {genre.name}
                </Button>
              ))}
              <Button
                variant={includeAdult ? "default" : "outline"}
                size="sm"
                onClick={() => handleAdultToggle(!includeAdult)}
                className={cn(
                  "rounded-full text-xs border-destructive/50",
                  includeAdult && "bg-destructive hover:bg-destructive/90 shadow-glow"
                )}
              >
                18+
              </Button>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          {/* Anime Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {[...Array(18)].map((_, i) => (
                <div key={i} className="flex-shrink-0">
                  <div className="aspect-[2/3] rounded-xl shimmer" />
                  <div className="mt-3 h-4 w-3/4 rounded shimmer" />
                  <div className="mt-2 h-3 w-1/2 rounded shimmer" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {data?.results.map((anime, index) => (
                <div
                  key={anime.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <MediaCard item={anime} mediaType="tv" />
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {data && (
            <div className="flex justify-center gap-4 mt-12">
              <Button
                variant="secondary"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center text-muted-foreground">
                Page {page} of {Math.min(data.total_pages, 500)}
              </span>
              <Button
                variant="secondary"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= Math.min(data.total_pages, 500)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </main>
      </PullToRefresh>
      <Footer />
    </div>
  );
};

export default Anime;
