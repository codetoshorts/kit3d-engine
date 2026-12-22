// The doctor's test frame: one classic character on a painted floor, lit and inked like a real shot. It also reports the WebGL
// renderer to the browser console ("KIT3D_GL <renderer>"), which doctor.mjs reads.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { KIT_LIGHTS, CLASSIC_LIGHT, CLASSIC_LOOKS, ClassicCharacter, classicView, KIT_VIEW, toonMat, inked, SET_LINE, ARM_C } from "../kit3d";

const Scene: React.FC = () => {
  const { camera, scene, gl } = useThree();
  const W = useMemo(() => {
    const root = new THREE.Group();
    KIT_LIGHTS(root, { sunDir: [-0.5, 0.8, 0.5], area: 4 });
    CLASSIC_LIGHT.sunW.set(-0.5, 0.8, 0.5).normalize();
    const floor = inked(new THREE.BoxGeometry(8, 0.2, 8), toonMat({ color: "#9ccf6a" }), 0.02, false, true, SET_LINE); floor.position.y = -0.1; root.add(floor);
    const c = new ClassicCharacter(CLASSIC_LOOKS.rider); root.add(c.root);
    return { root, c };
  }, []);
  useEffect(() => {
    const ctx = gl.getContext(), dbg = ctx.getExtension("WEBGL_debug_renderer_info");
    console.log("KIT3D_GL " + (dbg ? ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER)) + " | " + ctx.getParameter(ctx.VERSION));
  }, [gl]);
  KIT_VIEW.h = 960;
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = 34; cam.position.set(1.4, 1.2, 3.2); cam.lookAt(0, 0.6, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  classicView(cam); KIT_VIEW.cam = cam;
  W.c.apply({ pos: [0, 0, 0], yaw: 0.35, armR: ARM_C.up, armL: ARM_C.rest, expr: "grin" }, 0);
  scene.background = new THREE.Color("#bfe3f2");
  return <primitive object={W.root} dispose={null} />;
};

export const DoctorScene: React.FC = () => (
  <AbsoluteFill>
    <ThreeCanvas width={540} height={960} shadows="percentage" flat gl={{ antialias: true }} camera={{ fov: 34, near: 0.05, far: 100 }}>
      <Scene />
    </ThreeCanvas>
  </AbsoluteFill>
);
