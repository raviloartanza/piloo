import { AddEquation, CustomBlending, OneFactor, OneMinusSrcAlphaFactor } from "three";

/** How every material of the scene blends: the premultiplied alpha the canvas has. */
export const blending = {
  blending: CustomBlending,
  blendEquation: AddEquation,
  blendSrc: OneFactor,
  blendDst: OneMinusSrcAlphaFactor,
  blendSrcAlpha: OneFactor,
  blendDstAlpha: OneMinusSrcAlphaFactor,
  transparent: true,
};
