"use client";
// A headquarters floor rendered in real-time 3D: lit, shadowed, animated, with the player's
// avatar and pet standing in the room. Hover (or tap) the glowing things to use them; drag to
// look around. Falls back to the illustrated 2D scene when WebGL isn't available.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATALOG_BY_ID } from "@/lib/game/catalog";
import { levelFromXp } from "@/lib/game/progression";
import { sound } from "@/lib/client/sound";
import { AvatarStanding } from "../ui/Avatar";
import { pet as petModel } from "./models";
import { buildRoom, type Built, type Hot, type RoomData, type RoomId } from "./rooms";
import { svgTexture } from "./textures";

function dispose(o: THREE.Object3D) {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
  });
}

interface Tip {
  label: string;
  hint?: string;
  x: number;
  y: number;
}

export function Room3D({ room, data, hints, onHot }: { room: RoomId; data: RoomData; hints: boolean; onHot: (key: string, arg?: string) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const avatarBox = useRef<HTMLDivElement>(null);
  const hintLayer = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const [hots, setHots] = useState<Hot[]>([]);
  const onHotRef = useRef(onHot);
  onHotRef.current = onHot;
  const api = useRef<{ setBuilt: (b: Built) => void; setAvatar: (t: THREE.Texture | null) => void; focus: (i: number | null) => void; click: (i: number) => void } | null>(null);

  const { player } = data;
  // rebuild the room only when something visible in it changes
  const key = useMemo(
    () =>
      JSON.stringify([
        room,
        player.equipped,
        levelFromXp(player.xp).level,
        data.events.map((e) => e.id),
        player.briefingsRead.length,
        data.trends.filter((t) => player.trendBooks?.[t.id]?.following).map((t) => [t.id, t.links.length]),
        Object.values(player.trendBooks ?? {}).map((b) => b.quiz?.correct ?? -1),
        !!data.world,
        room === "rooftop" ? data.now.getHours() : 0,
      ]),
    [room, player, data.events, data.trends, data.world, data.now],
  );
  const dataRef = useRef(data);
  dataRef.current = data;

  // renderer, camera, loop and input: set up once per mount
  useEffect(() => {
    const el = host.current!;
    const small = window.matchMedia("(max-width: 640px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "absolute inset-0 h-full w-full touch-pan-y";
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.35;
    const camera = new THREE.PerspectiveCamera(44, 1.6, 0.1, 200);

    // the avatar: a standing billboard with a soft contact shadow, and the pet beside it
    const avatar = new THREE.Group();
    const avatarMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.05, roughness: 0.8, side: THREE.DoubleSide });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.89, 1.56), avatarMat);
    card.position.y = 0.78;
    card.visible = false;
    const blob = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 32),
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 64;
          const g = c.getContext("2d")!;
          const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
          grd.addColorStop(0, "rgba(0,0,0,.55)");
          grd.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = grd;
          g.fillRect(0, 0, 64, 64);
          return new THREE.CanvasTexture(c);
        })(),
      }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.01;
    blob.scale.set(1.2, 0.7, 1);
    avatar.add(card, blob);
    let petObj: THREE.Object3D | null = null;
    scene.add(avatar);

    let built: Built | null = null;
    let anchors: THREE.Vector3[] = [];
    let hovered: number | null = null;
    const swapped = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();

    const highlight = (i: number | null) => {
      swapped.forEach((m, mesh) => (mesh.material = m));
      swapped.clear();
      if (i === null || !built) return;
      built.hots[i].obj.traverse((c) => {
        const mesh = c as THREE.Mesh;
        const m = mesh.material as THREE.MeshStandardMaterial;
        if (!mesh.isMesh || !m || Array.isArray(m) || !("emissive" in m)) return;
        const h = m.clone();
        h.emissive = new THREE.Color("#ffcf6a");
        h.emissiveIntensity = 0.28 + (m.emissiveIntensity && m.emissive.getHex() ? 0.4 : 0);
        h.emissiveMap = null;
        swapped.set(mesh, m);
        mesh.material = h;
      });
    };

    const setBuilt = (b: Built) => {
      if (built) {
        highlight(null);
        scene.remove(built.root);
        dispose(built.root);
      }
      built = b;
      scene.add(b.root);
      scene.background = new THREE.Color(b.background);
      scene.fog = b.fog ?? null;
      renderer.toneMappingExposure = b.exposure;
      camera.fov = b.camera.fov;
      avatar.position.set(b.avatar[0], 0, b.avatar[1]);
      if (petObj) avatar.remove(petObj);
      petObj = null;
      const petItem = dataRef.current.player.equipped.pet ? CATALOG_BY_ID.get(dataRef.current.player.equipped.pet) : undefined;
      if (petItem) {
        petObj = petModel(petItem);
        petObj.scale.setScalar(petItem.art === "parrot" || petItem.art === "owl" ? 1.3 : 1.4);
        petObj.position.x += 0.7;
        petObj.rotation.y = -0.5;
        avatar.add(petObj);
      }
      anchors = b.hots.map((h) => {
        const bb = new THREE.Box3().setFromObject(h.obj);
        const c = bb.getCenter(new THREE.Vector3());
        return new THREE.Vector3(c.x, Math.min(bb.max.y, c.y + 0.6), c.z);
      });
      setHots(b.hots);
      hovered = null;
      setTip(null);
      resize();
    };

    // camera: gentle parallax towards the pointer, plus drag to look around
    let px = 0;
    let py = 0;
    let yaw = 0;
    let yawT = 0;
    const look = new THREE.Vector3();
    const place = (dt: number) => {
      if (!built) return;
      yaw += (yawT - yaw) * Math.min(1, dt * 6);
      const [cx, cy, cz] = built.camera.pos;
      const [lx, ly, lz] = built.camera.look;
      const k = reduce ? 0 : 1;
      const dx = cx - lx;
      const dz = cz - lz;
      const a = yaw;
      const ox = dx * Math.cos(a) - dz * Math.sin(a);
      const oz = dx * Math.sin(a) + dz * Math.cos(a);
      camera.position.set(lx + ox + px * 0.35 * k, cy - py * 0.18 * k, lz + oz);
      look.set(lx + px * 0.12 * k, ly - py * 0.05 * k, lz);
      camera.lookAt(look);
    };

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (built) camera.fov = built.camera.fov * (w / h < 1.3 ? 1.25 : 1);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (e: PointerEvent): number | null => {
      if (!built) return null;
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const objs = built.hots.map((h) => h.obj);
      const hit = ray.intersectObjects(objs, true).find((x) => (x.object as THREE.Mesh).visible);
      if (!hit) return null;
      let o: THREE.Object3D | null = hit.object;
      while (o) {
        const i = objs.indexOf(o);
        if (i >= 0) return i;
        o = o.parent;
      }
      return null;
    };
    const project = (v: THREE.Vector3) => {
      const p = v.clone().project(camera);
      return { x: ((p.x + 1) / 2) * el.clientWidth, y: ((1 - p.y) / 2) * el.clientHeight, behind: p.z > 1 };
    };
    const showTip = (i: number | null) => {
      if (i === hovered) return;
      hovered = i;
      highlight(i);
      el.style.cursor = i === null ? "grab" : "pointer";
      if (i === null || !built) return setTip(null);
      const h = built.hots[i];
      const p = project(anchors[i]);
      setTip({ label: h.label, hint: h.hint, x: p.x, y: p.y });
    };
    const click = (i: number) => {
      if (!built) return;
      const h = built.hots[i];
      if (h.key === "spin") {
        spinning = !spinning;
        built.setSpin?.(spinning);
        sound.play("whoosh");
        return;
      }
      if (h.key === "none") return;
      sound.play("click");
      setTip(null);
      onHotRef.current(h.key, h.arg);
    };
    let spinning = false;

    let down: { x: number; y: number; yaw: number } | null = null;
    let dragged = false;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
      py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (down && e.pointerType === "mouse") {
        const dx = e.clientX - down.x;
        if (Math.abs(dx) > 4) dragged = true;
        yawT = Math.max(-0.45, Math.min(0.45, down.yaw - dx * 0.003));
        if (dragged) el.style.cursor = "grabbing";
      }
      if (e.pointerType === "mouse" && !dragged) showTip(pick(e));
    };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, yaw: yawT };
      dragged = false;
    };
    const onUp = (e: PointerEvent) => {
      const wasDrag = dragged;
      down = null;
      dragged = false;
      if (wasDrag) {
        el.style.cursor = "grab";
        return;
      }
      const i = pick(e);
      if (i !== null) click(i);
    };
    const onLeave = () => {
      down = null;
      px = py = 0;
      showTip(null);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);

    let visible = true;
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(el);

    const clockT = new THREE.Clock();
    let t = 0;
    let raf = 0;
    const tmp = new THREE.Vector3();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, clockT.getDelta());
      if (!visible || document.hidden || !built) return;
      t += reduce ? dt * 0.3 : dt;
      built.update(t, dt);
      place(dt);
      // the avatar card always faces the camera, with a gentle idle bob
      tmp.set(camera.position.x, avatar.position.y, camera.position.z);
      card.lookAt(tmp.x, card.getWorldPosition(new THREE.Vector3()).y, tmp.z);
      card.position.y = 0.78 + Math.sin(t * 2) * 0.012;
      const pet = petObj?.getObjectByName("tail");
      if (pet) pet.rotation.y = Math.sin(t * 4) * 0.3;
      renderer.render(scene, camera);
      // keep the hint pulses pinned to their objects
      const layer = hintLayer.current;
      if (layer && layer.childElementCount) {
        let k = 0;
        built.hots.forEach((h, i) => {
          if (h.minor) return;
          const node = layer.children[k++] as HTMLElement | undefined;
          if (!node) return;
          const p = project(anchors[i]);
          node.style.transform = `translate(${p.x}px, ${p.y}px)`;
          node.style.display = p.behind ? "none" : "";
        });
      }
    };
    loop();

    api.current = {
      setBuilt,
      setAvatar: (tex) => {
        avatarMat.map = tex;
        avatarMat.needsUpdate = true;
        card.visible = !!tex;
      },
      focus: (i) => {
        showTip(i);
      },
      click,
    };

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      if (built) dispose(built.root);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
  }, []);

  // (re)build the room when its contents change
  useEffect(() => {
    api.current?.setBuilt(buildRoom(room, dataRef.current));
  }, [key, room]);

  // turn the avatar drawing into a texture whenever the look changes
  const look = JSON.stringify([player.avatar, player.equipped.outfit, player.equipped.headwear, player.equipped.accessory]);
  useEffect(() => {
    const svg = avatarBox.current?.querySelector("svg");
    if (!svg) return;
    let alive = true;
    // fonts and nested images inside the SVG need a frame to settle
    const id = requestAnimationFrame(() => {
      svgTexture(svg as SVGSVGElement, 400, 700)
        .then((t) => alive && api.current?.setAvatar(t))
        .catch(() => {});
    });
    return () => {
      alive = false;
      cancelAnimationFrame(id);
    };
  }, [look]);

  const major = hots.filter((h) => !h.minor);
  return (
    <div ref={host} className="absolute inset-0 select-none" style={{ cursor: "grab" }}>
      <div ref={avatarBox} className="pointer-events-none absolute -left-[9999px] top-0 h-[350px] w-[200px]" aria-hidden>
        <AvatarStanding avatar={player.avatar} equipped={player.equipped} />
      </div>
      <div ref={hintLayer} className="pointer-events-none absolute inset-0" aria-hidden>
        {hints &&
          major.map((h, i) => (
            <span key={i} className="absolute left-0 top-0" style={{ willChange: "transform" }}>
              <span className="absolute -left-2 -top-2 grid h-4 w-4 place-items-center rounded-full bg-gold-400 text-[10px] font-black text-navy-900 shadow-lg sm:-left-3 sm:-top-3 sm:h-6 sm:w-6 sm:text-sm">+</span>
              <span className="absolute -left-2 -top-2 h-4 w-4 animate-ping rounded-full bg-gold-400/70 sm:-left-3 sm:-top-3 sm:h-6 sm:w-6" />
            </span>
          ))}
      </div>
      {tip && (
        <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full" style={{ left: Math.max(90, Math.min(tip.x, (host.current?.clientWidth ?? 9999) - 90)), top: Math.max(70, tip.y - 8) }}>
          <div className="max-w-[16rem] rounded-2xl bg-navy-900/92 px-4 py-2 text-center shadow-2xl ring-1 ring-white/15 backdrop-blur">
            <div className="font-display text-[15px] font-bold leading-tight text-gold-300">{tip.label}</div>
            {tip.hint && <div className="mt-0.5 text-xs text-white/85">{tip.hint}</div>}
          </div>
        </div>
      )}
      {/* keyboard and screen-reader access to every hotspot */}
      <ul className="sr-only">
        {hots.map((h, i) => (
          <li key={i}>
            <button onFocus={() => api.current?.focus(i)} onBlur={() => api.current?.focus(null)} onClick={() => api.current?.click(i)}>
              {h.hint ? `${h.label}: ${h.hint}` : h.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
