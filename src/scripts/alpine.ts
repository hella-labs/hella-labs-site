// Starts Alpine.js on every page (src/layouts/MainLayout.astro)

import Alpine from "alpinejs";
declare global {
  interface Window {
    Alpine: typeof Alpine;
  }
}
window.Alpine = Alpine;
Alpine.start();

export {};
