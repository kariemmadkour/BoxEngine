"use client";

import { motion } from "framer-motion";

const APPLE_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Soft, slow-drifting gradient blobs built from the existing category
 * tokens at low opacity — no new colors, no canvas/particles. Reads as a
 * calm light wash in light mode and a subtle glow in dark mode since the
 * blend base is --bg in both.
 */
function AuroraBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-24 -left-24 size-[420px] rounded-full opacity-[0.14] blur-3xl"
        style={{ background: "var(--category-world)" }}
      />
      <motion.div
        animate={{ x: [0, -30, 25, 0], y: [0, 25, -15, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/3 -right-32 size-[480px] rounded-full opacity-[0.12] blur-3xl"
        style={{ background: "var(--category-technology)" }}
      />
      <motion.div
        animate={{ x: [0, 20, -35, 0], y: [0, -20, 10, 0] }}
        transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-0 left-1/4 size-[380px] rounded-full opacity-[0.1] blur-3xl"
        style={{ background: "var(--category-markets)" }}
      />
    </div>
  );
}

function Hero() {
  return (
    <section className="rounded-panel relative flex flex-col items-center gap-3 overflow-hidden px-6 py-16 text-center">
      <AuroraBackground />
      <motion.span
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: APPLE_EASE }}
        className="text-text-secondary font-mono text-xs tracking-[0.3em] uppercase"
      >
        Box Intelligence
      </motion.span>
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.05, ease: APPLE_EASE }}
        className="text-text-primary text-4xl font-semibold tracking-tight sm:text-5xl"
      >
        Global Intelligence Platform
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: APPLE_EASE }}
        className="text-text-secondary max-w-xl text-sm sm:text-base"
      >
        Real-time ingestion, AI refinement, and search across the world&apos;s
        news — surfaced the moment it happens.
      </motion.p>
    </section>
  );
}

export { Hero };
