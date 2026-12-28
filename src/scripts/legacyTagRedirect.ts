// /tags/?tag=X (the old Jekyll tag links) → /tags/x/, for src/pages/tags/index.astro

import { tagSlug } from "@src/utils/text";

const legacyTag = new URLSearchParams(window.location.search).get("tag");
if (legacyTag) {
  window.location.replace(
    `${import.meta.env.BASE_URL.replace(/\/$/, "")}/tags/${tagSlug(legacyTag)}/`,
  );
}
