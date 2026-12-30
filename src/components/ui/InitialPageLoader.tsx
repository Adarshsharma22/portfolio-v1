"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PageLoader } from "./PageLoader";

const MIN_VISIBLE_MS = 450;
const MAX_WAIT_MS = 1200;

/**
 * Brief, theme-aware editorial loading overlay displayed on full page loads/refreshes.
 * - Never blocks SSR HTML or search crawlers (renders transparently after load).
 * - Dismisses quickly once the window finishes loading (capped at 1.2s max).
 * - Respects prefers-reduced-motion automatically via MotionConfig.
 */
export function InitialPageLoader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    let timerId: number | undefined;
    let maxTimerId: number | undefined;
    let finished = false;

    const dismiss = () => {
      if (finished) return;
      finished = true;
      const elapsed = performance.now() - start;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
      timerId = window.setTimeout(() => setVisible(false), remaining);
    };

    if (document.readyState === "complete") {
      dismiss();
    } else {
      window.addEventListener("load", dismiss, { once: true });
      maxTimerId = window.setTimeout(dismiss, MAX_WAIT_MS);
    }

    return () => {
      window.removeEventListener("load", dismiss);
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (maxTimerId !== undefined) window.clearTimeout(maxTimerId);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="initial-page-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[200]"
          aria-hidden={!visible}
        >
          <PageLoader label="Preparing portfolio" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
