// Draws the 3D earbuds behind Home. Only earbuds.tsx uses this file, and it loads it after
// the page is showing, because three.js (the 3D library) is big.
//
// 1 unit in the scene = 1 pixel on screen, so the earbuds can be lined up with the search bar.
//
// The earbud is public/models/earbud.glb, made from "Apple AirPods Gen 2" by pinkpocketTV
// (https://sketchfab.com/3d-models/apple-airpods-gen-2-2dab5f8c8b6b43efbabe5c28f6b36dc5, CC BY 4.0:
// free to use as long as we credit them). We kept one earbud without its wire mesh, turned it stem up and shrank the file.
// In it, the end of the stem is at 0,0,0 and the whole earbud is 1 tall, hanging down.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const FIELD_OF_VIEW = 30;
const PANEL_COLOR = 0x121212; // same as --surface in globals.css

// The model is a right earbud; a negative width mirrors it into a left one.
// They're turned so the speakers point inwards, and take different times per swing so they drift in and out of step.
const SIDES = {
  left: { direction: -1, turn: 0.8, tilt: 0.03, raise: 0.32, swingTime: 6.5 },
  right: { direction: 1, turn: -0.7, tilt: -0.03, raise: 0.53, swingTime: 7.6 }, // hangs a little higher
};
type Side = keyof typeof SIDES;

let earbuds: ReturnType<typeof buildEarbuds> | undefined;

/** Gets the 3D scene ready. It's built once and then kept, so coming back to Home is instant even on a phone. */
export function loadEarbuds() {
  earbuds ??= buildEarbuds().catch((error) => {
    earbuds = undefined; // try again on the next visit
    throw error;
  });
  return earbuds;
}

async function buildEarbuds() {
  const { scene: model } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/models/earbud.glb");

  // Draws off screen. Each frame is copied onto two ordinary canvases, one per side, because:
  // - each side needs its own to swing apart like a curtain (see "Earbuds" in globals.css)
  // - a 3D canvas can lose its picture once shown, so on iPhones the page transition may capture an empty one
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW);
  scene.environment = makeReflections(renderer).texture;
  scene.environmentIntensity = 0.9;
  // Phones may drop 3D memory while the app is in the background. three.js restores the rest, but not this.
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    scene.environment = makeReflections(renderer).texture;
  });

  // The main light, from the top right and a little in front.
  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  light.position.set(1, 1.3, 0.9);
  scene.add(light);

  const materials = makeMaterials();
  const sides = (["left", "right"] as Side[]).map((side) => {
    const hanger = makeHanger(model, materials);
    scene.add(hanger.pivot);
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display: block; width: 100%; height: 100%";
    return { side, look: SIDES[side], hanger, canvas, context: canvas.getContext("2d") };
  });

  function draw() {
    for (const { side, canvas, context } of sides) {
      // One side at a time: they reach past the middle, so a bit of the other one would get into the copy.
      for (const other of sides) other.hanger.pivot.visible = other.side === side;
      renderer.render(scene, camera);
      const from = side === "left" ? 0 : renderer.domElement.width - canvas.width;
      context?.clearRect(0, 0, canvas.width, canvas.height);
      context?.drawImage(renderer.domElement, from, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    }
  }

  /**
   * Shows the earbuds hanging just below `anchor`. Returns a function that pauses them.
   * `frame` is the whole background; the two hosts each cover a bit more than their own half of it.
   */
  return function show(frame: HTMLElement, hosts: Record<Side, HTMLElement>, anchor: HTMLElement) {
    for (const { side, canvas } of sides) hosts[side].append(canvas);

    function layOut() {
      const box = frame.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const sharpness = Math.min(window.devicePixelRatio, 2); // sharper than 2x isn't visible, just slower
      renderer.setPixelRatio(sharpness);
      renderer.setSize(box.width, box.height);
      const distance = box.height / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
      camera.aspect = box.width / box.height;
      camera.near = distance / 10;
      camera.far = distance * 3;
      camera.position.z = distance;
      camera.updateProjectionMatrix();
      // The cables lean away from us as they go up and fade into the dark, so they don't fight with the title.
      scene.fog = new THREE.Fog(PANEL_COLOR, distance, distance + 420);

      const size = box.width < 768 ? 270 : 320; // height of an earbud
      const bar = anchor.getBoundingClientRect();
      const barBottom = box.top + box.height / 2 - bar.bottom;
      const barTop = bar.top - box.top;
      for (const { side, look, hanger, canvas } of sides) {
        canvas.width = Math.round(hosts[side].offsetWidth * sharpness);
        canvas.height = renderer.domElement.height;
        // The top of the stem is behind the search bar, so the round part can be big and still fit below.
        hang(hanger, look, look.direction * size * 0.42, barBottom + size * look.raise, size, box.height);
        // Dimmer behind the title, so the white stems don't blend into the white letters. Full brightness from the search bar down.
        canvas.style.maskImage = `linear-gradient(rgb(0 0 0 / 0.4) ${barTop - 90}px, #000 ${barTop + 20}px)`;
      }
      draw();
    }

    const resizes = new ResizeObserver(layOut); // also runs once straight away
    resizes.observe(frame);

    // The idle sway. Browsers pause this by themselves while the tab is hidden.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const begin = performance.now();
      renderer.setAnimationLoop(() => {
        for (const { look, hanger } of sides) sway(hanger, look, (performance.now() - begin) / 1000);
        draw();
      });
    }

    return () => {
      renderer.setAnimationLoop(null);
      resizes.disconnect();
    };
  };
}

type Hanger = ReturnType<typeof makeHanger>;
type Look = (typeof SIDES)[Side];

/** One earbud and its cable, able to swing from the top of the cable. */
function makeHanger(model: THREE.Group, materials: Materials) {
  const bud = makeEarbud(model, materials);
  const cable = new THREE.Mesh(undefined, materials.cable);
  // Things turn around their own 0,0,0. `pivot` sits at the top of the cable, and `inside` cancels
  // that move, so everything in it can still use normal scene positions.
  const pivot = new THREE.Group();
  const inside = new THREE.Group();
  inside.add(bud, cable);
  pivot.add(inside);
  return { pivot, inside, bud, cable };
}

/** Puts the end of one earbud's stem at x, y and runs its cable up past the top of the screen. */
function hang({ pivot, inside, bud, cable }: Hanger, look: Look, x: number, y: number, size: number, height: number) {
  bud.scale.set(look.direction * size, size, size);
  bud.position.set(x, y, 0);
  bud.rotation.set(0, look.turn, look.tilt);
  bud.updateMatrix();
  const start = new THREE.Vector3(0, 0, 0).applyMatrix4(bud.matrix);
  const next = new THREE.Vector3(0, 0.25, 0).applyMatrix4(bud.matrix); // leaves the stem in a straight line
  const top = new THREE.Vector3(x * 0.8, height * 0.75, -300);
  const path = new THREE.CatmullRomCurve3([start, next, new THREE.Vector3(x * 1.12, y + height * 0.42, -110), top]);
  cable.geometry.dispose();
  cable.geometry = new THREE.TubeGeometry(path, 90, size * 0.013, 16);
  pivot.position.copy(top);
  inside.position.copy(top).negate();
}

/** Moves one side to where it should be after `seconds`. Angles are in radians: 0.01 is about half a degree. */
function sway({ pivot, bud }: Hanger, { turn, swingTime }: Look, seconds: number) {
  const wave = (time: number) => Math.sin((seconds / time) * Math.PI * 2);
  const strength = THREE.MathUtils.smoothstep(seconds, 0, 4); // starts from still
  pivot.rotation.z = strength * (0.009 * wave(swingTime) + 0.003 * wave(swingTime * 1.7));
  pivot.rotation.x = strength * 0.006 * wave(swingTime * 1.3); // a little towards and away from us
  bud.rotation.y = turn + strength * 0.07 * wave(swingTime * 1.9); // a slow twist on the cable
}

type Materials = ReturnType<typeof makeMaterials>;

function makeMaterials() {
  return {
    plastic: new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 }),
    cable: new THREE.MeshPhysicalMaterial({ color: 0xe6e6e6, roughness: 0.45, clearcoat: 0.4 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.45, metalness: 0.5 }),
  };
}

/** A copy of the model in our own materials, plus the soft sleeve where the cable goes in. */
function makeEarbud(model: THREE.Group, materials: Materials) {
  const bud = new THREE.Group();
  const copy = model.clone();
  copy.traverse((thing) => {
    // "main" is the white shell; the rest is the dark lining behind the holes.
    if (thing instanceof THREE.Mesh) thing.material = thing.material.name === "main" ? materials.plastic : materials.dark;
  });
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.036, 0.09, 24), materials.cable);
  sleeve.position.y = 0.04;
  bud.add(copy, sleeve);
  return bud;
}

/** What the glossy plastic reflects: a dark room with a big soft lamp top right and a faint one on the left. */
function makeReflections(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x15151a);
  const lamp = (brightness: number, width: number, height: number, position: [number, number, number]) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(brightness), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  lamp(9, 5, 5, [6, 7, 5]);
  lamp(1.2, 2, 9, [-8, 0, 3]);

  const generator = new THREE.PMREMGenerator(renderer);
  const result = generator.fromScene(room, 0.03);
  generator.dispose();
  room.traverse((thing) => {
    if (thing instanceof THREE.Mesh) {
      thing.geometry.dispose();
      thing.material.dispose();
    }
  });
  return result;
}
