"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AccumulativeShadows,
  Environment,
  Float,
  Lightformer,
  SpotLight,
  useDepthBuffer,
} from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  useSceneStore,
  selectActiveShot,
  type ScenePalette,
  type SceneLighting,
} from "@/store/useSceneStore";
import { mixHex } from "@/lib/utils";

const tempVector = new THREE.Vector3();
const tempEuler = new THREE.Euler();

export function SceneCanvas() {
  const palette = useSceneStore((state) => state.palette);
  const lighting = useSceneStore((state) => state.lighting);
  const figure = useSceneStore((state) => state.figure);
  const setCaptureFrame = useSceneStore((state) => state.setCaptureFrame);
  const activeShot = useSceneStore(selectActiveShot);

  useEffect(
    () => () => {
      setCaptureFrame(undefined);
    },
    [setCaptureFrame],
  );

  const blendedBackground = useMemo(() => {
    if (!activeShot) return palette.background;
    return mixHex(palette.background, activeShot.paletteShift.background, 0.45);
  }, [palette.background, activeShot]);

  const blendedRim = useMemo(() => {
    if (!activeShot) return palette.rim;
    return mixHex(palette.rim, activeShot.paletteShift.rim, 0.5);
  }, [palette.rim, activeShot]);

  const blendedAccent = useMemo(() => {
    if (!activeShot) return palette.accent;
    return mixHex(palette.accent, activeShot.paletteShift.accent, 0.35);
  }, [palette.accent, activeShot]);

  return (
    <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[36px] border border-white/12 bg-white/5 shadow-[0_0_60px_rgba(15,20,40,0.55)]">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        camera={{
          position: activeShot?.camera.position ?? [0.4, 1.9, 4.6],
          fov: activeShot?.camera.fov ?? 35,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color(blendedBackground));
          setCaptureFrame(() => gl.domElement.toDataURL("image/png"));
        }}
      >
        <color attach="background" args={[blendedBackground]} />
        <fog
          attach="fog"
          args={[mixHex(blendedBackground, palette.fog, 0.45), 9, 25]}
        />
        <Suspense fallback={null}>
          <SceneRig
            rimColor={blendedRim}
            accentColor={blendedAccent}
            figureAccent={figure.accent}
          />
          <MinimalHumanoid />
          <EnvironmentLights rimColor={blendedRim} />
        </Suspense>
        <PostLighting rimColor={blendedRim} exposure={lighting.exposure} />
      </Canvas>
    </div>
  );
}

function SceneRig({
  rimColor,
  accentColor,
  figureAccent,
}: {
  rimColor: string;
  accentColor: string;
  figureAccent: string;
}) {
  const activeShot = useSceneStore(selectActiveShot);
  const palette = useSceneStore((state) => state.palette);
  const lighting = useSceneStore((state) => state.lighting);
  const group = useRef<THREE.Group>(null);
  const target = useRef(new THREE.Vector3(0, 1.75, 0));
  const basePosition = useRef(new THREE.Vector3(0.4, 2, 5.3));
  const orbitAngle = useRef(0);

  useEffect(() => {
    if (!activeShot) return;
    target.current.fromArray(activeShot.camera.target);
    basePosition.current.fromArray(activeShot.camera.position);
  }, [activeShot]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const camera = state.camera as THREE.PerspectiveCamera;
    const shot = activeShot;

    orbitAngle.current += delta * (shot?.motion.intensity ?? 0.2);

    const desired = basePosition.current.clone();

    if (shot) {
      if (shot.motion.type === "orbit") {
        const radius = Math.max(
          0.01,
          Math.hypot(
            desired.x - target.current.x,
            desired.z - target.current.z,
          ),
        );
        const angle = orbitAngle.current * 0.55;
        desired.x = target.current.x + Math.cos(angle) * radius;
        desired.z = target.current.z + Math.sin(angle) * radius;
        desired.y += Math.sin(angle * 1.4) * 0.08 * shot.motion.intensity;
      } else if (shot.motion.type === "dolly") {
        const direction = desired.clone().sub(target.current).normalize();
        const oscillation = Math.sin(orbitAngle.current * 0.8);
        desired.addScaledVector(direction, oscillation * shot.motion.intensity);
        desired.y += Math.sin(orbitAngle.current * 1.6) * 0.05;
      }
    }

    camera.position.lerp(desired, 1 - Math.pow(0.0004, delta));
    camera.lookAt(target.current);

    if (shot) {
      camera.fov = THREE.MathUtils.damp(
        camera.fov,
        shot.camera.fov,
        3.2,
        delta,
      );
      camera.rotation.z = THREE.MathUtils.damp(
        camera.rotation.z,
        shot.motion.roll,
        4,
        delta,
      );
    }

    camera.updateProjectionMatrix();

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y,
        0.1 * (shot?.motion.intensity ?? 0.1),
        3,
        delta,
      );
    }
  });

  return (
    <group ref={group}>
      <StageFloor accentColor={accentColor} />
      <StageLighting
        palette={palette}
        lighting={lighting}
        rimColor={rimColor}
        figureAccent={figureAccent}
      />
    </group>
  );
}

function StageFloor({ accentColor }: { accentColor: string }) {
  const ringMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: accentColor,
        opacity: 0.06,
        transparent: true,
        roughness: 0.1,
        metalness: 0.8,
        side: THREE.DoubleSide,
      }),
    [accentColor],
  );

  return (
    <group>
      <mesh receiveShadow rotation-x={-Math.PI / 2}>
        <circleGeometry args={[10, 64]} />
        <meshStandardMaterial
          color="#05060e"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} material={ringMaterial}>
        <ringGeometry args={[1.6, 2.3, 64]} />
      </mesh>
      <Float speed={1} rotationIntensity={0.1} floatIntensity={0.2}>
        <mesh position={[0, 0.32, 0]}>
          <cylinderGeometry args={[0.88, 0.88, 0.08, 64]} />
          <meshPhysicalMaterial
            color="#0f1226"
            roughness={0.2}
            metalness={0.7}
            clearcoat={0.3}
            clearcoatRoughness={0.7}
            emissive={accentColor}
            emissiveIntensity={0.05}
          />
        </mesh>
      </Float>
    </group>
  );
}

function MinimalHumanoid() {
  const figure = useSceneStore((state) => state.figure);
  const palette = useSceneStore((state) => state.palette);
  const figureMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(figure.color),
        roughness: THREE.MathUtils.clamp(1 - figure.gloss, 0.1, 0.95),
        metalness: 0.25,
        clearcoat: 0.4,
        clearcoatRoughness: 0.5,
        sheen: 0.5,
        sheenColor: new THREE.Color(figure.accent),
        transmission: 0.08,
        ior: 1.3,
      }),
    [figure.color, figure.gloss, figure.accent],
  );

  const accentMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: palette.rim,
        metalness: 0.8,
        roughness: 0.2,
        emissive: palette.accent,
        emissiveIntensity: 0.18,
      }),
    [palette.rim, palette.accent],
  );

  const stanceOffset = useMemo(() => {
    switch (figure.posture) {
      case "atlas":
        return { tilt: -0.12, spread: 0.46 };
      case "drift":
        return { tilt: 0.08, spread: 0.26 };
      default:
        return { tilt: 0, spread: 0.36 };
    }
  }, [figure.posture]);

  return (
    <group position-y={figure.height / 2}>
      <mesh castShadow position={[0, figure.height * 0.42, 0]} material={figureMaterial}>
        <capsuleGeometry
          args={[0.22, figure.height * figure.slenderness, 16, 32]}
        />
      </mesh>
      <mesh
        castShadow
        position={[0, figure.height * 0.85, 0]}
        material={figureMaterial}
      >
        <sphereGeometry args={[0.19, 32, 32]} />
      </mesh>
      <group rotation-z={stanceOffset.tilt}>
        <mesh
          castShadow
          position={[0.18, figure.height * 0.64, 0]}
          rotation-z={Math.PI / 2.4}
          material={figureMaterial}
        >
          <capsuleGeometry args={[0.07, 0.58, 12, 24]} />
        </mesh>
        <mesh
          castShadow
          position={[-0.18, figure.height * 0.64, 0]}
          rotation-z={-Math.PI / 2.4}
          material={figureMaterial}
        >
          <capsuleGeometry args={[0.07, 0.58, 12, 24]} />
        </mesh>
        <mesh
          castShadow
          position={[
            stanceOffset.spread,
            figure.height * 0.1,
            0.1 * figure.slenderness,
          ]}
          rotation-z={Math.PI / 2.1}
          material={figureMaterial}
        >
          <capsuleGeometry args={[0.08, 0.67, 12, 24]} />
        </mesh>
        <mesh
          castShadow
          position={[
            -stanceOffset.spread,
            figure.height * 0.1,
            0.1 * figure.slenderness,
          ]}
          rotation-z={-Math.PI / 2.1}
          material={figureMaterial}
        >
          <capsuleGeometry args={[0.08, 0.67, 12, 24]} />
        </mesh>
      </group>
      <mesh position={[0, figure.height * 0.94, 0]} material={accentMaterial}>
        <torusGeometry args={[0.24, 0.008, 16, 64]} />
      </mesh>
    </group>
  );
}

function EnvironmentLights({ rimColor }: { rimColor: string }) {
  return (
    <Environment resolution={256}>
      <group>
        <Lightformer
          form="ring"
          intensity={1.5}
          color={rimColor}
          scale={[6, 6, 6]}
          position={[0, 2.8, -3.5]}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          color="#ffffff"
          scale={[10, 5, 1]}
          position={[0, 5, 0]}
        />
      </group>
    </Environment>
  );
}

function StageLighting({
  palette,
  lighting,
  rimColor,
  figureAccent,
}: {
  palette: ScenePalette;
  lighting: SceneLighting;
  rimColor: string;
  figureAccent: string;
}) {
  const depthBuffer = useDepthBuffer({ frames: 1 });

  return (
    <>
      <hemisphereLight
        args={[palette.accent, palette.background, 0.25]}
        position={[0, 1, 0]}
      />
      <spotLight
        color={palette.accent}
        position={[2, 5, 3]}
        angle={0.8}
        penumbra={0.6}
        intensity={lighting.fill}
        castShadow
      />
      <SpotLight
        penumbra={1}
        depthBuffer={depthBuffer}
        position={[-2.4, 3.2, 2.4]}
        angle={0.65}
        attenuation={0.5}
        anglePower={5}
        intensity={lighting.key}
        color={`#${new THREE.Color()
          .setHSL(0.62, 0.4, 0.9)
          .getHexString()}`}
        opacity={0.9}
      />
      <SpotLight
        position={[1.4, 2.4, -3.6]}
        angle={0.5}
        attenuation={0.7}
        anglePower={4}
        intensity={lighting.rim}
        color={rimColor}
      />
      <pointLight
        position={[0, 1.6, 1.4]}
        intensity={0.4}
        color={figureAccent}
      />
      <AccumulativeShadows
        frames={40}
        alphaTest={0.85}
        opacity={0.6}
        scale={10}
        color={palette.background}
        position={[0, 0.001, 0]}
      >
        <directionalLight castShadow position={[2, 6, 3]} intensity={0.25} />
      </AccumulativeShadows>
    </>
  );
}

function PostLighting({
  rimColor,
  exposure,
}: {
  rimColor: string;
  exposure: number;
}) {
  const { scene, gl } = useThree();
  useFrame(() => {
    gl.toneMappingExposure = THREE.MathUtils.lerp(
      gl.toneMappingExposure,
      exposure,
      0.02,
    );
    if (scene.fog) {
      (scene.fog as THREE.Fog).color.set(rimColor).offsetHSL(0, -0.5, -0.38);
    }
  });
  return null;
}
