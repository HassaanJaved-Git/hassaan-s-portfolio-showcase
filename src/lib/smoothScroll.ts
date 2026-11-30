import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "./gsap";
import { sceneState } from "../three/sceneState";

/**
 * Soothing, inertial scrolling (Lenis) driven by GSAP's ticker, so ScrollTrigger,
 * the 3D choreography and the screen recordings all read the same eased position.
 * Touch keeps the device's native scrolling; reduced motion keeps the browser's own.
 */
let lenis: Lenis | null = null;
let tick: ((time: number) => void) | null = null;

export function startSmoothScroll() {
  if (lenis || sceneState.reducedMotion) return;

  lenis = new Lenis({
    lerp: 0.085, // lower is silkier; 0.085 glides without feeling detached
    wheelMultiplier: 0.9,
    smoothWheel: true,
    syncTouch: false,
    anchors: { offset: 0 },
  });

  lenis.on("scroll", ScrollTrigger.update);
  tick = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}

export function stopSmoothScroll() {
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy();
  lenis = null;
  tick = null;
}

/** Scrolls to an element or offset, eased when Lenis is running. */
export function scrollToTarget(target: HTMLElement | number, immediate = false) {
  if (lenis) {
    lenis.scrollTo(target, { immediate, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top, behavior: immediate || sceneState.reducedMotion ? "auto" : "smooth" });
}

/** Freezes scrolling (e.g. while the mobile menu is open). */
export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.body.style.overflow = locked ? "hidden" : "";
}
