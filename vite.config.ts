import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

import pkg from "./package.json";

// The runtime dependencies are pulled from CDNs by the userscript manager via
// `@require`, rather than being bundled. They are consumed as globals (`$`,
// `ZestyAPI`), so nothing in `src` imports them directly.
const require_ = [
  "https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jqueryui/1.12.1/jquery-ui.min.js",
  "https://cdn.jsdelivr.net/npm/@re621/zestyapi@latest/dist/ZestyAPI.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jquery.hotkeys/0.2.0/jquery.hotkeys.min.js",
];

/**
 * Absolute `file://` URL of the built bundle, for the injector's `@require`.
 *
 * Built from `import.meta.url` rather than `path.resolve` so that the Windows
 * drive-letter path is URL-encoded correctly (`file:///C:/...`).
 */
const bundleFileURL = new URL("dist/script.user.js", import.meta.url).href;

export default defineConfig(({ mode }) => {
  /**
   * Development builds emit an *injector* instead of a standalone userscript.
   *
   * e621 serves a `connect-src` CSP that blocks the Vite dev server's HMR
   * websocket, and its module loading runs in the page context where that CSP
   * applies. `@require` is fetched by the userscript manager itself, before the
   * page exists, so it sidesteps the page CSP entirely. The trade-off is that
   * there is no HMR: rebuild is automatic, but the page needs a refresh.
   */
  const isDev = mode === "development";

  return {
    plugins: [
      monkey({
        entry: "src/REMT.ts",
        build: {
          fileName: "script.user.js",
          metaFileName: isDev ? "injector.user.js" : "script.meta.js",

          // The `@grant` list is declared explicitly below rather than inferred
          // from the bundle, so the header stays stable across refactors.
          autoGrant: false,
        },
        userscript: {
          // Renamed and version-pinned in development so the injector installs
          // alongside a real copy of the script rather than replacing it, and
          // is never auto-updated over by the release build.
          "name": isDev ? pkg.displayName + " (Injector)" : pkg.displayName,
          "version": isDev ? "10.0.0" : pkg.version,

          "namespace": pkg.namespace,
          "author": pkg.author,
          "description": pkg.description,
          "license": pkg.license,

          "homepageURL": pkg.homepage,
          "supportURL": pkg.homepage + "/issues",
          // Defaults to `pkg.repository`, which is the `github:owner/repo`
          // shorthand rather than the URL this field expects.
          "source": pkg.homepage,
          "icon": "https://cdn.jsdelivr.net/gh/re621/re621@master/assets/icon64.png",
          "icon64":
            "https://cdn.jsdelivr.net/gh/re621/re621@master/assets/icon64.png",

          // Omitted in development so the injector is never auto-updated.
          ...(isDev
            ? {}
            : {
              updateURL:
                  pkg.homepage + "/releases/latest/download/script.meta.js",
              downloadURL:
                  pkg.homepage + "/releases/latest/download/script.user.js",
            }),

          "match": ["https://e621.net/*", "https://e926.net/*"],

          // The local bundle is required last, so the CDN globals it depends on
          // are already present.
          "require": isDev ? [...require_, bundleFileURL] : require_,

          "grant": [
            "GM_info",
            "GM_setValue",
            "GM_getValue",
            "GM_deleteValue",
            "GM_listValues",
            "GM_addValueChangeListener",
            "GM_removeValueChangeListener",
            "GM_setClipboard",
            "GM_getResourceText",
            "GM_xmlhttpRequest",
            "GM_openInTab",
            "GM_download",
          ],

          "connect": ["static1.e621.net", "*"],

          "run-at": "document-start",
        },
      }),
    ],
    build: {
      target: "es2022",

      // `cssTarget` otherwise inherits `target`, which is not a browser version.
      // Userscript managers only run on evergreen browsers, so this only needs
      // to be new enough to stop Lightning CSS from down-levelling modern syntax.
      cssTarget: ["chrome100", "firefox100", "safari15.4"],

      // vite-plugin-monkey defaults this to `false`; the released userscript has
      // always shipped minified. Development builds stay readable instead, which
      // is what makes the injected bundle debuggable -- vite-plugin-monkey forces
      // `sourcemap: false`, since prepending the metadata header would offset
      // every mapping.
      minify: isDev ? false : "oxc",

      // Keeps the `@require` target on disk between rebuilds.
      emptyOutDir: !isDev,

      rolldownOptions: {
        output: {
          // Component setting keys are derived from `this.constructor.name`, and
          // are persisted in GM storage. Mangling class names would orphan every
          // existing user's settings.
          keepNames: true,
        },
      },
    },
  };
});
