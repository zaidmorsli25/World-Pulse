// The 5 headquarters floors as real 3D rooms. Each builder returns the room's objects, the
// clickable hotspots (with labels) and an update function that animates the room every frame.
import * as THREE from "three";
import { CATALOG_BY_ID, type ShopItem } from "@/lib/game/catalog";
import { levelFromXp } from "@/lib/game/progression";
import { connectQuizOpen, trendPages } from "@/lib/game/engine";
import type { PublicTrend } from "@/lib/trends";
import type { NewsEvent, PlayerState } from "@/lib/types";
import { REGIONS } from "@/lib/types";
import type { World } from "@/lib/client/world";
import { bookshelf, box, chair, clock, collectible, curtain, cyl, desk, flag, frame, globe, lamp, laptop, mat, metal, mug, plant, rugMesh, sphere, windowMesh } from "./models";
import { CATEGORY_META } from "../ui/icons";
import { shade, softDot, wallpaper, woodFloor, worldTexture } from "./textures";

export type RoomId = "office" | "library" | "situation" | "briefing" | "rooftop";

export interface Hot {
  /** what the click does; Room3D maps it to a handler */
  key: string;
  arg?: string;
  label: string;
  hint?: string;
  obj: THREE.Object3D;
  /** small, numerous hotspots (map markers) that skip the "explore" pulse */
  minor?: boolean;
}

export interface RoomData {
  player: PlayerState;
  world: World | null;
  trends: PublicTrend[];
  events: NewsEvent[];
  now: Date;
}

export interface Built {
  root: THREE.Group;
  hots: Hot[];
  update: (t: number, dt: number) => void;
  camera: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  background: string;
  exposure: number;
  /** where the avatar stands (x, z) and the light colour around them */
  avatar: [number, number];
  setSpin?: (on: boolean) => void;
  fog?: THREE.Fog;
}

const get = (id: string | undefined): ShopItem | undefined => (id ? CATALOG_BY_ID.get(id) : undefined);

function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0): T {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  return o;
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (g.measureText(next).width > maxW && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines) break;
    } else cur = next;
  }
  if (lines.length < maxLines && cur) lines.push(cur);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "…");
  return lines;
}

function rand(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const FONT = "'Nunito Variable', 'Nunito', system-ui, sans-serif";
const DISPLAY = "'Fredoka Variable', 'Fredoka', system-ui, sans-serif";

/** Floor, back wall and the 2 side walls of a box-shaped room. */
function shell(w: number, d: number, h: number, floor: THREE.Material, wall: THREE.Material, side?: THREE.Material, ceiling = "#efe8dc") {
  const g = new THREE.Group();
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floor);
  f.rotation.x = -Math.PI / 2;
  f.receiveShadow = true;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wall);
  back.position.set(0, h / 2, -d / 2);
  back.receiveShadow = true;
  const sm = side ?? wall;
  const l = new THREE.Mesh(new THREE.PlaneGeometry(d, h), sm);
  l.rotation.y = Math.PI / 2;
  l.position.set(-w / 2, h / 2, 0);
  l.receiveShadow = true;
  const r = l.clone();
  r.rotation.y = -Math.PI / 2;
  r.position.x = w / 2;
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(ceiling, { rough: 1 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = h;
  g.add(f, back, l, r, ceil);
  return g;
}

/** Skirting board and a chair rail along the back and side walls. */
function trim(w: number, d: number, color: string, rail = 1.05) {
  const g = new THREE.Group();
  const m = mat(color, { rough: 0.5 });
  g.add(at(box(w, 0.14, 0.04, m), 0, 0.07, -d / 2 + 0.02), at(box(w, 0.05, 0.05, m), 0, rail, -d / 2 + 0.025));
  for (const s of [-1, 1]) {
    const sk = at(box(0.04, 0.14, d, m), s * (w / 2 - 0.02), 0.07, 0);
    const rl = at(box(0.05, 0.05, d, m), s * (w / 2 - 0.025), rail, 0);
    g.add(sk, rl);
  }
  return g;
}

/** Raised panels on the lower part of the back wall. */
function wainscot(w: number, d: number, color: string, h = 1.0) {
  const g = new THREE.Group();
  const n = Math.round(w / 1.1);
  const pw = w / n;
  const m = mat(shade(color, 0.04), { rough: 0.55 });
  g.add(at(box(w, h, 0.02, mat(color, { rough: 0.6 })), 0, h / 2, -d / 2 + 0.01));
  for (let i = 0; i < n; i++) {
    const p = at(box(pw - 0.16, h - 0.32, 0.02, m), -w / 2 + pw * (i + 0.5), h / 2 + 0.02, -d / 2 + 0.03);
    p.castShadow = false;
    g.add(p);
  }
  return g;
}

function dust(n: number, spread: [number, number, number], center: [number, number, number], color = "#fff3d0", size = 0.035) {
  const geo = new THREE.BufferGeometry();
  const r = rand(77);
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = center[0] + (r() - 0.5) * spread[0];
    p[i * 3 + 1] = center[1] + (r() - 0.5) * spread[1];
    p[i * 3 + 2] = center[2] + (r() - 0.5) * spread[2];
  }
  geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: softDot(), color, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.userData.base = Float32Array.from(p);
  return pts;
}
function driftDust(pts: THREE.Points, t: number) {
  const pos = pts.geometry.attributes.position as THREE.BufferAttribute;
  const base = pts.userData.base as Float32Array;
  for (let i = 0; i < pos.count; i++) {
    pos.setX(i, base[i * 3] + Math.sin(t * 0.21 + i) * 0.12);
    pos.setY(i, base[i * 3 + 1] + Math.sin(t * 0.13 + i * 1.7) * 0.15);
  }
  pos.needsUpdate = true;
}

function glow(color: string, size: number, opacity = 0.6) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.set(size, size, 1);
  return s;
}

function keyLight(color: string, intensity: number, pos: [number, number, number], target: [number, number, number] = [0, 0, 0], size = 6) {
  const l = new THREE.DirectionalLight(color, intensity);
  l.position.set(...pos);
  l.target.position.set(...target);
  l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048);
  l.shadow.camera.left = -size;
  l.shadow.camera.right = size;
  l.shadow.camera.top = size;
  l.shadow.camera.bottom = -size;
  l.shadow.camera.near = 0.5;
  l.shadow.camera.far = 30;
  l.shadow.bias = -0.0004;
  l.shadow.normalBias = 0.02;
  l.shadow.radius = 4;
  return l;
}

function waveCloth(m: THREE.Mesh, t: number, amp: number, freq: number, pin: "left" | "top", w: number) {
  const pos = (m.geometry as THREE.BufferGeometry).attributes.position as THREE.BufferAttribute;
  const base = m.userData.base as Float32Array;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const y = base[i * 3 + 1];
    const k = pin === "left" ? (x + w / 2) / w : 0.4 + (0.5 - y / 2);
    pos.setZ(i, base[i * 3 + 2] + Math.sin(x * freq - t * 3 + y * 2) * amp * k);
  }
  pos.needsUpdate = true;
  (m.geometry as THREE.BufferGeometry).computeVertexNormals();
}

// ---------------------------------------------------------------- outside views

const SKY: Record<string, [string, string]> = {
  basement: ["#9ccbe8", "#e8f1e0"],
  city: ["#3b5a9a", "#f3a86b"],
  harbor: ["#6fb2e0", "#d9eef8"],
  alpine: ["#6aa5dd", "#e2f0fb"],
  situation: ["#0a1222", "#1b2b4d"],
  embassy: ["#8bbbe0", "#f2e6c9"],
  orbital: ["#000208", "#060c22"],
  desert: ["#e08a4a", "#f7d59a"],
  rainforest: ["#8fc7c0", "#e3f2e0"],
};

function outsideTex(art: string, world: World | null) {
  return canvasTex(512, 512, (g) => {
    const [top, bot] = SKY[art] ?? SKY.basement;
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, top);
    grd.addColorStop(1, bot);
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 512);
    const r = rand(art.length * 13);
    if (art === "orbital") {
      for (let i = 0; i < 200; i++) {
        g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
        g.fillRect(r() * 512, r() * 512, 1.5, 1.5);
      }
      const earth = worldTexture(world, "atlas").image as HTMLCanvasElement;
      g.save();
      g.beginPath();
      g.arc(256, 760, 470, 0, Math.PI * 2);
      g.clip();
      g.drawImage(earth, 600, 200, 900, 600, -214, 290, 940, 480);
      const shadeG = g.createRadialGradient(256, 760, 380, 256, 760, 470);
      shadeG.addColorStop(0, "rgba(0,0,0,0)");
      shadeG.addColorStop(1, "rgba(0,10,30,.55)");
      g.fillStyle = shadeG;
      g.fillRect(0, 0, 512, 512);
      g.restore();
      g.strokeStyle = "rgba(120,190,255,.8)";
      g.lineWidth = 6;
      g.beginPath();
      g.arc(256, 760, 472, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      return;
    }
    if (art === "situation" || art === "city") {
      const night = art === "situation";
      for (let i = 0; i < 26; i++) {
        const x = i * 22 - 10 + r() * 10;
        const w = 20 + r() * 30;
        const h = 120 + r() * 260;
        g.fillStyle = night ? "#0d1628" : "#2b3a5e";
        g.fillRect(x, 512 - h, w, h);
        for (let wy = 512 - h + 8; wy < 500; wy += 12)
          for (let wx = x + 4; wx < x + w - 4; wx += 8)
            if (r() > 0.55) {
              g.fillStyle = r() > 0.8 ? "#ffe9a8" : "#ffd27a";
              g.globalAlpha = 0.85;
              g.fillRect(wx, wy, 4, 6);
              g.globalAlpha = 1;
            }
      }
      return;
    }
    if (art === "harbor") {
      g.fillStyle = "#2f74a8";
      g.fillRect(0, 300, 512, 212);
      g.fillStyle = "rgba(255,255,255,.25)";
      for (let i = 0; i < 40; i++) g.fillRect(r() * 512, 310 + r() * 200, 20 + r() * 30, 2);
      // container ship
      g.fillStyle = "#1d2b3a";
      g.fillRect(90, 270, 260, 34);
      const cols = ["#c0392b", "#2c6fbb", "#e0a526", "#2f8f4a", "#e67e22"];
      for (let i = 0; i < 12; i++) {
        g.fillStyle = cols[i % 5];
        g.fillRect(110 + i * 18, 246 - (i % 3) * 12, 16, 24 + (i % 3) * 12);
      }
      g.fillStyle = "#f4f1ea";
      g.fillRect(320, 220, 22, 50);
      // cranes
      g.strokeStyle = "#e0a526";
      g.lineWidth = 6;
      for (const cx of [400, 470]) {
        g.beginPath();
        g.moveTo(cx, 300);
        g.lineTo(cx, 150);
        g.lineTo(cx - 90, 150);
        g.stroke();
      }
      return;
    }
    if (art === "alpine" || art === "basement" || art === "embassy") {
      const peaks = art === "alpine";
      g.fillStyle = peaks ? "#7e93ad" : "#8fae7a";
      g.beginPath();
      g.moveTo(0, 512);
      for (let x = 0; x <= 512; x += 32) g.lineTo(x, (peaks ? 220 : 360) + Math.sin(x * 0.02) * (peaks ? 40 : 20) + r() * (peaks ? 80 : 20));
      g.lineTo(512, 512);
      g.fill();
      if (peaks) {
        g.fillStyle = "#f4f8fb";
        for (const [x, y] of [
          [120, 200],
          [330, 180],
        ]) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x - 50, y + 60);
          g.lineTo(x + 50, y + 60);
          g.fill();
        }
        g.fillStyle = "#4f7a52";
        g.fillRect(0, 420, 512, 92);
      }
      // trees
      for (let i = 0; i < 14; i++) {
        const x = r() * 512;
        const y = 400 + r() * 100;
        g.fillStyle = shade("#3f7a43", (r() - 0.5) * 0.2);
        g.beginPath();
        g.arc(x, y, 18 + r() * 18, 0, Math.PI * 2);
        g.fill();
      }
      if (art === "basement") {
        g.fillStyle = "#8a8f96";
        g.fillRect(0, 470, 512, 42);
      }
      return;
    }
    if (art === "desert") {
      for (let k = 0; k < 3; k++) {
        g.fillStyle = ["#e9a466", "#d98b4f", "#c4733b"][k];
        g.beginPath();
        g.moveTo(0, 512);
        for (let x = 0; x <= 512; x += 16) g.lineTo(x, 300 + k * 60 + Math.sin(x * 0.012 + k * 2) * 40);
        g.lineTo(512, 512);
        g.fill();
      }
      g.fillStyle = "#fff4d6";
      g.beginPath();
      g.arc(380, 150, 36, 0, Math.PI * 2);
      g.fill();
      return;
    }
    if (art === "rainforest") {
      for (let i = 0; i < 60; i++) {
        g.fillStyle = shade("#2f7a4a", (r() - 0.5) * 0.25);
        g.beginPath();
        g.arc(r() * 512, 180 + r() * 340, 30 + r() * 50, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
}

// ---------------------------------------------------------------- office

const WALL: Record<string, [string, string, string]> = {
  basement: ["#d6ccb6", "#7d6448", "#8b7a63"],
  city: ["#dde6ef", "#3d4f66", "#8a6a4a"],
  harbor: ["#dcebe5", "#2f5b6e", "#7d5f45"],
  alpine: ["#efe3d0", "#6b4a2b", "#9b7650"],
  situation: ["#2a3442", "#141b24", "#3a3f48"],
  embassy: ["#e7d7c0", "#5a3620", "#6c3f26"],
  orbital: ["#252c4d", "#12162b", "#3a4060"],
  desert: ["#f1dfc4", "#8a5a36", "#9a6a44"],
  rainforest: ["#dfeada", "#3f5a3a", "#6b5236"],
};

function wallMapTex(item: ShopItem | undefined, world: World | null) {
  const art = item?.art ?? "map";
  if (art === "map-digital") return worldTexture(world, "night");
  if (item?.id === "map-antique" || art === "cork") return worldTexture(world, "parchment");
  return worldTexture(world, "atlas");
}

function monitorRig(item: ShopItem | undefined, screenTex: THREE.Texture) {
  const art = item?.art ?? "laptop";
  if (art === "laptop") return laptop(screenTex);
  const g = new THREE.Group();
  const frameM = mat(item?.color ?? "#20252d", { rough: 0.35, metal: 0.5 });
  const scrM = new THREE.MeshStandardMaterial({ map: screenTex, emissive: new THREE.Color("#fff"), emissiveMap: screenTex, emissiveIntensity: 0.85, color: "#111", roughness: 0.25 });
  const panel = (w: number, h: number, x: number, y: number, ry: number) => {
    const p = new THREE.Group();
    p.add(box(w + 0.03, h + 0.03, 0.03, frameM, 0.01));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrM);
    s.position.z = 0.017;
    p.add(s);
    p.position.set(x, y, 0);
    p.rotation.y = ry;
    return p;
  };
  const stand = at(cyl(0.015, 0.02, 0.22, metal("#5c6670")), 0, 0.11, -0.05);
  const foot = at(box(0.26, 0.015, 0.16, metal("#4a525c"), 0.005), 0, 0.008, -0.05);
  g.add(stand, foot);
  if (art === "wall") {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.add(panel(0.34, 0.2, (i - 1) * 0.36, 0.28 + j * 0.22, -(i - 1) * 0.25));
  } else if (item?.id === "mon-curved") {
    g.add(panel(0.42, 0.26, -0.4, 0.34, 0.32), panel(0.42, 0.26, 0, 0.34, 0), panel(0.42, 0.26, 0.4, 0.34, -0.32));
  } else g.add(panel(0.5, 0.3, -0.27, 0.36, 0.22), panel(0.5, 0.3, 0.27, 0.36, -0.22));
  return g;
}

function headlinesTex(events: NewsEvent[], accent: string) {
  return canvasTex(512, 320, (g) => {
    g.fillStyle = "#0e1826";
    g.fillRect(0, 0, 512, 320);
    g.fillStyle = accent;
    g.fillRect(0, 0, 512, 44);
    g.fillStyle = "#0e1826";
    g.font = `800 24px ${DISPLAY}`;
    g.fillText("WORLDPULSE · TODAY", 18, 31);
    const top = [...events].sort((a, b) => b.importance.score - a.importance.score).slice(0, 4);
    g.font = `700 21px ${FONT}`;
    let y = 80;
    for (const e of top) {
      g.fillStyle = "#ffd76a";
      g.fillRect(18, y - 15, 8, 8);
      g.fillStyle = "#eaf2ff";
      for (const line of wrap(g, e.title, 450, 2)) {
        g.fillText(line, 36, y);
        y += 26;
      }
      y += 12;
    }
    if (!top.length) {
      g.fillStyle = "#eaf2ff";
      g.fillText("No stories yet today.", 18, 90);
    }
  });
}

function plaqueTex(rank: string, level: number) {
  return canvasTex(256, 320, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 320);
    grd.addColorStop(0, "#1b2a44");
    grd.addColorStop(1, "#0d1626");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 320);
    g.strokeStyle = "#e0b84a";
    g.lineWidth = 6;
    g.strokeRect(14, 14, 228, 292);
    g.fillStyle = "#e0b84a";
    g.beginPath();
    g.arc(128, 120, 54, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1b2a44";
    g.font = `800 56px ${DISPLAY}`;
    g.textAlign = "center";
    g.fillText(String(level), 128, 140);
    g.fillStyle = "#ffe3a3";
    g.font = `800 26px ${DISPLAY}`;
    const lines = wrap(g, rank, 210, 2);
    lines.forEach((l, i) => g.fillText(l, 128, 222 + i * 32));
    g.fillStyle = "rgba(255,255,255,.6)";
    g.font = `700 15px ${FONT}`;
    g.fillText("CERTIFIED ANALYST", 128, 288);
  });
}

function specialRug(item: ShopItem | undefined, world: World | null, w: number, d: number) {
  if (item?.art === "rug-map") {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: worldTexture(world, "atlas"), roughness: 0.95, color: "#e8e2d6" }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.006;
    m.receiveShadow = true;
    const border = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.16, d + 0.16), mat(item.color, { rough: 1 }));
    border.rotation.x = -Math.PI / 2;
    border.position.y = 0.004;
    border.receiveShadow = true;
    const g = new THREE.Group();
    g.add(border, m);
    return g;
  }
  if (item?.art === "rug-compass") {
    const t = canvasTex(512, 512, (g) => {
      g.fillStyle = item.color;
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = item.accent ?? "#e0b84a";
      g.lineWidth = 10;
      g.beginPath();
      g.arc(256, 256, 200, 0, Math.PI * 2);
      g.stroke();
      g.lineWidth = 3;
      g.beginPath();
      g.arc(256, 256, 160, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = item.accent ?? "#e0b84a";
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const L = i % 2 ? 110 : 190;
        g.beginPath();
        g.moveTo(256 + Math.cos(a) * L, 256 + Math.sin(a) * L);
        g.lineTo(256 + Math.cos(a + 0.35) * 30, 256 + Math.sin(a + 0.35) * 30);
        g.lineTo(256 + Math.cos(a - 0.35) * 30, 256 + Math.sin(a - 0.35) * 30);
        g.fill();
      }
      g.font = `800 34px ${DISPLAY}`;
      g.textAlign = "center";
      g.fillText("N", 256, 40);
    });
    const m = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, d) / 2 + 0.2, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.006;
    m.receiveShadow = true;
    return m;
  }
  return rugMesh(item, w, d);
}

function buildOffice(d: RoomData): Built {
  const { player, world } = d;
  const e = player.equipped;
  const bg = get(e.background) ?? CATALOG_BY_ID.get("bg-basement")!;
  const [wallC, trimC, floorC] = WALL[bg.art] ?? WALL.basement;
  const dark = bg.art === "situation" || bg.art === "orbital";
  const W = 9;
  const D = 6;
  const H = 3.4;
  const root = new THREE.Group();
  const hots: Hot[] = [];
  root.add(shell(W, D, H, new THREE.MeshStandardMaterial({ map: woodFloor(floorC), roughness: 0.55 }), new THREE.MeshStandardMaterial({ map: wallpaper(wallC, trimC), roughness: 0.9 })));
  root.add(wainscot(W, D, shade(trimC, 0.05)), trim(W, D, trimC));

  // window with the office's view, curtains and a sill plant
  const win = windowMesh(1.7, 1.4, outsideTex(bg.art, world), dark ? "#2a2f3a" : "#f2ede2");
  at(win, -2.85, 2.0, -D / 2 + 0.08);
  root.add(win);
  const cl = curtain(0.7, 2.2, dark ? "#3a2f5a" : "#9b2d2d");
  const cr = curtain(0.7, 2.2, dark ? "#3a2f5a" : "#9b2d2d");
  at(cl, -3.95, 1.75, -D / 2 + 0.16);
  at(cr, -1.75, 1.75, -D / 2 + 0.16);
  const rod = at(cyl(0.02, 0.02, 2.8, metal("#b08d57")), -2.85, 2.9, -D / 2 + 0.15);
  rod.rotation.z = Math.PI / 2;
  root.add(cl, cr, rod);
  const winGlow = new THREE.SpotLight(dark ? "#7aa6ff" : "#fff2d9", dark ? 6 : 14, 7, 0.75, 0.8, 1.4);
  winGlow.position.set(-2.85, 2.2, -D / 2 + 0.3);
  winGlow.target.position.set(-1.6, 0, 0.8);
  root.add(winGlow, winGlow.target);
  hots.push({ key: "decorate", label: "Window", hint: "Change your office style", obj: win });

  // wall map
  const mapItem = get(e.wallmap);
  const mapTex = wallMapTex(mapItem, world);
  const map = frame(2.4, 1.2, mapTex, mapItem?.accent ?? "#6b4a2b");
  if (mapItem?.art === "map-digital") {
    const scr = map.children[map.children.length - 1] as THREE.Mesh;
    scr.material = new THREE.MeshStandardMaterial({ map: mapTex, emissive: new THREE.Color(mapItem.accent ?? "#4fd1ff"), emissiveMap: mapTex, emissiveIntensity: 0.8 });
  }
  at(map, -0.1, 2.45, -D / 2 + 0.04);
  root.add(map);
  if (mapItem?.art === "cork") {
    const pinM = mat("#d0342c", { rough: 0.3 });
    const pts: [number, number][] = [
      [-0.9, 2.7],
      [-0.2, 2.3],
      [0.5, 2.6],
      [0.8, 2.15],
    ];
    pts.forEach(([x, y]) => root.add(at(sphere(0.025, pinM, 10), x, y, -D / 2 + 0.08)));
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y - 0.02, -D / 2 + 0.07)));
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.004, 4), pinM));
  }
  hots.push({ key: "map", label: "Wall map", hint: "Back to the world map", obj: map });

  // floating display shelf with collectibles under the map
  const display = (e.display ?? []).map(get).filter(Boolean) as ShopItem[];
  const shelf = new THREE.Group();
  shelf.add(at(box(2.6, 0.05, 0.32, mat(shade(trimC, 0.08), { rough: 0.45 }), 0.01), 0, 0, 0));
  shelf.add(at(box(2.6, 0.02, 0.02, mat("#ffe3a3", { emissive: "#ffd27a", emissiveIntensity: 1.2 })), 0, -0.03, 0.14));
  const slots = Math.max(display.length, 1);
  display.slice(0, 6).forEach((it, i) => {
    const m = collectible(it);
    m.scale.setScalar(1.45);
    m.position.set(-1.1 + (2.2 * (i + 0.5)) / Math.min(6, slots), 0.025, 0);
    m.userData.spinBase = m.rotation.y;
    m.name = "showpiece";
    shelf.add(m);
  });
  if (!display.length) {
    const ghost = at(box(0.3, 0.3, 0.2, mat("#ffffff", { opacity: 0.12 })), 0, 0.17, 0);
    shelf.add(ghost);
  }
  at(shelf, -0.1, 1.48, -D / 2 + 0.17);
  root.add(shelf);
  const shelfLight = new THREE.SpotLight("#ffe7b8", 6, 2.2, 0.9, 0.6, 1.5);
  shelfLight.position.set(-0.1, 2.0, -D / 2 + 0.55);
  shelfLight.target.position.set(-0.1, 1.4, -D / 2 + 0.1);
  root.add(shelfLight, shelfLight.target);
  hots.push({ key: "decorate", label: "Display shelf", hint: display.length ? `${display.length} collectibles · arrange them` : "Show off your collectibles", obj: shelf });

  // bookshelf
  const shelfItem = get(e.bookshelf);
  const tall = shelfItem?.art === "shelf-tall";
  const bs = bookshelf(tall ? 1.7 : 1.4, tall ? 2.9 : 2.1, shelfItem?.color ?? "#6e4527", 4);
  at(bs, 3.35, 0, -D / 2 + 0.22);
  root.add(bs);
  hots.push({ key: "library", label: "Bookshelf", hint: "Go to the Library floor", obj: bs });

  // rank plaque and clock
  const info = levelFromXp(player.xp);
  const plaque = frame(0.5, 0.62, plaqueTex(info.rank.name, info.level), "#b08d57");
  at(plaque, 1.85, 1.75, -D / 2 + 0.04);
  root.add(plaque);
  hots.push({ key: "profile", label: info.rank.name, hint: "Your rank. Open your profile", obj: plaque });
  const clk = clock();
  at(clk, 1.85, 2.65, -D / 2 + 0.05);
  root.add(clk);

  // rug, desk, chair, monitor, lamp, mug
  root.add(at(specialRug(get(e.rug), world, 3.4, 2.2), 0, 0, 0.55));
  const deskItem = get(e.desk);
  const dk = desk(deskItem);
  at(dk, 0.2, 0, 0.3);
  root.add(dk);
  const deskTop = deskItem?.art === "desk-glass" ? 0.81 : deskItem?.art === "desk-command" ? 0.8 : 0.8;
  const monItem = get(e.monitor);
  const scr = headlinesTex(d.events, monItem?.accent ?? "#5fb3ff");
  const mon = monitorRig(monItem, scr);
  at(mon, 0.2, deskTop, 0.25);
  if (monItem?.art === "laptop" || !monItem) mon.scale.setScalar(1.5);
  root.add(mon);
  const lampItem = get(e.lamp);
  const lp = lamp(lampItem);
  if (lampItem?.art === "lamp-arc") at(lp, -1.75, 0, -0.3, 0.2);
  else at(lp, -0.65, deskTop, 0.15);
  root.add(lp);
  root.add(at(mug(), 0.95, deskTop, 0.55));
  const papers = at(box(0.3, 0.01, 0.22, mat("#f7f3ea", { rough: 0.9 })), 0.85, deskTop + 0.005, 0.2, 0.3);
  root.add(papers);
  const ch = chair(dark ? "#1d2230" : "#5a2f22");
  at(ch, 0.9, 0, 1.25, Math.PI + 0.5);
  root.add(ch);
  hots.push({ key: "briefing", label: "Your desk", hint: "Open today's briefings", obj: dk });
  hots.push({ key: "briefing", label: "Your screens", hint: "Read today's top stories", obj: mon });

  // globe on a side table
  const globeItem = get(e.globe);
  let spinner: THREE.Object3D | null = null;
  if (globeItem) {
    const table = new THREE.Group();
    table.add(at(cyl(0.32, 0.32, 0.04, mat("#5a3a22", { rough: 0.4 })), 0, 0.62, 0), at(cyl(0.04, 0.06, 0.6, mat("#5a3a22", { rough: 0.5 })), 0, 0.31, 0), at(cyl(0.22, 0.25, 0.03, mat("#5a3a22")), 0, 0.015, 0));
    const gl = globe(world, globeItem);
    gl.scale.setScalar(globeItem.art === "armillary" ? 1.15 : 1.4);
    gl.position.y = 0.64;
    table.add(gl);
    gl.traverse((o) => {
      if (o.name === "spin") spinner = o;
    });
    at(table, 2.2, 0, 1.5);
    root.add(table);
    hots.push({ key: "spin", label: "Globe", hint: "Give it a spin", obj: table });
  }

  // plant, flag, pet spot
  const pl = plant(get(e.plant));
  pl.scale.setScalar(1.5);
  at(pl, -4.0, 0, -2.4);
  root.add(pl);
  const flagItem = get(e.flag);
  let cloth: THREE.Mesh | null = null;
  if (flagItem) {
    const f = flag(flagItem.color, flagItem.accent ?? "#ffffff", flagItem.art);
    at(f, 4.05, 0, 0.6, -0.6);
    root.add(f);
    cloth = f.getObjectByName("cloth") as THREE.Mesh;
  }

  // lights
  const sun = keyLight(dark ? "#9fb6ff" : "#fff1d6", dark ? 0.9 : 2.2, [-5, 7, 5], [0, 0, -1]);
  // recessed ceiling lights
  for (const [x, z] of [
    [-1.6, -0.6],
    [1.8, -0.6],
    [0.1, 1.4],
  ]) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), new THREE.MeshBasicMaterial({ color: "#fff6dc", toneMapped: false }));
    disc.rotation.x = Math.PI / 2;
    disc.position.set(x, H - 0.005, z);
    root.add(disc, at(glow("#ffe7b8", 0.55, 0.25), x, H - 0.05, z));
  }
  const pl2 = new THREE.PointLight("#ffd9a0", dark ? 10 : 7, 9, 1.5);
  pl2.position.set(0.2, 2.9, 0.4);
  root.add(pl2, sun, sun.target, new THREE.HemisphereLight(dark ? "#5a6a9a" : "#fff8ee", dark ? "#1a1a2a" : "#6b5040", dark ? 0.55 : 0.9));
  const motes = dust(70, [3, 2.6, 3], [-2.2, 1.6, -0.6]);
  root.add(motes);

  let spinOn = false;
  let spinV = 0;
  const shows: THREE.Object3D[] = [];
  shelf.traverse((o) => o.name === "showpiece" && shows.push(o));
  const hand = (n: string) => clk.getObjectByName(n)!;
  return {
    root,
    hots,
    camera: { pos: [0, 2.05, 6.4], look: [0, 1.35, -0.6], fov: 44 },
    background: dark ? "#0b0f1a" : "#1b1410",
    exposure: dark ? 1.1 : 1.0,
    avatar: [-2.3, 1.6],
    setSpin: (on) => (spinOn = on),
    update(t, dt) {
      const now = new Date();
      hand("hour").rotation.z = -((now.getHours() % 12) + now.getMinutes() / 60) * (Math.PI / 6);
      hand("minute").rotation.z = -(now.getMinutes() + now.getSeconds() / 60) * (Math.PI / 30);
      hand("second").rotation.z = -now.getSeconds() * (Math.PI / 30);
      spinV += ((spinOn ? 4 : 0.25) - spinV) * Math.min(1, dt * 2);
      if (spinner) spinner.rotation.y += spinV * dt;
      shows.forEach((s, i) => (s.rotation.y = (s.userData.spinBase as number) + Math.sin(t * 0.4 + i) * 0.35));
      waveCloth(cl, t * 0.4, 0.02, 3, "top", 0.7);
      waveCloth(cr, t * 0.4 + 1, 0.02, 3, "top", 0.7);
      if (cloth) waveCloth(cloth, t, 0.05, 6, "left", 0.9);
      driftDust(motes, t);
      pl2.intensity = (dark ? 10 : 7) * (1 + Math.sin(t * 7) * 0.004);
    },
  };
}

// ---------------------------------------------------------------- library

function bookMesh(color: string, h: number, progress: number, ready: boolean) {
  const g = new THREE.Group();
  const cover = mat(color, { rough: 0.55 });
  g.add(box(0.075, h, 0.26, cover, 0.008));
  const gold = mat("#e0b84a", { metal: 0.9, rough: 0.3, emissive: ready ? "#ffcc55" : undefined, emissiveIntensity: ready ? 0.8 : 1 });
  g.add(at(box(0.078, 0.012, 0.25, gold), 0, h / 2 - 0.04, 0), at(box(0.078, 0.012, 0.25, gold), 0, -h / 2 + 0.04, 0));
  // reading progress as a gold band filling up the spine
  const fill = Math.max(0.02, Math.min(1, progress)) * (h - 0.12);
  g.add(at(box(0.079, fill, 0.03, gold), 0, -h / 2 + 0.06 + fill / 2, 0.115));
  g.position.y = h / 2;
  const wrapG = new THREE.Group();
  wrapG.add(g);
  return wrapG;
}

function buildLibrary(d: RoomData): Built {
  const { player, trends, world } = d;
  const W = 9;
  const D = 6;
  const H = 3.8;
  const root = new THREE.Group();
  const hots: Hot[] = [];
  root.add(shell(W, D, H, new THREE.MeshStandardMaterial({ map: woodFloor("#6b4325", "lib"), roughness: 0.4, metalness: 0.05 }), new THREE.MeshStandardMaterial({ map: wallpaper("#2f4f45", "#3b2616", "lib"), roughness: 0.9 }), undefined, "#3b2616"));
  root.add(wainscot(W, D, "#4a2e1a", 0.9), trim(W, D, "#3b2616", 0.92));

  const books = trends.filter((t) => player.trendBooks?.[t.id]?.following).slice(0, 12);
  // 3 tall bookcases: the middle shelf of each holds your trend books
  const cases = [-3.35, -1.65, 1.65];
  let bi = 0;
  cases.forEach((x, ci) => {
    const bc = bookshelf(1.5, 3.2, "#4d2f1c", 11 + ci, ["#5a1f2b", "#1f3e5f", "#2f5b3a", "#6a5520", "#3b2e4a"]);
    at(bc, x, 0, -D / 2 + 0.22);
    root.add(bc);
    // a lit shelf for trend books
    const ledge = at(box(1.42, 0.04, 0.4, mat("#6b4325", { rough: 0.45 })), x, 1.18, -D / 2 + 0.42);
    root.add(ledge);
    const strip = at(box(1.4, 0.015, 0.015, mat("#ffe3a3", { emissive: "#ffcf7a", emissiveIntensity: 1.5 })), x, 1.62, -D / 2 + 0.6);
    root.add(strip);
    for (let k = 0; k < 4; k++) {
      const t = books[bi];
      const bx = x - 0.5 + k * 0.33;
      if (t) {
        const pages = trendPages(player, t).length;
        const total = Math.max(1, new Set(t.links.map((l) => l.eventId)).size);
        const quiz = player.trendBooks?.[t.id]?.quiz;
        const ready = connectQuizOpen(player, t) && !quiz;
        const b = bookMesh(t.color, 0.36 + ((bi * 37) % 5) * 0.02, pages / total, ready);
        at(b, bx, 1.2, -D / 2 + 0.45, 0.08 * ((k % 2) - 0.5));
        root.add(b);
        hots.push({ key: "book", arg: t.id, label: t.name, hint: ready ? "Connect-the-dots quiz is ready!" : `${pages} of ${total} pages · open the book`, obj: b });
      } else {
        const ghost = at(box(0.075, 0.34, 0.26, mat("#e0b84a", { opacity: 0.14, emissive: "#e0b84a", emissiveIntensity: 0.3 })), bx, 1.37, -D / 2 + 0.45);
        root.add(ghost);
        hots.push({ key: "follow", label: "Empty space", hint: "Follow a trend to fill it", obj: ghost, minor: bi !== books.length });
      }
      bi++;
    }
  });

  // fireplace with antique map above
  const fp = new THREE.Group();
  const stone = mat("#8c8477", { rough: 0.9 });
  fp.add(at(box(1.7, 1.2, 0.45, stone, 0.03), 0, 0.6, 0), at(box(1.9, 0.1, 0.55, mat("#3b2616", { rough: 0.5 }), 0.02), 0, 1.25, 0.03), at(box(1.0, 0.75, 0.3, mat("#15100c", { rough: 1 })), 0, 0.42, 0.1));
  const flames: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.09 + (i % 2) * 0.03, 0.4, 12), new THREE.MeshBasicMaterial({ color: i % 2 ? "#ffb347" : "#ff7a2e", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    f.position.set(-0.28 + i * 0.14, 0.3, 0.2);
    flames.push(f);
    fp.add(f);
  }
  fp.add(at(box(0.7, 0.06, 0.12, mat("#3a2414")), 0, 0.1, 0.22));
  const fireLight = new THREE.PointLight("#ff9a3c", 9, 6, 1.6);
  fireLight.position.set(0, 0.6, 0.7);
  fp.add(fireLight, at(glow("#ff9a3c", 1.6, 0.5), 0, 0.4, 0.4));
  at(fp, 3.35, 0, -D / 2 + 0.25);
  root.add(fp);
  const amap = frame(1.5, 0.95, worldTexture(world, "parchment"), "#6b4a2b");
  at(amap, 3.35, 2.25, -D / 2 + 0.04);
  root.add(amap);
  hots.push({ key: "map", label: "Antique map", hint: "Open the world map", obj: amap });

  // reading table with green lamp and an open book
  const table = new THREE.Group();
  const tw = mat("#5a3620", { rough: 0.4 });
  table.add(at(box(2.0, 0.07, 1.0, tw, 0.02), 0, 0.76, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) table.add(at(cyl(0.04, 0.03, 0.74, tw), sx * 0.88, 0.37, sz * 0.4));
  const lp = lamp(CATALOG_BY_ID.get("lamp-desk"));
  at(lp, -0.65, 0.8, -0.15);
  table.add(lp);
  const pageTex = canvasTex(512, 256, (g) => {
    g.fillStyle = "#f6efdc";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "rgba(60,40,20,.55)";
    for (let p = 0; p < 2; p++) for (let l = 0; l < 13; l++) g.fillRect(28 + p * 256, 30 + l * 16, 190 - ((l * 37) % 60), 4);
    g.fillStyle = "rgba(0,0,0,.12)";
    g.fillRect(250, 0, 12, 256);
  });
  const open = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.9 }));
  open.rotation.x = -Math.PI / 2;
  open.position.set(0.15, 0.805, 0.05);
  open.receiveShadow = true;
  table.add(open, at(box(0.64, 0.02, 0.33, mat(books[0]?.color ?? "#5a1f2b")), 0.15, 0.79, 0.05));
  table.add(at(mug("#2b3a55"), 0.75, 0.8, 0.2));
  at(table, 0, 0, 0.6);
  root.add(table);
  hots.push({ key: books.length ? "book" : "follow", arg: books[0]?.id, label: "Reading table", hint: books.length ? "Open your first trend book" : "Find a trend to follow", obj: table });
  const arm = chair("#7a2a2a");
  arm.scale.setScalar(1.2);
  at(arm, -1.55, 0, 1.0, Math.PI - 0.9);
  root.add(arm);

  // tall arched window with rain
  const rainTex = canvasTex(256, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#22314f");
    grd.addColorStop(1, "#3c5578");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#16203a";
    g.beginPath();
    g.moveTo(0, 512);
    for (let x = 0; x <= 256; x += 16) g.lineTo(x, 420 + Math.sin(x * 0.05) * 18);
    g.lineTo(256, 512);
    g.fill();
  });
  const win = windowMesh(1.0, 1.9, rainTex, "#3b2616");
  at(win, 0, 2.0, -D / 2 + 0.08);
  root.add(win);
  const streakTex = canvasTex(128, 256, (g) => {
    g.clearRect(0, 0, 128, 256);
    const r = rand(5);
    g.strokeStyle = "rgba(200,220,255,.55)";
    g.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = r() * 128;
      const y = r() * 256;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 3, y + 18);
      g.stroke();
    }
  });
  streakTex.wrapS = streakTex.wrapT = THREE.RepeatWrapping;
  const rain = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.9), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false }));
  rain.position.set(0, 2.0, -D / 2 + 0.04);
  root.add(rain);

  // chandelier, rug, lights
  const ch = new THREE.Group();
  const brass = metal("#c9a24a", 0.3);
  ch.add(at(cyl(0.01, 0.01, 0.5, brass), 0, 3.55, 0), at(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.02, 8, 48), brass), 0, 3.2, 0));
  ch.children[1].rotation.x = Math.PI / 2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ch.add(at(cyl(0.02, 0.02, 0.1, mat("#f6efdc")), Math.cos(a) * 0.45, 3.27, Math.sin(a) * 0.45), at(sphere(0.025, mat("#fff", { emissive: "#ffd27a", emissiveIntensity: 4 }), 8), Math.cos(a) * 0.45, 3.34, Math.sin(a) * 0.45));
  }
  at(ch, 0, 0, 0.4);
  root.add(ch);
  const chl = new THREE.PointLight("#ffd9a0", 9, 10, 1.4);
  chl.position.set(0, 3.0, 0.4);
  root.add(chl, at(glow("#ffd27a", 1.6, 0.35), 0, 3.3, 0.4));
  root.add(at(rugMesh(CATALOG_BY_ID.get("rug-silk"), 3.6, 2.4), 0, 0, 0.8));
  const key = keyLight("#d8e4ff", 0.9, [-4, 7, 5], [0, 0, -1]);
  root.add(key, key.target, new THREE.HemisphereLight("#ffe9c9", "#2a1a10", 0.55));
  const motes = dust(80, [6, 2.4, 3], [0, 1.6, 0], "#ffd9a0");
  root.add(motes);

  return {
    root,
    hots,
    camera: { pos: [0, 2.1, 6.5], look: [0, 1.45, -0.8], fov: 44 },
    background: "#140d08",
    exposure: 1.05,
    avatar: [1.6, 1.7],
    update(t) {
      flames.forEach((f, i) => {
        f.scale.y = 0.8 + Math.sin(t * 9 + i * 1.7) * 0.18 + Math.sin(t * 23 + i) * 0.08;
        f.position.y = 0.3 + f.scale.y * 0.05;
      });
      fireLight.intensity = 8 + Math.sin(t * 11) * 1.2 + Math.sin(t * 27) * 0.8;
      streakTex.offset.y = (t * 0.9) % 1;
      driftDust(motes, t);
    },
  };
}

// ---------------------------------------------------------------- situation room


function regionsTex(events: NewsEvent[], read: Set<string>) {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = "#07111f";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#4fd1ff";
    g.font = `800 26px ${DISPLAY}`;
    g.fillText("REGIONS · READ", 20, 40);
    const rows = REGIONS.map((r) => ({ r, total: events.filter((e) => e.region === r).length, read: events.filter((e) => e.region === r && read.has(e.id)).length })).filter((x) => x.total);
    const max = Math.max(1, ...rows.map((x) => x.total));
    g.font = `700 19px ${FONT}`;
    rows.slice(0, 9).forEach((x, i) => {
      const y = 80 + i * 46;
      g.fillStyle = "#cfe3ff";
      g.fillText(x.r.replace(/-/g, " "), 20, y);
      g.fillStyle = "rgba(79,209,255,.18)";
      g.fillRect(20, y + 8, 470 * (x.total / max), 12);
      g.fillStyle = x.read === x.total ? "#22c55e" : "#4fd1ff";
      g.fillRect(20, y + 8, 470 * (x.read / max), 12);
    });
  });
}

function leadTex(e: NewsEvent | undefined) {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = "#130b0b";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#ef4444";
    g.fillRect(0, 0, 512, 56);
    g.fillStyle = "#fff";
    g.font = `800 28px ${DISPLAY}`;
    g.fillText("● TOP STORY", 20, 38);
    if (!e) return;
    g.font = `800 34px ${DISPLAY}`;
    wrap(g, e.title, 470, 5).forEach((l, i) => g.fillText(l, 20, 110 + i * 42));
    g.fillStyle = "rgba(255,255,255,.75)";
    g.font = `600 20px ${FONT}`;
    wrap(g, e.briefing.whatHappened?.[0]?.text ?? "", 470, 6).forEach((l, i) => g.fillText(l, 20, 350 + i * 26));
  });
}

function buildSituation(d: RoomData): Built {
  const { events, world, player } = d;
  const W = 10;
  const D = 6.5;
  const H = 3.6;
  const root = new THREE.Group();
  const hots: Hot[] = [];
  const panelTex = canvasTex(256, 256, (g) => {
    g.fillStyle = "#151c26";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#0d1219";
    g.lineWidth = 4;
    g.strokeRect(0, 0, 256, 256);
    g.fillStyle = "rgba(255,255,255,.03)";
    g.fillRect(8, 8, 240, 120);
  });
  panelTex.wrapS = panelTex.wrapT = THREE.RepeatWrapping;
  panelTex.repeat.set(8, 3);
  const floorTex = canvasTex(256, 256, (g) => {
    g.fillStyle = "#1a1f27";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#0e1217";
    g.lineWidth = 3;
    g.strokeRect(0, 0, 256, 256);
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(10, 6);
  root.add(shell(W, D, H, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.25, metalness: 0.4 }), new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.6, metalness: 0.2 }), undefined, "#0d1117"));

  // the big curved video wall with the live world map
  const mapTex = worldTexture(world, "night");
  const arc = 0.9;
  const R = 4.2;
  const vw = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.9, 64, 1, true, Math.PI - arc / 2, arc), new THREE.MeshBasicMaterial({ map: mapTex, side: THREE.BackSide, toneMapped: false }));
  mapTex.wrapS = THREE.ClampToEdgeWrapping;
  vw.scale.x = -1;
  vw.position.set(0, 2.15, -D / 2 + R + 0.25);
  root.add(vw);
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 2.0, 64, 1, true, Math.PI - arc / 2 - 0.01, arc + 0.02), mat("#0a0d12", { rough: 0.3, side: THREE.DoubleSide }));
  bezel.position.copy(vw.position);
  root.add(bezel);
  hots.push({ key: "map", label: "Global watch", hint: "Open the full world map", obj: vw });

  // a pulsing marker for every story on the map
  const read = new Set(player.briefingsRead);
  const markers: THREE.Object3D[] = [];
  const top = [...events].sort((a, b) => b.importance.score - a.importance.score);
  top.slice(0, 24).forEach((e) => {
    const u = (e.location.lng + 180) / 360;
    const v = (e.location.lat + 90) / 180;
    const ang = Math.PI + arc / 2 - u * arc;
    const x = -Math.sin(ang) * R * -1;
    const z = vw.position.z + Math.cos(ang) * R;
    const y = 2.15 - 0.95 + v * 1.9;
    const c = CATEGORY_META[e.category]?.color ?? "#ffd76a";
    const m = new THREE.Group();
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
    const halo = glow(c, 0.35, read.has(e.id) ? 0.35 : 0.9);
    m.add(dot, halo);
    m.position.set(x * 0.985, y, vw.position.z + (z - vw.position.z) * 0.985);
    m.userData.phase = markers.length;
    markers.push(m);
    root.add(m);
    hots.push({ key: "event", arg: e.id, label: e.title.length > 60 ? `${e.title.slice(0, 58)}…` : e.title, hint: read.has(e.id) ? "Read · open again" : "Open the briefing", obj: m, minor: true });
  });

  // side screens
  const side = (tex: THREE.Texture, x: number, ry: number) => {
    const g = new THREE.Group();
    g.add(box(1.5, 1.5, 0.06, mat("#0a0d12", { rough: 0.3 }), 0.02));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.42), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    s.position.z = 0.035;
    g.add(s);
    at(g, x, 2.1, -D / 2 + 0.6, ry);
    root.add(g);
    return g;
  };
  const regions = side(regionsTex(events, read), -4.0, 0.45);
  hots.push({ key: "panel", label: "Regions", hint: "See where you have blind spots", obj: regions });
  const lead = top[0];
  const leadScr = side(leadTex(lead), 4.0, -0.45);
  if (lead) hots.push({ key: "event", arg: lead.id, label: "Top story", hint: "Open the briefing", obj: leadScr });

  // console desks in a crescent
  const consoleM = mat("#1b2330", { rough: 0.35, metal: 0.5 });
  const consoles = new THREE.Group();
  for (let i = -2; i <= 2; i++) {
    const c = new THREE.Group();
    c.add(at(box(1.3, 0.75, 0.6, consoleM, 0.03), 0, 0.375, 0), at(box(1.35, 0.04, 0.7, mat("#243042", { rough: 0.25, metal: 0.6 }), 0.01), 0, 0.77, 0.02), at(box(1.25, 0.02, 0.01, mat("#4fd1ff", { emissive: "#4fd1ff", emissiveIntensity: 2 })), 0, 0.6, 0.31));
    const s = monitorRig(CATALOG_BY_ID.get("mon-dual"), headlinesTex(events.slice(Math.abs(i) * 2), "#4fd1ff"));
    s.scale.setScalar(0.9);
    s.position.set(0, 0.79, -0.05);
    c.add(s);
    const a = i * 0.32;
    c.position.set(Math.sin(a) * 4.2, 0, -0.2 + 4.2 - Math.cos(a) * 4.2 - 1.6);
    c.rotation.y = -a;
    consoles.add(c);
  }
  root.add(consoles);

  // holographic globe in the middle
  const holo = new THREE.Group();
  holo.add(at(cyl(0.45, 0.55, 0.3, mat("#1b2330", { metal: 0.7, rough: 0.3 })), 0, 0.15, 0), at(cyl(0.4, 0.4, 0.02, mat("#4fd1ff", { emissive: "#4fd1ff", emissiveIntensity: 2.5 })), 0, 0.31, 0));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 1.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: "#4fd1ff", transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 0.9;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), new THREE.MeshBasicMaterial({ map: worldTexture(world, "night"), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const wire = new THREE.Mesh(new THREE.SphereGeometry(0.53, 24, 16), new THREE.MeshBasicMaterial({ color: "#4fd1ff", wireframe: true, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
  ball.position.y = wire.position.y = 1.15;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.008, 8, 96), new THREE.MeshBasicMaterial({ color: "#7ee0ff", transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending }));
  ring.position.y = 1.15;
  ring.rotation.x = Math.PI / 2 - 0.3;
  holo.add(beam, ball, wire, ring, at(glow("#4fd1ff", 2.2, 0.35), 0, 1.15, 0));
  const hl = new THREE.PointLight("#4fd1ff", 6, 5, 1.6);
  hl.position.y = 1.2;
  holo.add(hl);
  at(holo, 0, 0, 1.4);
  root.add(holo);
  hots.push({ key: "map", label: "Holo-globe", hint: "Spin up the world map", obj: holo });

  // lights: dim, blue, with red alert strips
  const key = keyLight("#8fb0ff", 0.6, [-3, 7, 6], [0, 0, -1]);
  root.add(key, key.target, new THREE.HemisphereLight("#3a5a8a", "#05070a", 0.6));
  const strip = (x: number) => {
    const s = at(box(0.04, H - 0.2, 0.04, mat("#ef4444", { emissive: "#ef4444", emissiveIntensity: 1.5 })), x, H / 2, -D / 2 + 0.05);
    root.add(s);
    return s;
  };
  const alerts = [strip(-2.75), strip(2.75)];
  const wallWash = new THREE.PointLight("#4fd1ff", 5, 6, 1.5);
  wallWash.position.set(0, 2.0, -1.4);
  root.add(wallWash);

  return {
    root,
    hots,
    camera: { pos: [0, 2.3, 6.8], look: [0, 1.5, -0.8], fov: 46 },
    background: "#05080e",
    exposure: 1.15,
    avatar: [2.4, 2.1],
    update(t) {
      ball.rotation.y = t * 0.25;
      wire.rotation.y = -t * 0.1;
      ring.rotation.z = t * 0.4;
      (beam.material as THREE.MeshBasicMaterial).opacity = 0.07 + Math.sin(t * 2) * 0.02;
      markers.forEach((m) => {
        const s = 1 + Math.sin(t * 3 + (m.userData.phase as number)) * 0.25;
        m.children[1].scale.set(0.35 * s, 0.35 * s, 1);
      });
      const a = 0.9 + Math.sin(t * 2.2) * 0.6;
      alerts.forEach((s) => ((s.material as THREE.MeshStandardMaterial).emissiveIntensity = a));
    },
  };
}

// ---------------------------------------------------------------- briefing room

const KINDS = [
  ["FACT", "#3fbf6f"],
  ["ALLEGATION", "#f97316"],
  ["DISPUTED", "#e5484d"],
  ["OPINION", "#8e4ec6"],
  ["PREDICTION", "#2d86cc"],
] as const;

function projectorTex(e: NewsEvent | undefined) {
  return canvasTex(1024, 576, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 576);
    grd.addColorStop(0, "#f7f9fc");
    grd.addColorStop(1, "#e3e9f2");
    g.fillStyle = grd;
    g.fillRect(0, 0, 1024, 576);
    g.fillStyle = "#1b2a44";
    g.font = `800 30px ${DISPLAY}`;
    g.fillText("TODAY'S TOP STORY", 56, 76);
    g.fillStyle = e ? (CATEGORY_META[e.category]?.color ?? "#2d86cc") : "#2d86cc";
    g.fillRect(56, 92, 120, 8);
    if (!e) {
      g.fillStyle = "#1b2a44";
      g.font = `800 52px ${DISPLAY}`;
      g.fillText("No story yet. Check back soon.", 56, 220);
      return;
    }
    g.fillStyle = "#0d1a2e";
    g.font = `800 56px ${DISPLAY}`;
    wrap(g, e.title, 910, 3).forEach((l, i) => g.fillText(l, 56, 180 + i * 66));
    g.fillStyle = "#3b4a63";
    g.font = `600 28px ${FONT}`;
    wrap(g, e.briefing.whatHappened?.[0]?.text ?? "", 910, 4).forEach((l, i) => g.fillText(l, 56, 400 + i * 36));
  });
}

function buildBriefing(d: RoomData): Built {
  const { events } = d;
  const W = 10;
  const D = 7;
  const H = 4;
  const root = new THREE.Group();
  const hots: Hot[] = [];
  const carpet = canvasTex(256, 256, (g) => {
    g.fillStyle = "#3a2440";
    g.fillRect(0, 0, 256, 256);
    const r = rand(3);
    g.globalAlpha = 0.15;
    for (let i = 0; i < 3000; i++) {
      g.fillStyle = r() > 0.5 ? "#000" : "#a06ab0";
      g.fillRect(r() * 256, r() * 256, 2, 2);
    }
  });
  carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping;
  carpet.repeat.set(6, 4);
  const wallTex = canvasTex(256, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#2a3550");
    grd.addColorStop(1, "#3a4a6e");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 512);
    g.fillStyle = "rgba(255,255,255,.05)";
    g.fillRect(20, 0, 216, 512);
    g.fillStyle = "rgba(0,0,0,.25)";
    g.fillRect(0, 0, 6, 512);
  });
  wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.repeat.set(8, 1);
  root.add(shell(W, D, H, new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 }), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.8 }), undefined, "#1d2438"));

  // stage platform, projector screen, podium
  root.add(at(box(6, 0.3, 2.2, mat("#5a3a22", { rough: 0.4 }), 0.02), 0, 0.15, -D / 2 + 1.1));
  root.add(at(box(6, 0.04, 0.04, mat("#ffd76a", { emissive: "#ffcf7a", emissiveIntensity: 1.5 })), 0, 0.29, -D / 2 + 2.21));
  const lead = [...events].sort((a, b) => b.importance.score - a.importance.score)[0];
  const scrTex = projectorTex(lead);
  const screenG = new THREE.Group();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.36), new THREE.MeshStandardMaterial({ map: scrTex, emissive: new THREE.Color("#ffffff"), emissiveMap: scrTex, emissiveIntensity: 0.55, roughness: 0.9 }));
  screenG.add(scr, at(box(4.5, 0.12, 0.12, mat("#1d1f24", { metal: 0.5, rough: 0.4 })), 0, 1.24, 0.02));
  at(screenG, 0, 2.45, -D / 2 + 0.06);
  root.add(screenG);
  hots.push({ key: lead ? "event" : "none", arg: lead?.id, label: "Projector screen", hint: lead ? "Open today's top story" : "No story yet", obj: screenG });

  const podium = new THREE.Group();
  const wood = mat("#6b4325", { rough: 0.45 });
  podium.add(at(box(0.8, 1.1, 0.55, wood, 0.03), 0, 0.55, 0), at(box(0.9, 0.06, 0.6, mat("#7a4f2a", { rough: 0.35 }), 0.02), 0, 1.13, -0.02), at(cyl(0.01, 0.01, 0.35, metal("#2b2f3a")), 0.2, 1.3, 0.1), at(sphere(0.035, mat("#1d1f24", { rough: 0.6 }), 12), 0.2, 1.48, 0.12));
  const seal = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshStandardMaterial({ map: worldTexture(null, "atlas"), color: "#ffffff", roughness: 0.4, metalness: 0.2 }));
  seal.position.set(0, 0.65, 0.28);
  podium.add(seal, at(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 8, 40), metal("#e0b84a", 0.3)), 0, 0.65, 0.28));
  at(podium, -1.6, 0.3, -D / 2 + 1.4, 0.25);
  root.add(podium);
  hots.push({ key: "panel", label: "Podium", hint: "Take the stage: fact or opinion?", obj: podium });

  // the 5 labels board on the right wall
  const boardTex = canvasTex(512, 640, (g) => {
    g.fillStyle = "#f7f3ea";
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = "#0d1a2e";
    g.font = `800 38px ${DISPLAY}`;
    g.fillText("THE 5 LABELS", 40, 66);
    KINDS.forEach(([k, c], i) => {
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(40, 100 + i * 104, 432, 80, 18);
      g.fill();
      g.fillStyle = "#fff";
      g.font = `800 36px ${DISPLAY}`;
      g.fillText(k, 70, 152 + i * 104);
    });
  });
  const board = frame(1.3, 1.62, boardTex, "#3b2616");
  at(board, W / 2 - 0.04, 1.9, -1.2, -Math.PI / 2);
  root.add(board);
  hots.push({ key: "panel", label: "The 5 labels", hint: "Practise sorting real statements", obj: board });

  // rows of audience chairs
  const seatM = mat("#7a1f2b", { rough: 0.6 });
  const legM = metal("#2b2f3a", 0.4);
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < 7; i++) {
      const c = new THREE.Group();
      c.add(at(box(0.5, 0.08, 0.48, seatM, 0.03), 0, 0.46, 0), at(box(0.5, 0.55, 0.08, seatM, 0.03), 0, 0.78, -0.22), at(box(0.04, 0.44, 0.04, legM), -0.2, 0.22, 0), at(box(0.04, 0.44, 0.04, legM), 0.2, 0.22, 0));
      at(c, -2.7 + i * 0.9, 0, 1.1 + row * 1.05);
      c.rotation.y = Math.PI;
      root.add(c);
    }

  // flags on stage, spotlights
  const flags: THREE.Mesh[] = [];
  [
    ["#4b92db", "#ffffff"],
    ["#1b2a44", "#e0b84a"],
  ].forEach(([c, a], i) => {
    const f = flag(c, a, "banner");
    at(f, i ? 2.6 : -2.6, 0.3, -D / 2 + 0.5, i ? -0.3 : 0.3);
    root.add(f);
    flags.push(f.getObjectByName("cloth") as THREE.Mesh);
  });
  const spot = new THREE.SpotLight("#fff1d6", 40, 12, 0.45, 0.5, 1.4);
  spot.position.set(-1.2, 3.9, 1.5);
  spot.target.position.set(-1.6, 0.3, -D / 2 + 1.4);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0005;
  root.add(spot, spot.target);
  const key = keyLight("#cfd8ff", 0.7, [4, 7, 6], [0, 0, -1]);
  const stageWash = new THREE.PointLight("#ffe2b0", 8, 9, 1.4);
  stageWash.position.set(1.5, 3.2, -D / 2 + 2.5);
  root.add(key, key.target, stageWash, new THREE.HemisphereLight("#a9b8e6", "#3a2a3a", 1.1));
  const motes = dust(90, [4, 2.5, 4], [0, 2.6, 0.5], "#fff6d8", 0.03);
  root.add(motes);

  return {
    root,
    hots,
    camera: { pos: [0.6, 3.1, 7.0], look: [0, 1.5, -1.6], fov: 46 },
    background: "#0e1220",
    exposure: 1.05,
    avatar: [-3.2, 2.2],
    update(t) {
      flags.forEach((f, i) => waveCloth(f, t + i, 0.03, 5, "left", 0.9));
      driftDust(motes, t);
    },
  };
}

// ---------------------------------------------------------------- rooftop

function skyPhase(h: number) {
  if (h >= 7 && h < 17) return { phase: "day", top: "#4f98dc", bottom: "#cfe9ff", sun: "#fff6d8", city: "#6f86a3", light: 2.6, amb: 1.0, stars: 0 };
  if (h >= 17 && h < 20) return { phase: "dusk", top: "#2c3d78", bottom: "#f2a96b", sun: "#ffb27a", city: "#323a5e", light: 1.4, amb: 0.6, stars: 0.4 };
  if (h >= 5 && h < 7) return { phase: "dawn", top: "#5a6fb0", bottom: "#ffcf9a", sun: "#ffd6a0", city: "#454b6e", light: 1.4, amb: 0.6, stars: 0.2 };
  return { phase: "night", top: "#050b1f", bottom: "#1f3260", sun: "#c9d8ff", city: "#10172b", light: 0.5, amb: 0.35, stars: 1 };
}

function buildRooftop(d: RoomData): Built {
  const sky = skyPhase(d.now.getHours());
  const night = sky.phase === "night" || sky.phase === "dusk";
  const root = new THREE.Group();
  const hots: Hot[] = [];
  // sky dome
  const skyTex = canvasTex(16, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, sky.top);
    grd.addColorStop(0.55, sky.bottom);
    grd.addColorStop(1, sky.bottom);
    g.fillStyle = grd;
    g.fillRect(0, 0, 16, 512);
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, toneMapped: false, fog: false }));
  root.add(dome);
  if (sky.stars) {
    const n = 600;
    const p = new Float32Array(n * 3);
    const r = rand(9);
    for (let i = 0; i < n; i++) {
      const th = r() * Math.PI * 2;
      const ph = r() * 1.2;
      p[i * 3] = Math.cos(th) * Math.sin(ph) * 70;
      p[i * 3 + 1] = Math.cos(ph) * 70;
      p[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * 70;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    root.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.35, map: softDot(), transparent: true, opacity: sky.stars, depthWrite: false, color: "#ffffff", fog: false })));
  }
  const orb = glow(sky.sun, night ? 6 : 14, night ? 0.9 : 1);
  orb.position.set(night ? -18 : 22, night ? 22 : 18, -60);
  root.add(orb, at(sphere(night ? 1.4 : 2.2, new THREE.MeshBasicMaterial({ color: sky.sun, toneMapped: false, fog: false })), orb.position.x, orb.position.y, -60.5));

  // skyline
  const r = rand(5);
  const winTex = canvasTex(64, 128, (g) => {
    g.fillStyle = sky.city;
    g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 128; y += 10)
      for (let x = 5; x < 64; x += 10) {
        const on = r() > (night ? 0.45 : 0.85);
        g.fillStyle = on ? (night ? "#ffd98a" : "#cfe6ff") : shade(sky.city, -0.06);
        g.fillRect(x, y, 5, 6);
      }
  });
  winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
  const city = new THREE.Group();
  for (let i = 0; i < 70; i++) {
    const w = 2 + r() * 4;
    const h = 8 + r() * 24;
    const dpt = 2 + r() * 4;
    const t = winTex.clone();
    t.repeat.set(Math.round(w / 2), Math.round(h / 4));
    t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dpt), new THREE.MeshStandardMaterial({ map: t, emissive: night ? new THREE.Color("#ffffff") : undefined, emissiveMap: night ? t : null, emissiveIntensity: night ? 0.7 : 0, roughness: 0.8 }));
    const ang = -1.25 + (i / 70) * 2.5 + (r() - 0.5) * 0.05;
    const dist = 34 + r() * 30;
    m.position.set(Math.sin(ang) * dist, h / 2 - 24, -Math.cos(ang) * dist);
    m.rotation.y = -ang;
    city.add(m);
    if (night && r() > 0.7) {
      const beacon = glow("#ff4d4d", 1.2, 0.9);
      beacon.position.set(m.position.x, h - 24 + 0.4, m.position.z);
      beacon.userData.blink = r() * 6;
      city.add(beacon);
    }
  }
  root.add(city);

  // roof deck
  const deckTex = canvasTex(256, 256, (g) => {
    g.fillStyle = "#8a95a3";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#6e7884";
    g.lineWidth = 3;
    for (let i = 0; i <= 256; i += 64) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }
    const rr = rand(4);
    g.globalAlpha = 0.1;
    for (let k = 0; k < 2000; k++) {
      g.fillStyle = rr() > 0.5 ? "#000" : "#fff";
      g.fillRect(rr() * 256, rr() * 256, 2, 2);
    }
  });
  deckTex.wrapS = deckTex.wrapT = THREE.RepeatWrapping;
  deckTex.repeat.set(5, 4);
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.85 }));
  deck.rotation.x = -Math.PI / 2;
  deck.receiveShadow = true;
  root.add(deck, at(box(14, 0.5, 10, mat("#5f6875")), 0, -0.26, 0));
  // railings
  const rail = metal("#c9ccd1", 0.35);
  const railing = new THREE.Group();
  railing.add(at(box(14, 0.05, 0.05, rail), 0, 1.05, -4.5), at(box(14, 0.03, 0.03, rail), 0, 0.55, -4.5));
  for (let x = -7; x <= 7; x += 1) railing.add(at(cyl(0.02, 0.02, 1.05, rail, 8), x, 0.525, -4.5));
  for (const s of [-1, 1]) {
    railing.add(at(box(0.05, 0.05, 9, rail), s * 6.5, 1.05, 0));
    for (let z = -4.5; z <= 4.5; z += 1) railing.add(at(cyl(0.02, 0.02, 1.05, rail, 8), s * 6.5, 0.525, z));
  }
  root.add(railing);

  // string lights
  const bulbs: THREE.Mesh[] = [];
  const string = new THREE.CatmullRomCurve3([new THREE.Vector3(-6.3, 2.6, -4.3), new THREE.Vector3(-3, 2.1, -3.6), new THREE.Vector3(0, 2.4, -3.2), new THREE.Vector3(3, 2.05, -3.6), new THREE.Vector3(6.3, 2.6, -4.3)]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(string, 80, 0.006, 4), mat("#222")));
  for (let i = 0; i <= 24; i++) {
    const p = string.getPoint(i / 24);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: night ? "#ffd98a" : "#fff3d0", toneMapped: false }));
    b.position.copy(p).add(new THREE.Vector3(0, -0.06, 0));
    bulbs.push(b);
    root.add(b);
    if (night && i % 2 === 0) root.add(at(glow("#ffcf7a", 0.5, 0.7), b.position.x, b.position.y, b.position.z));
  }
  for (const s of [-1, 1]) root.add(at(cyl(0.04, 0.04, 2.7, metal("#3a3f48")), s * 6.3, 1.35, -4.3));

  // satellite dish
  const dish = new THREE.Group();
  dish.add(at(box(0.6, 0.15, 0.6, mat("#6e7884"), 0.02), 0, 0.075, 0), at(cyl(0.05, 0.07, 1.1, metal("#c9ccd1")), 0, 0.65, 0));
  const head = new THREE.Group();
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const rr = (i / 16) * 0.75;
    prof.push(new THREE.Vector2(rr, rr * rr * 0.55));
  }
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), mat("#eef1f4", { rough: 0.35, metal: 0.2, side: THREE.DoubleSide }));
  bowl.castShadow = true;
  const feed = at(cyl(0.012, 0.012, 0.55, metal("#9aa7b4")), 0, 0.3, 0);
  head.add(bowl, feed, at(sphere(0.05, mat("#ef4444", { emissive: "#ef4444", emissiveIntensity: 1.5 }), 10), 0, 0.58, 0));
  head.position.y = 1.25;
  head.rotation.x = 0.55;
  dish.add(head);
  at(dish, -4.2, 0, -1.6, 0.6);
  root.add(dish);
  hots.push({ key: "map", label: "Satellite dish", hint: "Tune in to the world map", obj: dish });

  // telescope on a tripod
  const scope = new THREE.Group();
  const brass = metal("#c9a24a", 0.3);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = at(cyl(0.02, 0.025, 1.3, mat("#3b2616", { rough: 0.5 })), Math.cos(a) * 0.25, 0.6, Math.sin(a) * 0.25);
    leg.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    scope.add(leg);
  }
  const tube = new THREE.Group();
  tube.add(at(cyl(0.08, 0.1, 1.2, mat("#1b2a44", { rough: 0.3, metal: 0.6 })), 0, 0, 0), at(cyl(0.11, 0.11, 0.06, brass), 0, 0.6, 0), at(cyl(0.03, 0.03, 0.2, brass), 0, -0.68, 0));
  tube.position.y = 1.3;
  tube.rotation.set(-1.0, 0, 0.3);
  scope.add(tube);
  at(scope, 3.2, 0, -0.8, -0.4);
  root.add(scope);
  hots.push({ key: "panel", label: "Telescope", hint: "Play capital spotter", obj: scope });

  // planters, bench, water tower, AC units
  for (const [x, z] of [
    [-6, 3.5],
    [6, 3.5],
    [-6, -3.9],
  ]) {
    const p = new THREE.Group();
    p.add(at(box(0.9, 0.5, 0.9, mat("#6b4325", { rough: 0.7 }), 0.03), 0, 0.25, 0));
    for (let k = 0; k < 5; k++) p.add(at(sphere(0.26, mat(shade("#3f8f4a", k * 0.02), { rough: 0.8 }), 12), (k % 3) * 0.2 - 0.2, 0.65 + (k % 2) * 0.15, (k % 2) * 0.2 - 0.1));
    at(p, x, 0, z);
    root.add(p);
  }
  const bench = new THREE.Group();
  for (let k = 0; k < 4; k++) bench.add(at(box(1.8, 0.04, 0.1, mat("#8a5a36", { rough: 0.6 })), 0, 0.45, -0.18 + k * 0.12));
  for (const s of [-1, 1]) bench.add(at(box(0.06, 0.45, 0.45, metal("#2b2f3a")), s * 0.8, 0.225, 0));
  at(bench, 0, 0, 1.2);
  root.add(bench);
  const tower = new THREE.Group();
  tower.add(at(cyl(0.9, 0.9, 1.8, mat("#8a5a36", { rough: 0.8 })), 0, 2.4, 0), at(new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.6, 24), mat("#5a3a22")), 0, 3.6, 0));
  for (let i = 0; i < 4; i++) tower.add(at(cyl(0.05, 0.05, 1.5, metal("#3a3f48")), Math.cos(i * 1.57) * 0.7, 0.75, Math.sin(i * 1.57) * 0.7));
  at(tower, 5.6, 0, -3.4);
  root.add(tower);
  for (const x of [-1.8, -0.8]) root.add(at(box(0.8, 0.6, 0.6, metal("#aab3bd", 0.5), 0.04), x, 0.3, -3.8));
  // radio mast with a warning light, and the WorldPulse flag
  const mast = new THREE.Group();
  mast.add(at(cyl(0.05, 0.08, 4.2, metal("#c9ccd1", 0.4), 8), 0, 2.1, 0));
  for (let k = 1; k < 4; k++) mast.add(at(box(0.5, 0.03, 0.03, metal("#c9ccd1", 0.4)), 0, k * 1.0, 0));
  const warn = at(sphere(0.07, new THREE.MeshBasicMaterial({ color: "#ff4d4d", toneMapped: false }), 10), 0, 4.25, 0);
  const warnGlow = at(glow("#ff4d4d", 0.9, 0.8), 0, 4.25, 0);
  mast.add(warn, warnGlow);
  at(mast, -2.6, 0, -4.0);
  root.add(mast);
  const wpFlag = flag("#1b2a44", "#ffd76a", "pennant");
  at(wpFlag, 1.6, 0, -3.9, -0.2);
  root.add(wpFlag);
  const wpCloth = wpFlag.getObjectByName("cloth") as THREE.Mesh;

  // lights
  const sun = keyLight(sky.sun, sky.light, [night ? -6 : 8, 10, night ? 2 : 6], [0, 0, 0], 8);
  root.add(sun, sun.target, new THREE.HemisphereLight(sky.top, "#3a3f48", sky.amb));
  if (night) {
    const warm = new THREE.PointLight("#ffcf7a", 6, 8, 1.6);
    warm.position.set(0, 2.2, -3);
    root.add(warm);
  }

  const beacons: THREE.Sprite[] = [];
  city.traverse((o) => o.userData.blink !== undefined && beacons.push(o as THREE.Sprite));
  return {
    root,
    hots,
    camera: { pos: [0, 2.6, 7.4], look: [0, 1.4, -1.5], fov: 50 },
    background: sky.top,
    fog: new THREE.Fog(night ? "#0b1430" : sky.bottom, 30, 75),
    exposure: night ? 1.15 : 1.0,
    avatar: [1.4, 2.6],
    update(t) {
      head.rotation.y = Math.sin(t * 0.25) * 0.5;
      tube.rotation.z = 0.3 + Math.sin(t * 0.18) * 0.12;
      beacons.forEach((b) => ((b.material as THREE.SpriteMaterial).opacity = Math.sin(t * 2 + (b.userData.blink as number)) > 0.6 ? 0.95 : 0.1));
      bulbs.forEach((b, i) => b.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.08));
      warnGlow.visible = warn.visible = Math.sin(t * 2.5) > 0;
      waveCloth(wpCloth, t, 0.06, 6, "left", 0.9);
    },
  };
}

export function buildRoom(room: RoomId, data: RoomData): Built {
  switch (room) {
    case "office":
      return buildOffice(data);
    case "library":
      return buildLibrary(data);
    case "situation":
      return buildSituation(data);
    case "briefing":
      return buildBriefing(data);
    case "rooftop":
      return buildRooftop(data);
  }
}
