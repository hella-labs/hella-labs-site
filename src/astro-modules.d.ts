// Types `.astro` imports in plain .ts files (src/components/content/index.ts) for tools that use
// the TypeScript compiler without Astro's language plugin, such as typed ESLint. Astro's own
// tooling resolves the real component files, so this wildcard only applies where they can't be.
declare module "*.astro" {
  const Component: (props: Record<string, unknown>) => unknown;
  export default Component;
}
