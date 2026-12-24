/** Fills the screen whatever the camera is. */
export const BACKDROP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/** Two indigos drifting slowly, with an amber glow behind the globe's upper right edge. */
export const BACKDROP_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  uniform vec2 uSize;
  uniform vec3 uGlobe; // x, y, radius in CSS pixels, y up
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uBrand;
  uniform vec3 uAmber;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x),
      f.y
    );
  }
  void main() {
    vec2 p = vUv * uSize;
    vec2 q = p / 900.0;
    float bend = noise(q * 1.1 + uTime * 0.03);
    float flow = noise(q * vec2(0.9, 1.5) + bend * 1.9 - uTime * 0.02);
    vec3 colour = mix(uDeep, uBrand, smoothstep(0.28, 0.6, flow));
    colour = mix(colour, uBrand * 1.25, smoothstep(0.56, 0.85, flow) * 0.75);

    vec2 away = p - uGlobe.xy;
    float beyond = max(length(away) / uGlobe.z - 1.0, 0.0);
    float side = dot(normalize(away), normalize(vec2(0.55, 1.0)));
    colour = mix(colour, uAmber, exp(-beyond * 5.5) * smoothstep(0.1, 1.0, side) * 0.34);

    // A breath of noise hides banding on eight-bit screens.
    colour += (hash(p) - 0.5) / 255.0;
    gl_FragColor = vec4(colour, 1.0);
  }
`;

/** Lays the finished name band, already smoothed and tone mapped, over the picture. */
export const BAND_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uBand;
  void main() {
    vec4 band = texture2D(uBand, vUv);
    vec3 colour = band.rgb / max(band.a, 0.001);
    gl_FragColor = vec4(colour, band.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const GLOBE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * A matte indigo globe lit from above, dark enough for white text, with a thin
 * bright edge that turns amber where the glow is. Hand-written because physically
 * based lighting over a full screen halved the frame rate on office laptops.
 */
export const GLOBE_FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  uniform sampler2D uMap;
  uniform vec3 uDeep;
  uniform vec3 uBrand;
  uniform vec3 uAmber;
  void main() {
    vec3 n = normalize(vNormal);
    float land = smoothstep(0.5, 0.8, texture2D(uMap, vUv).r);
    float light = smoothstep(-1.0, 0.8, n.y + n.z * 0.15);
    vec3 colour = mix(uDeep * mix(0.22, 0.85, light), uBrand * mix(0.8, 1.4, light), land);
    colour *= mix(0.7, 1.0, smoothstep(0.0, 0.5, n.z));

    float edge = pow(1.0 - max(n.z, 0.0), 8.0);
    float side = dot(normalize(n.xy + 1e-4), normalize(vec2(0.55, 1.0)));
    float warm = smoothstep(-0.1, 1.0, side);
    colour = mix(colour, mix(vec3(0.62, 0.67, 1.0), uAmber, warm), edge * (0.2 + 0.65 * warm));
    // One pixel of fade at the outline: smooth edges without smoothing the whole screen.
    gl_FragColor = vec4(colour, clamp(n.z / fwidth(n.z), 0.0, 1.0));
  }
`;
