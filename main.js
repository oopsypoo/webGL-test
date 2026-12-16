import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";

const BASE_URL = import.meta.env.BASE_URL;
const MAMMOTH_URL =
  `${BASE_URL}models/woolly-mammoth-100k-4096-gltf_std/` +
  "woolly-mammoth-100k-4096.gltf";

const style = document.createElement("style");
style.textContent = `
  * { box-sizing: border-box; }
  body { margin: 0; overflow: hidden; background: #10151f; color: #eef3ff; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
  canvas { display: block; }
  .topbar { position: fixed; inset: 0 0 auto 0; z-index: 2; display: flex; align-items: center; gap: 20px; padding: 14px 20px; background: linear-gradient(180deg, #10151ff2, #10151f99); }
  .brand { font-size: 15px; font-weight: 750; letter-spacing: .03em; white-space: nowrap; }
  .nav { display: flex; gap: 7px; flex-wrap: wrap; }
  .nav button { border: 1px solid #ffffff20; color: #bac6d9; background: #ffffff08; padding: 8px 11px; border-radius: 8px; cursor: pointer; font: inherit; font-size: 12px; transition: .15s ease; }
  .nav button:hover { color: white; background: #ffffff16; }
  .nav button.active { color: #fff; border-color: #8e7cffaa; background: #7867e644; }
  .panel { position: fixed; z-index: 2; left: 20px; bottom: 20px; width: min(390px, calc(100vw - 40px)); padding: 16px 18px; border: 1px solid #ffffff20; border-radius: 12px; background: #141b27e8; box-shadow: 0 14px 40px #0005; backdrop-filter: blur(12px); }
  .panel h1 { margin: 0 0 6px; font-size: 16px; }
  .panel p { margin: 0; color: #aab7ca; font-size: 13px; line-height: 1.5; }
  .status { margin-top: 11px !important; color: #9eafff !important; font-size: 11px !important; }
   .reset-button { margin-top: 12px; padding: 8px 11px; border: 1px solid #8e7cff88; border-radius: 8px; color: #fff; background: #7867e633; cursor: pointer; font: inherit; font-size: 12px; }
   .reset-button:hover { background: #7867e655; }
   .reset-button[hidden] { display: none; }
  .hint { position: fixed; z-index: 2; right: 18px; bottom: 18px; color: #aab7ca; background: #141b27c9; padding: 9px 12px; border: 1px solid #ffffff16; border-radius: 8px; font-size: 11px; }
  .editor-panel { position: fixed; z-index: 2; right: 18px; top: 88px; width: min(290px, calc(100vw - 36px)); max-height: calc(100vh - 112px); overflow: auto; padding: 15px; border: 1px solid #ffffff20; border-radius: 12px; background: #141b27ed; box-shadow: 0 14px 40px #0005; }
  .editor-panel[hidden] { display: none; }
  .editor-panel h2 { margin: 0 0 10px; font-size: 14px; }
  .editor-panel p { margin: 0 0 10px; color: #aab7ca; font-size: 11px; line-height: 1.45; }
  .editor-row { display: flex; gap: 7px; margin: 8px 0; }
  .editor-panel button, .editor-panel select, .editor-panel input { max-width: 100%; border: 1px solid #ffffff24; border-radius: 7px; padding: 7px 9px; color: #eef3ff; background: #202a3a; font: inherit; font-size: 11px; cursor: pointer; }
  .editor-panel button:hover { background: #34435c; }
  .editor-panel button.active { border-color: #9d8cff; background: #7867e655; color: #fff; }
  .texture-list { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
  .joint-setup { display: grid; grid-template-columns: 1fr auto; gap: 7px; margin: 8px 0 12px; }
  .joint-setup select { min-width: 0; }
  .texture-choice { display: flex; align-items: center; gap: 7px; text-align: left; }
  .texture-choice.active { outline: 2px solid #9d8cff; }
  .texture-swatch { width: 28px; height: 28px; flex: 0 0 28px; border-radius: 5px; object-fit: cover; background: repeating-conic-gradient(#888 0 25%, #ddd 0 50%) 0 / 10px 10px; }
  .upload-debug { max-height: 150px; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; margin: 8px 0 0; padding: 8px; border-radius: 6px; color: #c8d6ea; background: #080c12; font: 10px/1.45 ui-monospace, SFMono-Regular, Consolas, monospace; }
  @media (max-width: 640px) { .editor-panel { top: 150px; right: 12px; width: min(250px, calc(100vw - 24px)); max-height: 42vh; } }
  @media (max-width: 640px) { .topbar { align-items: flex-start; flex-direction: column; gap: 9px; padding: 12px; } .nav { gap: 5px; } .nav button { padding: 7px 8px; font-size: 11px; } .panel { left: 12px; bottom: 12px; width: calc(100vw - 24px); } .hint { display: none; } }
`;
document.head.appendChild(style);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10151f);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.01, 10000);
camera.position.set(8, 6, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xddeaff, 0x39334b, 2.1));
const keyLight = new THREE.DirectionalLight(0xffffff, 2.7);
keyLight.position.set(5, 8, 7);
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0x9ebdff, 1.4);
fillLight.position.set(-6, 3, -5);
scene.add(fillLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;

const navigationKeys = new Set();
const navigationSpeed = 7.5;
let pointerOverCanvas = false;
renderer.domElement.addEventListener("pointerenter", () => {
  pointerOverCanvas = true;
});
renderer.domElement.addEventListener("pointerleave", () => {
  pointerOverCanvas = false;
  navigationKeys.clear();
});
window.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;

  if (pointerOverCanvas) {
    event.preventDefault();
    navigationKeys.add(event.key);
    return;
  }

  navigationKeys.delete(event.key);
  if ((event.key === "ArrowUp" || event.key === "ArrowDown") && editorPanel.matches(":hover")) {
    event.preventDefault();
    editorPanel.scrollTop += event.key === "ArrowDown" ? 48 : -48;
  }
});
window.addEventListener("keyup", (event) => navigationKeys.delete(event.key));
window.addEventListener("blur", () => navigationKeys.clear());


const transformControls = new TransformControls(camera, renderer.domElement);
transformControls.setMode("translate");
transformControls.enabled = false;
scene.add(transformControls.getHelper());
transformControls.addEventListener("dragging-changed", (event) => {
  controls.enabled = !event.value;
});

function moveCameraWithArrowKeys(delta) {
  if (navigationKeys.size === 0 || transformControls.dragging) return;

  const forward = controls.target.clone().sub(camera.position);
  forward.y = 0;
  if (forward.lengthSq() < 1e-8) return;
  forward.normalize();
  const right = forward.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
  const movement = new THREE.Vector3();

  if (navigationKeys.has("ArrowUp")) movement.add(forward);
  if (navigationKeys.has("ArrowDown")) movement.sub(forward);
  if (navigationKeys.has("ArrowRight")) movement.add(right);
  if (navigationKeys.has("ArrowLeft")) movement.sub(right);
  if (movement.lengthSq() === 0) return;

  movement.normalize().multiplyScalar(navigationSpeed * delta);
  camera.position.add(movement);
  controls.target.add(movement);
}

const modes = [
  ["mammoth", "Mammoth"],
  ["data", "Live data"],
  ["flow", "Response flow"],
  ["workspace", "3D workspace"],
  ["physics", "Physics · Rapier"],
  ["textureLab", "Objects & textures"],
];
const topbar = document.createElement("header");
topbar.className = "topbar";
topbar.innerHTML = '<div class="brand">THREE.JS PLAYGROUND</div><nav class="nav" aria-label="Demo scenes"></nav>';
document.body.appendChild(topbar);
const nav = topbar.querySelector(".nav");
const panel = document.createElement("section");
panel.className = "panel";
panel.setAttribute("aria-live", "polite");
panel.innerHTML = '<h1></h1><p></p><p class="status"></p>';
document.body.appendChild(panel);
const hint = document.createElement("div");
hint.className = "hint";
hint.textContent = "Drag to orbit · Scroll to zoom · Arrow keys to move";
document.body.appendChild(hint);
const editorPanel = document.createElement("aside");
editorPanel.className = "editor-panel";
editorPanel.hidden = true;
editorPanel.innerHTML = `
  <h2>Build a scene</h2>
  <p>Objects start smaller. Move, rotate, or scale them, drop them with Rapier, or connect two with a fixed, hinge, ball, or slider joint. Drag empty space to orbit.</p>
  <div class="editor-row">
    <button type="button" data-shape="box">＋ Box</button>
    <button type="button" data-shape="sphere">＋ Sphere</button>
    <button type="button" data-shape="beam">＋ Beam</button>
    <button type="button" data-shape="plank">＋ Plank</button>
    <button type="button" data-shape="plane">＋ Card</button>
  </div>
  <h2>Connect objects with a Rapier joint</h2>
  <p>Choose a joint and connect two objects, or select a room surface and attach one object to it. Attached objects enter Rapier physics.</p>
  <div class="joint-setup">
    <select aria-label="Joint type">
      <option value="fixed">Fixed · rigid link</option>
      <option value="revolute">Hinge · rotate</option>
      <option value="spherical">Ball · pivot freely</option>
      <option value="prismatic">Slider · slide on X (red axis)</option>
    </select>
    <button type="button" data-action="joint-mode">Connect two</button>
    <button type="button" data-action="joint-cancel" hidden>Cancel</button>
  </div>
  <div class="editor-row">
    <select data-attach-surface aria-label="Room surface for fixed attachment">
      <option value="floor">Attach to floor</option>
      <option value="back">Attach to back wall (−Z)</option>
      <option value="left">Attach to left wall (−X)</option>
      <option value="right">Attach to right wall (+X)</option>
    </select>
    <button type="button" data-action="attach-room">Attach to surface</button>
  </div>
  <p class="joint-status" aria-live="polite">Choose a type to experiment. Slider moves along world X (red).</p>
  <p>Axes: <span style="color:#ff5b5b">X</span> · <span style="color:#62e58a">Y</span> · <span style="color:#58aaff">Z</span>. A small axis marker is on the floor.</p>
  <h2>Choose an image / texture</h2>
  <div class="texture-list"></div>
  <div class="editor-row"><input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Load a PNG or JPG texture"></div>
  <pre class="upload-debug" aria-live="polite">Upload diagnostics will appear here.</pre>
  <div class="editor-row">
    <button type="button" data-action="remove">Remove selected</button>
    <button type="button" data-action="clear">Clear scene</button>
  </div>
  <p class="editor-status">No object selected.</p>`;
document.body.appendChild(editorPanel);
const transformHeading = document.createElement("h2");
transformHeading.textContent = "Transform selected object";
const transformRow = document.createElement("div");
transformRow.className = "editor-row";
for (const [mode, label] of [["translate", "Move"], ["rotate", "Rotate"], ["scale", "Scale"]]) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.classList.toggle("active", mode === "translate");
  button.addEventListener("click", () => {
    transformControls.setMode(mode);
    for (const item of transformRow.querySelectorAll("button")) {
      item.classList.toggle("active", item === button);
    }
  });
  transformRow.appendChild(button);
}
editorPanel.querySelector('[data-shape="box"]').parentElement.after(transformHeading, transformRow);
const releaseButton = document.createElement("button");
releaseButton.type = "button";
releaseButton.textContent = "Let go · drop with Rapier";
releaseButton.disabled = true;
releaseButton.title = "Release the selected object into the room's Rapier physics simulation";
transformRow.after(releaseButton);
releaseButton.addEventListener("click", () => releaseTextureObject(selectedTextureObject));

const titleText = panel.querySelector("h1");
const descriptionText = panel.querySelector("p");
const statusText = panel.querySelector(".status");
const resetButton = document.createElement("button");
resetButton.className = "reset-button";
resetButton.type = "button";
resetButton.textContent = "Drop a fresh stack";
resetButton.hidden = true;
panel.appendChild(resetButton);
const descriptions = {
  mammoth: ["Woolly mammoth", "Explore the downloaded glTF model. The model and its textures are loaded from this site's public/models folder.", "Loading model…"],
  data: ["Live data landscape", "A simulated stream of values drives this animated 3D chart. The moving bars represent changing measurements—not real service telemetry.", "Simulated values · bars animate in real time"],
  flow: ["Response flow map", "A clickable, illustrative path through a request, model response, tool call, and final answer. Select a node to inspect its role.", "Illustrative demo · select a node for details"],
  workspace: ["3D workspace", "Arrange and inspect a few sample objects in a small 3D desk scene. Click an object to learn what it represents.", "Sample scene · click an object"],
  physics: ["Rapier physics", "Sixteen boxes drop from several metres above the floor with a little spin, then collide and tumble into a pile. Physics runs locally in the browser.", "Loading Rapier physics engine…"],
  textureLab: ["Object, texture & joint playground", "Build a scene from smaller shapes, apply images, transform objects, and connect pairs with Rapier fixed, hinge, ball, or slider joints.", "Select two objects with Connect two · drag empty space to orbit."],
};

let currentGroup = null;
let currentMode = "mammoth";
let animationObjects = {};
let selectable = [];
let mammothLoaded = false;
let mammothLoading = false;
let mammothModel = null;
let rapierModulePromise = null;
let physicsWorld = null;
let physicsBodies = [];
let physicsBoxes = [];
let physicsBoxGeometry = null;
let physicsAccumulator = 0;
let previousFrameTime = 0;
let textureObjects = [];
let fallingTextureObjects = [];
let texturePhysicsWorld = null;
let textureRapier = null;
let texturePhysicsInitPromise = null;
let texturePhysicsEntries = [];
let texturePhysicsAccumulator = 0;
let textureJoints = [];
let jointSelectionActive = false;
let jointFirstObject = null;
let jointSelectionTarget = "objects";
let selectedTextureObject = null;
let selectedTextureKey = "colorful";
let textureLibrary = new Map();
const physicsStep = 1 / 60;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function makeGroup() {
  if (currentGroup) scene.remove(currentGroup);
  currentGroup = new THREE.Group();
  scene.add(currentGroup);
  animationObjects = {};
  selectable = [];
  fallingTextureObjects = [];
}

function setCamera(position, target = new THREE.Vector3(0, 1, 0)) {
  camera.position.copy(position);
  controls.target.copy(target);
  controls.minDistance = 1;
  controls.maxDistance = 80;
  controls.update();
}

function setPanel(mode, status = descriptions[mode][2]) {
  titleText.textContent = descriptions[mode][0];
  descriptionText.textContent = descriptions[mode][1];
  statusText.textContent = status;
  resetButton.hidden = mode !== "physics";
  editorPanel.hidden = mode !== "textureLab";
  hint.textContent = mode === "textureLab"
    ? "Select object · Drag gizmo to transform · Drag empty space to orbit · Arrow keys move over scene, scroll panel over controls"
    : mode === "flow" || mode === "workspace"
      ? "Click an object · Drag to orbit · Scroll to zoom · Arrow keys to move"
      : mode === "physics"
      ? "Watch collisions · Drag to orbit · Scroll to zoom · Arrow keys to move"
      : "Drag to orbit · Scroll to zoom · Arrow keys to move";
}

function makeLabel(text, color = "#eaf0ff") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "rgba(16, 21, 31, 0.82)";
  context.beginPath();
  context.roundRect(8, 16, 496, 96, 22);
  context.fill();
  context.strokeStyle = "rgba(255,255,255,0.16)";
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = color;
  context.font = "600 34px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, 256, 65, 460);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(3.4, 0.85, 1);
  return sprite;
}

function addGrid(size = 24, divisions = 24) {
  const grid = new THREE.GridHelper(size, divisions, 0x48556d, 0x293345);
  grid.position.y = -0.02;
  currentGroup.add(grid);
}

function makeMammoth() {
  makeGroup();
  setCamera(new THREE.Vector3(8, 5, 9), new THREE.Vector3(0, 1.5, 0));
  setPanel("mammoth", "Loading mammoth model…");
  if (mammothModel) {
    currentGroup.add(mammothModel);
    fitModel(mammothModel);
    return;
  }
  if (mammothLoading) return;
  mammothLoading = true;
  new GLTFLoader().load(
    MAMMOTH_URL,
    (gltf) => {
      mammothLoading = false;
      mammothLoaded = true;
      mammothModel = gltf.scene;
      if (currentMode !== "mammoth") return;
      currentGroup.add(mammothModel);
      fitModel(mammothModel);
    },
    (event) => {
      if (currentMode === "mammoth" && event.total) {
        setPanel("mammoth", `Loading mammoth… ${Math.round(event.loaded / event.total * 100)}%`);
      }
    },
    (error) => {
      mammothLoading = false;
      console.error("Could not load the mammoth model:", error);
      if (currentMode === "mammoth") setPanel("mammoth", `Could not load ${MAMMOTH_URL}; check the model files and browser console.`);
    }
  );
}

function fitModel(model) {
  model.position.set(0, 0, 0);
  let bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= bounds.min.y;
  bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z, 1);
  const target = new THREE.Vector3(0, size.y * 0.45, 0);
  const fitHeight = maxDimension / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  const distance = Math.max(fitHeight, fitHeight / camera.aspect) * 1.6;
  setCamera(target.clone().add(new THREE.Vector3(1, 0.45, 1).normalize().multiplyScalar(distance)), target);
  camera.near = Math.max(distance / 1000, 0.01);
  camera.far = distance + maxDimension * 10;
  camera.updateProjectionMatrix();
  const grid = new THREE.GridHelper(maxDimension * 3, 30, 0x596273, 0x343b47);
  grid.position.y = 0.001;
  currentGroup.add(grid);
  setPanel("mammoth", "Drag to rotate · Scroll to zoom");
}

function makeDataScene() {
  makeGroup();
  setCamera(new THREE.Vector3(0, 12, 20), new THREE.Vector3(0, 2, 0));
  addGrid(30, 30);
  const bars = [];
  const count = 28;
  const radius = 7.5;
  const colors = [0x58d6c4, 0x65b8ff, 0x9d8cff, 0xf4a261];
  for (let i = 0; i < count; i++) {
    const angle = i / count * Math.PI * 2;
    const geometry = new THREE.BoxGeometry(0.48, 1, 0.48);
    const material = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.36, metalness: 0.18, emissive: colors[i % colors.length], emissiveIntensity: 0.08 });
    const bar = new THREE.Mesh(geometry, material);
    bar.position.set(Math.cos(angle) * radius, 0.5, Math.sin(angle) * radius);
    bar.rotation.y = -angle;
    currentGroup.add(bar);
    bars.push({ bar, phase: angle, base: 1.2 + (i % 5) * 0.38 });
  }
  const center = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.25, 48), new THREE.MeshStandardMaterial({ color: 0x202b3c, metalness: 0.35, roughness: 0.45 }));
  center.position.y = 0.12;
  currentGroup.add(center);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.045, 8, 64), new THREE.MeshBasicMaterial({ color: 0x8d7cff }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.29;
  currentGroup.add(ring);
  animationObjects.bars = bars;
  animationObjects.ring = ring;
}

function makeFlowScene() {
  makeGroup();
  setCamera(new THREE.Vector3(0, 7.5, 15), new THREE.Vector3(0, 1.5, 0));
  const nodes = [
    { id: "Request", detail: "The user's prompt enters the application.", position: new THREE.Vector3(-6, 1.2, 0), color: 0x57c7ff },
    { id: "Model", detail: "The model interprets the request and prepares a response.", position: new THREE.Vector3(-2, 3, 0), color: 0x9d8cff },
    { id: "Tool call", detail: "Optional: the model asks an external tool to perform a task.", position: new THREE.Vector3(2, 1.2, 0), color: 0xffb86b },
    { id: "Result", detail: "The tool result is returned to the model for follow-up.", position: new THREE.Vector3(5, 3, 0), color: 0x5ed9a6 },
    { id: "Answer", detail: "The completed answer is returned to the user.", position: new THREE.Vector3(8, 1.2, 0), color: 0xf184b6 },
  ];
  const paths = [];
  const nodeMeshes = [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 32, 24),
      new THREE.MeshStandardMaterial({ color: node.color, emissive: node.color, emissiveIntensity: 0.35, roughness: 0.28 })
    );
    sphere.position.copy(node.position);
    sphere.userData = { title: node.id, detail: node.detail };
    currentGroup.add(sphere);
    nodeMeshes.push(sphere);
    const label = makeLabel(node.id);
    label.position.copy(node.position).add(new THREE.Vector3(0, 1.12, 0));
    currentGroup.add(label);
    if (i < nodes.length - 1) {
      const next = nodes[i + 1];
      const curve = new THREE.CatmullRomCurve3([
        node.position.clone(),
        node.position.clone().lerp(next.position, 0.35).add(new THREE.Vector3(0, 0.8, 0)),
        node.position.clone().lerp(next.position, 0.72).add(new THREE.Vector3(0, 0.8, 0)),
        next.position.clone(),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.035, 8, false), new THREE.MeshBasicMaterial({ color: 0x7789aa, transparent: true, opacity: 0.62 }));
      currentGroup.add(tube);
      paths.push(curve);
    }
  }
  const particles = paths.map((curve, index) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshBasicMaterial({ color: nodes[index].color }));
    currentGroup.add(mesh);
    return { mesh, curve, offset: index * 0.27 };
  });
  selectable = nodeMeshes;
  animationObjects.particles = particles;
  addGrid(30, 30);
}

function makeWorkspaceScene() {
  makeGroup();
  setCamera(new THREE.Vector3(8, 8, 11), new THREE.Vector3(0, 1.4, 0));
  addGrid(20, 20);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11, 0.38, 6), new THREE.MeshStandardMaterial({ color: 0x273346, roughness: 0.72 }));
  floor.position.y = 0.15;
  currentGroup.add(floor);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(11.25, 0.08, 6.25), new THREE.MeshStandardMaterial({ color: 0x687b9c, metalness: 0.5, roughness: 0.4 }));
  edge.position.y = -0.06;
  currentGroup.add(edge);

  const items = [
    { name: "Prompt", detail: "A sample input card—the starting point for an AI interaction.", x: -3.5, z: -1.1, color: 0x58bfff, type: "card" },
    { name: "Context", detail: "A context card representing instructions or conversation history.", x: 0, z: -1.1, color: 0xa68cff, type: "card" },
    { name: "Response", detail: "A response card showing where generated text could appear.", x: 3.5, z: -1.1, color: 0x5ed9a6, type: "card" },
    { name: "Tool", detail: "A tool token for an action such as search, code, or another integration.", x: -1.8, z: 1.45, color: 0xffb86b, type: "token" },
    { name: "Memory", detail: "A small sample object for notes, saved state, or other app data.", x: 2, z: 1.45, color: 0xf184b6, type: "token" },
  ];
  const objects = [];
  for (const item of items) {
    let mesh;
    if (item.type === "card") {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.22, 1.55), new THREE.MeshStandardMaterial({ color: item.color, emissive: item.color, emissiveIntensity: 0.11, roughness: 0.42 }));
      mesh.position.set(item.x, 0.55, item.z);
    } else {
      mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), new THREE.MeshStandardMaterial({ color: item.color, emissive: item.color, emissiveIntensity: 0.14, metalness: 0.2, roughness: 0.34 }));
      mesh.position.set(item.x, 1.03, item.z);
    }
    mesh.userData = { title: item.name, detail: item.detail };
    currentGroup.add(mesh);
    const label = makeLabel(item.name);
    label.position.set(item.x, item.type === "card" ? 1.28 : 2.05, item.z);
    label.scale.set(2.3, 0.58, 1);
    currentGroup.add(label);
    objects.push(mesh);
  }
  selectable = objects;
  animationObjects.workspaceObjects = objects;
}

function makeCanvasTexture(name, draw, hasTransparency = false) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  draw(context, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.userData.hasTransparency = hasTransparency;
  texture.name = name;
  return texture;
}

function initializeTextureLibrary() {
  if (textureLibrary.size) return;
  textureLibrary.set("colorful", {
    label: "Color blocks",
    texture: makeCanvasTexture("Color blocks", (ctx, w, h) => {
      ctx.fillStyle = "#20b7a5"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f3b347"; ctx.fillRect(0, 0, w / 2, h / 2);
      ctx.fillStyle = "#9d75e8"; ctx.fillRect(w / 2, h / 2, w / 2, h / 2);
      ctx.fillStyle = "#f08091"; ctx.beginPath(); ctx.arc(w / 2, h / 2, 90, 0, Math.PI * 2); ctx.fill();
    }),
  });
  textureLibrary.set("checker", {
    label: "Checker",
    texture: makeCanvasTexture("Checker", (ctx, w) => {
      const tile = w / 8;
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        ctx.fillStyle = (x + y) % 2 ? "#e7edf7" : "#33435e";
        ctx.fillRect(x * tile, y * tile, tile, tile);
      }
    }),
  });
  textureLibrary.set("stripes", {
    label: "Stripes",
    texture: makeCanvasTexture("Stripes", (ctx, w, h) => {
      ctx.fillStyle = "#172033"; ctx.fillRect(0, 0, w, h);
      for (let x = -h; x < w; x += 90) {
        ctx.fillStyle = x % 180 ? "#59d6c4" : "#ffb86b";
        ctx.save(); ctx.translate(x, 0); ctx.rotate(-Math.PI / 4); ctx.fillRect(0, 0, 34, h * 2); ctx.restore();
      }
    }),
  });
  textureLibrary.set("sticker", {
    label: "Transparent star",
    texture: makeCanvasTexture("Transparent star PNG-style", (ctx, w) => {
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#fff2b2";
      ctx.lineWidth = 12;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 ? 82 : 190;
        const angle = -Math.PI / 2 + i * Math.PI / 5;
        const x = w / 2 + Math.cos(angle) * radius;
        const y = w / 2 + Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }, true),
  });
}

function texturePreviewUrl(texture) {
  const source = texture.image;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  try {
    context.drawImage(source, 0, 0, 64, 64);
    return canvas.toDataURL("image/png");
  } catch {
    return "";
  }
}

function renderTextureChoices() {
  const list = editorPanel.querySelector(".texture-list");
  list.replaceChildren();
  for (const [key, entry] of textureLibrary) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `texture-choice${key === selectedTextureKey ? " active" : ""}`;
    button.title = `Apply ${entry.label}`;
    const image = document.createElement("img");
    image.className = "texture-swatch";
    image.alt = "";
    image.src = texturePreviewUrl(entry.texture);
    const label = document.createElement("span");
    label.textContent = entry.label;
    button.append(image, label);
    button.addEventListener("click", () => {
      selectedTextureKey = key;
      renderTextureChoices();
      if (selectedTextureObject) applyTexture(selectedTextureObject, entry.texture);
    });
    list.appendChild(button);
  }
}

function applyTexture(object, texture) {
  if (!object || !texture) return;
  const material = object.material;
  material.map = texture;
  material.color.set(0xffffff);
  material.transparent = Boolean(texture.userData.hasTransparency);
  material.alphaTest = material.transparent ? 0.05 : 0;
  material.side = object.userData.shape === "plane" ? THREE.DoubleSide : THREE.FrontSide;
  material.needsUpdate = true;
  editorPanel.querySelector(".editor-status").textContent =
    `${object.userData.title} · applied ${texture.name}`;
}

const room = { halfSize: 10, wallThickness: 0.24, wallHeight: 10.4, doorWidth: 4.6, doorHeight: 4.2 };

function disposeTexturePhysicsWorld() {
  if (texturePhysicsWorld) texturePhysicsWorld.free();
  texturePhysicsWorld = null;
  textureRapier = null;
  texturePhysicsInitPromise = null;
  texturePhysicsEntries = [];
  texturePhysicsAccumulator = 0;
  textureJoints = [];
  jointSelectionActive = false;
  jointFirstObject = null;
  jointSelectionTarget = "objects";
}

function createTexturePhysicsWorld(RAPIER) {
  if (texturePhysicsWorld) return texturePhysicsWorld;
  texturePhysicsWorld = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  texturePhysicsWorld.timestep = physicsStep;

  const addFixedBox = (width, height, depth, x, y, z) => {
    const body = texturePhysicsWorld.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z)
    );
    texturePhysicsWorld.createCollider(
      RAPIER.ColliderDesc.cuboid(width / 2, height / 2, depth / 2)
        .setFriction(0.78)
        .setRestitution(0.05),
      body
    );
  };

  const edge = room.halfSize;
  const centerY = (room.wallHeight - 0.04) / 2;
  const wallHeight = room.wallHeight + 0.04;
  const doorHalf = room.doorWidth / 2;
  const sideWidth = edge - doorHalf;

  // Match the visible floor and walls, leaving the front doorway open.
  addFixedBox(edge * 2, 0.2, edge * 2, 0, -0.14, 0);
  addFixedBox(edge * 2, wallHeight, room.wallThickness, 0, centerY, -edge);
  addFixedBox(room.wallThickness, wallHeight, edge * 2, -edge, centerY, 0);
  addFixedBox(room.wallThickness, wallHeight, edge * 2, edge, centerY, 0);
  addFixedBox(sideWidth, wallHeight, room.wallThickness,
    -(doorHalf + sideWidth / 2), centerY, edge);
  addFixedBox(sideWidth, wallHeight, room.wallThickness,
    doorHalf + sideWidth / 2, centerY, edge);
  const lintelHeight = room.wallHeight - room.doorHeight;
  addFixedBox(room.doorWidth, lintelHeight, room.wallThickness, 0,
    room.doorHeight + lintelHeight / 2 - 0.04, edge);

  return texturePhysicsWorld;
}

function textureObjectColliderDesc(RAPIER, object) {
  const scale = object.scale;
  const shape = object.userData.shape;
  if (shape === "sphere") {
    return RAPIER.ColliderDesc.ball(0.52 * Math.max(scale.x, scale.y, scale.z));
  }
  const half = object.userData.halfExtents ?? new THREE.Vector3(0.55, 0.55, 0.55);
  return RAPIER.ColliderDesc.cuboid(
    half.x * scale.x,
    half.y * scale.y,
    half.z * scale.z
  );
}

function createTextureObjectPhysicsBody(RAPIER, object, released = false) {
  if (!texturePhysicsWorld || object.userData.rapierBody) return object.userData.rapierBody;
  const position = object.position;
  const rotation = object.quaternion;
  const scale = object.scale;
  // Unselected objects remain dynamic under gravity so collisions never leave them
  // suspended in mid-air. Selection switches them to kinematic while being edited.
  const body = texturePhysicsWorld.createRigidBody(
    RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z)
      .setRotation({ x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w })
  );
  body.setGravityScale(1, true);
  body.setLinearDamping(0.8);
  body.setAngularDamping(1.2);
  const collider = textureObjectColliderDesc(RAPIER, object)
    .setFriction(0.72)
    .setRestitution(0.12);
  object.userData.rapierCollider = texturePhysicsWorld.createCollider(collider, body);
  object.userData.rapierBody = body;
  object.userData.physicsScale = scale.clone();
  object.userData.physicsReleased = released;
  return body;
}

async function ensureTexturePhysicsReady(group = currentGroup) {
  if (texturePhysicsInitPromise) return texturePhysicsInitPromise;
  texturePhysicsInitPromise = (async () => {
    const RAPIER = await loadRapier();
    if (currentMode !== "textureLab" || currentGroup !== group) return null;
    textureRapier = RAPIER;
    const world = createTexturePhysicsWorld(RAPIER);
    for (const object of textureObjects) {
      createTextureObjectPhysicsBody(RAPIER, object);
      if (object === selectedTextureObject) setTextureObjectKinematic(object);
    }
    return { RAPIER, world };
  })();
  try {
    return await texturePhysicsInitPromise;
  } catch (error) {
    texturePhysicsInitPromise = null;
    throw error;
  }
}

function removeTextureJointsForObject(object) {
  for (let i = textureJoints.length - 1; i >= 0; i--) {
    const entry = textureJoints[i];
    if (entry.objectA !== object && entry.objectB !== object) continue;
    if (texturePhysicsWorld && entry.joint) {
      texturePhysicsWorld.removeImpulseJoint(entry.joint, true);
      if (entry.anchorBody) texturePhysicsWorld.removeRigidBody(entry.anchorBody);
    }
    currentGroup?.remove(entry.helper);
    entry.helper.geometry.dispose();
    entry.helper.material.dispose();
    textureJoints.splice(i, 1);
  }
}

function removeTextureObjectPhysicsBody(object) {
  removeTextureJointsForObject(object);
  const body = object?.userData?.rapierBody;
  if (body && texturePhysicsWorld) texturePhysicsWorld.removeRigidBody(body);
  if (object?.userData) {
    delete object.userData.rapierBody;
    delete object.userData.rapierCollider;
  }
  texturePhysicsEntries = texturePhysicsEntries.filter((entry) => entry.mesh !== object);
}

function localPointForObject(object, worldPoint) {
  return worldPoint.clone()
    .sub(object.position)
    .applyQuaternion(object.quaternion.clone().invert());
}

function makeJointData(RAPIER, type, objectA, objectB, worldAnchor, preferredAxis = null) {
  const anchorA = localPointForObject(objectA, worldAnchor);
  const anchorB = localPointForObject(objectB, worldAnchor);
  const axisWorld = preferredAxis?.clone() ?? (type === "prismatic"
    ? new THREE.Vector3(1, 0, 0)
    : new THREE.Vector3(0, 1, 0));
  const axisA = axisWorld.clone().applyQuaternion(objectA.quaternion.clone().invert());

  if (type === "fixed") {
    const worldFrame = objectA.quaternion.clone();
    const frameA = objectA.quaternion.clone().invert().multiply(worldFrame);
    const frameB = objectB.quaternion.clone().invert().multiply(worldFrame);
    return RAPIER.JointData.fixed(
      { x: anchorA.x, y: anchorA.y, z: anchorA.z },
      { x: frameA.x, y: frameA.y, z: frameA.z, w: frameA.w },
      { x: anchorB.x, y: anchorB.y, z: anchorB.z },
      { x: frameB.x, y: frameB.y, z: frameB.z, w: frameB.w }
    );
  }
  if (type === "revolute") {
    return RAPIER.JointData.revolute(
      { x: anchorA.x, y: anchorA.y, z: anchorA.z },
      { x: anchorB.x, y: anchorB.y, z: anchorB.z },
      { x: axisA.x, y: axisA.y, z: axisA.z }
    );
  }
  if (type === "spherical") {
    return RAPIER.JointData.spherical(
      { x: anchorA.x, y: anchorA.y, z: anchorA.z },
      { x: anchorB.x, y: anchorB.y, z: anchorB.z }
    );
  }
  return RAPIER.JointData.prismatic(
    { x: anchorA.x, y: anchorA.y, z: anchorA.z },
    { x: axisA.x, y: axisA.y, z: axisA.z },
    { x: anchorB.x, y: anchorB.y, z: anchorB.z }
  );
}

async function connectTextureObjects(objectA, objectB) {
  const type = editorPanel.querySelector(".joint-setup select").value;
  const jointStatus = editorPanel.querySelector(".joint-status");
  jointStatus.textContent = "Preparing physics joint…";
  try {
    const ready = await ensureTexturePhysicsReady();
    if (!ready || currentMode !== "textureLab" || !textureObjects.includes(objectA) || !textureObjects.includes(objectB)) {
      jointStatus.textContent = "Could not connect those objects; try again.";
      return;
    }
    const { RAPIER } = ready;
    constrainTextureObject(objectA);
    constrainTextureObject(objectB);
    const bodyA = objectA.userData.rapierBody ?? createTextureObjectPhysicsBody(RAPIER, objectA);
    const bodyB = objectB.userData.rapierBody ?? createTextureObjectPhysicsBody(RAPIER, objectB);
    for (const [object, body] of [[objectA, bodyA], [objectB, bodyB]]) {
      body.setTranslation({ x: object.position.x, y: object.position.y, z: object.position.z }, true);
      body.setRotation({ x: object.quaternion.x, y: object.quaternion.y, z: object.quaternion.z, w: object.quaternion.w }, true);
      body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
      body.setGravityScale(1, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      body.wakeUp();
    }
    const anchor = objectA.position.clone().add(objectB.position).multiplyScalar(0.5);
    const jointData = makeJointData(RAPIER, type, objectA, objectB, anchor);
    if (type === "prismatic") {
      jointData.limitsEnabled = true;
      jointData.limits = [-1.5, 1.5];
    }
    const joint = texturePhysicsWorld.createImpulseJoint(jointData, bodyA, bodyB, true);
    const positions = new Float32Array(6);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const colors = { fixed: 0x9d8cff, revolute: 0x59d6c4, spherical: 0xffb86b, prismatic: 0x58bfff };
    const helper = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: colors[type], linewidth: 2 }));
    helper.frustumCulled = false;
    currentGroup.add(helper);
    textureJoints.push({ joint, objectA, objectB, helper, type });
    selectTextureObject(null);
    const labels = { fixed: "Fixed", revolute: "Hinge", spherical: "Ball", prismatic: "Slider" };
    jointStatus.textContent = `${labels[type]} joint created. Both objects are now under Rapier physics.`;
    statusText.textContent = `${labels[type]} joint connected ${objectA.userData.title} and ${objectB.userData.title}.`;
  } catch (error) {
    console.error("Could not create Rapier joint:", error);
    jointStatus.textContent = "Joint creation failed; see the browser console.";
  }
}

async function attachTextureObjectToSurface(object) {
  const type = editorPanel.querySelector(".joint-setup select").value;
  const surface = editorPanel.querySelector("[data-attach-surface]").value;
  const jointStatus = editorPanel.querySelector(".joint-status");
  jointStatus.textContent = "Snapping object to the selected surface and preparing its joint…";

  try {
    const ready = await ensureTexturePhysicsReady();
    if (!ready || currentMode !== "textureLab" || !textureObjects.includes(object)) return;
    const { RAPIER } = ready;
    const edge = room.halfSize - room.wallThickness / 2;
    let bounds = getObjectBounds(object);

    // Snap the object's nearest face flush to the room surface before creating
    // the joint, so the solver starts from a valid, non-penetrating pose.
    if (surface === "floor") object.position.y += -0.04 - bounds.min.y;
    if (surface === "back") object.position.z += (-edge) - bounds.min.z;
    if (surface === "left") object.position.x += (-edge) - bounds.min.x;
    if (surface === "right") object.position.x += edge - bounds.max.x;
    constrainTextureObject(object);
    bounds = getObjectBounds(object);

    let anchor;
    let axis;
    if (surface === "floor") {
      anchor = new THREE.Vector3(object.position.x, -0.04, object.position.z);
      axis = type === "prismatic" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    } else if (surface === "back") {
      anchor = new THREE.Vector3(object.position.x, object.position.y, -edge);
      axis = type === "prismatic" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    } else if (surface === "left") {
      anchor = new THREE.Vector3(-edge, object.position.y, object.position.z);
      axis = type === "prismatic" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    } else {
      anchor = new THREE.Vector3(edge, object.position.y, object.position.z);
      axis = type === "prismatic" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    }

    let body = object.userData.rapierBody ?? createTextureObjectPhysicsBody(RAPIER, object);
    body.setTranslation({ x: object.position.x, y: object.position.y, z: object.position.z }, true);
    body.setRotation({ x: object.quaternion.x, y: object.quaternion.y, z: object.quaternion.z, w: object.quaternion.w }, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    body.setGravityScale(1, true);
    body.wakeUp();

    const anchorBody = texturePhysicsWorld.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(anchor.x, anchor.y, anchor.z)
    );
    const anchorEndpoint = { position: anchor.clone(), quaternion: new THREE.Quaternion() };
    const jointData = makeJointData(RAPIER, type, object, anchorEndpoint, anchor, axis);
    if (type === "prismatic") {
      jointData.limitsEnabled = true;
      jointData.limits = [-1.5, 1.5];
    }
    const joint = texturePhysicsWorld.createImpulseJoint(jointData, body, anchorBody, true);
    const positions = new Float32Array(6);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const colors = { fixed: 0x9d8cff, revolute: 0x59d6c4, spherical: 0xffb86b, prismatic: 0x58bfff };
    const helper = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: colors[type] }));
    helper.frustumCulled = false;
    currentGroup.add(helper);
    textureJoints.push({ joint, objectA: object, objectB: anchorEndpoint, anchorBody, helper, type });
    texturePhysicsEntries.push({ body, mesh: object });
    textureObjects = textureObjects.filter((item) => item !== object);
    selectable = textureObjects;
    object.userData.physicsReleased = true;
    object.userData.releasing = false;
    if (selectedTextureObject === object) selectTextureObject(null);
    transformControls.detach();
    const surfaceNames = { floor: "floor", back: "back wall", left: "left wall", right: "right wall" };
    const jointNames = { fixed: "Fixed", revolute: "Hinge", spherical: "Ball", prismatic: "Slider" };
    jointStatus.textContent = `${jointNames[type]} joint attached to the ${surfaceNames[surface]}. The object is now simulated by Rapier.`;
    statusText.textContent = `${object.userData.title} attached to the ${surfaceNames[surface]}.`;
  } catch (error) {
    console.error("Could not attach object to room surface:", error);
    jointStatus.textContent = "Surface attachment failed; see the browser console.";
  }
}

function finishJointSelection() {
  jointSelectionActive = false;
  jointFirstObject = null;
  jointSelectionTarget = "objects";
  editorPanel.querySelector('[data-action="joint-mode"]').classList.remove("active");
  editorPanel.querySelector('[data-action="joint-cancel"]').hidden = true;
}

function handleJointPick(object) {
  const jointStatus = editorPanel.querySelector(".joint-status");
  if (!textureObjects.includes(object)) {
    jointStatus.textContent = "Choose an editable object, not one already falling away.";
    return;
  }
  if (jointSelectionTarget === "surface") {
    finishJointSelection();
    attachTextureObjectToSurface(object);
    return;
  }
  if (!jointFirstObject) {
    jointFirstObject = object;
    selectTextureObject(object);
    jointStatus.textContent = `First: ${object.userData.title}. Now click the second object.`;
    return;
  }
  if (jointFirstObject === object) {
    jointStatus.textContent = "Choose a different second object.";
    return;
  }
  const first = jointFirstObject;
  finishJointSelection();
  connectTextureObjects(first, object);
}

function setTextureObjectKinematic(object) {
  const body = object?.userData?.rapierBody;
  if (!body || !textureRapier) return;
  body.setGravityScale(0, true);
  body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  body.setBodyType(textureRapier.RigidBodyType.KinematicPositionBased, true);
  body.setNextKinematicTranslation({ x: object.position.x, y: object.position.y, z: object.position.z });
  body.setNextKinematicRotation({ x: object.quaternion.x, y: object.quaternion.y, z: object.quaternion.z, w: object.quaternion.w });
}

function setTextureObjectEditableDynamic(object) {
  const body = object?.userData?.rapierBody;
  if (!body || !textureRapier) return;
  body.setTranslation({ x: object.position.x, y: object.position.y, z: object.position.z }, true);
  body.setRotation({ x: object.quaternion.x, y: object.quaternion.y, z: object.quaternion.z, w: object.quaternion.w }, true);
  body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  body.setBodyType(textureRapier.RigidBodyType.Dynamic, true);
  body.setGravityScale(1, true);
}

function reclaimTexturePhysicsObject(object) {
  const body = object?.userData?.rapierBody;
  if (!body || !object.userData.physicsReleased || !texturePhysicsWorld) return;
  const entryIndex = texturePhysicsEntries.findIndex((entry) => entry.mesh === object);
  if (entryIndex >= 0) texturePhysicsEntries.splice(entryIndex, 1);
  object.userData.physicsReleased = false;
  object.userData.releasing = false;
  if (!textureObjects.includes(object)) textureObjects.push(object);
  selectable = textureObjects;
  setTextureObjectKinematic(object);
}

async function releaseTextureObject(object) {
  if (!object || object.userData.releasing || object.userData.physicsReleased) return;
  object.userData.releasing = true;
  releaseButton.disabled = true;
  statusText.textContent = "Loading Rapier physics…";

  try {
    const ready = await ensureTexturePhysicsReady();
    if (!ready || currentMode !== "textureLab" || !textureObjects.includes(object)) {
      object.userData.releasing = false;
      releaseButton.disabled = !selectedTextureObject;
      return;
    }
    const { RAPIER } = ready;
    let body = object.userData.rapierBody;
    if (!body) body = createTextureObjectPhysicsBody(RAPIER, object);
    body.setTranslation({ x: object.position.x, y: object.position.y, z: object.position.z }, true);
    body.setRotation({ x: object.quaternion.x, y: object.quaternion.y, z: object.quaternion.z, w: object.quaternion.w }, true);
    body.setBodyType(RAPIER.RigidBodyType.Dynamic, true);
    body.setGravityScale(1, true);
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0.8, y: 0.3, z: -0.55 }, true);

    object.userData.releasing = false;
    object.userData.physicsReleased = true;
    textureObjects = textureObjects.filter((item) => item !== object);
    selectable = textureObjects;
    if (selectedTextureObject === object) selectTextureObject(null);
    transformControls.detach();
    texturePhysicsEntries.push({ body, mesh: object });
    statusText.textContent = `${object.userData.title} released · Rapier physics is active.`;
  } catch (error) {
    object.userData.releasing = false;
    releaseButton.disabled = !selectedTextureObject;
    console.error("Could not release object into Rapier physics:", error);
    statusText.textContent = "Rapier could not start; see the browser console.";
  }
}

function addRoomWall(width, height, depth, x, y, z) {
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      color: 0x63758e,
      roughness: 0.82,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  wall.position.set(x, y, z);
  currentGroup.add(wall);
  return wall;
}

function addTextureLabRoom() {
  const edge = room.halfSize;
  const centerY = (room.wallHeight - 0.04) / 2;
  const wallHeight = room.wallHeight + 0.04;
  const doorHalf = room.doorWidth / 2;
  const sideWidth = edge - doorHalf;

  // Back and side walls.
  addRoomWall(edge * 2, wallHeight, room.wallThickness, 0, centerY, -edge);
  addRoomWall(room.wallThickness, wallHeight, edge * 2, -edge, centerY, 0);
  addRoomWall(room.wallThickness, wallHeight, edge * 2, edge, centerY, 0);

  // The +Z wall has a centered doorway, with a solid lintel above it.
  addRoomWall(sideWidth, wallHeight, room.wallThickness, -(doorHalf + sideWidth / 2), centerY, edge);
  addRoomWall(sideWidth, wallHeight, room.wallThickness, doorHalf + sideWidth / 2, centerY, edge);
  const lintelHeight = room.wallHeight - room.doorHeight;
  addRoomWall(room.doorWidth, lintelHeight, room.wallThickness, 0,
    room.doorHeight + lintelHeight / 2 - 0.04, edge);
}

function getObjectBounds(object) {
  object.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(object);
}

function beginTextureObjectFall(object) {
  if (object.userData.falling) return;
  object.userData.falling = true;
  object.userData.fallVelocity = 0;
  removeTextureObjectPhysicsBody(object);
  textureObjects = textureObjects.filter((item) => item !== object);
  selectable = textureObjects;
  if (selectedTextureObject === object) selectTextureObject(null);
  transformControls.detach();
  fallingTextureObjects.push(object);
  statusText.textContent = `${object.userData.title} fell through the doorway.`;
}

function constrainTextureObject(object) {
  if (!object || object.userData.falling) return;
  const edge = room.halfSize - room.wallThickness / 2;
  let bounds = getObjectBounds(object);

  // The floor supports objects while they remain inside the room.
  if (bounds.min.y < -0.04) object.position.y += -0.04 - bounds.min.y;
  bounds = getObjectBounds(object);
  if (bounds.max.y > room.wallHeight) object.position.y -= bounds.max.y - room.wallHeight;
  bounds = getObjectBounds(object);

  // Side and back walls are solid. Keep the object's full bounds on the inside.
  if (bounds.min.x < -edge) object.position.x += -edge - bounds.min.x;
  if (bounds.max.x > edge) object.position.x -= bounds.max.x - edge;
  bounds = getObjectBounds(object);
  if (bounds.min.z < -edge) object.position.z += -edge - bounds.min.z;
  bounds = getObjectBounds(object);

  // The front wall blocks objects unless their complete footprint fits the doorway.
  const doorFits = bounds.min.x >= -room.doorWidth / 2
    && bounds.max.x <= room.doorWidth / 2
    && bounds.max.y <= room.doorHeight;
  const wallInnerFace = edge - room.wallThickness / 2;
  if (bounds.max.z > wallInnerFace && !doorFits) {
    object.position.z -= bounds.max.z - wallInnerFace;
    bounds = getObjectBounds(object);
  }

  // Once fully beyond the doorway, detach it and let it fall away.
  if (doorFits && bounds.min.z > edge + room.wallThickness / 2) {
    beginTextureObjectFall(object);
  }
}

transformControls.addEventListener("objectChange", () => {
  if (currentMode === "textureLab" && transformControls.object) {
    const object = transformControls.object;
    constrainTextureObject(object);
    let body = object.userData.rapierBody;
    if (body && !object.userData.physicsReleased) {
      const physicsScale = object.userData.physicsScale;
      if (physicsScale && !physicsScale.equals(object.scale)) {
        const oldCollider = object.userData.rapierCollider;
        if (oldCollider) texturePhysicsWorld.removeCollider(oldCollider, true);
        object.userData.rapierCollider = texturePhysicsWorld.createCollider(
          textureObjectColliderDesc(textureRapier, object)
            .setFriction(0.72)
            .setRestitution(0.12),
          body
        );
        object.userData.physicsScale = object.scale.clone();
      }
      body.setNextKinematicTranslation({ x: object.position.x, y: object.position.y, z: object.position.z });
      body.setNextKinematicRotation({ x: object.quaternion.x, y: object.quaternion.y, z: object.quaternion.z, w: object.quaternion.w });
    }
  }
});

function selectTextureObject(object) {
  const previous = selectedTextureObject;
  if (previous && previous !== object && !previous.userData.physicsReleased) {
    setTextureObjectEditableDynamic(previous);
  }
  if (object?.userData?.physicsReleased) reclaimTexturePhysicsObject(object);
  else if (object) setTextureObjectKinematic(object);
  selectedTextureObject = object;
  releaseButton.disabled = !object || object.userData.releasing || object.userData.physicsReleased;
  if (currentMode === "textureLab" && transformControls.enabled && object) {
    transformControls.attach(object);
  } else {
    transformControls.detach();
  }
  for (const item of textureObjects) {
    item.material.emissiveIntensity = item === object ? 0.32 : 0.04;
  }
  const status = editorPanel.querySelector(".editor-status");
  status.textContent = object ? `Selected: ${object.userData.title}` : "No object selected.";
  if (object) {
    titleText.textContent = object.userData.title;
    descriptionText.textContent = "Choose an image or material from the panel to apply it.";
    statusText.textContent = "Selected object · texture changes apply immediately";
  }
}

function addTextureObject(shape) {
  const dimensions = {
    box: [1.05, 1.05, 1.05],
    beam: [1.55, 0.42, 0.42],
    plank: [1.5, 0.24, 0.78],
    plane: [1.2, 1.2, 0.12],
  };
  const size = dimensions[shape] ?? [1.05, 1.05, 1.05];
  const geometry = shape === "sphere"
    ? new THREE.SphereGeometry(0.52, 32, 24)
    : shape === "plane"
      ? new THREE.BoxGeometry(...size)
      : new THREE.BoxGeometry(...size);
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52, metalness: 0.04, side: shape === "plane" ? THREE.DoubleSide : THREE.FrontSide });
  const object = new THREE.Mesh(geometry, material);
  const index = textureObjects.length;
  const starterPositions = [
    [-2.65, 0.54, 0.0], [-1.25, 0.53, 0.0], [0.15, 0.21, 0.0],
    [1.75, 0.12, 0.0], [0.1, 1.3, -2.2],
  ];
  const position = starterPositions[index] ?? [((index % 5) - 2) * 1.8, 1.1, Math.floor(index / 5) * 1.8 - 2];
  object.position.set(...position);
  if (shape === "plane") object.rotation.y = -0.18;
  object.userData = {
    title: `${shape[0].toUpperCase()}${shape.slice(1)} ${index + 1}`,
    shape,
    halfExtents: new THREE.Vector3(size[0] / 2, size[1] / 2, size[2] / 2),
  };
  currentGroup.add(object);
  textureObjects.push(object);
  selectable = textureObjects;
  if (textureRapier && texturePhysicsWorld) createTextureObjectPhysicsBody(textureRapier, object);
  selectTextureObject(object);
  applyTexture(object, textureLibrary.get(selectedTextureKey)?.texture);
}

function makeTextureLabScene() {
  makeGroup();
  transformControls.enabled = true;
  textureObjects = [];
  selectedTextureObject = null;
  initializeTextureLibrary();
  renderTextureChoices();
  editorPanel.hidden = false;
  setCamera(new THREE.Vector3(8, 7, -8), new THREE.Vector3(0, 1, 0));
  addGrid(20, 20);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: 0x1b2432, roughness: 0.9, side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.04;
  currentGroup.add(floor);
  addTextureLabRoom();
  const axisMarker = new THREE.AxesHelper(2.2);
  axisMarker.position.set(-7.6, 0.03, -7.6);
  currentGroup.add(axisMarker);
  const axisLabels = [
    ["X", new THREE.Vector3(-5.0, 0.12, -7.6), "#ff5b5b"],
    ["Y", new THREE.Vector3(-7.6, 2.45, -7.6), "#62e58a"],
    ["Z", new THREE.Vector3(-7.6, 0.12, -5.0), "#58aaff"],
  ];
  for (const [labelText, position, color] of axisLabels) {
    const label = makeLabel(labelText, color);
    label.position.copy(position);
    label.scale.set(0.9, 0.25, 1);
    currentGroup.add(label);
  }
  addTextureObject("box");
  addTextureObject("sphere");
  addTextureObject("beam");
  addTextureObject("plank");
  addTextureObject("plane");
  selectTextureObject(null);
  setPanel("textureLab", "Initializing Rapier colliders for all objects…");
  const group = currentGroup;
  ensureTexturePhysicsReady(group).then((ready) => {
    if (ready && currentMode === "textureLab" && currentGroup === group) {
      statusText.textContent = "Objects are solid · select, transform, or let go with Rapier.";
    }
  }).catch((error) => {
    console.error("Could not initialize texture scene physics:", error);
    if (currentMode === "textureLab" && currentGroup === group) {
      statusText.textContent = "Rapier initialization failed; see the browser console.";
    }
  });
}

for (const button of editorPanel.querySelectorAll("[data-shape]")) {
  button.addEventListener("click", () => addTextureObject(button.dataset.shape));
}
editorPanel.querySelector('[data-action="joint-mode"]').addEventListener("click", () => {
  jointSelectionActive = true;
  jointFirstObject = null;
  jointSelectionTarget = "objects";
  selectTextureObject(null);
  editorPanel.querySelector('[data-action="joint-mode"]').classList.add("active");
  editorPanel.querySelector('[data-action="joint-cancel"]').hidden = false;
  editorPanel.querySelector(".joint-status").textContent = "Click the first object, then click the second.";
});
editorPanel.querySelector('[data-action="attach-room"]').addEventListener("click", () => {
  jointSelectionActive = true;
  jointFirstObject = null;
  jointSelectionTarget = "surface";
  selectTextureObject(null);
  editorPanel.querySelector('[data-action="joint-mode"]').classList.add("active");
  editorPanel.querySelector('[data-action="joint-cancel"]').hidden = false;
  const surface = editorPanel.querySelector("[data-attach-surface]").selectedOptions[0].textContent.replace(/^Attach to /, "");
  editorPanel.querySelector(".joint-status").textContent = `Click an object to attach it to the ${surface.toLowerCase()}.`;
});
editorPanel.querySelector('[data-action="joint-cancel"]').addEventListener("click", () => {
  finishJointSelection();
  editorPanel.querySelector(".joint-status").textContent = "Joint connection cancelled.";
});
editorPanel.querySelector('[data-action="remove"]').addEventListener("click", () => {
  if (!selectedTextureObject) return;
  removeTextureObjectPhysicsBody(selectedTextureObject);
  currentGroup.remove(selectedTextureObject);
  selectedTextureObject.geometry.dispose();
  selectedTextureObject.material.dispose();
  textureObjects = textureObjects.filter((item) => item !== selectedTextureObject);
  selectable = textureObjects;
  selectTextureObject(null);
});
editorPanel.querySelector('[data-action="clear"]').addEventListener("click", () => {
  for (const object of textureObjects) {
    removeTextureObjectPhysicsBody(object);
    currentGroup.remove(object);
    object.geometry.dispose();
    object.material.dispose();
  }
  for (const object of fallingTextureObjects) {
    currentGroup.remove(object);
    object.geometry.dispose();
    object.material.dispose();
  }
  for (const { mesh } of [...texturePhysicsEntries]) {
    removeTextureObjectPhysicsBody(mesh);
    currentGroup.remove(mesh);
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  texturePhysicsEntries = [];
  fallingTextureObjects = [];
  textureObjects = [];
  selectable = [];
  selectTextureObject(null);
});
const uploadDebug = editorPanel.querySelector(".upload-debug");
function reportUploadDebug(stage, details = {}) {
  const lines = [`${new Date().toLocaleTimeString()} · ${stage}`];
  for (const [key, value] of Object.entries(details)) {
    lines.push(`${key}: ${typeof value === "string" ? value : JSON.stringify(value)}`);
  }
  uploadDebug.textContent = lines.join("\n");
  console.info("Texture upload diagnostics:", { stage, ...details });
}

editorPanel.querySelector('input[type="file"]').addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  const details = {
    name: file.name,
    type: file.type || "(not provided)",
    sizeBytes: file.size,
    lastModified: file.lastModified ? new Date(file.lastModified).toISOString() : "(not provided)",
    pageProtocol: location.protocol,
  };
  statusText.textContent = `Inspecting ${file.name}…`;
  reportUploadDebug("File selected", details);

  let bytes;
  try {
    bytes = await file.arrayBuffer();
    const prefix = [...new Uint8Array(bytes.slice(0, 16))]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join(" ");
    details.readBytes = bytes.byteLength;
    details.first16BytesHex = prefix || "(empty file)";
    reportUploadDebug("File contents readable", details);
  } catch (error) {
    details.readError = error?.message ?? String(error);
    reportUploadDebug("FAILED: could not read selected file", details);
    statusText.textContent = "The selected file could not be read; see upload diagnostics.";
    event.target.value = "";
    return;
  }

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      details.decodePreflight = "passed";
      details.imageSize = `${bitmap.width} × ${bitmap.height}`;
      bitmap.close();
      reportUploadDebug("Browser image-decode preflight passed", details);
    } catch (error) {
      details.decodePreflight = `failed: ${error?.message ?? String(error)}`;
      reportUploadDebug("Image-decode preflight failed; trying Three.js loader anyway", details);
    }
  } else {
    details.decodePreflight = "createImageBitmap unavailable in this browser";
    reportUploadDebug("Skipping image-decode preflight", details);
  }

  let url;
  try {
    url = URL.createObjectURL(file);
    details.objectUrl = url;
    reportUploadDebug("Created temporary object URL; loading with Three.js", details);
  } catch (error) {
    details.objectUrlError = error?.message ?? String(error);
    reportUploadDebug("FAILED: could not create temporary object URL", details);
    statusText.textContent = "Could not create a temporary image URL; see upload diagnostics.";
    event.target.value = "";
    return;
  }

  let urlRevoked = false;
  const revokeUrl = () => {
    if (!urlRevoked) {
      URL.revokeObjectURL(url);
      urlRevoked = true;
    }
  };

  try {
    new THREE.TextureLoader().load(url, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.name = file.name;
      texture.userData.hasTransparency = file.type === "image/png" || file.type === "image/webp";
      textureLibrary.set(`upload-${Date.now()}`, { label: file.name, texture });
      selectedTextureKey = [...textureLibrary.keys()].at(-1);
      renderTextureChoices();
      if (selectedTextureObject) applyTexture(selectedTextureObject, texture);
      details.textureSize = `${texture.image?.naturalWidth ?? texture.image?.width ?? "?"} × ${texture.image?.naturalHeight ?? texture.image?.height ?? "?"}`;
      reportUploadDebug("SUCCESS: Three.js loaded image texture", details);
      statusText.textContent = `Loaded ${file.name}${selectedTextureObject ? " and applied it" : "; select an object to apply it"}.`;
      revokeUrl();
    }, undefined, (error) => {
      details.loaderError = error?.message ?? error?.type ?? String(error);
      details.failedImageSource = error?.target?.src ?? error?.target?.currentSrc ?? url;
      console.error("Could not load image texture:", { error, file: details, objectUrl: url });
      reportUploadDebug("FAILED: Three.js could not decode/load image", details);
      statusText.textContent = "Could not load that image; see upload diagnostics and Console.";
      revokeUrl();
    });
  } catch (error) {
    details.loaderException = error?.message ?? String(error);
    reportUploadDebug("FAILED: Three.js loader threw an exception", details);
    statusText.textContent = "Three.js could not start loading the image; see diagnostics.";
    revokeUrl();
  }

  event.target.value = "";
});

async function loadRapier() {
  if (!rapierModulePromise) {
    rapierModulePromise = (async () => {
      const module = await import("@dimforge/rapier3d-compat");
      const RAPIER = module.default;
      await RAPIER.init();
      return RAPIER;
    })();
  }
  return rapierModulePromise;
}

function disposePhysicsWorld() {
  if (physicsWorld) physicsWorld.free();
  physicsWorld = null;
  physicsBodies = [];
  for (const material of physicsBoxes) material.dispose();
  physicsBoxes = [];
  physicsBoxGeometry?.dispose();
  physicsBoxGeometry = null;
  physicsAccumulator = 0;
}

async function makePhysicsScene() {
  makeGroup();
  const group = currentGroup;
  setCamera(new THREE.Vector3(13, 12, 17), new THREE.Vector3(0, 4, 0));
  addGrid(28, 28);
  setPanel("physics", "Loading Rapier physics engine…");

  try {
    const RAPIER = await loadRapier();
    if (currentMode !== "physics" || currentGroup !== group) return;

    physicsWorld = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    physicsWorld.timestep = physicsStep;

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.5, 24),
      new THREE.MeshStandardMaterial({ color: 0x273346, roughness: 0.78 })
    );
    floor.position.y = -0.25;
    group.add(floor);

    const floorBody = physicsWorld.createRigidBody(
      RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.25, 0)
    );
    physicsWorld.createCollider(RAPIER.ColliderDesc.cuboid(12, 0.25, 12), floorBody);

    physicsBoxGeometry = new THREE.BoxGeometry(0.82, 0.82, 0.82);
    physicsBoxes = [0x58bfff, 0x9d8cff, 0x5ed9a6, 0xffb86b, 0xf184b6].map(
      (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.08 })
    );

    populatePhysicsStack(RAPIER);
    setPanel("physics", "Boxes dropping from above · click “Drop a fresh stack” to replay");
  } catch (error) {
    console.error("Could not initialize Rapier:", error);
    if (currentMode === "physics") {
      setPanel("physics", "Rapier failed to load. Run npm install @dimforge/rapier3d-compat, then restart Vite.");
    }
  }
}

function populatePhysicsStack(RAPIER) {
  if (!physicsWorld || !currentGroup) return;
  for (const entry of physicsBodies) {
    physicsWorld.removeRigidBody(entry.body);
    currentGroup.remove(entry.mesh);
  }
  physicsBodies = [];
  physicsAccumulator = 0;

  // Start the boxes well above the floor, spread out and already spinning,
  // so gravity and collisions visibly send them tumbling into a loose pile.
  const columns = 4;
  const layers = 4;
  for (let layer = 0; layer < layers; layer++) {
    for (let row = 0; row < columns; row++) {
      for (let column = 0; column < columns; column++) {
        const x = (column - 1.5) * 1.25 + (Math.random() - 0.5) * 0.35;
        const z = (row - 1.5) * 1.25 + (Math.random() - 0.5) * 0.35;
        const y = 5 + layer * 1.35 + Math.random() * 0.5;
        const euler = new THREE.Euler(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        );
        const rotation = new THREE.Quaternion().setFromEuler(euler);
        const body = physicsWorld.createRigidBody(
          RAPIER.RigidBodyDesc.dynamic()
            .setTranslation(x, y, z)
            .setRotation({ x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w })
        );
        body.setLinvel(
          { x: (Math.random() - 0.5) * 1.5, y: 0, z: (Math.random() - 0.5) * 1.5 },
          true
        );
        body.setAngvel(
          { x: (Math.random() - 0.5) * 5, y: (Math.random() - 0.5) * 5, z: (Math.random() - 0.5) * 5 },
          true
        );
        physicsWorld.createCollider(
          RAPIER.ColliderDesc.cuboid(0.41, 0.41, 0.41)
            .setRestitution(0.22)
            .setFriction(0.68),
          body
        );
        const material = physicsBoxes[(layer + row + column) % physicsBoxes.length];
        const mesh = new THREE.Mesh(physicsBoxGeometry, material);
        mesh.position.set(x, y, z);
        mesh.quaternion.copy(rotation);
        currentGroup.add(mesh);
        physicsBodies.push({ body, mesh });
      }
    }
  }
}

resetButton.addEventListener("click", () => {
  if (!physicsWorld) return;
  loadRapier().then((RAPIER) => populatePhysicsStack(RAPIER));
});

function selectObject(object) {
  if (!object?.userData?.title) return;
  if (currentMode === "textureLab") {
    selectTextureObject(object);
    return;
  }
  titleText.textContent = object.userData.title;
  descriptionText.textContent = object.userData.detail;
  statusText.textContent = "Selected in the 3D scene";
  for (const item of selectable) {
    const base = item.userData.baseColor;
    if (base && item.material) item.material.emissiveIntensity = item === object ? 0.42 : 0.12;
  }
  if (object.material && !object.userData.baseColor) {
    object.userData.baseColor = object.material.emissive?.getHex?.() ?? 0xffffff;
    object.material.emissiveIntensity = 0.42;
  }
}

function switchMode(mode) {
  if (currentMode === "physics") disposePhysicsWorld();
  if (currentMode === "textureLab") {
    finishJointSelection();
    disposeTexturePhysicsWorld();
  }
  transformControls.detach();
  transformControls.enabled = false;
  controls.enabled = true;
  currentMode = mode;
  for (const button of nav.querySelectorAll("button")) {
    button.classList.toggle("active", button.dataset.mode === mode);
    button.setAttribute("aria-pressed", button.dataset.mode === mode ? "true" : "false");
  }
  setPanel(mode);
  if (mode === "mammoth") makeMammoth();
  if (mode === "data") makeDataScene();
  if (mode === "flow") makeFlowScene();
  if (mode === "workspace") makeWorkspaceScene();
  if (mode === "physics") makePhysicsScene();
  if (mode === "textureLab") makeTextureLabScene();
}

for (const [id, label] of modes) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.mode = id;
  button.addEventListener("click", () => switchMode(id));
  nav.appendChild(button);
}

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (transformControls.dragging || transformControls.axis) return;
  const pickTargets = currentMode === "textureLab"
    ? [...textureObjects, ...texturePhysicsEntries.map((entry) => entry.mesh)]
    : selectable;
  if (!pickTargets.length) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(pickTargets, false)[0];
  if (hit) {
    if (currentMode === "textureLab" && jointSelectionActive) handleJointPick(hit.object);
    else selectObject(hit.object);
  }
});

function animate(time) {
  const seconds = time * 0.001;
  const frameDelta = previousFrameTime === 0 ? 1 / 60 : Math.min((time - previousFrameTime) / 1000, 0.05);
  moveCameraWithArrowKeys(frameDelta);
  controls.update();
  if (currentMode === "physics" && physicsWorld) {
    const delta = previousFrameTime === 0 ? physicsStep : Math.min((time - previousFrameTime) / 1000, 0.05);
    physicsAccumulator = Math.min(physicsAccumulator + delta, physicsStep * 5);
    let steps = 0;
    while (physicsAccumulator >= physicsStep && steps < 5) {
      physicsWorld.step();
      physicsAccumulator -= physicsStep;
      steps++;
    }
    for (const { body, mesh } of physicsBodies) {
      const position = body.translation();
      const rotation = body.rotation();
      mesh.position.set(position.x, position.y, position.z);
      mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    }
  }
  if (currentMode === "textureLab" && texturePhysicsWorld) {
    texturePhysicsAccumulator = Math.min(texturePhysicsAccumulator + frameDelta, physicsStep * 5);
    let steps = 0;
    while (texturePhysicsAccumulator >= physicsStep && steps < 5) {
      texturePhysicsWorld.step();
      texturePhysicsAccumulator -= physicsStep;
      steps++;
    }
    // Keep unselected editor meshes in sync with their dynamic Rapier bodies.
    for (const object of textureObjects) {
      if (object === selectedTextureObject) continue;
      const body = object.userData.rapierBody;
      if (!body) continue;
      const position = body.translation();
      const rotation = body.rotation();
      object.position.set(position.x, position.y, position.z);
      object.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    }
    for (let i = texturePhysicsEntries.length - 1; i >= 0; i--) {
      const { body, mesh } = texturePhysicsEntries[i];
      const position = body.translation();
      const rotation = body.rotation();
      mesh.position.set(position.x, position.y, position.z);
      mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
      if (position.y < -8 || position.z > room.halfSize + 7) {
        removeTextureObjectPhysicsBody(mesh);
        currentGroup.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
        statusText.textContent = `${mesh.userData.title} fell away and was removed from the scene.`;
      }
    }
    for (const { objectA, objectB, helper } of textureJoints) {
      const positions = helper.geometry.attributes.position;
      positions.setXYZ(0, objectA.position.x, objectA.position.y, objectA.position.z);
      positions.setXYZ(1, objectB.position.x, objectB.position.y, objectB.position.z);
      positions.needsUpdate = true;
      helper.geometry.computeBoundingSphere();
    }
  }
  if (currentMode === "textureLab") {
    for (let i = fallingTextureObjects.length - 1; i >= 0; i--) {
      const object = fallingTextureObjects[i];
      object.userData.fallVelocity += 9.81 * frameDelta;
      object.position.y -= object.userData.fallVelocity * frameDelta;
      if (object.position.y < -8) {
        object.parent?.remove(object);
        object.geometry.dispose();
        object.material.dispose();
        fallingTextureObjects.splice(i, 1);
      }
    }
  }
  previousFrameTime = time;
  if (currentMode === "data" && animationObjects.bars) {
    for (const { bar, phase, base } of animationObjects.bars) {
      const height = base + 1.45 * (0.5 + 0.5 * Math.sin(seconds * 1.35 + phase * 2.1));
      bar.scale.y = height;
      bar.position.y = height / 2;
    }
    if (animationObjects.ring) animationObjects.ring.rotation.z = seconds * 0.22;
  }
  if (currentMode === "flow" && animationObjects.particles) {
    for (const { mesh, curve, offset } of animationObjects.particles) {
      const t = (seconds * 0.22 + offset) % 1;
      mesh.position.copy(curve.getPoint(t));
    }
  }
  if (currentMode === "workspace" && animationObjects.workspaceObjects) {
    animationObjects.workspaceObjects.forEach((object, index) => {
      if (object.geometry.type === "DodecahedronGeometry") {
        object.rotation.y = seconds * 0.35 + index;
        object.position.y = 1.03 + Math.sin(seconds * 1.2 + index) * 0.12;
      }
    });
  }
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

switchMode("mammoth");
