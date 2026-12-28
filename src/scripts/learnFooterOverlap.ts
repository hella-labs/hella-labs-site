// Learn section footer (src/components/starlight/LearnSiteFooter.astro): keeps Starlight's fixed
// sidebar clear of the footer

// Starlight's desktop sidebar is fixed to the bottom of the viewport, so without this it would run
// under the footer and hide its last links. Shrink it by however much of the footer is in view.
const footer = document.querySelector<HTMLElement>(".learn-footer");
const root = document.documentElement;
let queued = false;
const update = () => {
  queued = false;
  if (!footer) return;
  const overlap = Math.max(0, innerHeight - footer.getBoundingClientRect().top);
  root.style.setProperty("--learn-footer-overlap", `${Math.round(overlap)}px`);
};
const schedule = () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(update);
  }
};
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
update();
