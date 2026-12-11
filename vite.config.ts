import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));
const assetsRoot = path.resolve(root, "../assets");

const ASSET_TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

/** Serve ../assets locally so /assets/* works without the Vue prototype on :4173. */
function serveParentAssets(): Plugin {
  return {
    name: "serve-parent-assets",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") {
          next();
          return;
        }
        if (!req.url?.startsWith("/assets/")) {
          next();
          return;
        }

        const pathname = decodeURIComponent(req.url.split("?")[0] ?? "");
        const filePath = path.resolve(assetsRoot, pathname.slice("/assets/".length));
        if (filePath !== assetsRoot && !filePath.startsWith(assetsRoot + path.sep)) {
          next();
          return;
        }

        fs.stat(filePath, (err, stat) => {
          if (err || !stat.isFile()) {
            next();
            return;
          }

          const type = ASSET_TYPES[path.extname(filePath).toLowerCase()];
          if (type) res.setHeader("Content-Type", type);
          res.setHeader("Content-Length", String(stat.size));
          if (req.method === "HEAD") {
            res.end();
            return;
          }
          fs.createReadStream(filePath).pipe(res);
        });
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  /* Built assets live under /uiarc/ so :4173 can embed the homepage. Vercel serves the site from the domain root. */
  base: command === "build" && !process.env.VERCEL ? "/uiarc/" : "/",
  plugins: [react(), tailwindcss(), serveParentAssets()],
  resolve: {
    alias: {
      "@": path.resolve(root, "./src"),
    },
  },
  build: {
    /* One CSS file so the Vue shell can load styles without an iframe. */
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        main: path.resolve(root, "index.html"),
        embedMount: path.resolve(root, "src/mount-embed.tsx"),
      },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === "embedMount" ? "assets/embed-mount.js" : "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
  server: {
    // Bind all NICs for LAN phones/tablets: http://<LAN-IP>:5173/
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    // Keep HMR websocket on the same port when opened via LAN IP.
    hmr: {
      clientPort: 5173,
    },
    // Project lives on Google Drive — native fs events are flaky; polling keeps reload stable.
    watch: {
      usePolling: true,
      interval: 800,
    },
    fs: {
      allow: [root, assetsRoot],
    },
  },
}));
