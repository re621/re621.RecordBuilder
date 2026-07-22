# RE621 Mod Tools

A Tampermonkey userscript adding moderation tooling to e621.net.

## Requirements

- Node 22.12+ (Vite 8)
- Chrome + Tampermonkey

## Development

e621 sends a `connect-src` CSP that blocks Vite's dev server, so development uses an
**injector**: a small userscript that `@require`s the built bundle off local disk.
Tampermonkey fetches `@require` targets itself, before the page loads, so the page CSP
never applies.

One-time setup:

1. `chrome://extensions` → Tampermonkey → Details → enable **Allow access to file URLs**.
   `@require file://` fails silently without it.
2. Tampermonkey Settings → set Config mode to **Advanced** → set **Externals** update
   interval to **Always**. Otherwise the bundle is cached and you keep running stale code.
3. Run `npm run dev`, then open `dist/injector.user.js` in Chrome to install it.

After that: edit → save → refresh the page. The rebuild is automatic (~0.4s); there is no
HMR, so the refresh is manual.

The injector is named `RE621 Mod Tools (Injector)` and pinned to version `10.0.0`, so it
installs alongside a real copy of the script and is never auto-updated over. Its
`@require` path is absolute and machine-specific, which is why `dist/` is gitignored and
the file is regenerated on every dev build.

## Building

```sh
npm run build      # typechecks, then bundles to dist/
```

Produces `dist/script.user.js` (minified, with metadata header) and `dist/script.meta.js`
(header only, used for update checks).

## Releasing

```sh
npm run push       # bumps the patch version, tags, and pushes
```

Then publish a GitHub Release for the new tag. CI builds and attaches both artifacts.
Use `npm run push-minor` for a minor bump.

## Scripts

| Script | Purpose |
| --- | --- |
| `dev` | Watch build + injector |
| `build` | Typecheck and bundle for release |
| `typecheck` | `tsc --noEmit` |
| `eslint` / `eslint:fix` | Lint |

## Layout

```
src/REMT.ts          entry point; registers and loads components
src/js/components/   feature modules (one class each)
src/js/models/       API wrappers, data types, UI structures
src/js/utilities/    helpers
src/css/             SCSS, compiled to a string and injected at runtime
vite.config.ts       build + userscript metadata
```

jQuery, jQuery UI and ZestyAPI are **not** bundled — they are pulled from CDNs via
`@require` and used as globals.

## Gotchas

Two settings in the build are load-bearing and will cause subtle breakage if removed:

- **`useDefineForClassFields: false`** (`tsconfig.json`). The ES2022 target would
  otherwise flip this on, changing class field semantics so that declared-but-uninitialized
  fields clobber values set in `Component`'s base constructor.
- **`keepNames: true`** (`vite.config.ts`). Component setting keys come from
  `this.constructor.name` and are persisted in GM storage. Mangling class names would
  orphan every existing user's settings.

Also note the metadata `updateURL` / `downloadURL` still point at the upstream repo; they
need updating if this fork publishes its own releases.
