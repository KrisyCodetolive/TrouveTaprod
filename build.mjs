import { build, transform } from "esbuild-wasm";
import { copyFileSync, cpSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { compile } from "tailwindcss";

await build({
  entryPoints: ["client.jsx"], bundle: true, minify: true, jsx: "automatic",
  outfile: "dist/public/app.js",
});
await build({
  entryPoints: ["server.mjs"], bundle: true, platform: "node", format: "esm",
  packages: "external", outfile: "dist/server.mjs",
});
cpSync("public", "dist/public", { recursive: true });
// Utiliser le compilateur JS de Tailwind sans CLI ni extensions natives.
// Les classes utilitaires sont écrites en entier dans les sources de la landing.
const read = path => readFileSync(path, "utf8");
const components = readdirSync("src/components")
  .filter(name => name.endsWith(".tsx"))
  .map(name => "src/components/" + name);
const candidates = new Set(["index.html", "client.jsx", ...components]
  .flatMap(file => read(file).split(/[\s"'`<>{}]+/)));
const compiler = await compile(read("src/app/globals.css"), {
  async loadStylesheet(id) {
    if (id !== "tailwindcss") throw new Error("Import CSS inconnu : " + id);
    return { base: process.cwd(), content: read(new URL(import.meta.resolve("tailwindcss/index.css"))) };
  },
});
const css = await transform(compiler.build([...candidates]), {
  loader: "css", minify: true, supported: { nesting: false },
});
writeFileSync("dist/public/app.css", css.code);
copyFileSync("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "dist/public/inter.woff2");
copyFileSync("index.html", "dist/public/index.html");
