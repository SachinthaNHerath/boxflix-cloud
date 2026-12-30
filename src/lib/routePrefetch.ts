// Lazy route prefetch helpers. Importing the chunk on hover/focus warms the
// module cache so the actual navigation feels instant.
const loaders = {
  movies: () => import("@/pages/Movies"),
  tv: () => import("@/pages/TVShows"),
  anime: () => import("@/pages/Anime"),
  search: () => import("@/pages/Search"),
  watchlist: () => import("@/pages/Watchlist"),
  history: () => import("@/pages/WatchHistory"),
  profile: () => import("@/pages/Profile"),
  movieDetails: () => import("@/pages/MovieDetails"),
  tvDetails: () => import("@/pages/TVDetails"),
  watch: () => import("@/pages/WatchPage"),
  auth: () => import("@/pages/Auth"),
} as const;

export type PrefetchRoute = keyof typeof loaders;

const prefetched = new Set<PrefetchRoute>();

export function prefetchRoute(route: PrefetchRoute) {
  if (prefetched.has(route)) return;
  prefetched.add(route);
  // Fire and forget; ignore errors (e.g. offline / chunk hash rotation).
  loaders[route]().catch(() => prefetched.delete(route));
}

// Map a pathname to a known prefetch key, for generic <Link> wiring.
export function routeKeyForPath(path: string): PrefetchRoute | null {
  if (path === "/movies") return "movies";
  if (path === "/tv") return "tv";
  if (path === "/anime") return "anime";
  if (path === "/search") return "search";
  if (path === "/watchlist") return "watchlist";
  if (path === "/history") return "history";
  if (path === "/profile") return "profile";
  if (path === "/auth") return "auth";
  if (path.startsWith("/movie/")) return "movieDetails";
  if (path.startsWith("/tv/")) return "tvDetails";
  if (path.startsWith("/watch/")) return "watch";
  return null;
}