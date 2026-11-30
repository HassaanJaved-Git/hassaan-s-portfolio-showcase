/**
 * A scroll-scrubbed "screen recording": a new tab, the visitor's query typed into the
 * search bar, the suggestion picked, a page load, then the live site scrolling.
 * Drawn into a 2D canvas so the same frames feed the 3D browser and the mobile fallback.
 */
export const SEARCH_QUERY = "hassaanjaved.online";
export const SEARCH_SITE_IMAGE = "/work/hj-site-scroll.jpg";
export const SEARCH_W = 1200;
export const SEARCH_H = 750; // 16:10, same as the 3D browser screen

const C = {
  ground: "#0E1218",
  field: "#171D26",
  fieldLine: "#2A3341",
  text: "#ECEFE8",
  soft: "#8D97A3",
  curing: "#3D6BFF",
  rowOn: "#1E2A44",
};

const FONT = '"Schibsted Grotesk", system-ui, sans-serif';

/** Phase boundaries along scroll progress 0..1. */
const TYPE_START = 0.06;
const TYPE_END = 0.4;
const PICK_END = 0.48;
const LOAD_END = 0.6;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function magnifier(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, Math.PI * 2);
  ctx.moveTo(x + 6, y + 6);
  ctx.lineTo(x + 12, y + 12);
  ctx.stroke();
}

function globe(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.moveTo(x - 9, y);
  ctx.lineTo(x + 9, y);
  ctx.ellipse(x, y, 4, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawStartPage(ctx: CanvasRenderingContext2D, typed: string, caret: boolean, suggest: number) {
  ctx.fillStyle = C.ground;
  ctx.fillRect(0, 0, SEARCH_W, SEARCH_H);

  // enlarge the composition so it stays legible inside the 3D screen
  ctx.save();
  ctx.translate(SEARCH_W / 2, SEARCH_H / 2);
  ctx.scale(1.35, 1.35);
  ctx.translate(-SEARCH_W / 2, -SEARCH_H / 2 - 18);

  ctx.fillStyle = C.text;
  ctx.font = `800 44px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("Where to?", SEARCH_W / 2, 250);
  ctx.textAlign = "start";

  const fw = 660;
  const fh = 60;
  const fx = (SEARCH_W - fw) / 2;
  const fy = 300;
  const open = suggest > 0;
  const panelH = open ? 72 * easeOut(suggest) : 0;

  ctx.fillStyle = C.field;
  roundRect(ctx, fx, fy, fw, fh + panelH, 30);
  ctx.fill();
  ctx.strokeStyle = open ? C.curing : C.fieldLine;
  ctx.lineWidth = 2;
  ctx.stroke();

  magnifier(ctx, fx + 32, fy + fh / 2 - 2, C.soft);
  ctx.font = `500 23px ${FONT}`;
  if (typed) {
    ctx.fillStyle = C.text;
    ctx.fillText(typed, fx + 62, fy + fh / 2 + 8);
  } else {
    ctx.fillStyle = C.soft;
    ctx.fillText("Search or type a web address", fx + 62, fy + fh / 2 + 8);
  }
  if (caret) {
    const cx = fx + 62 + (typed ? ctx.measureText(typed).width + 3 : 0);
    ctx.fillStyle = C.curing;
    ctx.fillRect(cx, fy + 17, 2.5, 27);
  }

  if (open && panelH > 40) {
    const ry = fy + fh + 4;
    ctx.fillStyle = C.rowOn;
    roundRect(ctx, fx + 10, ry, fw - 20, 56, 16);
    ctx.fill();
    globe(ctx, fx + 36, ry + 28, C.text);
    ctx.fillStyle = C.text;
    ctx.font = `700 21px ${FONT}`;
    ctx.fillText(SEARCH_QUERY, fx + 62, ry + 35);
    const w = ctx.measureText(SEARCH_QUERY).width;
    ctx.fillStyle = C.soft;
    ctx.font = `500 21px ${FONT}`;
    ctx.fillText("  —  Hassaan Javed", fx + 62 + w, ry + 35);
    // enter key hint
    ctx.strokeStyle = C.soft;
    ctx.lineWidth = 1.5;
    roundRect(ctx, fx + fw - 92, ry + 15, 66, 26, 7);
    ctx.stroke();
    ctx.fillStyle = C.soft;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText("Enter", fx + fw - 79, ry + 33);
  }
  ctx.restore();
}

/**
 * Draws one frame of the sequence for scroll progress p (0..1).
 * `site` is the tall capture of the live site; while it loads, the start page holds.
 */
export function drawSearchFrame(ctx: CanvasRenderingContext2D, p: number, site?: HTMLImageElement | null) {
  const typedChars = Math.round(SEARCH_QUERY.length * seg(p, TYPE_START, TYPE_END));
  const typed = SEARCH_QUERY.slice(0, typedChars);
  const suggest = seg(p, TYPE_END - 0.02, PICK_END - 0.03);
  const loading = seg(p, PICK_END, LOAD_END);
  const siteReady = !!site && site.complete && site.naturalWidth > 0;

  if (p < LOAD_END || !siteReady) {
    drawStartPage(ctx, typed, p < PICK_END, suggest);
    if (p >= PICK_END) {
      // page load: progress bar, then the site fades in over the start page
      ctx.fillStyle = C.curing;
      ctx.fillRect(0, 0, SEARCH_W * easeOut(loading), 5);
      if (siteReady && loading > 0.55) {
        ctx.globalAlpha = (loading - 0.55) / 0.45;
        drawSite(ctx, site!, 0);
        ctx.globalAlpha = 1;
      }
    }
    return;
  }
  drawSite(ctx, site!, seg(p, LOAD_END + 0.04, 1));
}

function drawSite(ctx: CanvasRenderingContext2D, site: HTMLImageElement, t: number) {
  const viewH = site.naturalWidth / (SEARCH_W / SEARCH_H);
  const sy = (site.naturalHeight - viewH) * t;
  ctx.drawImage(site, 0, sy, site.naturalWidth, viewH, 0, 0, SEARCH_W, SEARCH_H);
}

let shared: HTMLImageElement | null = null;
/** One shared image element for the site capture. */
export function siteImage(onLoad?: () => void) {
  if (!shared) {
    shared = new Image();
    shared.decoding = "async";
    shared.src = SEARCH_SITE_IMAGE;
  }
  if (onLoad) {
    if (shared.complete) onLoad();
    else shared.addEventListener("load", onLoad, { once: true });
  }
  return shared;
}
