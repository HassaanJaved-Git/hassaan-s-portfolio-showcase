/**
 * Mutable bridge between the DOM (GSAP ScrollTrigger, pointer) and the 3D scene.
 * Written by DOM code, read every frame inside useFrame. No React re-renders.
 */
export const STAGES = ["hero", "work", "skills", "about", "contact"] as const;
export type StageName = (typeof STAGES)[number];

export const sceneState = {
  /** continuous stage index: 0 = hero … 4 = contact */
  stage: 0,
  /** index into projects[] currently under the light */
  activeProject: 0,
  /** 0..1 progress through the active project's block, drives screen recordings */
  projectProgress: 0,
  /** 0..1 progress through the about section, drives the search recording */
  aboutProgress: 0,
  /** index into capabilities[] currently pulled out of the stack */
  activeSkill: 0,
  /** normalised pointer, -1..1 */
  pointer: { x: 0, y: 0 },
  /** hero entrance, tweened 0 → 1 by GSAP */
  intro: 0,
  /** true for prefers-reduced-motion, or `?still` (settled frames for review captures) */
  reducedMotion:
    typeof window !== "undefined" &&
    (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      new URLSearchParams(window.location.search).has("still")),
};
