import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

// Identifica cada publicación: usa el commit que entrega el hosting; en local, la hora de compilación.
function resolverVersion(): string {
  const env = process.env;
  const commit =
    env["CF_PAGES_COMMIT_SHA"] ?? env["VERCEL_GIT_COMMIT_SHA"] ?? env["COMMIT_REF"] ?? env["GITHUB_SHA"];
  return commit ? commit.slice(0, 8) : `local-${Date.now().toString(36)}`;
}

const ARCHIVOS_PUBLICOS = [
  "/offline.html",
  "/manifest.webmanifest",
  "/favicon.png",
  "/ternero-logo.png",
  "/ternero-mark.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
];

// Inyecta __APP_VERSION__, publica /version.json y genera /sw.js con todos los archivos de la app,
// para que la app instalada abra completa sin internet.
export function versionApp(): Plugin {
  const version = resolverVersion();
  return {
    name: "version-app",
    config: () => ({ define: { __APP_VERSION__: JSON.stringify(version) } }),
    generateBundle(_opciones, bundle) {
      const entorno = (this as unknown as { environment?: { name?: string } }).environment?.name;
      if (entorno && entorno !== "client") return;
      const archivos = Object.keys(bundle)
        .filter((f) => !f.endsWith(".map"))
        .map((f) => `/${f}`);
      const precache = [...archivos, ...ARCHIVOS_PUBLICOS];
      const plantilla = readFileSync(resolve(process.cwd(), "sw-template.js"), "utf8");
      const sw = plantilla.replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(precache));
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ version }) });
      this.emitFile({ type: "asset", fileName: "sw.js", source: sw });
    },
  };
}
