// Prose (src/components/Prose.astro): copy buttons on code blocks and the click-to-enlarge image viewer

// Copy-to-clipboard button on every code block. Mermaid blocks are skipped: the diagram source
// is the <pre>'s text, so an appended button would be parsed as part of the diagram. The button
// shows on hover or focus where there's a mouse, and stays visible on touch screens (no hover).
// The result ("Copied!" or "Copy failed") is shown on the button and announced through a status
// region next to it, since text inside a button isn't reliably read out when it changes.
for (const pre of document.querySelectorAll<HTMLPreElement>("[data-prose] pre:not(.mermaid)")) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Copy";
  button.setAttribute("aria-label", "Copy code to clipboard");
  button.className =
    "absolute top-3 right-3 rounded-full bg-heading px-3 py-2 font-heading text-sm leading-none font-medium text-surface transition-opacity group-focus-within/pre:opacity-100 group-hover/pre:opacity-100 hover:bg-primary hover:text-surface focus-visible:opacity-100 data-done:opacity-100 [@media(hover:hover)]:opacity-0";
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.className = "sr-only";
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Never rejects: a failed copy is reported on the button instead
  const copy = async () => {
    clearTimeout(timer);
    let message = "Copied!";
    try {
      await navigator.clipboard.writeText(pre.querySelector("code")?.innerText.trimEnd() ?? "");
    } catch {
      // No clipboard access (permission denied, or not a secure context)
      message = "Copy failed";
    }
    button.textContent = message;
    button.dataset.done = "";
    status.textContent = message;
    timer = setTimeout(() => {
      button.textContent = "Copy";
      delete button.dataset.done;
      status.textContent = "";
    }, 2000);
  };
  button.addEventListener("click", () => void copy());
  pre.classList.add("group/pre");
  pre.append(button, status);
}

// Click a content image to view it full size
const viewer = document.querySelector<HTMLDialogElement>("[data-image-viewer]");
const viewerImg = viewer?.querySelector("img");
for (const img of document.querySelectorAll<HTMLImageElement>("[data-prose] img")) {
  if (img.closest("a")) continue;
  img.classList.add("cursor-zoom-in");
  img.addEventListener("click", () => {
    if (!viewer || !viewerImg) return;
    viewerImg.src = img.currentSrc || img.src;
    viewerImg.alt = img.alt;
    viewer.showModal();
  });
}

// Safari doesn't support closedby yet: close on a press and release outside the dialog's box
if (viewer && !("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e: PointerEvent) => {
    const r = viewer.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  viewer.addEventListener("pointerdown", (e) => (pressedOutside = outside(e)));
  viewer.addEventListener("pointerup", (e) => {
    if (pressedOutside && outside(e)) viewer.close();
  });
}
