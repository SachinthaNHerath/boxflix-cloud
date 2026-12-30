import { useState } from "react";
import { Subtitles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const SUBTITLE_OPTIONS = [
  { value: "off", label: "Off", flag: "" },
  { value: "si", label: "සිංහල", flag: "🇱🇰" },
  { value: "en", label: "English", flag: "🇺🇸" },
  { value: "es", label: "Español", flag: "🇪🇸" },
  { value: "fr", label: "Français", flag: "🇫🇷" },
  { value: "de", label: "Deutsch", flag: "🇩🇪" },
  { value: "pt", label: "Português", flag: "🇧🇷" },
  { value: "it", label: "Italiano", flag: "🇮🇹" },
  { value: "ja", label: "日本語", flag: "🇯🇵" },
  { value: "ko", label: "한국어", flag: "🇰🇷" },
  { value: "zh", label: "中文", flag: "🇨🇳" },
  { value: "ar", label: "العربية", flag: "🇸🇦" },
  { value: "hi", label: "हिन्दी", flag: "🇮🇳" },
  { value: "ru", label: "Русский", flag: "🇷🇺" },
  { value: "ta", label: "தமிழ்", flag: "🇱🇰" },
];

interface SubtitleSelectorProps {
  className?: string;
}

export const SubtitleSelector = ({ className }: SubtitleSelectorProps) => {
  const [currentSubtitle, setCurrentSubtitle] = useState("off");
  const [isOpen, setIsOpen] = useState(false);

  const handleSubtitleChange = (subtitle: string) => {
    setCurrentSubtitle(subtitle);
    const option = SUBTITLE_OPTIONS.find(o => o.value === subtitle);
    
    if (subtitle === "off") {
      toast.info("Subtitles disabled. Use player's CC button if available.");
    } else {
      toast.info(`${option?.label} subtitles selected. Use player's CC button if available.`);
    }
  };

  const currentOption = SUBTITLE_OPTIONS.find(o => o.value === currentSubtitle);
  const isEnabled = currentSubtitle !== "off";

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "min-w-[44px] min-h-[44px] touch-manipulation relative",
            isEnabled && "text-primary",
            className
          )}
          title="Subtitles"
        >
          <Subtitles className="w-5 h-5" />
          {isEnabled && (
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[8px] font-bold rounded px-1 uppercase">
              {currentOption?.value}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="min-w-[180px] max-h-[300px] overflow-y-auto bg-card/95 backdrop-blur-md border-border/50"
      >
        {/* Off option */}
        <DropdownMenuItem
          onClick={() => handleSubtitleChange("off")}
          className={cn(
            "cursor-pointer flex items-center gap-3 py-2.5 transition-colors",
            currentSubtitle === "off" && "bg-primary/20"
          )}
        >
          <span className="w-6 text-center text-lg">🚫</span>
          <span className={cn(
            "font-medium",
            currentSubtitle === "off" && "text-primary"
          )}>
            Off
          </span>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        {/* Language options */}
        {SUBTITLE_OPTIONS.filter(o => o.value !== "off").map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleSubtitleChange(option.value)}
            className={cn(
              "cursor-pointer flex items-center gap-3 py-2.5 transition-colors",
              currentSubtitle === option.value && "bg-primary/20"
            )}
          >
            <span className="w-6 text-center text-lg">{option.flag}</span>
            <span className={cn(
              "font-medium",
              currentSubtitle === option.value && "text-primary"
            )}>
              {option.label}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
