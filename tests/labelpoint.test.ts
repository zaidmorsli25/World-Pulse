import { readFileSync } from "fs";
import { geoContains, geoNaturalEarth1, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import { describe, expect, it } from "vitest";
import { labelPoint, mainPart } from "@/lib/client/labelPoint";

const topo = JSON.parse(readFileSync("public/geo/world-50m.json", "utf8")) as Topology;
const key = Object.keys(topo.objects).find((k) => k.includes("countr"))!;
const world = feature(topo, topo.objects[key]) as unknown as FeatureCollection<Geometry, { name: string }>;
const proj = geoNaturalEarth1().fitExtent([[20, 20], [1580, 880]], { type: "Sphere" });
const path = geoPath(proj);
const byId = (id: string) => world.features.find((f) => String(f.id) === id) as Feature<Geometry, { name: string }>;
const at = (id: string) => proj.invert!(labelPoint(byId(id), path, proj))!;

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
