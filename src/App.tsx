import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import PageSkeleton from "@/components/PageSkeleton";
import AnimatedRoutes from "@/components/AnimatedRoutes";
import BottomNav from "@/components/BottomNav";
import OfflineIndicator from "@/components/OfflineIndicator";
import { useGlobalShortcuts } from "@/hooks/use-global-shortcuts";


// Eager load - critical pages
import Index from "./pages/Index";
import Auth from "./pages/Auth";

// Lazy load - non-critical pages for faster initial load
const Movies = lazy(() => import("./pages/Movies"));
const TVShows = lazy(() => import("./pages/TVShows"));
const Anime = lazy(() => import("./pages/Anime"));
const Search = lazy(() => import("./pages/Search"));
const MovieDetails = lazy(() => import("./pages/MovieDetails"));
const TVDetails = lazy(() => import("./pages/TVDetails"));
const WatchPage = lazy(() => import("./pages/WatchPage"));
const Watchlist = lazy(() => import("./pages/Watchlist"));
const WatchHistory = lazy(() => import("./pages/WatchHistory"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Footer pages
const AboutUs = lazy(() => import("./pages/AboutUs"));
const Careers = lazy(() => import("./pages/Careers"));
const Press = lazy(() => import("./pages/Press"));
const Contact = lazy(() => import("./pages/Contact"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const FAQs = lazy(() => import("./pages/FAQs"));
const TermsOfUse = lazy(() => import("./pages/TermsOfUse"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));

// Loading fallback — shimmer placeholders feel faster than a bare spinner.
const PageLoader = () => <PageSkeleton />;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 60 * 24, // 24h — keep in cache for offline restore
      refetchOnWindowFocus: false,
      // When offline, don't infinite-retry — fall back to cached data fast.
      networkMode: "offlineFirst",
      retry: (failureCount) => (typeof navigator !== "undefined" && !navigator.onLine ? false : failureCount < 2),
    },
  },
});

// Persist query cache to localStorage so movie pages + UI keep working offline.
// Skips SSR; safe in browsers without storage (falls back to memory).
const persister =
  typeof window !== "undefined"
    ? createSyncStoragePersister({
        storage: window.localStorage,
        key: "boxflix-query-cache",
        throttleTime: 1000,
      })
    : undefined;

const AppRoutes = () => {
  useGlobalShortcuts();
  const location = useLocation();
  return (
    <Suspense fallback={<PageLoader />}>
      <AnimatedRoutes>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/tv" element={<TVShows />} />
          <Route path="/anime" element={<Anime />} />
          <Route path="/search" element={<Search />} />
          <Route path="/watchlist" element={<Watchlist />} />
          <Route path="/history" element={<WatchHistory />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/movie/:id" element={<MovieDetails />} />
          <Route path="/tv/:id" element={<TVDetails />} />
          <Route path="/watch/:type/:id" element={<WatchPage />} />
          <Route path="/watch/:type/:id/:season/:episode" element={<WatchPage />} />
          {/* Footer pages */}
          <Route path="/about" element={<AboutUs />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/press" element={<Press />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/help" element={<HelpCenter />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/terms" element={<TermsOfUse />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatedRoutes>
    </Suspense>
  );
};

const App = () => (
  <PersistQueryClientProvider
    client={queryClient}
    persistOptions={{
      persister: persister!,
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
      buster: "v1",
    }}
  >
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <OfflineIndicator />
        <BrowserRouter>
          <AppRoutes />
          <BottomNav />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </PersistQueryClientProvider>
);

export default App;
