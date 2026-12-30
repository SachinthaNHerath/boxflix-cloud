import { useState } from "react";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const QUALITY_OPTIONS = [
  { value: "auto", label: "Auto", description: "Best for your connection" },
  { value: "4k", label: "4K", description: "2160p Ultra HD" },
  { value: "1080p", label: "1080p", description: "Full HD" },
  { value: "720p", label: "720p", description: "HD" },
  { value: "480p", label: "480p", description: "SD" },
  { value: "360p", label: "360p", description: "Low" },
];

interface QualitySelectorProps {
  className?: string;
}

export const QualitySelector = ({ className }: QualitySelectorProps) => {
  const [currentQuality, setCurrentQuality] = useState("auto");
  const [isOpen, setIsOpen] = useState(false);

  const handleQualityChange = (quality: string) => {
    setCurrentQuality(quality);
    const option = QUALITY_OPTIONS.find(o => o.value === quality);
    
    // Note: Can't control iframe video quality directly due to cross-origin
    toast.info(`Quality: ${option?.label} selected. Use player's quality controls if available.`);
  };

  const currentOption = QUALITY_OPTIONS.find(o => o.value === currentQuality);

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn("min-w-[44px] min-h-[44px] touch-manipulation relative", className)}
          title="Video Quality"
        >
          <Settings2 className="w-5 h-5" />
          {currentQuality !== "auto" && (
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[8px] font-bold rounded px-1">
              {currentOption?.label}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="min-w-[160px] bg-card/95 backdrop-blur-md border-border/50"
      >
        {QUALITY_OPTIONS.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleQualityChange(option.value)}
            className={cn(
              "cursor-pointer flex flex-col items-start gap-0.5 py-2 transition-colors",
              currentQuality === option.value && "bg-primary/20"
            )}
          >
            <span className={cn(
              "font-medium",
              currentQuality === option.value && "text-primary"
            )}>
              {option.label}
            </span>
            <span className="text-xs text-muted-foreground">
              {option.description}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
