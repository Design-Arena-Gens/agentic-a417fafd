export type SceneShot = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  camera: {
    position: [number, number, number];
    target: [number, number, number];
    fov: number;
  };
  motion: {
    type: "orbit" | "dolly" | "locked";
    intensity: number;
    roll: number;
  };
  duration: number;
  paletteShift: {
    background: string;
    accent: string;
    rim: string;
  };
  tags: string[];
};

export type DerivedScenePreset = {
  palette: {
    background: string;
    floor: string;
    fog: string;
    rim: string;
    accent: string;
  };
  lighting: {
    key: number;
    fill: number;
    rim: number;
    temperature: number;
    exposure: number;
  };
  figure: {
    height: number;
    slenderness: number;
    gloss: number;
    color: string;
    accent: string;
    posture: "upright" | "atlas" | "drift";
  };
  mood: string;
  narrative: string;
  keywords: string[];
};
