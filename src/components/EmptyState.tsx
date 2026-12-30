import { Link } from "react-router-dom";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Compass, Film, Tv } from "lucide-react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  primaryCta?: { label: string; to: string };
  secondaryCta?: { label: string; to: string };
}

const EmptyState = ({ icon, title, description, primaryCta, secondaryCta }: EmptyStateProps) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-card/40 backdrop-blur-sm py-16 px-6 text-center animate-fade-in">
      {/* Decorative glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-40">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-highlight/20 blur-3xl rounded-full" />
      </div>

      <div className="mx-auto w-20 h-20 rounded-2xl bg-secondary/60 flex items-center justify-center mb-6 ring-1 ring-border/60">
        {icon || <Sparkles className="w-10 h-10 text-highlight" />}
      </div>

      <h2 className="text-2xl md:text-3xl font-display font-bold mb-3">{title}</h2>
      <p className="text-muted-foreground max-w-md mx-auto mb-8">{description}</p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {primaryCta && (
          <Link to={primaryCta.to}>
            <Button size="lg" className="hover-glow">
              <Compass className="w-4 h-4 mr-2" />
              {primaryCta.label}
            </Button>
          </Link>
        )}
        {secondaryCta && (
          <Link to={secondaryCta.to}>
            <Button size="lg" variant="secondary">
              {secondaryCta.label}
            </Button>
          </Link>
        )}
      </div>

      {/* Quick browse chips */}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-muted-foreground mr-1">Quick browse:</span>
        <Link
          to="/movies"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-secondary/70 hover:bg-secondary text-sm transition-colors"
        >
          <Film className="w-3.5 h-3.5" /> Movies
        </Link>
        <Link
          to="/tv"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-secondary/70 hover:bg-secondary text-sm transition-colors"
        >
          <Tv className="w-3.5 h-3.5" /> TV Shows
        </Link>
        <Link
          to="/anime"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-secondary/70 hover:bg-secondary text-sm transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" /> Anime
        </Link>
      </div>
    </div>
  );
};

export default EmptyState;