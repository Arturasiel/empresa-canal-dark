// usage: node scripts/perfil-stills.mjs <outDir> PerfilA,PerfilB,PerfilC
// Renderiza as fotos de perfil (1 quadro, PNG 1080x1080) com 1 bundle só. As comps de perfil não usam public/,
// então o bundle aponta para uma pasta vazia (não copia o ~1,3 GB de assets). GPU via ANGLE, Chrome do PC.
import fs from "node:fs";
import path from "node:path";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const [outDir, comps = "PerfilA,PerfilB,PerfilC"] = process.argv.slice(2);
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const chromiumOptions = { gl: "angle" };
const empty = path.resolve(process.env.REMOTION_TMP || ".", "perfil-public-vazio"); fs.mkdirSync(empty, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: empty });
fs.mkdirSync(outDir, { recursive: true });
for (const id of comps.split(",")) {
  const t0 = Date.now();
  const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
  const out = path.join(outDir, id.replace("Perfil", "perfil_") + ".png");
  await renderStill({ composition, serveUrl, frame: 0, output: out, imageFormat: "png", browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000,
    onBrowserLog: (l) => { if (l.type === "error") console.log("[browser]", l.text.slice(0, 300)); } });
  console.log("still", id, "->", out, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
