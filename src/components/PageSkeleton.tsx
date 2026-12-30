/**
 * Shimmer skeleton shown while a lazy route chunk is loading.
 * Mirrors a typical Boxflix page (navbar strip + hero + media rows) so the
 * transition into the real page feels seamless instead of a blank spinner.
 */
const SkeletonRow = ({ cards = 6 }: { cards?: number }) => (
  <div className="py-6">
    <div className="h-6 w-48 mb-4 rounded shimmer" />
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="flex-shrink-0 w-52 sm:w-60 md:w-72 lg:w-80">
          <div className="aspect-video rounded-lg shimmer" />
        </div>
      ))}
    </div>
  </div>
);

const PageSkeleton = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar placeholder */}
      <div className="fixed top-0 inset-x-0 z-50 h-16 md:h-20 bg-background/40 backdrop-blur border-b border-border/30" />

      <main className="pt-24 pb-16">
        {/* Hero placeholder */}
        <div className="relative h-[55vh] md:h-[70vh] w-full overflow-hidden">
          <div className="absolute inset-0 shimmer" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute bottom-10 left-4 md:left-12 space-y-4 max-w-xl">
            <div className="h-10 md:h-14 w-3/4 rounded shimmer" />
            <div className="h-4 w-full rounded shimmer" />
            <div className="h-4 w-5/6 rounded shimmer" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-32 rounded-full shimmer" />
              <div className="h-11 w-32 rounded-full shimmer" />
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 mt-6 space-y-4">
          <SkeletonRow />
          <SkeletonRow />
        </div>
      </main>
    </div>
  );
};

export default PageSkeleton;