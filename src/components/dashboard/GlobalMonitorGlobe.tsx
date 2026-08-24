/**
 * src/components/dashboard/GlobalMonitorGlobe.tsx
 *
 * RAKSHAK-X — NASA Earth 3D Globe (Global Monitor Card)
 *
 * ROOT CAUSE FIXES applied in this version:
 *
 * [BUG 1] WHITE SPHERE — RACE CONDITION
 *   Prior code created material with a not-yet-loaded texture object, then disposed
 *   the shared cached texture on unmount. On remount the cache held an invalid (disposed)
 *   texture reference → white sphere.
 *   FIX: Use Promise-based async loading. Only build the scene AFTER all textures have
 *   fully decoded. Show a loading indicator while waiting. Never show an untextured sphere.
 *
 * [BUG 2] CANVAS SIZE = 0 AT INIT
 *   `renderer.setSize()` was called while the container had a 0×0 bounding rect (DOM
 *   not yet laid out). This produced a 0×0 canvas that renders as white.
 *   FIX: Use the `size` prop directly for initial pixel dimensions, not getBoundingClientRect.
 *
 * [BUG 3] DISPOSING SHARED CACHED TEXTURES
 *   The cleanup function called `mesh.material.dispose()` which internally disposes all
 *   attached texture maps. The module-level cache kept the now-invalid texture reference.
 *   FIX: Textures are owned by the persistent cache and never disposed on unmount.
 *   Only geometries and the renderer are disposed on unmount.
 *
 * FEATURES:
 * - Authentic local NASA Blue Marble textures (daymap, topology, night lights, specular).
 * - 20% brighter scene (AmbientLight 0.75 + DirectionalLight 2.4 + exposure 1.25).
 * - Continuous ~25°/s delta-time rotation. Hover NEVER pauses rotation.
 * - Active drag pauses auto-rotation; resumes smoothly 2.5s after drag release.
 * - Preserved card layout: GLOBAL MONITOR + 0 INCIDENTS + Live Ocean Sea Lanes + 360° ORBIT.
 * - Whiskey Sour gold card. NASA authentic Earth.
 */

import * as React from "react";
import * as THREE from "three";
import { Globe } from "lucide-react";

/* ─────────────────────────── Types ───────────────────────────────────────── */

interface GlobalMonitorGlobeProps {
  size?: number;
  className?: string;
}

type LoadState = "loading" | "ready" | "error";

/* ─────────────── Persistent module-level texture cache ───────────────────── */
// Textures are loaded once and kept alive for the process lifetime.
// They are NEVER disposed on unmount so remounts find valid texture objects.

interface TextureCache {
  dayMap: THREE.Texture;
  topologyMap: THREE.Texture;
  nightMap: THREE.Texture;
  specularMap: THREE.Texture;
}

let textureCache: TextureCache | null = null;
let textureCachePromise: Promise<TextureCache> | null = null;

function loadTextureAsync(
  loader: THREE.TextureLoader,
  url: string,
  isSRGB = false
): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (tex) => {
        if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.needsUpdate = true;
        console.log(`[NASA GLOBE] Texture loaded: ${url}`);
        resolve(tex);
      },
      undefined,
      (err) => {
        console.error(`[NASA GLOBE ERROR] Failed to load texture: ${url}`, err);
        reject(new Error(`Texture load failed: ${url}`));
      }
    );
  });
}

async function getOrLoadTextures(): Promise<TextureCache> {
  // Return already-resolved cache immediately
  if (textureCache) return textureCache;
  // Deduplicate concurrent load calls
  if (textureCachePromise) return textureCachePromise;

  const loader = new THREE.TextureLoader();
  textureCachePromise = (async () => {
    console.log("[NASA GLOBE] Texture loading started");
    const [dayMap, topologyMap, nightMap, specularMap] = await Promise.all([
      loadTextureAsync(loader, "/textures/earth-blue-marble.jpg", true),
      loadTextureAsync(loader, "/textures/earth-topology.png", false),
      loadTextureAsync(loader, "/textures/earth-night.jpg", true),
      loadTextureAsync(loader, "/textures/earth_specular.jpg", false),
    ]);
    textureCache = { dayMap, topologyMap, nightMap, specularMap };
    console.log("[NASA GLOBE] All textures loaded and cached");
    return textureCache;
  })();

  return textureCachePromise;
}

/* ──────────────────────────── Component ─────────────────────────────────── */

export function GlobalMonitorGlobe({
  size = 180,
  className = "",
}: GlobalMonitorGlobeProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  // Interaction & rotation refs (all mutable, no re-render needed)
  const globePivotRef = React.useRef<THREE.Group | null>(null);
  const cameraRef = React.useRef<THREE.PerspectiveCamera | null>(null);
  const isDraggingRef = React.useRef(false);
  const lastPointerRef = React.useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const resumeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const isUserInteractingRef = React.useRef(false);

  const [loadState, setLoadState] = React.useState<LoadState>("loading");

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDisposed = false;
    let animId: number;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.PerspectiveCamera | null = null;
    let earthGeo: THREE.SphereGeometry | null = null;

    (async () => {
      try {
        // ── STEP 1: Load all textures before building any scene geometry ──────
        const textures = await getOrLoadTextures();
        if (isDisposed) return; // Component unmounted while loading

        // ── STEP 2: Initialize WebGL Renderer ─────────────────────────────────
        console.log("[NASA GLOBE] WebGL initialized");
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        // Set pixel dimensions directly from props — not from getBoundingClientRect
        // which may be 0 if the DOM hasn't painted yet.
        renderer.setSize(size, size, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.32; // +~10% over previous, reduces dark regions naturally

        // ── STEP 3: Scene & Camera ─────────────────────────────────────────────
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
        camera.position.set(0, 0, 2.22);
        cameraRef.current = camera;

        // ── STEP 4: Lighting Rig (+10% ambient to reduce dark shadow areas) ───
        // AmbientLight 0.83 — subtly lifts dark night-side shadow ~10%
        scene.add(new THREE.AmbientLight(0xffffff, 0.83));
        // Solar key light 2.4 — crisp daytime continents
        const sun = new THREE.DirectionalLight(0xffffff, 2.4);
        sun.position.set(4.5, 2.6, 4.5);
        scene.add(sun);
        // Atmospheric fill light — subtle blue planetary curvature
        const fill = new THREE.DirectionalLight(0x8bc0ff, 0.55);
        fill.position.set(-4.5, -1.8, -3.5);
        scene.add(fill);

        // ── STEP 5: Earth Geometry with pre-loaded NASA textures ───────────────
        // Axial tilt group (~23.4°)
        const tiltGroup = new THREE.Group();
        tiltGroup.rotation.z = THREE.MathUtils.degToRad(-23.4);
        tiltGroup.rotation.x = THREE.MathUtils.degToRad(8.0);
        scene.add(tiltGroup);

        const globePivot = new THREE.Group();
        tiltGroup.add(globePivot);
        globePivotRef.current = globePivot;

        earthGeo = new THREE.SphereGeometry(1.0, 64, 64);
        const earthMat = new THREE.MeshStandardMaterial({
          map: textures.dayMap,           // NASA Blue Marble
          bumpMap: textures.topologyMap,  // Elevation relief
          bumpScale: 0.035,
          roughnessMap: textures.specularMap, // Ocean gloss
          roughness: 0.45,
          metalness: 0.06,
          emissiveMap: textures.nightMap, // City lights
          emissive: new THREE.Color(0xffdf99),
          emissiveIntensity: 0.38,
        });

        // Verify textures are properly mapped before rendering
        console.log(
          `[NASA GLOBE] Material count: 1 | ` +
          `map: ${earthMat.map ? "OK" : "MISSING"} | ` +
          `size: ${(textures.dayMap.image as HTMLImageElement | undefined)?.width ?? 0}×${(textures.dayMap.image as HTMLImageElement | undefined)?.height ?? 0}`
        );

        const earthMesh = new THREE.Mesh(earthGeo, earthMat);
        globePivot.add(earthMesh);

        // ── STEP 6: Show the globe only after everything is ready ──────────────
        if (!isDisposed) {
          setLoadState("ready");
          console.log("[NASA GLOBE] Rotation initialized");
        }

        // ── STEP 7: Delta-time animation loop ─────────────────────────────────
        let lastTime = performance.now();
        const EARTH_SPEED_DEG_S = 25; // 25°/second
        const EARTH_SPEED_RAD_MS = (EARTH_SPEED_DEG_S * Math.PI) / (180 * 1000);

        const animateLoop = (time: number) => {
          if (isDisposed) return;
          const deltaMs = Math.min(time - lastTime, 50); // cap to 50ms to avoid jumps
          lastTime = time;

          // Auto-rotation: ONLY paused by active drag, NEVER by hover
          if (!isDraggingRef.current && !isUserInteractingRef.current && globePivot) {
            globePivot.rotation.y += EARTH_SPEED_RAD_MS * deltaMs;
          }

          if (renderer && scene && camera) {
            renderer.render(scene, camera);
          }
          animId = requestAnimationFrame(animateLoop);
        };

        animId = requestAnimationFrame(animateLoop);

        // ── STEP 8: Responsive resize ──────────────────────────────────────────
        const handleResize = () => {
          if (!renderer || !camera || isDisposed) return;
          renderer.setSize(size, size, false);
          camera.aspect = 1;
          camera.updateProjectionMatrix();
        };
        window.addEventListener("resize", handleResize);

        // Return cleanup
        return () => {
          window.removeEventListener("resize", handleResize);
        };
      } catch (err) {
        console.error("[NASA GLOBE ERROR]", err);
        if (!isDisposed) setLoadState("error");
      }
    })();

    // Cleanup on unmount
    return () => {
      isDisposed = true;
      globePivotRef.current = null;
      cameraRef.current = null;
      if (animId) cancelAnimationFrame(animId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);

      if (scene) {
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) {
            // Dispose only geometry — textures are globally cached and must survive
            if (mesh.geometry) mesh.geometry.dispose();
            // Dispose material struct but NOT the textures inside it
            if (mesh.material) {
              const mats = Array.isArray(mesh.material)
                ? mesh.material
                : [mesh.material];
              mats.forEach((m) => {
                // Nullify texture refs before dispose so Three.js doesn't dispose them
                const std = m as THREE.MeshStandardMaterial;
                std.map = null;
                std.bumpMap = null;
                std.roughnessMap = null;
                std.emissiveMap = null;
                m.dispose();
              });
            }
          }
        });
      }

      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size]);

  /* ─────────────── Pointer drag handlers ────────────────────────────────── */
  // Note: These intentionally do NOT touch isUserInteractingRef on plain hover.
  // Only mousedown/touchstart activates the interaction lock.

  const startDrag = (x: number, y: number) => {
    isDraggingRef.current = true;
    isUserInteractingRef.current = true;
    lastPointerRef.current = { x, y };
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  };

  const moveDrag = (x: number, y: number) => {
    if (!isDraggingRef.current || !globePivotRef.current) return;
    const dx = x - lastPointerRef.current.x;
    const dy = y - lastPointerRef.current.y;
    lastPointerRef.current = { x, y };
    globePivotRef.current.rotation.y += dx * 0.008;
    globePivotRef.current.rotation.x = Math.max(
      -Math.PI / 4,
      Math.min(Math.PI / 4, globePivotRef.current.rotation.x + dy * 0.005)
    );
  };

  const endDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    // Resume auto-rotation 2.5s after last drag event
    resumeTimerRef.current = setTimeout(() => {
      isUserInteractingRef.current = false;
    }, 2500);
  };



  /* ─────────────── Render ────────────────────────────────────────────────── */
  return (
    <div
      className={`relative flex flex-col items-center justify-between rounded-3xl p-4 sm:p-5 border border-black/25 bg-gradient-to-br from-[#FFF0D9] via-[#F5D2A0] to-[#E2B887] shadow-[inset_0_1px_2px_rgba(255,255,255,0.7),0_8px_25px_rgba(133,67,30,0.18)] transition-all duration-300 group select-none text-black ${className}`}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      aria-label="RAKSHAK-X Global Monitor NASA 3D Earth Globe"
    >
      {/* ── 1. Header: GLOBAL MONITOR (0 INCIDENTS removed per requirement) ──── */}
      <div className="relative z-10 flex items-center w-full mb-1">
        <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/10 border border-black/20 text-[10px] sm:text-[10.5px] font-black uppercase tracking-widest text-black shadow-2xs">
          <Globe
            className="h-3.5 w-3.5 text-black shrink-0"
            style={{ animation: "spin 14s linear infinite" }}
          />
          <span>GLOBAL MONITOR</span>
        </div>
      </div>

      {/* ── 2. Globe canvas area ─────────────────────────────────────────────── */}
      <div
        className="relative z-10 flex items-center justify-center my-1 touch-none overflow-hidden rounded-full shadow-[0_12px_35px_rgba(0,0,0,0.25)] bg-[#0c1f3d]"
        style={{ width: size, height: size, cursor: isDraggingRef.current ? "grabbing" : "grab" }}
        onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
        onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onTouchStart={(e) => e.touches.length > 0 && startDrag(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchMove={(e) => e.touches.length > 0 && moveDrag(e.touches[0].clientX, e.touches[0].clientY)}
        onTouchEnd={endDrag}
        onTouchCancel={endDrag}
      >
        {/* ── Loading state: shown while textures decode ── */}
        {loadState === "loading" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#E8C89A]/80 z-20">
            <div className="h-6 w-6 rounded-full border-2 border-[#E8C89A]/40 border-t-[#E8C89A] animate-spin" />
            <span className="text-[8px] font-mono uppercase tracking-widest">NASA MODEL LOADING…</span>
          </div>
        )}

        {/* ── Error state: shown on texture/WebGL failure ── */}
        {loadState === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-red-400/80 z-20 px-4 text-center">
            <Globe className="h-6 w-6 opacity-60" />
            <span className="text-[8px] font-mono uppercase tracking-widest">NASA MODEL UNAVAILABLE</span>
          </div>
        )}

        {/* ── WebGL canvas — transparent bg so card gradient shows through ── */}
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          style={{
            width: size,
            height: size,
            display: "block",
            borderRadius: "50%",
            opacity: loadState === "ready" ? 1 : 0,
            transition: "opacity 0.5s ease",
          }}
        />
      </div>

      {/* ── 3. Footer: Live Ocean Sea Lanes & Telemetry (360° ORBIT removed) ─── */}
      <div className="relative z-10 mt-1.5 flex items-center gap-1.5 w-full px-2.5 sm:px-3 py-1.5 rounded-xl bg-black/10 border border-black/15 shadow-inner text-[9px] sm:text-[9.5px] text-black">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-800 animate-pulse shrink-0" />
        <span className="truncate leading-tight text-[9px] sm:text-[9.5px] font-black text-black">Live Ocean Sea Lanes &amp; Telemetry</span>
      </div>
    </div>
  );
}
