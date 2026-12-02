// Procedural 3D models for the headquarters: furniture, props and every collectible style.
// Everything is built from simple primitives with physically based materials, so the whole
// headquarters loads instantly without downloading model files.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ShopItem } from "@/lib/game/catalog";
import { bookSpines, rug as rugTex, shade, worldTexture } from "./textures";
import type { World } from "@/lib/client/world";

type MatOpts = { rough?: number; metal?: number; emissive?: string; emissiveIntensity?: number; map?: THREE.Texture | null; transparent?: boolean; opacity?: number; side?: THREE.Side };
const mats = new Map<string, THREE.MeshStandardMaterial>();

export function mat(color: string, o: MatOpts = {}) {
  const key = `${color}|${o.rough ?? 0.7}|${o.metal ?? 0}|${o.emissive ?? ""}|${o.emissiveIntensity ?? 1}|${o.map?.uuid ?? ""}|${o.opacity ?? 1}|${o.side ?? 0}`;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: o.rough ?? 0.7,
      metalness: o.metal ?? 0,
      emissive: o.emissive ? new THREE.Color(o.emissive) : undefined,
      emissiveIntensity: o.emissiveIntensity ?? 1,
      map: o.map ?? null,
      transparent: o.transparent ?? (o.opacity ?? 1) < 1,
      opacity: o.opacity ?? 1,
      side: o.side ?? THREE.FrontSide,
    });
    mats.set(key, m);
  }
  return m;
}

export const metal = (color: string, rough = 0.3) => mat(color, { rough, metal: 0.9 });
export const glass = () => new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.05, metalness: 0, transmission: 0.85, thickness: 0.05, transparent: true, opacity: 0.35 });

function shadowed<T extends THREE.Object3D>(o: T, cast = true, receive = true): T {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return o;
}

export function box(w: number, h: number, d: number, m: THREE.Material, r = 0) {
  const geo = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
  return shadowed(new THREE.Mesh(geo, m));
}
export function cyl(rt: number, rb: number, h: number, m: THREE.Material, seg = 24) {
  return shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m));
}
export function sphere(r: number, m: THREE.Material, seg = 32) {
  return shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m));
}
function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): T {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
}
function group(...kids: THREE.Object3D[]) {
  const g = new THREE.Group();
  kids.forEach((k) => g.add(k));
  return g;
}

// ---------------------------------------------------------------- furniture

export function desk(item?: ShopItem) {
  const art = item?.art ?? "desk";
  const c = item?.color ?? "#7a4f2a";
  const a = item?.accent ?? "#d4a73a";
  if (art === "desk-glass") {
    const top = box(2.2, 0.05, 1, glass(), 0.02);
    top.position.y = 0.78;
    const legM = metal("#9aa7b4", 0.25);
    const legs = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => at(cyl(0.025, 0.025, 0.76, legM), sx * 1.0, 0.38, sz * 0.42)));
    return group(top, ...legs);
  }
  if (art === "desk-command") {
    const body = at(box(2.4, 0.74, 1, mat(c, { rough: 0.45, metal: 0.3 }), 0.04), 0, 0.37, 0);
    const top = at(box(2.5, 0.06, 1.1, mat(shade(c, 0.08), { rough: 0.3, metal: 0.4 }), 0.03), 0, 0.77, 0);
    const strip = at(box(2.3, 0.025, 0.02, mat(a, { emissive: a, emissiveIntensity: 1.6 })), 0, 0.6, 0.51);
    const panel = at(box(0.6, 0.02, 0.35, mat("#0b1a2c", { emissive: a, emissiveIntensity: 0.35, rough: 0.2 })), 0.6, 0.81, 0.15);
    return group(body, top, strip, panel);
  }
  const wood = mat(c, { rough: 0.55 });
  const top = at(box(2.2, 0.07, 1, mat(shade(c, 0.06), { rough: 0.45 }), 0.02), 0, 0.76, 0);
  const pedL = at(box(0.6, 0.72, 0.9, wood, 0.02), -0.75, 0.36, 0);
  const pedR = at(box(0.6, 0.72, 0.9, wood, 0.02), 0.75, 0.36, 0);
  const back = at(box(0.9, 0.5, 0.04, wood), 0, 0.47, -0.42);
  const knobM = metal(a, 0.25);
  const knobs = [0.18, 0.42, 0.62].flatMap((y) => [-0.75, 0.75].map((x) => at(sphere(0.022, knobM, 12), x, y, 0.47)));
  const drawers = [0.18, 0.42, 0.62].flatMap((y) => [-0.75, 0.75].map((x) => at(box(0.52, 0.2, 0.01, mat(shade(c, -0.05), { rough: 0.5 })), x, y, 0.455)));
  return group(top, pedL, pedR, back, ...drawers, ...knobs);
}

export function chair(color = "#2b2f3a") {
  const leather = mat(color, { rough: 0.45 });
  const seat = at(box(0.55, 0.1, 0.55, leather, 0.05), 0, 0.5, 0);
  const back = at(box(0.55, 0.65, 0.1, leather, 0.05), 0, 0.85, -0.25, -0.08);
  const post = at(cyl(0.03, 0.03, 0.4, metal("#444b55")), 0, 0.27, 0);
  const base = at(cyl(0.28, 0.28, 0.03, metal("#333a44")), 0, 0.06, 0);
  return group(seat, back, post, base);
}

export function laptop(screenTex?: THREE.Texture) {
  const body = metal("#c4cad2", 0.35);
  const baseM = at(box(0.42, 0.018, 0.3, body, 0.008), 0, 0.009, 0);
  const lid = new THREE.Group();
  const shell = at(box(0.42, 0.28, 0.012, body, 0.006), 0, 0.14, 0);
  const scr = at(new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.25), new THREE.MeshStandardMaterial({ map: screenTex ?? null, emissive: new THREE.Color("#ffffff"), emissiveMap: screenTex ?? null, emissiveIntensity: 0.9, color: "#111" })), 0, 0.14, 0.007);
  lid.add(shell, scr);
  lid.position.set(0, 0.018, -0.15);
  lid.rotation.x = -0.28;
  return group(baseM, lid);
}

export function mug(color = "#f4f1ea") {
  const m = mat(color, { rough: 0.3 });
  const cup = cyl(0.045, 0.04, 0.1, m);
  cup.position.y = 0.05;
  const handle = at(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16, Math.PI), m), 0.045, 0.05, 0, 0, 0, -Math.PI / 2);
  const coffee = at(cyl(0.04, 0.04, 0.005, mat("#3b2416", { rough: 0.15 })), 0, 0.095, 0);
  return group(cup, handle, coffee);
}

export function lamp(item?: ShopItem, light = true) {
  const art = item?.art ?? "lamp-banker";
  const c = item?.color ?? "#1f6b45";
  const a = item?.accent ?? "#d4a73a";
  const g = new THREE.Group();
  const brass = metal(a, 0.3);
  if (art === "lamp-arc") {
    const base = at(cyl(0.18, 0.2, 0.05, mat("#2b2b2b", { rough: 0.3, metal: 0.6 })), 0, 0.025, 0);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.1, 2.3, 0), new THREE.Vector3(1.0, 1.7, 0));
    const arc = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.018, 8), metal("#c9ccd1", 0.2));
    const shadeM = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(c, { rough: 0.4, metal: 0.5, side: THREE.DoubleSide })), 1.0, 1.7, 0, Math.PI);
    g.add(base, arc, shadeM);
    if (light) addBulb(g, 1.0, 1.6, 0, "#ffd9a0");
  } else if (art === "lamp-lantern") {
    const frame = mat(c, { rough: 0.4, metal: 0.7 });
    g.add(at(cyl(0.12, 0.14, 0.04, frame), 0, 0.02, 0), at(cyl(0.11, 0.11, 0.32, mat("#fff3cf", { emissive: a, emissiveIntensity: 1.4, transparent: true, opacity: 0.85 })), 0, 0.2, 0), at(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.12, 6), frame), 0, 0.42, 0));
    if (light) addBulb(g, 0, 0.22, 0, a);
  } else {
    // banker's lamp: brass stand with a green glass shade
    g.add(at(cyl(0.1, 0.12, 0.03, brass), 0, 0.015, 0), at(cyl(0.012, 0.012, 0.36, brass), 0, 0.2, 0));
    const shadeG = at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.1, 24, 1, true, 0, Math.PI), mat(c, { rough: 0.15, emissive: c, emissiveIntensity: 0.4, side: THREE.DoubleSide })), 0, 0.4, 0.02, -0.25, Math.PI / 2, 0);
    g.add(shadowed(shadeG, false));
    if (light) addBulb(g, 0, 0.36, 0.05, "#ffdca8");
  }
  return g;
}

function addBulb(g: THREE.Group, x: number, y: number, z: number, color: string) {
  const bulb = at(sphere(0.035, mat("#fff", { emissive: color, emissiveIntensity: 3 }), 12), x, y, z);
  bulb.castShadow = false;
  const l = new THREE.PointLight(color, 3.2, 4.5, 1.6);
  l.position.set(x, y - 0.03, z);
  l.castShadow = false;
  g.add(bulb, l);
  g.userData.light = l;
}

export function bookshelf(w = 1.6, h = 2.2, wood = "#5b3a22", seed = 3, colors?: string[]) {
  const m = mat(wood, { rough: 0.6 });
  const g = new THREE.Group();
  const d = 0.38;
  g.add(at(box(w, h, 0.03, mat(shade(wood, -0.08))), 0, h / 2, -d / 2), at(box(0.05, h, d, m), -w / 2, h / 2, 0), at(box(0.05, h, d, m), w / 2, h / 2, 0), at(box(w + 0.08, 0.06, d + 0.04, m, 0.01), 0, h, 0));
  const rows = Math.max(3, Math.round(h / 0.45));
  for (let i = 0; i < rows; i++) {
    const y = 0.06 + (i * (h - 0.1)) / rows;
    g.add(at(box(w, 0.035, d, m), 0, y, 0));
    const spines = bookSpines(seed * 10 + i, colors);
    const books = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.08, 0.34), new THREE.MeshStandardMaterial({ map: spines, transparent: true, alphaTest: 0.1, roughness: 0.8 }));
    books.position.set(0, y + 0.19, d / 2 - 0.12);
    // a few books in 3D in front of the spines, for depth
    g.add(books);
    for (let k = 0; k < 4; k++) {
      const bw = 0.035 + ((seed + i + k) % 3) * 0.01;
      const bh = 0.24 + ((seed * 7 + k) % 5) * 0.02;
      const col = (colors ?? ["#7a1f2b", "#1f4e79", "#2f6b3a", "#8a6d1d"])[(i + k) % (colors?.length ?? 4)];
      const b = at(box(bw, bh, 0.22, mat(col, { rough: 0.7 }), 0.004), -w / 2 + 0.15 + k * 0.05 + (i % 2) * (w - 0.5), y + 0.02 + bh / 2, d / 2 - 0.2);
      g.add(b);
    }
  }
  return shadowed(g);
}

export function plant(item?: ShopItem) {
  const art = item?.art ?? "fern";
  const c = item?.color ?? "#3f8f4a";
  const potC = item?.accent && art !== "bonsai" ? "#b5653a" : art === "bonsai" ? "#2f4a5a" : "#b5653a";
  const g = new THREE.Group();
  const pot = at(cyl(0.18, 0.13, 0.3, mat(potC, { rough: 0.55 })), 0, 0.15, 0);
  const soil = at(cyl(0.165, 0.165, 0.02, mat("#3a2716", { rough: 1 })), 0, 0.29, 0);
  g.add(pot, soil);
  const leafM = mat(c, { rough: 0.55, side: THREE.DoubleSide });
  if (art === "bonsai" || art === "olive") {
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.3, 0), new THREE.Vector3(0.08, 0.5, 0), new THREE.Vector3(-0.05, 0.75, 0.02), new THREE.Vector3(0.04, 0.95, 0)]), 20, 0.035, 8), mat("#5a4632", { rough: 0.9 }));
    g.add(shadowed(trunk));
    for (let i = 0; i < 6; i++) g.add(at(sphere(0.16 + (i % 3) * 0.03, leafM, 14), Math.cos(i) * 0.18, 0.85 + (i % 3) * 0.1, Math.sin(i) * 0.15));
  } else {
    const n = art === "monstera" ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const leaf = new THREE.Mesh(art === "monstera" ? new THREE.CircleGeometry(0.17, 16) : new THREE.PlaneGeometry(0.08, 0.6), leafM);
      const ang = (i / n) * Math.PI * 2;
      leaf.position.set(Math.cos(ang) * 0.12, 0.55 + (i % 3) * 0.08, Math.sin(ang) * 0.12);
      leaf.rotation.set(-0.9 + (i % 4) * 0.12, -ang + Math.PI / 2, 0.2);
      leaf.castShadow = true;
      g.add(leaf);
    }
  }
  return g;
}

export function globe(world: World | null, item?: ShopItem) {
  const art = item?.art ?? "globe";
  const a = item?.accent ?? "#d4a73a";
  const g = new THREE.Group();
  const brass = metal(a, 0.28);
  const map = worldTexture(world, art === "globe-float" ? "night" : "parchment");
  const ball = sphere(0.22, new THREE.MeshStandardMaterial({ map, roughness: 0.45, emissive: art === "globe-float" ? new THREE.Color(item?.color ?? "#3bd6b3") : undefined, emissiveIntensity: art === "globe-float" ? 0.35 : 0, emissiveMap: art === "globe-float" ? map : null }), 48);
  ball.name = "spin";
  if (art === "armillary") {
    g.add(at(cyl(0.12, 0.16, 0.04, brass), 0, 0.02, 0), at(cyl(0.015, 0.015, 0.3, brass), 0, 0.17, 0));
    const holder = new THREE.Group();
    holder.position.y = 0.55;
    for (let i = 0; i < 4; i++) holder.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.008, 8, 64), brass), 0, 0, 0, (i * Math.PI) / 4, i % 2 ? Math.PI / 2 : 0, 0));
    holder.add(sphere(0.07, mat(item?.color ?? "#e7b93b", { metal: 0.8, rough: 0.25 })));
    holder.name = "spin";
    g.add(holder);
    return shadowed(g);
  }
  if (art === "globe-float") {
    g.add(at(cyl(0.14, 0.17, 0.06, mat("#1b1f2a", { metal: 0.7, rough: 0.3 })), 0, 0.03, 0), at(cyl(0.11, 0.11, 0.01, mat(item?.color ?? "#3bd6b3", { emissive: item?.color ?? "#3bd6b3", emissiveIntensity: 2 })), 0, 0.065, 0));
    ball.position.y = 0.42;
    g.add(ball);
    return shadowed(g);
  }
  g.add(at(cyl(0.1, 0.14, 0.04, mat("#4a2f1d", { rough: 0.5 })), 0, 0.02, 0), at(cyl(0.015, 0.02, 0.18, brass), 0, 0.13, 0));
  const tilt = new THREE.Group();
  tilt.position.y = 0.45;
  tilt.rotation.z = 0.41;
  ball.position.set(0, 0, 0);
  tilt.add(ball, at(new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.01, 8, 64, Math.PI), brass), 0, 0, 0, 0, Math.PI / 2, -Math.PI / 2));
  g.add(tilt);
  return shadowed(g);
}

export function rugMesh(item?: ShopItem, w = 3.2, d = 2.1) {
  const t = rugTex(item?.color ?? "#9b2d2d", item?.accent ?? "#e8c26a");
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.006;
  m.receiveShadow = true;
  return m;
}

export function frame(w: number, h: number, picture: THREE.Texture, wood = "#6b4a2b") {
  const fm = mat(wood, { rough: 0.5 });
  const t = 0.06;
  const g = group(at(box(w + t * 2, t, 0.05, fm), 0, h / 2 + t / 2, 0), at(box(w + t * 2, t, 0.05, fm), 0, -h / 2 - t / 2, 0), at(box(t, h, 0.05, fm), -w / 2 - t / 2, 0, 0), at(box(t, h, 0.05, fm), w / 2 + t / 2, 0, 0));
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: picture, roughness: 0.6 }));
  pic.position.z = 0.005;
  pic.receiveShadow = true;
  g.add(pic);
  return g;
}

export function clock() {
  const g = new THREE.Group();
  const rim = at(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 12, 48), metal("#6b4a2b", 0.4)), 0, 0, 0);
  const face = at(new THREE.Mesh(new THREE.CircleGeometry(0.25, 48), mat("#f7f3ea", { rough: 0.4 })), 0, 0, -0.005);
  g.add(rim, face);
  for (let i = 0; i < 12; i++) {
    const tick = at(box(0.012, i % 3 ? 0.03 : 0.05, 0.005, mat("#2a2a2a")), Math.sin((i / 12) * Math.PI * 2) * 0.2, Math.cos((i / 12) * Math.PI * 2) * 0.2, 0.002, 0, 0, -(i / 12) * Math.PI * 2);
    g.add(tick);
  }
  const hour = new THREE.Group();
  hour.add(at(box(0.016, 0.12, 0.006, mat("#1d1d1d")), 0, 0.05, 0.006));
  hour.name = "hour";
  const minute = new THREE.Group();
  minute.add(at(box(0.01, 0.18, 0.006, mat("#1d1d1d")), 0, 0.08, 0.012));
  minute.name = "minute";
  const second = new THREE.Group();
  second.add(at(box(0.004, 0.2, 0.004, mat("#c0392b")), 0, 0.08, 0.016));
  second.name = "second";
  g.add(hour, minute, second);
  return g;
}

/** Window with frame and an emissive "outside" view behind glass. */
export function windowMesh(w: number, h: number, outside: THREE.Texture, frameC = "#f2ede2") {
  const g = new THREE.Group();
  const view = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: outside, toneMapped: false }));
  view.position.z = -0.05;
  g.add(view);
  const fm = mat(frameC, { rough: 0.5 });
  const t = 0.07;
  g.add(at(box(w + t * 2, t, 0.12, fm), 0, h / 2 + t / 2, 0), at(box(w + t * 2, t * 1.6, 0.2, fm), 0, -h / 2 - t * 0.8, 0.04), at(box(t, h, 0.12, fm), -w / 2 - t / 2, 0, 0), at(box(t, h, 0.12, fm), w / 2 + t / 2, 0, 0), at(box(0.04, h, 0.06, fm), 0, 0, 0), at(box(w, 0.04, 0.06, fm), 0, h * 0.1, 0));
  return g;
}

export function curtain(w: number, h: number, color: string) {
  const geo = new THREE.PlaneGeometry(w, h, 24, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 22) * 0.04);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat(color, { rough: 0.85, side: THREE.DoubleSide }));
  m.castShadow = true;
  m.receiveShadow = true;
  m.userData.base = Float32Array.from(pos.array as Float32Array);
  m.name = "curtain";
  return m;
}

export function flag(color: string, accent: string, kind = "pennant") {
  const g = new THREE.Group();
  const pole = at(cyl(0.015, 0.015, 1.8, metal("#c9b37a", 0.3)), 0, 0.9, 0);
  const top = at(sphere(0.035, metal("#d4a73a", 0.25), 12), 0, 1.82, 0);
  const geo = new THREE.PlaneGeometry(0.9, kind === "banner" ? 0.9 : 0.55, 20, 6);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const x = c.getContext("2d")!;
  x.fillStyle = color;
  x.fillRect(0, 0, 256, 160);
  x.fillStyle = accent;
  if (kind === "flagrow") for (let i = 0; i < 3; i++) x.fillRect(0, i * 53, 256, 26);
  else {
    x.beginPath();
    x.arc(128, 80, 36, 0, Math.PI * 2);
    x.fill();
    x.fillRect(0, 0, 256, 14);
    x.fillRect(0, 146, 256, 14);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 }));
  cloth.position.set(0.46, 1.5, 0);
  cloth.castShadow = true;
  cloth.name = "cloth";
  cloth.userData.base = Float32Array.from(geo.attributes.position.array as Float32Array);
  g.add(shadowed(pole), top, cloth);
  return g;
}

// ---------------------------------------------------------------- pets

export function pet(item: ShopItem) {
  const c = item.color;
  const a = item.accent ?? "#f7c552";
  const fur = mat(c, { rough: 0.85 });
  const g = new THREE.Group();
  const eyeM = mat("#111", { rough: 0.2 });
  const eye = (x: number, y: number, z: number) => at(sphere(0.018, eyeM, 10), x, y, z);
  if (item.art === "parrot" || item.art === "owl") {
    const perch = at(cyl(0.012, 0.012, 0.45, mat("#6b4a2b")), 0, 0.02, 0, 0, 0, Math.PI / 2);
    const stand = at(cyl(0.015, 0.02, 0.9, mat("#6b4a2b")), 0, -0.43, 0);
    const body = at(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), fur), 0, 0.14, 0);
    body.scale.set(1, item.art === "owl" ? 1.25 : 1.5, 0.95);
    const head = at(sphere(item.art === "owl" ? 0.095 : 0.075, fur, 18), 0, item.art === "owl" ? 0.3 : 0.32, 0.02);
    const beak = at(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 8), mat(item.art === "owl" ? "#d4a73a" : "#f2d24b")), 0, item.art === "owl" ? 0.28 : 0.3, 0.1, Math.PI / 2);
    const wing = at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), mat(a, { rough: 0.8 })), 0.08, 0.13, -0.01);
    wing.scale.set(0.5, 1.6, 1);
    const wing2 = wing.clone();
    wing2.position.x = -0.08;
    const tail = at(box(0.05, 0.22, 0.02, mat(a)), 0, -0.04, -0.06, 0.3);
    g.add(shadowed(group(stand, perch, body, head, beak, wing, wing2, tail)));
    g.add(eye(0.035, item.art === "owl" ? 0.32 : 0.34, 0.07), eye(-0.035, item.art === "owl" ? 0.32 : 0.34, 0.07));
    g.position.y = 0.9;
    return g;
  }
  // cat or dog, sitting
  const body = at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), fur), 0, 0.17, 0);
  body.scale.set(1, 1.25, 1.15);
  const head = at(sphere(0.12, fur, 20), 0, 0.42, 0.06);
  const earGeo = item.art === "dog" ? new THREE.SphereGeometry(0.05, 10, 8) : new THREE.ConeGeometry(0.045, 0.09, 8);
  const ear1 = at(new THREE.Mesh(earGeo, fur), 0.07, item.art === "dog" ? 0.45 : 0.53, 0.04, 0, 0, item.art === "dog" ? 0 : -0.3);
  const ear2 = at(new THREE.Mesh(earGeo, fur), -0.07, item.art === "dog" ? 0.45 : 0.53, 0.04, 0, 0, item.art === "dog" ? 0 : 0.3);
  if (item.art === "dog") {
    ear1.scale.set(0.7, 1.6, 0.5);
    ear2.scale.set(0.7, 1.6, 0.5);
    ear1.position.x = 0.12;
    ear2.position.x = -0.12;
  }
  const snout = at(sphere(item.art === "dog" ? 0.06 : 0.045, mat(shade(c, 0.12), { rough: 0.8 }), 14), 0, 0.38, 0.16);
  const nose = at(sphere(0.018, mat("#2a1a1a", { rough: 0.3 }), 8), 0, 0.4, 0.21);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.05, -0.15), new THREE.Vector3(0.12, 0.05, -0.2), new THREE.Vector3(0.2, 0.22, -0.15)]), 12, 0.025, 8), fur);
  tail.name = "tail";
  const collar = at(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 8, 24), mat(a, { rough: 0.4 })), 0, 0.33, 0.05, Math.PI / 2 - 0.2);
  g.add(shadowed(group(body, head, ear1, ear2, snout, nose, tail, collar)));
  g.add(eye(0.045, 0.46, 0.16), eye(-0.045, 0.46, 0.16));
  return g;
}

// ---------------------------------------------------------------- collectibles

/** A 3D model for every collectible style, sized to about 0.35 m and resting on y = 0. */
export function collectible(item: ShopItem): THREE.Group {
  const c = item.color;
  const a = item.accent ?? "#d4a73a";
  const body = mat(c, { rough: 0.35, metal: 0.35 });
  const acc = mat(a, { rough: 0.3, metal: 0.6 });
  const dark = mat("#2b3138", { rough: 0.4, metal: 0.5 });
  const g = new THREE.Group();
  const add = (...o: THREE.Object3D[]) => o.forEach((x) => g.add(x));
  switch (item.art) {
    case "airliner":
    case "jet": {
      const jet = item.art === "jet";
      const fus = at(new THREE.Mesh(new THREE.CapsuleGeometry(jet ? 0.03 : 0.035, jet ? 0.3 : 0.36, 8, 16), body), 0, 0.2, 0, 0, 0, Math.PI / 2);
      const nose = jet ? at(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 16), body), 0.22, 0.2, 0, 0, 0, -Math.PI / 2) : null;
      const wingShape = new THREE.Shape();
      if (jet) {
        wingShape.moveTo(0.08, 0);
        wingShape.lineTo(-0.08, 0.17);
        wingShape.lineTo(-0.12, 0.17);
        wingShape.lineTo(-0.06, 0);
      } else {
        wingShape.moveTo(0.05, 0);
        wingShape.lineTo(-0.04, 0.22);
        wingShape.lineTo(-0.08, 0.22);
        wingShape.lineTo(-0.03, 0);
      }
      const wgeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.008, bevelEnabled: false });
      const w1 = at(new THREE.Mesh(wgeo, acc), 0, 0.2, 0, Math.PI / 2);
      const w2 = at(new THREE.Mesh(wgeo, acc), 0, 0.208, 0, -Math.PI / 2);
      const fin = at(box(0.07, 0.09, 0.008, acc), -0.19, 0.26, 0, 0, 0, -0.35);
      const stand = at(cyl(0.008, 0.008, 0.16, metal("#9aa7b4")), 0, 0.08, 0);
      const base = at(cyl(0.08, 0.09, 0.02, dark), 0, 0.01, 0);
      add(fus, w1, w2, fin, stand, base);
      if (nose) add(nose);
      if (!jet) for (const s of [-1, 1]) add(at(cyl(0.018, 0.018, 0.06, dark, 12), 0.01, 0.185, s * 0.1, 0, 0, Math.PI / 2));
      g.rotation.y = -0.5;
      break;
    }
    case "rocket": {
      add(at(cyl(0.05, 0.05, 0.36, body), 0, 0.24, 0), at(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 24), acc), 0, 0.48, 0), at(cyl(0.035, 0.05, 0.05, dark), 0, 0.04, 0));
      for (let i = 0; i < 4; i++) add(at(box(0.008, 0.1, 0.06, acc), Math.cos((i * Math.PI) / 2) * 0.06, 0.1, Math.sin((i * Math.PI) / 2) * 0.06, 0, -(i * Math.PI) / 2));
      add(at(new THREE.Mesh(new THREE.TorusGeometry(0.051, 0.006, 8, 24), acc), 0, 0.3, 0, Math.PI / 2));
      break;
    }
    case "satellite":
    case "station": {
      const big = item.art === "station";
      const core = at(cyl(0.05, 0.05, big ? 0.28 : 0.14, body), 0, 0.26, 0, 0, 0, Math.PI / 2);
      const panelM = mat("#1c3f8a", { rough: 0.25, metal: 0.6, emissive: "#0b1f4a", emissiveIntensity: 0.4 });
      for (const s of [-1, 1]) {
        add(at(box(0.02, 0.012, 0.012, acc), s * (big ? 0.15 : 0.08), 0.26, 0));
        add(at(box(big ? 0.18 : 0.16, 0.006, 0.08, panelM, 0.002), s * (big ? 0.26 : 0.17), 0.26, 0));
        if (big) add(at(box(0.18, 0.006, 0.08, panelM), s * 0.26, 0.26, 0.12), at(box(0.18, 0.006, 0.08, panelM), s * 0.26, 0.26, -0.12));
      }
      if (big) add(at(cyl(0.04, 0.04, 0.16, acc), 0, 0.26, 0, Math.PI / 2));
      else add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat("#e9edf2", { side: THREE.DoubleSide, metal: 0.3, rough: 0.3 })), 0, 0.32, 0, Math.PI));
      add(core, at(cyl(0.006, 0.006, 0.18, metal("#9aa7b4")), 0, 0.1, 0), at(cyl(0.08, 0.09, 0.02, dark), 0, 0.01, 0));
      break;
    }
    case "ship":
    case "carrier":
    case "sub": {
      const sub = item.art === "sub";
      if (sub) {
        const hull = at(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.32, 8, 16), body), 0, 0.12, 0, 0, 0, Math.PI / 2);
        add(hull, at(box(0.08, 0.06, 0.03, body, 0.01), 0.04, 0.18, 0), at(box(0.01, 0.06, 0.08, acc), -0.2, 0.12, 0));
      } else {
        const shape = new THREE.Shape();
        shape.moveTo(-0.22, 0.04);
        shape.lineTo(0.2, 0.04);
        shape.lineTo(0.26, 0.09);
        shape.lineTo(-0.24, 0.09);
        shape.lineTo(-0.22, 0.04);
        const hull = at(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }), body), 0, 0, -0.05);
        add(hull);
        if (item.art === "carrier") {
          add(at(box(0.52, 0.012, 0.13, mat("#4a5260", { rough: 0.6 })), 0, 0.096, 0), at(box(0.05, 0.07, 0.03, body), 0.06, 0.135, 0.045));
          add(at(box(0.48, 0.002, 0.004, mat("#f2f2f2")), 0, 0.103, 0));
        } else {
          add(at(box(0.12, 0.06, 0.08, mat("#f4f1ea", { rough: 0.5 })), -0.1, 0.12, 0), at(cyl(0.015, 0.018, 0.06, acc), -0.08, 0.18, 0));
          for (let i = 0; i < 4; i++) add(at(box(0.05, 0.04, 0.08, mat(["#c0392b", "#2c6fbb", "#e0a526", "#2f8f4a"][i], { rough: 0.6 })), 0.02 + i * 0.055, 0.11, 0));
        }
        add(at(box(0.5, 0.04, 0.1, acc), 0, 0.05, 0));
      }
      add(at(box(0.36, 0.02, 0.14, dark, 0.01), 0, 0.01, 0), at(cyl(0.006, 0.006, 0.05, metal("#9aa7b4")), -0.08, 0.035, 0), at(cyl(0.006, 0.006, 0.05, metal("#9aa7b4")), 0.08, 0.035, 0));
      g.rotation.y = -0.4;
      break;
    }
    case "tank":
    case "rover": {
      const rover = item.art === "rover";
      add(at(box(0.26, 0.07, 0.15, body, 0.015), 0, 0.09, 0));
      const wheelM = mat("#1d1f24", { rough: 0.8 });
      if (rover) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) add(at(cyl(0.035, 0.035, 0.03, wheelM, 16), -0.09 + i * 0.09, 0.035, s * 0.09, Math.PI / 2));
      else for (const s of [-1, 1]) add(at(box(0.28, 0.06, 0.04, wheelM, 0.02), 0, 0.04, s * 0.08));
      if (rover) {
        add(at(box(0.2, 0.006, 0.14, mat("#1c3f8a", { metal: 0.6, rough: 0.25 })), 0, 0.13, 0), at(cyl(0.006, 0.006, 0.12, acc), 0.08, 0.19, 0.04), at(box(0.05, 0.03, 0.03, acc), 0.08, 0.26, 0.04));
      } else {
        add(at(box(0.12, 0.05, 0.1, body, 0.015), -0.01, 0.15, 0), at(cyl(0.012, 0.012, 0.22, body), 0.15, 0.155, 0, 0, 0, Math.PI / 2));
      }
      g.rotation.y = -0.6;
      break;
    }
    case "trophy": {
      add(at(box(0.14, 0.05, 0.14, dark, 0.01), 0, 0.025, 0), at(cyl(0.02, 0.04, 0.1, acc), 0, 0.1, 0), at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat(c, { metal: 1, rough: 0.18, side: THREE.DoubleSide })), 0, 0.24, 0), at(sphere(0.07, mat("#3e7cc0", { metal: 0.6, rough: 0.2 })), 0, 0.34, 0));
      for (const s of [-1, 1]) add(at(new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 20), mat(c, { metal: 1, rough: 0.2 })), s * 0.09, 0.22, 0, 0, 0, Math.PI / 2));
      break;
    }
    case "dove": {
      const porcelain = mat(c, { rough: 0.15 });
      const b = at(sphere(0.07, porcelain, 24), 0, 0.15, 0);
      b.scale.set(1.5, 1, 1);
      add(b, at(sphere(0.045, porcelain, 20), 0.1, 0.2, 0), at(new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.04, 8), mat("#e0a526")), 0.15, 0.2, 0, 0, 0, -Math.PI / 2));
      const wing = at(sphere(0.06, porcelain, 16), -0.01, 0.2, 0.05, 0.6);
      wing.scale.set(1.5, 0.35, 1);
      const wing2 = at(sphere(0.06, porcelain, 16), -0.01, 0.2, -0.05, -0.6);
      wing2.scale.set(1.5, 0.35, 1);
      add(wing, wing2, at(box(0.07, 0.01, 0.05, porcelain), -0.12, 0.15, 0), at(cyl(0.004, 0.004, 0.08, mat(a)), 0.16, 0.18, 0.02, 0, 0, 0.6), at(cyl(0.07, 0.08, 0.04, dark), 0, 0.02, 0));
      g.rotation.y = -0.4;
      break;
    }
    case "gavel": {
      const wood = mat(c, { rough: 0.45 });
      add(at(cyl(0.09, 0.1, 0.03, wood), 0, 0.015, 0), at(cyl(0.035, 0.035, 0.12, wood), 0, 0.09, 0, 0, 0, Math.PI / 2), at(cyl(0.008, 0.01, 0.2, wood), 0.05, 0.12, 0.08, Math.PI / 2 - 0.3, 0, 0.3));
      add(at(new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 8, 24), acc), -0.04, 0.09, 0, 0, Math.PI / 2), at(new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 8, 24), acc), 0.04, 0.09, 0, 0, Math.PI / 2));
      break;
    }
    case "hourglass": {
      const sand = mat("#f2d9a0", { rough: 0.9 });
      add(at(cyl(0.08, 0.08, 0.02, mat(c, { metal: 0.8, rough: 0.3 })), 0, 0.01, 0), at(cyl(0.08, 0.08, 0.02, mat(c, { metal: 0.8, rough: 0.3 })), 0, 0.33, 0));
      for (let i = 0; i < 3; i++) add(at(cyl(0.006, 0.006, 0.31, mat(c, { metal: 0.8, rough: 0.3 })), Math.cos((i * Math.PI * 2) / 3) * 0.07, 0.17, Math.sin((i * Math.PI * 2) / 3) * 0.07));
      const gl = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.9, transparent: true, opacity: 0.4 });
      add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.01, 0.15, 24), gl), 0, 0.245, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.055, 0.15, 24), gl), 0, 0.095, 0));
      add(at(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.06, 24), sand), 0, 0.05, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.008, 0.05, 24), sand), 0, 0.23, 0));
      break;
    }
    default: {
      add(at(sphere(0.1, body, 32), 0, 0.14, 0), at(cyl(0.07, 0.08, 0.04, dark), 0, 0.02, 0));
    }
  }
  return shadowed(g);
}
