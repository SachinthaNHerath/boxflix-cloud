import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Heart, Trash2, Loader2, Bookmark } from "lucide-react";
import { useWatchlist } from "@/hooks/use-watchlist";
import { useAuth } from "@/contexts/AuthContext";
import { getImageUrl } from "@/lib/tmdb";
import SEO from "@/components/SEO";
import EmptyState from "@/components/EmptyState";

const Watchlist = () => {
  const { user, loading: authLoading } = useAuth();
  const { items, isLoading, removeFromWatchlist, clearWatchlist } = useWatchlist();

  const isLoadingState = authLoading || isLoading;

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="My Watchlist | Boxflix"
        description="Your saved movies and TV shows on Boxflix. Keep track of what you want to watch next."
        path="/watchlist"
        noindex
      />
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold">My Watchlist</h1>
            {items.length > 0 && (
              <Button
                variant="destructive"
                onClick={clearWatchlist}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>

          {!user && !authLoading ? (
            <EmptyState
              icon={<Heart className="w-10 h-10 text-highlight" />}
              title="Sign in to save your watchlist"
              description="Create a free account to bookmark movies and shows, and sync them across all your devices."
              primaryCta={{ label: "Sign In", to: "/auth" }}
              secondaryCta={{ label: "Keep Browsing", to: "/" }}
            />
          ) : isLoadingState ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="w-10 h-10 text-highlight" />}
              title="Your watchlist is empty"
              description="Tap the heart icon on any movie or show to add it here. Build your personal queue and never lose track of what's next."
              primaryCta={{ label: "Discover Trending", to: "/" }}
              secondaryCta={{ label: "Browse Movies", to: "/movies" }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="relative group animate-fade-in"
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <Link to={`/${item.media_type}/${item.media_id}`}>
                    <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-secondary">
                      {item.poster_path ? (
                        <img
                          src={getImageUrl(item.poster_path, "w500")}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Heart className="w-12 h-12 text-muted-foreground" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="mt-2">
                      <h3 className="font-medium text-sm line-clamp-1">{item.title}</h3>
                      <p className="text-xs text-muted-foreground capitalize">{item.media_type}</p>
                    </div>
                  </Link>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeFromWatchlist(item.media_id, item.media_type);
                    }}
                    className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-destructive flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-4 h-4 text-destructive-foreground" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Watchlist;
