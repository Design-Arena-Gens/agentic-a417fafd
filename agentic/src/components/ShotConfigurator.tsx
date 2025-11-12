"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { buildShots } from "@/lib/shots";
import { presetFromPrompt } from "@/lib/prompt";
import { useSceneStore } from "@/store/useSceneStore";
import { averageColorFromData, rgbToHex } from "@/lib/utils";
import { SceneCanvas } from "./SceneCanvas";

const promptPresets = [
  "Witness protection interview set in a dark studio with soft rim lighting.",
  "Cold case documentary monologue with atmospheric nocturnal tones.",
  "Optimistic community story with gentle dawn light and calm ambiance.",
];

export function ShotConfigurator() {
  const {
    prompt,
    setPrompt,
    setPreset,
    setShots,
    shots,
    setActiveShot,
    setReferenceImage,
    referenceImage,
    setGenerating,
    isGenerating,
    captureFrame,
    narrative,
  } = useSceneStore((state) => ({
    prompt: state.prompt,
    setPrompt: state.setPrompt,
    setPreset: state.setPreset,
    setShots: state.setShots,
    shots: state.shots,
    setActiveShot: state.setActiveShot,
    setReferenceImage: state.setReferenceImage,
    referenceImage: state.referenceImage,
    setGenerating: state.setGenerating,
    isGenerating: state.isGenerating,
    captureFrame: state.captureFrame,
    narrative: state.narrative,
  }));

  const [averageColor, setAverageColor] = useState<
    { r: number; g: number; b: number } | undefined
  >(undefined);
  const [lastGenerated, setLastGenerated] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeShot = useSceneStore((state) =>
    state.shots.find((shot) => shot.id === state.activeShotId),
  );

  const handleFile = useCallback(async (file: File) => {
    const dataUrl = await readFileAsDataURL(file);
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const size = 64;
    canvas.width = size;
    canvas.height = size;
    ctx.drawImage(image, 0, 0, size, size);
    const pixels = ctx.getImageData(0, 0, size, size).data;
    const avg = averageColorFromData(pixels);
    setAverageColor(avg);
    setReferenceImage(dataUrl);
  }, [setReferenceImage]);

  const handlePromptPreset = (value: string) => {
    setPrompt(value);
  };

  const generateShots = useCallback(async () => {
    setGenerating(true);
    // allow subtle loading state
    await new Promise((resolve) => setTimeout(resolve, 320));
    const preset = presetFromPrompt(prompt, averageColor);
    setPreset(preset);
    const preparedShots = buildShots(preset);
    setShots(preparedShots);
    setActiveShot(preparedShots[0]?.id ?? "");
    setGenerating(false);
    setLastGenerated(new Date().toLocaleTimeString());
  }, [averageColor, prompt, setActiveShot, setGenerating, setPreset, setShots]);

  const removeReference = () => {
    setReferenceImage(undefined);
    setAverageColor(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (!shots.length && !isGenerating) {
      void generateShots();
    }
  }, [generateShots, isGenerating, shots.length]);

  const downloadStill = () => {
    if (!captureFrame) return;
    const dataUrl = captureFrame();
    if (!dataUrl) return;
    const link = document.createElement("a");
    const label = activeShot?.title ?? "liminal-atlas-still";
    link.download = `${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    link.href = dataUrl;
    link.click();
  };

  const promptSummary = useMemo(() => {
    if (!prompt.trim()) return "Describe your setting or leave blank for a curated neutral stage.";
    if (prompt.length < 120) return prompt.trim();
    return `${prompt.trim().slice(0, 116)}…`;
  }, [prompt]);

  return (
    <section
      id="generator"
      className="relative grid gap-10 rounded-[40px] border border-white/10 bg-black/40 p-8 backdrop-blur-3xl md:grid-cols-[1.1fr_0.9fr]"
    >
      <div className="flex flex-col gap-6">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">
            Build your scene brief
          </h2>
          <p className="text-sm text-white/60">
            Layer a textual brief with a reference palette. We craft anonymous,
            documentary-friendly humanoids in minimal stages.
          </p>
        </div>
        <label className="group relative flex flex-1 cursor-text flex-col gap-4 rounded-3xl border border-white/15 bg-white/5 p-6 text-sm text-white/70 transition hover:border-white/30">
          <span className="text-xs uppercase tracking-[0.3em] text-white/40">
            Narrative prompt
          </span>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Describe the emotional tone, location analogues, or camera intent for your documentary moment..."
            rows={4}
            className="min-h-[120px] flex-1 resize-none rounded-2xl border border-white/5 bg-black/30 p-4 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-0"
          />
          <span className="text-xs text-white/40">
            {prompt.length} characters
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          {promptPresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handlePromptPreset(preset)}
              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-xs text-white/70 transition hover:border-indigo-400/60 hover:bg-indigo-500/20 hover:text-white"
            >
              {preset}
            </button>
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group relative flex h-full items-center justify-between gap-4 rounded-3xl border border-dashed border-white/20 bg-white/5 p-5 text-left transition hover:border-white/40 hover:bg-white/10"
          >
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.3em] text-white/40">
                Reference palette
              </p>
              <p className="text-sm text-white/70">
                Upload frame grabs or mood boards to derive ambient color and
                lighting cues.
              </p>
              <p className="text-xs text-white/40">
                PNG / JPG · We never store your files.
              </p>
            </div>
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/10 bg-black/40 text-white/50">
              +
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </button>
          <motion.div
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-white/40">
              Reference summary
            </p>
            <p className="mt-3 text-sm text-white/70">{promptSummary}</p>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 text-xs text-white/60">
                {shots.length || "–"}
              </span>
              <div className="text-xs text-white/50">
                <p className="font-medium uppercase tracking-[0.3em] text-white/40">
                  Shots queued
                </p>
                {lastGenerated ? (
                  <p>Last generated at {lastGenerated}</p>
                ) : (
                  <p>Awaiting configuration</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
        {referenceImage && (
          <motion.div
            className="flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 p-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4">
              <div
                className="h-16 w-16 rounded-2xl border border-white/10 bg-cover bg-center"
                style={{ backgroundImage: `url(${referenceImage})` }}
              />
              <div className="text-xs text-white/60">
                <p className="uppercase tracking-[0.3em] text-white/40">
                  Palette seed
                </p>
                <p>
                  {averageColor
                    ? rgbToHex(averageColor.r, averageColor.g, averageColor.b)
                    : "Average color pending"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeReference}
              className="rounded-full border border-white/20 px-4 py-2 text-xs text-white/70 transition hover:border-white/40 hover:text-white"
            >
              Remove
            </button>
          </motion.div>
        )}
        <div className="flex flex-col gap-4 sm:flex-row">
          <button
            type="button"
            onClick={() => void generateShots()}
            className="inline-flex items-center justify-center rounded-full bg-indigo-500/80 px-8 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={isGenerating}
          >
            {isGenerating ? "Generating cinematic shots…" : "Generate shot pack"}
          </button>
          <button
            type="button"
            onClick={downloadStill}
            className="inline-flex items-center justify-center rounded-full border border-white/20 px-8 py-3 text-sm font-semibold text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-40"
            disabled={!captureFrame}
          >
            Export 8K still
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <motion.div
          className="relative"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <SceneCanvas />
          {averageColor && (
            <div className="absolute right-6 top-6 flex items-center gap-2 rounded-full border border-white/10 bg-black/50 px-4 py-2 text-xs text-white/60 backdrop-blur">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: rgbToHex(
                    averageColor.r,
                    averageColor.g,
                    averageColor.b,
                  ),
                }}
              />
              Derived palette lock
            </div>
          )}
        </motion.div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
          <p className="text-xs uppercase tracking-[0.3em] text-white/40">
            Narrative direction
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/70">
            {narrative}
          </p>
        </div>
      </div>
    </section>
  );
}

async function readFileAsDataURL(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to parse file"));
    };
    reader.onerror = () => reject(reader.error ?? new Error("File error"));
    reader.readAsDataURL(file);
  });
}
