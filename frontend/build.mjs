// Bundles the Lit/TypeScript frontend into a single ESM file that the Python
// integration serves to Home Assistant. esbuild strips types and bundles `lit`
// so the shipped artifact is dependency-free.
//
// Output lands INSIDE the component package (custom_components/<domain>/frontend/)
// so HACS ships it — the built file is committed to the repo.
//
// When copying this template for a new integration, change DOMAIN here to match
// const.py / src/const.ts. That's the only edit this file needs.
import { build, context } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";

const DOMAIN = "meal_planner";

const here = path.dirname(fileURLToPath(import.meta.url));
const outfile = path.resolve(
  here,
  `../custom_components/${DOMAIN}/frontend/${DOMAIN}.js`,
);

/** @type {import("esbuild").BuildOptions} */
const options = {
  entryPoints: [path.resolve(here, "src/entry.ts")],
  bundle: true,
  format: "esm",
  target: "es2021",
  minify: true,
  sourcemap: false,
  legalComments: "none",
  outfile,
  logLevel: "info",
};

if (process.argv.includes("--watch")) {
  const ctx = await context(options);
  await ctx.watch();
  console.log(`[watch] building on change -> ${outfile}`);
} else {
  await build(options);
  console.log(`built -> ${outfile}`);
}
