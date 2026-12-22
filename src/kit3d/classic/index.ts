// The classic look: flat cartoon characters (ink outline, painted face, bean body, noodle limbs, ball hands, boots) built in 3D.
export { ClassicCharacter, ARM_C, CLASSIC_TEX, CLASSIC_SLIDE, CLASSIC_SIDEHAIR, CLASSIC_EAR_BACK, CLASSIC_GLASSES, CLASSIC_VEST, CLASSIC_SLEEVE, CLASSIC_GOGGLES, CLASSIC_HARDHAT } from "./character";
export { CLASSIC_LOOKS } from "./looks";
export type { ClassicLookName } from "./looks";
export { CLASSIC_EXPR, resolveClassicFace, anchors as classicAnchors, drawFace as drawClassicFace, FLUSH_C } from "./draw2d";
export type { ClassicLook, ClassicFace, ClassicExprName, Eye as ClassicEye, MouthKind as ClassicMouth } from "./draw2d";
export { UNIT as CLASSIC_UNIT, CLASSIC_LIGHT, CLASSIC_SHADE, classicView, classicMat, inkC, inkMatC } from "./toon";
