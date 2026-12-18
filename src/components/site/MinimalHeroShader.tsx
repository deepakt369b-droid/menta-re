import { useEffect, useRef } from "react";
import {
  acquireWebglSlot,
  releaseWebglSlot,
  subscribeWebglSlots,
} from "@/lib/webgl-slots";

/**
 * Minimal institutional WebGL gradient for subpage/home heroes: a single quad with
 * a slow domain-warped silk shader, strictly inside the Mentamark navy/gold
 * palette. Static CSS-gradient fallback when reduced motion is preferred or
 * WebGL is unavailable; releases its WebGL slot when scrolled out of view so
 * total active desktop WebGL contexts stay <= 2.
 */

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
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
  vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
  vec2 p = uv * vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  float t = u_time * 0.11;

  vec2 rotP = mat2(0.84, -0.54, 0.54, 0.84) * p + u_mouse * 0.04;
  vec2 silkCoord = rotP * vec2(0.42, 1.4);

  float flowA = fbm(silkCoord + vec2(t * 0.35, -t * 0.18));
  float flowB = fbm(silkCoord * 1.3 + vec2(flowA * 0.85, -t * 0.14) + vec2(3.4, 1.7));

  float wave = sin(silkCoord.y * 3.0 + flowA * 3.4 + flowB * 1.7 - t * 0.85);
  float satinFold = smoothstep(-1.0, 1.0, wave);
  float crest = pow(smoothstep(0.0, 1.0, 0.5 + 0.5 * wave), 1.7);

  // Calm obsidian base under left typography; sweeping sapphire sheen behind right 3D globe
  vec3 abyss     = vec3(0.035, 0.055, 0.180); // #090E2E
  vec3 midnight  = vec3(0.055, 0.086, 0.278); // #0E1647
  vec3 sapphire  = vec3(0.114, 0.180, 0.486); // #1D2E7C
  vec3 silkSheen = vec3(0.208, 0.314, 0.745); // #3550BE
  vec3 iceRim    = vec3(0.376, 0.502, 0.902); // #6080E6

  float globeStageLift = smoothstep(0.14, 0.88, uv.x * 0.85 + uv.y * 0.25);

  vec3 col = mix(abyss, midnight, smoothstep(0.15, 0.82, satinFold));
  col = mix(col, sapphire, satinFold * globeStageLift * 0.82);
  col = mix(col, silkSheen, crest * globeStageLift * 0.65);
  col = mix(col, iceRim, pow(crest, 2.0) * smoothstep(0.45, 1.0, uv.x) * 0.24);

  // Subtle ambient sapphire studio halo directly behind the 3D sphere on the right
  float aspect = u_res.x / max(u_res.y, 1.0);
  float halo = exp(-length((uv - vec2(0.73, 0.52)) * vec2(aspect, 1.0)) * 2.2);
  col += vec3(0.14, 0.24, 0.62) * (halo * 0.22);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const FRAME_INTERVAL_MS = 1000 / 30;
const HERO_SLOT_ID = "minimal-hero-shader";

function heroRenderScale(cssWidth: number, cssHeight: number): number {
  const isDesktop = window.innerWidth >= 1024;
  const maxPixels = isDesktop ? 560_000 : 140_000;
  const area = Math.max(1, cssWidth * cssHeight);
  const maxDpr = isDesktop ? Math.min(window.devicePixelRatio || 1, 1.25) : 1;
  return Math.min(maxDpr, Math.sqrt(maxPixels / area));
}

export function MinimalHeroShader() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    if (window.matchMedia && !window.matchMedia("(min-width: 1024px)").matches) return;

    let disposed = false;
    let glUnsupported = false;
    let raf = 0;
    let bootTimer = 0;
    let heroInView = true;
    let activeCleanup: (() => void) | null = null;

    const teardown = () => {
      if (!activeCleanup) return;
      const fn = activeCleanup;
      activeCleanup = null;
      fn();
      releaseWebglSlot(HERO_SLOT_ID);
    };

    const startShader = () => {
      if (disposed || glUnsupported || activeCleanup || !heroInView) return;
      if (!acquireWebglSlot(HERO_SLOT_ID, 60, teardown)) return;

      const canvas = document.createElement("canvas");
      canvas.className = "h-full w-full block";
      canvas.style.opacity = "0";
      canvas.style.transition = "opacity 280ms ease-out";
      el.appendChild(canvas);
      const gl = canvas.getContext("webgl2", {
        antialias: false,
        alpha: false,
        powerPreference: window.innerWidth >= 1024 ? "default" : "low-power",
      });
      if (!gl || disposed) {
        glUnsupported = !gl;
        canvas.remove();
        releaseWebglSlot(HERO_SLOT_ID);
        return;
      }

      const vert = compile(gl, gl.VERTEX_SHADER, VERT);
      const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      const program = vert && frag ? gl.createProgram() : null;
      if (!vert || !frag || !program) {
        if (vert) gl.deleteShader(vert);
        if (frag) gl.deleteShader(frag);
        canvas.remove();
        releaseWebglSlot(HERO_SLOT_ID);
        return;
      }
      gl.attachShader(program, vert);
      gl.attachShader(program, frag);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        canvas.remove();
        releaseWebglSlot(HERO_SLOT_ID);
        return;
      }
      gl.useProgram(program);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, "a_pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(program, "u_res");
      const uTime = gl.getUniformLocation(program, "u_time");
      const uMouse = gl.getUniformLocation(program, "u_mouse");

      let mx = 0;
      let my = 0;
      let tx = 0;
      let ty = 0;
      let contextLost = false;
      const start = performance.now();
      let lastDraw = -Infinity;

      const draw = (now: number) => {
        if (disposed || contextLost || canvas.width <= 0 || canvas.height <= 0) return;
        mx += (tx - mx) * 0.04;
        my += (ty - my) * 0.04;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, (now - start) / 1000);
        gl.uniform2f(uMouse, mx, my);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        canvas.style.opacity = "1";
      };

      const onPointer = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return;
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      const resize = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        const scale = heroRenderScale(w, h);
        const nextW = Math.max(1, Math.round(w * scale));
        const nextH = Math.max(1, Math.round(h * scale));
        if (canvas.width === nextW && canvas.height === nextH) return;
        canvas.width = nextW;
        canvas.height = nextH;
        draw(performance.now());
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const onContextLost = (e: Event) => {
        e.preventDefault();
        contextLost = true;
        cancelAnimationFrame(raf);
        canvas.style.opacity = "0";
      };
      canvas.addEventListener("webglcontextlost", onContextLost);

      const tick = (now: number) => {
        if (disposed || contextLost) return;
        if (heroInView && now - lastDraw >= FRAME_INTERVAL_MS) {
          lastDraw = now;
          draw(now);
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      activeCleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        canvas.removeEventListener("webglcontextlost", onContextLost);
        window.removeEventListener("pointermove", onPointer);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            heroInView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
            if (heroInView) {
              startShader();
            } else {
              teardown();
            }
          }
        },
        { threshold: [0, 0.15, 0.5] },
      );
      io.observe(el);
    }

    const unsubSlot = subscribeWebglSlots(() => {
      if (!disposed && heroInView && !activeCleanup) {
        startShader();
      }
    });

    bootTimer = window.setTimeout(startShader, 40);

    return () => {
      disposed = true;
      window.clearTimeout(bootTimer);
      io?.disconnect();
      unsubSlot();
      teardown();
    };
  }, []);

  return (
    <div
      ref={host}
      aria-hidden
      className="absolute inset-0 overflow-hidden"
      style={{
        background:
          "radial-gradient(58% 68% at 74% 50%, rgba(45, 72, 176, 0.36), transparent 64%), linear-gradient(135deg, #090E2E 0%, #0E1647 52%, #1C2C78 100%)",
      }}
    />
  );
}
