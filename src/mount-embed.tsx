import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { EmbedHome } from "@/pages/home/EmbedHome";

const roots = new WeakMap<Element, Root>();

/** Mount the React homepage into a host node (no iframe). */
export function mountUiarcHome(el: HTMLElement) {
  const html = document.documentElement;
  html.dataset.theme ||= "dark";
  html.dataset.accent ||= "blue";
  html.classList.add("uiarc-home-mounted");
  el.dataset.uiarcEmbed = "1";

  let root = roots.get(el);
  if (!root) {
    root = createRoot(el);
    roots.set(el, root);
  }

  root.render(
    <StrictMode>
      <MemoryRouter>
        <EmbedHome />
      </MemoryRouter>
    </StrictMode>,
  );

  return () => {
    root?.unmount();
    roots.delete(el);
  };
}

declare global {
  interface Window {
    __uiarcMountHome?: typeof mountUiarcHome;
  }
}

window.__uiarcMountHome = mountUiarcHome;
