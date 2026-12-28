// Disqus thread for src/components/blog/Comments.astro, loaded only when the reader asks for it

interface DisqusConfig {
  page: { url?: string; identifier?: string };
}
declare global {
  interface Window {
    disqus_config?: (this: DisqusConfig) => void;
  }
}

const section = document.querySelector<HTMLElement>("[data-comments]");
const wrapper = section?.querySelector<HTMLElement>("[data-comments-button]");
if (section && wrapper) {
  const { shortname, url, identifier } = section.dataset;
  wrapper.querySelector("button")?.addEventListener("click", () => {
    window.disqus_config = function () {
      this.page.url = url;
      this.page.identifier = identifier;
    };
    const script = document.createElement("script");
    script.src = `https://${shortname}.disqus.com/embed.js`;
    script.async = true;
    script.dataset.timestamp = String(Date.now());
    document.head.append(script);
    wrapper.remove();
  });
}

export {};
