import { useParams, Link, useNavigate } from "react-router-dom";
import adSideImage from "@/assets/ad-side.png";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronLeft, ChevronRight, List, Loader2, AlertCircle, Maximize2, Minimize2, SkipForward, FastForward } from "lucide-react";
import { getMovieDetails, getTVDetails, getSeasonDetails, getImageUrl } from "@/lib/tmdb";
import { getMovieEmbedUrl, getTVEmbedUrl, SERVER_OPTIONS, ServerType } from "@/lib/vidlink";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useOrientation } from "@/hooks/use-orientation";
import { useGestureControls } from "@/hooks/use-gesture-controls";
import { GestureOverlay, SeekOverlay } from "@/components/GestureOverlay";
import { useKeyboardControls } from "@/hooks/use-keyboard-controls";
import { useWatchProgress } from "@/hooks/use-watch-progress";
import { useAuth } from "@/contexts/AuthContext";

const STORAGE_KEY = "preferred_server";
const LOAD_TIMEOUT = 15000;
const AUTO_HIDE_DELAY = 3000;

const getStoredServer = (): ServerType => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && ["vidlink", "vidsrc", "autoembed", "multiembed"].includes(stored)) {
      return stored as ServerType;
    }
  } catch {}
  return "autoembed";
};

const getNextServer = (currentServer: ServerType): ServerType | null => {
  const currentIndex = SERVER_OPTIONS.findIndex(s => s.id === currentServer);
  const nextIndex = currentIndex + 1;
  if (nextIndex < SERVER_OPTIONS.length) {
    return SERVER_OPTIONS[nextIndex].id;
  }
  return null;
};

const WatchPage = () => {
  const { type, id, season, episode } = useParams();
  const navigate = useNavigate();
  const { isLandscapeMobile } = useOrientation();
  const { user, loading: authLoading } = useAuth();
  const { updateProgress } = useWatchProgress();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth", { state: { from: `/watch/${type}/${id}${season ? `/${season}/${episode}` : ""}` } });
    }
  }, [user, authLoading, navigate, type, id, season, episode]);
  
  const [showEpisodeList, setShowEpisodeList] = useState(false);
  const [selectedServer, setSelectedServer] = useState<ServerType>(getStoredServer);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [triedServers, setTriedServers] = useState<ServerType[]>([]);
  const [showControls, setShowControls] = useState(true);
  const [isTheaterMode, setIsTheaterMode] = useState(false);
  const [showServerHelper, setShowServerHelper] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [skipIntroDismissed, setSkipIntroDismissed] = useState(false);
  
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const serverHelperTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gestureContainerRef = useRef<HTMLDivElement>(null);

  // Gesture controls for brightness, volume, and seek
  const { 
    bindContainer: bindGestureContainer, 
    gestureState, 
    seekState,
    brightness 
  } = useGestureControls({
    enabled: isLandscapeMobile || isTheaterMode,
    sensitivity: 0.8,
    seekSeconds: 10,
    onSeek: (direction, seconds) => {
      // Note: Can't control iframe video directly due to cross-origin
      // The visual feedback shows what would happen
      console.log(`Seek ${direction}: ${seconds}s`);
    },
  });


  // Bind gesture container
  useEffect(() => {
    bindGestureContainer(gestureContainerRef.current);
  }, [bindGestureContainer]);



  // Auto-hide controls in landscape mode
  const resetControlsTimer = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    
    if (isLandscapeMobile || isTheaterMode) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, AUTO_HIDE_DELAY);
    }
  }, [isLandscapeMobile, isTheaterMode]);

  // Show controls on any interaction
  const handleInteraction = useCallback(() => {
    resetControlsTimer();
  }, [resetControlsTimer]);

  useEffect(() => {
    resetControlsTimer();
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isLandscapeMobile, isTheaterMode, resetControlsTimer]);

  // Request fullscreen for theater mode
  const toggleTheaterMode = useCallback(() => {
    if (!isTheaterMode && containerRef.current) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    setIsTheaterMode(!isTheaterMode);
  }, [isTheaterMode]);

  // Keyboard controls for video playback
  useKeyboardControls({
    enabled: true,
    onToggleFullscreen: toggleTheaterMode,
    onSeekForward: (seconds) => {
      console.log(`Seek forward: ${seconds}s`);
    },
    onSeekBackward: (seconds) => {
      console.log(`Seek backward: ${seconds}s`);
    },
    onTogglePlay: () => {
      console.log("Toggle play/pause");
    },
    seekSeconds: 10,
  });

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsTheaterMode(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handleServerChange = (server: ServerType) => {
    setSelectedServer(server);
    setIsLoading(true);
    setLoadError(false);
    setTriedServers([]);
    try {
      localStorage.setItem(STORAGE_KEY, server);
    } catch {}
  };

  const tryNextServer = useCallback(() => {
    const nextServer = getNextServer(selectedServer);
    if (nextServer && !triedServers.includes(nextServer)) {
      toast.info(`${SERVER_OPTIONS.find(s => s.id === selectedServer)?.name} failed, trying ${SERVER_OPTIONS.find(s => s.id === nextServer)?.name}...`);
      setTriedServers(prev => [...prev, selectedServer]);
      setSelectedServer(nextServer);
      setIsLoading(true);
      setLoadError(false);
    } else {
      setLoadError(true);
      setIsLoading(false);
      toast.error("All servers failed to load");
    }
  }, [selectedServer, triedServers]);

  const handleIframeLoad = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (serverHelperTimeoutRef.current) {
      clearTimeout(serverHelperTimeoutRef.current);
    }
    setIsLoading(false);
    setLoadError(false);
    setShowServerHelper(false);
    
    // Show helper after 20 seconds, then auto-hide after 10 seconds
    serverHelperTimeoutRef.current = setTimeout(() => {
      setShowServerHelper(true);
      setTimeout(() => {
        setShowServerHelper(false);
      }, 10000);
    }, 20000);
  }, []);

  const handleIframeError = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    tryNextServer();
  }, [tryNextServer]);

  useEffect(() => {
    if (isLoading) {
      timeoutRef.current = setTimeout(() => {
        console.log(`Server ${selectedServer} timed out after ${LOAD_TIMEOUT}ms`);
        tryNextServer();
      }, LOAD_TIMEOUT);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isLoading, selectedServer, tryNextServer]);

  const isTV = type === "tv";
  const seasonNum = parseInt(season || "1");
  const episodeNum = parseInt(episode || "1");

  const { data: movieDetails } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => getMovieDetails(Number(id)),
    enabled: !isTV && !!id,
  });

  const { data: tvDetails } = useQuery({
    queryKey: ["tv", id],
    queryFn: () => getTVDetails(Number(id)),
    enabled: isTV && !!id,
  });

  const { data: seasonDetails } = useQuery({
    queryKey: ["season", id, seasonNum],
    queryFn: () => getSeasonDetails(Number(id), seasonNum),
    enabled: isTV && !!id,
  });

  const details = isTV ? tvDetails : movieDetails;
  const title = details?.title || details?.name || "Loading...";
  const backdropUrl = details?.backdrop_path ? getImageUrl(details.backdrop_path, "w1280") : null;
  const embedUrl = isTV
    ? getTVEmbedUrl(Number(id), seasonNum, episodeNum, selectedServer)
    : getMovieEmbedUrl(Number(id), selectedServer);

  // Listen for progress updates from VidLink iframe and sync to database
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://vidlink.pro") return;

      if (event.data?.type === "MEDIA_DATA" && user && details) {
        const mediaData = event.data.data;
        // Also save to localStorage for backwards compatibility
        localStorage.setItem("vidLinkProgress", JSON.stringify(mediaData));
        
        // Find the current media's progress
        const mediaKey = `${isTV ? "tv" : "movie"}-${id}`;
        const progress = mediaData[mediaKey];
        
        if (progress) {
          const watched = progress.progress?.watched || 0;
          const duration = progress.progress?.duration || 0;
          setCurrentTime(watched);
          setTotalDuration(duration);
          updateProgress({
            mediaId: Number(id),
            mediaType: isTV ? "tv" : "movie",
            title: details.title || details.name || "Unknown",
            posterPath: details.poster_path || null,
            backdropPath: details.backdrop_path || null,
            watchedSeconds: progress.progress?.watched || 0,
            durationSeconds: progress.progress?.duration || 0,
            seasonNumber: isTV ? String(seasonNum) : undefined,
            episodeNumber: isTV ? String(episodeNum) : undefined,
          });
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [user, details, id, isTV, seasonNum, episodeNum, updateProgress]);

  useEffect(() => {
    setIsLoading(true);
    setLoadError(false);
    setTriedServers([]);
    setShowServerHelper(false);
    setCurrentTime(0);
    setTotalDuration(0);
    setSkipIntroDismissed(false);
    if (serverHelperTimeoutRef.current) {
      clearTimeout(serverHelperTimeoutRef.current);
    }
  }, [id, season, episode]);

  // Cleanup server helper timeout on unmount
  useEffect(() => {
    return () => {
      if (serverHelperTimeoutRef.current) {
        clearTimeout(serverHelperTimeoutRef.current);
      }
    };
  }, []);

  const currentEpisode = seasonDetails?.episodes.find(
    (ep) => ep.episode_number === episodeNum
  );

  const hasPrevEpisode = episodeNum > 1;
  const hasNextEpisode = seasonDetails?.episodes && episodeNum < seasonDetails.episodes.length;
  const validSeasons = tvDetails?.seasons?.filter((s) => s.season_number > 0) || [];

  const goToPrevEpisode = () => {
    if (hasPrevEpisode) {
      navigate(`/watch/tv/${id}/${seasonNum}/${episodeNum - 1}`);
    }
  };

  const goToNextEpisode = () => {
    if (hasNextEpisode) {
      navigate(`/watch/tv/${id}/${seasonNum}/${episodeNum + 1}`);
    }
  };

  const isImmersiveMode = isLandscapeMobile || isTheaterMode;

  // Skip Intro / Next Episode visibility (TV only, requires vidlink time data)
  const showSkipIntro =
    isTV &&
    !skipIntroDismissed &&
    selectedServer === "vidlink" &&
    currentTime > 5 &&
    currentTime < 90;

  const remainingTime = totalDuration > 0 ? totalDuration - currentTime : Infinity;
  const showNextEpisodeOverlay =
    isTV &&
    hasNextEpisode &&
    totalDuration > 0 &&
    remainingTime > 0 &&
    remainingTime < 90;

  const handleSkipIntro = () => {
    setSkipIntroDismissed(true);
    toast.success("Skipped intro");
    // Best-effort: try posting a seek message; some servers ignore it.
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "PLAYER_EVENT", data: { event: "seek", currentTime: 90 } },
        "*"
      );
    } catch {}
  };

  return (
    <div 
      ref={containerRef}
      className={cn(
        "min-h-screen bg-background",
        isImmersiveMode && "fixed inset-0 z-[100]"
      )}
      onMouseMove={handleInteraction}
      onTouchStart={handleInteraction}
      onClick={handleInteraction}
    >
      {/* Header - Auto-hide in immersive mode */}
      <header 
        className={cn(
          "fixed top-0 left-0 right-0 z-50 glass border-b border-border/50 transition-transform duration-300",
          isImmersiveMode && !showControls && "-translate-y-full"
        )}
      >
        <div className={cn(
          "container mx-auto px-2 sm:px-4 flex items-center justify-between",
          isImmersiveMode ? "h-12" : "h-14 sm:h-16"
        )}>
          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
            <Link to={isTV ? `/tv/${id}` : `/movie/${id}`}>
              <Button variant="ghost" size="icon" className="min-w-[44px] min-h-[44px] touch-manipulation">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className={cn(
                "font-display font-bold truncate",
                isImmersiveMode ? "text-sm" : "text-sm sm:text-base"
              )}>
                {title}
              </h1>
              {isTV && currentEpisode && !isImmersiveMode && (
                <p className="text-xs sm:text-sm text-muted-foreground truncate">
                  S{seasonNum} E{episodeNum}: {currentEpisode.name}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Theater Mode / Fullscreen Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="min-w-[44px] min-h-[44px] touch-manipulation"
              onClick={toggleTheaterMode}
              title={isTheaterMode ? "Exit Theater Mode" : "Theater Mode"}
            >
              {isTheaterMode ? (
                <Minimize2 className="w-5 h-5" />
              ) : (
                <Maximize2 className="w-5 h-5" />
              )}
            </Button>

            {isTV && (
              <Button
                variant="ghost"
                size="icon"
                className="min-w-[44px] min-h-[44px] touch-manipulation"
                onClick={() => setShowEpisodeList(!showEpisodeList)}
                title="Episode List"
              >
                <List className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Player */}
      <main className={cn(
        isImmersiveMode ? "pt-0" : "pt-14 sm:pt-16"
      )}>
        {/* Server Selector - Hidden in immersive mode or auto-hide */}
        <div 
          className={cn(
            "bg-card/80 backdrop-blur-sm border-b border-border/50 transition-all duration-300",
            isImmersiveMode && !showControls && "opacity-0 pointer-events-none",
            isImmersiveMode && showControls && "absolute top-12 left-0 right-0 z-40"
          )}
        >
          <div className="container mx-auto px-2 sm:px-4 py-2 sm:py-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className="text-xs sm:text-sm text-muted-foreground font-medium">Server:</span>
              <div className={cn(
                "gap-2 w-full sm:w-auto",
                isImmersiveMode ? "flex flex-wrap" : "grid grid-cols-2 sm:flex"
              )}>
                {SERVER_OPTIONS.map((server) => (
                  <button
                    key={server.id}
                    onClick={() => handleServerChange(server.id)}
                    className={cn(
                      "px-3 sm:px-4 py-2 sm:py-1.5 rounded-lg sm:rounded-md text-sm font-medium transition-all active:scale-95 touch-manipulation",
                      isImmersiveMode ? "min-h-[36px]" : "min-h-[44px] sm:min-h-[36px]",
                      selectedServer === server.id
                        ? "bg-foreground text-background ring-2 ring-primary/50"
                        : "bg-secondary hover:bg-secondary/80 active:bg-secondary/60 text-foreground"
                    )}
                  >
                    {server.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Video + Side Ad Container */}
        <div className={cn(
          "w-full relative",
          isImmersiveMode ? "" : "mx-auto px-1 sm:px-3 py-2 sm:py-4 max-w-[100vw] sm:max-w-[98vw] xl:max-w-[90vw] flex gap-3"
        )}>
          <div className="flex-1 min-w-0 relative">
          {/* Ambient Glow Background */}
          {!isImmersiveMode && backdropUrl && (
            <div className="absolute inset-0 -z-10 overflow-hidden hidden sm:block">
              <div 
                className="absolute inset-[-50%] blur-3xl saturate-150 animate-pulse-glow"
                style={{
                  backgroundImage: `url(${backdropUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  animation: 'ambient-pulse 4s ease-in-out infinite',
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/60" />
            </div>
          )}
          
          <div 
            ref={gestureContainerRef}
            className={cn(
              "relative overflow-hidden",
              isImmersiveMode 
                ? "h-screen w-full bg-black" 
                : "aspect-video max-h-[calc(100vh-8rem)] sm:max-h-[calc(100vh-10rem)] rounded-lg sm:rounded-xl shadow-2xl ring-1 ring-foreground/10 bg-black sm:bg-background/50 sm:backdrop-blur-md p-0 sm:p-0.5"
            )}
          >
            {/* Inner video frame */}
            <div className={cn(
              "relative w-full h-full bg-black overflow-hidden",
              !isImmersiveMode && "rounded-xl ring-1 ring-foreground/5"
            )}>
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
              <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">
                Loading {SERVER_OPTIONS.find(s => s.id === selectedServer)?.name}...
              </p>
              {triedServers.length > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  Tried: {triedServers.map(s => SERVER_OPTIONS.find(opt => opt.id === s)?.name).join(", ")}
                </p>
              )}
            </div>
          )}

          {/* Content Not Found Helper - Shows after delay if content might not be available */}
          {!isLoading && !loadError && showServerHelper && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="bg-background/90 backdrop-blur-sm rounded-lg px-4 py-2 border border-border/50 shadow-lg">
                <p className="text-xs text-muted-foreground text-center">
                  Content not playing?{" "}
                  <button
                    onClick={() => {
                      setShowServerHelper(false);
                      const nextServer = getNextServer(selectedServer);
                      if (nextServer) {
                        handleServerChange(nextServer);
                        toast.info(`Switching to ${SERVER_OPTIONS.find(s => s.id === nextServer)?.name}...`);
                      } else {
                        handleServerChange("vidsrc");
                        toast.info("Switching back to VidSrc...");
                      }
                    }}
                    className="text-primary hover:underline font-medium"
                  >
                    Try another server
                  </button>
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {/* Gesture Overlay */}
          {(isLandscapeMobile || isTheaterMode) && (
            <>
              <GestureOverlay 
                type={gestureState.type}
                value={gestureState.value}
                isActive={gestureState.isActive}
                brightness={brightness}
              />
              <SeekOverlay 
                direction={seekState.direction}
                isActive={seekState.isActive}
                tapCount={seekState.tapCount}
                seekSeconds={10}
              />
            </>
          )}

          {loadError && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-muted/50">
              {/* Connection Refused Icon */}
              <div className="mb-6 text-muted-foreground/60">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="1.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  className="w-16 h-16"
                >
                  {/* Browser/Page icon */}
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <line x1="3" y1="9" x2="21" y2="9" />
                  <line x1="9" y1="21" x2="9" y2="9" />
                  {/* X mark for error */}
                  <line x1="14" y1="13" x2="18" y2="17" className="stroke-destructive/70" />
                  <line x1="18" y1="13" x2="14" y2="17" className="stroke-destructive/70" />
                </svg>
              </div>
              
              {/* Error Message */}
              <p className="text-muted-foreground text-sm">
                <span className="text-primary font-medium">
                  {SERVER_OPTIONS.find(s => s.id === selectedServer)?.name?.toLowerCase() || selectedServer}
                </span>
                {" refused to connect."}
              </p>
              
              {/* Retry Button */}
              <Button 
                variant="outline"
                size="sm"
                className="mt-6"
                onClick={() => {
                  setTriedServers([]);
                  setSelectedServer("vidlink");
                  setIsLoading(true);
                  setLoadError(false);
                }}
              >
                Try Again
              </Button>
            </div>
          )}

          <iframe
            ref={iframeRef}
            key={`${embedUrl}-${selectedServer}`}
            src={embedUrl}
            className={cn(
              "w-full h-full",
              !isImmersiveMode && "absolute inset-0"
            )}
            allowFullScreen
            allow="autoplay; fullscreen; picture-in-picture"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
          />

          {/* Skip Intro overlay (TV only, while in intro window) */}
          {showSkipIntro && (
            <button
              onClick={handleSkipIntro}
              className="absolute bottom-20 right-4 sm:bottom-24 sm:right-6 z-30 flex items-center gap-2 px-4 py-2.5 rounded-full bg-background/90 backdrop-blur-md border border-border/60 text-foreground text-sm font-medium shadow-2xl hover:bg-background transition-all animate-fade-in"
            >
              <FastForward className="w-4 h-4" />
              Skip Intro
            </button>
          )}

          {/* Auto Next Episode overlay (TV only, near end of episode) */}
          {showNextEpisodeOverlay && (
            <button
              onClick={goToNextEpisode}
              className="absolute bottom-20 right-4 sm:bottom-24 sm:right-6 z-30 flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-2xl hover:bg-primary/90 transition-all animate-fade-in"
            >
              <SkipForward className="w-4 h-4" />
              Next Episode
            </button>
          )}

          {/* Landscape Navigation Overlay */}
          {isTV && isImmersiveMode && showControls && (
            <div className="absolute bottom-4 left-0 right-0 z-20 flex justify-center gap-4 px-4">
              <Button
                variant="secondary"
                onClick={goToPrevEpisode}
                disabled={!hasPrevEpisode}
                className="min-h-[44px] px-4 bg-background/80 backdrop-blur-sm touch-manipulation"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              <Button
                variant="secondary"
                onClick={goToNextEpisode}
                disabled={!hasNextEpisode}
                className="min-h-[44px] px-4 bg-background/80 backdrop-blur-sm touch-manipulation"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
            </div>
          </div>
          </div>
          {/* Side Ad Banner - visible on large screens only */}
          {!isImmersiveMode && (
            <a
              href="https://krisp.pxf.io/kavindulk"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:flex flex-shrink-0 w-[160px] items-center hover:opacity-90 transition-opacity"
            >
              <img
                src={adSideImage}
                alt="Krisp - Crisp Audio, Zero Noise"
                className="w-full h-auto object-contain rounded-lg"
              />
            </a>
          )}
        </div>

        {/* Episode Navigation for TV - Hidden in immersive mode */}
        {isTV && !isImmersiveMode && (
          <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-6">
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="secondary"
                onClick={goToPrevEpisode}
                disabled={!hasPrevEpisode}
                className="min-h-[44px] px-3 sm:px-4 text-xs sm:text-sm touch-manipulation flex-1 sm:flex-none"
              >
                <ChevronLeft className="w-4 h-4 mr-1 sm:mr-2 flex-shrink-0" />
                <span className="hidden sm:inline">Previous Episode</span>
                <span className="sm:hidden">Previous</span>
              </Button>
              <Button
                variant="secondary"
                onClick={goToNextEpisode}
                disabled={!hasNextEpisode}
                className="min-h-[44px] px-3 sm:px-4 text-xs sm:text-sm touch-manipulation flex-1 sm:flex-none"
              >
                <span className="hidden sm:inline">Next Episode</span>
                <span className="sm:hidden">Next</span>
                <ChevronRight className="w-4 h-4 ml-1 sm:ml-2 flex-shrink-0" />
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Episode Sidebar */}
      {isTV && showEpisodeList && !isImmersiveMode && (
        <>
          <div 
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 sm:hidden"
            onClick={() => setShowEpisodeList(false)}
          />
          <div className="fixed inset-0 sm:inset-auto sm:right-0 sm:top-14 sm:bottom-0 sm:w-80 bg-card border-l border-border overflow-auto z-40 animate-slide-in-right">
            <div className="p-4 pt-14 sm:pt-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold">Episodes</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  className="sm:hidden min-w-[44px] min-h-[44px] touch-manipulation"
                  onClick={() => setShowEpisodeList(false)}
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {validSeasons.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => navigate(`/watch/tv/${id}/${s.season_number}/1`)}
                    className={cn(
                      "min-h-[40px] min-w-[44px] px-4 py-2 rounded-full text-sm transition-colors touch-manipulation active:scale-95",
                      s.season_number === seasonNum
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary hover:bg-secondary/80 active:bg-secondary/60"
                    )}
                  >
                    S{s.season_number}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {seasonDetails?.episodes.map((ep) => (
                  <button
                    key={ep.id}
                    onClick={() => {
                      navigate(`/watch/tv/${id}/${seasonNum}/${ep.episode_number}`);
                      setShowEpisodeList(false);
                    }}
                    className={cn(
                      "w-full min-h-[56px] p-4 rounded-lg text-left transition-colors touch-manipulation active:scale-[0.98]",
                      ep.episode_number === episodeNum
                        ? "bg-highlight/20 border border-highlight"
                        : "bg-secondary/50 hover:bg-secondary active:bg-secondary/80"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-muted-foreground min-w-[32px]">
                        E{ep.episode_number}
                      </span>
                      <span className="font-medium truncate">{ep.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WatchPage;
