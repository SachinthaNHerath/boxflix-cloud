import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MediaCard from "@/components/MediaCard";
import { searchMulti } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { Search as SearchIcon, CalendarDays } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SEO from "@/components/SEO";

const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i);

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialYear = searchParams.get("year") ? Number(searchParams.get("year")) : undefined;
  const [query, setQuery] = useState(initialQuery);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedYear, setSelectedYear] = useState<number | undefined>(initialYear);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["search", searchTerm, page, selectedYear],
    queryFn: () => searchMulti(searchTerm, page, selectedYear),
    enabled: !!searchTerm,
  });

  useEffect(() => {
    if (initialQuery && initialQuery !== searchTerm) {
      setSearchTerm(initialQuery);
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchTerm(query.trim());
      setPage(1);
      const params: Record<string, string> = { q: query.trim() };
      if (selectedYear) params.year = selectedYear.toString();
      setSearchParams(params);
    }
  };

  const handleYearChange = (value: string) => {
    const year = value === "all" ? undefined : Number(value);
    setSelectedYear(year);
    setPage(1);
    if (searchTerm) {
      const params: Record<string, string> = { q: searchTerm };
      if (year) params.year = year.toString();
      setSearchParams(params);
    }
  };

  const filteredResults = data?.results.filter((item) => {
    if (item.media_type !== "movie" && item.media_type !== "tv") return false;
    if (selectedYear) {
      const dateStr = item.release_date || item.first_air_date || "";
      const itemYear = dateStr ? new Date(dateStr).getFullYear() : null;
      if (itemYear !== selectedYear) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={searchTerm ? `Search: ${searchTerm} | Boxflix` : "Search Movies, TV Shows & Anime | Boxflix"}
        description={searchTerm ? `Search results for "${searchTerm}" — find movies, TV shows, and anime on Boxflix.` : "Search the Boxflix library for movies, TV shows, and anime. Filter by release year to find exactly what you want."}
        path={searchTerm ? `/search?q=${encodeURIComponent(searchTerm)}` : "/search"}
        noindex={!!searchTerm}
      />
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-8">Search</h1>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative max-w-2xl">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, TV shows, anime..."
                className="w-full pl-12 pr-4 py-4 bg-secondary border border-border rounded-xl text-lg placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                autoFocus
              />
            </div>
          </form>

          {/* Year Filter */}
          <div className="flex items-center gap-3 mb-8">
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
            <Select value={selectedYear?.toString() || "all"} onValueChange={handleYearChange}>
              <SelectTrigger className="w-[140px] bg-secondary border-border">
                <SelectValue placeholder="All Years" />
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                <SelectItem value="all">All Years</SelectItem>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedYear && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleYearChange("all")}
                className="text-xs text-muted-foreground"
              >
                Clear
              </Button>
            )}
          </div>

          {/* Results */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="flex-shrink-0">
                  <div className="aspect-[2/3] rounded-xl shimmer" />
                  <div className="mt-3 h-4 w-3/4 rounded shimmer" />
                  <div className="mt-2 h-3 w-1/2 rounded shimmer" />
                </div>
              ))}
            </div>
          ) : searchTerm && filteredResults?.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">
                No results found for "{searchTerm}"
              </p>
            </div>
          ) : searchTerm ? (
            <>
              <p className="text-muted-foreground mb-6">
                Found {data?.total_results} results for "{searchTerm}"
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredResults?.map((item, index) => (
                  <div
                    key={item.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <MediaCard item={item} />
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {data && data.total_pages > 1 && (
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
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg">
                Start typing to search for movies and TV shows
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Search;
