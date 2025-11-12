"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { useSceneStore } from "@/store/useSceneStore";
import { mixHex } from "@/lib/utils";

export function ShotsShowcase() {
  const { shots, activeShotId, setActiveShot, palette } = useSceneStore(
    (state) => ({
      shots: state.shots,
      activeShotId: state.activeShotId,
      setActiveShot: state.setActiveShot,
      palette: state.palette,
    }),
  );

  if (!shots.length) {
    return (
      <section
        id="shots"
        className="rounded-[40px] border border-white/10 bg-white/5 p-10 text-white/60"
      >
        <h2 className="text-2xl font-semibold text-white">Shot library</h2>
        <p className="mt-4 max-w-2xl text-sm">
          Generate a shot pack to populate the library. Each preset delivers
          dynamic camera work and lighting variations tuned for documentary
          anonymization.
        </p>
      </section>
    );
  }

  return (
    <section
      id="shots"
      className="space-y-8 rounded-[40px] border border-white/10 bg-black/30 p-10 backdrop-blur-3xl"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">
            Shot library
          </h2>
          <p className="text-sm text-white/60">
            Select a cinematic recipe to preview in the stage. Each sequence cues
            bespoke camera motion, focal length, and rim accents.
          </p>
        </div>
        <p className="text-xs uppercase tracking-[0.3em] text-white/40">
          {shots.length} curated angles
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {shots.map((shot, index) => {
          const isActive = shot.id === activeShotId;
          const accent = mixHex(
            palette.accent,
            shot.paletteShift.accent,
            0.5,
          );
          const background = `radial-gradient(circle at 30% 20%, ${accent}33, transparent 60%), radial-gradient(circle at 80% 60%, ${shot.paletteShift.rim}40, transparent 70%), #05050a`;
          return (
            <motion.button
              key={shot.id}
              type="button"
              onClick={() => setActiveShot(shot.id)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.35 }}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-black/40 text-left shadow-[0_0_40px_rgba(18,22,40,0.55)] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              style={{
                borderColor: isActive ? `${accent}90` : undefined,
                boxShadow: isActive
                  ? `0 0 40px ${accent}40`
                  : "0 0 30px rgba(12,16,30,0.5)",
              }}
            >
              <div
                className="absolute inset-0 opacity-70 transition group-hover:opacity-100"
                style={{ background }}
              />
              <div className="relative flex flex-col gap-4 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/40">
                    {index + 1 < 10 ? `0${index + 1}` : index + 1}
                  </p>
                  <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs font-medium text-white/70">
                    {shot.motion.type === "orbit" ? "Orbit" : shot.motion.type === "dolly" ? "Dolly" : "Lock"}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    {shot.title}
                  </h3>
                  <p className="text-sm text-white/60">{shot.subtitle}</p>
                </div>
                <p className="text-sm text-white/65">
                  {shot.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Tag label={`${shot.camera.fov.toFixed(0)}mm virtual`} />
                  <Tag
                    label={`${shot.duration.toFixed(0)}s loop`}
                    icon="⟳"
                  />
                  {shot.tags.slice(0, 3).map((tag) => (
                    <Tag key={tag} label={tag} />
                  ))}
                </div>
              </div>
              {isActive && (
                <motion.div
                  layoutId="shot-active-outline"
                  className="pointer-events-none absolute inset-0 rounded-3xl border border-indigo-300/60"
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

function Tag({ label, icon }: { label: string; icon?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs text-white/60">
      {icon ? <span>{icon}</span> : null}
      {label}
    </span>
  );
}
