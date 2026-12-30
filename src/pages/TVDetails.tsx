import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { Play, Star, Calendar, Heart, ArrowLeft, ChevronDown, Users, Lock, Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import MediaRow from "@/components/MediaRow";
import { getTVDetails, getSeasonDetails, getBackdropUrl, getImageUrl, getEnhancedSimilar, getVideos, getCredits } from "@/lib/tmdb";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useWatchlist } from "@/hooks/use-watchlist";
import { useAuth } from "@/contexts/AuthContext";
import SEO from "@/components/SEO";
import Reviews from "@/components/Reviews";

const TVDetails = () => {
  const { id } = useParams();
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [isSeasonDropdownOpen, setIsSeasonDropdownOpen] = useState(false);
  const { user } = useAuth();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();

  const { data: show, isLoading } = useQuery({
    queryKey: ["tv", id],
    queryFn: () => getTVDetails(Number(id)),
    enabled: !!id,
  });

  const { data: seasonData } = useQuery({
    queryKey: ["season", id, selectedSeason],
    queryFn: () => getSeasonDetails(Number(id), selectedSeason),
    enabled: !!id && selectedSeason > 0,
  });

  const { data: moreLikeThis } = useQuery({
    queryKey: ["moreLikeThis", "tv", id, show?.genres?.map((g) => g.id).join(",")],
    queryFn: () => getEnhancedSimilar("tv", Number(id), show?.genres?.map((g) => g.id) || []),
    enabled: !!id && !!show,
  });

  const { data: videos } = useQuery({
    queryKey: ["videos", "tv", id],
    queryFn: () => getVideos("tv", Number(id)),
    enabled: !!id,
  });

  const { data: credits } = useQuery({
    queryKey: ["credits", "tv", id],
    queryFn: () => getCredits("tv", Number(id)),
    enabled: !!id,
  });

  // Get official trailer
  const trailer = videos?.find(
    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser") && v.official
  ) || videos?.find((v) => v.site === "YouTube" && v.type === "Trailer");

  // Get top 10 cast members
  const topCast = credits?.slice(0, 10) || [];

  const inWatchlist = show ? isInWatchlist(show.id, "tv") : false;

  const handleToggleWatchlist = () => {
    if (!show) return;
    toggleWatchlist({
      ...show,
      media_type: "tv",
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

  if (!show) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 container mx-auto px-4 text-center">
          <p className="text-muted-foreground">TV Show not found</p>
        </div>
      </div>
    );
  }

  const validSeasons = show.seasons?.filter((s) => s.season_number > 0) || [];
  const posterAbsUrl = show.poster_path ? `https://image.tmdb.org/t/p/w500${show.poster_path}` : undefined;
  const ogImageUrl = show.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${show.backdrop_path}`
    : posterAbsUrl;
  const tvJsonLd = {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    name: show.name,
    description: show.overview,
    image: posterAbsUrl,
    startDate: show.first_air_date,
    numberOfSeasons: show.number_of_seasons,
    aggregateRating: show.vote_average
      ? {
          "@type": "AggregateRating",
          ratingValue: show.vote_average.toFixed(1),
          ratingCount: 1,
          bestRating: "10",
        }
      : undefined,
    genre: show.genres?.map((g) => g.name),
  };

  return (
    <div className="min-h-screen bg-background relative">
      <SEO
        title={`${show.name} — Watch on Boxflix`}
        description={(show.overview || `Watch ${show.name} on Boxflix.`).slice(0, 160)}
        path={`/tv/${show.id}`}
        image={ogImageUrl}
        type="video.tv_show"
        jsonLd={tvJsonLd}
      />
      {/* Ambient Glow Background */}
      {show.backdrop_path && (
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <div 
            className="absolute inset-[-50%] blur-3xl saturate-150"
            style={{
              backgroundImage: `url(${getBackdropUrl(show.backdrop_path)})`,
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
          src={getBackdropUrl(show.backdrop_path)}
          alt={show.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 gradient-hero" />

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
              src={getImageUrl(show.poster_path, "w500")}
              alt={show.name}
              className="w-full rounded-xl shadow-card"
            />
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="text-3xl md:text-5xl font-display font-bold mb-4">
              {show.name}
            </h1>

            {show.tagline && (
              <p className="text-muted-foreground italic mb-4">{show.tagline}</p>
            )}

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="font-medium">{show.vote_average.toFixed(1)}</span>
              </div>
              {show.number_of_seasons && (
                <span className="text-muted-foreground">
                  {show.number_of_seasons} Season{show.number_of_seasons > 1 ? "s" : ""}
                </span>
              )}
              {show.first_air_date && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  <span>{show.first_air_date.split("-")[0]}</span>
                </div>
              )}
            </div>

            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-6">
              {show.genres.map((genre) => (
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
              {show.overview}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap gap-4">
              {user ? (
                <Link to={`/watch/tv/${show.id}/1/1`}>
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
                {inWatchlist ? "Remove" : "Add to Watchlist"}
              </Button>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="lg"
                      variant="secondary"
                      disabled
                      className="opacity-70 cursor-not-allowed"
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

        {/* Seasons & Episodes */}
        {validSeasons.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-2xl font-display font-bold">Episodes</h2>
              
              {/* Season Dropdown */}
              <div className="relative">
                <Button
                  variant="secondary"
                  onClick={() => setIsSeasonDropdownOpen(!isSeasonDropdownOpen)}
                  className="flex items-center gap-2"
                >
                  Season {selectedSeason}
                  <ChevronDown className={cn("w-4 h-4 transition-transform", isSeasonDropdownOpen && "rotate-180")} />
                </Button>
                
                {isSeasonDropdownOpen && (
                  <div className="absolute top-full mt-2 w-40 bg-card border border-border rounded-lg shadow-lg z-20 max-h-60 overflow-auto">
                    {validSeasons.map((season) => (
                      <button
                        key={season.id}
                        onClick={() => {
                          setSelectedSeason(season.season_number);
                          setIsSeasonDropdownOpen(false);
                        }}
                        className={cn(
                          "w-full px-4 py-2 text-left hover:bg-secondary transition-colors",
                          selectedSeason === season.season_number && "bg-secondary text-highlight"
                        )}
                      >
                        Season {season.season_number}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Episodes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {seasonData?.episodes.map((episode) => (
                user ? (
                  <Link
                    key={episode.id}
                    to={`/watch/tv/${id}/${selectedSeason}/${episode.episode_number}`}
                    className="group bg-card rounded-xl overflow-hidden hover:bg-secondary/50 transition-colors"
                  >
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={episode.still_path ? getImageUrl(episode.still_path, "w500") : getBackdropUrl(show.backdrop_path, "w780")}
                        alt={episode.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-background/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center shadow-glow">
                          <Play className="w-5 h-5 text-primary-foreground fill-current ml-0.5" />
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-1 rounded bg-background/80 text-xs font-medium">
                        E{episode.episode_number}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium truncate group-hover:text-highlight transition-colors">
                        {episode.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {episode.overview || "No description available."}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <Link
                    key={episode.id}
                    to="/auth"
                    className="group bg-card rounded-xl overflow-hidden hover:bg-secondary/50 transition-colors"
                  >
                    <div className="relative aspect-video overflow-hidden">
                      <img
                        src={episode.still_path ? getImageUrl(episode.still_path, "w500") : getBackdropUrl(show.backdrop_path, "w780")}
                        alt={episode.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center">
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-1 rounded bg-background/80 text-xs font-medium">
                        E{episode.episode_number}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium truncate group-hover:text-highlight transition-colors">
                        {episode.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        Sign in to watch
                      </p>
                    </div>
                  </Link>
                )
              ))}
            </div>
          </div>
        )}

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

        {/* More Like This (enhanced similarity) */}
        <div className="mt-16">
          {moreLikeThis && moreLikeThis.length > 0 && (
            <MediaRow
              title="More Like This"
              items={moreLikeThis}
              mediaType="tv"
            />
          )}
        </div>

        <Reviews mediaId={show.id} mediaType="tv" />
      </div>
    </div>
  );
};

export default TVDetails;
