// Guarded service worker registration. Only registers in production on the
// real published origin — never inside Lovable preview, iframes, or dev.
export function registerServiceWorker() {
  if (typeof window === "undefined") return;
  if (!("serviceWorker" in navigator)) return;

  const inIframe = window.self !== window.top;
  const host = window.location.hostname;
  const isLovablePreview =
    host.startsWith("id-preview--") ||
    host.startsWith("preview--") ||
    host === "lovableproject.com" ||
    host.endsWith(".lovableproject.com") ||
    host === "lovableproject-dev.com" ||
    host.endsWith(".lovableproject-dev.com") ||
    host === "beta.lovable.dev" ||
    host.endsWith(".beta.lovable.dev");
  const killSwitch = new URLSearchParams(window.location.search).get("sw") === "off";
  const isProd = import.meta.env.PROD;

  const shouldRefuse = !isProd || inIframe || isLovablePreview || killSwitch;

  if (shouldRefuse) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => {
        if (reg.active?.scriptURL.endsWith("/sw.js")) {
          reg.unregister();
        }
      });
    });
    return;
  }

  // Dynamic import keeps workbox out of dev/preview bundles.
  import("workbox-window")
    .then(({ Workbox }) => {
      const wb = new Workbox("/sw.js");

      // When a new SW takes control (after skipWaiting), reload once so
      // returning users immediately get the new bundle instead of stale HTML/JS.
      let reloading = false;
      wb.addEventListener("controlling", () => {
        if (reloading) return;
        reloading = true;
        window.location.reload();
      });

      // If an update is found and installed while another tab holds the old SW,
      // ask the new worker to skip waiting so it activates immediately.
      wb.addEventListener("waiting", () => {
        wb.messageSkipWaiting();
      });

      wb.register({ immediate: true }).catch((err) =>
        console.warn("[SW] register failed", err),
      );

      // Proactively check for updates when the tab regains focus so long-lived
      // tabs don't sit on a stale bundle for days.
      const checkForUpdate = () => {
        wb.update().catch(() => {});
      };
      window.addEventListener("focus", checkForUpdate);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") checkForUpdate();
      });
    })
    .catch(() => {});
}