// Lets plain Node run our app's TypeScript files outside Next.js, for one-off
// scripts. It teaches Node two things Next.js normally handles:
//   "@/server/db"  means  src/server/db(.ts | /index.ts)
//   "./client"     means  ./client.ts   (inside src/, imports leave off ".ts")
//   "next/cache"   means  next/cache.js (packages written for bundlers)
// Loaded with `node --import ./scripts/import-old/resolve-hooks.mjs`.
import { statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const src = new URL("../../src/", import.meta.url);

function isFile(url) {
  try {
    return statSync(fileURLToPath(url)).isFile();
  } catch {
    return false;
  }
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    let base = null;
    if (specifier.startsWith("@/")) base = new URL(specifier.slice(2), src);
    else if (/^\.\.?\//.test(specifier) && context.parentURL?.startsWith(src.href)) base = new URL(specifier, context.parentURL);
    if (base) {
      for (const ending of ["", ".ts", ".tsx", "/index.ts"]) {
        const url = new URL(base.href + ending);
        if (isFile(url)) return { url: url.href, shortCircuit: true };
      }
    }
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      // Some packages (like next/cache) only work with ".js" added outside their bundler.
      if (error.code === "ERR_MODULE_NOT_FOUND" && !specifier.startsWith(".")) return nextResolve(`${specifier}.js`, context);
      throw error;
    }
  },
});
