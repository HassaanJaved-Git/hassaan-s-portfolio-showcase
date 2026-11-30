import * as THREE from "three";
import { projects } from "../data/profile";
import { drawSearchFrame, siteImage, SEARCH_W, SEARCH_H } from "../lib/searchRecording";

/** Key for the live-drawn search recording shown in the about section. */
export const SEARCH_KEY = "live:search";
let search: { tex: THREE.CanvasTexture; ctx: CanvasRenderingContext2D; last: number } | null = null;

/** Redraws the search recording for scroll progress p (cheap no-op when nothing changed). */
export function updateSearchTexture(p: number) {
  if (!search) {
    const canvas = document.createElement("canvas");
    canvas.width = SEARCH_W;
    canvas.height = SEARCH_H;
    const tex = prepare(new THREE.CanvasTexture(canvas));
    search = { tex, ctx: canvas.getContext("2d")!, last: -1 };
    siteImage(() => search && (search.last = -1));
  }
  if (Math.abs(p - search.last) < 0.0015) return search.tex;
  search.last = p;
  drawSearchFrame(search.ctx, p, siteImage());
  search.tex.needsUpdate = true;
  return search.tex;
}

const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();

function prepare<T extends THREE.Texture>(tex: T): T {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  return tex;
}

/** Typeset stand-in drawn into a texture whose image failed to load. */
function drawFallback(tex: THREE.Texture, title: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1440;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0D1117";
  ctx.fillRect(0, 0, 1440, 900);
  ctx.fillStyle = "#ECEFE8";
  ctx.font = '800 140px "Schibsted Grotesk", system-ui, sans-serif';
  ctx.fillText(title, 150, 480);
  ctx.fillStyle = "#3D6BFF";
  ctx.fillRect(154, 540, 120, 8);
  tex.image = canvas;
  tex.repeat.set(1, 1);
  tex.offset.set(0, 0);
  tex.needsUpdate = true;
}

/** Cached texture for any screen image path. */
export function getTexture(path: string, title = ""): THREE.Texture {
  if (path === SEARCH_KEY) return updateSearchTexture(search?.last ?? 0);
  const hit = cache.get(path);
  if (hit) return hit;
  const tex: THREE.Texture = prepare(loader.load(path, undefined, undefined, () => drawFallback(tex, title)));
  cache.set(path, tex);
  return tex;
}

export const isReady = (tex: THREE.Texture) => {
  const img = tex.image as (HTMLImageElement & { complete?: boolean }) | HTMLCanvasElement | undefined;
  return !!img && (!("complete" in img) || (img as HTMLImageElement).complete);
};

/** Every image the scene can show, so all of them start loading up front. */
export function allScreenPaths() {
  return projects.flatMap((p) => [p.screen, ...(p.scroll ? [p.scroll] : []), ...(p.screens ?? [])]);
}

export const firstBrowserIndex = projects.findIndex((p) => p.device === "browser");
export const phoneIndex = projects.findIndex((p) => p.device === "phone");
