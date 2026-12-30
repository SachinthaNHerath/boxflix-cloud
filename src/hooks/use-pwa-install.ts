import { useCallback, useEffect, useState } from "react";

// Captures the deferred `beforeinstallprompt` event so we can show our own
// "Install App" button. iOS Safari never fires that event — we detect it
// separately and show a manual instructions dialog instead.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const getIsStandalone = () => {
  if (typeof window === "undefined") return false;
  // iOS Safari uses navigator.standalone; the rest use display-mode.
  const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return iosStandalone || window.matchMedia("(display-mode: standalone)").matches;
};

const getIsIOS = () => {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIOSDevice = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
  // iPadOS 13+ pretends to be Mac; detect by touch points.
  const isIPadOS = ua.includes("Mac") && navigator.maxTouchPoints > 1;
  return isIOSDevice || isIPadOS;
};

export function usePwaInstall() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => getIsStandalone());
  const [isIOS] = useState<boolean>(() => getIsIOS());

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferred(null);
    };
    const mql = window.matchMedia("(display-mode: standalone)");
    const onDisplayChange = () => setIsInstalled(getIsStandalone());

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    mql.addEventListener?.("change", onDisplayChange);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      mql.removeEventListener?.("change", onDisplayChange);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferred) return "unavailable" as const;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      setDeferred(null);
    }
    return choice.outcome;
  }, [deferred]);

  return {
    canInstall: Boolean(deferred) && !isInstalled,
    isInstalled,
    isIOS: isIOS && !isInstalled,
    promptInstall,
  };
}