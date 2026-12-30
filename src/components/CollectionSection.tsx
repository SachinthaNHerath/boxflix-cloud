import { Link } from "react-router-dom";
import { Layers, Play } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getCollection, getBackdropUrl, getImageUrl } from "@/lib/tmdb";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface Props {
  collectionId: number;
  collectionName?: string;
}

const CollectionSection = ({ collectionId, collectionName }: Props) => {
  const { data, isLoading } = useQuery({
    queryKey: ["collection", collectionId],
    queryFn: () => getCollection(collectionId),
  });

  if (isLoading) {
    return (
      <div className="mt-16">
        <div className="h-7 w-64 rounded shimmer mb-6" />
        <div className="flex gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="w-64 h-36 rounded-xl shimmer flex-shrink-0" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || !data.parts?.length) return null;

  const sorted = [...data.parts]
    .filter((p) => p.poster_path || p.backdrop_path)
    .sort((a, b) => {
      const ay = a.release_date ? new Date(a.release_date).getTime() : 0;
      const by = b.release_date ? new Date(b.release_date).getTime() : 0;
      return ay - by;
    });

  return (
    <section className="mt-16">
      <div className="rounded-2xl overflow-hidden relative bg-gradient-to-br from-card via-card/80 to-background border border-border/50 shadow-card">
        {data.backdrop_path && (
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <img
              src={getBackdropUrl(data.backdrop_path, "w780")}
              alt=""
              className="w-full h-full object-cover blur-sm"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />
          </div>
        )}

        <div className="relative p-6 md:p-8">
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-5 h-5 text-highlight" />
            <span className="text-xs uppercase tracking-wider text-highlight font-semibold">
              Collection
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-bold mb-2">
            {data.name || collectionName}
          </h2>
          {data.overview && (
            <p className="text-sm text-muted-foreground max-w-3xl mb-6 line-clamp-3">
              {data.overview}
            </p>
          )}

          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-4 pb-4">
              {sorted.map((part) => (
                <Link
                  key={part.id}
                  to={`/movie/${part.id}`}
                  className="group flex-shrink-0 w-44 relative"
                >
                  <div className="aspect-[2/3] rounded-xl overflow-hidden bg-secondary shadow-card">
                    <img
                      src={getImageUrl(part.poster_path, "w342")}
                      alt={part.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                      <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center shadow-glow">
                        <Play className="w-4 h-4 text-primary-foreground fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-medium truncate group-hover:text-highlight transition-colors">
                    {part.title}
                  </p>
                  {part.release_date && (
                    <p className="text-xs text-muted-foreground">
                      {part.release_date.split("-")[0]}
                    </p>
                  )}
                </Link>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      </div>
    </section>
  );
};

export default CollectionSection;