import { useState, useEffect } from "react";

type Orientation = "portrait" | "landscape";

export const useOrientation = () => {
  const [orientation, setOrientation] = useState<Orientation>(() => {
    if (typeof window === "undefined") return "portrait";
    return window.innerWidth > window.innerHeight ? "landscape" : "portrait";
  });

  const [isLandscapeMobile, setIsLandscapeMobile] = useState(false);

  useEffect(() => {
    const updateOrientation = () => {
      const isLandscape = window.innerWidth > window.innerHeight;
      const isMobileDevice = window.innerHeight < 500 || 
        (window.innerWidth < 1024 && isLandscape);
      
      setOrientation(isLandscape ? "landscape" : "portrait");
      setIsLandscapeMobile(isLandscape && isMobileDevice);
    };

    updateOrientation();

    window.addEventListener("resize", updateOrientation);
    window.addEventListener("orientationchange", updateOrientation);

    // Also listen to screen orientation API if available
    if (screen.orientation) {
      screen.orientation.addEventListener("change", updateOrientation);
    }

    return () => {
      window.removeEventListener("resize", updateOrientation);
      window.removeEventListener("orientationchange", updateOrientation);
      if (screen.orientation) {
        screen.orientation.removeEventListener("change", updateOrientation);
      }
    };
  }, []);

  return { orientation, isLandscapeMobile };
};
