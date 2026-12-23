import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { LAND } from "@/components/site/globeLand";
import { WORDMARK_GLYPHS, WORDMARK_WIDTH, type GlyphCmd } from "@/components/site/wordmarkPaths";
import { acquireWebglSlot, releaseWebglSlot } from "@/lib/webgl-slots";

type GlobeModule = typeof import("three");
type MeshType = import("three").Mesh;
type GroupType = import("three").Group;
type Material = import("three").Material;

/**
 * Compact 3D globe in the Hero right column:
 * - Zero fixed overlay — renders inside its host div at normal document flow.
 * - "Méntämark" orbits the tilted equator as extruded glass glyphs,
 *   repeated three times around the ring (user-selected style).
 * - 23.5° axial tilt is fixed; scrolling only speeds up the spin.
 */

type Props = {
  className?: string;
  /** "ready" after the first rendered frame, "failed" whenever no live globe is on screen. */
  onStateChange?: (state: "ready" | "failed") => void;
};

type SceneCallbacks = {
  onFirstFrame: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
};

// ── Globe radius and orbit ─────────────────────────

const GLOBE_RADIUS = 1;
const ORBIT_OFFSET = 0.14; // distance from globe surface
/** Number of wordmark segments in the carousel ring */
const N_ARCS = 3;
/** Share of each arc occupied by the word. */
const WORD_ARC_FILL = 0.78;

// ── High-res textures ──────────────────────────────

const TEXTURE_W = 2048;
const TEXTURE_H = 1024;

// ── Colour tokens (brand / globe palette) ─────────

const OCEAN_BASE = "#4B4F56";
const OCEAN_BAND = "#7B8088";
const LAND_SILVER = "#D4D9E0";
const GRID_COLOR = "#3A3E45";
/** Desktop breakpoint; true refraction is only enabled from here up. */
const desktopQuery = "(min-width: 1024px)";

// ── Procedural globe textures ────────────────────────

function drawGlobeCanvases(isDesktop: boolean): [HTMLCanvasElement, HTMLCanvasElement] {
  const W = isDesktop ? TEXTURE_W : 1024;
  const H = isDesktop ? TEXTURE_H : 512;

  const color = document.createElement("canvas");
  color.width = W;
  color.height = H;
  const ctx = color.getContext("2d")!;

  // Gunmetal ocean gradient, brighter at equator
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, OCEAN_BASE);
  grad.addColorStop(0.5, OCEAN_BAND);
  grad.addColorStop(1, OCEAN_BASE);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Brushed-metal grain
  ctx.save();
  ctx.globalAlpha = 0.06;
  for (let y = 0; y < H; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "#ffffff" : "#000000";
    ctx.fillRect(0, y, W, 1);
  }
  ctx.restore();

  // Continent outlines from embedded data
  for (const ring of LAND) {
    const n = ring.length / 2;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const lon = ring[i] ?? 0;
      const lat = ring[n + i] ?? 0;
      const px = ((lon / 10 + 180) / 360) * W;
      const py = ((90 - lat / 10) / 180) * H;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = LAND_SILVER;
    ctx.fill();
  }

  // Crisp 15° graticule
  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * W;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * H;
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
  }
  ctx.stroke();

  // Relief/bump map (same projection)
  const relief = document.createElement("canvas");
  relief.width = W;
  relief.height = H;
  const rctx = relief.getContext("2d")!;
  rctx.fillStyle = "#000000";
  rctx.fillRect(0, 0, W, H);
  for (const ring of LAND) {
    const n = ring.length / 2;
    rctx.beginPath();
    for (let i = 0; i < n; i++) {
      const lon = ring[i] ?? 0;
      const lat = ring[n + i] ?? 0;
      const px = ((lon / 10 + 180) / 360) * W;
      const py = ((90 - lat / 10) / 180) * H;
      if (i === 0) rctx.moveTo(px, py);
      else rctx.lineTo(px, py);
    }
    rctx.closePath();
    rctx.fillStyle = "#ffffff";
    rctx.fill();
  }
  rctx.filter = "blur(1.5px)";
  rctx.drawImage(relief, 0, 0);
  rctx.filter = "none";
  for (const ring of LAND) {
    const n = ring.length / 2;
    rctx.beginPath();
    for (let i = 0; i < n; i++) {
      const lon = ring[i] ?? 0;
      const lat = ring[n + i] ?? 0;
      const px = ((lon / 10 + 180) / 360) * W;
      const py = ((90 - lat / 10) / 180) * H;
      if (i === 0) rctx.moveTo(px, py);
      else rctx.lineTo(px, py);
    }
    rctx.closePath();
    rctx.fillStyle = "#ffffff";
    rctx.fill();
  }

  return [color, relief];
}

/** Build a THREE.ShapePath from the glyph outline commands. */
function glyphToShapes(THREE: GlobeModule, cmds: GlyphCmd[], offsetX: number) {
  const path = new THREE.ShapePath();
  for (const c of cmds) {
    if (c[0] === "M") path.moveTo(c[1]! + offsetX, c[2]!);
    else if (c[0] === "L") path.lineTo(c[1]! + offsetX, c[2]!);
    else if (c[0] === "Q") path.quadraticCurveTo(c[1]! + offsetX, c[2]!, c[3]! + offsetX, c[4]!);
    else if (c[0] === "C")
      path.bezierCurveTo(c[1]! + offsetX, c[2]!, c[3]! + offsetX, c[4]!, c[5]! + offsetX, c[6]!);
    // "Z": toShapes() closes each contour itself.
  }
  return path.toShapes();
}

/** One extruded glyph, centred on its cap height and depth (unit scale). */
function buildGlyphGeometry(THREE: GlobeModule, cmds: GlyphCmd[], offsetX: number, depth: number) {
  const shapes = glyphToShapes(THREE, cmds, offsetX) as import("three").Shape[];
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.18,
    bevelSize: depth * 0.14,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.translate(0, -0.5, -depth / 2);
  return geo;
}

/**
 * All wordmark repeats as ONE merged geometry. A single draw call keeps the
 * physically-based glass shader cheap; 27 separate meshes dropped the frame
 * rate by more than half.
 */
function buildWordmarkGeometry(
  THREE: GlobeModule,
  mergeGeometries: (g: import("three").BufferGeometry[]) => import("three").BufferGeometry,
  capHeight: number,
  depth: number,
  radius: number,
  arcSpan: number,
) {
  // Build each distinct glyph once, at cap height 1.
  const unit = new Map<string, import("three").BufferGeometry>();
  for (const g of WORDMARK_GLYPHS) {
    if (!unit.has(g.ch)) {
      const geo = buildGlyphGeometry(THREE, g.cmds, -g.adv / 2, depth / capHeight);
      unit.set(g.ch, geo);
    }
  }
  const placed: import("three").BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3(capHeight, capHeight, capHeight);
  for (let r = 0; r < N_ARCS; r++) {
    const base = r * arcSpan;
    for (const g of WORDMARK_GLYPHS) {
      const centre = (g.x + g.adv / 2) / WORDMARK_WIDTH; // 0..1 across the word
      const angle = base + (centre - 0.5) * arcSpan * WORD_ARC_FILL;
      // Local +Z is the outward normal, local X runs along the ring tangent.
      pos.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      m.compose(pos, q, scl);
      const geo = unit.get(g.ch)!.clone();
      geo.applyMatrix4(m);
      placed.push(geo);
    }
  }
  const merged = mergeGeometries(placed);
  unit.forEach((g) => g.dispose());
  placed.forEach((g) => g.dispose());
  return merged;
}

// ── Scene factory ────────────────────────────────────

function mountScene(
  host: HTMLDivElement,
  callbacks: SceneCallbacks,
): Promise<{
  renderer: import("three").WebGLRenderer;
  globeSpinGroup: GroupType;
  logoOrbitGroup: GroupType;
  setScrollProgress: (p: number) => void;
  dispose: () => void;
}> {
  return (async () => {
    const THREE: GlobeModule = await import("three");
    const RoomEnvModule = await import("three/examples/jsm/environments/RoomEnvironment.js");

    // ── Canvas + renderer inside the host div only ───────
    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "pan-y";
    host.appendChild(canvas);
    const handleLost = (event: Event) => {
      event.preventDefault(); // allow the browser to restore the context
      callbacks.onContextLost();
    };
    const handleRestored = () => {
      canvas.removeEventListener("webglcontextlost", handleLost);
      callbacks.onContextRestored();
    };
    canvas.addEventListener("webglcontextlost", handleLost);
    canvas.addEventListener("webglcontextrestored", handleRestored, { once: true });

    const isDesktop = window.matchMedia(desktopQuery).matches;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      canvas,
      powerPreference: isDesktop ? "high-performance" : "low-power",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isDesktop ? 1.5 : 1.25));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    // ── Scene + camera ─────────────────────────────────
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 4.1); // margin so the 1.14 ring fits the frame

    // Studio lighting
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envMap = pmrem.fromScene(new RoomEnvModule.RoomEnvironment(), 0.04).texture;
    scene.environment = envMap;
    const key = new THREE.DirectionalLight(0xffffff, 2.0);
    key.position.set(4, 5, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xdde6f0, 1.0);
    rim.position.set(-4, -2, -4);
    scene.add(rim);

    // ── Axial tilt: fixed 23.5° ───────────────────────
    const axialTiltGroup = new THREE.Group();
    axialTiltGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
    axialTiltGroup.rotation.x = 0;
    const globeSpinGroup = new THREE.Group();
    axialTiltGroup.add(globeSpinGroup);

    // ── Orbital band group — inside axial tilt ────────
    const logoOrbitGroup = new THREE.Group();
    logoOrbitGroup.rotation.x = THREE.MathUtils.degToRad(8); // +8° inclination
    scene.add(axialTiltGroup);
    axialTiltGroup.add(logoOrbitGroup);

    // ── Globe mesh (high-res textures) ───────────────
    const [colorCnv, reliefCnv] = drawGlobeCanvases(isDesktop);
    const colorTex = new THREE.CanvasTexture(colorCnv);
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.wrapS = THREE.RepeatWrapping;
    colorTex.wrapT = THREE.ClampToEdgeWrapping;
    colorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const reliefTex = new THREE.CanvasTexture(reliefCnv);
    reliefTex.wrapS = THREE.RepeatWrapping;
    reliefTex.wrapT = THREE.ClampToEdgeWrapping;

    const globeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(GLOBE_RADIUS, isDesktop ? 96 : 48, isDesktop ? 64 : 32),
      new THREE.MeshStandardMaterial({
        map: colorTex,
        bumpMap: reliefTex,
        bumpScale: 0.04,
        metalness: 0.9,
        roughness: 0.25,
      }),
    );
    globeSpinGroup.add(globeMesh);

    // ── Wordmark: real extruded glass glyphs on the orbit ──
    // The page background shows through the canvas, so give the transmission
    // pass the hero colour to refract where there is no globe behind.
    renderer.setClearColor(0x2e3192, 0);

    const orbitRadius = GLOBE_RADIUS + ORBIT_OFFSET;
    const arcSpan = (Math.PI * 2) / N_ARCS; // 120° per repeat
    // Word width is a fixed share of each arc; cap height follows from it.
    const wordUnits = orbitRadius * arcSpan * WORD_ARC_FILL;
    const capHeight = wordUnits / WORDMARK_WIDTH;
    const glyphDepth = capHeight * 0.42;

    // Glass: true refraction (transmission) re-renders the scene every frame,
    // so it is reserved for desktop GPUs. Mobile widths and software
    // renderers (SwiftShader etc.) get clearcoat + alpha blending instead,
    // which reads as glossy glass at roughly half the cost.
    const gl = renderer.getContext();
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    const softwareGl = /swiftshader|software|llvmpipe/i.test(gpu);
    const desktop = window.matchMedia(desktopQuery).matches;
    const useTransmission = desktop && !softwareGl;

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f8ff,
      metalness: 0,
      roughness: useTransmission ? 0.06 : 0.05,
      ...(useTransmission ? { transmission: 0.92, thickness: capHeight * 0.9, ior: 1.5 } : {}),
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.2,
      transparent: true,
      opacity: useTransmission ? 1 : 0.86,
      side: THREE.FrontSide,
    });

    // A soft area light above the ring gives the specular streak on the glass.
    const topLight = new THREE.DirectionalLight(0xffffff, 1.4);
    topLight.position.set(0, 6, 2);
    scene.add(topLight);

    const { mergeGeometries } = await import("three/examples/jsm/utils/BufferGeometryUtils.js");
    const wordGeo = buildWordmarkGeometry(
      THREE,
      mergeGeometries,
      capHeight,
      glyphDepth,
      orbitRadius,
      arcSpan,
    );
    const wordMesh = new THREE.Mesh(wordGeo, glassMat);
    const wordGroup = new THREE.Group();
    wordGroup.add(wordMesh);
    logoOrbitGroup.add(wordGroup);
    // Dev aid for value-based checks (glyph count, render cost per frame).
    const stats = { glyphs: 0, verts: 0, frameMs: 0 };
    let frameMs = 0;
    stats.glyphs = WORDMARK_GLYPHS.length * N_ARCS;
    stats.verts = wordGeo.getAttribute("position")?.count ?? 0;
    (window as unknown as { __globeStats: unknown }).__globeStats = stats;

    // ── Scroll velocity → spin boost ─────────────────
    // Fed with |px/s| from motion.ts; decays back to the idle spin.
    let targetBoost = 0;
    let boost = 0;

    const setScrollProgress = (velocity: number) => {
      targetBoost = Math.min(Math.abs(velocity) / 400, 9);
    };

    // ── Responsive sizing via ResizeObserver ─────────
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize(); // call again to update aspect ratio
    });
    ro.observe(host);

    // ── Animation loop ───────────────────────────────
    // Upright spin only: rotation.x / rotation.z are never animated on scroll.
    // Pause rendering when scrolled out of view (especially on mobile where
    // the globe is inline in the Hero and not sticky).
    let lastTime = performance.now();
    let animId = 0;
    let isVisible = true;
    let disposed = false;
    let hasDrawn = false;

    const tick = (now: number) => {
      animId = 0;
      if (disposed || !isVisible) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      boost += (targetBoost - boost) * Math.min(dt * 6, 1);
      targetBoost *= Math.exp(-dt * 2.5);
      const speed = 1 + boost;
      globeSpinGroup.rotation.y += 0.38 * speed * dt;
      logoOrbitGroup.rotation.y += 0.46 * speed * dt;

      const renderStart = performance.now();
      renderer.render(scene, camera);
      if (!hasDrawn && !renderer.getContext().isContextLost()) {
        hasDrawn = true;
        callbacks.onFirstFrame();
      }
      // Exponential moving average of the render call cost, for value checks.
      const cost = performance.now() - renderStart;
      frameMs += (cost - frameMs) * 0.1;
      stats.frameMs = Math.round(frameMs * 100) / 100;
      animId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!animId && isVisible && !disposed) {
        lastTime = performance.now();
        animId = requestAnimationFrame(tick);
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          const next = entries.some((entry) => entry.isIntersecting);
          if (next === isVisible) return;
          isVisible = next;
          if (isVisible) {
            startLoop();
          } else if (animId) {
            cancelAnimationFrame(animId);
            animId = 0;
          }
        },
        { threshold: 0.01 },
      );
      io.observe(host);
    }

    startLoop();

    // ── Cleanup ──────────────────────────────────────
    const dispose = () => {
      disposed = true;
      if (animId) cancelAnimationFrame(animId);
      io?.disconnect();
      ro.disconnect();
      scene.traverse((o) => {
        const mesh = o as MeshType;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m: Material) => m.dispose());
        else if (mat) mat.dispose();
      });
      colorTex.dispose();
      reliefTex.dispose();
      envMap.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (canvas.parentNode === host) host.removeChild(canvas);
    };

    return { renderer, globeSpinGroup, logoOrbitGroup, setScrollProgress, dispose };
  })();
}

// ── React component ────────────────────────────────────

export function MentamarkGlobe({ className, onStateChange }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<null | { dispose: () => void; setScrollProgress: (p: number) => void }>(
    null,
  );
  const notify = useRef(onStateChange);
  useEffect(() => {
    notify.current = onStateChange;
  }, [onStateChange]);

  useEffect(() => {
    const el = host.current;
    if (!el || !el.isConnected) return;

    let disposed = false;
    let cleanup = () => {};
    let generation = 0;
    let hasRebuilt = false;

    const teardown = () => {
      generation += 1;
      sceneRef.current?.dispose();
      sceneRef.current = null;
      for (const old of Array.from(el.querySelectorAll("canvas"))) old.remove();
      releaseWebglSlot("mentamark-globe");
      if (!disposed) notify.current?.("failed");
    };

    const tryMount = () => {
      if (disposed) return;
      if (!acquireWebglSlot("mentamark-globe", 100, teardown)) {
        notify.current?.("failed");
        return;
      }
      // Remove any canvas left behind by a fast unmount/remount cycle.
      for (const old of Array.from(el.querySelectorAll("canvas"))) old.remove();
      const mine = ++generation;
      mountScene(el, {
        onFirstFrame: () => {
          if (!disposed && mine === generation) notify.current?.("ready");
        },
        onContextLost: () => {
          if (!disposed && mine === generation) teardown();
        },
        onContextRestored: () => {
          if (disposed || hasRebuilt) return;
          hasRebuilt = true;
          tryMount();
        },
      })
        .then((s) => {
          if (disposed || mine !== generation) {
            s.dispose();
            return;
          }
          sceneRef.current = s;
          // Late mount shifts layout; refresh so scroll triggers measure correctly.
          void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => ScrollTrigger.refresh());
        })
        .catch(() => {
          // No WebGL, or a three.js chunk failed: the still image takes over.
          if (mine === generation) teardown();
        });
    };

    if (el.clientWidth > 0 && el.clientHeight > 0) {
      tryMount();
    } else {
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
            ro.disconnect();
            tryMount();
            break;
          }
        }
      });
      ro.observe(el);
      cleanup = () => ro.disconnect();
    }

    return () => {
      disposed = true;
      cleanup();
      teardown();
    };
  }, []);

  // Scroll velocity from motion.ts speeds up the spin
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as number;
      sceneRef.current?.setScrollProgress(detail);
    };
    window.addEventListener("globe-scroll-velocity", handler);
    return () => window.removeEventListener("globe-scroll-velocity", handler);
  }, []);

  return <div ref={host} className={cn("h-full w-full overflow-visible", className)} aria-hidden />;
}
