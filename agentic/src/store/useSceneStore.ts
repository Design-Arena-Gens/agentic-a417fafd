"use client";

import { create } from "zustand";
import type { DerivedScenePreset, SceneShot } from "@/types/scene";

export type ScenePalette = {
  background: string;
  floor: string;
  fog: string;
  rim: string;
  accent: string;
};

export type SceneLighting = {
  key: number;
  fill: number;
  rim: number;
  temperature: number;
  exposure: number;
};

export type FigureProfile = {
  height: number;
  slenderness: number;
  gloss: number;
  color: string;
  accent: string;
  posture: "upright" | "atlas" | "drift";
};

export type SceneState = {
  prompt: string;
  narrative: string;
  palette: ScenePalette;
  lighting: SceneLighting;
  figure: FigureProfile;
  shots: SceneShot[];
  activeShotId?: string;
  referenceImage?: string;
  isGenerating: boolean;
  captureFrame?: () => string | undefined;
  setPrompt: (value: string) => void;
  setReferenceImage: (dataUrl?: string) => void;
  setPreset: (preset: DerivedScenePreset) => void;
  setShots: (shots: SceneShot[]) => void;
  setActiveShot: (id: string) => void;
  setGenerating: (flag: boolean) => void;
  setCaptureFrame: (fn?: () => string | undefined) => void;
};

const defaultPalette: ScenePalette = {
  background: "#050509",
  floor: "#080815",
  fog: "#111121",
  rim: "#3f4bff",
  accent: "#c5dbff",
};

const defaultLighting: SceneLighting = {
  key: 1.8,
  fill: 0.6,
  rim: 1.4,
  temperature: 3500,
  exposure: 1,
};

const defaultFigure: FigureProfile = {
  height: 1.78,
  slenderness: 0.75,
  gloss: 0.45,
  color: "#f0f3ff",
  accent: "#6d79ff",
  posture: "upright",
};

export const useSceneStore = create<SceneState>((set) => ({
  prompt: "",
  narrative: "Cinematic minimal human figure standing in a softly lit void.",
  palette: defaultPalette,
  lighting: defaultLighting,
  figure: defaultFigure,
  shots: [],
  activeShotId: undefined,
  referenceImage: undefined,
  isGenerating: false,
  captureFrame: undefined,
  setPrompt: (value) => set({ prompt: value }),
  setReferenceImage: (dataUrl) => set({ referenceImage: dataUrl ?? undefined }),
  setPreset: (preset) =>
    set({
      palette: preset.palette,
      lighting: preset.lighting,
      figure: preset.figure,
      narrative: preset.narrative,
    }),
  setShots: (shots) =>
    set({
      shots,
      activeShotId: shots[0]?.id,
    }),
  setActiveShot: (id) => set({ activeShotId: id }),
  setGenerating: (flag) => set({ isGenerating: flag }),
  setCaptureFrame: (fn) => set({ captureFrame: fn }),
}));

export const selectActiveShot = (state: SceneState) =>
  state.shots.find((shot) => shot.id === state.activeShotId);
