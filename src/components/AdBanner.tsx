import adImage from "@/assets/ad-krisp.png";
import { cn } from "@/lib/utils";

interface AdBannerProps {
  size?: "small" | "medium" | "large";
  className?: string;
}

const AdBanner = ({ size = "medium", className }: AdBannerProps) => {
  const sizeClasses = {
    small: "max-w-sm",
    medium: "max-w-2xl",
    large: "max-w-5xl",
  };

  return (
    <a
      href="https://krisp.pxf.io/kavindulk"
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "block mx-auto rounded-lg overflow-hidden hover:opacity-90 transition-opacity",
        sizeClasses[size],
        className
      )}
    >
      <img
        src={adImage}
        alt="Krisp - Crisp Audio, Zero Noise"
        className="w-full h-auto object-contain"
      />
    </a>
  );
};

export default AdBanner;
