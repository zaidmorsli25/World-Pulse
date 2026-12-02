// Procedural textures drawn on canvases: no image downloads, everything is generated on the device.
import * as THREE from "three";
import { geoEquirectangular, geoPath } from "d3-geo";
import type { World } from "@/lib/client/world";

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
}

function tex(c: HTMLCanvasElement, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

const cache = new Map<string, THREE.Texture>();
function cached(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) {
    t = make();
    cache.set(key, t);
  }
  return t;
}

/** Wooden floor boards with grain and slight colour variation. */
export function woodFloor(base = "#8a5a36", key = "wood") {
  return cached(`${key}${base}`, () => {
    const { c, g } = canvas(1024, 1024);
    const r = rng(42);
    const rows = 8;
    const h = 1024 / rows;
    for (let i = 0; i < rows; i++) {
      let x = -r() * 400;
      while (x < 1024) {
        const w = 300 + r() * 380;
        const l = (r() - 0.5) * 0.16;
        g.fillStyle = shade(base, l);
        g.fillRect(x, i * h, w, h);
        // grain
        g.globalAlpha = 0.13;
        for (let k = 0; k < 18; k++) {
          g.strokeStyle = r() > 0.5 ? "#000" : "#fff";
          g.lineWidth = 0.6 + r() * 1.4;
          g.beginPath();
          const y = i * h + r() * h;
          g.moveTo(x, y);
          g.bezierCurveTo(x + w * 0.3, y + (r() - 0.5) * 8, x + w * 0.6, y + (r() - 0.5) * 8, x + w, y + (r() - 0.5) * 6);
          g.stroke();
        }
        g.globalAlpha = 1;
        g.fillStyle = "rgba(0,0,0,.45)";
        g.fillRect(x, i * h, 2, h);
        x += w;
      }
      g.fillStyle = "rgba(0,0,0,.5)";
      g.fillRect(0, i * h, 1024, 2);
    }
    return tex(c, [3, 3]);
  });
}

/** Painted wall with a subtle damask pattern above and wood panelling below. */
export function wallpaper(top: string, panel: string, key = "wall") {
  return cached(`${key}${top}${panel}`, () => {
    const { c, g } = canvas(512, 512);
    g.fillStyle = top;
    g.fillRect(0, 0, 512, 512);
    g.globalAlpha = 0.07;
    g.fillStyle = "#fff";
    for (let y = 0; y < 512; y += 64)
      for (let x = (y / 64) % 2 ? 32 : 0; x < 512; x += 64) {
        g.beginPath();
        g.ellipse(x + 16, y + 16, 9, 15, 0, 0, Math.PI * 2);
        g.fill();
      }
    g.globalAlpha = 1;
    // stripes
    g.fillStyle = "rgba(255,255,255,.035)";
    for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 12, 512);
    return tex(c, [4, 2]);
  });
}

/** A rug with a border and a geometric medallion. */
export function rug(main: string, accent: string, key = "rug") {
  return cached(`${key}${main}${accent}`, () => {
    const { c, g } = canvas(1024, 640);
    g.fillStyle = main;
    g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = accent;
    g.lineWidth = 26;
    g.strokeRect(36, 36, 952, 568);
    g.lineWidth = 6;
    g.strokeRect(80, 80, 864, 480);
    g.fillStyle = accent;
    g.globalAlpha = 0.9;
    g.beginPath();
    g.moveTo(512, 160);
    g.lineTo(720, 320);
    g.lineTo(512, 480);
    g.lineTo(304, 320);
    g.closePath();
    g.fill();
    g.fillStyle = main;
    g.beginPath();
    g.moveTo(512, 220);
    g.lineTo(640, 320);
    g.lineTo(512, 420);
    g.lineTo(384, 320);
    g.closePath();
    g.fill();
    g.globalAlpha = 0.5;
    g.fillStyle = accent;
    for (let i = 0; i < 12; i++) {
      g.beginPath();
      g.arc(140 + i * 67, 112, 8, 0, Math.PI * 2);
      g.arc(140 + i * 67, 528, 8, 0, Math.PI * 2);
      g.fill();
    }
    // fibre noise
    const r = rng(9);
    g.globalAlpha = 0.08;
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = r() > 0.5 ? "#000" : "#fff";
      g.fillRect(r() * 1024, r() * 640, 2, 2);
    }
    return tex(c);
  });
}

/** Equirectangular world map, used for globes, wall maps and screens. */
export function worldTexture(world: World | null, style: "atlas" | "night" | "parchment" = "atlas", hot: Map<string, string> = new Map()) {
  const key = `world-${style}-${world ? "w" : "x"}-${[...hot.entries()].join()}`;
  return cached(key, () => {
    const W = 2048;
    const H = 1024;
    const { c, g } = canvas(W, H);
    const pal =
      style === "night"
        ? { sea: "#04101f", land: "#0f2a3f", border: "rgba(94,200,255,.55)", coast: "#3fc1ff", grid: "rgba(63,193,255,.12)" }
        : style === "parchment"
          ? { sea: "#d9c9a3", land: "#efe3c2", border: "rgba(120,90,50,.55)", coast: "#7b5a33", grid: "rgba(120,90,50,.18)" }
          : { sea: "#1e5f99", land: "#9cc27a", border: "rgba(255,250,230,.6)", coast: "#2c4a2a", grid: "rgba(255,255,255,.1)" };
    g.fillStyle = pal.sea;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = pal.grid;
    g.lineWidth = 1.5;
    for (let x = 0; x <= W; x += W / 24) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, H);
      g.stroke();
    }
    for (let y = 0; y <= H; y += H / 12) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    if (world) {
      const proj = geoEquirectangular()
        .scale(W / (2 * Math.PI))
        .translate([W / 2, H / 2]);
      const path = geoPath(proj, g);
      for (const f of world.features) {
        g.beginPath();
        path(f);
        g.fillStyle = hot.get(String(f.id)) ?? pal.land;
        g.fill();
      }
      g.beginPath();
      path(world.borders);
      g.strokeStyle = pal.border;
      g.lineWidth = 1.2;
      g.stroke();
      g.beginPath();
      path(world.land);
      g.strokeStyle = pal.coast;
      g.lineWidth = 2;
      g.stroke();
    }
    return tex(c);
  });
}

/** A row of book spines for a shelf. */
export function bookSpines(seed: number, colors?: string[]) {
  return cached(`books${seed}${colors?.join() ?? ""}`, () => {
    const { c, g } = canvas(512, 128);
    const r = rng(seed);
    const pal = colors?.length ? colors : ["#7a1f2b", "#1f4e79", "#2f6b3a", "#8a6d1d", "#4b2e5a", "#a3471f", "#1d5c5c", "#3a3a3a", "#b08d57"];
    let x = 0;
    while (x < 512) {
      const w = 10 + r() * 14;
      const h = 80 + r() * 46;
      const col = pal[Math.floor(r() * pal.length)];
      g.fillStyle = col;
      g.fillRect(x, 128 - h, w - 1.5, h);
      g.fillStyle = "rgba(255,255,255,.18)";
      g.fillRect(x + 1, 128 - h, 2, h);
      g.fillStyle = "rgba(230,190,90,.85)";
      g.fillRect(x + 2, 128 - h + 12, w - 5, 2.5);
      g.fillRect(x + 2, 128 - h + h * 0.7, w - 5, 2);
      x += w;
    }
    return tex(c);
  });
}

/** A live "screen": draw into it every so often and flag it for upload. */
export function screen(w = 512, h = 288) {
  const { c, g } = canvas(w, h);
  const t = tex(c);
  return { c, g, t, update: () => (t.needsUpdate = true) };
}

/** Lighten (amt > 0) or darken a #rrggbb colour; returns #rrggbb so results can be shaded again. */
export function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `#${((f((n >> 16) & 255) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, "0")}`;
}

/** Soft round sprite for particles (dust, steam, stars). */
export function softDot() {
  return cached("dot", () => {
    const { c, g } = canvas(64, 64);
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.4, "rgba(255,255,255,.5)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return tex(c);
  });
}

/** Image texture from an SVG element in the page (used for the player's avatar). */
export function svgTexture(svg: SVGSVGElement, w: number, h: number): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", String(w));
    clone.setAttribute("height", String(h));
    const data = new XMLSerializer().serializeToString(clone);
    const img = new Image();
    img.onload = () => {
      const { c, g } = canvas(w, h);
      g.drawImage(img, 0, 0, w, h);
      resolve(tex(c));
    };
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(data)}`;
  });
}
