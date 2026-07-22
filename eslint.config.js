import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

export default tseslint.config(
  {
    ignores: ["dist/**"],
  },

  js.configs.recommended,
  tseslint.configs.recommended,

  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.greasemonkey,
      },
    },
    rules: {
      "@typescript-eslint/no-empty-function": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-namespace": "off",
      "no-async-promise-executor": "off",
      "no-empty": "off",
      "indent": ["warn", 2, { SwitchCase: 1 }],

      // typescript-eslint v8 moved this out of `recommended` and into
      // `stylistic`. Re-enabled to keep the existing inline disable comments
      // meaningful.
      "@typescript-eslint/no-non-null-assertion": "warn",

      // `recommended` raises this to an error in v8; it was a warning under the
      // old config, and is kept that way so unused symbols don't fail the lint.
      "@typescript-eslint/no-unused-vars": "warn",
    },
  },

  {
    files: ["vite.config.ts", "eslint.config.js"],
    languageOptions: {
      globals: globals.node,
    },
  },
);
