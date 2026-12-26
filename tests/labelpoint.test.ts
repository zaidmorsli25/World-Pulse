import { readFileSync } from "fs";
import { geoContains, geoNaturalEarth1, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import { describe, expect, it } from "vitest";
import { focusBounds, labelPoint, mainPart } from "@/lib/client/labelPoint";

const topo = JSON.parse(readFileSync("public/geo/world-50m.json", "utf8")) as Topology;
const key = Object.keys(topo.objects).find((k) => k.includes("countr"))!;
const world = feature(topo, topo.objects[key]) as unknown as FeatureCollection<Geometry, { name: string }>;
const proj = geoNaturalEarth1().fitExtent([[20, 20], [1580, 880]], { type: "Sphere" });
const path = geoPath(proj);
const byId = (id: string) => world.features.find((f) => String(f.id) === id) as Feature<Geometry, { name: string }>;
const at = (id: string) => proj.invert!(labelPoint(byId(id), path, proj))!;

describe("flying to a country", () => {
  const centre = (id: string) => {
    const [[x0, y0], [x1, y1]] = focusBounds(byId(id), path);
    return proj.invert!([(x0 + x1) / 2, (y0 + y1) / 2])!;
  };

  it("lands on the country, not in the ocean between it and its far-away islands", () => {
    // [west, south, east, north] the view has to be centred in
    const expected: Record<string, number[]> = {
      NLD: [3, 50, 8, 54], FRA: [-5, 42, 9, 51], PRT: [-10, 37, -6, 42], USA: [-110, 30, -85, 48],
      NZL: [166, -47, 179, -34], FJI: [176, -19, 180, -15], CHL: [-76, -56, -66, -17], RUS: [40, 50, 140, 75],
    };
    for (const [id, [w, s, e, n]] of Object.entries(expected)) {
      const [lng, lat] = centre(id);
      expect(lng > w && lng < e && lat > s && lat < n, `${id} centred at ${lng.toFixed(1)}, ${lat.toFixed(1)}`).toBe(true);
    }
  });

  it("keeps nearby large islands in view", () => {
    const width = (id: string) => focusBounds(byId(id), path)[1][0] - focusBounds(byId(id), path)[0][0];
    const mainWidth = (id: string) => path.bounds(mainPart(byId(id)))[1][0] - path.bounds(mainPart(byId(id)))[0][0];
    for (const id of ["MYS", "IDN", "NZL"]) expect(width(id), id).toBeGreaterThan(mainWidth(id) * 1.2);
  });

  it("never needs most of the world to show 1 country", () => {
    for (const f of world.features) if (f.id !== "ATA" && f.id !== "RUS") expect(focusBounds(f, path)[1][0] - focusBounds(f, path)[0][0], String(f.id)).toBeLessThan(400);
  });
});

describe("country label placement", () => {
  it("puts every country's label inside that country", () => {
    const outside = world.features.filter((f) => f.id !== "ATA" && !geoContains(f, proj.invert!(labelPoint(f, path, proj))!)).map((f) => f.id);
    expect(outside).toEqual([]);
  });

  it("keeps labels on the mainland, not pulled toward overseas territory", () => {
    const [frLng, frLat] = at("FRA"); // mainland France: roughly 5W-8E, 42-51N
    expect(frLng).toBeGreaterThan(-5);
    expect(frLat).toBeGreaterThan(43);
    const [usLng, usLat] = at("USA"); // lower 48, not dragged toward Alaska
    expect(usLng).toBeGreaterThan(-110);
    expect(usLat).toBeLessThan(45);
    const [noLng] = at("NOR");
    expect(noLng).toBeLessThan(13); // not out at sea / Svalbard
  });

  it("frames a quiz map on the main piece of a country", () => {
    const m = mainPart(byId("FRA"));
    expect(m.geometry.type).toBe("Polygon");
    expect(path.bounds(m)[0][0]).toBeGreaterThan(proj([-10, 45])![0]);
  });
});
