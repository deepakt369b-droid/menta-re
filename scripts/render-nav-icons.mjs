/**
 * Renders the navbar's 3D icons with three.js in headless Chrome.
 * NAME.webp is the icon at rest. NAME-turn.webp is a strip of FRAMES square pictures:
 * one full turn, starting and ending at that same pose.
 * The easing is baked into the angles, so CSS can play the strip with steps().
 *
 *   node scripts/render-nav-icons.mjs [output folder]
 *
 * Set CHROME to the browser's path if it is not in the default place.
 */
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const FRAMES = 16;
const SIZE = 128;
const STILL = 192;
const OUT = path.resolve(process.argv[2] ?? "public/images/nav");
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const THREE_DIR = path.resolve("node_modules/three");

const scene = String.raw`
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const FRAMES = ${FRAMES}, SIZE = ${SIZE}, STILL = ${STILL};
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(SIZE * 3, SIZE * 3);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.2;
const world = new THREE.Scene();
world.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
camera.position.set(0, 1.5, 6.6);
camera.lookAt(0, 0, 0);
camera.updateMatrixWorld();
const key = new THREE.DirectionalLight(0xffffff, 2.6);
key.position.set(-3, 5, 5);
const rim = new THREE.DirectionalLight(0x9aa4ff, 2.2);
rim.position.set(4, 1, -3);
world.add(key, rim);

const mat = (color, metalness, roughness) =>
  new THREE.MeshPhysicalMaterial({ color, metalness, roughness, clearcoat: 0.9, clearcoatRoughness: 0.15 });
const silver = mat(0xf4f6ff, 0.6, 0.18);
const indigo = mat(0x5562f0, 0.25, 0.26);
const amber = mat(0xf9a11c, 0.25, 0.28);

const add = (g, geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  g.add(mesh);
  return mesh;
};
const box = (w, h, d, r = 0.07) => new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r, h, r2 = r) => new THREE.CylinderGeometry(r2, r, h, 40);
const ball = (r) => new THREE.SphereGeometry(r, 40, 28);
const prism = (points, depth) => {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5 });
  g.translate(0, 0, -depth / 2);
  return g;
};
/** Details drawn on both faces, so the icon still reads when its back passes by. */
const bothSides = (draw) => [1, -1].forEach((side) => draw(side));

const icons = {
  services(g) {
    add(g, box(1.5, 1.95, 0.3, 0.14), indigo, [0, -0.06, 0]);
    add(g, box(0.72, 0.34, 0.46, 0.12), silver, [0, 0.92, 0]);
    bothSides((s) => {
      add(g, box(1.2, 1.5, 0.08, 0.05), silver, [0, -0.12, s * 0.15]);
      [0.3, -0.12, -0.54].forEach((y, i) => {
        add(g, box(0.24, 0.24, 0.1, 0.04), i === 0 ? amber : indigo, [s * -0.36, y, s * 0.2]);
        add(g, box(0.52, 0.13, 0.08, 0.04), indigo, [s * 0.18, y, s * 0.19]);
      });
    });
  },
  industries(g) {
    add(g, box(2, 0.2, 1.3, 0.08), silver, [0, -0.98, 0]);
    add(g, box(0.62, 1.75, 0.62), indigo, [0.05, -0.05, -0.12]);
    add(g, box(0.36, 0.3, 0.36), amber, [0.05, 0.93, -0.12]);
    add(g, box(0.52, 1.15, 0.56), silver, [-0.62, -0.35, 0.16]);
    add(g, box(0.5, 0.8, 0.56), silver, [0.68, -0.5, 0.2]);
    bothSides((s) => [0.45, 0.12, -0.21].forEach((y) => add(g, box(0.4, 0.12, 0.06, 0.03), silver, [0.05, y, -0.12 + s * 0.31])));
    bothSides((s) => [-0.05, -0.35].forEach((y) => add(g, box(0.3, 0.12, 0.06, 0.03), indigo, [-0.62, y, 0.16 + s * 0.28])));
  },
  regulators(g) {
    add(g, box(2.1, 0.2, 1.3, 0.06), silver, [0, -0.95, 0]);
    add(g, box(1.8, 0.16, 1.1, 0.06), silver, [0, -0.78, 0]);
    add(g, box(1.2, 0.95, 0.5, 0.05), indigo, [0, -0.22, 0]);
    [-0.66, 0, 0.66].forEach((x) => bothSides((s) => add(g, cyl(0.14, 0.95), silver, [x, -0.22, s * 0.34])));
    add(g, box(1.9, 0.18, 1.1, 0.06), silver, [0, 0.34, 0]);
    add(g, prism([[-0.95, 0], [0.95, 0], [0, 0.62]], 0.8), indigo, [0, 0.47, 0]);
    bothSides((s) => add(g, cyl(0.15, 0.1), amber, [0, 0.68, s * 0.46], [Math.PI / 2, 0, 0]));
  },
  about(g) {
    const person = (x, z, k, body, head) => {
      add(g, ball(0.36 * k), head, [x, 0.52 * k, z]);
      const torso = add(g, new THREE.SphereGeometry(0.62 * k, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), body, [x, -0.78, z]);
      torso.scale.set(1, 1.35, 0.75);
      add(g, cyl(0.62 * k, 0.1), body, [x, -0.8, z]).scale.set(1, 1, 0.75);
    };
    person(-0.5, -0.42, 0.95, silver, silver);
    person(0.32, 0.22, 1.12, indigo, amber);
  },
  insights(g) {
    [1, -1].forEach((s) => {
      add(g, box(1.06, 1.42, 0.12, 0.05), indigo, [s * 0.52, -0.02, -0.12], [0, s * -0.32, 0]);
      add(g, box(0.98, 1.3, 0.18, 0.06), silver, [s * 0.5, 0.02, 0.02], [0, s * -0.32, 0]);
      [0.36, 0.1, -0.16].forEach((y) =>
        add(g, box(0.6, 0.1, 0.05, 0.02), indigo, [s * 0.5, y, 0.12], [0, s * -0.32, 0]));
    });
    add(g, cyl(0.09, 1.46), indigo, [0, -0.02, -0.2]);
    add(g, box(0.2, 0.95, 0.06, 0.02), amber, [0.72, 0.36, 0.24], [0, -0.32, 0]);
    g.rotation.x = -0.35;
  },
  gallery(g) {
    add(g, box(2, 1.6, 0.26, 0.12), silver);
    bothSides((s) => {
      add(g, box(1.66, 1.26, 0.08, 0.06), indigo, [0, 0, s * 0.12]);
      add(g, prism([[-0.5, 0], [0.5, 0], [0, 0.62]], 0.03), silver, [s * -0.2, -0.54, s * 0.18]);
      add(g, prism([[-0.34, 0], [0.34, 0], [0, 0.4]], 0.03), silver, [s * 0.4, -0.54, s * 0.2]);
      add(g, ball(0.17), amber, [s * 0.45, 0.3, s * 0.16]);
    });
  },
  contact(g) {
    add(g, box(2.05, 1.4, 0.34, 0.12), silver);
    bothSides((s) => {
      add(g, prism([[-0.92, 0.56], [0.92, 0.56], [0, -0.22]], 0.05), indigo, [0, 0.02, s * 0.17]);
      add(g, cyl(0.21, 0.12), amber, [0, -0.12, s * 0.24], [Math.PI / 2, 0, 0]);
    });
  },
  calendar(g) {
    add(g, box(1.8, 1.7, 0.4, 0.14), silver, [0, -0.08, 0]);
    add(g, box(1.84, 0.5, 0.44, 0.14), indigo, [0, 0.56, 0]);
    [-0.45, 0.45].forEach((x) => add(g, box(0.17, 0.44, 0.17, 0.08), silver, [x, 0.86, 0]));
    bothSides((s) => [0.05, -0.4].forEach((y, row) => [-0.48, 0, 0.48].forEach((x, col) =>
      add(g, box(0.28, 0.28, 0.1, 0.05), row === 1 && col === 1 ? amber : indigo, [x, y, s * 0.2]))));
  },
};

const REST = -0.42;
// Quick to answer the pointer, slow to settle.
const ease = (t) => 1 - (1 - t) ** 1.8;

const draw = (width, height, paint) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  paint(ctx);
  return canvas.toDataURL("image/webp", 0.86);
};

window.render = (name) => {
  const pivot = new THREE.Group();
  const model = new THREE.Group();
  icons[name](model);
  const bounds = new THREE.Box3().setFromObject(model);
  const centre = bounds.getCenter(new THREE.Vector3());
  model.position.sub(centre);
  pivot.add(model);
  world.add(pivot);
  const pose = (turn) => {
    pivot.rotation.y = REST + turn * Math.PI * 2;
    renderer.render(world, camera);
    return renderer.domElement;
  };
  // Fill the frame as far as the widest pose of the turn allows.
  const vertex = new THREE.Vector3();
  const reach = () => {
    let most = 0;
    for (let i = 0; i < FRAMES; i++) {
      pivot.rotation.y = (i / FRAMES) * Math.PI * 2;
      pivot.updateMatrixWorld(true);
      model.traverse((mesh) => {
        const points = mesh.geometry?.attributes.position;
        for (let v = 0; v < (points?.count ?? 0); v += 3) {
          vertex.fromBufferAttribute(points, v).applyMatrix4(mesh.matrixWorld).project(camera);
          most = Math.max(most, Math.abs(vertex.x), Math.abs(vertex.y));
        }
      });
    }
    return most;
  };
  for (let pass = 0; pass < 3; pass++) pivot.scale.multiplyScalar(0.96 / reach());
  const still = draw(STILL, STILL, (ctx) => ctx.drawImage(pose(0), 0, 0, STILL, STILL));
  const turn = draw(SIZE * FRAMES, SIZE, (ctx) => {
    for (let i = 0; i < FRAMES; i++)
      ctx.drawImage(pose(ease(i / FRAMES)), i * SIZE, 0, SIZE, SIZE);
  });
  world.remove(pivot);
  return { [name]: still, [name + "-turn"]: turn };
};
window.names = Object.keys(icons);
`;

const page = `<!doctype html><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">${scene}</script>`;

const server = http.createServer((req, res) => {
  if (req.url === "/") return res.setHeader("content-type", "text/html").end(page);
  const file = path.join(THREE_DIR, req.url.replace(/^\/three\//, ""));
  if (!file.startsWith(THREE_DIR)) return res.writeHead(403).end();
  try {
    res.setHeader("content-type", "text/javascript").end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));

const debugPort = 9790;
const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${mkdtempSync(path.join(os.tmpdir(), "nav-icons-"))}`,
    "--no-first-run",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
try {
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    await pause(250);
    target = await fetch(
      `http://127.0.0.1:${debugPort}/json/new?http://127.0.0.1:${server.address().port}/`,
      { method: "PUT" },
    )
      .then((r) => r.json())
      .catch(() => undefined);
  }
  if (!target) throw new Error("Chrome did not start");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((open) => (socket.onopen = open));
  let id = 0;
  const evaluate = (expression) =>
    new Promise((done, fail) => {
      const call = ++id;
      const listen = ({ data }) => {
        const message = JSON.parse(data);
        if (message.id !== call) return;
        socket.removeEventListener("message", listen);
        const error = message.result?.exceptionDetails;
        if (error) fail(new Error(error.exception?.description ?? error.text));
        else done(message.result.result.value);
      };
      socket.addEventListener("message", listen);
      socket.send(
        JSON.stringify({
          id: call,
          method: "Runtime.evaluate",
          params: { expression, returnByValue: true, awaitPromise: true },
        }),
      );
    });
  let names;
  for (let i = 0; i < 40 && !names; i++) {
    await pause(250);
    names = await evaluate("window.names");
  }
  if (!names) throw new Error("The icon scene did not load");
  mkdirSync(OUT, { recursive: true });
  for (const name of names) {
    const files = await evaluate(`window.render(${JSON.stringify(name)})`);
    for (const [file, url] of Object.entries(files)) {
      const bytes = Buffer.from(url.split(",")[1], "base64");
      writeFileSync(path.join(OUT, `${file}.webp`), bytes);
      console.log(file, `${(bytes.length / 1024).toFixed(1)} KB`);
    }
  }
} finally {
  chrome.kill();
  server.close();
}
