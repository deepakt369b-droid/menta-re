import { useEffect, useRef } from "react";
import {
  acquireWebglSlot,
  releaseWebglSlot,
  subscribeWebglSlots,
} from "@/lib/webgl-slots";

interface SilkShaderCanvasProps {
  variant: "light" | "dark";
  className?: string;
  /** Gate WebGL creation to desktop viewports (>= 1024px) while preserving CSS fallback on mobile. */
  desktopOnly?: boolean;
  /** Optional WebGL slot id for <= 2 active-context budgeting across the page. */
  slotId?: string;
  /** Slot priority (higher wins when > 2 WebGL contexts compete). */
  slotPriority?: number;
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uVariant; // 0.0 = light, 1.0 = dark

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = rot * p * 1.95;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uResolution.xy, vec2(1.0));
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = uv * vec2(aspect, 1.0);

  vec2 mouseOffset = (uMouse - 0.5) * 0.08;
  float t = uTime * 0.11;

  // Anisotropic diagonal ribbon coordinates avoid turbulent cumulus smoke blobs
  vec2 rotP = mat2(0.84, -0.54, 0.54, 0.84) * p + mouseOffset;
  vec2 silkCoord = rotP * vec2(0.42, 1.45);

  float flowA = fbm(silkCoord + vec2(t * 0.35, -t * 0.18));
  float flowB = fbm(silkCoord * 1.3 + vec2(flowA * 0.85, -t * 0.14) + vec2(3.4, 1.7));

  float wave = sin(silkCoord.y * 3.1 + flowA * 3.6 + flowB * 1.8 - t * 0.9);
  float satinFold = smoothstep(-1.0, 1.0, wave);
  float crest = pow(smoothstep(0.0, 1.0, 0.5 + 0.5 * wave), 1.7);

  if (uVariant < 0.5) {
    // Porcelain-to-sapphire-ice satin silk (replaces flat grey blotches)
    vec3 porcelain = vec3(1.000, 1.000, 1.000);   // #FFFFFF crest
    vec3 pearl     = vec3(0.953, 0.969, 0.996);   // #F3F7FE body
    vec3 iceBlue   = vec3(0.867, 0.906, 0.980);   // #DDE7FA cool silk fold
    vec3 mistFold  = vec3(0.796, 0.851, 0.965);   // #CBD9F6 sculpted trough
    vec3 ivoryWarm = vec3(0.996, 0.969, 0.906);   // #FEF7E7 subtle warm rim light

    vec3 col = mix(mistFold, iceBlue, smoothstep(0.08, 0.62, satinFold));
    col = mix(col, pearl, smoothstep(0.32, 0.88, flowB * 0.55 + satinFold * 0.55));
    col = mix(col, porcelain, clamp(crest * 0.72, 0.0, 0.72));

    float sunCorner = smoothstep(0.35, 1.0, uv.x * 0.65 + uv.y * 0.55) * crest;
    col = mix(col, ivoryWarm, sunCorner * 0.36);

    gl_FragColor = vec4(col, 1.0);
  } else {
    // Abyssal midnight-to-sapphire silk (eliminates muddy blue+yellow brown smoke)
    vec3 abyss     = vec3(0.035, 0.055, 0.180);   // #090E2E deep obsidian base
    vec3 midnight  = vec3(0.055, 0.086, 0.278);   // #0E1647 royal base
    vec3 sapphire  = vec3(0.110, 0.173, 0.471);   // #1C2C78 satin body
    vec3 silkSheen = vec3(0.196, 0.294, 0.710);   // #324BB5 luminous fold
    vec3 iceRim    = vec3(0.365, 0.486, 0.890);   // #5D7CE3 cool specular crest

    float rightSwept = smoothstep(0.08, 0.95, uv.x * 0.78 + uv.y * 0.36);

    vec3 col = mix(abyss, midnight, smoothstep(0.12, 0.78, satinFold));
    col = mix(col, sapphire, satinFold * rightSwept * 0.82);
    col = mix(col, silkSheen, crest * rightSwept * 0.68);
    col = mix(col, iceRim, pow(crest, 2.0) * smoothstep(0.45, 1.0, uv.x) * 0.26);

    float rimHighlight = pow(crest, 3.0) * smoothstep(0.55, 1.0, uv.x) * smoothstep(0.45, 1.0, uv.y);
    col += vec3(0.96, 0.78, 0.42) * (rimHighlight * 0.055);

    gl_FragColor = vec4(col, 1.0);
  }
}
`;

const MAX_RENDER_PIXELS_DESKTOP = 580_000;
const MAX_RENDER_PIXELS_MOBILE = 140_000;
const MAX_RENDER_SCALE = 1.0;
const FRAME_INTERVAL_MS = 1000 / 30;
const BOOT_ROOT_MARGIN = "200px 0px";

function renderScaleFor(cssWidth: number, cssHeight: number): number {
  const maxPixels =
    typeof window !== "undefined" && window.innerWidth >= 1024
      ? MAX_RENDER_PIXELS_DESKTOP
      : MAX_RENDER_PIXELS_MOBILE;
  const area = Math.max(1, cssWidth * cssHeight);
  return Math.min(MAX_RENDER_SCALE, Math.sqrt(maxPixels / area));
}

export function SilkShaderCanvas({
  variant,
  className = "",
  desktopOnly = false,
  slotId,
  slotPriority = 50,
}: SilkShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqDesktop = window.matchMedia("(min-width: 1024px)");

    let disposed = false;
    let glUnsupported = false;
    let inViewport = typeof IntersectionObserver === "undefined";
    let cleanupGl: (() => void) | null = null;

    const teardownGl = () => {
      if (!cleanupGl) return;
      const fn = cleanupGl;
      cleanupGl = null;
      fn();
      if (slotId) releaseWebglSlot(slotId);
    };

    const initWebGL = () => {
      if (disposed || glUnsupported || cleanupGl) return;
      if (mqReduced.matches || (desktopOnly && !mqDesktop.matches)) return;
      if (slotId && !acquireWebglSlot(slotId, slotPriority, teardownGl)) {
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.className = "block h-full w-full";
      canvas.style.opacity = "0";
      canvas.style.transition = "opacity 300ms ease-out";
      container.appendChild(canvas);

      const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
      if (!gl) {
        glUnsupported = true;
        canvas.remove();
        if (slotId) releaseWebglSlot(slotId);
        return;
      }

      let program: WebGLProgram | null = null;
      let buffer: WebGLBuffer | null = null;
      let vert: WebGLShader | null = null;
      let frag: WebGLShader | null = null;
      let aPos = -1;
      let uResolution: WebGLUniformLocation | null = null;
      let uTime: WebGLUniformLocation | null = null;
      let uMouse: WebGLUniformLocation | null = null;
      let uVariant: WebGLUniformLocation | null = null;

      const compileShader = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const buildResources = () => {
        vert = compileShader(gl.VERTEX_SHADER, VERT_SRC);
        frag = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
        if (!vert || !frag) {
          if (vert) gl.deleteShader(vert);
          if (frag) gl.deleteShader(frag);
          return false;
        }
        program = gl.createProgram();
        if (!program) {
          gl.deleteShader(vert);
          gl.deleteShader(frag);
          return false;
        }
        gl.attachShader(program, vert);
        gl.attachShader(program, frag);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.deleteProgram(program);
          gl.deleteShader(vert);
          gl.deleteShader(frag);
          program = null;
          return false;
        }
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW,
        );
        aPos = gl.getAttribLocation(program, "aPos");
        uResolution = gl.getUniformLocation(program, "uResolution");
        uTime = gl.getUniformLocation(program, "uTime");
        uMouse = gl.getUniformLocation(program, "uMouse");
        uVariant = gl.getUniformLocation(program, "uVariant");
        return true;
      };

      if (!buildResources()) {
        canvas.remove();
        if (slotId) releaseWebglSlot(slotId);
        return;
      }

      let targetMouseX = 0.5;
      let targetMouseY = 0.5;
      let mouseX = 0.5;
      let mouseY = 0.5;
      let width = 0;
      let height = 0;
      let isVisible = true;
      let contextLost = false;
      let rafId = 0;
      const startTime = performance.now();
      let lastDraw = -Infinity;

      const drawFrame = (now: number) => {
        if (disposed || contextLost || !program || !buffer || width <= 0 || height <= 0) return;
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;

        gl.viewport(0, 0, width, height);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(uResolution, width, height);
        gl.uniform1f(uTime, (now - startTime) * 0.001);
        gl.uniform2f(uMouse, mouseX, mouseY);
        gl.uniform1f(uVariant, variant === "dark" ? 1.0 : 0.0);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        canvas.style.opacity = "1";
      };

      const resize = () => {
        const rect = container.getBoundingClientRect();
        const scale = renderScaleFor(rect.width, rect.height);
        const nextWidth = Math.max(1, Math.floor(rect.width * scale));
        const nextHeight = Math.max(1, Math.floor(rect.height * scale));
        if (nextWidth === width && nextHeight === height) return;
        width = nextWidth;
        height = nextHeight;
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        drawFrame(performance.now());
      };

      resize();

      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        canvas.style.opacity = "0";
      };

      const onContextRestored = () => {
        contextLost = false;
        if (buildResources()) {
          drawFrame(performance.now());
          if (isVisible && !rafId) {
            rafId = window.requestAnimationFrame(render);
          }
        }
      };

      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(resize);
        ro.observe(container);
      }

      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        targetMouseX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        targetMouseY = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });

      const render = (now: number) => {
        rafId = 0;
        if (!isVisible || disposed || contextLost) return;
        if (now - lastDraw < FRAME_INTERVAL_MS) {
          rafId = window.requestAnimationFrame(render);
          return;
        }
        lastDraw = now;
        drawFrame(now);
        rafId = window.requestAnimationFrame(render);
      };

      let visObserver: IntersectionObserver | null = null;
      if (typeof IntersectionObserver !== "undefined") {
        visObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              isVisible = entry.isIntersecting;
              if (isVisible && !rafId && !contextLost) {
                drawFrame(performance.now());
                rafId = window.requestAnimationFrame(render);
              } else if (!isVisible && rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            }
          },
          { threshold: 0.01 },
        );
        visObserver.observe(container);
      }

      rafId = window.requestAnimationFrame(render);

      cleanupGl = () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        visObserver?.disconnect();
        ro?.disconnect();
        canvas.removeEventListener("webglcontextlost", onContextLost);
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        window.removeEventListener("pointermove", onPointerMove);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        if (vert) gl.deleteShader(vert);
        if (frag) gl.deleteShader(frag);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    };

    const unsubSlot = slotId
      ? subscribeWebglSlots(() => {
          if (!disposed && inViewport && !cleanupGl) {
            initWebGL();
          }
        })
      : () => {};

    const onMediaChange = () => {
      if (mqReduced.matches || (desktopOnly && !mqDesktop.matches)) {
        teardownGl();
      } else if (inViewport && !cleanupGl) {
        initWebGL();
      }
    };
    mqReduced.addEventListener("change", onMediaChange);
    mqDesktop.addEventListener("change", onMediaChange);

    if (typeof IntersectionObserver === "undefined") {
      initWebGL();
      return () => {
        disposed = true;
        unsubSlot();
        mqReduced.removeEventListener("change", onMediaChange);
        mqDesktop.removeEventListener("change", onMediaChange);
        teardownGl();
      };
    }

    const bootObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewport = entry.isIntersecting;
          if (inViewport) {
            initWebGL();
          } else {
            teardownGl();
          }
        }
      },
      { rootMargin: BOOT_ROOT_MARGIN },
    );

    bootObserver.observe(container);

    return () => {
      disposed = true;
      unsubSlot();
      mqReduced.removeEventListener("change", onMediaChange);
      mqDesktop.removeEventListener("change", onMediaChange);
      bootObserver.disconnect();
      teardownGl();
    };
  }, [variant, desktopOnly, slotId, slotPriority]);

  const fallbackGradient =
    variant === "dark"
      ? "radial-gradient(90% 80% at 82% 20%, rgba(45, 69, 168, 0.38), transparent 62%), linear-gradient(135deg, #090E2E 0%, #0E1647 52%, #1C2C78 100%)"
      : "radial-gradient(85% 70% at 85% 14%, rgba(254, 247, 231, 0.75), transparent 55%), radial-gradient(95% 75% at 18% 78%, rgba(203, 217, 246, 0.55), transparent 62%), linear-gradient(135deg, #FFFFFF 0%, #F3F7FE 48%, #DDE7FA 100%)";

  return (
    <div
      ref={containerRef}
      style={{ background: fallbackGradient }}
      className={className}
      aria-hidden
    />
  );
}
