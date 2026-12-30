import { Sun, Volume2, RotateCcw, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface GestureOverlayProps {
  type: "brightness" | "volume" | null;
  value: number;
  isActive: boolean;
  brightness: number;
}

interface SeekOverlayProps {
  direction: "forward" | "backward" | null;
  isActive: boolean;
  tapCount: number;
  seekSeconds: number;
}

export const GestureOverlay = ({ type, value, isActive, brightness }: GestureOverlayProps) => {
  return (
    <>
      {/* Brightness filter overlay */}
      <div 
        className="absolute inset-0 pointer-events-none z-[5] bg-black transition-opacity duration-150"
        style={{ opacity: (100 - brightness) / 100 }}
      />

      {/* Gesture indicator */}
      <div
        className={cn(
          "absolute z-30 flex flex-col items-center gap-3 p-4 rounded-2xl bg-background/80 backdrop-blur-md border border-border/50 shadow-2xl transition-all duration-300",
          type === "brightness" ? "left-8 top-1/2 -translate-y-1/2" : "right-8 top-1/2 -translate-y-1/2",
          isActive ? "opacity-100 scale-100" : "opacity-0 scale-90 pointer-events-none"
        )}
      >
        {type === "brightness" ? (
          <Sun className="w-8 h-8 text-yellow-400" />
        ) : (
          <Volume2 className="w-8 h-8 text-primary" />
        )}
        
        {/* Vertical progress bar */}
        <div className="relative h-32 w-2 bg-secondary rounded-full overflow-hidden">
          <div 
            className={cn(
              "absolute bottom-0 left-0 right-0 rounded-full transition-all duration-75",
              type === "brightness" ? "bg-yellow-400" : "bg-primary"
            )}
            style={{ height: `${value}%` }}
          />
        </div>
        
        <span className="text-sm font-medium tabular-nums">
          {Math.round(value)}%
        </span>
      </div>
    </>
  );
};

export const SeekOverlay = ({ direction, isActive, tapCount, seekSeconds }: SeekOverlayProps) => {
  const totalSeconds = tapCount * seekSeconds;
  
  return (
    <>
      {/* Left seek zone indicator */}
      <div
        className={cn(
          "absolute left-0 top-0 bottom-0 w-[35%] z-20 flex items-center justify-center transition-all duration-200 pointer-events-none",
          direction === "backward" && isActive 
            ? "bg-foreground/10" 
            : "bg-transparent"
        )}
      >
        <div
          className={cn(
            "flex flex-col items-center gap-2 transition-all duration-300",
            direction === "backward" && isActive 
              ? "opacity-100 scale-100" 
              : "opacity-0 scale-75"
          )}
        >
          {/* Ripple circles */}
          <div className="relative">
            <div className={cn(
              "absolute inset-0 rounded-full bg-foreground/20 animate-ping",
              direction === "backward" && isActive ? "opacity-100" : "opacity-0"
            )} style={{ animationDuration: "0.6s" }} />
            <div className="relative bg-background/80 backdrop-blur-sm rounded-full p-4 border border-border/50">
              <RotateCcw className="w-8 h-8 text-foreground" />
            </div>
          </div>
          <span className="text-lg font-bold text-foreground drop-shadow-lg">
            {totalSeconds}s
          </span>
        </div>
      </div>

      {/* Right seek zone indicator */}
      <div
        className={cn(
          "absolute right-0 top-0 bottom-0 w-[35%] z-20 flex items-center justify-center transition-all duration-200 pointer-events-none",
          direction === "forward" && isActive 
            ? "bg-foreground/10" 
            : "bg-transparent"
        )}
      >
        <div
          className={cn(
            "flex flex-col items-center gap-2 transition-all duration-300",
            direction === "forward" && isActive 
              ? "opacity-100 scale-100" 
              : "opacity-0 scale-75"
          )}
        >
          {/* Ripple circles */}
          <div className="relative">
            <div className={cn(
              "absolute inset-0 rounded-full bg-foreground/20 animate-ping",
              direction === "forward" && isActive ? "opacity-100" : "opacity-0"
            )} style={{ animationDuration: "0.6s" }} />
            <div className="relative bg-background/80 backdrop-blur-sm rounded-full p-4 border border-border/50">
              <RotateCw className="w-8 h-8 text-foreground" />
            </div>
          </div>
          <span className="text-lg font-bold text-foreground drop-shadow-lg">
            {totalSeconds}s
          </span>
        </div>
      </div>
    </>
  );
};
