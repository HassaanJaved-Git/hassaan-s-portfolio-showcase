import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { sceneState } from "./sceneState";
import { roundedRect } from "./geometry";
import { getTexture, isReady, allScreenPaths, firstBrowserIndex, phoneIndex, SEARCH_KEY, updateSearchTexture } from "./textures";
import { projects, capabilities } from "../data/profile";

/* ------------------------------------------------------------------ poses */

type V3 = [number, number, number];
type Pose = { p: V3; r: V3; s: number };
type Frame = { browser: Pose; phone: Pose; stack: Pose };

const P = (p: V3, r: V3, s = 1): Pose => ({ p, r, s });

// The stack waits below the floor until the skills section calls it up.
const STACK_AWAY = P([0.6, -5.5, -3], [0.42, -0.62, 0], 0.7);

// Choreography, one frame per page section. Positions are relative to the rig anchor.
const HERO: Frame = {
  browser: P([-0.4, 0.32, 0], [0.06, -0.38, 0]),
  phone: P([1.15, -0.62, 0.9], [0.04, -0.22, 0.05]),
  stack: STACK_AWAY,
};
const WORK_BROWSER: Frame = {
  browser: P([0, 0.05, 0.4], [0.02, -0.22, 0], 1.08),
  phone: P([7, -6, -5], [0.1, -0.5, 0.2], 0.6),
  stack: STACK_AWAY,
};
const WORK_PHONE: Frame = {
  browser: P([-8, 6, -7], [0.2, -0.3, 0], 0.6),
  phone: P([0.55, -0.05, 1.0], [0.02, -0.2, 0.02], 1.32),
  stack: STACK_AWAY,
};
const SKILLS: Frame = {
  browser: P([1.6, 4.8, -3.4], [0.3, -0.4, 0], 0.8),
  phone: P([5.6, -4.8, -1.8], [0.1, -0.5, 0.2], 0.8),
  stack: P([0.2, 0.05, 0.3], [0.46, -0.62, 0], 1.12),
};
const ABOUT: Frame = {
  browser: P([0.1, 0.05, 0.5], [0.02, -0.24, 0], 1.08),
  phone: P([7, -6, -5], [0.1, -0.5, 0.2], 0.6),
  stack: STACK_AWAY,
};
const CONTACT: Frame = {
  browser: P([0.3, 0.65, -0.9], [-0.05, -0.3, 0], 0.85),
  phone: P([1.65, -0.6, 0.6], [0.04, -0.25, 0.04], 0.95),
  stack: STACK_AWAY,
};

function frameFor(stage: number): Frame {
  if (stage === 1) return projects[sceneState.activeProject]?.device === "phone" ? WORK_PHONE : WORK_BROWSER;
  return [HERO, WORK_BROWSER, SKILLS, ABOUT, CONTACT][stage] ?? HERO;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;

function blendPose(a: Pose, b: Pose, t: number, out: Pose) {
  for (let i = 0; i < 3; i++) {
    out.p[i] = lerp(a.p[i], b.p[i], t);
    out.r[i] = lerp(a.r[i], b.r[i], t);
  }
  out.s = lerp(a.s, b.s, t);
}

function applyPose(obj: THREE.Object3D, target: Pose, lambda: number, dt: number) {
  obj.position.set(
    damp(obj.position.x, target.p[0], lambda, dt),
    damp(obj.position.y, target.p[1], lambda, dt),
    damp(obj.position.z, target.p[2], lambda, dt),
  );
  obj.rotation.set(
    damp(obj.rotation.x, target.r[0], lambda, dt),
    damp(obj.rotation.y, target.r[1], lambda, dt),
    damp(obj.rotation.z, target.r[2], lambda, dt),
  );
  obj.scale.setScalar(damp(obj.scale.x, target.s, lambda, dt));
}

/* --------------------------------------------------------------- screens */

/** Two stacked planes that cross-fade whenever the requested texture changes. */
function CrossfadeScreen({
  geometry,
  pick,
  z,
}: {
  geometry: THREE.BufferGeometry;
  pick: () => string;
  z: number;
}) {
  const base = useRef<THREE.MeshBasicMaterial>(null!);
  const top = useRef<THREE.MeshBasicMaterial>(null!);
  const state = useRef({ shown: "", incoming: "", t: 1 });

  useFrame((_, dt) => {
    const want = pick();
    const s = state.current;
    if (s.shown === "") {
      const tex = getTexture(want);
      if (!isReady(tex)) return;
      s.shown = want;
      base.current.map = tex;
      base.current.color.set("#E4E7EC");
      base.current.needsUpdate = true;
    }
    if (want !== s.shown && want !== s.incoming && isReady(getTexture(want))) {
      s.incoming = want;
      s.t = 0;
      top.current.map = getTexture(want);
      top.current.needsUpdate = true;
    }
    if (s.incoming !== "") {
      s.t = Math.min(1, s.t + dt / (sceneState.reducedMotion ? 0.01 : 0.5));
      top.current.opacity = ease(s.t);
      if (s.t >= 1) {
        base.current.map = top.current.map;
        base.current.needsUpdate = true;
        top.current.opacity = 0;
        s.shown = s.incoming;
        s.incoming = "";
      }
    }
  });

  return (
    <group position-z={z}>
      <mesh geometry={geometry}>
        <meshBasicMaterial ref={base} toneMapped={false} color="#F7F8F5" />
      </mesh>
      <mesh geometry={geometry} position-z={0.001}>
        <meshBasicMaterial ref={top} toneMapped={false} transparent opacity={0} color="#E4E7EC" />
      </mesh>
    </group>
  );
}

/* --------------------------------------------------------------- objects */

const porcelainPlastic = new THREE.MeshStandardMaterial({ color: "#1C222B", roughness: 0.34, metalness: 0.45 });
const chromeGrey = new THREE.MeshStandardMaterial({ color: "#D9DDE0", roughness: 0.3, metalness: 0.45 });
const inkBody = new THREE.MeshPhysicalMaterial({
  color: "#0C0F13",
  roughness: 0.22,
  metalness: 0.6,
  iridescence: 0.7,
  iridescenceIOR: 1.6,
  clearcoat: 1,
});

function BrowserSlab({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  const slabGeo = useMemo(() => new RoundedBoxGeometry(4.0, 2.74, 0.1, 4, 0.05), []);
  const screenGeo = useMemo(() => roundedRect(3.86, 2.41, 0.035), []);
  const barGeo = useMemo(() => roundedRect(1.5, 0.11, 0.055), []);
  const dotGeo = useMemo(() => new THREE.CircleGeometry(0.034, 20), []);
  const SCREEN_ASPECT = 3.86 / 2.41;
  const inWork = () => Math.round(sceneState.stage) === 1;
  const pick = () => {
    const p = projects[sceneState.activeProject];
    if (inWork() && p?.device === "browser") return p.scroll ?? p.screen;
    if (Math.round(sceneState.stage) === 3) return SEARCH_KEY;
    return projects[firstBrowserIndex].screen;
  };

  // Each tall capture scrolls inside the screen as the visitor scrolls that project's block.
  const scrolled = useRef<Record<string, number>>({});
  useFrame((_, dt) => {
    if (Math.round(sceneState.stage) === 3) updateSearchTexture(sceneState.aboutProgress);
    projects.forEach((p, i) => {
      if (!p.scroll) return;
      const tex = getTexture(p.scroll, p.title);
      const img = tex.image as HTMLImageElement | undefined;
      if (!isReady(tex) || !img?.width) return;
      const frac = Math.min(1, img.width / SCREEN_ASPECT / img.height);
      const target = inWork() && sceneState.activeProject === i ? sceneState.projectProgress : 0;
      const cur = (scrolled.current[p.scroll] = damp(scrolled.current[p.scroll] ?? 0, target, sceneState.reducedMotion ? 30 : 5, dt));
      tex.repeat.set(1, frac);
      tex.offset.set(0, (1 - frac) * (1 - cur));
    });
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={slabGeo} material={porcelainPlastic} />
      {[-1.82, -1.71, -1.6].map((x) => (
        <mesh key={x} geometry={dotGeo} position={[x, 1.25, 0.051]}>
          <meshBasicMaterial color="#3A424E" />
        </mesh>
      ))}
      <mesh geometry={barGeo} position={[0, 1.25, 0.051]}>
        <meshBasicMaterial color="#262D37" />
      </mesh>
      <CrossfadeScreen geometry={screenGeo} pick={pick} z={0.052} />
    </group>
  );
}

function Phone({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(1.17, 2.46, 0.11, 5, 0.054), []);
  const screenGeo = useMemo(() => roundedRect(1.07, 2.315, 0.13, 10), []);
  const islandGeo = useMemo(() => roundedRect(0.3, 0.085, 0.0425), []);
  const app = projects[phoneIndex];
  const pickPhone = () => {
    const shots = app.screens ?? [app.screen];
    if (Math.round(sceneState.stage) === 1 && sceneState.activeProject === phoneIndex) {
      return shots[Math.min(shots.length - 1, Math.floor(sceneState.projectProgress * shots.length))];
    }
    return shots[0];
  };
  return (
    <group ref={groupRef}>
      <mesh geometry={bodyGeo} material={inkBody} />
      <mesh position={[0.6, 0.55, 0]} material={chromeGrey}>
        <boxGeometry args={[0.03, 0.32, 0.05]} />
      </mesh>
      <CrossfadeScreen geometry={screenGeo} pick={pickPhone} z={0.056} />
      <mesh geometry={islandGeo} position={[0, 1.06, 0.058]}>
        <meshBasicMaterial color="#0B0D0E" />
      </mesh>
    </group>
  );
}

/* ----------------------------------------------------------------- stack */

const PLATE = { w: 2.4, h: 0.09, d: 1.6, gap: 0.5 };
const CURING = new THREE.Color("#3D6BFF");
const CURING_INK = new THREE.Color("#85A2FF");
const PORCELAIN = new THREE.Color("#ECEFE8");

/** Engraves a layer's code and index onto its plate. */
function plateLabel(code: string, index: number) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const draw = () => {
    ctx.clearRect(0, 0, 512, 160);
    ctx.fillStyle = "#ECEFE8";
    ctx.font = '800 112px "Schibsted Grotesk", system-ui, sans-serif';
    ctx.fillText(code, 8, 118);
    ctx.fillStyle = "rgba(236,239,232,0.5)";
    ctx.font = '600 34px "Schibsted Grotesk", system-ui, sans-serif';
    ctx.fillText("0" + (index + 1), 440, 118);
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.load('800 112px "Schibsted Grotesk"').then(draw).catch(() => undefined);
  return tex;
}

const PACKETS = 42;

/**
 * Five glass plates, one per layer of the stack, with data packets rising through them.
 * The active layer slides out toward the viewer and lights up in curing blue.
 */
function Stack({ groupRef }: { groupRef: React.RefObject<THREE.Group> }) {
  const n = capabilities.length;
  const plateGeo = useMemo(() => new RoundedBoxGeometry(PLATE.w, PLATE.h, PLATE.d, 3, 0.035), []);
  const edgeGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(PLATE.w, PLATE.h, PLATE.d)), []);
  const labelGeo = useMemo(() => new THREE.PlaneGeometry(1.15, 0.36), []);
  const labels = useMemo(() => capabilities.map((c, i) => plateLabel(c.code, i)), []);
  const plates = useRef<THREE.Group[]>([]);
  const plateMats = useMemo(
    () =>
      capabilities.map(
        () =>
          new THREE.MeshPhysicalMaterial({
            color: "#131924",
            roughness: 0.18,
            metalness: 0.1,
            clearcoat: 1,
            transparent: true,
            opacity: 0.86,
            emissive: CURING.clone(),
            emissiveIntensity: 0,
          }),
      ),
    [],
  );
  const edgeMats = useMemo(
    () =>
      capabilities.map(
        () => new THREE.LineBasicMaterial({ color: PORCELAIN.clone(), transparent: true, opacity: 0.22 }),
      ),
    [],
  );

  // packets: small bright beads climbing in columns through the stack
  const packets = useRef<THREE.InstancedMesh>(null!);
  const seeds = useMemo(
    () =>
      Array.from({ length: PACKETS }, (_, i) => ({
        x: ((i % 7) / 6 - 0.5) * PLATE.w * 0.8,
        z: ((Math.floor(i / 7) % 6) / 5 - 0.5) * PLATE.d * 0.75,
        offset: (i * 0.6180339) % 1,
        speed: 0.12 + ((i * 7) % 5) * 0.025,
      })),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const top = ((n - 1) / 2) * PLATE.gap;

  useFrame((state, dt) => {
    const onStage = Math.round(sceneState.stage) === 2;
    const t = state.clock.elapsedTime;
    plates.current.forEach((g, i) => {
      if (!g) return;
      const active = onStage && sceneState.activeSkill === i;
      g.position.x = damp(g.position.x, active ? 0.42 : 0, 6, dt);
      g.position.z = damp(g.position.z, active ? 0.35 : 0, 6, dt);
      g.position.y = damp(g.position.y, top - i * PLATE.gap + (active ? 0.06 : 0), 6, dt);
      const m = plateMats[i];
      m.emissiveIntensity = damp(m.emissiveIntensity, active ? 0.42 : 0, 6, dt);
      const e = edgeMats[i];
      e.color.lerp(active ? CURING_INK : PORCELAIN, 1 - Math.exp(-6 * dt));
      e.opacity = damp(e.opacity, active ? 0.95 : 0.22, 6, dt);
    });

    const span = top * 2 + 0.8;
    seeds.forEach((sd, i) => {
      const k = sceneState.reducedMotion ? sd.offset : (sd.offset + t * sd.speed) % 1;
      dummy.position.set(sd.x, -top - 0.4 + k * span, sd.z);
      dummy.scale.setScalar(0.6 + Math.sin(k * Math.PI) * 0.8);
      dummy.updateMatrix();
      packets.current.setMatrixAt(i, dummy.matrix);
    });
    packets.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      {capabilities.map((c, i) => (
        <group key={c.code} ref={(el) => el && (plates.current[i] = el)} position-y={top - i * PLATE.gap}>
          <mesh geometry={plateGeo} material={plateMats[i]} />
          <lineSegments geometry={edgeGeo} material={edgeMats[i]} />
          <mesh
            geometry={labelGeo}
            rotation-x={-Math.PI / 2}
            position={[-PLATE.w / 2 + 0.68, PLATE.h / 2 + 0.002, PLATE.d / 2 - 0.3]}
          >
            <meshBasicMaterial map={labels[i]} transparent toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={packets} args={[undefined, undefined, PACKETS]}>
        <sphereGeometry args={[0.022, 10, 10]} />
        <meshBasicMaterial color={CURING_INK} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------------------------------------------- rig */

function Rig() {
  const rig = useRef<THREE.Group>(null!);
  const browser = useRef<THREE.Group>(null!);
  const phone = useRef<THREE.Group>(null!);
  const stack = useRef<THREE.Group>(null!);
  const { viewport } = useThree();

  const scratch = useMemo(
    () => ({
      browser: P([0, 0, 0], [0, 0, 0]),
      phone: P([0, 0, 0], [0, 0, 0]),
      stack: P([0, 0, 0], [0, 0, 0]),
    }),
    [],
  );

  useFrame((state, dt) => {
    const stage = THREE.MathUtils.clamp(sceneState.stage, 0, 4);
    const lo = Math.floor(stage);
    const hi = Math.min(4, lo + 1);
    const t = ease(stage - lo);
    const a = frameFor(lo);
    const b = frameFor(hi);
    blendPose(a.browser, b.browser, t, scratch.browser);
    blendPose(a.phone, b.phone, t, scratch.phone);
    blendPose(a.stack, b.stack, t, scratch.stack);

    const reduced = sceneState.reducedMotion;
    const lambda = reduced ? 20 : 4.2;
    const time = state.clock.elapsedTime;
    if (!reduced) {
      scratch.browser.p[1] += Math.sin(time * 0.6) * 0.04;
      scratch.phone.p[1] += Math.sin(time * 0.7 + 1.3) * 0.05;
    }

    applyPose(browser.current, scratch.browser, lambda, dt);
    applyPose(phone.current, scratch.phone, lambda, dt);
    applyPose(stack.current, scratch.stack, lambda, dt);

    // Layout: right column on wide screens, upper band on narrow ones.
    const narrow = viewport.aspect < 0.9;
    const baseScale = narrow
      ? THREE.MathUtils.clamp(viewport.width / 6.4, 0.45, 0.8)
      : THREE.MathUtils.clamp(viewport.width / 10.4, 0.68, 1.05);
    const rtl = document.documentElement.dir === "rtl";
    const anchorX = (narrow ? 0.15 : viewport.width * 0.2) * (rtl ? -1 : 1);
    // On phones the rig owns the hero, then rises out of frame so text stays clean.
    const anchorY = narrow
      ? lerp(viewport.height * 0.2, viewport.height * 1.1, ease(THREE.MathUtils.clamp(stage, 0, 1)))
      : 0;

    const intro = reduced ? 1 : sceneState.intro;
    const px = reduced ? 0 : sceneState.pointer.x;
    const py = reduced ? 0 : sceneState.pointer.y;

    rig.current.position.set(
      damp(rig.current.position.x, anchorX, 4, dt),
      damp(rig.current.position.y, anchorY, 4, dt),
      lerp(-7, 0, ease(intro)),
    );
    rig.current.scale.setScalar(baseScale * lerp(0.82, 1, ease(intro)));
    rig.current.rotation.y = damp(rig.current.rotation.y, px * 0.14 + (1 - intro) * 0.6, 3, dt);
    rig.current.rotation.x = damp(rig.current.rotation.x, -py * 0.08, 3, dt);
  });

  return (
    <group ref={rig}>
      <BrowserSlab groupRef={browser} />
      <Phone groupRef={phone} />
      <Stack groupRef={stack} />
    </group>
  );
}

/* ----------------------------------------------------------------- scene */

function PointerTracker() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      sceneState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}

/** Starts every screenshot download up front so project switches never wait. */
function Preload() {
  useEffect(() => {
    allScreenPaths().forEach((path) => getTexture(path));
  }, []);
  return null;
}

/** Drops the pixel ratio to 1 when the first second of frames runs slow (weak GPUs). */
function AdaptiveDpr() {
  const setDpr = useThree((s) => s.setDpr);
  const sample = useRef({ frames: 0, time: 0, done: false });
  useFrame((_, dt) => {
    const s = sample.current;
    if (s.done) return;
    s.frames++;
    s.time += dt;
    if (s.frames >= 45) {
      s.done = true;
      if (s.time / s.frames > 1 / 40) setDpr(1);
    }
  });
  return null;
}

/** Studio reflections from three's procedural room, baked once into a PMREM map. */
function RoomLight() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.32;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

export default function Scene() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 h-[100lvh]" aria-hidden>
    <Canvas
      flat
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 10], fov: 30, near: 0.1, far: 50 }}
    >
      <PointerTracker />
      <Preload />
      <AdaptiveDpr />
      <ambientLight intensity={0.28} />
      {/* operatory key: warm white from above the patient chair */}
      <directionalLight position={[2.5, 6, 6]} intensity={1.6} color="#FFF4E4" />
      {/* curing lamp: cool blue rim from behind, the scene's signature light */}
      <directionalLight position={[-4, 3, -6]} intensity={3.2} color="#3D6BFF" />
      <pointLight position={[3.5, -1.5, 2.5]} intensity={6} distance={9} color="#5B80FF" />
      <RoomLight />
      <Rig />
    </Canvas>
    </div>
  );
}
