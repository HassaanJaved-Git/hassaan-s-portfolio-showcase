import { Component, lazy, ReactNode, Suspense, useEffect, useState } from "react";

const Scene = lazy(() => import("./Scene"));

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Loads the 3D scene as its own chunk after first paint, so text and actions
 * are usable before three.js arrives. Without WebGL the page stays fully usable.
 */
export default function SceneHost() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!webglAvailable()) return;
    const start = () => setReady(true);
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    if (idle) idle(start, { timeout: 600 });
    else setTimeout(start, 150);
  }, []);

  if (!ready) return null;
  return (
    <Quiet>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </Quiet>
  );
}
