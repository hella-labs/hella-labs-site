import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const baseUrl = site ?? import.meta.env.SITE;
  const sitemaps = [
    new URL("sitemap-index.xml", baseUrl).href,
    new URL("/foundryanvil-testcontainers-nodejs/sitemap.xml", baseUrl).href,
    new URL("/wiremock-testcontainers-nodejs/sitemap.xml", baseUrl).href,
  ];
  return new Response(
    `User-agent: *\nAllow: /\n\n${sitemaps.map((url) => `Sitemap: ${url}`).join("\n")}\n`,
    {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    },
  );
};
