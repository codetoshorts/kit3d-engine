// "Last stop": the example short of kit3d, a 17-shot recreation (15.7 s) of a short made with this engine, rebuilt from its finished video,
// its voice and its word times with the neutral starter cast. One three.js scene (world.ts) posed per frame (shots.ts) + captions.
// inputProps: { cam: { pos, look, fov } } a fixed test camera; { noCaptions: true }; { q: { S2fov: 44, ... } } framing overrides.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { KIT_VIEW, V3, clamp } from "../../src/kit3d";
import { buildWorld } from "./world";
import { stageFrame, setQ } from "./shots";
import { TOTAL, EV } from "./timeline";
import { Captions, useCaptionFont } from "./Captions";

export const LAST_STOP_FRAMES = TOTAL;
type Props = { cam?: { pos: V3; look: V3; fov?: number }; noCaptions?: boolean; q?: Record<string, unknown> };

const Scene: React.FC<{ f: number; props: Props }> = ({ f, props }) => {
  const { camera, scene } = useThree();
  const W = useMemo(() => buildWorld(), []);
  KIT_VIEW.h = 1920;
  setQ(props.q);
  const fixed = props.cam ? { pos: new THREE.Vector3(...props.cam.pos), look: new THREE.Vector3(...props.cam.look), fov: props.cam.fov ?? 40, roll: 0 } : undefined;
  stageFrame(W, f, scene, camera as THREE.PerspectiveCamera, fixed);
  return <primitive object={W.root} dispose={null} />;
};

export const LastStop: React.FC = () => {
  const props = getInputProps() as Props;
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fontOk = useCaptionFont();
  if (!fontOk) return null;
  // "It doesn't stop." ends in black: a 4-frame fade out, then a hard cut to the other platform
  const black = f >= EV.black && f < 383 ? clamp((f - EV.black + 1) / 3) : 0;
  return (
    <AbsoluteFill style={{ background: "#0c0a16" }}>
      <ThreeCanvas width={1080} height={1920} shadows="percentage" flat gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 50, near: 0.05, far: 400 }}>
        <Scene f={f} props={props} />
      </ThreeCanvas>
      {black > 0 && <AbsoluteFill style={{ background: "#000", opacity: black }} />}
      {!props.noCaptions && <Captions f={f} fps={fps} top={0.765} />}
    </AbsoluteFill>
  );
};
