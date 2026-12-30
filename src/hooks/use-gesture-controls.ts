import { useState, useCallback, useRef, useEffect } from "react";

interface GestureControlsOptions {
  onBrightnessChange?: (value: number) => void;
  onVolumeChange?: (value: number) => void;
  onSeek?: (direction: "forward" | "backward", seconds: number) => void;
  sensitivity?: number;
  enabled?: boolean;
  seekSeconds?: number;
}

interface GestureState {
  type: "brightness" | "volume" | null;
  value: number;
  isActive: boolean;
}

interface SeekState {
  direction: "forward" | "backward" | null;
  isActive: boolean;
  tapCount: number;
}

const DOUBLE_TAP_DELAY = 300;
const SWIPE_THRESHOLD = 10;

export const useGestureControls = (options: GestureControlsOptions = {}) => {
  const { 
    onBrightnessChange, 
    onVolumeChange,
    onSeek,
    sensitivity = 0.5,
    enabled = true,
    seekSeconds = 10,
  } = options;

  const [gestureState, setGestureState] = useState<GestureState>({
    type: null,
    value: 50,
    isActive: false,
  });

  const [seekState, setSeekState] = useState<SeekState>({
    direction: null,
    isActive: false,
    tapCount: 0,
  });

  const [brightness, setBrightness] = useState(100);
  const [volume, setVolume] = useState(50);
  
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startYRef = useRef<number>(0);
  const startXRef = useRef<number>(0);
  const startValueRef = useRef<number>(0);
  const gestureTypeRef = useRef<"brightness" | "volume" | null>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const tapTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const lastTapSideRef = useRef<"left" | "right" | "center" | null>(null);
  const tapCountRef = useRef<number>(0);
  const isSwipingRef = useRef<boolean>(false);
  const seekHideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (!enabled || !containerRef.current) return;

    const touch = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    const relativeX = touch.clientX - rect.left;
    const containerWidth = rect.width;

    startXRef.current = touch.clientX;
    startYRef.current = touch.clientY;
    isSwipingRef.current = false;

    // Determine if left or right side for swipe
    if (relativeX < containerWidth * 0.3) {
      gestureTypeRef.current = "brightness";
      startValueRef.current = brightness;
    } else if (relativeX > containerWidth * 0.7) {
      gestureTypeRef.current = "volume";
      startValueRef.current = volume;
    } else {
      gestureTypeRef.current = null;
    }
  }, [enabled, brightness, volume]);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!enabled || !containerRef.current) return;

    const touch = e.touches[0];
    const deltaY = Math.abs(startYRef.current - touch.clientY);
    const deltaX = Math.abs(startXRef.current - touch.clientX);

    // Check if this is a swipe (moved more than threshold)
    if (deltaY > SWIPE_THRESHOLD || deltaX > SWIPE_THRESHOLD) {
      isSwipingRef.current = true;
    }

    if (!gestureTypeRef.current || !isSwipingRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const verticalDelta = startYRef.current - touch.clientY;
    
    // Calculate change based on container height
    const changePercent = (verticalDelta / rect.height) * 100 * sensitivity;
    const newValue = Math.max(0, Math.min(100, startValueRef.current + changePercent));

    if (gestureTypeRef.current === "brightness") {
      setBrightness(newValue);
      onBrightnessChange?.(newValue);
      setGestureState({
        type: "brightness",
        value: newValue,
        isActive: true,
      });
    } else if (gestureTypeRef.current === "volume") {
      setVolume(newValue);
      onVolumeChange?.(newValue);
      setGestureState({
        type: "volume",
        value: newValue,
        isActive: true,
      });
    }

    e.preventDefault();
  }, [enabled, sensitivity, onBrightnessChange, onVolumeChange]);

  const handleTouchEnd = useCallback((e: TouchEvent) => {
    if (!enabled || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const touch = e.changedTouches[0];
    const relativeX = touch.clientX - rect.left;
    const containerWidth = rect.width;

    // Determine tap side
    let tapSide: "left" | "right" | "center";
    if (relativeX < containerWidth * 0.35) {
      tapSide = "left";
    } else if (relativeX > containerWidth * 0.65) {
      tapSide = "right";
    } else {
      tapSide = "center";
    }

    const now = Date.now();
    const timeSinceLastTap = now - lastTapTimeRef.current;

    // Handle swipe end
    if (isSwipingRef.current && gestureTypeRef.current) {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      hideTimeoutRef.current = setTimeout(() => {
        setGestureState(prev => ({ ...prev, isActive: false }));
      }, 800);
      gestureTypeRef.current = null;
      isSwipingRef.current = false;
      return;
    }

    // Handle double-tap for seeking (only on left/right sides)
    if (tapSide !== "center" && !isSwipingRef.current) {
      if (timeSinceLastTap < DOUBLE_TAP_DELAY && lastTapSideRef.current === tapSide) {
        // Double tap detected on same side
        tapCountRef.current += 1;
        
        if (tapTimeoutRef.current) {
          clearTimeout(tapTimeoutRef.current);
        }

        const direction = tapSide === "left" ? "backward" : "forward";
        const totalTaps = tapCountRef.current;

        setSeekState({
          direction,
          isActive: true,
          tapCount: totalTaps,
        });

        onSeek?.(direction, seekSeconds * totalTaps);

        // Hide seek indicator after delay
        if (seekHideTimeoutRef.current) {
          clearTimeout(seekHideTimeoutRef.current);
        }
        seekHideTimeoutRef.current = setTimeout(() => {
          setSeekState({ direction: null, isActive: false, tapCount: 0 });
          tapCountRef.current = 0;
        }, 800);

      } else {
        // First tap or tap on different side
        tapCountRef.current = 1;
        lastTapSideRef.current = tapSide;
        
        // Wait to see if there's a second tap
        if (tapTimeoutRef.current) {
          clearTimeout(tapTimeoutRef.current);
        }
        tapTimeoutRef.current = setTimeout(() => {
          tapCountRef.current = 0;
        }, DOUBLE_TAP_DELAY);
      }
    }

    lastTapTimeRef.current = now;
    gestureTypeRef.current = null;
    isSwipingRef.current = false;
  }, [enabled, onSeek, seekSeconds]);

  const bindContainer = useCallback((element: HTMLDivElement | null) => {
    if (containerRef.current) {
      containerRef.current.removeEventListener("touchstart", handleTouchStart);
      containerRef.current.removeEventListener("touchmove", handleTouchMove);
      containerRef.current.removeEventListener("touchend", handleTouchEnd);
    }

    containerRef.current = element;

    if (element) {
      element.addEventListener("touchstart", handleTouchStart, { passive: true });
      element.addEventListener("touchmove", handleTouchMove, { passive: false });
      element.addEventListener("touchend", handleTouchEnd, { passive: true });
    }
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      if (tapTimeoutRef.current) clearTimeout(tapTimeoutRef.current);
      if (seekHideTimeoutRef.current) clearTimeout(seekHideTimeoutRef.current);
      if (containerRef.current) {
        containerRef.current.removeEventListener("touchstart", handleTouchStart);
        containerRef.current.removeEventListener("touchmove", handleTouchMove);
        containerRef.current.removeEventListener("touchend", handleTouchEnd);
      }
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return {
    bindContainer,
    gestureState,
    seekState,
    brightness,
    volume,
    setBrightness,
    setVolume,
  };
};

