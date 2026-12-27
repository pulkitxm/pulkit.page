import { unshrink } from "unshrink";

export function setupLightbox(): void {
  unshrink("[data-media-zoom]", {
    onOpen: () => document.dispatchEvent(new Event("media-viewer-open")),
  });
}
