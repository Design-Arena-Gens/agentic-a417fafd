"use client";

import { motion } from "framer-motion";

const features = [
  {
    title: "Anonymous silhouettes, cinematic lighting",
    body: "We sculpt featureless humanoid forms with premium physically based shading, preserving narrative emotion while protecting identities.",
  },
  {
    title: "Editorial-ready shot recipes",
    body: "Every generated scene bundles wide, medium, and specialty angles with camera motion curves tuned for interviews and narration.",
  },
  {
    title: "Palette-aware staging",
    body: "Upload a reference frame — we sample chroma and build gradient atmospheres and rim hues aligned with your documentary palette.",
  },
  {
    title: "Instant export",
    body: "Capture 8K stills or loopable motion in-browser. Drag into your timeline as b-roll, story openers, or VO beds.",
  },
];

export function FeatureGrid() {
  return (
    <section
      id="workflow"
      className="relative rounded-[40px] border border-white/10 bg-white/5 p-10"
    >
      <div className="grid gap-6 md:grid-cols-2">
        {features.map((feature, index) => (
          <motion.article
            key={feature.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: index * 0.08, duration: 0.5 }}
            className="rounded-3xl border border-white/10 bg-black/40 p-8 backdrop-blur-xl"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-white/40">
              {index + 1 < 10 ? `0${index + 1}` : index + 1}
            </p>
            <h3 className="mt-4 text-xl font-semibold text-white">
              {feature.title}
            </h3>
            <p className="mt-3 text-sm text-white/65">{feature.body}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
