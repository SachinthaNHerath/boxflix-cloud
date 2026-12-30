import { useState, useEffect } from "react";
import { X } from "lucide-react";
import adImage from "@/assets/ad-bottom.png";

const BottomAdBanner = () => {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (dismissed) return null;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 transition-transform duration-500 ease-out ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="relative w-full bg-background/95 backdrop-blur-sm border-t border-border shadow-lg">
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-1 right-1 z-10 p-1 rounded-full bg-background/80 hover:bg-muted transition-colors"
          aria-label="Close ad"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
        <a
          href="https://krisp.pxf.io/kavindulk"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full hover:opacity-90 transition-opacity"
        >
          <img
            src={adImage}
            alt="Advertisement"
            className="w-full h-auto object-contain"
          />
        </a>
      </div>
    </div>
  );
};

export default BottomAdBanner;
