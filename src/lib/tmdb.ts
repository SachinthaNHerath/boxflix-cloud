import { supabase } from "@/integrations/supabase/client";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export interface MediaItem {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: "movie" | "tv";
  genre_ids?: number[];
}

export interface MediaDetails extends MediaItem {
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  genres: { id: number; name: string }[];
  status: string;
  tagline?: string;
  seasons?: Season[];
  belongs_to_collection?: {
    id: number;
    name: string;
    poster_path: string | null;
    backdrop_path: string | null;
  } | null;
}

export interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  poster_path: string | null;
  air_date: string;
}

export interface Episode {
  id: number;
  name: string;
  overview: string;
  episode_number: number;
  season_number: number;
  still_path: string | null;
  air_date: string;
  runtime: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface SearchResult {
  page: number;
  results: MediaItem[];
  total_pages: number;
  total_results: number;
}

export const getImageUrl = (path: string | null, size: string = "w500"): string => {
  if (!path) return "https://via.placeholder.com/500x750?text=No+Image";
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export const getBackdropUrl = (path: string | null, size: string = "original"): string => {
  if (!path) return "";
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

// Responsive srcset helpers. TMDB exposes multiple poster/backdrop widths;
// browsers pick the best one based on the rendered size + DPR.
const POSTER_WIDTHS = [185, 342, 500, 780];
const BACKDROP_WIDTHS = [300, 780, 1280];

export const getPosterSrcSet = (path: string | null): string => {
  if (!path) return "";
  return POSTER_WIDTHS.map((w) => `${TMDB_IMAGE_BASE}/w${w}${path} ${w}w`).join(", ");
};

export const getBackdropSrcSet = (path: string | null): string => {
  if (!path) return "";
  return BACKDROP_WIDTHS.map((w) => `${TMDB_IMAGE_BASE}/w${w}${path} ${w}w`).join(", ");
};

// Advanced discover filters shared by movies + TV.
export interface AdvancedFilters {
  yearFrom?: number;
  yearTo?: number;
  minRating?: number;        // vote_average.gte (0-10)
  minVotes?: number;         // vote_count.gte
  runtimeFrom?: number;      // minutes, movies only
  runtimeTo?: number;        // minutes, movies only
  country?: string;          // ISO 3166-1 (e.g. "US","LK","IN","KR")
}

export const countries: { code: string; name: string }[] = [
  { code: "", name: "All Countries" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "LK", name: "Sri Lanka" },
  { code: "IN", name: "India" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "CN", name: "China" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "TR", name: "Turkey" },
  { code: "TH", name: "Thailand" },
  { code: "RU", name: "Russia" },
];

const applyAdvancedFilters = (
  params: Record<string, string>,
  filters: AdvancedFilters | undefined,
  mediaType: "movie" | "tv"
) => {
  if (!filters) return;
  const dateKey = mediaType === "movie" ? "primary_release_date" : "first_air_date";
  if (filters.yearFrom) params[`${dateKey}.gte`] = `${filters.yearFrom}-01-01`;
  if (filters.yearTo) params[`${dateKey}.lte`] = `${filters.yearTo}-12-31`;
  if (filters.minRating && filters.minRating > 0) {
    params["vote_average.gte"] = filters.minRating.toString();
  }
  if (filters.minVotes && filters.minVotes > 0) {
    params["vote_count.gte"] = filters.minVotes.toString();
  }
  if (mediaType === "movie") {
    if (filters.runtimeFrom && filters.runtimeFrom > 0) {
      params["with_runtime.gte"] = filters.runtimeFrom.toString();
    }
    if (filters.runtimeTo && filters.runtimeTo > 0) {
      params["with_runtime.lte"] = filters.runtimeTo.toString();
    }
  }
  if (filters.country) params["with_origin_country"] = filters.country;
};

const fetchTMDB = async <T>(endpoint: string, params: Record<string, string> = {}): Promise<T> => {
  const { data, error } = await supabase.functions.invoke('tmdb-proxy', {
    body: { endpoint, params }
  });

  if (error) {
    console.error('TMDB proxy error:', error);
    throw new Error(`TMDB API error: ${error.message}`);
  }

  if (data.error) {
    throw new Error(`TMDB API error: ${data.error}`);
  }

  return data as T;
};

export const getTrending = async (mediaType: "movie" | "tv" | "all" = "all", timeWindow: "day" | "week" = "week"): Promise<MediaItem[]> => {
  const data = await fetchTMDB<{ results: MediaItem[] }>(`/trending/${mediaType}/${timeWindow}`);
  return data.results;
};

export const getPopularMovies = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/movie/popular", { page: page.toString() });
};

export const getPopularTVShows = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/tv/popular", { page: page.toString() });
};

export const getTopRatedMovies = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/movie/top_rated", { page: page.toString() });
};

export const getTopRatedTVShows = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/tv/top_rated", { page: page.toString() });
};

export const getOnTheAirTVShows = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/tv/on_the_air", { page: page.toString() });
};

export const getAiringTodayTVShows = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/tv/airing_today", { page: page.toString() });
};

export const getUpcomingMovies = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/movie/upcoming", { page: page.toString() });
};

export const getNowPlayingMovies = async (page: number = 1): Promise<SearchResult> => {
  return fetchTMDB<SearchResult>("/movie/now_playing", { page: page.toString() });
};

export const getMovieDetails = async (id: number): Promise<MediaDetails> => {
  return fetchTMDB<MediaDetails>(`/movie/${id}`);
};

export const getTVDetails = async (id: number): Promise<MediaDetails> => {
  return fetchTMDB<MediaDetails>(`/tv/${id}`);
};

export const getSeasonDetails = async (tvId: number, seasonNumber: number): Promise<{ episodes: Episode[] }> => {
  return fetchTMDB<{ episodes: Episode[] }>(`/tv/${tvId}/season/${seasonNumber}`);
};

export const searchMulti = async (query: string, page: number = 1, year?: number): Promise<SearchResult> => {
  const params: Record<string, string> = { query, page: page.toString() };
  if (year) {
    params.year = year.toString();
  }
  return fetchTMDB<SearchResult>("/search/multi", params);
};

export const getMovieGenres = async (): Promise<Genre[]> => {
  const data = await fetchTMDB<{ genres: Genre[] }>("/genre/movie/list");
  return data.genres;
};

export const getTVGenres = async (): Promise<Genre[]> => {
  const data = await fetchTMDB<{ genres: Genre[] }>("/genre/tv/list");
  return data.genres;
};

export const discoverMovies = async (page: number = 1, genreId?: number, sortBy: string = "popularity.desc", language?: string, includeAdult: boolean = false, advanced?: AdvancedFilters): Promise<SearchResult> => {
  const params: Record<string, string> = {
    page: page.toString(),
    sort_by: sortBy,
    include_adult: includeAdult.toString()
  };
  if (genreId) {
    params.with_genres = genreId.toString();
  }
  if (language && language !== "all") {
    params.with_original_language = language;
  }
  applyAdvancedFilters(params, advanced, "movie");
  return fetchTMDB<SearchResult>("/discover/movie", params);
};

export const discoverTV = async (page: number = 1, genreId?: number, sortBy: string = "popularity.desc", language?: string, includeAdult: boolean = false, advanced?: AdvancedFilters): Promise<SearchResult> => {
  const params: Record<string, string> = {
    page: page.toString(),
    sort_by: sortBy,
    include_adult: includeAdult.toString()
  };
  if (genreId) {
    params.with_genres = genreId.toString();
  }
  if (language && language !== "all") {
    params.with_original_language = language;
  }
  applyAdvancedFilters(params, advanced, "tv");
  return fetchTMDB<SearchResult>("/discover/tv", params);
};

export const getSimilar = async (mediaType: "movie" | "tv", id: number): Promise<MediaItem[]> => {
  const data = await fetchTMDB<{ results: MediaItem[] }>(`/${mediaType}/${id}/similar`);
  return data.results;
};

export const getRecommendations = async (mediaType: "movie" | "tv", id: number): Promise<MediaItem[]> => {
  const data = await fetchTMDB<{ results: MediaItem[] }>(`/${mediaType}/${id}/recommendations`);
  return data.results;
};

// --- Improved similarity algorithm -----------------------------------------
// Merges TMDB's `similar` + `recommendations`, dedupes, then re-ranks by
// shared genres, vote average, and popularity.
export const getEnhancedSimilar = async (
  mediaType: "movie" | "tv",
  id: number,
  baseGenreIds: number[] = []
): Promise<MediaItem[]> => {
  const [similar, recs] = await Promise.all([
    getSimilar(mediaType, id).catch(() => []),
    getRecommendations(mediaType, id).catch(() => []),
  ]);

  const baseSet = new Set(baseGenreIds);
  const merged = new Map<number, MediaItem & { _source: "rec" | "sim" }>();

  // Recommendations get priority since TMDB weighs user behavior higher.
  recs.forEach((m) => merged.set(m.id, { ...m, _source: "rec" }));
  similar.forEach((m) => {
    if (!merged.has(m.id)) merged.set(m.id, { ...m, _source: "sim" });
  });

  const scored = Array.from(merged.values())
    .filter((m) => m.id !== id && (m.poster_path || m.backdrop_path))
    .map((m) => {
      const sharedGenres = (m.genre_ids || []).filter((g) => baseSet.has(g)).length;
      const ratingScore = (m.vote_average || 0) / 10;          // 0..1
      const popularityScore = Math.min((m as any).popularity ? Math.log10(((m as any).popularity || 1) + 1) / 3 : 0, 1);
      const sourceBoost = m._source === "rec" ? 0.4 : 0;
      const genreBoost = sharedGenres * 0.35;
      const score = sourceBoost + genreBoost + ratingScore * 0.6 + popularityScore * 0.3;
      return { item: m, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 24)
    .map(({ item }) => {
      // strip internal field before returning
      const { _source, ...rest } = item;
      return rest as MediaItem;
    });

  return scored;
};

// --- Collections / Franchises ----------------------------------------------
export interface CollectionInfo {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: MediaItem[];
}

export const getCollection = async (collectionId: number): Promise<CollectionInfo> => {
  return fetchTMDB<CollectionInfo>(`/collection/${collectionId}`);
};

// --- Region trending --------------------------------------------------------
// "Trending in Sri Lanka" — combines local-origin titles and titles released
// to the LK region recently. Falls back to discover by origin country.
export const getSriLankaTrending = async (): Promise<MediaItem[]> => {
  const [films, shows] = await Promise.all([
    fetchTMDB<SearchResult>("/discover/movie", {
      sort_by: "popularity.desc",
      with_origin_country: "LK",
      page: "1",
    }).catch(() => ({ results: [] } as SearchResult)),
    fetchTMDB<SearchResult>("/discover/tv", {
      sort_by: "popularity.desc",
      with_origin_country: "LK",
      page: "1",
    }).catch(() => ({ results: [] } as SearchResult)),
  ]);

  const movieItems = (films.results || []).map((m) => ({ ...m, media_type: "movie" as const }));
  const tvItems = (shows.results || []).map((m) => ({ ...m, media_type: "tv" as const }));

  return [...movieItems, ...tvItems]
    .filter((m) => m.poster_path)
    .sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0))
    .slice(0, 20);
};

export const getVideos = async (mediaType: "movie" | "tv", id: number): Promise<Video[]> => {
  const data = await fetchTMDB<{ results: Video[] }>(`/${mediaType}/${id}/videos`);
  return data.results;
};

export const getCredits = async (mediaType: "movie" | "tv", id: number): Promise<CastMember[]> => {
  const data = await fetchTMDB<{ cast: CastMember[] }>(`/${mediaType}/${id}/credits`);
  return data.cast;
};

export const getAnime = async (page: number = 1, filter: "popular" | "top_rated" | "airing" = "popular", additionalGenreId?: number, language: string = "ja", includeAdult: boolean = false): Promise<SearchResult> => {
  const genreIds = additionalGenreId ? `16,${additionalGenreId}` : "16";
  
  const baseParams: Record<string, string> = {
    with_genres: genreIds,
    page: page.toString(),
    include_adult: includeAdult.toString(),
  };

  // Only add language filter if not "all"
  if (language && language !== "all") {
    baseParams.with_original_language = language;
  }

  switch (filter) {
    case "top_rated":
      return fetchTMDB<SearchResult>("/discover/tv", {
        ...baseParams,
        sort_by: "vote_average.desc",
        "vote_count.gte": "100"
      });
    case "airing":
      return fetchTMDB<SearchResult>("/discover/tv", {
        ...baseParams,
        sort_by: "first_air_date.desc",
        "first_air_date.lte": new Date().toISOString().split('T')[0],
        "first_air_date.gte": new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    default:
      return fetchTMDB<SearchResult>("/discover/tv", {
        ...baseParams,
        sort_by: "popularity.desc"
      });
  }
};

// Common anime sub-genres (that work with Animation genre)
export const animeGenres: Genre[] = [
  { id: 10759, name: "Action & Adventure" },
  { id: 35, name: "Comedy" },
  { id: 18, name: "Drama" },
  { id: 10765, name: "Sci-Fi & Fantasy" },
  { id: 10749, name: "Romance" },
  { id: 9648, name: "Mystery" },
  { id: 80, name: "Crime" },
];
