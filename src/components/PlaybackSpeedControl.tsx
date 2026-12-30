import { useState } from "react";
import { Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const SPEED_OPTIONS = [
  { value: 0.5, label: "0.5x" },
  { value: 0.75, label: "0.75x" },
  { value: 1, label: "1x" },
  { value: 1.25, label: "1.25x" },
  { value: 1.5, label: "1.5x" },
  { value: 1.75, label: "1.75x" },
  { value: 2, label: "2x" },
];

interface PlaybackSpeedControlProps {
  iframeRef?: React.RefObject<HTMLIFrameElement>;
  className?: string;
}

export const PlaybackSpeedControl = ({ iframeRef, className }: PlaybackSpeedControlProps) => {
  const [currentSpeed, setCurrentSpeed] = useState(1);
  const [isOpen, setIsOpen] = useState(false);

  const handleSpeedChange = (speed: number) => {
    setCurrentSpeed(speed);
    
    // Try to set speed on iframe video (may fail due to cross-origin)
    if (iframeRef?.current) {
      try {
        const iframeDoc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
        if (iframeDoc) {
          const video = iframeDoc.querySelector('video');
          if (video) {
            video.playbackRate = speed;
            toast.success(`Playback speed: ${speed}x`);
            return;
          }
        }
      } catch (e) {
        // Cross-origin restriction - expected
      }
    }
    
    // Fallback message
    toast.info(`Speed ${speed}x selected. Use the player's speed controls if available.`);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("min-w-[44px] min-h-[44px] touch-manipulation relative", className)}
          title="Playback Speed"
        >
          <Gauge className="w-5 h-5" />
          {currentSpeed !== 1 && (
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {currentSpeed}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="min-w-[120px] bg-card/95 backdrop-blur-md border-border/50"
      >
        {SPEED_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleSpeedChange(option.value)}
            className={cn(
              "cursor-pointer justify-center font-medium transition-colors",
              currentSpeed === option.value && "bg-primary/20 text-primary"
            )}
          >
            {option.label}
            {option.value === 1 && (
              <span className="ml-2 text-xs text-muted-foreground">(Normal)</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
