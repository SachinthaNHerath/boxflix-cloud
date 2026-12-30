import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VirtualMediaGrid from "@/components/VirtualMediaGrid";
import GenreFilter from "@/components/GenreFilter";
import LanguageFilter from "@/components/LanguageFilter";
import { discoverMovies } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import SEO from "@/components/SEO";
import AdvancedFiltersPanel from "@/components/AdvancedFilters";
import type { AdvancedFilters } from "@/lib/tmdb";
import PullToRefresh from "@/components/PullToRefresh";
import { useQueryClient } from "@tanstack/react-query";

type FilterType = "popular" | "top_rated" | "now_playing" | "upcoming";

const sortByMap: Record<FilterType, string> = {
  popular: "popularity.desc",
  top_rated: "vote_average.desc",
  now_playing: "primary_release_date.desc",
  upcoming: "primary_release_date.asc",
};

const Movies = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterType>("popular");
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("all");
  const [includeAdult, setIncludeAdult] = useState(false);
  const [page, setPage] = useState(1);
  const [advanced, setAdvanced] = useState<AdvancedFilters>({});

  const { data, isLoading } = useQuery({
    queryKey: ["movies", filter, selectedGenre, selectedLanguage, includeAdult, advanced, page],
    queryFn: () =>
      discoverMovies(page, selectedGenre || undefined, sortByMap[filter], selectedLanguage, includeAdult, advanced),
  });

  const filters: { value: FilterType; label: string }[] = [
    { value: "popular", label: "Popular" },
    { value: "top_rated", label: "Top Rated" },
    { value: "now_playing", label: "Now Playing" },
    { value: "upcoming", label: "Upcoming" },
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
        title="Movies — Browse Popular & Top-Rated Films | Boxflix"
        description="Browse popular, top-rated, now playing, and upcoming movies. Filter by genre and language to find your next watch on Boxflix."
        path="/movies"
      />
      <Navbar />

      <PullToRefresh onRefresh={() => queryClient.refetchQueries({ queryKey: ["movies"] })}>
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-8">Movies</h1>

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
            <AdvancedFiltersPanel
              value={advanced}
              onChange={(next) => {
                setAdvanced(next);
                setPage(1);
              }}
              showRuntime
            />
          </div>

          {/* Genre Filter */}
          <GenreFilter
            mediaType="movie"
            selectedGenre={selectedGenre}
            onGenreChange={handleGenreChange}
            showAdultFilter={true}
            isAdultEnabled={includeAdult}
            onAdultToggle={handleAdultToggle}
          />

          {/* Movies Grid (window-virtualized) */}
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
            <VirtualMediaGrid items={data?.results ?? []} mediaType="movie" />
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
                Page {page} of {data.total_pages}
              </span>
              <Button
                variant="secondary"
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= data.total_pages}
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

export default Movies;
