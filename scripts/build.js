import { build } from "esbuild";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { manifestFor } from "../src/manifest.js";

const { version } = JSON.parse(await readFile("package.json", "utf8"));

await rm("dist", { recursive: true, force: true });
for (const target of ["chromium", "firefox"]) {
  const out = `dist/${target}`;
  await mkdir(out, { recursive: true });
  await build({
    entryPoints: ["src/worker.js", "src/watch.js", "src/options/options.js"],
    bundle: true,
    loader: { ".css": "text" },
    outdir: out,
    entryNames: "[name]",
    target: ["chrome126", "firefox128"],
  });
  for (const file of ["options.html", "page.css"])
    await cp(`src/options/${file}`, `${out}/${file}`);
  await writeFile(`${out}/manifest.json`, JSON.stringify(manifestFor(target, version), null, 2));
}
