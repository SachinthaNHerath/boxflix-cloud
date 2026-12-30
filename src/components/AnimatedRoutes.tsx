import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface AnimatedRoutesProps {
  children: ReactNode;
}

/**
 * Wraps the route tree in a fade/slide transition. The watch page is excluded
 * because the iframe player should not remount mid-playback.
 */
const AnimatedRoutes = ({ children }: AnimatedRoutesProps) => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const isWatchPage = location.pathname.startsWith("/watch/");

  if (isWatchPage || reduceMotion) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export default AnimatedRoutes;