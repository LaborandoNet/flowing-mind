import react from "@vitejs/plugin-react";
import { type Plugin, defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
// Modified by LaborandoNet for Flowing Mind.
import { version } from "./package.json";
import { NAVIGATION_FALLBACK_DENYLIST } from "./src/pwa/navigationDenylist";

// Content-Security-Policy for the shipped app. Injected into index.html at BUILD time only (apply:
// "build"), so the dev server + HMR — which need inline scripts — are untouched. A strict policy is
// possible because (a) we ship no inline scripts (the module-preload polyfill is disabled below, so
// modern browsers load only hashed external modules) and (b) all dynamic content is allowlist-
// sanitised before it reaches the DOM. `script-src 'self'` is the key line: it blocks inline event
// handlers (onerror=…) and javascript: URLs as a belt-and-suspenders backstop to the sanitisers.
// `style-src` keeps 'unsafe-inline' (inline styles aren't a script-exec vector; React + 3rd-party CSS
// need it). `object-src 'none'` + `base-uri 'none'` close off plugin and <base> vectors. (Clickjacking
// protection — frame-ancestors / X-Frame-Options — is header-only; it's ignored in a <meta> and so
// belongs at the hosting layer.)
function cspPlugin(): Plugin {
  const CSP = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
  ].join("; ");
  return {
    name: "flowing-mind-csp",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        "</title>",
        `</title>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

// base "./" keeps the build host-agnostic (local preview + a GitHub Pages
// project/custom-domain deploy without path juggling). Vitest config lives in
// vitest.config.ts to avoid a dual-vite type clash.
export default defineConfig({
  base: "./",
  define: {
    __FLOWING_VERSION__: JSON.stringify(version),
  },
  // No inline module-preload polyfill → the production HTML carries zero inline scripts, so the strict
  // `script-src 'self'` CSP holds (modern browsers / the PWA target support modulepreload natively).
  build: { license: { fileName: "third-party-licenses.txt" }, modulePreload: { polyfill: false } },
  plugins: [
    react(),
    cspPlugin(),
    // Installable, offline-capable PWA: precaches the app shell so it works
    // with no network and can be installed to the home screen / desktop.
    VitePWA({
      // "prompt" (not "autoUpdate"): a new deploy parks the new SW in `waiting`
      // and we surface an explicit "Refresh now" toast (src/pwa/pwaUpdate.ts),
      // so a background reload never throws away in-flight edits.
      registerType: "prompt",
      includeAssets: ["icon.svg", "apple-touch-icon.png"],
      manifest: {
        // A manifest is BAKED AT BUILD TIME, so unlike `<html lang>` and the exporters it cannot follow
        // the locale the user picks at runtime — the install prompt and the OS launcher read this file
        // before the app runs. The web-app-manifest spec has no supported runtime i18n (the
        // `translations` member is not broadly implemented), so serving a per-locale manifest is the
        // real answer if a second language ships. Until then `lang` + `dir` at least tell the OS what
        // language these three strings ARE, which is what a screen reader in the launcher needs.
        lang: "en",
        dir: "ltr",
        name: "Flowing Mind",
        short_name: "Flowing Mind",
        description: "Local-first mind mapping — Flowing Suite.",
        theme_color: "#26215c",
        background_color: "#ffffff",
        display: "standalone",
        icons: [
          { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
          { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
        ],
        // Register the app as a handler for its native `.mmst` files, and for MindManager `.mmap`
        // files (import-only — opening one converts it into a library map; see App.tsx launchQueue +
        // src/import/mmap.ts). When the installed PWA is set as the default app (Windows / ChromeOS,
        // Chromium only), double-clicking such a file launches it and hands the file to
        // `window.launchQueue`. Chromium desktop only.
        file_handlers: [
          { action: "./", accept: { "application/json": [".mmst"] } },
          { action: "./", accept: { "application/octet-stream": [".mmap", ".mmp"] } },
        ],
        // Route an opened file into the already-running window instead of spawning a new one.
        launch_handler: { client_mode: "focus-existing" },
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,txt}"],
        navigateFallbackDenylist: NAVIGATION_FALLBACK_DENYLIST,
      },
      // No service worker in dev — it causes confusing reload loops.
      devOptions: { enabled: false },
    }),
  ],
});
