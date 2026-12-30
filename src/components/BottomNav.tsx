import { Link, useLocation } from "react-router-dom";
import { Home, Film, Tv, Heart, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import InstallAppButton from "./InstallAppButton";

// Mobile-only bottom navigation. Hidden on the watch/auth screens to keep
// the player + auth flows distraction-free.
const BottomNav = () => {
  const location = useLocation();
  const { user } = useAuth();
  const { canInstall, isIOS } = usePwaInstall();

  const hidden =
    location.pathname.startsWith("/watch") ||
    location.pathname.startsWith("/auth");
  if (hidden) return null;

  const links = [
    { to: "/", label: "Home", icon: Home },
    { to: "/movies", label: "Movies", icon: Film },
    { to: "/tv", label: "TV", icon: Tv },
    { to: "/watchlist", label: "List", icon: Heart },
    { to: user ? "/profile" : "/auth", label: user ? "Profile" : "Sign In", icon: User },
  ];

  return (
    <>
      {(canInstall || isIOS) && !hidden && (
        <div className="md:hidden fixed bottom-16 right-3 z-40 pb-[env(safe-area-inset-bottom)]">
          <div className="glass border border-border/60 rounded-full px-2 shadow-glow">
            <InstallAppButton variant="bottom" />
          </div>
        </div>
      )}
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-border/60 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-5">
        {links.map(({ to, label, icon: Icon }) => {
          const active =
            to === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(to);
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors relative",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-highlight shadow-glow" />
                )}
                <Icon className={cn("w-5 h-5 transition-transform", active && "scale-110")} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
    </>
  );
};

export default BottomNav;