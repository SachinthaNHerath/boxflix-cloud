import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import MediaRow from "@/components/MediaRow";
import ContinueWatching from "@/components/ContinueWatching";
import AdBanner from "@/components/AdBanner";
import SEO from "@/components/SEO";
import ForYouRow from "@/components/ForYouRow";
import PullToRefresh from "@/components/PullToRefresh";
import { useQueryClient } from "@tanstack/react-query";
import {
  getTrending,
  getPopularMovies,
  getPopularTVShows,
  getTopRatedMovies,
  getNowPlayingMovies,
  getUpcomingMovies,
  getSriLankaTrending
} from "@/lib/tmdb";

const Index = () => {
  const queryClient = useQueryClient();
  const { data: trending, isLoading: trendingLoading } = useQuery({
    queryKey: ["trending"],
    queryFn: () => getTrending("all", "week"),
  });

  const { data: popularMovies, isLoading: moviesLoading } = useQuery({
    queryKey: ["popularMovies"],
    queryFn: () => getPopularMovies(),
  });

  const { data: popularTV, isLoading: tvLoading } = useQuery({
    queryKey: ["popularTV"],
    queryFn: () => getPopularTVShows(),
  });

  const { data: topRated, isLoading: topRatedLoading } = useQuery({
    queryKey: ["topRatedMovies"],
    queryFn: () => getTopRatedMovies(),
  });

  const { data: nowPlaying, isLoading: nowPlayingLoading } = useQuery({
    queryKey: ["nowPlaying"],
    queryFn: () => getNowPlayingMovies(),
  });

  const { data: upcoming, isLoading: upcomingLoading } = useQuery({
    queryKey: ["upcoming"],
    queryFn: () => getUpcomingMovies(),
  });

  const { data: lkTrending, isLoading: lkLoading } = useQuery({
    queryKey: ["lkTrending"],
    queryFn: () => getSriLankaTrending(),
    staleTime: 1000 * 60 * 60,
  });

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Boxflix — Stream Movies, TV Shows & Anime"
        description="Discover and stream trending movies, popular TV shows, and anime. Build your watchlist and pick up where you left off on Boxflix."
        path="/"
      />
      <Navbar />

      <PullToRefresh
        onRefresh={() =>
          queryClient.refetchQueries({
            predicate: (q) =>
              ["trending", "popularMovies", "popularTV", "topRatedMovies", "nowPlaying", "upcoming", "lkTrending", "continueWatching", "forYou"]
                .includes(q.queryKey[0] as string),
          })
        }
      >
      <main>
        <h1 className="sr-only">Boxflix — Stream Movies and TV Shows</h1>
        <HeroSection items={trending || []} isLoading={trendingLoading} />

        <div className="container mx-auto -mt-20 relative z-10">
          <ContinueWatching />

          <ForYouRow />

          <MediaRow
            title="Trending Now"
            items={trending?.slice(5) || []}
            isLoading={trendingLoading}
          />

          <MediaRow
            title="Now Playing"
            items={nowPlaying?.results || []}
            mediaType="movie"
            isLoading={nowPlayingLoading}
          />

          {(lkLoading || (lkTrending && lkTrending.length > 0)) && (
            <MediaRow
              title="🇱🇰 Trending in Sri Lanka"
              items={lkTrending || []}
              isLoading={lkLoading}
            />
          )}

          <MediaRow
            title="Popular Movies"
            items={popularMovies?.results || []}
            mediaType="movie"
            isLoading={moviesLoading}
          />

          <AdBanner size="large" className="my-8" />

          <MediaRow
            title="Popular TV Shows"
            items={popularTV?.results || []}
            mediaType="tv"
            isLoading={tvLoading}
          />

          <MediaRow
            title="Top Rated"
            items={topRated?.results || []}
            mediaType="movie"
            isLoading={topRatedLoading}
          />

          <MediaRow
            title="Coming Soon"
            items={upcoming?.results || []}
            mediaType="movie"
            isLoading={upcomingLoading}
          />

          <AdBanner size="medium" className="my-8" />
        </div>
      </main>
      </PullToRefresh>

      <AdBanner size="small" className="my-6" />

      <Footer />
    </div>
  );
};

export default Index;
