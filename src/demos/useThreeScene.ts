import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export interface SceneCtx {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  reducedMotion: boolean;
}

export interface SceneHandle<Api> {
  api: Api;
  /** Called every frame. elapsed = seconds since start, delta = seconds since last frame. */
  update?: (elapsed: number, delta: number) => void;
  dispose?: () => void;
}

export interface SceneOptions {
  cameraPosition?: [number, number, number];
  target?: [number, number, number];
  fov?: number;
  minDistance?: number;
  maxDistance?: number;
  minPolarAngle?: number;
  maxPolarAngle?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  enablePan?: boolean;
  exposure?: number;
  environment?: boolean;
  shadows?: boolean;
}

export type SceneStatus = "loading" | "ready" | "unsupported";

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGL2RenderingContext && c.getContext("webgl2")) || !!c.getContext("webgl");
  } catch {
    return false;
  }
}

/**
 * Mounts a Three.js scene into a div. Handles resize, orbit controls, studio lighting,
 * pausing off-screen / in background tabs, reduced motion and full GPU cleanup on unmount.
 */
export function useThreeScene<Api>(build: (ctx: SceneCtx) => SceneHandle<Api>, options: SceneOptions = {}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<Api | null>(null);
  const [status, setStatus] = useState<SceneStatus>("loading");

  // Build once per mount. Options/builders are treated as static for the demo's life.
  const buildRef = useRef(build);
  const optsRef = useRef(options);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    if (!webglAvailable()) {
      // Defer state update out of the effect body
      queueMicrotask(() => setStatus("unsupported"));
      return;
    }

    const o = optsRef.current;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      queueMicrotask(() => setStatus("unsupported"));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = o.exposure ?? 1;
    if (o.shadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
    }
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.setAttribute("aria-label", "Interactive 3D model. Drag to rotate, scroll or pinch to zoom.");
    renderer.domElement.setAttribute("role", "img");
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(o.fov ?? 35, 1, 0.05, 500);
    camera.position.set(...(o.cameraPosition ?? [0, 1, 6]));

    let pmrem: THREE.PMREMGenerator | null = null;
    let envTex: THREE.Texture | null = null;
    if (o.environment !== false) {
      pmrem = new THREE.PMREMGenerator(renderer);
      const room = new RoomEnvironment();
      envTex = pmrem.fromScene(room, 0.04).texture;
      scene.environment = envTex;
      room.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mat = mesh.material as THREE.Material | undefined;
        mat?.dispose?.();
      });
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...(o.target ?? [0, 0, 0]));
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = o.enablePan ?? false;
    controls.minDistance = o.minDistance ?? 2;
    controls.maxDistance = o.maxDistance ?? 12;
    if (o.minPolarAngle !== undefined) controls.minPolarAngle = o.minPolarAngle;
    if (o.maxPolarAngle !== undefined) controls.maxPolarAngle = o.maxPolarAngle;
    controls.autoRotate = (o.autoRotate ?? true) && !reducedMotion;
    controls.autoRotateSpeed = o.autoRotateSpeed ?? 1.2;
    // Pause auto-rotate while the user interacts, resume after a moment
    let resumeTimer: number | undefined;
    const onStart = () => {
      window.clearTimeout(resumeTimer);
      controls.autoRotate = false;
    };
    const onEnd = () => {
      if (!((o.autoRotate ?? true) && !reducedMotion)) return;
      resumeTimer = window.setTimeout(() => (controls.autoRotate = true), 3500);
    };
    controls.addEventListener("start", onStart);
    controls.addEventListener("end", onEnd);
    controls.update();

    const handle = buildRef.current({ scene, camera, renderer, controls, reducedMotion });
    apiRef.current = handle.api;

    const resize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    // Only render while visible (saves battery on phones)
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0.01 });
    io.observe(mount);

    const timer = new THREE.Timer();
    renderer.setAnimationLoop((time) => {
      timer.update(time);
      const delta = Math.min(timer.getDelta(), 0.05);
      if (!onScreen || document.hidden) return;
      const elapsed = timer.getElapsed();
      handle.update?.(elapsed, delta);
      controls.update();
      renderer.render(scene, camera);
    });

    queueMicrotask(() => setStatus("ready"));

    return () => {
      renderer.setAnimationLoop(null);
      timer.dispose();
      window.clearTimeout(resumeTimer);
      ro.disconnect();
      io.disconnect();
      controls.removeEventListener("start", onStart);
      controls.removeEventListener("end", onEnd);
      controls.dispose();
      handle.dispose?.();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose?.();
        const mats = mesh.material as THREE.Material | THREE.Material[] | undefined;
        const list = Array.isArray(mats) ? mats : mats ? [mats] : [];
        for (const m of list) {
          for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
          m.dispose();
        }
      });
      envTex?.dispose();
      pmrem?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      apiRef.current = null;
    };
  }, []);

  return { mountRef, apiRef, status };
}

/** Soft circular shadow texture to place under a floating product. */
export function makeShadowTexture(strength = 0.55): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, `rgba(0,0,0,${strength})`);
  grad.addColorStop(0.5, `rgba(0,0,0,${strength * 0.35})`);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Soft 4-point star sprite used for sparkles. */
export function makeSparkleTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.15, "rgba(255,255,255,0.6)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "rgba(255,255,255,0.9)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(64, 4); g.lineTo(64, 124);
  g.moveTo(4, 64); g.lineTo(124, 64);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
