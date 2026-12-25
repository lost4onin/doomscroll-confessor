import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { manifestFor } from "../src/manifest.js";

const { version } = JSON.parse(await readFile("package.json", "utf8"));

await rm("dist", { recursive: true, force: true });
for (const target of ["chromium", "firefox"]) {
  const out = `dist/${target}`;
  await mkdir(out, { recursive: true });
  await writeFile(`${out}/manifest.json`, JSON.stringify(manifestFor(target, version), null, 2));
}
