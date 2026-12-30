import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { Play, Star, Clock, Calendar, Heart, ArrowLeft, Users, Lock, Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import MediaRow from "@/components/MediaRow";
import { getMovieDetails, getBackdropUrl, getImageUrl, getEnhancedSimilar, getVideos, getCredits } from "@/lib/tmdb";
import CollectionSection from "@/components/CollectionSection";
import Reviews from "@/components/Reviews";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useWatchlist } from "@/hooks/use-watchlist";
import { useAuth } from "@/contexts/AuthContext";
import SEO from "@/components/SEO";

const MovieDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  const { data: movie, isLoading } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => getMovieDetails(Number(id)),
    enabled: !!id,
  });

  const { data: moreLikeThis } = useQuery({
    queryKey: ["moreLikeThis", "movie", id, movie?.genres?.map((g) => g.id).join(",")],
    queryFn: () => getEnhancedSimilar("movie", Number(id), movie?.genres?.map((g) => g.id) || []),
    enabled: !!id && !!movie,
  });

  const { data: videos } = useQuery({
    queryKey: ["videos", "movie", id],
    queryFn: () => getVideos("movie", Number(id)),
    enabled: !!id,
  });

  const { data: credits } = useQuery({
    queryKey: ["credits", "movie", id],
    queryFn: () => getCredits("movie", Number(id)),
    enabled: !!id,
  });

  // Get official trailer
  const trailer = videos?.find(
    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser") && v.official
  ) || videos?.find((v) => v.site === "YouTube" && v.type === "Trailer");

  // Get top 10 cast members
  const topCast = credits?.slice(0, 10) || [];

  const inWatchlist = movie ? isInWatchlist(movie.id, "movie") : false;

  const handleToggleWatchlist = () => {
    if (!movie) return;
    toggleWatchlist({
      ...movie,
      media_type: "movie",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-20 shimmer h-[60vh]" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 container mx-auto px-4 text-center">
          <p className="text-muted-foreground">Movie not found</p>
        </div>
      </div>
    );
  }

  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;
  const posterAbsUrl = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : undefined;
  // OG image: prefer the wide backdrop (closer to the 1.91:1 ratio social
  // platforms expect). Falls back to the poster, then the sitewide default.
  const ogImageUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
    : posterAbsUrl;
  const movieJsonLd = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    description: movie.overview,
    image: posterAbsUrl,
    datePublished: movie.release_date,
    aggregateRating: movie.vote_average
      ? {
          "@type": "AggregateRating",
          ratingValue: movie.vote_average.toFixed(1),
          ratingCount: 1,
          bestRating: "10",
        }
      : undefined,
    genre: movie.genres?.map((g) => g.name),
  };

  return (
    <div className="min-h-screen bg-background relative">
      <SEO
        title={`${movie.title} (${movie.release_date?.split("-")[0] || ""}) — Watch on Boxflix`}
        description={(movie.overview || `Watch ${movie.title} on Boxflix.`).slice(0, 160)}
        path={`/movie/${movie.id}`}
        image={ogImageUrl}
        type="video.movie"
        jsonLd={movieJsonLd}
      />
      {/* Ambient Glow Background */}
      {movie.backdrop_path && (
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div 
            className="absolute inset-[-50%] blur-3xl saturate-150"
            style={{
              backgroundImage: `url(${getBackdropUrl(movie.backdrop_path)})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              animation: 'ambient-pulse 4s ease-in-out infinite',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/90 to-background" />
        </div>
      )}

      <Navbar />

      {/* Hero */}
      <div className="relative h-[60vh] md:h-[70vh]">
        <img
          src={getBackdropUrl(movie.backdrop_path)}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 gradient-hero" />

        {/* Back Button */}
        <Link to="/" className="absolute top-24 left-4 md:left-8">
          <Button variant="ghost" size="icon" className="glass" aria-label="Back to home">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 -mt-48 relative z-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 w-48 md:w-64 mx-auto md:mx-0">
            <img
              src={getImageUrl(movie.poster_path, "w500")}
              alt={movie.title}
              className="w-full rounded-xl shadow-card"
            />
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="text-3xl md:text-5xl font-display font-bold mb-4">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-muted-foreground italic mb-4">{movie.tagline}</p>
            )}

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="font-medium">{movie.vote_average.toFixed(1)}</span>
              </div>
              {runtime && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{runtime}</span>
                </div>
              )}
              {movie.release_date && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{movie.release_date.split("-")[0]}</span>
                </div>
              )}
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-6">
              {movie.genres.map((genre) => (
                <span
                  key={genre.id}
                  className="px-3 py-1 rounded-full bg-secondary text-sm"
                >
                  {genre.name}
                </span>
              ))}
            </div>

            {/* Overview */}
            <p className="text-muted-foreground leading-relaxed mb-8 max-w-3xl">
              {movie.overview}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap gap-4">
              {user ? (
                <Link to={`/watch/movie/${movie.id}`}>
                  <Button size="lg" className="hover-glow">
                    <Play className="w-5 h-5 mr-2 fill-current" />
                    Watch Now
                  </Button>
                </Link>
              ) : (
                <Link to="/auth">
                  <Button size="lg" variant="secondary">
                    <Lock className="w-5 h-5 mr-2" />
                    Sign In to Watch
                  </Button>
                </Link>
              )}
              <Button
                size="lg"
                variant={inWatchlist ? "destructive" : "secondary"}
                onClick={handleToggleWatchlist}
              >
                <Heart className={`w-5 h-5 mr-2 ${inWatchlist ? "fill-current" : ""}`} />
                {inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
              </Button>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="lg"
                      variant="secondary"
                      disabled
                      className="opacity-70 cursor-not-allowed relative"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Download
                      <span className="ml-2 text-[10px] uppercase tracking-wider font-semibold bg-highlight/20 text-highlight px-2 py-0.5 rounded-full">
                        Soon
                      </span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Offline downloads are coming soon</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        </div>

        {/* Official Trailer */}
        {trailer && (
          <div className="mt-16">
            <h2 className="text-2xl font-display font-bold mb-6">Official Trailer</h2>
            <div className="relative aspect-video max-w-4xl rounded-xl overflow-hidden shadow-card">
              <iframe
                src={`https://www.youtube.com/embed/${trailer.key}`}
                title={trailer.name}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              />
            </div>
          </div>
        )}

        {/* Top Cast */}
        {topCast.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center gap-2 mb-6">
              <Users className="w-6 h-6 text-highlight" />
              <h2 className="text-2xl font-display font-bold">Top Cast</h2>
            </div>
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="flex gap-4 pb-4">
                {topCast.map((member) => (
                  <div
                    key={member.id}
                    className="flex-shrink-0 w-32 text-center group"
                  >
                    <div className="relative w-32 h-32 rounded-full overflow-hidden mb-3 mx-auto ring-2 ring-transparent group-hover:ring-highlight transition-all">
                      <img
                        src={member.profile_path 
                          ? getImageUrl(member.profile_path, "w185")
                          : "https://via.placeholder.com/185x185?text=No+Image"
                        }
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="font-medium text-sm truncate">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{member.character}</p>
                  </div>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </div>
        )}

        {/* Collection / Franchise */}
        {movie.belongs_to_collection && (
          <CollectionSection
            collectionId={movie.belongs_to_collection.id}
            collectionName={movie.belongs_to_collection.name}
          />
        )}

        {/* More Like This (enhanced similarity) */}
        <div className="mt-16">
          {moreLikeThis && moreLikeThis.length > 0 && (
            <MediaRow
              title="More Like This"
              items={moreLikeThis}
              mediaType="movie"
            />
          )}
        </div>

        <Reviews mediaId={movie.id} mediaType="movie" />
      </div>
    </div>
  );
};

export default MovieDetails;
