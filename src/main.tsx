import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import "@/components/arc/foundation.css";
import "./index.css";

document.documentElement.dataset.theme = "dark";
document.documentElement.dataset.accent = "blue";
try {
  localStorage.setItem("uiarc-accent", "blue");
} catch {
  /* ignore */
}

const base = import.meta.env.BASE_URL || "/";
const basename = base === "/" ? undefined : base.replace(/\/$/, "");

/* Embed mode: let content define height; no extra page fill behind the shell. */
if (location.pathname.replace(/\/$/, "").endsWith("/embed")) {
  const html = document.documentElement;
  html.dataset.embed = "1";
  html.style.height = "auto";
  html.style.background = "transparent";
  html.style.colorScheme = "normal";
  document.body.style.height = "auto";
  document.body.style.overflow = "visible";
  document.body.style.background = "transparent";
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", "normal");
  const root = document.getElementById("root");
  if (root) {
    root.style.height = "auto";
    root.style.minHeight = "0";
    root.style.overflow = "visible";
    root.style.background = "transparent";
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <LocaleProvider>
        <App />
      </LocaleProvider>
    </BrowserRouter>
  </StrictMode>,
);
