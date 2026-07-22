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

export default defineConfig({
  plugins: [
    monkey({
      entry: "src/REMT.ts",
      build: {
        fileName: "script.user.js",
        metaFileName: "script.meta.js",

        // The `@grant` list is declared explicitly below rather than inferred
        // from the bundle, so the header stays stable across refactors.
        autoGrant: false,
      },
      userscript: {
        name: pkg.displayName,
        namespace: pkg.namespace,
        version: pkg.version,
        author: pkg.author,
        description: pkg.description,
        license: pkg.license,

        homepageURL: pkg.homepage,
        supportURL: pkg.homepage + "/issues",
        // Defaults to `pkg.repository`, which is the `github:owner/repo`
        // shorthand rather than the URL this field expects.
        source: pkg.homepage,
        icon: "https://cdn.jsdelivr.net/gh/re621/re621@master/assets/icon64.png",
        icon64: "https://cdn.jsdelivr.net/gh/re621/re621@master/assets/icon64.png",

        updateURL: pkg.homepage + "/releases/latest/download/script.meta.js",
        downloadURL: pkg.homepage + "/releases/latest/download/script.user.js",

        match: [
          "https://e621.net/*",
          "https://e926.net/*",
        ],

        require: require_,

        grant: [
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

        connect: [
          "static1.e621.net",
          "*",
        ],

        "run-at": "document-start",
      },
    }),
  ],
  build: {
    target: "es2022",

    // `cssTarget` otherwise inherits `target`, which is not a browser version.
    // Userscript managers only run on evergreen browsers, so this only needs to
    // be new enough to stop Lightning CSS from down-levelling modern syntax.
    cssTarget: ["chrome100", "firefox100", "safari15.4"],

    // vite-plugin-monkey defaults this to `false`; the released userscript has
    // always shipped minified.
    minify: "oxc",

    rolldownOptions: {
      output: {
        // Component setting keys are derived from `this.constructor.name`, and
        // are persisted in GM storage. Mangling class names would orphan every
        // existing user's settings.
        keepNames: true,
      },
    },
  },
});
