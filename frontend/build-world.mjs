// Pre-projects the world map for the Odkrywaj tab into plain SVG path strings,
// so the panel ships no map library: it fetches world.json and draws <path>s.
//
//   node build-world.mjs        (npm run world)
//
// Source: world-atlas countries-50m (Natural Earth, public domain). 110m drops
// small countries (Malta, Singapore) that have real cuisines, so 50m is
// simplified here instead. Output lands next to the bundle and is committed.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { geoArea, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature, merge } from "topojson-client";
import { presimplify, quantile, simplify } from "topojson-simplify";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "../custom_components/meal_planner/frontend/world.json");
const WIDTH = 1000;
/** Share of the 50m arc points kept (topojson-simplify's quantile is "retain p"). */
const SIMPLIFY_QUANTILE = Number(process.env.Q ?? 0.1);
/** Islands smaller than this (px² at WIDTH) are dropped, unless they are the whole country. */
const MIN_ISLAND = Number(process.env.MIN_ISLAND ?? 0.6);
/** Below this (px²) a country gets a tappable dot. */
const SMALL = 12;

// ISO numeric -> alpha-2, from the generated table the panel also uses.
const table = readFileSync(path.resolve(here, "src/countries.ts"), "utf8");
const block = table.slice(table.indexOf("COUNTRY_NUMERIC"));
const alpha2 = new Map([...block.matchAll(/([A-Z]{2}): "(\d{3})"/g)].map(([, a2, num]) => [num, a2]));
// Features without an ISO numeric id. Only Kosovo has a code people use (XK);
// the rest are drawn as plain land so the map has no holes.
const BY_NAME = { Kosovo: "XK" };
const SKIP = new Set(["AQ"]); // Antarctica: no dishes, and it eats a third of the height.

const raw = JSON.parse(readFileSync(path.resolve(here, "node_modules/world-atlas/countries-50m.json"), "utf8"));
const pre = presimplify(raw);
const topo = simplify(pre, quantile(pre, SIMPLIFY_QUANTILE));

// Group geometries per code (the atlas splits a few countries in two).
const groups = new Map();
const land = [];
for (const geom of topo.objects.countries.geometries) {
  const code = alpha2.get(geom.id) ?? BY_NAME[geom.properties?.name];
  if (code && SKIP.has(code)) continue;
  if (!code) {
    land.push(geom);
    continue;
  }
  if (!groups.has(code)) groups.set(code, []);
  groups.get(code).push(geom);
}

const features = [...groups].map(([code, geoms]) => ({
  code,
  geo: geoms.length === 1 ? feature(topo, geoms[0]) : { type: "Feature", geometry: merge(topo, geoms) },
}));

const projection = geoNaturalEarth1().fitWidth(WIDTH, {
  type: "FeatureCollection",
  features: features.map((f) => f.geo),
});
const pathOf = geoPath(projection).digits(1);
const height = Math.ceil(pathOf.bounds({ type: "FeatureCollection", features: features.map((f) => f.geo) })[1][1]);

/** The biggest polygon: where to zoom for France (not French Guiana) or the US (not Alaska). */
function mainland(geometry) {
  if (geometry.type !== "MultiPolygon") return geometry;
  const polygons = geometry.coordinates.map((coordinates) => ({ type: "Polygon", coordinates }));
  return polygons.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
}

/** Drop specks (Arctic archipelagos, atolls) that only cost bytes at this size. */
function withoutSpecks(geometry) {
  if (geometry.type !== "MultiPolygon") return geometry;
  const keep = geometry.coordinates.filter(
    (coordinates) => pathOf.area({ type: "Polygon", coordinates }) >= MIN_ISLAND,
  );
  return keep.length ? { type: "MultiPolygon", coordinates: keep } : mainland(geometry);
}

const round = (n) => Math.round(n * 10) / 10;
const countries = features
  .map(({ code, geo }) => {
    const main = mainland(geo.geometry);
    const [[x0, y0], [x1, y1]] = pathOf.bounds(main);
    const [cx, cy] = pathOf.centroid(main);
    return {
      c: code,
      d: pathOf(withoutSpecks(geo.geometry)),
      b: [x0, y0, x1, y1].map(round),
      p: [cx, cy].map(round),
      // Too small to hit with a finger at world zoom: the panel adds a dot.
      ...(pathOf.area(geo) < SMALL ? { s: 1 } : {}),
    };
  })
  .sort((a, b) => a.c.localeCompare(b.c));

const doc = {
  w: WIDTH,
  h: height,
  source: "Natural Earth via world-atlas countries-50m (public domain), simplified",
  countries,
  land: land.map((g) => pathOf(feature(topo, g))),
};
writeFileSync(out, JSON.stringify(doc));
console.log(
  `world.json: ${countries.length} countries, ${land.length} unassigned, ${WIDTH}x${height}, ` +
    `${(JSON.stringify(doc).length / 1024).toFixed(0)} KB, small: ${countries.filter((c) => c.s).length}`,
);
