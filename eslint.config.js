// @ts-check
import js from "@eslint/js";
import eslintPluginAstro from "eslint-plugin-astro";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    "dist/",
    ".astro/",
    "coverage/",
    "test-results/",
    "playwright-report/",
    "blob-report/",
    "node_modules/",
    "public/",
    "worker-configuration.d.ts",
  ]),

  js.configs.recommended,
  // Type-aware presets: floating/misused promises, unsafe `any` flows (no-unsafe-*), and the rest
  // of the rules that need the type checker
  tseslint.configs.recommendedTypeChecked,
  tseslint.configs.stylisticTypeChecked,

  // Astro components, with every accessibility rule at its strict setting
  eslintPluginAstro.configs.recommended,
  eslintPluginAstro.configs["jsx-a11y-strict"],

  // Type information. .ts files use the project service, which finds each file's nearest
  // tsconfig.json (worker/ has its own). astro-eslint-parser doesn't support the project service,
  // so .astro files use `project: true` (also the nearest tsconfig.json) with `.astro` as an extra
  // file extension: typed rules then run in each component's frontmatter and template expressions.
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ["**/*.astro"],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        projectService: false,
        project: true,
        extraFileExtensions: [".astro"],
      },
    },
  },

  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      // Promises: every one is awaited, returned, or explicitly `void`-ed; none passed where a
      // void callback (event listener, forEach) is expected
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/require-await": "error",
      // `any` must not leak into typed code
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-argument": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      // Conditions and type checks the types already prove (always truthy, `?.` on non-nullish,
      // assertions that change nothing)
      "@typescript-eslint/no-unnecessary-condition": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      "@typescript-eslint/no-unnecessary-boolean-literal-compare": "error",
      "@typescript-eslint/no-unnecessary-type-arguments": "error",
      "@typescript-eslint/no-unnecessary-type-conversion": "error",
      // A `default:` branch counts as handling the rest of a union (the MDX converter's node
      // switches fall through to a default on purpose)
      "@typescript-eslint/switch-exhaustiveness-check": [
        "error",
        { considerDefaultExhaustiveForUnions: true },
      ],
      eqeqeq: ["error", "smart"],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "prefer-const": "error",
    },
  },

  // Accessibility beyond the strict preset: the extension rules it leaves out or off.
  // prefer-tag-over-role stays off: it would swap role="status" for <output> (patchier live-region
  // support in screen readers) and role="img" on CSS-drawn icons and meters for <img>.
  {
    files: ["**/*.astro"],
    rules: {
      "astro/jsx-a11y/anchor-ambiguous-text": "error",
      "astro/jsx-a11y/control-has-associated-label": "error",
      "astro/jsx-a11y/lang": "error",
      "astro/jsx-a11y/no-aria-hidden-on-focusable": "error",
    },
  },

  // Opt-in Astro rules: security (no raw HTML injection, no inline scripts that a strict CSP would
  // block) and cleanup (unused <style> selectors, `set:text`, and class:list over string building)
  {
    files: ["**/*.astro"],
    rules: {
      "astro/no-set-html-directive": "error",
      "astro/no-unsafe-inline-scripts": "error",
      "astro/no-set-text-directive": "error",
      "astro/no-unused-css-selector": "error",
      "astro/prefer-class-list-directive": "error",
      "astro/prefer-object-class-list": "error",
      "astro/prefer-split-class-list": "error",
      // Astro types every template element as `HTMLElement | any` (astroHTML.JSX.Element), so
      // each `items.map((item) => <li>…</li>)` would be an "unsafe return" no code change can fix.
      // The other no-unsafe-* rules still cover .astro files.
      "@typescript-eslint/no-unsafe-return": "off",
    },
  },

  // Client <script>s inside .astro files are linted as virtual files with no tsconfig behind
  // them, and plain JS config files aren't in a TypeScript project: lint them without type info
  {
    files: ["**/*.astro/*.ts", "**/*.astro/*.js", "**/*.{js,mjs,cjs}"],
    extends: [tseslint.configs.disableTypeChecked],
  },

  // Disable formatting rules that conflict with Prettier (must be last)
  eslintConfigPrettier,
);
