import { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Search, X, Film, Tv, Sparkles, Heart, Home, User, LogOut, History } from "lucide-react";
import boxflixLogo from "@/assets/boxflix-logo.png";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import SearchDropdown from "./SearchDropdown";
import InstallAppButton from "./InstallAppButton";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { prefetchRoute, routeKeyForPath } from "@/lib/routePrefetch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isDesktopSearchExpanded, setIsDesktopSearchExpanded] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { user, signOut } = useAuth();

  // Global "/" shortcut → open the search bar (desktop expands, mobile toggles).
  useEffect(() => {
    const onOpenSearch = () => {
      if (window.matchMedia("(min-width: 768px)").matches) {
        setIsDesktopSearchExpanded(true);
      } else {
        setIsMobileSearchOpen(true);
      }
    };
    window.addEventListener("boxflix:open-search", onOpenSearch);
    return () => window.removeEventListener("boxflix:open-search", onOpenSearch);
  }, []);

  // Fetch user avatar from profiles
  useEffect(() => {
    const fetchAvatar = async () => {
      if (!user) {
        setAvatarUrl(null);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("avatar_url")
        .eq("user_id", user.id)
        .single();

      setAvatarUrl(data?.avatar_url || null);
    };

    fetchAvatar();
  }, [user]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchOpen(false);
      setIsMobileSearchOpen(false);
    }
  };

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setIsSearchOpen(value.length >= 2);
  }, []);

  const handleSearchFocus = useCallback(() => {
    if (searchQuery.length >= 2) {
      setIsSearchOpen(true);
    }
  }, [searchQuery]);

  const handleSearchSelect = useCallback(() => {
    setSearchQuery("");
  }, []);

  const navLinks = [
    { to: "/", label: "Home", icon: Home },
    { to: "/movies", label: "Movies", icon: Film },
    { to: "/tv", label: "TV Shows", icon: Tv },
    { to: "/anime", label: "Anime", icon: Sparkles },
    { to: "/watchlist", label: "Watchlist", icon: Heart },
  ];

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled ? "glass border-b border-border/50" : "bg-gradient-to-b from-background/80 to-transparent"
      )}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <img 
              src={boxflixLogo} 
              alt="Boxflix Home" 
              className="h-8 md:h-10 w-auto"
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onMouseEnter={() => {
                  const key = routeKeyForPath(link.to);
                  if (key) prefetchRoute(key);
                }}
                onFocus={() => {
                  const key = routeKeyForPath(link.to);
                  if (key) prefetchRoute(key);
                }}
                className={cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors hover:text-destructive",
                  location.pathname === link.to ? "text-destructive" : "text-muted-foreground"
                )}
              >
                {link.icon && <link.icon className="w-4 h-4" />}
                {link.label}
              </Link>
            ))}
          </div>

          {/* Search and User Actions */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Desktop Search */}
            <div className="hidden md:flex items-center relative">
              {!isDesktopSearchExpanded ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsDesktopSearchExpanded(true)}
                >
                  <Search className="w-5 h-5" />
                </Button>
              ) : (
                <form onSubmit={handleSearch} className="relative animate-fade-in">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={handleSearchFocus}
                    onBlur={() => {
                      if (!searchQuery) {
                        setTimeout(() => setIsDesktopSearchExpanded(false), 200);
                      }
                    }}
                    placeholder="Search movies, shows..."
                    className="w-56 lg:w-72 pl-10 pr-10 py-2 bg-secondary/50 border border-border/50 rounded-full text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                    autoComplete="off"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => { setSearchQuery(""); setIsSearchOpen(false); setIsDesktopSearchExpanded(false); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <SearchDropdown
                    query={searchQuery}
                    isOpen={isSearchOpen}
                    onClose={() => setIsSearchOpen(false)}
                    onSelect={() => { handleSearchSelect(); setIsDesktopSearchExpanded(false); }}
                  />
                </form>
              )}
            </div>

            {/* Mobile Search Icon */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
            >
              {isMobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </Button>

            {/* Install App (PWA) — hidden when already installed/unsupported */}
            <InstallAppButton variant="navbar" className="hidden md:inline-flex" />

            {/* User Menu */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={avatarUrl || undefined} alt={user.email || "User"} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {user.email?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/profile" className="flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/history" className="flex items-center">
                      <History className="w-4 h-4 mr-2" />
                      Watch History
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => signOut()} className="text-destructive cursor-pointer">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/auth">
                <Button variant="secondary" size="sm" className="hidden md:flex">
                  <User className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <User className="w-5 h-5" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isMobileSearchOpen && (
          <div className="md:hidden pb-3 animate-fade-in">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                placeholder="Search movies, shows..."
                className="w-full pl-10 pr-4 py-2.5 bg-secondary/50 border border-border/50 rounded-full text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                autoComplete="off"
                autoFocus
              />
              <SearchDropdown
                query={searchQuery}
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                onSelect={() => { handleSearchSelect(); setIsMobileSearchOpen(false); }}
              />
            </form>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;