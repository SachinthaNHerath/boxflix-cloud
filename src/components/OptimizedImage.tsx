import { useState, useRef, useEffect, memo, ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string;
  fallbackSrc?: string;
  blur?: boolean;
}

const OptimizedImage = memo(({
  src,
  fallbackSrc = "https://via.placeholder.com/500x750?text=No+Image",
  blur = true,
  className,
  alt = "",
  loading = "lazy",
  ...props
}: OptimizedImageProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(loading === "eager");
  const imgRef = useRef<HTMLImageElement>(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (loading === "eager" || !imgRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(imgRef.current);
    return () => observer.disconnect();
  }, [loading]);

  return (
    <img
      ref={imgRef}
      src={isInView ? (hasError ? fallbackSrc : src) : undefined}
      srcSet={isInView && !hasError ? (props.srcSet as string | undefined) : undefined}
      alt={alt}
      className={cn(
        "transition-opacity duration-300",
        blur && !isLoaded ? "opacity-0" : "opacity-100",
        className
      )}
      onLoad={() => setIsLoaded(true)}
      onError={() => setHasError(true)}
      decoding="async"
      {...props}
    />
  );
});

OptimizedImage.displayName = "OptimizedImage";

export default OptimizedImage;
