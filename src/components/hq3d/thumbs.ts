// Studio renders of 3D items (collectibles, globes, pets, lamps, plants, desks, flags) for the
// shop, inventory and career screens. One shared offscreen renderer draws each item once into an
// image, which is cached for the rest of the session.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ShopItem } from "@/lib/game/catalog";
import { loadWorld, type World } from "@/lib/client/world";
import { collectible, desk, flag, globe, lamp, pet, plant } from "./models";

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let failed = false;
let world: World | null = null;
const urls = new Map<string, string>();
const waiting = new Map<string, ((url: string | null) => void)[]>();
const queue: ShopItem[] = [];
let busy = false;

function setup() {
  if (renderer || failed) return !!renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(320, 320, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.6;
    const key = new THREE.DirectionalLight("#fff4e0", 2.4);
    key.position.set(2, 4, 3);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -1.5;
    key.shadow.camera.right = key.shadow.camera.top = 1.5;
    key.shadow.bias = -0.0005;
    const rim = new THREE.DirectionalLight("#9fc4ff", 1.2);
    rim.position.set(-3, 2, -3);
    scene.add(key, rim, new THREE.HemisphereLight("#ffffff", "#5a4a3a", 0.5));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.28 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.name = "ground";
    scene.add(ground);
    return true;
  } catch {
    failed = true;
    return false;
  }
}

function model(item: ShopItem): THREE.Object3D {
  switch (item.slot) {
    case "display":
      return collectible(item);
    case "globe": {
      const g = globe(world, item);
      g.rotation.y = 2.2;
      return g;
    }
    case "pet": {
      const p = pet(item);
      if (item.art === "parrot" || item.art === "owl") p.position.y = 0.9;
      p.rotation.y = 0.35;
      return p;
    }
    case "lamp":
      return lamp(item, false);
    case "plant":
      return plant(item);
    case "desk": {
      const d = desk(item);
      d.rotation.y = 0.5;
      return d;
    }
    case "flag":
      return flag(item.color, item.accent ?? "#ffffff", item.art);
    default:
      return collectible(item);
  }
}

function draw(item: ShopItem): string | null {
  if (!setup() || !renderer || !scene) return null;
  const obj = model(item);
  const holder = new THREE.Group();
  holder.add(obj);
  holder.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  scene.add(holder);
  const box = new THREE.Box3().setFromObject(holder);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const dist = sphere.radius / Math.sin((cam.fov * Math.PI) / 360);
  const dir = new THREE.Vector3(0.55, 0.42, 1).normalize();
  cam.position.copy(sphere.center).addScaledVector(dir, dist * 0.8);
  cam.lookAt(sphere.center);
  const ground = scene.getObjectByName("ground")!;
  ground.position.y = box.min.y + 0.001;
  renderer.render(scene, cam);
  const url = renderer.domElement.toDataURL("image/png");
  scene.remove(holder);
  holder.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  return url;
}

function pump() {
  if (busy) return;
  const next = queue.shift();
  if (!next) return;
  busy = true;
  const go = () => {
    let url: string | null = null;
    try {
      url = draw(next);
    } catch {
      url = null;
    }
    if (url) urls.set(next.id, url);
    (waiting.get(next.id) ?? []).forEach((f) => f(url));
    waiting.delete(next.id);
    busy = false;
    // one item per frame keeps scrolling smooth while a shop page fills in
    requestAnimationFrame(pump);
  };
  if (next.slot === "globe" && !world)
    loadWorld()
      .then((w) => (world = w))
      .catch(() => {})
      .finally(go);
  else go();
}

export function cachedThumb(id: string) {
  return urls.get(id) ?? null;
}

/** Resolves with an image URL for the item, or null when 3D isn't available. */
export function itemThumb(item: ShopItem): Promise<string | null> {
  const hit = urls.get(item.id);
  if (hit) return Promise.resolve(hit);
  if (failed) return Promise.resolve(null);
  return new Promise((resolve) => {
    const list = waiting.get(item.id);
    if (list) return list.push(resolve);
    waiting.set(item.id, [resolve]);
    queue.push(item);
    pump();
  });
}
