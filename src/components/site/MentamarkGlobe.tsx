import { useEffect, useRef } from "react";
import { LAND } from "@/components/site/globeLand";
import { WORDMARK_MARKS } from "@/components/site/wordmarkMarks";
import { WORDMARK_GLYPHS, WORDMARK_WIDTH, type GlyphCmd } from "@/components/site/wordmarkPaths";
import {
  BACKDROP_FRAGMENT,
  BACKDROP_VERTEX,
  BAND_FRAGMENT,
  GLOBE_FRAGMENT,
  GLOBE_VERTEX,
} from "@/components/site/globe-shaders";
import { bandLine, bandOpacity, bandStrip, globePose, type Globe } from "@/lib/globe-path";
import { acquireWebglSlot, releaseWebglSlot } from "@/lib/webgl-slots";

type GlobeModule = typeof import("three");
type MeshType = import("three").Mesh;
type Material = import("three").Material;

/**
 * The home page's backdrop: a drifting indigo background, the globe and the
 * "Mentamark" band, drawn by one renderer on one screen-sized canvas that the
 * hero and the authorities scroll over. Units are CSS pixels, y up.
 */

type Props = {
  /** "ready" after the first rendered frame, "failed" whenever no live globe is on screen. */
  onStateChange?: (state: "ready" | "failed") => void;
};

type SceneCallbacks = {
  onFirstFrame: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
};

/** Band radius, in globe radii. */
const ORBIT = 1.12;
/** Times the name repeats around the band. */
const N_ARCS = 3;
/** Share of each arc the name takes up. */
const WORD_ARC_FILL = 0.5;
/** Band tilt towards the reader, in radians. */
const BAND_TILT = 0.17;
/** Letters nearer the reader than this, in globe radii, can be seen. */
const BAND_NEAR = 0.3;
const AXIAL_TILT = 0.16;
/** Turns the Gulf to the front. */
const GULF = -2.35;
/** Turn per authority, in radians. */
const STEP_TURN = 0.12;
/** Canvas pixels per frame we are willing to shade. */
const PIXEL_BUDGET = 2_500_000;

// ── Texture size ──────────────────────────────

const TEXTURE_W = 4096;
const TEXTURE_H = 2048;

// ── Colour tokens (brand / globe palette) ─────────

const OCEAN_BASE = "#4B4F56";
const OCEAN_BAND = "#7B8088";
const LAND_SILVER = "#D4D9E0";
const GRID_COLOR = "#62666E";
/** Larger textures and a rounder sphere from here up. */
const desktopQuery = "(min-width: 1024px)";

// ── Procedural globe textures ────────────────────────

function drawGlobeCanvas(isDesktop: boolean): HTMLCanvasElement {
  const W = isDesktop ? TEXTURE_W : 2048;
  const H = isDesktop ? TEXTURE_H : 1024;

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
    // Closes the hairline cracks between neighbouring outlines.
    ctx.strokeStyle = LAND_SILVER;
    ctx.lineWidth = W / 1024;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Crisp 15° graticule
  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = W / 4096;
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

  return color;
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
function buildGlyphGeometry(
  THREE: GlobeModule,
  cmds: GlyphCmd[],
  offsetX: number,
  depth: number,
  bevel: number,
) {
  const shapes = glyphToShapes(THREE, cmds, offsetX) as import("three").Shape[];
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.18,
    bevelSize: depth * bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.translate(0, -0.5, -depth / 2);
  return geo;
}

/**
 * All wordmark repeats as ONE merged geometry. A single draw call keeps the
 * physically-based glass shader cheap; 27 separate meshes dropped the frame
 * rate by more than half. Letters and marks are coloured per vertex for the
 * same reason.
 */
function buildWordmarkGeometry(
  THREE: GlobeModule,
  mergeGeometries: (g: import("three").BufferGeometry[]) => import("three").BufferGeometry,
  capHeight: number,
  depth: number,
  radius: number,
  arcSpan: number,
  letterColor: import("three").Color,
  markColor: import("three").Color,
) {
  const parts = [
    ...WORDMARK_GLYPHS.map((shape) => ({ shape, color: letterColor, bevel: 0.14 })),
    ...WORDMARK_MARKS.map((shape) => ({ shape, color: markColor, bevel: 0.04 })),
  ];
  // Build each part once, at cap height 1.
  const unit = parts.map(({ shape, color, bevel }) => {
    const geo = buildGlyphGeometry(THREE, shape.cmds, -shape.adv / 2, depth / capHeight, bevel);
    const count = geo.getAttribute("position").count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  });
  const placed: import("three").BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3(capHeight, capHeight, capHeight);
  for (let r = 0; r < N_ARCS; r++) {
    const base = r * arcSpan;
    parts.forEach(({ shape }, part) => {
      const centre = (shape.x + shape.adv / 2) / WORDMARK_WIDTH; // 0..1 across the word
      const angle = base + (centre - 0.5) * arcSpan * WORD_ARC_FILL;
      // Local +Z is the outward normal, local X runs along the ring tangent.
      pos.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      m.compose(pos, q, scl);
      const geo = unit[part]!.clone();
      geo.applyMatrix4(m);
      placed.push(geo);
    });
  }
  const merged = mergeGeometries(placed);
  unit.forEach((g) => g.dispose());
  placed.forEach((g) => g.dispose());
  return merged;
}

// ── Scene factory ────────────────────────────────────

/** A CSS colour token as raw sRGB, for shaders that skip colour management. */
function token(THREE: GlobeModule, name: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const { r, g, b } = new THREE.Color(value).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
  return new THREE.Vector3(r, g, b);
}

/** Drawing a whole screen on the processor would freeze the page. */
function isSoftwareRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  return /swiftshader|software|llvmpipe|basic render/i.test(gpu);
}

async function mountScene(host: HTMLDivElement, callbacks: SceneCallbacks) {
  const [THREE, { RoomEnvironment }, { mergeGeometries }] = await Promise.all([
    import("three"),
    import("three/examples/jsm/environments/RoomEnvironment.js"),
    import("three/examples/jsm/utils/BufferGeometryUtils.js"),
  ]);
  const stage = host.closest<HTMLElement>("[data-globe-view]") ?? host;
  const track = host.closest<HTMLElement>("[data-globe-track]");
  const hero = track?.querySelector<HTMLElement>('[data-home-section="hero"]');
  const steps = track?.querySelector<HTMLElement>(".scene-root");
  const still = stage.querySelector<HTMLElement>("[data-globe-still]");
  const isDesktop = window.matchMedia(desktopQuery).matches;

  // ── Renderer ───────────────────────────────────────
  const canvas = document.createElement("canvas");
  canvas.className = "block h-full w-full";
  const renderer = new THREE.WebGLRenderer({
    // Smoothing the whole screen halves the frame rate on office laptops: the globe
    // smooths its own outline, and the band is smoothed in its own strip.
    antialias: false,
    canvas,
    powerPreference: isDesktop ? "high-performance" : "low-power",
  });
  if (isSoftwareRenderer(renderer.getContext())) {
    renderer.dispose();
    throw new Error("No graphics hardware for the live globe");
  }
  host.appendChild(canvas);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault(); // allow the browser to restore the context
    callbacks.onContextLost();
  });
  canvas.addEventListener("webglcontextrestored", callbacks.onContextRestored, { once: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -6000, 6000);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 0.28);
  key.position.set(3, 7, 2);

  // ── Background ─────────────────────────────────────
  const palette = {
    uDeep: { value: token(THREE, "--brand-deep") },
    uBrand: { value: token(THREE, "--brand") },
    uAmber: { value: token(THREE, "--signal") },
  };
  const uniforms = {
    uSize: { value: new THREE.Vector2(1, 1) },
    uGlobe: { value: new THREE.Vector3(0, 0, 1) },
    uTime: { value: 0 },
    ...palette,
  };
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader: BACKDROP_VERTEX,
      fragmentShader: BACKDROP_FRAGMENT,
      uniforms,
      depthTest: false,
      depthWrite: false,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -1;
  scene.add(backdrop);

  // ── Globe: dark indigo, so white text reads over it ──
  const world = new THREE.Group();
  const axis = new THREE.Group();
  axis.rotation.z = AXIAL_TILT;
  world.add(axis);
  scene.add(world);
  // The band is drawn on its own, then laid over the finished globe. Only its near
  // side shows, so it never needs to pass behind.
  const bandScene = new THREE.Scene();
  bandScene.add(key);
  const bandWorld = new THREE.Group();
  const bandAxisTilt = new THREE.Group();
  bandAxisTilt.rotation.z = AXIAL_TILT;
  bandWorld.add(bandAxisTilt);
  bandScene.add(bandWorld);

  const map = new THREE.CanvasTexture(drawGlobeCanvas(isDesktop));
  map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(1, isDesktop ? 160 : 96, isDesktop ? 96 : 64),
    new THREE.ShaderMaterial({
      vertexShader: GLOBE_VERTEX,
      fragmentShader: GLOBE_FRAGMENT,
      uniforms: { ...palette, uMap: { value: map } },
      transparent: true,
    }),
  );
  axis.add(globe);

  // ── Name band ──────────────────────────────────────
  const arc = (Math.PI * 2) / N_ARCS;
  const capHeight = (ORBIT * arc * WORD_ARC_FILL) / WORDMARK_WIDTH;
  const bandFade = { value: 1 };
  const bandMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.25,
    envMap,
    envMapIntensity: 1,
    transparent: true,
  });
  // Letters fade as they turn away, so the far side never piles up at the edges.
  bandMaterial.onBeforeCompile = (shader) => {
    shader.uniforms["uFade"] = bandFade;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vNear;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvNear = (modelMatrix * vec4(position, 1.0)).z / length(modelMatrix[0].xyz);",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vNear;\nuniform float uFade;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\ndiffuseColor.a *= uFade * smoothstep(${BAND_NEAR}, 0.62, vNear);\nif (diffuseColor.a < 0.01) discard;`,
      );
  };
  const band = new THREE.Mesh(
    buildWordmarkGeometry(
      THREE,
      mergeGeometries,
      capHeight,
      capHeight * 0.42,
      ORBIT,
      arc,
      new THREE.Color(0xf4f8ff),
      // Colour-managed (unlike `token`, which feeds raw shaders). The deeper amber,
      // because the studio lighting on the band lifts it back to the logo's amber.
      new THREE.Color(
        getComputedStyle(document.documentElement).getPropertyValue("--signal-deep").trim(),
      ),
    ),
    bandMaterial,
  );
  // How high and how far out the letters stand, which fixes the strip they need.
  const letters = { bottom: Infinity, top: -Infinity, inner: Infinity, outer: 0 };
  const points = band.geometry.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const radius = Math.hypot(points.getX(i), points.getZ(i));
    letters.bottom = Math.min(letters.bottom, points.getY(i));
    letters.top = Math.max(letters.top, points.getY(i));
    letters.inner = Math.min(letters.inner, radius);
    letters.outer = Math.max(letters.outer, radius);
  }
  const ring = { orbit: ORBIT, bandTilt: BAND_TILT, axialTilt: AXIAL_TILT, near: BAND_NEAR };
  let span = { lo: 0, hi: 0 };
  const bandAxis = new THREE.Group();
  bandAxis.rotation.x = BAND_TILT;
  bandAxis.add(band);
  bandAxisTilt.add(bandAxis);
  const strip = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
  const overlay = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      vertexShader: BACKDROP_VERTEX,
      fragmentShader: BAND_FRAGMENT,
      uniforms: { uBand: { value: strip.texture } },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    }),
  );
  overlay.frustumCulled = false;
  const overlayScene = new THREE.Scene();
  overlayScene.add(overlay);

  // ── Size: the still image marks where the hero wants the globe ──
  const view = { width: 1, height: 1 };
  let horizon: Globe = { x: 0, y: 0, r: 1 };
  const resize = () => {
    view.width = host.clientWidth || 1;
    view.height = host.clientHeight || 1;
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(PIXEL_BUDGET / (view.width * view.height)),
      ),
    );
    renderer.setSize(view.width, view.height, false);
    camera.right = view.width;
    camera.top = view.height;
    camera.updateProjectionMatrix();
    uniforms.uSize.value.set(view.width, view.height);
    // The picture is three globe radii wide, to leave room for the glow.
    const size = still?.offsetWidth || view.width;
    horizon = {
      x: (still?.offsetLeft ?? 0) + size / 2,
      y: (still?.offsetTop ?? 0) + size / 2,
      r: size / 3,
    };
    const ratio = renderer.getPixelRatio();
    const last = hero?.lastElementChild as HTMLElement | null | undefined;
    const line = bandLine(view.height, last ? last.offsetTop + last.offsetHeight : 0, horizon.r);
    bandAxis.position.y = (horizon.y - line) / horizon.r + Math.sin(BAND_TILT) * ORBIT;
    span = bandStrip(bandAxis.position.y, ring, letters);
    strip.setSize(view.width * ratio, (span.hi - span.lo) * horizon.r * ratio);
  };

  // ── Animation loop, paused while off screen ────────
  const stats = { glyphs: WORDMARK_GLYPHS.length * N_ARCS, frameMs: 0 };
  (window as unknown as { __globeStats: unknown }).__globeStats = stats;
  let time = 0;
  let lastTime = performance.now();
  let animId = 0;
  let isVisible = true;
  let disposed = false;
  let hasDrawn = false;

  const drawBand = (pose: Globe) => {
    bandWorld.position.copy(world.position);
    bandWorld.scale.copy(world.scale);
    band.rotation.y = time * 0.14;
    // The strip of screen, y up, that the letters can reach.
    const middle =
      view.height - pose.y + bandAxis.position.y * pose.r - Math.sin(BAND_TILT) * ORBIT * pose.r;
    const floor = middle + span.lo * pose.r;
    const height = (span.hi - span.lo) * pose.r;
    camera.bottom = floor;
    camera.top = floor + height;
    camera.updateProjectionMatrix();
    renderer.setRenderTarget(strip);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(bandScene, camera);
    renderer.setRenderTarget(null);
    camera.bottom = 0;
    camera.top = view.height;
    camera.updateProjectionMatrix();
    renderer.setViewport(0, floor, view.width, height);
    renderer.autoClear = false;
    renderer.render(overlayScene, camera);
    renderer.autoClear = true;
    renderer.setViewport(0, 0, view.width, view.height);
  };

  const draw = () => {
    const rise = track && hero ? -track.getBoundingClientRect().top / hero.offsetHeight : 0;
    const step = Number(steps?.style.getPropertyValue("--p")) || 0;
    const pose = globePose(horizon, view, rise);
    world.position.set(pose.x, view.height - pose.y, 0);
    world.scale.setScalar(pose.r);
    uniforms.uGlobe.value.set(pose.x, view.height - pose.y, pose.r);
    uniforms.uTime.value = time;
    globe.rotation.y = GULF + Math.sin(time * 0.12) * 0.2 + step * STEP_TURN;
    renderer.render(scene, camera);
    bandFade.value = bandOpacity(rise);
    if (bandFade.value > 0) drawBand(pose);
  };

  const tick = (now: number) => {
    animId = 0;
    if (disposed || !isVisible) return;
    time += Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const started = performance.now();
    draw();
    stats.frameMs += (performance.now() - started - stats.frameMs) * 0.1;
    if (!hasDrawn && !renderer.getContext().isContextLost()) {
      hasDrawn = true;
      callbacks.onFirstFrame();
    }
    animId = requestAnimationFrame(tick);
  };
  const startLoop = () => {
    if (animId || !isVisible || disposed) return;
    lastTime = performance.now();
    animId = requestAnimationFrame(tick);
  };

  resize();
  const sizes = new ResizeObserver(() => {
    resize();
    draw(); // resizing clears the canvas
  });
  sizes.observe(host);
  const visibility = new IntersectionObserver((entries) => {
    isVisible = entries.at(-1)?.isIntersecting ?? true;
    startLoop();
  });
  visibility.observe(host);
  startLoop();

  const dispose = () => {
    disposed = true;
    cancelAnimationFrame(animId);
    visibility.disconnect();
    sizes.disconnect();
    for (const root of [scene, bandScene, overlayScene])
      root.traverse((object) => {
        const mesh = object as MeshType;
        mesh.geometry?.dispose();
        (mesh.material as Material | undefined)?.dispose();
      });
    strip.dispose();
    map.dispose();
    envMap.dispose();
    pmrem.dispose();
    renderer.dispose();
    canvas.remove();
  };
  return { dispose };
}

// ── React component ────────────────────────────────────

export function MentamarkGlobe({ onStateChange }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<null | { dispose: () => void }>(null);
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

  return <div ref={host} className="h-full w-full" aria-hidden />;
}
