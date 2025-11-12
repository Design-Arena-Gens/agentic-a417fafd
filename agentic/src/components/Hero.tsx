"use client";

import { motion } from "framer-motion";

const heroStats = [
  {
    label: "Shot recipes",
    value: "32",
    detail: "Curated camera + lighting pairings for interviews and VO",
  },
  {
    label: "Render-ready",
    value: "8K",
    detail: "Capture ultra-clean stills without leaving the browser",
  },
  {
    label: "B-roll loops",
    value: "4",
    detail: "Dynamic motions for immediate editorial cut-ins",
  },
];

export function Hero() {
  return (
    <section className="relative flex min-h-[90vh] flex-col items-center justify-center overflow-hidden pt-28">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 translate-y-[-30%] bg-[radial-gradient(ellipse_at_top,_rgba(86,133,255,0.4),_transparent_65%)]" />
        <div className="absolute inset-0 translate-y-[40%] bg-[radial-gradient(circle_at_bottom,_rgba(30,45,66,0.9),_transparent_60%)]" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "anticipate" }}
        className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 text-center md:text-left"
      >
        <div className="space-y-8">
          <p className="text-sm uppercase tracking-[0.45em] text-indigo-200/70">
            Documentary Visual Systems
          </p>
          <h1 className="text-balance text-5xl font-light tracking-tight text-white sm:text-6xl lg:text-7xl">
            Cinematic 3D stills and b-roll forged for interviews and narrative
            storytelling.
          </h1>
          <p className="max-w-2xl text-lg text-white/70">
            Upload a reference photo or sketch your scene. Liminal Atlas builds
            minimal, featureless humanoid figures in curated lighting stages,
            ready for professional productions needing anonymous subjects.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
            <a
              href="#generator"
              className="inline-flex items-center justify-center rounded-full bg-indigo-500/80 px-8 py-3 text-sm font-semibold text-white shadow-[0_0_40px_rgba(93,109,255,0.45)] transition hover:bg-indigo-500"
            >
              Generate cinematic shots
            </a>
            <a
              href="#shots"
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-8 py-3 text-sm font-medium text-white/70 transition hover:border-white/50 hover:text-white"
            >
              Browse shot library
            </a>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {heroStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-white/10 bg-white/5 p-6 text-left backdrop-blur-xl"
            >
              <p className="text-xs uppercase tracking-[0.35em] text-white/60">
                {stat.label}
              </p>
              <p className="mt-3 text-4xl font-semibold text-white">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-white/60">{stat.detail}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
