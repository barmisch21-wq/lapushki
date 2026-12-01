import {
  AgXToneMapping, Color, DirectionalLight, HemisphereLight, OrthographicCamera,
  PCFShadowMap, Scene, Vector3, WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const sizes = { eye: .094, nose: .078, mouth: .097, hand: .158, foot: .155, head: .33, girl: .32 };
const hitOrder = ["eye", "nose", "mouth", "hand", "foot", "head", "girl"];
const twoSided = new Set(["eye", "hand", "foot"]);
const titleCase = key => key[0].toUpperCase() + key.slice(1);
const hump = value => value <= 0 || value >= 1 ? 0 : Math.sin(Math.PI * value) ** 2;

export async function createStage(canvas, context, onFrame, onLost) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scene: model } = await loader.loadAsync(new URL("./mila.glb", import.meta.url).href);
  const scene = new Scene();
  scene.background = new Color("#f4e5c8");
  scene.add(model);
  const bones = Object.fromEntries(["Body", "Head", "Mouth", "Nose", "EyeL", "EyeR", "ArmL", "ArmR",
    "ElbowL", "ElbowR", "HandL", "HandR", "LegL", "LegR"].map(name => [name, model.getObjectByName(name)]));
  if (Object.values(bones).some(bone => !bone)) throw new Error("Mila is missing a joint.");
  const baseline = Object.fromEntries(Object.entries(bones).map(([name, node]) => [name, node.rotation.clone()]));
  const anchors = new Map();
  for (const part of hitOrder) {
    for (const side of twoSided.has(part) ? ["L", "R"] : [""]) {
      anchors.set(part + side, part === "girl" ? bones.Body : model.getObjectByName("Tap" + titleCase(part) + side));
    }
  }

  model.traverse(object => {
    if (!object.isMesh) return;
    object.receiveShadow = true;
    object.castShadow = !["Sand floor", "Back wall"].includes(object.name);
  });
  scene.add(new HemisphereLight("#fff8e8", "#b5c5b4", 2.05));
  const sun = new DirectionalLight("#ffefda", 2.7);
  sun.position.set(-3.4, 5.7, 4.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left:-2.4, right:2.4, top:2.7, bottom:-2.7, near:.5, far:13 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.00025;
  sun.shadow.normalBias = .014;
  sun.shadow.radius = 2;
  scene.add(sun);
  const bounced = new DirectionalLight("#d9efff", .52);
  bounced.position.set(4, 2.9, 1);
  scene.add(bounced);

  const camera = new OrthographicCamera(-2.2, 2.2, 1.672, -1.672, .1, 25);
  camera.position.set(.38, 2.7, 7);
  camera.lookAt(0, 1.23, 0);
  camera.updateMatrixWorld();
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.45));
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = 1.26;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const projected = new Vector3();
  const started = performance.now();
  let reaction;
  let frame;
  let visible = true;
  let lost = false;
  let lastFrame = -Infinity;
  let width = 0;
  let height = 0;

  function point(part, side = "R") {
    const anchor = anchors.get(part + (twoSided.has(part) ? side : ""));
    if (!anchor || !width || !height) return null;
    if (part === "girl") anchor.localToWorld(projected.set(0, .38, .24));
    else anchor.getWorldPosition(projected);
    projected.project(camera);
    return { x: (.5 + projected.x / 2) * width, y: (.5 - projected.y / 2) * height };
  }

  function hit(x, y) {
    for (const keys of [hitOrder.slice(0, 5), hitOrder.slice(5)]) {
      let closest;
      let distance = 1;
      for (const part of keys) {
        for (const side of twoSided.has(part) ? ["L", "R"] : ["R"]) {
          const position = point(part, side);
          if (!position) continue;
          const radius = Math.max(13, sizes[part] * width / 4.4);
          const score = Math.hypot(x - position.x, y - position.y) / radius;
          if (score < distance) {
            closest = { part, side };
            distance = score;
          }
        }
      }
      if (closest) return closest;
    }
    return null;
  }

  function pose(now) {
    const elapsed = (now - started) / 1000;
    const p = reaction ? Math.max(0, (now - reaction.at) / reaction.duration) : 1;
    const active = reaction && p < 1 && !reduced.matches;
    const weight = active ? hump(p) : 0;
    const idle = reduced.matches ? 0 : .013 * Math.sin(elapsed * 2.1);
    for (const [name, node] of Object.entries(bones)) node.rotation.copy(baseline[name]);
    bones.Body.rotation.z += idle;
    bones.Head.rotation.z -= idle * .82;
    bones.Head.rotation.y += idle * 1.15;
    const blink = reduced.matches ? 0 : hump((elapsed % 4.7 - 3.5) / .19);
    const wink = active && reaction.part === "eye" ? hump((p - .22) / .26) : 0;
    bones.EyeL.scale.y = Math.max(.1, 1 - Math.max(blink, reaction?.side === "L" ? wink : 0) * .91);
    bones.EyeR.scale.y = Math.max(.1, 1 - Math.max(blink, reaction?.side !== "L" ? wink : 0) * .91);
    bones.Nose.scale.setScalar(1);
    bones.Mouth.scale.y = .68;
    if (!active) return;

    switch (reaction.part) {
      case "girl":
      case "head":
        bones.Head.rotation.x += .26 * weight * Math.sin(p * 9.3);
        bones.Head.rotation.z += .115 * weight;
        break;
      case "eye":
        bones.Head.rotation.z += (reaction.side === "R" ? -.10 : .10) * weight;
        break;
      case "nose":
        bones.Nose.scale.setScalar(1 + .23 * weight);
        bones.Head.rotation.y += .11 * weight * Math.sin(p * 14);
        break;
      case "mouth":
        bones.Mouth.scale.y += 1.55 * weight * (.4 + .6 * Math.sin(p * 14.5) ** 2);
        bones.Head.rotation.x -= .10 * weight;
        break;
      case "hand": {
        const side = reaction.side;
        const sign = side === "L" ? -1 : 1;
        const raise = Math.min(1, p / .23, (1 - p) / .25);
        const smooth = raise * raise * (3 - 2 * raise);
        bones["Arm" + side].rotation.z += sign * 1.61 * smooth;
        bones["Arm" + side].rotation.x -= .47 * smooth;
        bones["Elbow" + side].rotation.z += sign * .52 * smooth;
        bones["Hand" + side].rotation.z += .36 * smooth * Math.sin(p * 28);
        bones.Body.rotation.z -= sign * .045 * weight;
        break;
      }
      case "foot": {
        const sign = reaction.side === "L" ? -1 : 1;
        bones["Leg" + reaction.side].rotation.x -= .36 * weight;
        bones.Body.rotation.z -= sign * .048 * weight;
        bones.Head.rotation.x += .095 * weight;
        break;
      }
    }
    const progress = Math.min(p * reaction.duration / 165, 1);
    if (progress < 1) {
      const mix = progress * progress * (3 - 2 * progress);
      for (const [node, previous, scale] of reaction.from) {
        node.rotation.set(
          previous.x + (node.rotation.x - previous.x) * mix,
          previous.y + (node.rotation.y - previous.y) * mix,
          previous.z + (node.rotation.z - previous.z) * mix,
        );
        node.scale.lerp(scale, 1 - mix);
      }
    }
  }

  function paint(now) {
    if (lost || !width || !height) return;
    pose(now);
    renderer.render(scene, camera);
    onFrame(point);
  }

  function loop(now) {
    const gesturing = reaction && now - reaction.at < reaction.duration;
    if (reduced.matches || now - lastFrame >= (gesturing ? 14 : 34)) {
      paint(now);
      lastFrame = now;
    }
    if (visible && !lost && !reduced.matches && !document.hidden) frame = requestAnimationFrame(loop);
  }

  function updateLoop() {
    cancelAnimationFrame(frame);
    if (visible && !lost && !document.hidden) loop(performance.now());
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height || lost) return;
    const halfHeight = 2.2 * height / width;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    paint(performance.now());
  }

  const resizeObserver = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    updateLoop();
  });
  resizeObserver.observe(canvas);
  intersection.observe(canvas);
  reduced.addEventListener("change", updateLoop);
  document.addEventListener("visibilitychange", updateLoop);
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    intersection.disconnect();
    reduced.removeEventListener("change", updateLoop);
    document.removeEventListener("visibilitychange", updateLoop);
    onLost();
  }, { once:true });
  resize();

  return {
    hit,
    point,
    play(part, side) {
      const from = Object.values(bones).map(node => [node, node.rotation.clone(), node.scale.clone()]);
      reaction = { part, side, at:performance.now(), duration:part === "hand" ? 1450 : 1070, from };
      if (reduced.matches) paint(reaction.at);
    },
  };
}
