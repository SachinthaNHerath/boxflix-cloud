import { useEffect, useCallback } from "react";
import { toast } from "sonner";

interface KeyboardControlsOptions {
  enabled?: boolean;
  onToggleFullscreen?: () => void;
  onSeekForward?: (seconds: number) => void;
  onSeekBackward?: (seconds: number) => void;
  onTogglePlay?: () => void;
  onVolumeUp?: () => void;
  onVolumeDown?: () => void;
  onToggleMute?: () => void;
  seekSeconds?: number;
}

export const useKeyboardControls = ({
  enabled = true,
  onToggleFullscreen,
  onSeekForward,
  onSeekBackward,
  onTogglePlay,
  onVolumeUp,
  onVolumeDown,
  onToggleMute,
  seekSeconds = 10,
}: KeyboardControlsOptions) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Don't trigger if user is typing in an input
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      switch (event.key.toLowerCase()) {
        case " ":
        case "k":
          event.preventDefault();
          onTogglePlay?.();
          toast.info("⏯️ Play/Pause", { duration: 1000 });
          break;

        case "f":
          event.preventDefault();
          onToggleFullscreen?.();
          break;

        case "arrowright":
        case "l":
          event.preventDefault();
          onSeekForward?.(seekSeconds);
          toast.info(`⏩ +${seekSeconds}s`, { duration: 1000 });
          break;

        case "arrowleft":
        case "j":
          event.preventDefault();
          onSeekBackward?.(seekSeconds);
          toast.info(`⏪ -${seekSeconds}s`, { duration: 1000 });
          break;

        case "arrowup":
          event.preventDefault();
          onVolumeUp?.();
          toast.info("🔊 Volume Up", { duration: 1000 });
          break;

        case "arrowdown":
          event.preventDefault();
          onVolumeDown?.();
          toast.info("🔉 Volume Down", { duration: 1000 });
          break;

        case "m":
          event.preventDefault();
          onToggleMute?.();
          toast.info("🔇 Mute Toggle", { duration: 1000 });
          break;

        case "escape":
          if (document.fullscreenElement) {
            event.preventDefault();
            document.exitFullscreen();
          }
          break;
      }
    },
    [
      enabled,
      onToggleFullscreen,
      onSeekForward,
      onSeekBackward,
      onTogglePlay,
      onVolumeUp,
      onVolumeDown,
      onToggleMute,
      seekSeconds,
    ]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, handleKeyDown]);

  return { handleKeyDown };
};
